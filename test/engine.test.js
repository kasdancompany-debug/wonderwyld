import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Engine } from '../server/engine.js';

const read = (f) => JSON.parse(fs.readFileSync(new URL(`../content/${f}`, import.meta.url), 'utf8'));
const world = read('wonderwyld.json');
const content = { world, stations: read('stations.json'), chapter: read(`chapters/${world.activeChapter}.json`) };

function setup() {
  const events = [];
  const engine = new Engine(structuredClone(content), { data: {}, save() {} }, (e) => events.push(e));
  // Skip the reader double-read guard so tests can tap quickly.
  engine.world.cooldowns.repeatTapSeconds = 0;
  return { engine, events };
}

const doQuest = (engine, tag, q) => {
  engine.tap(tag, q.giver);
  for (const o of q.objective.objects) engine.tap(tag, o);
  return engine.tap(tag, q.giver);
};

test('content is valid', () => {
  assert.doesNotThrow(() => setup());
});

test('content typos are caught at startup', () => {
  const bad = structuredClone(content);
  bad.chapter.quests[0].objective.objects.push('moncap');
  assert.throws(() => new Engine(bad, { data: {}, save() {} }), /object "moncap" is not a station/);
});

test("Lochlan's first visit: Donobaris, then Rootbeard's mushrooms", () => {
  const { engine } = setup();
  engine.register({ tagId: 'BAND1', name: 'Lochlan' });

  const intro = engine.tap('BAND1', 'donobaris-study');
  assert.equal(intro.kind, 'guide-intro');
  assert.match(intro.dialog, /Find Old Rootbeard/);
  assert.match(intro.objective, /Old Rootbeard in Elderwood Forest/);

  assert.equal(engine.tap('BAND1', 'mooncap').kind, 'object-idle'); // not on the quest yet
  assert.equal(engine.tap('BAND1', 'rootbeard').kind, 'quest-offer');
  assert.equal(engine.tap('BAND1', 'mooncap').kind, 'object-found');
  assert.equal(engine.tap('BAND1', 'mooncap').kind, 'object-again');
  const partway = engine.tap('BAND1', 'rootbeard');
  assert.equal(partway.kind, 'quest-incomplete');
  assert.deepEqual(partway.progress, { found: 1, total: 3 });

  // Donobaris knows what he's working on.
  assert.match(engine.tap('BAND1', 'mirror-elderwood').objective, /Missing Mushrooms \(1\/3\)/);

  engine.tap('BAND1', 'embercap');
  const last = engine.tap('BAND1', 'starlight');
  assert.equal(last.effect, 'celebrate');
  const done = engine.tap('BAND1', 'rootbeard');
  assert.equal(done.kind, 'quest-complete');
  assert.equal(done.piece.name, 'The Compass Needle');
  assert.equal(done.player.xp, 175);
});

test('sequence quests reset on a wrong note but only pay XP once', () => {
  const { engine } = setup();
  engine.register({ tagId: 'W', name: 'Ava' });
  engine.tap('W', 'merlins-echo');
  engine.tap('W', 'stone-amethyst');
  assert.equal(engine.tap('W', 'stone-ruby').kind, 'object-wrong');
  assert.equal(engine.tap('W', 'stone-sapphire').kind, 'object-wrong'); // must restart at amethyst
  const again = engine.tap('W', 'stone-amethyst');
  assert.equal(again.kind, 'object-found');
  assert.equal(again.xp, 0);
  for (const s of ['stone-sapphire', 'stone-emerald', 'stone-ruby']) engine.tap('W', s);
  assert.equal(engine.tap('W', 'merlins-echo').kind, 'quest-complete');
});

test('the Hollow Keep opens after three pieces, and the finale needs six', () => {
  const { engine } = setup();
  engine.register({ tagId: 'K', name: 'Max' });
  const quests = Object.fromEntries(content.chapter.quests.map((q) => [q.id, q]));

  assert.equal(engine.tap('K', 'hollow-portrait').kind, 'quest-locked');
  for (const id of ['missing-mushrooms', 'gribbles-challenge', 'embers-eggs']) doQuest(engine, 'K', quests[id]);
  assert.equal(engine.tap('K', 'compass').kind, 'finale-locked');
  for (const id of ['singing-stones', 'revealing-potion', 'lost-king']) {
    assert.equal(doQuest(engine, 'K', quests[id]).kind, 'quest-complete');
  }
  assert.match(engine.tap('K', 'donobaris-study').objective, /Compass/);

  const finale = engine.tap('K', 'compass');
  assert.equal(finale.kind, 'finale');
  assert.match(finale.dialog, /Guardian of Evermore/);
  assert.equal(finale.player.pieces, 7);
  assert.equal(engine.rankOf(finale.player.xp).name, 'Guardian');
  assert.equal(engine.tap('K', 'compass').kind, 'finale-repeat');
});

test('one adventurer, many artifacts; lost wands can be replaced', () => {
  const { engine } = setup();
  const p = engine.register({ tagId: 'BAND', name: 'Zoe' });
  engine.linkArtifact({ code: p.code, tagId: 'WAND', artifact: 'donobaris-wand' });
  engine.tap('BAND', 'rootbeard');
  engine.tap('WAND', 'mooncap');
  assert.equal(engine.data.players[p.id].quests['missing-mushrooms'].found.length, 1);

  assert.ok(engine.publicPlayer(engine.data.players[p.id]).titles.includes('Bearer of the Grey Wand'));

  engine.replaceTag({ code: p.code, oldTagId: 'WAND', newTagId: 'WAND2' });
  assert.equal(engine.tap('WAND', 'rootbeard').kind, 'unknown');
  assert.equal(engine.tap('WAND2', 'embercap').kind, 'object-found');
  assert.throws(() => engine.register({ tagId: 'BAND', name: 'Dup' }), /already linked/);
});

test('artifact greeting plays on first use with Donobaris', () => {
  const { engine } = setup();
  const p = engine.register({ tagId: 'B', name: 'Sam', artifact: 'donobaris-wand' });
  assert.doesNotMatch(engine.tap('B', 'donobaris-study').dialog, /MY wand/); // intro plays alone
  assert.match(engine.tap('B', 'mirror-elderwood').dialog, /MY wand/);
  assert.doesNotMatch(engine.tap('B', 'donobaris-study').dialog, /MY wand/); // only once
  assert.ok(p.greeted.includes('donobaris-wand'));
});

test('tavern: secret recipe perk, feast once a day, gold rewards', () => {
  const { engine } = setup();
  engine.register({ tagId: 'T', name: 'Nora' });
  const recipe = content.chapter.quests.find((q) => q.id === 'secret-recipe');
  doQuest(engine, 'T', recipe);
  assert.deepEqual(engine.publicPlayer(engine.playerForTag('T').player).perks.map((p) => p.id), ['free-donut']);
  engine.claimPerk('T', 'free-donut');
  assert.throws(() => engine.claimPerk('T', 'free-donut'), /not available/);

  engine.feast('T');
  assert.throws(() => engine.feast('T'), /already/);
  const gold = engine.gold(engine.playerForTag('T').player); // (175 + 50) / 5 = 45
  assert.equal(gold, 45);
  engine.redeem('T', 'gold-donut');
  assert.throws(() => engine.redeem('T', 'butterbrew'), /needs 50 gold/);
});

test('birthdays, unknown tags, debounce and the dashboard', () => {
  const { engine } = setup();
  const p = engine.register({ tagId: 'X', name: 'Ivy' });
  engine.setBirthday({ code: p.code });
  assert.match(engine.tap('X', 'donobaris-study').dialog, /BIRTHDAY/);
  assert.equal(engine.tap('NOPE', 'rootbeard').kind, 'unknown');

  engine.world.cooldowns.repeatTapSeconds = 3;
  engine.tap('X', 'rootbeard');
  assert.equal(engine.tap('X', 'rootbeard').kind, 'debounce');

  const d = engine.dashboard();
  assert.equal(d.activeToday, 1);
  assert.equal(d.stations.find((s) => s.id === 'rootbeard').status, 'online');
  assert.equal(d.stations.find((s) => s.id === 'compass').status, 'never');
});

test('every clip the game can play is on the shot list, and no line needs rewording', async () => {
  const { buildShotList } = await import('../scripts/shot-list.mjs');
  const shots = buildShotList(content);
  const listed = new Set(shots.map((s) => `${s.folder}/${s.clip}`));
  assert.deepEqual(shots.filter((s) => s.needsRewording).map((s) => `${s.folder}/${s.file}`), []);

  const { engine, events } = setup();
  const S = Object.fromEntries(content.stations.stations.map((s) => [s.id, s]));
  const p = engine.register({ tagId: 'V', name: 'Vid', artifact: 'donobaris-wand' });
  engine.setBirthday({ code: p.code });
  engine.tap('NOPE', 'rootbeard');
  engine.tap('V', 'mirror-keep');
  engine.tap('V', 'compass');
  for (const q of content.chapter.quests) {
    engine.tap('V', 'donobaris-study');
    doQuest(engine, 'V', q);
    engine.tap('V', q.giver);
    engine.tap('V', 'mirror-elderwood');
  }
  engine.tap('V', 'compass');
  engine.tap('V', 'compass');
  engine.tap('V', 'donobaris-study');

  const played = events.filter((e) => e.clips?.length);
  assert.ok(played.length > 30);
  for (const e of played) {
    const s = S[e.stationId];
    for (const clip of e.clips) {
      const ok = [s.id, s.media].filter(Boolean).some((dir) => listed.has(`${dir}/${clip}`));
      assert.ok(ok, `${e.stationId} asked for "${clip}", which isn't on the shot list`);
    }
  }
});
