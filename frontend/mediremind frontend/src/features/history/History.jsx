import { useState, useEffect } from 'react';
import { timeLabel, dateLabel, todayISO, localDateISO, getTimes, isLow, isMiss, doseItems, download, initials } from '../../utils.js';
import { DoseIcon, StatusPill, Empty, SectionHead, Timeline } from '../../ui.jsx';

export function History({ c }) {
  const { state } = c, [f, setF] = useState('all');
  const logs = [...state.history].sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  const shown = logs.filter((h) => f === 'all' || h.status === f);
  const exportCsv = () => {
    const rows = [['Medicine', 'Date', 'Time', 'Dosage', 'Status'], ...state.history.map((h) => [h.name, h.date, h.time, h.dosage, h.status])];
    download('mediremind-dose-history.csv', rows.map((r) => r.map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\n'), 'text/csv');
  };
  return (
    <>
      <SectionHead title="Dose History" sub="A helpful record of your medication routine."><button className="btn btn-outline" onClick={exportCsv}>⇩ Export history</button></SectionHead>
      <div className="history-stats">
        <div className="panel history-stat"><small>Doses logged</small><strong>{logs.length}</strong><small>Recorded in this browser</small></div>
        <div className="panel history-stat"><small>Taken</small><strong style={{ color: 'var(--green)' }}>{logs.filter((h) => h.status === 'taken').length}</strong><small>Marked as completed</small></div>
        <div className="panel history-stat"><small>Missed / skipped</small><strong style={{ color: 'var(--red)' }}>{logs.filter((h) => isMiss(h.status)).length}</strong><small>Keep building your routine</small></div>
      </div>
      <div className="panel">
        <div className="panel-head"><div><div className="panel-title">Recent activity</div><div className="panel-subtitle">Your dose log, newest first</div></div><select className="select" value={f} onChange={(e) => setF(e.target.value)}><option value="all">All activity</option><option value="taken">Taken</option><option value="missed">Missed</option><option value="skipped">Skipped</option></select></div>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Medicine</th><th>Date & time</th><th>Dosage</th><th>Status</th></tr></thead>
            <tbody>
              {shown.length ? shown.map((h) => (
                <tr key={h.id}>
                  <td><div className="table-med"><DoseIcon m={{ colour: state.medicines.find((m) => m.id === h.medicineId)?.colour || 'blue' }} /><div><strong>{h.name}</strong><small>{h.dosage}</small></div></div></td>
                  <td>{dateLabel(h.date, { month: 'short', day: 'numeric', year: 'numeric' })}<br /><span className="muted" style={{ fontSize: 10 }}>{timeLabel(h.time)}</span></td>
                  <td>{h.dosage}</td>
                  <td><StatusPill s={h.status} /></td>
                </tr>
              )) : <tr><td colSpan="4"><Empty title="No matching activity">Your dose log will appear here.</Empty></td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
