// Builds the video shot list straight from the story content, so it always
// matches what the game will actually ask the screens to play.
//   npm run shots   ->   docs/SHOT-LIST.md and docs/shot-list.csv

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const WPS = 2.5; // comfortable kids' TV speaking pace, words per second

// Videos can't know the child's name or live numbers, so fill what we can and flag the rest.
function spokenVersion(text, vars = {}) {
  let say = text
    .replace(/\{name\}/g, 'young adventurer')
    .replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
  say = say.replace(/^young adventurer/, 'Young adventurer');
  return say;
}

export function buildShotList({ world, stations, chapter }) {
  const byId = Object.fromEntries(stations.stations.map((s) => [s.id, s]));
  const realmName = (s) => stations.realms[s.realm].name;
  const shots = [];
  const add = (folder, clip, who, when, text, priority, { spoken, vars, video = 'speech' } = {}) => {
    const say = spoken || spokenVersion(text || '', vars);
    shots.push({
      folder, file: `${clip}.mp4`, clip, who, when, priority, video,
      say, caption: text || '',
      seconds: video === 'loop' ? 30 : Math.max(3, Math.round(say.split(/\s+/).length / WPS) + 1),
      needsRewording: /\{\w+\}/.test(say),
    });
  };

  const screens = stations.stations.filter((s) => s.kind !== 'object');
  const mainQuests = chapter.quests.filter((q) => !q.optional);
  const pilotQuest = chapter.quests[0];
  const isPilot = (stationId) => stationId === pilotQuest.giver || stationId === 'donobaris-study';

  // Idle loops: one per physical screen (the Study and each mirror can differ).
  for (const s of screens) {
    add(s.id, 'idle', s.speaker, `Loops while nobody is tapping (${s.location})`, '', isPilot(s.id) ? 'P1 Pilot' : 'P2 Opening',
      { video: 'loop', spoken: 'No speech. Subtle movement that loops seamlessly: breathing, blinking, leaves, candlelight.' });
  }

  // Donobaris: shared by his Study and every enchanted mirror.
  const g = chapter.guide;
  const D = 'donobaris';
  add(D, 'intro', 'Donobaris', "First time a child taps in his Study (the opening cinematic)", g.intro, 'P1 Pilot');
  add(D, 'mirror-first', 'Donobaris', 'First time a child meets him in a mirror instead of the Study', g.mirrorFirst, 'P2 Opening');
  for (const q of mainQuests) {
    const giver = byId[q.giver];
    const vars = { giver: giver.speaker, realm: realmName(giver) };
    const pri = q === pilotQuest ? 'P1 Pilot' : 'P2 Opening';
    add(D, `seek-${q.id}`, 'Donobaris', `Sending the child to start "${q.title}"`, g.seek, pri, { vars });
    add(D, `hint-${q.id}`, 'Donobaris', `Child is partway through "${q.title}"`, q.hint, pri);
    add(D, `return-${q.id}`, 'Donobaris', `Child found everything for "${q.title}" but hasn't gone back`, g.return, pri, { vars });
  }
  add(D, 'ready', 'Donobaris', 'Child holds all six pieces', g.ready, 'P2 Opening');
  add(D, 'epilogue', 'Donobaris', 'Child already finished the chapter', g.epilogue, 'P2 Opening');
  g.hints.forEach((h, i) => add(D, `wander-${i + 1}`, 'Donobaris', 'Nothing specific to do right now (random)', h, 'P3 Polish'));
  add(D, 'birthday', 'Donobaris', "Plays first when staff switch on a child's birthday", g.birthday, 'P3 Polish');
  add(D, 'welcome-back', 'Donobaris', 'Plays first on a returning child\'s first tap of a new day', g.welcomeBack, 'P3 Polish');
  for (const [id, a] of Object.entries(world.artifacts)) {
    if (a.greeting) add(D, `artifact-${id}`, 'Donobaris', `First time a child brings ${a.name} to him`, a.greeting, 'P3 Polish');
  }
  add(D, 'unknown', 'Donobaris', 'An unregistered wand is tapped', `This item hasn't been linked to an adventurer yet. Visit ${world.venues.shop} and the Wandmaker will set you up!`, 'P3 Polish');

  // Quest characters.
  for (const s of screens.filter((s) => s.kind === 'character')) {
    for (const q of chapter.quests.filter((q) => q.giver === s.id)) {
      const L = q.lines;
      const sp = L.spoken || {};
      const pri = q === pilotQuest ? 'P1 Pilot' : 'P2 Opening';
      if (q.requiresPieces) add(s.id, `locked-${q.id}`, s.speaker, `Child doesn't have ${q.requiresPieces} pieces yet`, L.locked, pri, { spoken: sp.locked });
      add(s.id, `offer-${q.id}`, s.speaker, `Gives the quest "${q.title}"`, L.offer, pri);
      add(s.id, `incomplete-${q.id}`, s.speaker, 'Child comes back before finding everything', L.incomplete, pri, { spoken: sp.incomplete });
      add(s.id, `complete-${q.id}`, s.speaker, 'Quest complete (the big celebration)', L.complete, pri);
      (L.done || []).forEach((line, i) =>
        add(s.id, `done-${q.id}-${i + 1}`, s.speaker, 'Chatter after the quest is done (random)', line, q === pilotQuest ? 'P1 Pilot' : 'P3 Polish'));
    }
    add(s.id, 'unknown', s.speaker, 'An unregistered wand is tapped', `This item hasn't been linked to an adventurer yet. Visit ${world.venues.shop} and the Wandmaker will set you up!`, 'P3 Polish');
  }

  // The finale.
  for (const s of screens.filter((s) => s.kind === 'finale')) {
    const f = chapter.finale;
    add(s.id, 'locked', s.speaker, 'Child arrives without all six pieces', f.locked, 'P2 Opening', { spoken: f.spoken?.locked });
    add(s.id, 'finale', 'Donobaris + the Hollow King', 'THE ENDING: the Compass is restored and the child is named Guardian', f.complete, 'P2 Opening');
    add(s.id, 'repeat', s.speaker, 'A Guardian taps the Compass again', f.repeat, 'P3 Polish');
  }

  return shots;
}

// ---------- writing the files ----------

const csvCell = (v) => `"${String(v).replace(/"/g, '""')}"`;
const md = (v) => String(v).replace(/\|/g, '\\|').replace(/\n/g, ' ');

function toCsv(shots) {
  const head = ['folder', 'file', 'character', 'plays_when', 'say_this', 'caption_on_screen', 'est_seconds', 'priority', 'status'];
  return [head.join(','), ...shots.map((s) =>
    [s.folder, s.file, s.who, s.when, s.say, s.caption, s.seconds, s.priority, ''].map(csvCell).join(','))].join('\n') + '\n';
}

function toMarkdown(shots, chapter) {
  const mins = (list) => (list.reduce((t, s) => t + (s.video === 'loop' ? 0 : s.seconds), 0) / 60).toFixed(1);
  const tiers = ['P1 Pilot', 'P2 Opening', 'P3 Polish'];
  // Donobaris first, then characters in story order, then folders that only hold an idle loop.
  const speech = (f) => shots.some((s) => s.folder === f && s.video !== 'loop');
  const all = [...new Set(['donobaris', ...shots.filter((s) => s.video !== 'loop').map((s) => s.folder)])];
  const folders = [...all, ...[...new Set(shots.map((s) => s.folder))].filter((f) => !speech(f))];
  const out = [];
  out.push(`# Video Shot List: Chapter ${chapter.number}, ${chapter.title}`, '');
  out.push('> Generated from the story files by `npm run shots`. Don\'t edit by hand: change the content and re-run, and this list stays in sync with what the game plays. A spreadsheet version for tracking production is in [shot-list.csv](shot-list.csv).', '');
  out.push('## How the videos work', '');
  out.push('- **One clip = one line of dialogue.** When a child taps, the screen plays the clips for that moment back to back. Example: on a birthday, Donobaris plays `birthday.mp4` then `hint-missing-mushrooms.mp4`.');
  out.push('- **Put each file in `media/<folder>/` with exactly the name listed.** Donobaris\'s clips go in `media/donobaris/` and are shared by his Study and every mirror. A file in a screen\'s own folder overrides the shared one (e.g. a portrait-shaped version for a mirror).');
  out.push('- **Missing clips are fine.** That moment shows the caption, animation and sound instead, so you can open with P1 and add the rest over time.');
  out.push('- **Never say the child\'s name or a number on camera.** The video can\'t know them. Film the **"Say this"** column, which already uses "young adventurer". The caption under the video shows the personal version with the child\'s name and progress.');
  out.push('');
  out.push('## Filming rules', '');
  out.push('- **Keep the bottom third clear.** Captions cover roughly the lower 30% of the screen. Frame faces in the upper two-thirds.');
  out.push('- **Start and end every clip on the same neutral pose as the idle loop,** so clips cut cleanly into each other and back to idle.');
  out.push('- **Idle loops:** 20–60 seconds, no speech, seamless loop, subtle life (breathing, blinking, leaves, flickering candles).');
  out.push('- **Short wins.** Under 20 seconds for everything except the opening cinematic and the finale. Kids are mid-run.');
  out.push('- **Narration in the script** (e.g. *"The portrait\'s eyes open slowly"*, *\\*hic\\**) is action to perform or animate, not words to say.');
  out.push('- **Shoot Donobaris in 4K landscape, centred, with headroom,** so the same take can be cropped to portrait for mirror screens.');
  out.push('- **Export:** 1080p H.264 MP4, AAC audio, all clips mastered to the same loudness (about −16 LUFS) so no screen is suddenly louder.');
  out.push('');
  out.push('## Summary', '');
  out.push('| Priority | What it\'s for | Clips | Speech (approx.) |', '|---|---|---|---|');
  const why = { 'P1 Pilot': 'The Rootbeard pilot: Donobaris\'s opening + Rootbeard\'s quest', 'P2 Opening': 'Everything needed to open with the full Chapter I story', 'P3 Polish': 'Variety, birthdays, artifacts and other extras' };
  for (const t of tiers) {
    const list = shots.filter((s) => s.priority === t);
    out.push(`| **${t}** | ${why[t]} | ${list.length} | ${mins(list)} min |`);
  }
  out.push(`| **Total** | | **${shots.length}** | **${mins(shots)} min** |`, '');
  out.push('| Folder | Character | Clips | Speech |', '|---|---|---|---|');
  for (const f of folders) {
    const list = shots.filter((s) => s.folder === f);
    out.push(`| \`media/${f}/\` | ${md(list.find((s) => s.video !== 'loop')?.who || list[0].who)} | ${list.length} | ${mins(list)} min |`);
  }
  out.push('');
  const flagged = shots.filter((s) => s.needsRewording);
  if (flagged.length) {
    out.push(`> ⚠️ ${flagged.length} line(s) still contain a {placeholder}. Add a \`spoken\` version in the content file before filming: ${flagged.map((s) => `\`${s.folder}/${s.file}\``).join(', ')}`, '');
  }
  for (const f of folders) {
    const list = shots.filter((s) => s.folder === f);
    out.push(`## media/${f}/`, '');
    out.push('| File | Plays when | Say this | ~sec | Priority |', '|---|---|---|---|---|');
    for (const s of list) {
      out.push(`| \`${s.file}\` | ${md(s.when)} | ${md(s.say)}${s.needsRewording ? ' ⚠️' : ''} | ${s.video === 'loop' ? 'loop' : s.seconds} | ${s.priority} |`);
    }
    out.push('');
  }
  out.push('## Glowing objects (no video)', '');
  out.push('The mushrooms, coins, eggs, stones, jars and other objects have no screen. In the building they play a **sound** with their light effect, through an optional small speaker in the prop. You need one set of sound effects, which can be themed per realm later:', '');
  out.push('| Sound | When |', '|---|---|');
  out.push('| `found` | A new object is found (bright chime) |');
  out.push('| `celebrate` | The last object of a quest is found (short fanfare) |');
  out.push('| `already` | Tapping something already found (soft twinkle) |');
  out.push('| `wrong` | Wrong order in a puzzle (comedic "bwomp", never scary) |');
  out.push('| `idle` / `locked` | Tapped before getting the quest (curious shimmer) |');
  out.push('');
  return out.join('\n');
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'content', f), 'utf8'));
  const world = read('wonderwyld.json');
  const content = { world, stations: read('stations.json'), chapter: read(`chapters/${world.activeChapter}.json`) };
  const shots = buildShotList(content);
  fs.writeFileSync(path.join(ROOT, 'docs', 'SHOT-LIST.md'), toMarkdown(shots, content.chapter));
  fs.writeFileSync(path.join(ROOT, 'docs', 'shot-list.csv'), toCsv(shots));
  console.log(`Wrote ${shots.length} clips to docs/SHOT-LIST.md and docs/shot-list.csv`);
}
