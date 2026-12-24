import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../src/app.js';
import Subscription from '../src/models/Subscription.js';
import { nextRenewal, summarize } from '../src/utils/billing.js';

const uri = process.env.MONGO_TEST_URI ?? 'mongodb://127.0.0.1:27017/subtrack_test';
const url = '/api/subscriptions';
const sample = { name: 'Music', amount: 119, cycle: 'monthly', startDate: '2026-01-15' };
const day = (s) => new Date(`${s}T00:00:00Z`);

before(async () => {
  if (!new URL(uri).pathname.endsWith('_test')) {
    throw new Error(`Refusing to run tests on "${uri}": database name must end with _test`);
  }
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
  await mongoose.connection.dropDatabase();
});
after(() => mongoose.disconnect());

test('month-end renewals clamp without drifting', () => {
  const start = day('2026-01-31');
  assert.deepEqual(nextRenewal(start, 'monthly', day('2026-02-01')), day('2026-02-28'));
  assert.deepEqual(nextRenewal(start, 'monthly', day('2026-03-01')), day('2026-03-31'));
});

test('summary normalises cycles and skips paused items', () => {
  const s = summarize([
    { amount: 1200, cycle: 'yearly', active: true, daysLeft: 30 },
    { amount: 100, cycle: 'monthly', active: true, daysLeft: 2 },
    { amount: 999, cycle: 'monthly', active: false, daysLeft: 1 },
  ]);
  assert.equal(s.monthly, 200);
  assert.equal(s.dueSoon.length, 1);
});

test('summary monthly total only includes active subscriptions', async () => {
  await Subscription.deleteMany({});
  try {
    await request(app).post(url).send({ ...sample, amount: 119, active: true }).expect(201);
    await request(app).post(url).send({ ...sample, name: 'Paused', amount: 59, active: false }).expect(201);

    const { body } = await request(app).get(url).expect(200);
    assert.equal(body.summary.monthly, 119);
  } finally {
    await Subscription.deleteMany({});
  }
});

test('list uses the today query parameter for daysLeft', async () => {
  await Subscription.deleteMany({});
  try {
    await request(app).post(url).send(sample).expect(201);
    const { body } = await request(app).get(`${url}?today=2026-01-16`).expect(200);
    assert.equal(body.items[0].daysLeft, 30);

    const same = await request(app).get(`${url}?today=2026-01-15`).expect(200);
    assert.equal(same.body.items[0].daysLeft, 0);
  } finally {
    await Subscription.deleteMany({});
  }
});

test('create, list, update and delete', async () => {
  const { body } = await request(app).post(url).send(sample).expect(201);
  const list = await request(app).get(url).expect(200);
  assert.equal(list.body.summary.monthly, 119);
  await request(app).patch(`${url}/${body._id}`).send({ active: false }).expect(200);
  await request(app).delete(`${url}/${body._id}`).expect(204);
  await request(app).delete(`${url}/${body._id}`).expect(404);
});

test('rejects bad input with a readable error', async () => {
  const res = await request(app).post(url).send({ ...sample, amount: -1, startDate: 'soon' }).expect(400);
  assert.match(res.body.error, /above 0/);
  assert.match(res.body.error, /Invalid startDate/);
  await request(app).patch(`${url}/abc`).send({ amount: 5 }).expect(400);
  await request(app).post(url).set('Content-Type', 'application/json').send('{bad').expect(400);
});