'use client';
import { useEffect, useRef, useState } from 'react';
import { Camera, RotateCcw, Check, SwitchCamera } from 'lucide-react';
import { FRAMES, FILTERS, STICKERS } from '@/lib/frames';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export default function Booth({ initial, editable, onDone, label }) {
  const [cfg, setCfg] = useState(initial), [shots, setShots] = useState([]), [n, setN] = useState(null), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const [facing, setFacing] = useState('user'), [ready, setReady] = useState(false);
  const v = useRef();
  const up = (k, val) => setCfg({ ...cfg, [k]: val });
  useEffect(() => {
    let s, off = false;
    setReady(false); setErr('');
    const fail = () => setErr('Camera unavailable. Open this link in Safari or Chrome (not inside Messenger or Instagram) and allow camera access.');
    if (!navigator.mediaDevices) return fail();
    navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false })
      .then((m) => { if (off) return m.getTracks().forEach((t) => t.stop()); s = m; v.current.srcObject = m; v.current.play().catch(() => {}); })
      .catch(fail);
    return () => { off = true; s?.getTracks().forEach((t) => t.stop()); };
  }, [facing]);
  const flip = () => { setFacing(facing === 'user' ? 'environment' : 'user'); up('mirror', facing !== 'user'); };
  function snap() {
    const c = document.createElement('canvas'); c.width = 480; c.height = 360;
    const x = c.getContext('2d'), vw = v.current.videoWidth, vh = v.current.videoHeight;
    const r = Math.max(480 / vw, 360 / vh), w = vw * r, h = vh * r;
    if (cfg.mirror) { x.translate(480, 0); x.scale(-1, 1); }
    x.drawImage(v.current, (480 - w) / 2, (360 - h) / 2, w, h);
    return c.toDataURL('image/jpeg', 0.82);
  }
  async function run() {
    setBusy(true); const out = [];
    for (let i = 0; i < 4; i++) {
      for (let t = cfg.timer; t > 0; t--) { setN(t); await sleep(1000); }
      setN('📸'); await sleep(150); out.push(snap()); setShots([...out]); setN(null); await sleep(700);
    }
    setBusy(false);
  }
  const Chip = ({ on, children, ...p }) => <button type="button" className={'chip' + (on ? ' on' : '')} {...p}>{children}</button>;
  return (
    <div className="two">
      <div className="card">
        <div className="cam">
          <video ref={v} onLoadedData={() => setReady(true)} autoPlay playsInline muted style={{ transform: cfg.mirror ? 'scaleX(-1)' : 'none', filter: FILTERS.find((f) => f.id === cfg.filter)?.css }} />
          {!busy && <button type="button" className="flip" onClick={flip} aria-label="Switch camera"><SwitchCamera size={20} /></button>}
          {n && <div className="count">{n}</div>}
        </div>
        {err && <p className="err">{err}</p>}
        <div className="thumbs">{shots.map((s, i) => <img key={i} src={s} alt={`Photo ${i + 1}`} />)}</div>
        <div className="actions">{!busy && (shots.length < 4
          ? <button className="btn" onClick={run} disabled={!ready}><Camera size={18} />{label || 'Start 4 photos'}</button>
          : <><button className="btn" onClick={() => onDone(shots, cfg)}><Check size={18} />Looks good</button><button className="btn ghost" onClick={() => setShots([])}><RotateCcw size={18} />Retake</button></>)}</div>
      </div>
      {editable && (
        <div className="card">
          <label>Frame</label>
          <div className="chips">{FRAMES.map((f) => <Chip key={f.id} on={cfg.frame === f.id} onClick={() => up('frame', f.id)}><span className="sw" style={{ background: `linear-gradient(135deg,${f.bg},${f.bg2})` }} />{f.name}</Chip>)}</div>
          <label>Filter</label>
          <div className="chips">{FILTERS.map((f) => <Chip key={f.id} on={cfg.filter === f.id} onClick={() => up('filter', f.id)}>{f.name}</Chip>)}</div>
          <label>Sticker</label>
          <div className="chips">{STICKERS.map((s) => <Chip key={s} on={cfg.sticker === s} onClick={() => up('sticker', s)}>{s || 'None'}</Chip>)}</div>
          <label>Caption</label>
          <input value={cfg.caption} maxLength={30} onChange={(e) => up('caption', e.target.value)} />
          <label>Countdown</label>
          <div className="chips">{[3, 5, 10].map((t) => <Chip key={t} on={cfg.timer === t} onClick={() => up('timer', t)}>{t}s</Chip>)}</div>
          <div className="chips">
            <Chip on={cfg.showDate} onClick={() => up('showDate', !cfg.showDate)}>Show date</Chip>
            <Chip on={cfg.mirror} onClick={() => up('mirror', !cfg.mirror)}>Mirror camera</Chip>
          </div>
        </div>
      )}
    </div>
  );
}
