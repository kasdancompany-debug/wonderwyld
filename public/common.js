// Shared helpers for every WonderEngine screen.

export async function api(path, body, pin) {
  const opts = body === undefined ? {} : {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(pin ? { 'x-staff-pin': pin } : {}) },
    body: JSON.stringify(body),
  };
  const res = await fetch(path, opts);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || res.statusText);
  return data;
}

// Live events from the server. EventSource reconnects automatically.
export function listen(onEvent) {
  const es = new EventSource('/api/events');
  es.onmessage = (m) => onEvent(JSON.parse(m.data));
  return es;
}

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Staff PIN is remembered for this browser tab only.
export function staffPin() {
  let pin = sessionStorage.getItem('pin');
  if (!pin) {
    pin = prompt('Staff PIN') || '';
    sessionStorage.setItem('pin', pin);
  }
  return pin;
}
export function forgetPin() {
  sessionStorage.removeItem('pin');
}

// Most USB NFC/RFID readers act like a keyboard: they "type" the chip ID very
// fast and press Enter. This tells that apart from a person typing.
export function onTagScan(callback, { minLength = 4, maxGapMs = 60 } = {}) {
  let buf = '';
  let last = 0;
  window.addEventListener('keydown', (e) => {
    if (e.target.closest?.('input, textarea, select')) return;
    const now = performance.now();
    if (now - last > maxGapMs) buf = '';
    last = now;
    if (e.key === 'Enter') {
      if (buf.length >= minLength) callback(buf);
      buf = '';
    } else if (e.key.length === 1) {
      buf += e.key;
    }
  });
}

// Synthesized magic sounds, so nothing is silent before real audio exists.
let ctx;
export function chime(kind = 'good') {
  try {
    ctx ||= new AudioContext();
    const notes = {
      good: [523, 659, 784, 1047],
      big: [392, 523, 659, 784, 1047, 1319, 1568],
      soft: [440, 554],
      wrong: [311, 233],
    }[kind] || [523, 784];
    notes.forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = kind === 'wrong' ? 'square' : 'triangle';
      o.frequency.value = f;
      const t = ctx.currentTime + i * 0.09;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(kind === 'wrong' ? 0.06 : 0.18, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.7);
    });
  } catch {}
}
