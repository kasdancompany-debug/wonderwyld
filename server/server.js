// WonderEngine server for Wonderwyld. Zero dependencies: run with `node server/server.js`.
// One of these runs on a small PC in the back office; every screen,
// reader, the front desk and the Tavern talk to it over the local network.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Engine } from './engine.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT || 8080);
const STAFF_PIN = process.env.STAFF_PIN || '1234';
const READER_KEY = process.env.READER_KEY || ''; // optional shared secret for wand readers
const DB_FILE = path.join(ROOT, 'data', 'db.json');

// ---------- persistence (a JSON file, saved atomically) ----------

const store = {
  data: { heroes: {} },
  timer: null,
  load() {
    if (fs.existsSync(DB_FILE)) this.data = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  },
  save() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
      fs.writeFileSync(DB_FILE + '.tmp', JSON.stringify(this.data, null, 2));
      fs.renameSync(DB_FILE + '.tmp', DB_FILE);
    }, 300);
  },
};
store.load();

// ---------- live events (Server-Sent Events) ----------

const clients = new Set();
function broadcast(event) {
  const msg = `data: ${JSON.stringify(event)}\n\n`;
  for (const res of clients) res.write(msg);
}
setInterval(() => { for (const res of clients) res.write(': ping\n\n'); }, 20000);

const readContent = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'content', f), 'utf8'));
const world = readContent('wonderwyld.json');
const content = {
  world,
  stations: readContent('stations.json'),
  chapter: readContent(`chapters/${world.activeChapter}.json`),
};
const engine = new Engine(content, store, broadcast);

// ---------- HTTP ----------

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ico': 'image/x-icon',
};

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  return raw ? JSON.parse(raw) : {};
}

function serveFile(req, res, file) {
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return send(res, 404, { error: 'Not found' });
    const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const range = req.headers.range && /bytes=(\d*)-(\d*)/.exec(req.headers.range);
    if (range) { // videos need byte ranges to loop and seek smoothly
      const start = Number(range[1] || 0);
      const end = range[2] ? Number(range[2]) : st.size - 1;
      res.writeHead(206, {
        'Content-Type': type, 'Accept-Ranges': 'bytes',
        'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Content-Length': end - start + 1,
      });
      if (req.method === 'HEAD') return res.end();
      return fs.createReadStream(file, { start, end }).pipe(res);
    }
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Accept-Ranges': 'bytes' });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  });
}

const staffOnly = (req) => {
  if (req.headers['x-staff-pin'] !== STAFF_PIN) throw Object.assign(new Error('Wrong staff PIN.'), { status: 401 });
};
const readerOnly = (req) => {
  if (READER_KEY && req.headers['x-reader-key'] !== READER_KEY) throw Object.assign(new Error('Bad reader key'), { status: 401 });
};
const staff = (fn) => async (req) => { staffOnly(req); return fn(await readJson(req)); };
const pub = (p) => engine.publicPlayer(p);

const routes = {
  'GET /api/content': () => content,
  'GET /api/leaderboard': () => engine.leaderboard(),

  // A reader saw a wand/band/book/medallion. Sent by a station screen (USB reader) or an ESP32.
  'POST /api/tap': async (req) => {
    readerOnly(req);
    const { tagId, wandId, stationId } = await readJson(req);
    return engine.tap(tagId ?? wandId, stationId);
  },
  // Every device checks in every ~30s so the dashboard can show what's offline.
  'POST /api/heartbeat': async (req) => {
    readerOnly(req);
    engine.heartbeat((await readJson(req)).stationId);
    return { ok: true };
  },

  // Public adventurer card for kids and parents (by short code, never by chip ID).
  'GET /api/player': (req, url) => pub(engine.findPlayer({ code: url.searchParams.get('code') })),

  // ----- staff: Wandmaker's Workshop -----
  'POST /api/staff/lookup': staff((b) => ({ ...pub(engine.findPlayer(b)), tags: engine.tagsFor(engine.findPlayer(b)) })),
  'POST /api/staff/register': staff((b) => pub(engine.register(b))),
  'POST /api/staff/link': staff((b) => pub(engine.linkArtifact(b))),
  'POST /api/staff/replace': staff((b) => pub(engine.replaceTag(b))),

  // ----- staff: The Wandering Wizard tavern -----
  'POST /api/staff/feast': staff((b) => engine.feast(b.tagId)),
  'POST /api/staff/redeem': staff((b) => engine.redeem(b.tagId, b.rewardId)),
  'POST /api/staff/perk': staff((b) => engine.claimPerk(b.tagId, b.perk)),

  // ----- staff: WonderEngine admin -----
  'POST /api/staff/dashboard': staff(() => engine.dashboard()),
  'POST /api/staff/search': staff((b) => engine.searchPlayers(b.q)),
  'POST /api/staff/bonus': staff((b) => pub(engine.bonusXp(b))),
  'POST /api/staff/birthday': staff((b) => pub(engine.setBirthday(b))),
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');

  if (url.pathname === '/api/events') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    res.write(`data: ${JSON.stringify({ kind: 'hello' })}\n\n`);
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }

  const route = routes[`${req.method} ${url.pathname}`];
  if (route) {
    try {
      send(res, 200, await route(req, url));
    } catch (e) {
      send(res, e.status || 400, { error: e.message });
    }
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'Method not allowed' });

  // Static files: /media/* from media/, everything else from public/.
  let rel = decodeURIComponent(url.pathname);
  if (rel === '/') rel = '/index.html';
  const base = rel.startsWith('/media/') ? ROOT : path.join(ROOT, 'public');
  const file = path.join(base, path.normalize(rel));
  if (!file.startsWith(base)) return send(res, 403, { error: 'Forbidden' });
  serveFile(req, res, file);
});

server.listen(PORT, () => {
  console.log(`\n  ✨ ${world.engine} is running ${world.brand} at http://localhost:${PORT}`);
  console.log(`     Staff PIN: ${STAFF_PIN === '1234' ? '1234 (default, change with STAFF_PIN=...)' : '(set)'}\n`);
});
