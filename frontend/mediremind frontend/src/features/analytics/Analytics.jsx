import { useState, useEffect } from 'react';
import { timeLabel, dateLabel, todayISO, localDateISO, getTimes, isLow, isMiss, doseItems, download, initials } from '../../utils.js';
import { DoseIcon, StatusPill, Empty, SectionHead, Timeline } from '../../ui.jsx';

const Stat = ({ t, i, bg, fg, n, foot, pct, grad }) => (
  <div className="stat-card">
    <div className="stat-top">{t} <span className="stat-icon" style={{ background: bg, color: fg }}>{i}</span></div>
    <div className="stat-number">{n}</div>
    <div className="stat-foot">{foot}</div>
    {pct != null && <div className="stat-progress"><span style={{ width: pct + '%', background: grad }} /></div>}
  </div>
);

const rateOf = (logs) => {
  const done = logs.filter((h) => h.status === 'taken').length, not = logs.filter((h) => isMiss(h.status)).length;
  return { done, not, rate: logs.length ? Math.round(done / (done + not || 1) * 100) : 0 };
};

export function Analytics({ c }) {
  const { state } = c, logs = state.history, { done, not, rate } = rateOf(logs);
  const days = [...Array(7)].map((_, k) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - k));
    const dl = logs.filter((h) => h.date === localDateISO(d));
    return { label: d.toLocaleDateString('en-IN', { weekday: 'short' }), t: dl.filter((h) => h.status === 'taken').length, x: dl.filter((h) => isMiss(h.status)).length };
  });
  const max = Math.max(3, ...days.map((d) => d.t + d.x));
  return (
    <>
      <SectionHead title="Your Health Analytics" sub="Understand your consistency and celebrate progress."><select className="select"><option>Last 7 days</option><option>Last 30 days</option><option>This year</option></select></SectionHead>
      <div className="stats-grid">
        <Stat t="Overall adherence" i="↗" bg="#e4faf6" fg="#24b8a6" n={rate + '%'} foot="From your dose log" />
        <Stat t="Doses taken" i="✓" bg="#edf0ff" fg="#5b7cfa" n={done} foot="Successfully logged" />
        <Stat t="Doses missed" i="!" bg="#fff0f1" fg="#f06b78" n={not} foot="Use reminders to stay on track" />
        <Stat t="Active medicines" i="▤" bg="#f1eaff" fg="#9a75e8" n={state.medicines.length} foot="Currently in your list" />
      </div>
      <div className="analytics-grid">
        <div className="panel analytics-card">
          <div className="panel-title">Weekly dose activity</div><div className="panel-subtitle">Completed and missed doses</div>
          <div className="bar-chart">
            {days.map((d) => (
              <div className="bar-group" key={d.label}>
                <div className="bar-pair" style={{ height: '100%', alignItems: 'end' }}>
                  <div className="bar" title={`${d.t} taken`} style={{ height: Math.max(3, d.t / max * 100) + '%' }} />
                  <div className="bar secondary" title={`${d.x} missed`} style={{ height: Math.max(3, d.x / max * 100) + '%' }} />
                </div>
                <div className="bar-label">{d.label}</div>
              </div>
            ))}
          </div>
          <div className="analytics-legend"><span><i className="legend-dot" style={{ background: 'var(--blue)' }} />Taken</span><span><i className="legend-dot" style={{ background: '#c6f2eb' }} />Missed / skipped</span></div>
        </div>
        <div className="panel analytics-card">
          <div className="panel-title">Adherence snapshot</div><div className="panel-subtitle">Your logged dose completion rate</div>
          <div className="donut-wrap"><div className="donut" style={{ background: `conic-gradient(var(--teal) 0 ${rate}%,#edf0f8 ${rate}% 100%)` }}><div className="donut-content"><strong>{rate}%</strong><small>adherence</small></div></div></div>
          <div className="setting-row"><div><strong>Completed doses</strong><small>Marked as taken</small></div><b>{done}</b></div>
          <div className="setting-row"><div><strong>Not completed</strong><small>Missed or skipped</small></div><b>{not}</b></div>
        </div>
      </div>
    </>
  );
}
