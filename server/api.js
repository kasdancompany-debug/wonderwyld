// The WonderEngine API, shared by the real server (server.js) and the
// browser-only online demo (public/demo-backend.js). No Node imports here.

const fail = (message, status) => Object.assign(new Error(message), { status });

export function createApi(engine, content, { staffPin, readerKey = '' }) {
  const pub = (p) => engine.publicPlayer(p);

  // Each route gets (body, query, headers) and returns JSON, or throws.
  const reader = (fn) => (b, q, h) => {
    if (readerKey && h['x-reader-key'] !== readerKey) throw fail('Bad reader key', 401);
    return fn(b, q);
  };
  const staff = (fn) => (b, q, h) => {
    if (h['x-staff-pin'] !== staffPin) throw fail('Wrong staff PIN.', 401);
    return fn(b, q);
  };

  const routes = {
    'GET /api/content': () => content,
    'GET /api/leaderboard': () => engine.leaderboard(),

    // A reader saw a wand/band/book/medallion. Sent by a station screen (USB reader) or an ESP32.
    'POST /api/tap': reader((b) => engine.tap(b.tagId ?? b.wandId, b.stationId)),
    // Every device checks in every ~30s so the dashboard can show what's offline.
    'POST /api/heartbeat': reader((b) => { engine.heartbeat(b.stationId); return { ok: true }; }),

    // Public adventurer card for kids and parents (by short code, never by chip ID).
    'GET /api/player': (b, q) => pub(engine.findPlayer({ code: q.get('code') })),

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

  // Returns undefined when no route matches.
  return (method, path, { body = {}, query = new URLSearchParams(), headers = {} } = {}) => {
    const route = routes[`${method} ${path}`];
    return route && (() => route(body, query, headers));
  };
}
