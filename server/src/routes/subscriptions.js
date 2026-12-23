import { Router } from 'express';
import Subscription from '../models/Subscription.js';
import { summarize, withRenewal } from '../utils/billing.js';
import { HttpError } from '../middleware/errors.js';

const router = Router();
const FIELDS = ['name', 'amount', 'cycle', 'category', 'startDate', 'active'];

// Only accept known fields, so clients cannot set _id or timestamps.
const pick = (body = {}) =>
  Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

const found = (doc) => {
  if (!doc) throw new HttpError(404, 'Subscription not found');
  return doc;
};

// Express 5 passes rejected promises to the error handler.
router.get('/', async (req, res) => {
  const now = new Date();
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const docs = await Subscription.find().lean();
  const items = docs.map((d) => withRenewal(d, today)).sort((a, b) => a.daysLeft - b.daysLeft);
  res.json({ items, summary: summarize(items) });
});

router.post('/', async (req, res) => {
  res.status(201).json(await Subscription.create(pick(req.body)));
});

router.patch('/:id', async (req, res) => {
  const doc = await Subscription.findByIdAndUpdate(req.params.id, pick(req.body), {
    returnDocument: 'after',
    runValidators: true,
  });
  res.json(found(doc));
});

router.delete('/:id', async (req, res) => {
  found(await Subscription.findByIdAndDelete(req.params.id));
  res.status(204).end();
});

export default router;
