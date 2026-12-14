# Hardware

All prices are **rough CAD planning estimates**, not supplier quotes. Get real quotes before budgeting.

## The key idea: two kinds of stations

You don't need a TV at every magical object.

| | **Simple station** | **Character station** |
|---|---|---|
| Examples | Mushrooms, goblin coins, dragon eggs, singing stones, potion jars, letters, tavern ingredients | Rootbeard, Gribble, Ember, Merlin's Echo, Whistlebottle, the Hollow King, mirrors, Donobaris's Study, the Compass |
| NFC reader | ✔ | ✔ |
| LED lighting | ✔ | ✔ |
| Speaker | Optional (a DFPlayer Mini MP3 module, about $5) | ✔ |
| Screen | — | ✔ |
| Controller | ESP32 (firmware in `hardware/esp32-reader/`) | Raspberry Pi 5 or mini PC |
| Electronics | **$60–$150** | **$350–$900** (screen extra for larger sizes) |

Chapter I uses **11 screen stations and 22 simple stations**, so the kingdom feels big without 33 TVs.

## The artifacts (what kids carry)

Every item has a passive **NFC chip** (NTAG213/215) with no battery. The chip holds only an ID, and every item a child owns links to the same adventurer.

| Artifact | Price to family | What's inside | Approx. cost to you |
|---|---|---|---|
| Adventurer's Band | Included with admission | NFC silicone wristband | $0.50–$2 |
| The Wanderer's Wand | $9.99 | Resin or wood wand with an NFC chip sealed in the tip | $2–$5 |
| The Wanderer's Medallion | $14.99 | Metal-look medallion with an NFC inlay (needs an "on-metal" tag if the medallion is real metal) | $3–$6 |
| The Book of Evermore | $24.99 | Printed quest journal (maps, riddles, lore, stamp pages) with an NFC sticker inside the cover | $5–$9 |
| The Wand of Donobaris | $34.99 | Premium replica of his staff-wand with an NFC tip | $8–$15 |
| *Legendary wand (future)* | $49.99+ | Lights, vibration, motion detection (ESP32-C3 + IMU + battery) | $20–$35 |

Ask the wand manufacturer to **pot (seal) the chip in resin** near the tip. Readers work through about 1 cm of wood, plastic or foam, but **not metal**.

## Character station: parts list

| Part | Suggestion | Approx. CAD |
|---|---|---|
| Computer | Raspberry Pi 5 (4–8 GB) with case, PSU and SSD, or an Intel N100 mini PC for the smoothest 1080p video | $150–$250 |
| NFC reader | USB 13.56 MHz reader in **keyboard-emulation (HID)** mode. WonderEngine screens read these directly with no driver code. | $30–$80 |
| Display | 24–43" for portraits, mirrors and windows, 43–55" for big trees. Commercial-rated panels last longer. | $150–$1,200 |
| Audio | Small powered speakers or an exciter, aimed down at kid height | $50–$150 |
| Effects | ESP32 + addressable LEDs for the rune and surrounding glow | $20–$70 |
| Protection | **Polycarbonate** face panel, ventilation, lockable service hatch | $80–$250 |

**Setup:** Chromium in kiosk mode, auto-start at boot, screen sleep off, and "power on after power loss" in the BIOS:

```
chromium --kiosk --autoplay-policy=no-user-gesture-required "http://SERVER-IP:8080/station.html?id=rootbeard"
```

### Special builds

- **Enchanted mirrors:** a portrait-mounted screen behind **two-way mirror glass**. Dark = a mirror. When Donobaris appears, he's *inside* it.
- **Donobaris's Study:** a large screen framed as an enchanted window, plus a fireplace effect and smart lighting that dims for the cinematic.
- **The Compass of Evermore:** a 4–5 ft fabricated compass with LED-lit concentric rings (ESP32 + LED strips) and a glowing central gem, with a screen behind or above for Donobaris and the Hollow King.

## Simple station: parts list

| Part | Approx. CAD |
|---|---|
| ESP32 dev board | $10–$15 |
| PN532 NFC module (I²C mode) | $8–$20 |
| WS2812 LED ring or strip + 5V supply | $10–$30 |
| Optional DFPlayer Mini + small speaker for chimes | $10–$20 |
| Enclosure inside the prop (mushroom, egg, stone, jar) | $20–$60 |

Firmware: [hardware/esp32-reader/esp32-reader.ino](../hardware/esp32-reader/esp32-reader.ino). Set the Wi-Fi details, server address, `STATION_ID` and glow colour for each prop. It sends taps to the server, plays the light effect the server asks for (`found`, `celebrate`, `wrong`, `already`, `locked`), and checks in every 30 seconds so the dashboard shows it online. *Not yet tested on real hardware; the bench prototype is where to prove it.*

## Server and network

| Part | Approx. CAD |
|---|---|
| Game server: small business mini PC (or a NAS running Docker) | $300–$800 |
| UPS battery backup for the server and core switch | $150–$300 |
| Managed switch, separate device VLAN, 1–2 business Wi-Fi access points | $500–$1,200 |
| Ethernet runs to every character station | electrician quote |

- **Local-first:** the game never depends on the internet. The internet is only for backups, remote admin and (later) syncing between locations.
- **Wired Ethernet** for every screen. Wi-Fi is fine for ESP32 props.
- Keep game devices on their **own network**, separate from guest Wi-Fi.

## Video production

The exact list (**96 clips, about 15 minutes of speech** for Chapter I, split into Pilot / Opening / Polish priorities) is in [SHOT-LIST.md](SHOT-LIST.md), generated from the story so it never drifts. The **P1 Pilot** set is just 12 clips (about 2 minutes): Donobaris's opening and Rootbeard's quest.

Dan's filmmaking and animation background is a big advantage here:
- **Donobaris:** live action on green screen, composited in Unreal Engine or Blender.
- **Creatures:** Blender/Unreal animation, motion capture, or **practical puppetry** filmed for screens (very Henson, very charming).
- **Voices:** professional voice actors for Rootbeard, Gribble, Ember, Merlin, Whistlebottle and the Hollow King.

## Build phases

### Phase One: prove the magic (about $1,150)

*One tree, one wand, three mushrooms.*

| Item | CAD |
|---|---|
| Raspberry Pi 5 and accessories | $175 |
| Used TV or monitor | $150 |
| USB NFC reader | $50 |
| 20 prototype wands or tags | $100 |
| LEDs and controllers (3 ESP32 mushrooms) | $75 |
| Speaker | $50 |
| Tree fabrication and materials | $400 |
| Miscellaneous | $150 |
| **Total** | **≈ $1,150** |

This assumes Dan's own labour and video production. The software in this folder already runs this exact loop: Donobaris → Rootbeard → Mooncap, Embercap, Starlight → Rootbeard.

### Phase Two: pop-up attraction ($29,750–$64,750)

Five character stations ($4,000), fifteen interactive objects ($2,250), server and networking ($1,500), themed scenic construction ($15,000–$35,000), wands and merchandise ($2,000), software and content ($5,000–$20,000). This can run as a standalone pop-up to test demand before committing to a building.

### Phase Three: the full Wonderwyld location

See [BUSINESS.md](BUSINESS.md) for the preliminary capital budget.
