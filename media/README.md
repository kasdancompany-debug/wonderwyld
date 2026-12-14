# Videos

Make one folder per station ID (the IDs are in `content/stations.json`), e.g. `media/rootbeard/`.

Each tap tells the screen which clips to try, **most specific first**. The first file that exists plays. If none exist, the screen falls back to built-in animation, captions and sound, so you can add video gradually.

| Station type | Clip names |
|---|---|
| Every screen | `idle.mp4` (loops forever, ideally 20–60s and seamless) · `unknown.mp4` (unregistered wand) |
| Quest characters | `offer-<quest-id>` → `offer` · `incomplete-<quest-id>` → `incomplete` · `complete-<quest-id>` → `complete` · `done` (chatter after their quest) · `locked-<quest-id>` → `locked` |
| Donobaris (Study + mirrors) | `intro` (the opening cinematic) · `seek-<quest-id>` → `seek` · `hint-<quest-id>` → `hint` · `return-<quest-id>` → `return` · `ready` · `epilogue` · `birthday` · `welcome-back` · `artifact-<artifact-id>` |
| The Compass | `locked` · `finale` · `repeat` |

Example: Rootbeard asking for his mushrooms plays `media/rootbeard/offer-missing-mushrooms.mp4` if it exists, otherwise `media/rootbeard/offer.mp4`.

Format: 1080p H.264 MP4, AAC audio. Keep speech clips under about 25 seconds, except the opening cinematic.

For about 50–100 Donobaris clips (intros, instructions, hints, jokes, congratulations, secrets), the specific-then-generic naming means you can start with a handful of generic clips and add specific ones over time.
