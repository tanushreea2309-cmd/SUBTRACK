import { money, date, due } from '../format.js';

export default function SubscriptionList({ items, hasSubscriptions, onEdit, onToggle, onDelete }) {
  if (items.length === 0) {
    return <p>{hasSubscriptions ? 'No subscriptions match your search.' : 'No subscriptions here yet. Add one above.'}</p>;
  }

  return (
    <ul className="list">
      {items.map((s) => (
        <li key={s._id} className={s.active ? '' : 'paused'}>
          <div>
            <b>{s.name}</b>
            <small>{s.category}, {s.active ? `renews ${date(s.nextRenewal)} (${due(s.daysLeft)})` : 'paused'}</small>
          </div>
          <span>{money(s.amount)} {s.cycle}</span>
          <div className="actions">
            <button onClick={() => onEdit(s)}>Edit</button>
            <button onClick={() => onToggle(s)}>{s.active ? 'Pause' : 'Resume'}</button>
            <button onClick={() => onDelete(s)}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
