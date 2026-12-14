import { useState, useEffect } from 'react';
import { timeLabel, dateLabel, todayISO, localDateISO, getTimes, isLow, isMiss, doseItems, download, initials } from '../../utils.js';
import { DoseIcon, StatusPill, Empty, SectionHead, Timeline } from '../../ui.jsx';

export function Medicines({ c }) {
  const { state } = c, [sf, setSf] = useState('all'), q = c.search.toLowerCase();
  let ms = state.medicines.filter((m) => m.name.toLowerCase().includes(q));
  if (sf === 'low') ms = ms.filter(isLow);
  if (sf === 'healthy') ms = ms.filter((m) => !isLow(m));
  const del = (m) => {
    if (!confirm(`Delete ${m.name} from your medicine list? Existing history entries will remain.`)) return;
    c.deleteMedicine(m.id).then(() => c.toast(`${m.name} deleted from MySQL.`, 'warning'))
      .catch((error) => c.toast(`Could not delete medicine: ${error.message}`, 'warning'));
  };
  return (
    <>
      <SectionHead title="My Medicines" sub="Everything you take, organised in one place."><button className="btn btn-primary" onClick={() => c.setModal({ type: 'med' })}>＋ Add medicine</button></SectionHead>
      <div className="filters" style={{ marginBottom: 18 }}>
        <input className="input" value={c.search} onChange={(e) => c.setSearch(e.target.value)} placeholder="Search by medicine name..." style={{ width: 260 }} />
        <select className="select" value={sf} onChange={(e) => setSf(e.target.value)}><option value="all">All stock levels</option><option value="low">Low stock only</option><option value="healthy">Healthy stock</option></select>
        <span className="muted" style={{ marginLeft: 'auto', fontSize: 11 }}>{ms.length} medicine{ms.length !== 1 ? 's' : ''}</span>
      </div>
      <div className="med-grid">
        {ms.length ? ms.map((m) => (
          <article className="panel medicine-card" key={m.id}>
            <div className="medicine-card-top"><DoseIcon m={m} />{isLow(m) ? <span className="status-pill pill-missed">LOW STOCK</span> : <span className="status-pill pill-done">ACTIVE</span>}</div>
            <h3>{m.name}</h3>
            <div className="dose-line">{m.dosage}</div>
            <div className="med-meta">
              <div className="meta-box"><small>Reminder time</small><strong>{getTimes(m).map(timeLabel).join(', ')}</strong></div>
              <div className="meta-box"><small>Frequency</small><strong>{m.frequency || 'Daily'}</strong></div>
              <div className="meta-box"><small>Stock left</small><strong style={{ color: isLow(m) ? 'var(--red)' : 'var(--text)' }}>{m.stock} tablets</strong></div>
              <div className="meta-box"><small>Instructions</small><strong>{m.food || 'As directed'}</strong></div>
            </div>
            <div className="medicine-card-footer">
              <button className="btn btn-outline" onClick={() => c.setModal({ type: 'med', med: m })}>✎ Edit</button>
              <button className="btn btn-light" onClick={() => c.setModal({ type: 'refill', id: m.id })}>＋ Refill</button>
              <button className="btn btn-outline" title="Delete medicine" onClick={() => del(m)}>×</button>
            </div>
          </article>
        )) : <div className="panel empty-state" style={{ gridColumn: '1/-1' }}><div className="empty-icon">▤</div><strong>No medicines found</strong>Try a different search or add a medicine.</div>}
      </div>
    </>
  );
}
