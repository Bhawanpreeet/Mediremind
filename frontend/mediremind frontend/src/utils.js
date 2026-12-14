export const STORE = 'mediremindPrototypeV1';
export const USERS = 'mediremindUsers';
export const SESSION = 'mediremindSession';

export const palette = {
  blue: { bg: '#edf0ff', fg: '#5b7cfa', emoji: '💊' },
  teal: { bg: '#e4faf6', fg: '#20b7a6', emoji: '🟢' },
  lav: { bg: '#f1eaff', fg: '#9a75e8', emoji: '🟣' },
  amber: { bg: '#fff3df', fg: '#e89a18', emoji: '🟠' },
  pink: { bg: '#fff0f3', fg: '#e86c8a', emoji: '🌸' },
};

const p2 = (n) => String(n).padStart(2, '0');
export const localDateISO = (d) => { const x = new Date(d); return `${x.getFullYear()}-${p2(x.getMonth() + 1)}-${p2(x.getDate())}`; };
export const todayISO = () => localDateISO(new Date());
export const nowTime = () => { const d = new Date(); return `${p2(d.getHours())}:${p2(d.getMinutes())}`; };
export const timeLabel = (t) => { if (!t) return '—'; const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${p2(m)} ${h >= 12 ? 'PM' : 'AM'}`; };
export const dateLabel = (d, o = { weekday: 'short', month: 'short', day: 'numeric' }) => new Date(d + 'T12:00:00').toLocaleDateString('en-IN', o);
export const uid = () => 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const initials = (n) => (n || 'Medi Remind').trim().split(/\s+/).slice(0, 2).map((s) => s[0]?.toUpperCase() || '').join('');
export const getTimes = (m) => (Array.isArray(m.times) && m.times.length ? m.times : [m.time || '09:00']).slice().sort();
export const isLow = (m) => m.stock <= Number(m.threshold ?? 12);
export const isMiss = (s) => s === 'missed' || s === 'skipped';

const baseProfile = { name: 'MediRemind User', email: '', phone: '', dob: '', emergency: '', timeFormat: '12' };
const baseSettings = { inPage: true, lowStock: true, compact: false, reducedMotion: false };

export const emptyState = () => ({ medicines: [], history: [], profile: { ...baseProfile }, orders: [], settings: { ...baseSettings } });

export const seed = () => {
  const d = todayISO(), y = localDateISO(Date.now() - 86400000), y2 = localDateISO(Date.now() - 2 * 86400000);
  const medicines = [
    { id: 'm1', name: 'Vitamin D3', dosage: '1 softgel · 1000 IU', time: '08:00', stock: 8, threshold: 12, frequency: 'Daily', food: 'With food', colour: 'amber', notes: 'Morning routine', times: ['08:00'] },
    { id: 'm2', name: 'Omega-3', dosage: '1 capsule · 1000 mg', time: '08:30', stock: 24, threshold: 12, frequency: 'Daily', food: 'After food', colour: 'teal', notes: '', times: ['08:30'] },
    { id: 'm3', name: 'Metformin', dosage: '1 tablet · 500 mg', time: '13:00', stock: 18, threshold: 12, frequency: 'Twice daily', food: 'With food', colour: 'blue', notes: 'Sample medicine — follow clinician instructions', times: ['13:00', '20:00'] },
    { id: 'm4', name: 'Magnesium', dosage: '1 tablet · 200 mg', time: '20:30', stock: 6, threshold: 12, frequency: 'Daily', food: 'After food', colour: 'lav', notes: '', times: ['20:30'] },
    { id: 'm5', name: 'Allergy relief', dosage: '1 tablet', time: '18:00', stock: 28, threshold: 12, frequency: 'Daily', food: 'As directed', colour: 'pink', notes: 'Sample entry', times: ['18:00'] },
  ];
  const log = (i, date, time, status) => ({ id: uid(), medicineId: medicines[i].id, name: medicines[i].name, dosage: medicines[i].dosage, date, time, status });
  const history = [
    log(0, d, '08:00', 'taken'), log(1, d, '08:30', 'taken'), log(2, d, '08:00', 'taken'),
    log(0, y, '08:00', 'taken'), log(1, y, '08:30', 'taken'), log(2, y, '20:00', 'missed'), log(3, y2, '20:30', 'taken'),
  ];
  return { medicines, history, profile: { ...baseProfile, name: 'Bhawanpreet Singh', email: 'bhawanpreet@example.com' }, orders: [], settings: { ...baseSettings } };
};

export const load = () => {
  try { const s = JSON.parse(localStorage.getItem(STORE)); if (s && s.medicines) return s; } catch (e) { /* ignore */ }
  return seed();
};

export const doseItems = (s) => {
  const d = todayISO(), now = nowTime(), out = [];
  s.medicines.forEach((m) => getTimes(m).forEach((t) => {
    const log = s.history.find((h) => h.medicineId === m.id && h.date === d && h.time === t);
    let status = log?.status || 'upcoming';
    if (!log && t < now && (new Date(`${d}T${now}`) - new Date(`${d}T${t}`)) / 60000 >= 30) status = 'missed';
    out.push({ m, time: t, status });
  }));
  return out.sort((a, b) => a.time.localeCompare(b.time));
};

export const download = (name, content, type = 'application/json') => {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
};

export const sha = async (s) => {
  try {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
    return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
  } catch (e) { return s; }
};
