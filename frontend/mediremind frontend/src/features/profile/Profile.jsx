import { useState, useEffect } from 'react';
import { timeLabel, dateLabel, todayISO, localDateISO, getTimes, isLow, isMiss, doseItems, download, initials } from '../../utils.js';
import { DoseIcon, StatusPill, Empty, SectionHead, Timeline } from '../../ui.jsx';

export function Profile({ c }) {
  const p = c.state.profile, [f, setF] = useState({ ...p });
  useEffect(() => setF({ ...p }), [p]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = async () => { try { await c.saveProfile({ name: f.name.trim() || 'MediRemind User', email: f.email.trim(), phone: f.phone.trim(), dob: f.dob, emergency: f.emergency.trim(), timeFormat: f.timeFormat }); } catch (e) { c.toast(`Could not save profile: ${e.message}`, 'warning'); } };
  return (
    <>
      <SectionHead title="My Profile" sub="Your personal details and care preferences."><button className="btn btn-primary" onClick={save}>Save changes</button></SectionHead>
      <div className="profile-layout">
        <div className="panel profile-card"><div className="profile-avatar">{initials(p.name)}</div><div><h2>{p.name}</h2><p>{p.email}</p><span className="profile-badge">✦ Personal account</span></div></div>
        <div className="panel profile-details">
          <h3>Personal information</h3>
          <div className="form-grid">
            <div className="field"><label htmlFor="pn">Full name</label><input id="pn" value={f.name} onChange={set('name')} /></div>
            <div className="field"><label htmlFor="pe">Email address</label><input id="pe" type="email" value={f.email} onChange={set('email')} /></div>
            <div className="field"><label htmlFor="pp">Phone number</label><input id="pp" type="tel" value={f.phone || ''} onChange={set('phone')} placeholder="+91 00000 00000" /></div>
            <div className="field"><label htmlFor="pd">Date of birth (optional)</label><input id="pd" type="date" value={f.dob || ''} onChange={set('dob')} /></div>
            <div className="field"><label htmlFor="pm">Emergency contact (optional)</label><input id="pm" value={f.emergency || ''} onChange={set('emergency')} placeholder="Contact name or number" /></div>
            <div className="field"><label htmlFor="pt">Time format</label><select id="pt" value={f.timeFormat || '12'} onChange={set('timeFormat')}><option value="12">12-hour (AM/PM)</option><option value="24">24-hour</option></select></div>
          </div>
          <div className="form-actions"><button className="btn btn-outline" onClick={() => setF({ ...p })}>Reset form</button><button className="btn btn-primary" onClick={save}>Save profile</button></div>
        </div>
      </div>
    </>
  );
}
