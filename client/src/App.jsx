import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import { CATEGORIES } from './format.js';
import Summary from './components/Summary.jsx';
import SubscriptionForm from './components/SubscriptionForm.jsx';
import SubscriptionList from './components/SubscriptionList.jsx';

export default function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    try {
      setData(await api.list());
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // Run a change, then reload so totals always come from the server.
  async function run(action) {
    try {
      await action();
      await load();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function save(values) {
    const ok = await run(() => (editing ? api.update(editing._id, values) : api.create(values)));
    if (ok) setEditing(null);
    return ok;
  }

  const query = search.trim().toLowerCase();
  const items = data?.items.filter((s) =>
    (category === 'All' || s.category === category) &&
    s.name.toLowerCase().includes(query)
  );

  return (
    <main>
      <h1>SubTrack</h1>
      {error && <p className="error" role="alert">{error} <button onClick={load}>Retry</button></p>}
      {data && <Summary summary={data.summary} />}
      <SubscriptionForm key={editing?._id ?? 'new'} initial={editing} onSave={save} onCancel={() => setEditing(null)} />
      <label className="filter">
        Search by name
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
      </label>
      <label className="filter">
        Filter by category
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {['All', ...CATEGORIES].map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      {!data && !error && <p>Loading…</p>}
      {items && (
        <SubscriptionList
          items={items}
          hasSubscriptions={data.items.length > 0}
          onEdit={setEditing}
          onToggle={(s) => run(() => api.update(s._id, { active: !s.active }))}
          onDelete={(s) => window.confirm(`Delete ${s.name}?`) && run(() => api.remove(s._id))}
        />
      )}
    </main>
  );
}
