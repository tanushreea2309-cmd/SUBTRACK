export const CYCLES = ['weekly', 'monthly', 'yearly'];
export const CATEGORIES = ['Entertainment', 'Software', 'Utilities', 'Health', 'Education', 'Other'];

export const money = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n);
export const date = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const due = (days) => (days === 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`);
