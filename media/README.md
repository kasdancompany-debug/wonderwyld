# Videos

**The full list of videos to make (file names, when each plays, and the exact words to say) is in [docs/SHOT-LIST.md](../docs/SHOT-LIST.md).** A spreadsheet version for tracking production is in [docs/shot-list.csv](../docs/shot-list.csv). Both are generated from the story files with `npm run shots`, so they always match the game.

## How files are found

- Put each clip in `media/<folder>/<file>.mp4`, exactly as named on the shot list.
- Donobaris's clips go in `media/donobaris/` and are shared by his Study and every enchanted mirror.
- A screen looks in its **own** folder first (e.g. `media/mirror-keep/`), then in its shared folder. Use that to give one mirror a different idle loop, or a portrait-shaped version of a clip.

## How clips play

- **One clip = one line of dialogue.** When a child taps, the screen plays that moment's clips back to back. Example: on a child's birthday, a mirror plays `birthday.mp4`, then `hint-missing-mushrooms.mp4`.
- **Missing clips are skipped.** The caption, animation and sound still play, so you can add videos gradually, starting with the P1 Pilot clips.
- **Captions always show** under the video, with the child's name and progress (the video itself never says them).

## Format

1080p H.264 MP4 with AAC audio, all at the same loudness (about −16 LUFS). Keep the bottom third of the frame clear for captions. Start and end each clip on the idle pose.

Screens must run Chromium with `--autoplay-policy=no-user-gesture-required` (see docs/HARDWARE.md), or the browser will block videos with sound from starting on their own.
