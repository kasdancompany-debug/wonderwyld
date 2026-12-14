// Online demo only (e.g. on Vercel): runs WonderEngine inside the visitor's
// browser instead of on a server. Progress is saved in this browser
// (localStorage), and open tabs see each other's taps through BroadcastChannel.
// The real building always uses server/server.js instead.

import { Engine } from './engine/engine.js';
import { createApi } from './engine/api.js';

const KEY = 'wonderwyld-demo';
const SEEN_KEY = 'wonderwyld-demo-seen';

const readJson = (key) => {
  try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; }
};
const writeJson = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
};

const store = { data: readJson(KEY), save() { writeJson(KEY, this.data); } };

const listeners = new Set();
const channel = 'BroadcastChannel' in window ? new BroadcastChannel('wonderwyld') : null;
if (channel) channel.onmessage = (m) => listeners.forEach((fn) => fn(m.data));
const broadcast = (ev) => {
  listeners.forEach((fn) => fn(ev));
  channel?.postMessage(ev);
};

const getJson = (p) => fetch(p).then((r) => r.json());
const world = await getJson('content/wonderwyld.json');
const content = {
  world,
  stations: await getJson('content/stations.json'),
  chapter: await getJson(`content/chapters/${world.activeChapter}.json`),
};
const engine = new Engine(content, store, broadcast);
const api = createApi(engine, content, { staffPin: '1234' });

export async function request(method, path, body, pin) {
  // Another tab may have changed things since we last looked.
  store.data = readJson(KEY);
  for (const k of ['players', 'tags', 'stats']) store.data[k] ||= {};
  engine.lastSeen = new Map(Object.entries(readJson(SEEN_KEY)));

  const url = new URL(path, location.href);
  const run = api(method, url.pathname, { body: body || {}, query: url.searchParams, headers: pin ? { 'x-staff-pin': pin } : {} });
  if (!run) throw new Error('Not found');
  const result = run();
  writeJson(SEEN_KEY, Object.fromEntries(engine.lastSeen));
  return structuredClone(result);
}

export function subscribe(fn) {
  listeners.add(fn);
  fn({ kind: 'hello' }); // same greeting the real server sends when a screen connects
}

export function reset() {
  try {
    localStorage.removeItem(KEY);
    localStorage.removeItem(SEEN_KEY);
    localStorage.removeItem('wonderwyld-demo-tag');
  } catch {}
}
