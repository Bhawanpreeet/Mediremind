# Connect the existing React UI

1. Copy `api.js` into `mediremind/src/api.js`.
2. Import it where needed: `import { api } from './api';` (adjust relative path).
3. In `Auth.jsx`, replace the localStorage-only `submit` logic with:
```js
const result = signup
  ? await api.register({ name, email, password: f.pass })
  : await api.login({ email, password: f.pass });
localStorage.setItem('mediremindUser', JSON.stringify(result));
onEnter(result.name, result.email);
```
4. Save the returned `id` as the current user ID. For this starter, retrieve it with:
```js
const user = JSON.parse(localStorage.getItem('mediremindUser'));
const userId = user.id;
```
5. Replace local-state loading/saving in `App.jsx` gradually:
```js
const medicines = await api.medicines(userId);
```
For medicine creation/edit/delete, call `api.addMedicine`, `api.updateMedicine`, and `api.deleteMedicine`, then refresh the list from the server.
6. For dose logging call `api.logDose(userId, { medicineId, date, time, status: 'taken' })`.
7. For checkout call `api.placeOrder(userId, { pharmacy, deliverySlot, address, pincode, items: [{ medicineId, qty }] })`.

Important: Your current `App.jsx` saves the whole application state in `localStorage`; the backend does not automatically replace that behaviour. Migrate one feature at a time (start with authentication, then medicines, then doses, then orders). Avoid writing to both localStorage and MySQL as competing sources of truth.
