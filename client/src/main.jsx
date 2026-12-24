import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { api, signOut } from './api.js';
import Login from './Login.jsx';
import './styles.css';

const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];
const EMPTY = { company: '', role: '', status: 'Applied', deadline: '', notes: '' };

// Only applications still marked Applied can be overdue
const isOverdue = i => i.status === 'Applied' && i.deadline &&
  i.deadline.slice(0, 10) < new Date().toLocaleDateString('en-CA');

function Tracker({ onLogout }) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);

  // Run a request, then reload so the screen matches the database
  async function run(action) {
    setBusy(true);
    setError('');
    try {
      await action?.();
      setItems(await api());
      return true;
    } catch (e) {
      if (e.status === 401) onLogout();
      setError(e.message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => { run(); }, []);

  const reset = () => { setForm(EMPTY); setEditId(null); };

  async function save(e) {
    e.preventDefault();
    const body = { ...form, deadline: form.deadline || null };
    const ok = await run(() => editId ? api(`/${editId}`, 'PUT', body) : api('', 'POST', body));
    if (ok) reset();
  }

  function edit(item) {
    setEditId(item._id);
    setForm({ ...EMPTY, ...item, deadline: item.deadline?.slice(0, 10) || '' });
  }

  const field = name => ({
    value: form[name],
    onChange: e => setForm({ ...form, [name]: e.target.value })
  });

  const visible = items.filter(i =>
    (filter === 'All' || i.status === filter) &&
    `${i.company} ${i.role}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <main>
      <h1>Job Tracker</h1>
      <button onClick={onLogout}>Log out</button>
      <nav>
        {['All', ...STATUSES].map(s => (
          <button key={s} aria-pressed={filter === s} onClick={() => setFilter(s)}>
            {s} {s === 'All' ? items.length : items.filter(i => i.status === s).length}
          </button>
        ))}
      </nav>

      <form onSubmit={save}>
        <input aria-label="Company" placeholder="Company" required maxLength="100" {...field('company')} />
        <input aria-label="Role" placeholder="Role" required maxLength="100" {...field('role')} />
        <select aria-label="Status" {...field('status')}>
          {STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
        <input aria-label="Deadline" type="date" {...field('deadline')} />
        <input aria-label="Notes" placeholder="Notes" maxLength="500" {...field('notes')} />
        <button disabled={busy}>{editId ? 'Save changes' : 'Add application'}</button>
        {editId && <button type="button" onClick={reset}>Cancel</button>}
      </form>

      {error && <p role="alert">{error}</p>}
      <input aria-label="Search" placeholder="Search company or role" value={search}
        onChange={e => setSearch(e.target.value)} />

      {busy && <p>Loading…</p>}
      {!busy && !visible.length && <p>No applications to show. Add one above or change the filter.</p>}
      <ul>
        {visible.map(i => (
          <li key={i._id} className={isOverdue(i) ? 'overdue' : ''}>
            <div>
              <strong>{i.role}</strong> at {i.company}
              <small>{i.status}{i.deadline && `, due ${i.deadline.slice(0, 10)}`}
                {isOverdue(i) && ' (overdue)'}</small>
              {i.notes && <small>{i.notes}</small>}
            </div>
            <button onClick={() => edit(i)}>Edit</button>
            <button disabled={busy} onClick={() => {
              if (!window.confirm(`Delete ${i.company}?`)) return;
              if (editId === i._id) reset();
              run(() => api(`/${i._id}`, 'DELETE'));
            }}>Delete</button>
          </li>
        ))}
      </ul>
    </main>
  );
}

function App() {
  const [loggedIn, setLoggedIn] = useState(Boolean(sessionStorage.getItem('token')));
  if (!loggedIn) return <Login onDone={() => setLoggedIn(true)} />;
  return <Tracker onLogout={() => { signOut(); setLoggedIn(false); }} />;
}

createRoot(document.getElementById('root')).render(<App />);
