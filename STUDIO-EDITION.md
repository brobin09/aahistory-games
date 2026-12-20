# History Games — studio edition

A unified visual and play-experience system for the seven original games. The
original historical material, game engines, story events, and scoring remain
the foundations of this edition. The newly labeled historical-fantasy adventure
Freedom Quest retains its speculative mechanics.

## Design and gameplay
- Coordinated cinematic illustration set, dark teal and warm amber launch
  treatment, shared paper/source interface, consistent controls and library.
- Search and genre filters; local checkpoint status in the catalog.
- Four original canvas engines use a matching material atlas, animated sprite
  gait, environmental grading and atmospheric detail. The game simulation and
  collision logic are unchanged.
- Sit Down adds adjustable assignment templates and a trained-team preview.
- The Forgery File adds claim selection with keyboard keys 1–3 and saved shifts.
- Against the Grain renders actual evidence links and labels their source cards.
- Optional original synthesized atmosphere, off by default; game audio remains.

Illustrations are AI-generated contemporary interpretations, not historical
evidence or accurate reconstructions. The key-art source was one coordinated
2-column × 4-row historical scene contact sheet, exported as eight optimized
WebP tiles. The environment source was a 4-column × 3-row orthographic
historical material texture sheet exported to `assets/studio-materials.webp`.

## Local progress
Each game saves locally in the browser (no account, server, tracking or
cross-device sync), at these safe points:
- Charles Ball: county briefing, with resources and continuous night timer.
- Freedom Quest: zone entry, with collected artifacts, ancestors, scores and
  equipment.
- Miles to Go: leg briefing, with fuel, family morale, cash and gas cans.
- Parrish Street: season opening before income and event, including institutions,
  ledger, and world state.
- Sit Down: week planning boundary; finish any newspaper, crisis or source
  modal to commit the next weekly planning state.
- The Forgery File: before a case and after a ruling, with deck, player scores,
  and turn preserved. An unfinished timed case restarts at its checkpoint.
- Against the Grain: active evidence case and completed verdicts/commendations.

An unfinished live encounter or action since the last checkpoint may be lost
on exit. The catalog does not claim a game is saved if local storage is blocked.

## Tests
Run `node tests/smoke-games.cjs` (Node.js, no dependencies). This uses a mock
DOM/Canvas to exercise boot, rendering with and without art, pause, and
checkpoint restoration in a fresh runtime. It does not replace a live browser,
touchscreen performance check or full game playthrough.
