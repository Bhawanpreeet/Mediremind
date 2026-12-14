import { useState, useEffect } from 'react';
import { timeLabel, dateLabel, todayISO, localDateISO, getTimes, isLow, isMiss, doseItems, download, initials } from '../../utils.js';
import { DoseIcon, StatusPill, Empty, SectionHead, Timeline } from '../../ui.jsx';

export function Settings({ c }) {
  const s = c.state.settings;
  const Row = ({ k, title, sub }) => <div className="setting-row"><div><strong>{title}</strong><small>{sub}</small></div><button className={'toggle' + (s[k] ? ' on' : '')} onClick={() => c.toggle(k)} aria-label={'Toggle ' + title} /></div>;
  const notify = async () => {
    if (!('Notification' in window)) { c.toast('Browser notifications are not supported here.', 'warning'); return; }
    try { const p = await Notification.requestPermission(); c.toast(p === 'granted' ? 'Browser notifications enabled. Keep this page open for reminders.' : `Notification permission: ${p}.`, p === 'granted' ? 'success' : 'warning'); } catch (e) { c.toast('Could not request notification permission.', 'warning'); }
  };
  return (
    <>
      <SectionHead title="Settings" sub="Make MediRemind work the way you prefer." />
      <div className="panel" style={{ padding: 22, marginBottom: 20 }}>
        <div className="panel-title">Reminders & notifications</div><div className="panel-subtitle">Choose how this browser helps you stay on schedule</div>
        <div className="setting-row"><div><strong>Browser notifications</strong><small>Ask this browser for permission to show dose reminders.</small></div><button className="btn btn-outline" onClick={notify}>Enable notifications</button></div>
        <Row k="inPage" title="In-page dose alerts" sub="Show a visual reminder while MediRemind is open." />
        <Row k="lowStock" title="Low-stock warnings" sub="Highlight medicines with 12 tablets or fewer." />
        <div className="setting-row"><div><strong>Missed-dose grace period</strong><small>Display a missed-dose alert 30 minutes after the scheduled time.</small></div><span className="status-pill pill-upcoming">30 MINUTES</span></div>
      </div>
      <div className="panel" style={{ padding: 22, marginBottom: 20 }}>
        <div className="panel-title">Appearance & accessibility</div><div className="panel-subtitle">Personalise the interface</div>
        <Row k="compact" title="Compact interface" sub="Use slightly tighter spacing throughout the dashboard." />
        <Row k="reducedMotion" title="Reduced motion" sub="Minimise interface transitions and animations." />
      </div>
      <div className="panel" style={{ padding: 22 }}>
        <div className="panel-title">Your data</div><div className="panel-subtitle">Your preferences are saved to your MediRemind MySQL account.</div>
        <div className="setting-row"><div><strong>Export your data</strong><small>Download a JSON snapshot of the data currently loaded in this browser.</small></div><button className="btn btn-outline" onClick={() => download('mediremind-backup.json', JSON.stringify(c.state, null, 2))}>⇩ Export JSON</button></div>
        <div className="setting-row"><div><strong>Restore sample data</strong><small>Reset this prototype to the original sample medicines and history.</small></div><button className="btn btn-outline" onClick={c.restore}>Restore demo</button></div>
        <div className="setting-row"><div><strong>Clear all local data</strong><small>Remove saved medicines, profile and dose logs from this browser.</small></div><button className="btn btn-danger" onClick={c.clear}>Clear data</button></div>
      </div>
    </>
  );
}
