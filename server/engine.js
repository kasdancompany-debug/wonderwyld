// WonderEngine: the rules of Wonderwyld.
// Pure logic, no HTTP. Quests, stations and dialogue all come from content/*.json,
// so new chapters and seasons are content changes, not code changes.
//
// Every tap returns an "event" that is broadcast to the screens. It says who
// speaks, what they say, which video clips to play (in order, one clip per line
// of dialogue; see docs/SHOT-LIST.md), and which light effect to run.

const today = () => new Date().toLocaleDateString('en-CA'); // local YYYY-MM-DD
const fill = (text, vars) => (text || '').replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const fail = (message, status = 400) => Object.assign(new Error(message), { status });

export class Engine {
  constructor(content, store, broadcast = () => {}) {
    this.world = content.world;
    this.chapter = content.chapter;
    this.realms = content.stations.realms;
    this.stations = new Map(content.stations.stations.map((s) => [s.id, s]));
    this.quests = this.chapter.quests;
    this.mainQuests = this.quests.filter((q) => !q.optional);
    this.objectQuest = new Map();
    for (const q of this.quests) for (const o of q.objective.objects) this.objectQuest.set(o, q);
    this.store = store;
    this.broadcast = broadcast;
    this.lastSeen = new Map();
    store.data.players ||= {};
    store.data.tags ||= {};
    store.data.stats ||= {};
    this.validate();
  }

  // Catch content mistakes (typos in station IDs etc.) at startup, not in front of a child.
  validate() {
    const errors = [];
    for (const q of this.quests) {
      if (!this.stations.has(q.giver)) errors.push(`Quest "${q.id}": giver "${q.giver}" is not a station`);
      for (const o of q.objective.objects) {
        const s = this.stations.get(o);
        if (!s) errors.push(`Quest "${q.id}": object "${o}" is not a station`);
        else if (s.kind !== 'object') errors.push(`Quest "${q.id}": "${o}" should be kind "object"`);
      }
      if (q.reward.piece && !this.chapter.pieces[q.reward.piece]) errors.push(`Quest "${q.id}": unknown piece "${q.reward.piece}"`);
      if (q.reward.perk && !this.world.perks[q.reward.perk]) errors.push(`Quest "${q.id}": unknown perk "${q.reward.perk}"`);
      if (q.reward.badge && !this.world.badges[q.reward.badge]) errors.push(`Quest "${q.id}": unknown badge "${q.reward.badge}"`);
    }
    for (const s of this.stations.values()) {
      if (!this.realms[s.realm]) errors.push(`Station "${s.id}": unknown realm "${s.realm}"`);
    }
    if (errors.length) throw new Error(`Content errors:\n  ${errors.join('\n  ')}`);
  }

  get data() {
    return this.store.data;
  }

  // ---------- players and their artifacts ----------

  playerForTag(tagId) {
    const link = this.data.tags[String(tagId || '').trim()];
    return link && { player: this.data.players[link.playerId], artifact: link.artifact };
  }

  findPlayer({ tagId, code }) {
    if (tagId) {
      const found = this.playerForTag(tagId);
      if (!found) throw fail('No adventurer is linked to that wand or band.', 404);
      return found.player;
    }
    const p = Object.values(this.data.players).find((p) => p.code === String(code || '').trim().toUpperCase());
    if (!p) throw fail('No adventurer with that code.', 404);
    return p;
  }

  checkNewTag(tagId, artifact) {
    tagId = String(tagId || '').trim();
    if (!tagId) throw fail('Scan the wand, band, book or medallion first.');
    if (this.data.tags[tagId]) throw fail('That item is already linked to an adventurer.');
    if (!this.world.artifacts[artifact]) throw fail(`Unknown artifact "${artifact}".`);
    return tagId;
  }

  register({ tagId, name, artifact = 'wristband' }) {
    tagId = this.checkNewTag(tagId, artifact);
    name = String(name || '').trim().slice(0, 24);
    if (!name) throw fail('An adventurer name is required (a first name or nickname only).');
    let code;
    do code = Math.random().toString(36).slice(2, 8).toUpperCase();
    while (Object.values(this.data.players).some((p) => p.code === code));
    const player = {
      id: `p_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
      code,
      name,
      xp: 0,
      goldSpent: 0,
      artifacts: [artifact],
      pieces: [],
      quests: {},
      badges: [],
      perks: [],
      greeted: [],
      metDonobaris: false,
      finaleDone: false,
      birthday: null,
      visits: [today()],
      feastDays: [],
      lastTap: {},
      createdAt: Date.now(),
      log: [],
    };
    this.data.players[player.id] = player;
    this.data.tags[tagId] = { playerId: player.id, artifact };
    this.stat('newPlayers');
    this.store.save();
    this.broadcast({ kind: 'player-joined', name, at: Date.now() });
    return player;
  }

  // Add another wand/book/medallion to the same adventurer.
  linkArtifact({ code, tagId, artifact }) {
    const player = this.findPlayer({ code });
    tagId = this.checkNewTag(tagId, artifact);
    this.data.tags[tagId] = { playerId: player.id, artifact };
    if (!player.artifacts.includes(artifact)) player.artifacts.push(artifact);
    this.addLog(player, `Received ${this.world.artifacts[artifact].name}`);
    this.store.save();
    return player;
  }

  // Lost wand: move the adventurer onto a new chip. The old chip stops working.
  replaceTag({ code, oldTagId, newTagId }) {
    const player = this.findPlayer({ code });
    const old = this.data.tags[oldTagId];
    if (!old || old.playerId !== player.id) throw fail("That old item isn't linked to this adventurer.");
    newTagId = this.checkNewTag(newTagId, old.artifact);
    delete this.data.tags[oldTagId];
    this.data.tags[newTagId] = old;
    this.addLog(player, `Replacement ${this.world.artifacts[old.artifact].name} issued`);
    this.store.save();
    return player;
  }

  tagsFor(player) {
    return Object.entries(this.data.tags)
      .filter(([, l]) => l.playerId === player.id)
      .map(([tagId, l]) => ({ tagId, artifact: l.artifact, name: this.world.artifacts[l.artifact].name }));
  }

  // ---------- XP, ranks, gold ----------

  rankOf(xp) {
    let rank = this.world.ranks[0];
    for (const r of this.world.ranks) if (xp >= r.min) rank = r;
    return rank;
  }

  gold(player) {
    return Math.floor(player.xp / this.world.xp.goldPerXp) - player.goldSpent;
  }

  award(player, xp) {
    const before = this.rankOf(player.xp).name;
    player.xp += xp;
    const after = this.rankOf(player.xp).name;
    return { xp, rankUp: before !== after ? after : null };
  }

  addBadge(player, id) {
    if (!player.badges.includes(id)) player.badges.push(id);
  }

  addLog(player, text) {
    player.log.unshift({ t: Date.now(), text });
    player.log.length = Math.min(player.log.length, 60);
  }

  piecesHeld(player) {
    return player.pieces.filter((p) => p !== 'everstone').length;
  }

  // ---------- stats and device health ----------

  stat(key, by = 1) {
    const day = (this.data.stats[today()] ||= { taps: 0, hours: {}, questsCompleted: 0, finales: 0, newPlayers: 0 });
    if (key === 'tap') {
      day.taps += 1;
      const h = new Date().getHours();
      day.hours[h] = (day.hours[h] || 0) + 1;
    } else {
      day[key] = (day[key] || 0) + by;
    }
  }

  heartbeat(stationId) {
    if (!this.stations.has(stationId)) throw fail(`Unknown station "${stationId}".`, 404);
    this.lastSeen.set(stationId, Date.now());
  }

  // ---------- taps ----------

  tap(tagId, stationId) {
    const station = this.stations.get(stationId);
    if (!station) throw fail(`Unknown station "${stationId}".`, 404);
    this.heartbeat(stationId);
    const found = this.playerForTag(tagId);

    let ev;
    if (!found) {
      ev = {
        kind: 'unknown',
        effect: 'locked',
        clips: ['unknown'],
        dialog: `This item hasn't been linked to an adventurer yet. Visit ${this.world.venues.shop} and the Wandmaker will set you up!`,
      };
    } else {
      const { player, artifact } = found;
      // Readers can double-read a wand resting on them. Ignore repeats for a moment.
      if (Date.now() - (player.lastTap[stationId] || 0) < this.world.cooldowns.repeatTapSeconds * 1000) {
        return { kind: 'debounce', stationId };
      }
      this.stat('tap');
      const welcomeBack = this.markVisit(player);
      const handler = { guide: this.tapGuide, character: this.tapCharacter, object: this.tapObject, finale: this.tapFinale }[station.kind];
      ev = handler.call(this, player, station, { artifact, welcomeBack });
      player.lastTap[stationId] = Date.now();
      if (ev.xp) this.addLog(player, `${station.name}: +${ev.xp} XP`);
      ev.player = {
        name: player.name,
        xp: player.xp,
        rank: this.rankOf(player.xp).name,
        pieces: this.piecesHeld(player) + (player.pieces.includes('everstone') ? 1 : 0),
        gold: this.gold(player),
      };
      this.store.save();
    }
    ev = { stationId, stationKind: station.kind, speaker: ev.speaker || station.speaker || station.name, ...ev, at: Date.now() };
    this.broadcast(ev);
    return ev;
  }

  markVisit(player) {
    if (player.visits.at(-1) === today()) return false;
    player.visits.push(today());
    this.addBadge(player, 'returning');
    return true;
  }

  vars(player, extra = {}) {
    return { name: player.name, pieces: this.piecesHeld(player), ...extra };
  }

  progress(q, st) {
    return { found: st ? st.found.length : 0, total: q.objective.objects.length };
  }

  // A character who gives quests (Rootbeard, Gribble, Ember...).
  tapCharacter(player, station) {
    const own = this.quests.filter((q) => q.giver === station.id);
    const q = own.find((q) => player.quests[q.id]?.state !== 'complete');

    if (!q) {
      // All their quests are done: friendly chatter, a little XP now and then.
      const lines = own.flatMap((q) => (q.lines.done || []).map((text, i) => ({ text, clip: `done-${q.id}-${i + 1}` })));
      const line = lines.length ? pick(lines) : { text: '...', clip: null };
      const last = player.lastTap[station.id] || 0;
      const rested = Date.now() - last > this.world.cooldowns.ambientSeconds * 1000;
      const { xp, rankUp } = rested ? this.award(player, this.world.xp.ambient) : { xp: 0 };
      return { kind: 'ambient', clips: [line.clip].filter(Boolean), effect: 'glow', dialog: fill(line.text, this.vars(player)), xp, rankUp };
    }

    const st = player.quests[q.id];
    const vars = this.vars(player, this.progress(q, st));

    if (!st) {
      if (q.requiresPieces && this.piecesHeld(player) < q.requiresPieces) {
        return { kind: 'quest-locked', clips: [`locked-${q.id}`], effect: 'locked', dialog: fill(q.lines.locked, vars), quest: q.title };
      }
      player.quests[q.id] = { state: 'active', found: [], earned: [], startedAt: Date.now() };
      this.addLog(player, `Began quest: ${q.title}`);
      return { kind: 'quest-offer', clips: [`offer-${q.id}`], effect: 'glow', dialog: fill(q.lines.offer, vars), quest: q.title, progress: this.progress(q, player.quests[q.id]) };
    }

    if (st.found.length < q.objective.objects.length) {
      return { kind: 'quest-incomplete', clips: [`incomplete-${q.id}`], effect: 'glow', dialog: fill(q.lines.incomplete, vars), quest: q.title, progress: this.progress(q, st) };
    }

    return this.completeQuest(player, q, vars);
  }

  completeQuest(player, q, vars) {
    const st = player.quests[q.id];
    st.state = 'complete';
    st.completedAt = Date.now();
    const { xp, rankUp } = this.award(player, this.world.xp.questComplete);
    const ev = { kind: 'quest-complete', clips: [`complete-${q.id}`], effect: 'celebrate', dialog: fill(q.lines.complete, vars), quest: q.title, xp, rankUp };
    if (q.reward.piece && !player.pieces.includes(q.reward.piece)) {
      player.pieces.push(q.reward.piece);
      ev.piece = this.chapter.pieces[q.reward.piece];
    }
    if (q.reward.perk) player.perks.push(q.reward.perk);
    if (q.reward.badge) this.addBadge(player, q.reward.badge);
    if (q.reward.piece && this.piecesHeld(player) === this.chapter.finalePiecesRequired) {
      ev.extra = "All six pieces! Return to Donobaris's Tower!";
    }
    this.stat('questsCompleted');
    this.addLog(player, `Completed quest: ${q.title}`);
    return ev;
  }

  // A small glowing object: mushroom, coin, egg, singing stone, ingredient...
  tapObject(player, station) {
    const q = this.objectQuest.get(station.id);
    const st = q && player.quests[q.id];
    if (!st) return { kind: 'object-idle', clips: [], effect: 'idle', dialog: station.idle || '' };

    const objs = q.objective.objects;
    const vars = (extra) => this.vars(player, { object: station.name, ...this.progress(q, st), ...extra });
    if (st.state === 'complete' || (q.objective.type === 'collect' && st.found.includes(station.id))) {
      return { kind: 'object-again', clips: [], effect: 'already', dialog: fill(q.lines.again, vars()), progress: this.progress(q, st) };
    }

    if (q.objective.type === 'sequence' && objs[st.found.length] !== station.id) {
      st.found = [];
      return { kind: 'object-wrong', clips: [], effect: 'wrong', dialog: fill(q.lines.wrong, vars()), progress: this.progress(q, st) };
    }

    st.found.push(station.id);
    // XP only the first time an object is found (sequences can be retried).
    let reward = { xp: 0 };
    if (!st.earned.includes(station.id)) {
      st.earned.push(station.id);
      reward = this.award(player, this.world.xp.objectFound);
    }
    const ev = { kind: 'object-found', clips: [], effect: 'found', dialog: fill(q.lines.found, vars()), progress: this.progress(q, st), ...reward };
    if (st.found.length === objs.length) {
      ev.effect = 'celebrate';
      ev.extra = `That's all of them! Go back to ${this.stations.get(q.giver).speaker}.`;
    }
    return ev;
  }

  // Donobaris's study and the enchanted mirrors. He remembers everything.
  tapGuide(player, station, { artifact, welcomeBack }) {
    const g = this.chapter.guide;
    const parts = [];
    let clips = [];
    const art = this.world.artifacts[artifact];

    if (player.birthday === today()) { parts.push(g.birthday); clips.push('birthday'); }
    if (welcomeBack) { parts.push(g.welcomeBack); clips.push('welcome-back'); }

    const obj = this.objective(player);
    if (!player.metDonobaris) {
      player.metDonobaris = true;
      if (station.id === 'donobaris-study') {
        // The opening cinematic plays alone; artifact jokes wait for the next visit.
        return { kind: 'guide-intro', clips: [...clips, 'intro'], effect: 'glow', dialog: fill([...parts, g.intro].join(' '), this.vars(player)), objective: obj.text };
      }
      parts.push(g.mirrorFirst);
      clips.push('mirror-first');
    } else if (art?.greeting && !player.greeted.includes(artifact)) {
      player.greeted.push(artifact);
      parts.push(art.greeting);
      clips.push(`artifact-${artifact}`);
    }
    parts.push(obj.line);
    if (obj.kind !== 'epilogue' && this.piecesHeld(player)) parts.push(g.progress);
    clips.push(...obj.clips);
    return { kind: 'guide', clips, effect: 'glow', dialog: fill(parts.join(' '), this.vars(player, obj.vars)), objective: obj.text };
  }

  // What should this child do next? Used by Donobaris and the parent page.
  objective(player) {
    const g = this.chapter.guide;
    if (player.finaleDone) return { kind: 'epilogue', line: g.epilogue, text: 'Chapter II is coming...', clips: ['epilogue'] };
    if (this.piecesHeld(player) >= this.chapter.finalePiecesRequired) {
      return { kind: 'ready', line: g.ready, text: "Bring the pieces to the Compass in Donobaris's Tower", clips: ['ready'] };
    }
    const where = (q) => {
      const s = this.stations.get(q.giver);
      return { giver: s.speaker, realm: this.realms[s.realm].name };
    };
    for (const q of this.mainQuests) {
      const st = player.quests[q.id];
      if (st?.state !== 'active') continue;
      const p = this.progress(q, st);
      if (p.found < p.total) return { kind: 'active', line: q.hint, text: `${q.title} (${p.found}/${p.total})`, clips: [`hint-${q.id}`] };
      return { kind: 'return', line: g.return, vars: where(q), text: `Return to ${where(q).giver}`, clips: [`return-${q.id}`] };
    }
    const next = this.mainQuests.find((q) => !player.quests[q.id] && (!q.requiresPieces || this.piecesHeld(player) >= q.requiresPieces));
    if (next) {
      const w = where(next);
      return { kind: 'seek', line: g.seek, vars: w, text: `Find ${w.giver} in ${w.realm}`, clips: [`seek-${next.id}`] };
    }
    const i = Math.floor(Math.random() * g.hints.length);
    return { kind: 'wander', line: g.hints[i], text: 'Explore Wonderwyld', clips: [`wander-${i + 1}`] };
  }

  // The Compass of Evermore: the big finish.
  tapFinale(player) {
    const f = this.chapter.finale;
    const vars = this.vars(player);
    if (player.finaleDone) return { kind: 'finale-repeat', clips: ['repeat'], effect: 'glow', dialog: fill(f.repeat, vars) };
    if (this.piecesHeld(player) < this.chapter.finalePiecesRequired) {
      return { kind: 'finale-locked', clips: ['locked'], effect: 'locked', dialog: fill(f.locked, vars) };
    }
    player.finaleDone = true;
    player.pieces.push('everstone');
    this.addBadge(player, 'guardian-of-evermore');
    const { xp, rankUp } = this.award(player, this.world.xp.finale);
    this.stat('finales');
    this.addLog(player, 'Restored the Compass of Evermore. Named a Guardian of Evermore!');
    return { kind: 'finale', clips: ['finale'], effect: 'celebrate', dialog: fill(f.complete, vars), piece: this.chapter.pieces.everstone, xp, rankUp, title: 'Guardian of Evermore' };
  }

  // ---------- The Wandering Wizard (tavern) ----------

  feast(tagId) {
    const player = this.findPlayer({ tagId });
    if (player.feastDays.includes(today())) throw fail(`${player.name} already got today's Feast Bonus.`);
    player.feastDays.push(today());
    if (player.feastDays.length >= 3) this.addBadge(player, 'tavern-regular');
    const { xp } = this.award(player, this.world.xp.feast);
    this.addLog(player, `Feasted at ${this.world.venues.tavern}: +${xp} XP`);
    this.store.save();
    this.broadcast({ kind: 'feast', name: player.name, xp, at: Date.now() });
    return { player: this.publicPlayer(player), xp };
  }

  redeem(tagId, rewardId) {
    const player = this.findPlayer({ tagId });
    const reward = this.world.rewards.find((r) => r.id === rewardId);
    if (!reward) throw fail('Unknown reward.');
    if (this.gold(player) < reward.cost) throw fail(`${player.name} needs ${reward.cost} gold (has ${this.gold(player)}).`);
    player.goldSpent += reward.cost;
    this.addLog(player, `Redeemed ${reward.name}`);
    this.store.save();
    return { player: this.publicPlayer(player), reward };
  }

  claimPerk(tagId, perk) {
    const player = this.findPlayer({ tagId });
    const i = player.perks.indexOf(perk);
    if (i < 0) throw fail('That perk is not available.');
    player.perks.splice(i, 1);
    this.addLog(player, `Claimed: ${this.world.perks[perk]}`);
    this.store.save();
    return { player: this.publicPlayer(player) };
  }

  // ---------- staff tools ----------

  bonusXp({ code, amount, reason }) {
    const player = this.findPlayer({ code });
    amount = Math.max(-1000, Math.min(1000, Math.round(Number(amount) || 0)));
    if (!amount) throw fail('Enter an amount.');
    player.xp = Math.max(0, player.xp + amount);
    this.addLog(player, `${amount > 0 ? 'Bonus' : 'Adjustment'}: ${amount} XP${reason ? ` (${reason})` : ''}`);
    this.store.save();
    return player;
  }

  setBirthday({ code, on = true }) {
    const player = this.findPlayer({ code });
    player.birthday = on ? today() : null;
    this.store.save();
    return player;
  }

  // ---------- views ----------

  publicPlayer(p) {
    const rank = this.rankOf(p.xp);
    const nextRank = this.world.ranks.find((r) => r.min > p.xp) || null;
    return {
      code: p.code,
      name: p.name,
      xp: p.xp,
      gold: this.gold(p),
      rank: rank.name,
      nextRank,
      artifacts: p.artifacts.map((a) => this.world.artifacts[a].name),
      titles: [
        ...p.artifacts.map((a) => this.world.artifacts[a].title).filter(Boolean),
        ...(p.finaleDone ? ['Guardian of Evermore'] : []),
      ],
      pieces: Object.entries(this.chapter.pieces).map(([id, piece]) => ({ id, ...piece, held: p.pieces.includes(id) })),
      quests: this.quests.map((q) => ({
        id: q.id,
        title: q.title,
        optional: !!q.optional,
        realm: this.realms[this.stations.get(q.giver).realm].name,
        state: p.quests[q.id]?.state || 'not-started',
        ...this.progress(q, p.quests[q.id]),
      })),
      objective: this.objective(p).text,
      badges: p.badges.map((b) => this.world.badges[b]),
      perks: p.perks.map((id) => ({ id, name: this.world.perks[id] })),
      birthday: p.birthday === today(),
      visits: p.visits.length,
      finaleDone: p.finaleDone,
      log: p.log,
    };
  }

  leaderboard() {
    const all = Object.values(this.data.players);
    const row = (p) => ({ name: p.name, xp: p.xp, rank: this.rankOf(p.xp).name, pieces: p.pieces.length });
    return {
      allTime: [...all].sort((a, b) => b.xp - a.xp).slice(0, 10).map(row),
      guardiansToday: all.filter((p) => p.finaleDone && p.log.some((l) => l.text.startsWith('Restored') && new Date(l.t).toLocaleDateString('en-CA') === today())).map((p) => p.name),
      adventurersToday: all.filter((p) => p.visits.at(-1) === today()).length,
    };
  }

  dashboard() {
    const day = this.data.stats[today()] || { taps: 0, hours: {}, questsCompleted: 0, finales: 0, newPlayers: 0 };
    const active = Object.values(this.data.players).filter((p) => p.visits.at(-1) === today());
    const now = Date.now();
    const stations = [...this.stations.values()].map((s) => {
      const seen = this.lastSeen.get(s.id);
      return {
        id: s.id, name: s.name, kind: s.kind, realm: this.realms[s.realm].name,
        status: !seen ? 'never' : now - seen < 90_000 ? 'online' : 'offline',
        lastSeen: seen || null,
      };
    });
    const questCounts = this.quests.map((q) => ({
      title: q.title,
      started: Object.values(this.data.players).filter((p) => p.quests[q.id]).length,
      completed: Object.values(this.data.players).filter((p) => p.quests[q.id]?.state === 'complete').length,
    }));
    return {
      today: today(),
      activeToday: active.length,
      returningToday: active.filter((p) => p.visits.length > 1).length,
      newToday: day.newPlayers,
      taps: day.taps,
      questsCompleted: day.questsCompleted,
      finales: day.finales,
      hours: day.hours,
      totalPlayers: Object.keys(this.data.players).length,
      stations,
      questCounts,
    };
  }

  searchPlayers(q) {
    q = String(q || '').trim().toLowerCase();
    return Object.values(this.data.players)
      .filter((p) => !q || p.name.toLowerCase().includes(q) || p.code.toLowerCase() === q)
      .sort((a, b) => b.visits.at(-1).localeCompare(a.visits.at(-1)) || b.xp - a.xp)
      .slice(0, 25)
      .map((p) => ({ ...this.publicPlayer(p), tags: this.tagsFor(p), log: undefined }));
  }
}
