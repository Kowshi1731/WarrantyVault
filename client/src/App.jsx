import { useEffect, useState } from 'react';
import { api } from './api.js';
import ItemForm from './ItemForm.jsx';
import ItemCard from './ItemCard.jsx';
import { downloadCsv, money } from './utils.js';

function sortItems(items, sortBy) {
  const arr = [...items];
  switch (sortBy) {
    case 'price-asc':
      arr.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      arr.sort((a, b) => b.price - a.price);
      break;
    case 'expiry':
    default:
      arr.sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate));
      break;
  }
  return arr;
}

export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [editing, setEditing] = useState(null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [sortBy, setSortBy] = useState('expiry');

  const load = () => api.list().then(setItems).catch((e) => setMessage(e.message)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  async function run(action, success) {
    try {
      await action();
      setMessage(success);
      await load();
      return true;
    } catch (e) {
      setMessage(e.message);
      return false;
    }
  }

  const save = async (data, id) => {
    const ok = await run(() => api.save(data, id), id ? 'Changes saved' : 'Product added');
    if (ok) setEditing(null);
    return ok;
  };
  const remove = (item) => window.confirm(`Delete ${item.name}?`) && run(async () => {
    await api.remove(item._id);
    if (editing?._id === item._id) setEditing(null);
  }, 'Product deleted');

  const covered = items.filter((i) => i.status !== 'expired');
  const expiring = items.filter((i) => i.status === 'expiring');
  const shown = items.filter((i) =>
    (status === 'all' || i.status === status) &&
    `${i.name} ${i.store} ${i.serialNumber}`.toLowerCase().includes(query.toLowerCase()));
  const sorted = sortItems(shown, sortBy);

  return (
    <main>
      <header>
        <h1>WarrantyVault</h1>
        <p>{money(covered.reduce((sum, i) => sum + i.price, 0))} of purchases still under warranty</p>
      </header>
      {expiring.length > 0 && <p className="alert">Expiring within 30 days: {expiring.map((i) => i.name).join(', ')}</p>}
      {message && <p role="status" className="note">{message}</p>}
      <div className="layout">
        <ItemForm key={editing?._id ?? 'new'} item={editing} onSave={save} onCancel={() => setEditing(null)} />
        <section>
          <div className="row">
            <input aria-label="Search" placeholder="Search name, store or serial" value={query} onChange={(e) => setQuery(e.target.value)} />
            <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="all">All</option><option value="active">Active</option>
              <option value="expiring">Expiring</option><option value="expired">Expired</option>
            </select>
            <select aria-label="Sort" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="expiry">Sort by expiry (soonest first)</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
            <button className="quiet" disabled={!shown.length} onClick={() => downloadCsv(shown)}>Export CSV</button>
          </div>
          {loading ? <p>Loading…</p> : !shown.length && <p>{items.length ? 'No products match. Clear the search or filter.' : 'No products yet. Add your first one with the form.'}</p>}
          <ul>{sorted.map((i) => <ItemCard key={i._id} item={i} onEdit={setEditing} onDelete={remove} onNotice={setMessage} />)}</ul>
        </section>
      </div>
    </main>
  );
}
