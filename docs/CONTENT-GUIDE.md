# Content Guide: Building Quests Without Code

Everything kids see and hear is in `content/`. Change these files and restart the server. If you make a mistake (a typo in a station ID, say), the server **refuses to start and tells you exactly what's wrong**, so a broken quest never reaches the floor.

| File | What it controls |
|---|---|
| `content/wonderwyld.json` | Brand names, XP values, ranks, artifacts and prices, tavern rewards, badges, and **which chapter is active** |
| `content/stations.json` | Realms (zones) and every physical station: character screens, mirrors, objects |
| `content/chapters/<chapter>.json` | The story: quests, dialogue, Compass pieces, Donobaris's guide lines, the finale |

## Station kinds

| `kind` | What it is | Hardware |
|---|---|---|
| `guide` | Donobaris (Study, enchanted mirrors). Gives the child their current objective. | Screen |
| `character` | Gives quests and talks (Rootbeard, Gribble…) | Screen |
| `object` | Something to find: mushroom, coin, egg, stone, ingredient | ESP32 + NFC + LEDs (no screen) |
| `finale` | The Compass of Evermore | Screen + big physical prop |

## Adding a quest

1. Add the objects to `stations.json`:

```json
{ "id": "fairy-door-1", "kind": "object", "realm": "elderwood", "name": "Fairy Door (Oak)", "emoji": "🚪",
  "led": "#ffd6f5", "location": "Low on the big oak", "idle": "A tiny door. Something giggles behind it." }
```

2. Add the quest to the chapter file:

```json
{
  "id": "forgotten-fairy",
  "title": "The Forgotten Fairy",
  "giver": "rootbeard",
  "objective": { "type": "collect", "objects": ["fairy-door-1", "fairy-door-2", "fairy-door-3"] },
  "reward": { "badge": "fairy-friend" },
  "hint": "Wake the three fairy doors in Elderwood Forest.",
  "lines": {
    "offer": "...", "incomplete": "{found} of {total} doors...", "complete": "...",
    "done": ["...", "..."], "found": "The {object} glows!", "again": "Already awake!"
  }
}
```

### Objective types

- `"collect"`: touch every object, in any order.
- `"sequence"`: touch them **in order**. A wrong touch resets progress (add a `"wrong"` line). XP is only paid the first time each object is found.

### Rewards (any combination)

- `"piece"`: a Compass piece (must exist in the chapter's `pieces`)
- `"perk"`: something staff redeem at the Tavern (must exist in `wonderwyld.json` → `perks`)
- `"badge"`: must exist in `wonderwyld.json` → `badges`

### Other options

- `"optional": true`: a side quest that doesn't count toward the finale (like the Secret Recipe)
- `"requiresPieces": 3`: locked until the child holds that many pieces (add a `"locked"` line)

### Placeholders you can use in dialogue

`{name}` the adventurer's name · `{found}` / `{total}` progress · `{object}` the object's name · `{pieces}` pieces held · `{giver}` / `{realm}` (Donobaris's lines)

## A new chapter or season

1. Copy `content/chapters/01-compass-of-evermore.json` to e.g. `02-kingdom-beneath-the-sea.json`.
2. Rewrite the quests, pieces, guide lines and finale. Reuse the same physical stations wherever you can.
3. Set `"activeChapter"` in `wonderwyld.json` and restart.
4. Run `npm run shots` to get the new chapter's shot list, film it, and drop the clips into `media/`.

Player progress is kept per quest ID, so give new quests new IDs.

## Lines that will be filmed

Videos can't say a child's name or a live number. `{name}` is automatically filmed as "young adventurer", but any line with `{found}`, `{total}` or `{pieces}` needs a filmable version under `"spoken"` in the quest's `lines` (see the existing quests). After changing content, run `npm run shots` to refresh the shot list. `npm test` fails if any line still needs a spoken version.

## Writing tips

- About 2–3 sentences per line. Read it aloud: over 20 seconds is too long.
- Every `done` list needs at least 3 lines so repeat visits feel alive.
- Objects need an `idle` line for kids who find them before getting the quest. It should nudge them toward the right character.
