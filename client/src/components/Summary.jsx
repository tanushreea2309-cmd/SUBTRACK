import { money, due } from '../format.js';

export default function Summary({ summary }) {
  return (
    <section className="summary">
      <p><strong>{money(summary.monthly)}</strong> a month across {summary.activeCount} active<br />
        {money(summary.yearly)} a year</p>
      <div>
        <h2>Due in the next 7 days</h2>
        {summary.dueSoon.length === 0 ? <p>Nothing due.</p> : (
          <ul>{summary.dueSoon.map((s) => <li key={s._id}>{s.name}, {money(s.amount)}, {due(s.daysLeft)}</li>)}</ul>
        )}
      </div>
    </section>
  );
}
