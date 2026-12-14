# Wonderwyld · The Chronicles of Donobaris

**A Kasdan Co. Adventure.** *A little magic. A grand adventure.*

A living fantasy world in Sault Ste. Marie that happens to contain an indoor playground, a restaurant and a fully interactive role-playing game. This folder holds **WonderEngine**, the software that runs the game, plus the story bible, hardware plan and business notes.

| Doc | What's in it |
|---|---|
| [docs/install-guide.html](docs/install-guide.html) | **Installation guide**: how everything connects and how to build, wire and switch it on, step by step, with diagrams ([online version](https://claude.ai/artifact/9idrWP4gKach8pHahKaEbA)) |
| [docs/STORY.md](docs/STORY.md) | Donobaris, the Compass of Evermore, the Seven Realms, the Hollow King, the opening cinematic, future chapters |
| [docs/HARDWARE.md](docs/HARDWARE.md) | Character stations vs simple stations, wands, readers, the shopping list and build phases |
| [docs/BUSINESS.md](docs/BUSINESS.md) | Brand family, artifacts and admission pricing, The Wandering Wizard tavern, parties, revenue model, roadmap, legal checklist |
| [docs/CONTENT-GUIDE.md](docs/CONTENT-GUIDE.md) | How to write new quests, stations and chapters without touching code |
| [docs/SHOT-LIST.md](docs/SHOT-LIST.md) | Every video to film: file name, when it plays, the words to say, priority ([CSV](docs/shot-list.csv) for tracking) |

## Try it now (no hardware needed)

Install [Node.js](https://nodejs.org) 20 or newer, then:

```bash
npm start
```

Open http://localhost:8080 and:

1. Go to the **Wand Simulator** (`/sim.html`) and register an adventurer (the demo PIN is `1234`).
2. Tap **Donobaris's Study** first, then follow what he says: Old Rootbeard → the three mushrooms → back to Rootbeard.
3. Open any screen in another tab (e.g. `/station.html?id=rootbeard`) to watch it react live.
4. Check the **WonderEngine Admin** (`/admin.html`) dashboard and the **parent page** link from the Workshop.

Run the tests with `npm test`.

## Online demo (Vercel)

There are two ways to run WonderEngine:

| | **Building mode** (`npm start`) | **Online demo** (`npm run build`, deployed on Vercel) |
|---|---|---|
| Where the game runs | One server in the building | Inside each visitor's browser |
| Who shares progress | Every screen, reader and counter | Only that visitor's own device |
| Real wands and readers | Yes | No. A **"Tap my wand here"** button stands in for the wand. |
| Use it for | The attraction | Showing partners, investors and family on any phone or laptop |

Vercel builds the demo automatically from this repo (`vercel.json` runs `scripts/build-demo.mjs` and publishes `dist/`). Every push to `main` redeploys it. To preview the demo locally:

```bash
npm run demo
```

Then open http://localhost:8090.

## How it works

```
 wristband / wand / Book of Evermore / medallion      (each has a passive NFC chip, which is just an ID)
        │ touch
        ▼
 ┌──────────────────────────────┐   ┌──────────────────────────────┐
 │ CHARACTER STATION            │   │ SIMPLE STATION               │
 │ screen + mini PC + USB reader│   │ ESP32 + NFC reader + LEDs    │
 │ Rootbeard, Gribble, Ember,   │   │ mushrooms, coins, eggs,      │
 │ mirrors, Donobaris's Study,  │   │ singing stones, potion jars, │
 │ the Compass                  │   │ letters, tavern ingredients  │
 └──────────────┬───────────────┘   └──────────────┬───────────────┘
                └──────────── local network ───────┘
                                 ▼
             ┌────────────────────────────────────────┐
             │ WonderEngine server (back office)      │
             │  player accounts and linked items      │
             │  quest engine (reads content/*.json)   │
             │  media engine (which clip to play)     │
             │  device health, stats, staff tools     │
             └───────────────────┬────────────────────┘
                                 │ live events
   Workshop counter · Tavern counter · Admin dashboard · Hall of Guardians TV · Parent page
```

- **The chip only holds an ID.** All progress lives on the server, so a child can come back six months later and pick up where they left off. A lost wand is moved to a new chip in seconds, and every item a child owns (wristband, wand, book, medallion) links to the same adventurer.
- **Quests are data, not code.** Everything is in [content/](content/): stations, characters, dialogue, quests, rewards. New seasons and chapters are content updates.
- **Donobaris remembers.** His Study and the enchanted mirrors look at the child's progress and tell them exactly what to do next.
- **Media engine.** Each tap lists the video clips for that moment (one per line of dialogue) and the screen plays them back to back from `media/`. Missing clips fall back to built-in animation, captions and sound. **What to film:** [docs/SHOT-LIST.md](docs/SHOT-LIST.md), generated from the story with `npm run shots`.
- **Local-first.** Everything runs on the building's own network. If the internet goes down, kids keep playing.
- **Two station types.** About 10 character screens plus about 20–30 cheap glowing objects make the kingdom feel big without 40 TVs.

## Screens

| Page | Who uses it |
|---|---|
| `station.html?id=…` | Every character screen (full-screen kiosk). Also previews what a simple object does. |
| `workshop.html` | The Wandmaker's Workshop counter: new adventurers, extra items, lost-wand replacement |
| `tavern.html` | The Wandering Wizard counter: Feast Bonus, gold rewards, Secret Recipe donut |
| `admin.html` | WonderEngine Admin: live stats, taps by hour, quest progress, station monitor, adventurer search, bonus XP, birthday mode |
| `board.html` | Hall of Guardians lobby TV |
| `player.html?code=…` | The parent/kid page: progress, compass pieces, quests, adventure log |
| `sim.html` | Wand Simulator for testing |

## Project layout

```
content/wonderwyld.json            brand, ranks, XP, artifacts, tavern rewards
content/stations.json              realms and every physical station
content/chapters/01-…json          Chapter I: quests, dialogue, pieces, finale
server/engine.js                   WonderEngine rules (quest engine, players, media, stats)
server/api.js                      API routes (shared by the server and the online demo)
install/                           setup files for the main PC and screens (auto-start, screen launcher, backups)
server/server.js                   HTTP server, live events, saving
scripts/shot-list.mjs             generates docs/SHOT-LIST.md from the story (npm run shots)
scripts/build-demo.mjs             builds the browser-only online demo into dist/ (Vercel)
public/demo-backend.js             runs the engine in the browser for the online demo
public/                            all screens
hardware/esp32-reader/             firmware for simple stations (NFC + LEDs)
media/                             character videos go here
test/                              automated tests
```

## Settings

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `8080` | Server port |
| `STAFF_PIN` | `1234` | PIN for staff screens. **Change before any real use.** |
| `READER_KEY` | _(off)_ | Shared secret that readers must send |

## Prototype → production

This is a working prototype built to prove the game loop. Before opening to the public:

- **Database:** move from the JSON file to PostgreSQL, with nightly off-site backups.
- **Staff access:** individual staff logins and roles instead of one shared PIN.
- **Devices:** per-device keys, and MQTT for lighting and effects.
- **Admin:** a visual quest editor, media uploads, and remote station restarts.
- **Integrations:** POS (wand sales, admissions, tavern orders), memberships, a parent account portal.
- **Operations:** Docker deployment, the server on a UPS, and monitoring alerts.
