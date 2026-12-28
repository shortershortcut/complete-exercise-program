# Complete Exercise Program

A small static web app for the complete exercise program from **Coach Salim's**
[PRIVATE COACHING WORKOUT playlist](https://www.youtube.com/playlist?list=PLABuKDM1JL76McGMznNFEDwzFEvldWUvK)
on YouTube.

It contains all 17 sessions from the playlist — Warm-Up, Day 1–9, Day 11–15
(there is no Day 10 in the playlist), Bonus HIIT, and Cooldown — with
130 movements in total. Every movement has an English and Bahasa Indonesia
name, English instructions, and a short looping animation captured from
Coach Salim's video. Each session card links back to its original source
video.

## Features

- Timer flow with a get-ready countdown, work/rest phases, next-movement
  preview during rest, pause/resume, skip/back, restart, and end.
- Selectable sets (main days 1–5, default 3; Bonus HIIT up to 4), with rest
  between sets. Warm-Up is 10 × 30s with 10s rests; Cooldown is 20 × 20s
  with no rest; Bonus HIIT is 45s work / 15s rest.
- **Full session** mode on any Day: Warm-Up → Day → Cooldown in one
  continuous timer.
- Halfway "Change sides / direction · Ganti sisi / arah" cue and beep only
  for movements that need it (in the warm-up: neck mobility, wrist circles,
  and hip circles).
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
| `data.js` | Program data: 17 sessions, 130 movements, bilingual text |
| `clips-a.js`, `clips-b.js`, `clips-c.js` | Animation bundles: the 130 looping MP4 captures embedded as base64 data URIs |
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
[PRIVATE COACHING WORKOUT playlist](https://www.youtube.com/playlist?list=PLABuKDM1JL76McGMznNFEDwzFEvldWUvK).
This is a personal workout timer built around that playlist, not medical
advice — listen to your body and stop if something hurts.
