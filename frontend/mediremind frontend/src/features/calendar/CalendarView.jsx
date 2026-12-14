import { useState, useEffect } from 'react';
import { timeLabel, dateLabel, todayISO, localDateISO, getTimes, isLow, isMiss, doseItems, download, initials } from '../../utils.js';
import { DoseIcon, StatusPill, Empty, SectionHead, Timeline } from '../../ui.jsx';

export function CalendarView({ c }) {
  const { state } = c, [month, setMonth] = useState(() => new Date()), [sel, setSel] = useState(todayISO());
  const year = month.getFullYear(), mo = month.getMonth(), start = new Date(year, mo, 1).getDay(), days = new Date(year, mo + 1, 0).getDate(), prev = new Date(year, mo, 0).getDate();
  const cells = [...Array(42)].map((_, i) => {
    if (i < start) return { day: prev - start + i + 1, iso: localDateISO(new Date(year, mo - 1, prev - start + i + 1)), muted: true };
    if (i >= start + days) return { day: i - start - days + 1, iso: localDateISO(new Date(year, mo + 1, i - start - days + 1)), muted: true };
    return { day: i - start + 1, iso: localDateISO(new Date(year, mo, i - start + 1)) };
  });
  const agenda = [];
  state.medicines.forEach((m) => getTimes(m).forEach((t) => {
    const log = state.history.find((h) => h.medicineId === m.id && h.date === sel && h.time === t);
    agenda.push({ m, time: t, status: log?.status || (sel < todayISO() ? 'missed' : 'upcoming') });
  }));
  agenda.sort((a, b) => a.time.localeCompare(b.time));
  return (
    <>
      <SectionHead title="Calendar" sub="See your routine and dose activity at a glance."><button className="btn btn-primary" onClick={() => c.setModal({ type: 'med' })}>＋ Add medicine</button></SectionHead>
      <div className="calendar-layout">
        <div className="panel calendar-card">
          <div className="calendar-header"><h2>{month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</h2><div className="month-nav"><button onClick={() => setMonth(new Date(year, mo - 1, 1))} aria-label="Previous month">‹</button><button onClick={() => setMonth(new Date(year, mo + 1, 1))} aria-label="Next month">›</button></div></div>
          <div className="calendar-grid">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div className="weekday" key={d}>{d}</div>)}
            {cells.map((x, i) => (
              <button key={i} className={'cal-day ' + (x.muted ? 'muted ' : '') + (x.iso === todayISO() ? 'today ' : '') + (x.iso === sel ? 'selected' : '')} onClick={() => setSel(x.iso)}>
                {x.day}{state.medicines.length > 0 && !x.muted && <span className="cal-dots"><i /><i /></span>}
              </button>
            ))}
          </div>
        </div>
        <div className="panel">
          <div className="panel-head"><div><div className="panel-title">{sel === todayISO() ? "Today's agenda" : dateLabel(sel) + ' agenda'}</div><div className="panel-subtitle">Scheduled medication doses</div></div></div>
          <div className="day-agenda">
            {agenda.length ? agenda.map((x) => (
              <div className="agenda-item" key={x.m.id + x.time}><div className="agenda-time">{timeLabel(x.time)}</div><div className="agenda-details"><strong>{x.m.name}</strong><small>{x.m.dosage}</small><div style={{ marginTop: 7 }}><StatusPill s={x.status} /></div></div></div>
            )) : <Empty icon="▦" title="No scheduled doses" />}
          </div>
        </div>
      </div>
    </>
  );
}
