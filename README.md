# Twin Market Morning — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/mocherfantri/twin-market-morning/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/mocherfantri/twin-market-morning/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A spot-the-difference game built for the
[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
bounty on [make.fun](https://make.fun). Five hand-drawn Nusantara pictures,
each shown twice: a dawn market, a harbour at dusk, rice terraces at noon,
a little station, and a night festival. Every pair hides **seven
differences** — a cat that wandered off, a gull that flew away, a clock
telling another time, a lantern gone plum.

## How to play

- **Click** a difference on either picture. A gold ring mirrors your cursor
  on the twin picture, so your eyes never lose their place. Found
  differences are ringed and ticked on both panels, and the big counter at
  the top always says how many remain.
- Finds in quick succession build a **combo**; wrong clicks cost points and
  break it. **H** (or the Hint button) spends one of three hints to make a
  hiding difference glow on both pictures.
- Beat the par time for a time bonus and up to three stars per picture.
  Solve all five for the campaign score.
- Keyboard play: **arrow keys** steer a crosshair (mirrored on the twin),
  **Tab** switches panel, **Enter/Space** marks, **P** pauses, **R**
  restarts, **M** mutes. Number keys pick a picture from the title screen.

Both panels are drawn from the same code with the same clock, so ambient
motion — birds, steam, sparkle, duck bobbing — is identical in the twins
and can never fake a difference. Art is pure canvas vector drawing and
sound is procedural WebAudio (a pentatonic pluck that climbs with every
find). No image files, no audio files, no network.

## Running it

The game is static files under `game/`:

```sh
node serve.ts        # then open http://localhost:8080
```

Handing the entry in (Node 22):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output and writes
`dossier.json` with `buildDossier` from `vendor/makefun-game.ts`
(the make.fun kit copy, unchanged).

## Source layout

| File | Job |
|---|---|
| `game/src/config.js` | the five levels and where each difference lives |
| `game/src/scenes.js` | the five pictures, drawn twice from one code path |
| `game/src/audio.js` | procedural WebAudio: plucks, thuds, hint chime |
| `game/src/main.js` | game state, input, HUD, markers, screenshot staging |

MIT licensed — see `LICENSE`.
