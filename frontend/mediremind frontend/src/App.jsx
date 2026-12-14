import { useState, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Landing from './Landing.jsx';
import Auth from './Auth.jsx';
import { Dashboard, Medicines, Schedule, CalendarView, History, Analytics, Orders, Profile, Settings } from './features/index.js';
import { MedicineModal, RefillModal, NotificationModal } from './modals.jsx';
import { STORE, SESSION, load, seed, emptyState, uid, todayISO, nowTime, doseItems, initials } from './utils.js';
import { api, normalizeMedicine, normalizeDose } from './api.js';

const TITLES = { dashboard: 'Dashboard', medicines: 'My Medicines', schedule: 'Medication Schedule', calendar: 'Calendar', history: 'Dose History', analytics: 'Analytics', orders: 'Order Medicine', profile: 'My Profile', settings: 'Settings' };
const MAIN_NAV = [['dashboard', '⌂', 'Dashboard'], ['medicines', '▤', 'My Medicines'], ['schedule', '◷', 'Schedule'], ['calendar', '▦', 'Calendar'], ['history', '↺', 'Dose History'], ['analytics', '▥', 'Analytics'], ['orders', '🛍', 'Order Medicine']];
const SETTING_NAMES = { inPage: 'In-page alerts', lowStock: 'Low-stock warnings', compact: 'Compact interface', reducedMotion: 'Reduced motion' };

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const [session, setSession] = useState(() => { try { const saved = JSON.parse(localStorage.getItem(SESSION)); return saved?.id ? saved : null; } catch (e) { return null; } });
  const [state, setState] = useState(load);
  const routeView = location.pathname.split('/')[2] || 'dashboard';
  const view = routeView;
  const [modal, setModal] = useState(null);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState('');
  const [toasts, setToasts] = useState([]);
  const latest = useRef(state);
  latest.current = state;

  useEffect(() => {
    if (!session?.id) return;
    Promise.all([api.medicines(session.id), api.doses(session.id), api.profile(session.id), api.settings(session.id)]).then(([medicines, doses, profile, settings]) => {
      setState((old) => ({ ...old, medicines: medicines.map(normalizeMedicine), history: doses.map(normalizeDose), profile: { ...old.profile, ...profile, dob: profile.dob ? String(profile.dob).slice(0,10) : '' }, settings: { ...old.settings, ...settings } }));
    }).catch((error) => toast(`Could not load your saved data: ${error.message}`, 'warning'));
  }, [session?.id]);

  const upd = (fn) => setState((s) => { const n = structuredClone(s); fn(n); return n; });
  const toast = (msg, type = 'success') => {
    const id = uid();
    setToasts((t) => [...t, { id, msg, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3400);
  };
  const go = (v) => { navigate(v === 'landing' ? '/' : `/${['login', 'signup'].includes(v) ? v : `app/${v}`}`); setMenu(false); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  const refreshHealthData = async () => {
    const [medicines, doses] = await Promise.all([api.medicines(session.id), api.doses(session.id)]);
    setState((old) => ({ ...old, medicines: medicines.map(normalizeMedicine), history: doses.map(normalizeDose) }));
  };
  const logDose = async (id, time, status) => {
    const m = state.medicines.find((x) => x.id === id);
    if (!m || !session?.id) return;
    try {
      await api.logDose(session.id, { medicineId: id, date: todayISO(), time, status });
      await refreshHealthData();
      toast(status === 'taken' ? `${m.name} marked as taken. Stock updated.` : `${m.name} marked as ${status}.`, status === 'taken' ? 'success' : 'warning');
    } catch (error) { toast(`Could not save dose: ${error.message}`, 'warning'); }
  };
  const take = (id, time) => logDose(id, time, 'taken');
  const undo = (id, time) => logDose(id, time, 'skipped');
  const toggle = async (k) => {
    const next = { ...state.settings, [k]: !state.settings[k] };
    upd((n) => { n.settings = next; });
    try { await api.saveSettings(session.id, next); toast(`${SETTING_NAMES[k]} ${next[k] ? 'enabled' : 'disabled'} and saved.`); }
    catch (error) { upd((n) => { n.settings = state.settings; }); toast(`Could not save settings: ${error.message}`, 'warning'); }
  };
  const saveProfile = async (profile) => {
    await api.saveProfile(session.id, profile);
    setState((old) => ({ ...old, profile: { ...old.profile, ...profile } }));
    setSession((old) => ({ ...old, name: profile.name, email: profile.email }));
    toast('Profile saved to MySQL.');
  };
  const restore = () => { if (confirm('Restore the original sample medicines and history? Your current prototype data will be replaced.')) { setState(seed()); toast('Sample data restored.'); } };
  const clear = () => { if (confirm('Clear all saved medicines, profile details, dose history and orders from this browser? This cannot be undone.')) { setState(emptyState()); toast('Local prototype data cleared.', 'warning'); } };

  const saveMedicine = async (medicine, existingId) => {
    if (!session?.id) throw new Error('Please log in again.');
    const payload = { ...medicine, times: medicine.times || [medicine.time || '09:00'] };
    if (existingId) await api.updateMedicine(session.id, existingId, payload);
    else await api.addMedicine(session.id, payload);
    const rows = await api.medicines(session.id);
    setState((old) => ({ ...old, medicines: rows.map(normalizeMedicine) }));
  };
  const deleteMedicine = async (id) => {
    if (!session?.id) throw new Error('Please log in again.');
    await api.deleteMedicine(session.id, id);
    const rows = await api.medicines(session.id);
    setState((old) => ({ ...old, medicines: rows.map(normalizeMedicine) }));
  };

  const enter = (user) => {
    const next = { id: user.id, name: user.name, email: user.email };
    try { localStorage.setItem(SESSION, JSON.stringify(next)); } catch (e) { /* ignore */ }
    setSession(next);
    setState((old) => ({ ...old, medicines: [], profile: { ...old.profile, name: user.name, email: user.email } }));
    navigate('/app/dashboard');
  };

  /* legacy local prototype login handler replaced by server authentication */
  const logout = () => {
    try { localStorage.removeItem(SESSION); } catch (e) { /* ignore */ }
    setSession(null); navigate('/');
  };

  useEffect(() => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* ignore */ } }, [state]);
  useEffect(() => {
    document.body.style.fontSize = state.settings.compact ? '13px' : '14px';
    document.documentElement.style.setProperty('--motion', state.settings.reducedMotion ? '0s' : '.2s');
  }, [state.settings.compact, state.settings.reducedMotion]);
  useEffect(() => {
    const id = setInterval(() => {
      const s = latest.current;
      if (!s.settings.inPage) return;
      const due = doseItems(s).find((x) => x.time === nowTime() && x.status === 'upcoming');
      if (!due) return;
      toast(`It's time for ${due.m.name} (${due.m.dosage}).`, 'warning');
      if ('Notification' in window && Notification.permission === 'granted') new Notification('MediRemind dose reminder', { body: `${due.m.name} · ${due.m.dosage}` });
    }, 30000);
    return () => clearInterval(id);
  }, []);

  if (!session) {
    return (
      <Routes>
        <Route path="/" element={<Landing go={go} />} />
        <Route path="/login" element={<Auth mode="login" setMode={go} onBack={() => go('landing')} onEnter={enter} />} />
        <Route path="/signup" element={<Auth mode="signup" setMode={go} onBack={() => go('landing')} onEnter={enter} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  const c = { state, upd, toast, go, take, undo, toggle, restore, clear, setModal, search, setSearch, saveMedicine, deleteMedicine, saveProfile };
  const p = state.profile, orderQty = state.orders.reduce((n, o) => n + o.qty, 0);
  const navBtn = (id, ico, label, extra) => <button key={id} className={'nav-btn' + (view === id ? ' active' : '')} onClick={() => go(id)}><span className="ico">{ico}</span> {label}{extra}</button>;

  return (
    <>
      <div className="app">
        <aside className={'sidebar' + (menu ? ' open' : '')} id="sidebar">
          <div className="brand"><div className="brand-mark">✚</div><div><div className="brand-name">Medi<span>Remind</span></div><small>Smart care, made simple</small></div></div>
          <div className="nav-label">Workspace</div>
          <nav className="nav" aria-label="Main navigation">
            {MAIN_NAV.map(([id, ico, label]) => navBtn(id, ico, label, id === 'orders' && <span className="nav-count">{orderQty}</span>))}
          </nav>
          <div className="nav-label" style={{ marginTop: 17 }}>Personal</div>
          <nav className="nav">
            {navBtn('profile', '♙', 'My Profile')}
            {navBtn('settings', '⚙', 'Settings')}
            <button className="nav-btn" onClick={logout}><span className="ico">⎋</span> Log out</button>
          </nav>
          <div className="sidebar-bottom">
            <div className="user-mini"><div className="avatar">{initials(p.name)}</div><div><strong>{p.name}</strong><small>Personal account</small></div><button className="dots" onClick={() => go('profile')} aria-label="Open profile">···</button></div>
          </div>
        </aside>
        <div className={'overlay' + (menu ? ' show' : '')} onClick={() => setMenu(false)} />
        <main className="main">
          <header className="topbar">
            <div className="top-left">
              <button className="icon-btn mobile-menu" onClick={() => setMenu(!menu)} aria-label="Open menu">☰</button>
              <div><div className="page-eyebrow">YOUR PERSONAL HEALTH SPACE</div><div className="page-title">{TITLES[view]}</div></div>
            </div>
            <div className="top-actions">
              <div className="search-wrap"><span className="search-icon">⌕</span><input type="search" value={search} placeholder="Search medicines..." aria-label="Search medicines" onChange={(e) => { setSearch(e.target.value); if (e.target.value) go('medicines'); }} /></div>
              <button className="icon-btn" title="Notifications" aria-label="Notifications" onClick={() => setModal({ type: 'notif' })}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block', margin: 'auto' }}><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></svg>
                <span className="notif-dot" />
              </button>
              <button className="top-avatar" title="Open profile" onClick={() => go('profile')}>{initials(p.name)}</button>
            </div>
          </header>
          <div className="content">
            <Routes>
              <Route path="/app/dashboard" element={<section className="view active"><Dashboard c={c} /></section>} />
              <Route path="/app/medicines" element={<section className="view active"><Medicines c={c} /></section>} />
              <Route path="/app/schedule" element={<section className="view active"><Schedule c={c} /></section>} />
              <Route path="/app/calendar" element={<section className="view active"><CalendarView c={c} /></section>} />
              <Route path="/app/history" element={<section className="view active"><History c={c} /></section>} />
              <Route path="/app/analytics" element={<section className="view active"><Analytics c={c} /></section>} />
              <Route path="/app/orders" element={<section className="view active"><Orders c={c} /></section>} />
              <Route path="/app/profile" element={<section className="view active"><Profile c={c} /></section>} />
              <Route path="/app/settings" element={<section className="view active"><Settings c={c} /></section>} />
              <Route path="*" element={<Navigate to="/app/dashboard" replace />} />
            </Routes>
            <footer style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', color: '#9aa5ba', fontSize: 10, padding: '25px 2px 0' }}><span>© 2026 MediRemind · Smart care, made simple</span><span>Prototype only · Not a substitute for professional medical advice</span></footer>
          </div>
        </main>
      </div>
      <div className="toast-stack" aria-live="polite">{toasts.map((t) => <div key={t.id} className={'toast ' + t.type}>{t.msg}</div>)}</div>
      {modal?.type === 'med' && <MedicineModal c={c} med={modal.med} />}
      {modal?.type === 'refill' && <RefillModal c={c} id={modal.id} />}
      {modal?.type === 'notif' && <NotificationModal c={c} />}
    </>
  );
}

export default function App() {
  return <BrowserRouter><AppContent /></BrowserRouter>;
}
