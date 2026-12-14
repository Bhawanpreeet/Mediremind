import { useState } from 'react';
import { Modal, ModalHead } from './ui.jsx';
import { getTimes, isLow, timeLabel, uid, doseItems } from './utils.js';

export function MedicineModal({ c, med }) {
  const [f, setF] = useState(med
    ? { name: med.name, dosage: med.dosage, time: getTimes(med)[0] || '09:00', stock: med.stock, frequency: med.frequency || 'Daily', food: med.food || 'As directed', threshold: med.threshold ?? 12, colour: med.colour || 'blue', notes: med.notes || '' }
    : { name: '', dosage: '', time: '09:00', stock: 30, frequency: 'Daily', food: 'As directed', threshold: 12, colour: 'blue', notes: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const close = () => c.setModal(null);
  const submit = (e) => {
    e.preventDefault();
    const name = f.name.trim(), dosage = f.dosage.trim();
    if (!name || !dosage) { c.toast('Please enter a medicine name and dosage.', 'warning'); return; }
    const m = { name, dosage, time: f.time, times: [f.time], stock: Number(f.stock), threshold: Number(f.threshold), frequency: f.frequency, food: f.food, colour: f.colour, notes: f.notes.trim(), price: med?.price || 120 };
    c.saveMedicine(m, med?.id).then(() => {
      close();
      c.toast(med ? 'Medicine details updated in MySQL.' : 'Medicine saved to MySQL.');
    }).catch((error) => c.toast(`Could not save medicine: ${error.message}`, 'warning'));
  };
  return (
    <Modal onClose={close}>
      <ModalHead title={med ? 'Edit medicine' : 'Add a medicine'} sub="Set up a medicine and its reminder schedule." onClose={close} />
      <form onSubmit={submit}>
        <div className="modal-body">
          <div className="form-grid">
            <div className="field"><label htmlFor="mn">Medicine name *</label><input id="mn" required value={f.name} onChange={set('name')} placeholder="e.g. Vitamin D3" /></div>
            <div className="field"><label htmlFor="md">Dosage *</label><input id="md" required value={f.dosage} onChange={set('dosage')} placeholder="e.g. 1 tablet · 500 mg" /></div>
            <div className="field"><label htmlFor="mt">Reminder time *</label><input id="mt" type="time" required value={f.time} onChange={set('time')} /></div>
            <div className="field"><label htmlFor="ms">Current stock (tablets) *</label><input id="ms" type="number" min="0" required value={f.stock} onChange={set('stock')} /></div>
            <div className="field"><label htmlFor="mf">Frequency</label><select id="mf" value={f.frequency} onChange={set('frequency')}>{['Daily', 'Twice daily', 'Three times daily', 'Weekly', 'As needed'].map((o) => <option key={o}>{o}</option>)}</select></div>
            <div className="field"><label htmlFor="mo">Food instructions</label><select id="mo" value={f.food} onChange={set('food')}>{['As directed', 'Before food', 'With food', 'After food'].map((o) => <option key={o}>{o}</option>)}</select></div>
            <div className="field"><label htmlFor="mr">Low-stock threshold</label><input id="mr" type="number" min="0" value={f.threshold} onChange={set('threshold')} /></div>
            <div className="field"><label htmlFor="mc">Card colour</label><select id="mc" value={f.colour} onChange={set('colour')}><option value="blue">Ocean blue</option><option value="teal">Mint teal</option><option value="lav">Soft lavender</option><option value="amber">Warm amber</option><option value="pink">Rose pink</option></select></div>
            <div className="field full"><label htmlFor="mx">Notes (optional)</label><textarea id="mx" rows="2" value={f.notes} onChange={set('notes')} placeholder="Any personal notes or instructions from your clinician" /></div>
          </div>
          <p className="muted" style={{ fontSize: 10, lineHeight: 1.5, margin: '16px 0 0' }}>Enter medication instructions exactly as prescribed by your healthcare professional. This prototype does not validate dosage safety.</p>
        </div>
        <div className="modal-foot"><button type="button" className="btn btn-outline" onClick={close}>Cancel</button><button type="submit" className="btn btn-primary">Save medicine</button></div>
      </form>
    </Modal>
  );
}

export function RefillModal({ c, id }) {
  const m = c.state.medicines.find((x) => x.id === id), [qty, setQty] = useState(30), close = () => c.setModal(null);
  if (!m) return null;
  const submit = (e) => {
    e.preventDefault();
    c.upd((n) => { n.medicines.find((x) => x.id === id).stock += Number(qty); });
    close();
    c.toast(`${m.name} stock updated to ${m.stock + Number(qty)} tablets.`);
  };
  return (
    <Modal onClose={close} width="min(430px,100%)">
      <ModalHead title="Refill medicine" sub={`${m.name} · currently ${m.stock} tablets`} onClose={close} />
      <form onSubmit={submit}>
        <div className="modal-body"><div className="field"><label htmlFor="rq">Quantity to add (tablets)</label><input id="rq" type="number" min="1" required value={qty} onChange={(e) => setQty(e.target.value)} /></div></div>
        <div className="modal-foot"><button type="button" className="btn btn-outline" onClick={close}>Cancel</button><button type="submit" className="btn btn-primary">Update stock</button></div>
      </form>
    </Modal>
  );
}

export function NotificationModal({ c }) {
  const close = () => c.setModal(null), missed = doseItems(c.state).filter((x) => x.status === 'missed'), low = c.state.medicines.filter(isLow);
  return (
    <Modal onClose={close} width="min(430px,100%)">
      <ModalHead title="Notifications" sub="Your latest reminders and stock alerts." onClose={close} />
      <div className="modal-body">
        {missed.length + low.length === 0 && <div className="empty-state"><div className="empty-icon">✓</div><strong>You are all caught up</strong>No new dose or stock alerts right now.</div>}
        {missed.map((x) => <div className="agenda-item" key={x.m.id + x.time}><div className="agenda-time">⚠ DOSE</div><div className="agenda-details"><strong>{x.m.name} may be overdue</strong><small>Scheduled for {timeLabel(x.time)}. Review your dose log.</small></div></div>)}
        {low.map((m) => (
          <div className="agenda-item" key={m.id}><div className="agenda-time">♧ STOCK</div><div className="agenda-details"><strong>{m.name} is running low</strong><small>{m.stock} tablets remaining.</small><button className="text-link" style={{ padding: '8px 0' }} onClick={() => c.setModal({ type: 'refill', id: m.id })}>Refill now ↗</button></div></div>
        ))}
      </div>
      <div className="modal-foot"><button className="btn btn-primary" onClick={close}>Got it</button></div>
    </Modal>
  );
}
