import { useState, useEffect } from 'react';
import { timeLabel, dateLabel, todayISO, localDateISO, getTimes, isLow, isMiss, doseItems, download, initials } from '../../utils.js';
import { DoseIcon, StatusPill, Empty, SectionHead, Timeline } from '../../ui.jsx';

export function Schedule({ c }) {
  const [all, setAll] = useState(false), items = doseItems(c.state);
  return (
    <>
      <SectionHead title="Medication Schedule" sub="Your daily routine, laid out clearly."><button className="btn btn-primary" onClick={() => c.setModal({ type: 'med' })}>＋ Add medicine</button></SectionHead>
      <div className="filters" style={{ marginBottom: 18 }}>
        <button className={'btn ' + (all ? 'btn-outline' : 'btn-primary')} onClick={() => setAll(false)}>Today</button>
        <button className={'btn ' + (all ? 'btn-primary' : 'btn-outline')} onClick={() => setAll(true)}>All doses</button>
        <span className="muted" style={{ marginLeft: 'auto' }}>{dateLabel(todayISO(), { weekday: 'long', month: 'long', day: 'numeric' })}</span>
      </div>
      <div className="panel">
        <div className="panel-head"><div><div className="panel-title">Dose timeline</div><div className="panel-subtitle">Status updates when you log a dose</div></div><span className="status-pill pill-upcoming">{items.length} dose{items.length !== 1 ? 's' : ''}</span></div>
        <Timeline c={c} items={items} />
      </div>
    </>
  );
}
