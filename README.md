<p align="center">
  <img src="docs/media/banner.jpg" alt="A small dinosaur robot on a rooftop above a neon city at night" width="100%">
</p>

<h1 align="center">RATTLEJAW</h1>

<p align="center">
  <i>A skull-faced little dinosaur, a blacked-out neon city, and one long glide home. A 3D game that runs in the browser.</i>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/built_by-GPT--6.3_Astra-ff4866?style=flat-square" alt="Built by GPT-6.3 Astra">
  <img src="https://img.shields.io/badge/through-GMI_Cloud-1b1430?style=flat-square" alt="Through GMI Cloud">
  <img src="https://img.shields.io/badge/Three.js-0.188-2b2b2b?style=flat-square" alt="Three.js 0.188">
  <img src="https://img.shields.io/badge/Blender-5.2.3_%2B_Python-e87d0d?style=flat-square" alt="Blender 5.2.3 and Python">
  <img src="https://img.shields.io/badge/TypeScript-Vite-3178c6?style=flat-square" alt="TypeScript and Vite">
  <img src="https://img.shields.io/badge/build-4_h_6_min_%C2%B7_%2443.35-12a594?style=flat-square" alt="Built in 4 hours 6 minutes for $43.35">
</p>

<p align="center">
  <a href="https://sn3hhaa.github.io/rattlejaw/"><b>🎮 Play it in your browser</b></a> &nbsp;·&nbsp;
  <a href="https://sn3hhaa.github.io/rattlejaw/film/rattlejaw_gameplay_1080p60.mp4"><b>▶ Watch the gameplay</b></a> &nbsp;·&nbsp;
  <a href="https://sn3hhaa.github.io/rattlejaw/film/rattlejaw_cinematic_1080p60.mp4"><b>▶ Watch the game film</b></a> &nbsp;·&nbsp;
  <a href="#how-it-was-made">How it was made</a> &nbsp;·&nbsp;
  <a href="docs/ASSET_CREDITS.md">Credits</a>
</p>

<br>

**Contents:** [What it is](#what-it-is) · [How to play](#how-to-play) · [The models](#the-models) · [The videos](#the-videos) · [How it was made](#how-it-was-made) · [What it cost](#what-it-cost) · [Run it yourself](#run-it-yourself) · [Credits](#credits)

## What it is

RATTLEJAW is a short 3D arcade game. The city has lost its power. Run through it, jump live electric grids, wait out the
steam vents, switch the lights back on, ride the sky lift to the moon tower and glide home over the rooftops.

**The game was written by GPT-6.3 Astra, called through GMI Cloud:** the dinosaur, the city, the animation, the rules, the
menus and the sound. No stock models, textures or music were used. The models are built by Python scripts in Blender.

| | |
|:---:|:---:|
| <img src="docs/media/game/title.jpg" width="430"><br><sub>Title screen</sub> | <img src="docs/media/game/market.jpg" width="430"><br><sub>The night market, power restored</sub> |
| <img src="docs/media/game/moon-rooftop.jpg" width="430"><br><sub>The moon tower</sub> | <img src="docs/media/game/glide.jpg" width="430"><br><sub>Sky glide</sub> |
| <img src="docs/media/game/over.jpg" width="430"><br><sub>Steam vent? Ouch.</sub> | <img src="docs/media/game/win.jpg" width="430"><br><sub>City lit</sub> |

## How to play

**Goal:** collect 6 cubes, sprint through the market pad, jump on the south pad, power up the relay, then take the lift to
the moon tower. Your time is your score, and every extra cube takes 2 seconds off.

| Key | What it does |
|---|---|
| `W A S D` | Move |
| `Shift` | Run |
| `Space` | Jump, and again for a double jump. Hold it in the air to glide |
| `C` | Slide |
| Mouse drag or arrow keys | Look around |
| `A` `D` and `W` `S` while gliding | Bank, dive and flare |
| `E` | Use |
| `M` | Map |
| `Esc` | Pause |

You have three health. Electric grids, hot steam and long falls hurt. It needs a keyboard, and a computer with a graphics
card is best.

## Code → Blender → game

<p align="center">
  <img src="docs/media/code-blender-game.jpg" alt="Code, Blender and the game side by side, for the character and the city" width="100%">
</p>

The code and Blender panels are frames from the real screen recordings.

## The models

The first two columns are the real models open in Blender. The last column is the game.

| Mesh | Colour | In the game |
|:---:|:---:|:---:|
| <img src="docs/media/models/character-mesh.jpg" width="280"><br><sub>The character: 330 parts, 50,596 triangles</sub> | <img src="docs/media/models/character-colour.jpg" width="280"><br><sub>17 animations</sub> | <img src="docs/media/game/character.jpg" width="280"><br><sub>On the street</sub> |
| <img src="docs/media/models/city-mesh.jpg" width="280"><br><sub>The city: 4,398 placed pieces</sub> | <img src="docs/media/models/city-colour.jpg" width="280"><br><sub>60 meshes share one set of textures</sub> | <img src="docs/media/game/city.jpg" width="280"><br><sub>From above</sub> |
| <img src="docs/media/models/street-mesh.jpg" width="280"><br><sub>A market street</sub> | <img src="docs/media/models/street-colour.jpg" width="280"><br><sub>Signs and lanterns</sub> | <img src="docs/media/game/market.jpg" width="280"><br><sub>Power restored</sub> |
| <img src="docs/media/models/flying-mesh.jpg" width="280"><br><sub>Folding wings</sub> | <img src="docs/media/models/flying-colour.jpg" width="280"><br><sub>Gliding pose</sub> | <img src="docs/media/game/flying.jpg" width="280"><br><sub>Sky glide</sub> |
| <img src="docs/media/models/moon-rooftop-mesh.jpg" width="280"><br><sub>The moon rooftop</sub> | <img src="docs/media/models/moon-rooftop-colour.jpg" width="280"><br><sub>Same view in colour</sub> | <img src="docs/media/game/moon-rooftop.jpg" width="280"><br><sub>The moon itself is drawn by code</sub> |

<details>
<summary><b>More pictures</b></summary>
<br>

| | | |
|:---:|:---:|:---:|
| <img src="docs/media/models/head-wireframe.jpg" width="280"><br><sub>Head, wireframe</sub> | <img src="docs/media/models/character-wireframe.jpg" width="280"><br><sub>Full wireframe</sub> | <img src="docs/media/models/face-mesh.jpg" width="280"><br><sub>Face</sub> |
| <img src="docs/media/models/character-side-mesh.jpg" width="280"><br><sub>Side</sub> | <img src="docs/media/models/character-back-colour.jpg" width="280"><br><sub>Back</sub> | <img src="docs/media/models/flying-back-colour.jpg" width="280"><br><sub>Wings from behind</sub> |
| <img src="docs/media/models/rooftops-mesh.jpg" width="280"><br><sub>Rooftops</sub> | <img src="docs/media/models/city-from-above-mesh.jpg" width="280"><br><sub>The whole map</sub> | <img src="docs/media/models/buildings.jpg" width="280"><br><sub>Five of the buildings</sub> |
| <img src="docs/media/models/street-pieces.jpg" width="280"><br><sub>Street pieces</sub> | | |

</details>

In the game, code places the city pieces. For these pictures the same pieces were put in the same places inside Blender.

## The videos

| Video | Length | What it shows |
|---|---:|---|
| [Gameplay](https://sn3hhaa.github.io/rattlejaw/film/rattlejaw_gameplay_1080p60.mp4) | 2:47 | One full run with no cuts, through every area, with the normal camera and only the game's own sounds. |
| [Game film](https://sn3hhaa.github.io/rattlejaw/film/rattlejaw_cinematic_1080p60.mp4) | 1:31 | The finished game, 1080p60. |

**About the footage.** The gameplay run was played by a script that presses the keys and turns the camera. Everything in the film is the real game. Its scenes were set up one by one and rendered frame by
frame, some with film cameras the player does not have, and its score was made for the film.

## How it was made

```mermaid
flowchart LR
  P["Direction<br/>@sn3hhaa"]
  A["GPT-6.3 Astra<br/>GMI Cloud"]
  PY["Python<br/>model scripts"]
  BL["Blender<br/>models · rig · 17 clips"]
  GL["GLB models"]
  TS["Three.js game<br/>TypeScript · Rapier"]
  PT["Playtest<br/>real Chrome"]
  G["🎮 RATTLEJAW"]
  P --> A
  A --> PY --> BL --> GL --> TS --> G
  A --> TS
  TS --> PT --> A
  classDef make fill:#efe7ff,stroke:#7c5cff,color:#1b1430
  classDef out fill:#ffe3e8,stroke:#ff4866,color:#1b1430
  class A,PY,BL,GL,TS,PT make
  class G out
```

Astra worked through a small set of tools: read and write project files, run a script in Blender, run the tests, and play
the game in Chrome and look at the screenshots. It had no general shell. Its logs are in
[`astra/sessions`](astra/sessions) and the tasks it was given in [`astra/prompts`](astra/prompts). Early logs
use the working title, NEON DINO. Its first plans are in [`docs/design-notes`](docs/design-notes).

| Part | How it works |
|---|---|
| Dinosaur | [`skull.py`](blender/scripts/skull.py), [`body.py`](blender/scripts/body.py) and [`limbs.py`](blender/scripts/limbs.py) build it piece by piece. [`rig.py`](blender/scripts/rig.py) adds the skeleton and animations. |
| Wings | [`glide.py`](blender/scripts/glide.py) makes the folding wings. [`Glide.ts`](app/src/player/Glide.ts) flies them. |
| City kit | [`blender/scripts/city`](blender/scripts/city) builds the facades, street pieces and landmarks. |
| City layout | [`crossroads.ts`](app/src/content/crossroads.ts) and [`blocks.ts`](app/src/content/blocks.ts) place every building, stair, bridge and sign. |
| Movement | [`Motor.ts`](app/src/player/Motor.ts) handles running, jumping and sliding. [`Feet.ts`](app/src/player/Feet.ts) keeps the feet planted. |
| Rules | [`run.ts`](app/src/city/run.ts) holds the goals, dangers, health and score. |
| Night | [`night.ts`](app/src/render/night.ts) draws the sky, moon and skyline. [`signs.ts`](app/src/render/signs.ts) draws the neon. |
| Sound | [`audio.ts`](app/src/core/audio.ts) makes every sound from maths. There are no recordings. |

## What it cost

| | |
|---|---:|
| Time, first call to last | **4 h 6 min** |
| Model calls | **785** |
| Tokens | **34.8 M** |
| — input | 34.7 M, of which 92% were cached re-reads |
| — output | 0.18 M |
| Cost at GMI Cloud list prices | **$43.35** |

Token counts are what the API reported. The cost is worked out from them at list prices, not taken from an invoice. One call came
back without usage data, so its cost is an estimate.

## Run it yourself

You need Node 22 or newer.

```bash
npm install
npm run dev        # http://127.0.0.1:5273
npm run build      # makes the version for the web, in dist/
npm test
```

The game needs no key and no server. The Blender files are in [`blender/projects`](blender/projects), for Blender 5.2 or
newer. The newest city models are in [`relay.glb`](app/public/assets/city/relay.glb).

## Repository layout

```
app/                 the game: source code and the models it loads
blender/             the scripts that build every model, and the Blender files
astra/               tasks given to GPT-6.3 Astra, its logs and the usage log
film/                the gameplay video and the game film
tools/               orchestration, screen recording, film and picture scripts
docs/                pictures, credits and Astra's design notes
```

The raw screen recordings and the reference pictures are not included.

## Credits

- Creative direction: [@sn3hhaa](https://github.com/sn3hhaa) (X [@sn3hhaa](https://x.com/sn3hhaa)).
- Game, models, animation and game sound: GPT-6.3 Astra (`openai/gpt-6.3-astra`) through GMI Cloud.
- Third-party software: [docs/ASSET_CREDITS.md](docs/ASSET_CREDITS.md).
- No open-source licence has been chosen; all rights in the original work are reserved by the author.
