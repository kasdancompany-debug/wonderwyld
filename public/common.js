// Shared helpers for every WonderEngine screen.

// The online demo build (scripts/build-demo.mjs) flips this to true, which runs
// the engine in the browser instead of talking to the building's server.
const DEMO = false;
export const isDemo = DEMO;
let backend;
const demo = () => (backend ||= import('./demo-backend.js'));

export async function api(path, body, pin) {
  if (DEMO) return (await demo()).request(body === undefined ? 'GET' : 'POST', path, body, pin);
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
  if (DEMO) return demo().then((b) => b.subscribe(onEvent));
  const es = new EventSource('/api/events');
  es.onmessage = (m) => onEvent(JSON.parse(m.data));
  return es;
}

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Staff PIN is remembered for this browser tab only.
export function staffPin() {
  if (DEMO) return '1234';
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

// ---- online demo extras: a banner on every page, and a tap button on screens ----

const TAG_KEY = 'wonderwyld-demo-tag';
export function rememberDemoTag(tag) {
  try { localStorage.setItem(TAG_KEY, tag); } catch {}
}
function demoTag() {
  try { return localStorage.getItem(TAG_KEY); } catch { return null; }
}

if (DEMO) {
  const onStation = location.pathname.includes('station');
  const css = document.createElement('style');
  css.textContent = `
    .demo-bar { display: flex; flex-wrap: wrap; gap: 6px 14px; align-items: center; justify-content: center; padding: 8px 16px;
      background: #2a2140; border-bottom: 1px solid var(--line); font-size: .85rem; color: var(--ink); position: relative; z-index: 50; }
    .demo-bar a, .demo-bar button { color: var(--gold); background: none; border: 0; padding: 0; font: inherit; font-weight: 700; cursor: pointer; text-decoration: underline; }
    .demo-tap { position: fixed; top: 12px; left: 12px; z-index: 60; display: flex; gap: 8px; align-items: center; }
    .demo-tap button { cursor: pointer; padding: 10px 14px; border-radius: 99px; border: 0; font: inherit; font-weight: 700;
      background: linear-gradient(#e8c26a, #b8913f); color: #1a1206; box-shadow: 0 4px 16px #0008; }
    .demo-tap a { color: var(--ink); font-size: .8rem; background: #0009; padding: 6px 10px; border-radius: 99px; text-decoration: none; }`;
  document.head.append(css);

  if (onStation) {
    document.body.style.cursor = 'auto';
    const stationId = new URLSearchParams(location.search).get('id');
    const box = document.createElement('div');
    box.className = 'demo-tap';
    box.innerHTML = `<button type="button">🪄 Tap my wand here</button><a href="sim.html">← Simulator</a>`;
    box.querySelector('button').onclick = async () => {
      const tagId = demoTag();
      if (!tagId) { alert('First register an adventurer in the Wand Simulator.'); location.href = 'sim.html'; return; }
      try { await api('/api/tap', { tagId, stationId }); } catch (e) { alert(e.message); }
    };
    document.body.append(box);
  } else {
    const bar = document.createElement('div');
    bar.className = 'demo-bar';
    bar.innerHTML = `<span>✨ <b>Wonderwyld online demo.</b> The game runs in your browser and saves only on this device.</span>
      <a href="index.html">Home</a><a href="sim.html">Play (Wand Simulator)</a><button type="button">Reset demo</button>`;
    bar.querySelector('button').onclick = async () => {
      if (!confirm('Erase all demo adventurers on this device?')) return;
      (await demo()).reset();
      location.reload();
    };
    document.body.prepend(bar);
  }
}
