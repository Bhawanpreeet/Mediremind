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

export function Dashboard({ c }) {
  const { state } = c, items = doseItems(state);
  const taken = items.filter((x) => x.status === 'taken').length, missed = items.filter((x) => x.status === 'missed').length;
  const low = state.settings.lowStock !== false ? state.medicines.filter(isLow) : [];
  const { rate } = rateOf(state.history);
  const next = items.find((x) => x.status === 'upcoming') || items.find((x) => x.status === 'missed') || items[0];
  const h = new Date().getHours();
  return (
    <>
      <div className="welcome-row">
        <div>
          <h1>Good {h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'}, {state.profile.name.split(' ')[0]} <span style={{ color: 'var(--blue)' }}>✦</span></h1>
          <p>Here’s your medication overview. <b>One dose at a time.</b></p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="date-chip">▦ &nbsp; {dateLabel(todayISO(), { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</div>
          <button className="btn btn-primary" onClick={() => c.setModal({ type: 'med' })}>＋ Add medicine</button>
        </div>
      </div>
      <div className="stats-grid">
        <Stat t="Today's doses" i="◷" bg="#edf0ff" fg="#5b7cfa" n={items.length} foot={items.length ? `${missed} missed · ${items.length - taken - missed} remaining` : 'Add your first medicine'} pct={items.length ? 100 : 0} />
        <Stat t="Doses completed" i="✓" bg="#e4faf6" fg="#24b8a6" n={<>{taken}<span style={{ fontSize: 13, color: '#9aa5ba', fontWeight: 600 }}> / {items.length}</span></>} foot={taken === items.length && items.length ? 'All scheduled doses logged ✓' : 'Keep it going'} pct={items.length ? taken / items.length * 100 : 0} grad="linear-gradient(90deg,#24c8b5,#69dfc9)" />
        <Stat t="Adherence rate" i="↗" bg="#f1eaff" fg="#9a75e8" n={rate + '%'} foot="Based on your recorded doses" pct={rate} grad="linear-gradient(90deg,#a78bfa,#5b7cfa)" />
        <Stat t="Need a refill" i="♧" bg="#fff3df" fg="#e89a18" n={low.length} foot={low.length ? `${low.length} medicine${low.length > 1 ? 's' : ''} at or below threshold` : 'No refills needed'} pct={Math.min(100, low.length * 18)} grad="linear-gradient(90deg,#f5a524,#f8cc71)" />
      </div>
      <div className="grid-main">
        <div className="panel">
          <div className="panel-head"><div><div className="panel-title">Today's medication timeline</div><div className="panel-subtitle">Your day, dose by dose</div></div><button className="text-link" onClick={() => c.go('schedule')}>Full schedule ↗</button></div>
          <Timeline c={c} items={items} compact />
        </div>
        <div className="side-stack">
          <div className="panel next-card">
            {!next ? (
              <>
                <div className="panel-title">Your next dose</div>
                <p style={{ color: '#4a5f85' }}>Add a medicine to see your next reminder here.</p>
                <button className="btn btn-primary" onClick={() => c.setModal({ type: 'med' })}>＋ Add medicine</button>
              </>
            ) : (
              <>
                <div className="panel-title">Next dose <span style={{ float: 'right', color: '#4a6fa5', fontSize: 11 }}>✦ TODAY</span></div>
                <div className="next-label"><span className="pulse" />{next.status === 'missed' ? 'Dose may be overdue' : next.status === 'taken' ? 'You have logged today’s doses' : 'Coming up in your routine'}</div>
                <div className="next-med"><DoseIcon m={next.m} /><div><h3>{next.m.name}</h3><p>{next.m.dosage}</p></div></div>
                <div className="next-time">{timeLabel(next.time)}</div>
                <p className="next-instructions">{next.m.food || 'Follow your prescribed instructions'} · {Math.max(0, next.m.stock)} tablets in stock</p>
                {next.status === 'taken'
                  ? <button className="btn btn-teal" disabled>✓ Logged for today</button>
                  : <button className="btn btn-primary" onClick={() => c.take(next.m.id, next.time)}>✓ &nbsp; Mark as taken</button>}
              </>
            )}
          </div>
          <div className="panel">
            <div className="panel-head"><div><div className="panel-title">Refill reminders <span style={{ color: 'var(--amber)' }}>●</span></div><div className="panel-subtitle">Don't let your supply run out</div></div><button className="text-link" onClick={() => c.go('medicines')}>View all</button></div>
            <div className="refill-list">
              {low.length ? low.slice(0, 5).map((m) => (
                <div className="refill-item" key={m.id}>
                  <DoseIcon m={m} />
                  <div className="refill-info"><strong>{m.name}</strong><small>{m.stock} tablets remaining</small><div className="stock-bar"><span style={{ width: Math.min(100, Math.max(3, m.stock / Math.max(1, m.threshold) * 100)) + '%' }} /></div></div>
                  <button className="btn btn-light" onClick={() => c.setModal({ type: 'refill', id: m.id })}>Refill</button>
                </div>
              )) : <Empty icon="✓" title="Stock looks good" style={{ padding: 18 }}><span>No low-stock medicines right now.</span></Empty>}
            </div>
          </div>
        </div>
      </div>
      <div className="bottom-grid">
        <div className="panel chart-panel">
          <div className="panel-head"><div><div className="panel-title">Your consistency</div><div className="panel-subtitle">Dose completion over the last 7 days</div></div><div className="chart-legend"><span><i className="legend-dot" style={{ background: 'var(--blue)' }} />Completed</span><span><i className="legend-dot" style={{ background: '#c6f2eb' }} />Missed</span></div></div>
          <div className="chart-area">
            <div className="chart-summary"><strong>{rate}%</strong><span>↗ steady progress</span></div>
            <svg className="chart" viewBox="0 0 560 145" preserveAspectRatio="none" aria-label="Weekly adherence chart">
              <defs><linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#5b7cfa" stopOpacity=".2" /><stop offset="100%" stopColor="#5b7cfa" stopOpacity="0" /></linearGradient></defs>
              <path d="M0 115 C35 100 45 70 90 82 S145 50 180 65 S240 30 270 48 S330 68 360 42 S420 58 450 29 S515 44 560 16 L560 145 L0 145Z" fill="url(#chartFill)" />
              <path d="M0 115 C35 100 45 70 90 82 S145 50 180 65 S240 30 270 48 S330 68 360 42 S420 58 450 29 S515 44 560 16" fill="none" stroke="#5b7cfa" strokeWidth="3" strokeLinecap="round" />
              <g fill="#fff" stroke="#5b7cfa" strokeWidth="3">{[[90, 82], [180, 65], [270, 48], [360, 42], [450, 29], [560, 16]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" />)}</g>
            </svg>
            <div className="chart-labels">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <span key={d}>{d}</span>)}</div>
          </div>
        </div>
        <div className="panel">
          <div className="panel-head"><div><div className="panel-title">Quick actions</div><div className="panel-subtitle">A little shortcut for your day</div></div></div>
          <div className="quick-actions">
            <button className="quick-action" onClick={() => c.setModal({ type: 'med' })}><span>＋</span><strong>Add medicine</strong><small>Set up a new reminder</small></button>
            <button className="quick-action" onClick={() => c.go('orders')}><span>🛍</span><strong>Order refills</strong><small>Restock your essentials</small></button>
            <button className="quick-action" onClick={() => c.go('history')}><span>↺</span><strong>Dose history</strong><small>Review your progress</small></button>
            <button className="quick-action" onClick={() => c.go('profile')}><span>♙</span><strong>My profile</strong><small>Update your details</small></button>
          </div>
        </div>
      </div>
    </>
  );
}
