const API = 'http://localhost:8080/api';

async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || data.error || `Request failed (${response.status})`);
  return data;
}

export const api = {
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  medicines: (userId) => request(`/medicines?userId=${encodeURIComponent(userId)}`),
  addMedicine: (userId, body) => request(`/medicines?userId=${userId}`, { method: 'POST', body: JSON.stringify(body) }),
  updateMedicine: (userId, id, body) => request(`/medicines/${id}?userId=${userId}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteMedicine: (userId, id) => request(`/medicines/${id}?userId=${userId}`, { method: 'DELETE' }),
  doses: (userId) => request(`/doses?userId=${encodeURIComponent(userId)}`),
  logDose: (userId, body) => request(`/doses?userId=${encodeURIComponent(userId)}`, { method: 'POST', body: JSON.stringify(body) }),
  profile: (userId) => request(`/profile?userId=${encodeURIComponent(userId)}`),
  saveProfile: (userId, body) => request(`/profile?userId=${encodeURIComponent(userId)}`, { method: 'PUT', body: JSON.stringify(body) }),
  catalogSearch: (query) => request(`/catalog/search?q=${encodeURIComponent(query)}`),
  settings: (userId) => request(`/settings?userId=${encodeURIComponent(userId)}`),
  saveSettings: (userId, body) => request(`/settings?userId=${encodeURIComponent(userId)}`, { method: 'PUT', body: JSON.stringify(body) }),
};

export function normalizeMedicine(m) {
  let times = m.times;
  if (typeof times === 'string') { try { times = JSON.parse(times); } catch { times = ['09:00']; } }
  if (!Array.isArray(times) || !times.length) times = ['09:00'];
  return { ...m, id: String(m.id), stock: Number(m.stock), threshold: Number(m.threshold), price: Number(m.price || 120), times, time: times[0] };
}

export function normalizeDose(d) {
  return { ...d, id: String(d.id), medicineId: String(d.medicineId), date: String(d.date).slice(0, 10), time: String(d.time).slice(0, 5) };
}
