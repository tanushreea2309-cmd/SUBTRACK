const DAY = 86_400_000;
const PER_MONTH = { weekly: 52 / 12, monthly: 1, yearly: 1 / 12 };
const round = (n) => Math.round(n * 100) / 100;

/** Adds months, clamping to month end (31 Jan + 1 month = 28/29 Feb). */
function addMonths(date, months) {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth() + months;
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(date.getUTCDate(), lastDay)));
}

/** First renewal on or after `today`. Always counted from `start`, so month-end days do not drift. */
export function nextRenewal(start, cycle, today) {
  let next = start;
  for (let i = 1; next < today; i++) {
    next = cycle === 'weekly'
      ? new Date(start.getTime() + i * 7 * DAY)
      : addMonths(start, i * (cycle === 'yearly' ? 12 : 1));
  }
  return next;
}

export function withRenewal(sub, today) {
  const next = nextRenewal(sub.startDate, sub.cycle, today);
  return { ...sub, nextRenewal: next, daysLeft: Math.round((next - today) / DAY) };
}

export function summarize(subs) {
  const active = subs.filter((s) => s.active);
  const monthly = active.reduce((sum, s) => sum + s.amount * PER_MONTH[s.cycle], 0);
  return {
    monthly: round(monthly),
    yearly: round(monthly * 12),
    activeCount: active.length,
    dueSoon: active.filter((s) => s.daysLeft <= 7).sort((a, b) => a.daysLeft - b.daysLeft),
  };
}
