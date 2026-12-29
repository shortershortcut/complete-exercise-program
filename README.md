# Complete Exercise Program

A small static web app for the complete exercise program from **Coach Salim's**
[WORKFIT WORKOUT playlist](https://youtube.com/playlist?list=PLABuKDM1JL740fYx0PrWCUmmIb1fL7IcE)
on YouTube.

It contains all 12 sessions from the playlist — Warm-Up, Day 1–10, and
Cooldown — with 110 movements in total. Every movement has an English and Bahasa Indonesia
name, English instructions, and a short looping animation captured from
Coach Salim's video. Each session card links back to its original source
video.

## Features

- Timer flow with a get-ready countdown, work/rest phases, next-movement
  preview during rest, pause/resume, skip/back, restart, and end.
- Selectable sets (main days 1–5, default 3), with rest between sets.
  Warm-Up is 10 × 30s with 10s rests; main days are 30s work / 10s rest.
  Cooldown is 20 stretches with 10s rest between movements (none after the
  last): normal stretches 20s, and 12 change-side stretches split per side
  with a 5s "Change side · Ganti sisi" delay between sides (10s per side;
  kneeling hip flexor and quadriceps stretch 20s per side). Cooldown total
  is 11m10s plus the get-ready countdown.
- **Full session** mode on any Day: Warm-Up → Day → Cooldown in one
  continuous timer.
- Halfway "Change sides / direction · Ganti sisi / arah" cue and beep only
  for movements that need it (in the warm-up: neck mobility, wrist circles,
  and hip circles, with no delay). Cooldown change-side stretches instead
  get the 5s change-side delay phase described above.
- WebAudio beeps for countdown, phase changes, halfway cues, and finish,
  with a mute toggle.
- Progress (`completions`, `preferredSets`, `soundOn`) is stored **only in
  your browser's localStorage**. There is no server, no account, and no
  tracking; clearing site data resets your progress.

## Files (8 total)

| File | What it is |
| --- | --- |
| `index.html` | Page structure |
| `styles.css` | Styling (mobile-friendly) |
| `app.js` | Timer engine, sounds, localStorage progress |
| `data.js` | Program data: 12 sessions, 110 movements, bilingual text |
| `clips-a.js`, `clips-b.js`, `clips-c.js` | Animation bundles: the 110 looping MP4 captures embedded as base64 data URIs |
| `README.md` | This file |

The animations are bundled into three JavaScript files as base64 data URIs
so the whole site stays at 8 text files and works from any static host —
including GitHub Pages subpaths and opening `index.html` directly from disk
(`file://`). All asset paths are relative.

## Enable GitHub Pages

1. Open this repository on GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch **`main`** and folder **`/ (root)`**, then **Save**.
5. After a minute or so, the site is live at
   `https://shortershortcut.github.io/complete-exercise-program/`.

## Attribution

All exercises, instruction, and video material are by **Coach Salim**.
Please watch and support the original videos in the
[WORKFIT WORKOUT playlist](https://youtube.com/playlist?list=PLABuKDM1JL740fYx0PrWCUmmIb1fL7IcE).
This is a personal workout timer built around that playlist, not medical
advice — listen to your body and stop if something hurts.
