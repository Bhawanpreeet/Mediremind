import { useState } from 'react';
import { Brand } from './Landing.jsx';
import { api } from './api.js';


export default function Auth({ mode, setMode, onBack, onEnter }) {
  const [f, setF] = useState({ name: '', email: '', pass: '' }), [err, setErr] = useState('');
  const signup = mode === 'signup', set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const switchTo = (m) => { setMode(m); setErr(''); };

  const submit = async (e) => {
    e.preventDefault();
    const email = f.email.trim().toLowerCase(), name = f.name.trim();
    setErr('');
    if (signup && !name) return setErr('Please enter your name.');
    if (f.pass.length < 8) return setErr('Use at least 8 characters for your password.');
    try {
      const user = signup
        ? await api.register({ name, email, password: f.pass })
        : await api.login({ email, password: f.pass });
      onEnter(user);
    } catch (error) {
      setErr(error.message || 'Unable to authenticate. Check that the Java backend is running.');
    }
  };

  return (
    <div id="gate">
      <div id="auth">
        <button className="au-back" onClick={onBack}>← Back to home</button>
        <div className="au-card">
          <div className="au-side">
            <div className="lp-brand"><Brand /></div>
            <div><h2>Your health, in rhythm.</h2><p>Reminders, refills and progress tracking, all in one calm place.</p></div>
            <p>Your account is securely checked by the MediRemind Java server.</p>
          </div>
          <form className="au-form" onSubmit={submit}>
            <h1>{signup ? 'Create your account' : 'Welcome back'}</h1>
            <p className="muted" style={{ margin: '-8px 0 0' }}>{signup ? 'Start building your medicine routine in minutes.' : 'Log in to see today’s doses.'}</p>
            {signup && <div className="field"><label htmlFor="auName">Full name</label><input id="auName" autoComplete="name" placeholder="Your name" value={f.name} onChange={set('name')} /></div>}
            <div className="field"><label htmlFor="auEmail">Email address</label><input id="auEmail" type="email" required autoComplete="email" placeholder="you@example.com" value={f.email} onChange={set('email')} /></div>
            <div className="field"><label htmlFor="auPass">Password</label><input id="auPass" type="password" required autoComplete={signup ? 'new-password' : 'current-password'} placeholder="Enter your password" value={f.pass} onChange={set('pass')} /></div>
            <div className="au-err" role="alert">{err}</div>
            <button className="btn btn-primary" type="submit">{signup ? 'Create account' : 'Log in'}</button>
            
            <div className="au-link">
              {signup ? <>Already have an account? <a onClick={() => switchTo('login')}>Log in</a></> : <>New to MediRemind? <a onClick={() => switchTo('signup')}>Create an account</a></>}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
