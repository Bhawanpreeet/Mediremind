const FEATURES = [
  ['⏰', 'Smart reminders', 'Dose alerts at the right time, with one tap to log what you have taken.'],
  ['💊', 'Refill alerts', 'Track your stock and get warned before a medicine runs out.'],
  ['🗓', 'Schedule and calendar', 'See your whole day, or any date, laid out dose by dose.'],
  ['📋', 'Dose history', 'A clear record of taken, missed and skipped doses you can export.'],
  ['📈', 'Health analytics', 'Understand your consistency with simple charts and an adherence score.'],
  ['🛍', 'Order medicine', 'Prepare a refill basket for your low-stock medicines in a few taps.'],
];
const STEPS = [
  ['Add your medicines', 'Enter the name, dosage, time and stock for each medicine.'],
  ['Get timely reminders', 'MediRemind shows your next dose and what is coming up today.'],
  ['Track your progress', 'Watch your adherence grow and refill before you run low.'],
];
const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

export const Brand = () => (
  <><span className="brand-mark">✚</span><span className="brand-name">Medi<span>Remind</span></span></>
);

export default function Landing({ go }) {
  return (
    <div id="gate">
      <div id="landing">
        <div className="lp-wrap">
          <nav className="lp-nav">
            <button className="lp-brand" onClick={() => go('landing')}><Brand /></button>
            <div className="lp-links">
              <a onClick={() => scrollTo('lpFeatures')}>Features</a>
              <a onClick={() => scrollTo('lpHow')}>How it works</a>
              <button className="btn btn-primary" onClick={() => go('signup')}>Get started</button>
            </div>
          </nav>
          <section className="lp-hero">
            <div>
              <span className="lp-pill">✦ Smart care, made simple</span>
              <h1>Never miss a dose. <em>Stay in rhythm.</em></h1>
              <p>MediRemind keeps your medicines, reminders, refills and progress in one calm, easy-to-use space, so you can focus on feeling well.</p>
              <div className="lp-cta">
                <button className="btn btn-primary" onClick={() => go('signup')}>Create free account →</button>
                <button className="btn btn-outline" onClick={() => go('login')}>Log in</button>
              </div>
              <div className="lp-trust"><span>✓ Timely reminders</span><span>✓ Refill alerts</span><span>✓ Progress tracking</span></div>
            </div>
            <div className="lp-mock">
              <div className="lp-chip">Adherence<b>86%</b></div>
              <div className="lp-next">
                <small>● NEXT DOSE · TODAY</small>
                <div className="lp-nm"><span className="lp-ic">🟠</span><div><b>Vitamin D3</b><br /><small>1 softgel · 1000 IU</small></div></div>
                <div className="lp-time">8:00 AM</div>
                <div className="lp-take">✓ Mark as taken</div>
              </div>
              {[['#24c8b5', 'Omega-3', '8:30 AM · Taken'], ['#5b7cfa', 'Metformin', '1:00 PM · Upcoming'], ['#a78bfa', 'Magnesium', '8:30 PM · Upcoming']].map(([c, n, t]) => (
                <div className="lp-row" key={n}><i style={{ background: c }} />{n}<em>{t}</em></div>
              ))}
            </div>
          </section>
        </div>
        <section className="lp-sec" id="lpFeatures">
          <div className="lp-wrap">
            <h2>Everything for your routine</h2>
            <p>Simple tools that make taking medicine on time feel effortless.</p>
            <div className="lp-grid">{FEATURES.map(([i, t, d]) => <div className="lp-card" key={t}><span className="lp-ic">{i}</span><h3>{t}</h3><p>{d}</p></div>)}</div>
          </div>
        </section>
        <section className="lp-sec" id="lpHow">
          <div className="lp-wrap">
            <h2>How it works</h2>
            <p>Up and running in three easy steps.</p>
            <div className="lp-grid">{STEPS.map(([t, d], i) => <div className="lp-card lp-step" key={t}><b>{i + 1}</b><h3>{t}</h3><p>{d}</p></div>)}</div>
          </div>
        </section>
        <div className="lp-wrap">
          <div className="lp-band">
            <h2>Start your healthier routine today</h2>
            <p>Create your free account in under a minute.</p>
            <button className="btn btn-primary" onClick={() => go('signup')} style={{ padding: '15px 26px', fontSize: 14 }}>Get started →</button>
          </div>
          <div className="lp-foot"><span>© 2026 MediRemind · Smart care, made simple</span><span>Prototype only · Not a substitute for professional medical advice</span></div>
        </div>
      </div>
    </div>
  );
}
