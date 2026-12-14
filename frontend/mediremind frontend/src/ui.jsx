import { palette, timeLabel, dateLabel, todayISO } from './utils.js';

export const DoseIcon = ({ m }) => {
  const p = palette[m.colour] || palette.blue;
  return <div className="med-icon" style={{ background: p.bg, color: p.fg }}>{p.emoji}</div>;
};

const PILLS = { taken: ['pill-done', '✓ Taken'], upcoming: ['pill-upcoming', '◷ Upcoming'], missed: ['pill-missed', '! Missed'], skipped: ['pill-missed', '↷ Skipped'] };
export const StatusPill = ({ s }) => { const [c, l] = PILLS[s] || PILLS.upcoming; return <span className={'status-pill ' + c}>{l}</span>; };

export const Empty = ({ icon, title, children, style }) => (
  <div className="empty-state" style={style}>{icon && <div className="empty-icon">{icon}</div>}<strong>{title}</strong>{children}</div>
);

export const SectionHead = ({ title, sub, children }) => (
  <div className="section-head"><div><h1>{title}</h1><p>{sub}</p></div>{children}</div>
);

export function Timeline({ c, items, compact }) {
  if (!items.length) return <Empty icon="✦" title="No medicines scheduled yet">Add a medicine to start building your routine.</Empty>;
  return (
    <div className="timeline">
      <div className="timeline-date">
        <span><strong>{compact ? 'TODAY' : 'SELECTED DAY'}</strong> &nbsp; {dateLabel(todayISO())}</span>
        <span>{items.filter((x) => x.status === 'taken').length} completed</span>
      </div>
      {items.map(({ m, time, status }) => (
        <div key={m.id + time} className={'dose ' + (status === 'taken' ? 'done' : status === 'missed' ? 'missed' : status === 'upcoming' ? 'next' : '')}>
          <div className="dose-time">{timeLabel(time)}</div>
          <div className="dose-rail"><span className="dose-dot" /></div>
          <div className="dose-card">
            <DoseIcon m={m} />
            <div className="med-main"><strong>{m.name}</strong><small>{m.dosage} · {m.food || 'As directed'}</small></div>
            <StatusPill s={status} />
            {status === 'taken'
              ? <button className="dose-action snooze" onClick={() => c.undo(m.id, time)}>Undo</button>
              : <button className={'dose-action ' + (status === 'skipped' ? 'snooze' : 'take')} onClick={() => c.take(m.id, time)}>{status === 'upcoming' ? '✓ Take' : status === 'missed' ? 'Log taken' : 'Log dose'}</button>}
          </div>
        </div>
      ))}
    </div>
  );
}

export const Modal = ({ onClose, width, children }) => (
  <div className="modal-backdrop show" role="dialog" aria-modal="true" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
    <div className="modal" style={width ? { width } : undefined}>{children}</div>
  </div>
);

export const ModalHead = ({ title, sub, onClose }) => (
  <div className="modal-head"><div><h2>{title}</h2><p>{sub}</p></div><button className="modal-close" onClick={onClose} aria-label="Close">×</button></div>
);
