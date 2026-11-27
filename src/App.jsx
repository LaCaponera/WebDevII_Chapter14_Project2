import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';

const pageSize = 20;
const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });

function App() {
  const [mode, setMode] = useState('all');
  const [id, setId] = useState('');
  const [rows, setRows] = useState([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [page, setPage] = useState(0);
  const start = page * pageSize;
  const end = Math.min(start + pageSize, rows.length);
  const idLabel = mode === 'university' ? 'University ID' : 'Adoption ID';

  async function search(event) {
    event.preventDefault();
    setBusy(true);
    setRows([]);
    setPage(0);
    setMessage('Loading records…');
    const base = '/api/adoptions';
    let path = base;
    if (mode === 'university') path += '/university/' + id;
    if (mode === 'adoption') path += '/' + id;
    try {
      const response = await fetch(path);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      const results = Array.isArray(data) ? data : [data];
      setRows(results);
      setMessage(results.length ? '' : 'No adoptions found for university ' + id + '.');
    } catch (error) {
      setMessage(error.message || 'Unable to reach the catalog.');
    } finally {
      setBusy(false);
    }
  }

  return <>
    <form onSubmit={search}>
      <div><label htmlFor="scope">Search by</label>
        <select id="scope" value={mode} onChange={event => { setMode(event.target.value); setId(''); }}>
          <option value="all">All adoptions</option><option value="adoption">Adoption ID</option>
          <option value="university">University ID</option>
        </select>
      </div>
      {mode !== 'all' && <div><label htmlFor="record-id">{idLabel}</label>
        <input id="record-id" inputMode="numeric" required pattern="[1-9][0-9]*"
          title="Enter a positive whole-number ID" placeholder={mode === 'university' ? 'e.g. 188429' : 'e.g. 14'}
          value={id} onChange={event => setId(event.target.value)} />
      </div>}
      <button disabled={busy}>Search records</button>
    </form>
    <h2>Results</h2>
    <p role="status">{rows.length ? 'Showing ' + (start + 1) + '–' + end + ' of ' + rows.length.toLocaleString('en-US') + ' records.' : message || 'Choose a search and select Search records.'}</p>
    {rows.length > 0 && <ul className="records">{rows.slice(start, end).map(row =>
      <li key={row.AdoptionID}>
        <h3>{row.Book.title}</h3>
        <p>{row.UniversityName} · University ID {row.UniversityID}</p>
        <p className="detail">Adoption #{row.AdoptionID} · {dateFormat.format(new Date(row.AdoptionDate))} · {row.Quantity} copies</p>
      </li>)}</ul>}
    {rows.length > pageSize && <nav aria-label="Result pages">
      <button disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
      <button disabled={end === rows.length} onClick={() => setPage(page + 1)}>Next</button>
    </nav>}
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
