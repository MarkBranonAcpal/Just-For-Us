'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Share2, Copy } from 'lucide-react';
import Booth from './Booth';
import { DEFAULTS } from '@/lib/frames';
const post = (url, body) => fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json());

export function NewBooth() {
  const r = useRouter();
  return <Booth editable initial={DEFAULTS} label="Start my 4 photos" onDone={async (shots, config) => { const j = await post('/api/sessions', { shots, config }); if (j.code) r.push('/s/' + j.code); }} />;
}
export function JoinBooth({ code, config }) {
  const r = useRouter();
  return <Booth initial={config} label="Start my 4 photos" onDone={async (shots) => { const j = await post('/api/sessions/' + code, { shots }); if (j.ok) r.refresh(); }} />;
}
export function ShareBox({ code }) {
  const [ok, setOk] = useState(false);
  const r = useRouter(); const [url, setUrl] = useState(`/s/${code}`);
  useEffect(() => {
    setUrl(`${location.origin}/s/${code}`);
    const t = setInterval(() => r.refresh(), 8000); // shows the finished strip without reloading
    return () => clearInterval(t);
  }, [code, r]);
  const share = () => navigator.share ? navigator.share({ title: 'Duo Booth', text: 'Your turn! Finish our photo strip', url }).catch(() => {}) : navigator.clipboard.writeText(url).then(() => setOk(true));
  return (
    <div>
      <input readOnly value={url} onFocus={(e) => e.target.select()} />
      <div className="actions">
        <button className="btn" onClick={share}><Share2 size={18} />Send link</button>
        <button className="btn ghost" onClick={() => navigator.clipboard.writeText(url).then(() => setOk(true))}><Copy size={18} />{ok ? 'Copied' : 'Copy'}</button>
      </div>
      <p className="mut">Code: <b>{code}</b></p>
    </div>
  );
}
export function JoinCode() {
  const r = useRouter(); const [c, setC] = useState('');
  return <form onSubmit={(e) => { e.preventDefault(); c && r.push('/s/' + c.trim().split('/').pop()); }} className="row"><input placeholder="Paste a booth code or link" value={c} onChange={(e) => setC(e.target.value)} /><button className="btn ghost">Open</button></form>;
}
export function Logout() {
  const r = useRouter();
  return <button className="btn ghost sm" onClick={async () => { await post('/api/auth/logout', {}); r.push('/'); r.refresh(); }}>Log out</button>;
}
export function AdminBtn({ action, id, label, danger, ask }) {
  const r = useRouter();
  return <button className={'btn sm' + (danger ? ' danger' : ' ghost')} onClick={async () => {
    let password; if (ask) { password = prompt('New password (6+ characters)'); if (!password) return; }
    else if (danger && !confirm('Are you sure?')) return;
    const j = await post('/api/admin', { action, id, password }); if (j.error) alert(j.error); r.refresh();
  }}>{label}</button>;
}
export function AuthForm({ mode, next }) {
  const r = useRouter(); const [f, setF] = useState({}), [q, setQ] = useState(''), [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault(); setErr('');
    if (mode === 'forgot' && !q) { const j = await post('/api/auth/question', f); return j.q ? setQ(j.q) : setErr(j.error); }
    const j = await post('/api/auth/' + mode, f);
    if (!j.ok) return setErr(j.error);
    r.push(mode === 'forgot' ? '/login' : (/^\/(?!\/)[\w/-]*$/.test(next || '') ? next : '/dashboard')); r.refresh();
  }
  return (
    <form className="card auth" onSubmit={submit}>
      {mode === 'register' && <><label>Your name</label><input required onChange={set('name')} /></>}
      <label>Email</label><input type="email" required onChange={set('email')} />
      {mode !== 'forgot' && <><label>Password</label><input type="password" required onChange={set('password')} /></>}
      {mode === 'register' && <><label>Recovery question</label><input required placeholder="e.g. Name of my first pet" onChange={set('recoveryQ')} /><label>Answer</label><input required onChange={set('recoveryA')} /></>}
      {mode === 'forgot' && q && <><label>{q}</label><input required onChange={set('recoveryA')} /><label>New password</label><input type="password" required onChange={set('password')} /></>}
      {err && <p className="err">{err}</p>}
      <button className="btn">{mode === 'register' ? 'Create account' : mode === 'login' ? 'Log in' : q ? 'Reset password' : 'Find my account'}</button>
    </form>
  );
}
