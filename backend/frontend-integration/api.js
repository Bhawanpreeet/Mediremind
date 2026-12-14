const API = 'http://localhost:8080/api';

async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Request failed: ${response.status}`);
  return data;
}
export const api = {
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  medicines: (userId) => request(`/medicines?userId=${userId}`),
  addMedicine: (userId, body) => request(`/medicines?userId=${userId}`, { method: 'POST', body: JSON.stringify(body) }),
  updateMedicine: (userId, id, body) => request(`/medicines/${id}?userId=${userId}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteMedicine: (userId, id) => request(`/medicines/${id}?userId=${userId}`, { method: 'DELETE' }),
  profile: (userId) => request(`/profile?userId=${userId}`),
  saveProfile: (userId, body) => request(`/profile?userId=${userId}`, { method: 'PUT', body: JSON.stringify(body) }),
  doses: (userId) => request(`/doses?userId=${userId}`),
  logDose: (userId, body) => request(`/doses?userId=${userId}`, { method: 'POST', body: JSON.stringify(body) }),
  orders: (userId) => request(`/orders?userId=${userId}`),
  placeOrder: (userId, body) => request(`/orders?userId=${userId}`, { method: 'POST', body: JSON.stringify(body) }),
};
