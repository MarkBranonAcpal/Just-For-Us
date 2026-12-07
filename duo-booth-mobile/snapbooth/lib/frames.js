export const FRAMES = [
  { id: 'cream', name: 'Butter', bg: '#fff3b0', bg2: '#ffe86b', ink: '#3a2a00', border: '#ffd23f' },
  { id: 'cherry', name: 'Cherry', bg: '#ff6b8f', bg2: '#ff3d6e', ink: '#fff', border: '#fff' },
  { id: 'noir', name: 'Noir film', bg: '#15121c', bg2: '#15121c', ink: '#fff', border: '#fff' },
  { id: 'sky', name: 'Sky', bg: '#cfe8ff', bg2: '#a9d2ff', ink: '#12406e', border: '#fff' },
  { id: 'mint', name: 'Mint', bg: '#d5f5e3', bg2: '#a5e8c3', ink: '#15573a', border: '#fff' },
  { id: 'lilac', name: 'Lilac', bg: '#e9e1ff', bg2: '#c9b8ff', ink: '#3b2a7a', border: '#fff' },
  { id: 'sunset', name: 'Sunset', bg: '#ffb199', bg2: '#ff6fb5', ink: '#fff', border: '#fff' },
  { id: 'paper', name: 'Plain white', bg: '#ffffff', bg2: '#f1f1f1', ink: '#222', border: '#222' },
  { id: 'matcha', name: 'Matcha', bg: '#e4edc9', bg2: '#bdd38a', ink: '#2f4012', border: '#fff' },
  { id: 'denim', name: 'Denim', bg: '#4a6fa5', bg2: '#2b4570', ink: '#fff', border: '#fff' },
  { id: 'cocoa', name: 'Cocoa', bg: '#8a5a44', bg2: '#5c3828', ink: '#ffeedd', border: '#ffeedd' },
  { id: 'peach', name: 'Peach', bg: '#ffe0cc', bg2: '#ffc2a1', ink: '#6b2d10', border: '#fff' },
];
export const FILTERS = [
  { id: 'none', name: 'Original', css: 'none' },
  { id: 'bw', name: 'B&W', css: 'grayscale(1) contrast(1.1)' },
  { id: 'warm', name: 'Warm', css: 'sepia(.35) saturate(1.3)' },
  { id: 'cool', name: 'Cool', css: 'hue-rotate(15deg) saturate(1.1) brightness(1.05)' },
  { id: 'fade', name: 'Soft fade', css: 'contrast(.85) brightness(1.1) saturate(.8)' },
  { id: 'pop', name: 'Pop', css: 'contrast(1.2) saturate(1.5)' },
];
export const STICKERS = ['', '💖', '⭐', '🌸', '🎀', '✨', '🍓', '🐻', '🌙', '🍒', '🦋', '💌'];
export const DEFAULTS = { frame: 'cream', filter: 'none', sticker: '💖', caption: 'us ♡', showDate: true, timer: 3, mirror: true };
export const clean = (c = {}) => ({
  frame: FRAMES.some((f) => f.id === c.frame) ? c.frame : 'cream',
  filter: FILTERS.some((f) => f.id === c.filter) ? c.filter : 'none',
  sticker: STICKERS.includes(c.sticker) ? c.sticker : '',
  caption: String(c.caption || '').slice(0, 30),
  showDate: !!c.showDate,
  timer: [3, 5, 10].includes(c.timer) ? c.timer : 3,
  mirror: !!c.mirror,
});
