import { useState } from 'react';
import { CATEGORIES, CYCLES } from '../format.js';

const EMPTY = { name: '', amount: '', cycle: 'monthly', category: 'Other', startDate: '' };

export default function SubscriptionForm({ initial, onSave, onCancel }) {
  const [values, setValues] = useState(
    initial
      ? { name: initial.name, amount: initial.amount, cycle: initial.cycle, category: initial.category, startDate: initial.startDate.slice(0, 10) }
      : EMPTY
  );
  const [saving, setSaving] = useState(false);

  const field = (name) => ({
    name,
    value: values[name],
    required: true,
    onChange: (e) => setValues({ ...values, [name]: e.target.value }),
  });

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    const ok = await onSave({ ...values, amount: Number(values.amount) });
    setSaving(false);
    if (ok && !initial) setValues(EMPTY);
  }

  return (
    <form onSubmit={submit}>
      <label>Name<input {...field('name')} maxLength={60} /></label>
      <label>Amount (₹)<input {...field('amount')} type="number" min="0.01" step="0.01" /></label>
      <label>Billed<select {...field('cycle')}>{CYCLES.map((c) => <option key={c}>{c}</option>)}</select></label>
      <label>Category<select {...field('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
      <label>Renewal date<input {...field('startDate')} type="date" /></label>
      <div className="actions">
        <button className="primary" disabled={saving}>{initial ? 'Save changes' : 'Add subscription'}</button>
        {initial && <button type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
