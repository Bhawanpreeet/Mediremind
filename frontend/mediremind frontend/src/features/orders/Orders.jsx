import { useState, useEffect } from 'react';
import { timeLabel, dateLabel, todayISO, localDateISO, getTimes, isLow, isMiss, doseItems, download, initials } from '../../utils.js';
import { DoseIcon, StatusPill, Empty, SectionHead, Timeline } from '../../ui.jsx';
import { api } from '../../api.js';

export function Orders({ c }) {
  const { state } = c, [ph, setPh] = useState('0'), [slot, setSlot] = useState('Today · 4 PM – 7 PM');
  const [catalogQuery, setCatalogQuery] = useState(''), [catalogResults, setCatalogResults] = useState([]), [catalogLoading, setCatalogLoading] = useState(false), [catalogError, setCatalogError] = useState('');
  const searchCatalog = async (e) => { e.preventDefault(); if (catalogQuery.trim().length < 2) return; setCatalogLoading(true); setCatalogError(''); try { const data = await api.catalogSearch(catalogQuery.trim()); setCatalogResults(data.results || []); if (!(data.results || []).length) setCatalogError('No matching medicine names found.'); } catch (err) { setCatalogError(err.message); } finally { setCatalogLoading(false); } };
  const addCatalogMedicine = async (item) => { try { await c.saveMedicine({ name: item.name, dosage: '', stock: 0, threshold: 12, frequency: 'Daily', food: 'As directed', notes: `Catalogue reference: RxNorm ${item.rxcui}. Verify medicine and dosage with a pharmacist.`, colour: 'blue', price: '0.00', times: ['09:00'] }); c.toast(`${item.name} added to My Medicines. Add the prescribed dosage after consulting your prescription.`, 'success'); } catch (err) { c.toast(`Could not add medicine: ${err.message}`, 'warning'); } };
  const PH = ['MediCare Pharmacy', 'Wellness Plus', 'City Health Pharmacy'];
  const rows = state.orders.map((o) => ({ o, m: state.medicines.find((x) => x.id === o.medicineId) })).filter((r) => r.m);
  const qty = rows.reduce((n, r) => n + r.o.qty, 0), sub = rows.reduce((n, r) => n + Number(r.m.price || 120) * r.o.qty, 0), delivery = rows.length ? 40 : 0;
  const setQty = (id, d) => c.upd((n) => { const o = n.orders.find((x) => x.medicineId === id); if (o) o.qty = Math.max(1, Math.min(20, o.qty + d)); });
  const addLow = () => {
    const low = state.medicines.filter(isLow);
    c.upd((n) => low.forEach((m) => { const o = n.orders.find((x) => x.medicineId === m.id); if (o) o.qty = Math.min(20, o.qty + 1); else n.orders.push({ medicineId: m.id, qty: 1 }); }));
    c.toast(low.length ? `${low.length} low-stock medicine${low.length > 1 ? 's' : ''} added to your basket.` : 'No low-stock medicines to add.', low.length ? 'success' : 'warning');
  };
  const checkout = () => {
    if (!rows.length) { c.toast('Add a medicine to your basket first.', 'warning'); return; }
    const total = '₹' + (sub + delivery).toFixed(2);
    if (confirm(`Demo order review\n\nPharmacy: ${PH[ph]}\nDelivery: ${slot}\nEstimated total: ${total}\n\nThis is a prototype only. No real order or payment will be made. Continue with demo confirmation?`)) {
      c.upd((n) => { n.lastDemoOrder = { date: new Date().toISOString(), pharmacy: PH[ph], slot, total, items: n.orders.map((o) => ({ ...o })) }; });
      c.toast('Demo order reviewed successfully. No real order was placed.');
    }
  };
  return (
    <>
      <SectionHead title="Order Medicine" sub="Prepare a refill order for your tracked medicines."><span className="status-pill pill-upcoming">DEMO CHECKOUT</span></SectionHead>
      <div className="notice">✦ <b>Medicine database:</b> Search the free RxNorm catalogue from the U.S. National Library of Medicine. It provides medicine names and identifiers, not Indian pharmacy stock, prices, or ordering.</div>
      <div className="panel" style={{ marginBottom: 18, padding: 20 }}>
        <div className="panel-title">Search medicine database</div><div className="panel-subtitle" style={{ marginBottom: 12 }}>Find generic and normalized medicine names using RxNorm.</div>
        <form onSubmit={searchCatalog} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input className="input" aria-label="Medicine name" placeholder="Enter a medicine name, e.g. ibuprofen" value={catalogQuery} onChange={e => setCatalogQuery(e.target.value)} style={{ flex: '1 1 240px' }} />
          <button className="btn btn-primary" disabled={catalogLoading}>{catalogLoading ? 'Searching…' : 'Search catalogue'}</button>
        </form>
        {catalogError && <p className="muted" style={{ marginTop: 10 }}>{catalogError}</p>}
        {catalogResults.length > 0 && <div style={{ marginTop: 14 }}>{catalogResults.map(item => <div key={item.rxcui} className="order-item" style={{ padding: '12px 0' }}><div className="order-info"><strong>{item.name}</strong><small>RxNorm ID: {item.rxcui} · Database match score: {item.score || '—'}</small></div><button className="btn btn-light" onClick={() => addCatalogMedicine(item)}>＋ Add to My Medicines</button></div>)}</div>}
        <small className="muted" style={{ display: 'block', marginTop: 10 }}>RxNorm is primarily a U.S. normalized drug terminology. Indian brand names, MRP, availability and delivery are not guaranteed.</small>
      </div>
      <div className="notice">Checkout below is still a local demonstration. No pharmacy order, payment, or delivery is created.</div>
      <div className="order-layout">
        <div className="panel">
          <div className="panel-head"><div><div className="panel-title">Your refill basket</div><div className="panel-subtitle">Adjust quantities before reviewing your order</div></div><button className="text-link" onClick={addLow}>＋ Add low-stock medicines</button></div>
          {rows.length ? rows.map(({ o, m }) => (
            <div className="order-item" key={m.id}>
              <DoseIcon m={m} />
              <div className="order-info"><strong>{m.name}</strong><small>{m.dosage} · illustrative price ₹{m.price || 120}/pack</small></div>
              <div className="qty-control"><button onClick={() => setQty(m.id, -1)} aria-label="Decrease quantity">−</button><span>{o.qty}</span><button onClick={() => setQty(m.id, 1)} aria-label="Increase quantity">＋</button></div>
              <strong style={{ fontSize: 12, minWidth: 60, textAlign: 'right' }}>₹{(Number(m.price || 120) * o.qty).toFixed(0)}</strong>
              <button className="text-link" onClick={() => { c.upd((n) => { n.orders = n.orders.filter((x) => x.medicineId !== m.id); }); c.toast('Removed from refill basket.', 'warning'); }}>×</button>
            </div>
          )) : <Empty icon="🛍" title="Your refill basket is empty">Add low-stock medicines or browse your medicine list to prepare a demo order.<button className="btn btn-light" style={{ marginTop: 13 }} onClick={addLow}>Add low-stock medicines</button></Empty>}
        </div>
        <div className="panel order-summary">
          <h3>Order summary</h3>
          <div className="field" style={{ marginBottom: 14 }}><label htmlFor="pharm">Pharmacy partner</label><select className="select" id="pharm" value={ph} onChange={(e) => setPh(e.target.value)}>{PH.map((p, i) => <option key={p} value={i}>{p}</option>)}</select></div>
          <div className="field"><label htmlFor="slot">Preferred delivery window</label><select className="select" id="slot" value={slot} onChange={(e) => setSlot(e.target.value)}><option>Today · 4 PM – 7 PM</option><option>Tomorrow · 9 AM – 12 PM</option><option>Tomorrow · 5 PM – 8 PM</option></select></div>
          <div className="summary-line" style={{ marginTop: 22 }}><span>Items ({qty})</span><strong>₹{sub.toFixed(2)}</strong></div>
          <div className="summary-line"><span>Delivery estimate</span><strong>₹{delivery.toFixed(2)}</strong></div>
          <div className="summary-line"><span>Prototype discount</span><strong style={{ color: 'var(--green)' }}>−₹0.00</strong></div>
          <div className="summary-line summary-total"><span>Estimated total</span><strong>₹{(sub + delivery).toFixed(2)}</strong></div>
          <button className="btn btn-primary" onClick={checkout}>Review demo order →</button>
          <p className="muted" style={{ fontSize: 10, lineHeight: 1.6, textAlign: 'center' }}>Prices are illustrative only. Check with a qualified pharmacist before ordering.</p>
        </div>
      </div>
    </>
  );
}
