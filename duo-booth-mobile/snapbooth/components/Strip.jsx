'use client';
import { useEffect, useRef } from 'react';
import { Download } from 'lucide-react';
import { FRAMES, FILTERS } from '@/lib/frames';
// Safari on iPhone has no canvas filter, so apply the same filter pixel by pixel
function filtered(img, css, w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  if (css === 'none' || 'filter' in CanvasRenderingContext2D.prototype) { x.filter = css; x.drawImage(img, 0, 0, w, h); return c; }
  x.drawImage(img, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h), p = d.data;
  const fns = [...css.matchAll(/([a-z-]+)\(([\d.]+)/g)].map((m) => [m[1], parseFloat(m[2])]);
  const mix = (m) => (r, g, b) => [m[0] * r + m[1] * g + m[2] * b, m[3] * r + m[4] * g + m[5] * b, m[6] * r + m[7] * g + m[8] * b];
  const sat = (s) => mix([.213 + .787 * s, .715 - .715 * s, .072 - .072 * s, .213 - .213 * s, .715 + .285 * s, .072 - .072 * s, .213 - .213 * s, .715 - .715 * s, .072 + .928 * s]);
  const ops = fns.map(([n, a]) => {
    if (n === 'grayscale') return sat(1 - a);
    if (n === 'saturate') return sat(a);
    if (n === 'brightness') return (...v) => v.map((q) => q * a);
    if (n === 'contrast') return (...v) => v.map((q) => (q - 128) * a + 128);
    if (n === 'sepia') return mix([1 - .607 * a, .769 * a, .189 * a, .349 * a, 1 - .314 * a, .168 * a, .272 * a, .534 * a, 1 - .869 * a]);
    const k = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180);
    return mix([.213 + k * .787 - s * .213, .715 - k * .715 - s * .715, .072 - k * .072 + s * .928, .213 - k * .213 + s * .143, .715 + k * .285 + s * .14, .072 - k * .072 - s * .283, .213 - k * .213 - s * .787, .715 - k * .715 + s * .715, .072 + k * .928 + s * .072]);
  });
  for (let i = 0; i < p.length; i += 4) {
    let v = [p[i], p[i + 1], p[i + 2]];
    for (const f of ops) v = f(...v).map((q) => Math.max(0, Math.min(255, q)));
    [p[i], p[i + 1], p[i + 2]] = v;
  }
  x.putImageData(d, 0, 0); return c;
}
export default function Strip({ config, shots, date, canDownload }) {
  const ref = useRef();
  useEffect(() => {
    const f = FRAMES.find((x) => x.id === config.frame) || FRAMES[0];
    const fl = FILTERS.find((x) => x.id === config.filter) || FILTERS[0];
    const cw = 480, ch = 360, pad = 40, gap = 24, W = pad * 2 + cw * 2 + gap, H = pad * 2 + ch * 4 + gap * 3 + 150;
    const c = ref.current; c.width = W; c.height = H;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, f.bg); g.addColorStop(1, f.bg2);
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = f.border; x.lineWidth = 8; x.strokeRect(14, 14, W - 28, H - 28);
    Promise.all(shots.map((s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = s.data; }))).then((L) => {
      for (let i = 0; i < 8; i++) {
        const px = pad + (i < 4 ? 0 : cw + gap), py = pad + (i % 4) * (ch + gap);
        x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(px, py, cw, ch);
        if (L[i]) { x.drawImage(filtered(L[i], fl.css, cw, ch), px, py); }
      }
      x.fillStyle = f.ink; x.textAlign = 'center';
      x.font = 'bold 48px Georgia, serif'; x.fillText(config.caption || '', W / 2, H - pad - 62);
      x.font = '28px Georgia, serif'; if (config.showDate) x.fillText(date || '', W / 2, H - pad - 20);
      if (config.sticker) {
        x.font = '64px serif';
        [[pad + 6, pad + 40], [W - pad - 6, pad + 40], [pad + 6, H - 150 - pad + 10], [W - pad - 6, H - 150 - pad + 10]].forEach(([sx, sy], i) => { x.textAlign = i % 2 ? 'right' : 'left'; x.fillText(config.sticker, sx, sy); });
      }
    });
  }, [config, shots, date]);
  // Phones get the share sheet (Save Image); computers get a download
  const save = async () => {
    const url = ref.current.toDataURL('image/png');
    const bytes = Uint8Array.from(atob(url.split(',')[1]), (ch) => ch.charCodeAt(0));
    const file = new File([bytes], 'our-strip.png', { type: 'image/png' });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
      try { return await navigator.share({ files: [file] }); } catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a'); a.download = file.name; a.href = url; a.click();
  };
  return (
    <div>
      <canvas ref={ref} style={{ width: '100%', maxWidth: 440, borderRadius: 6, boxShadow: '0 14px 40px rgba(27,22,48,.25)' }} />
      {canDownload && <p><button className="btn" onClick={save}><Download size={18} />Save strip</button></p>}
    </div>
  );
}
