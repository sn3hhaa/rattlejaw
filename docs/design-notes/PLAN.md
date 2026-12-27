# Production queue | NEON DINO — RUN THE LOST CITY

Design only; app entry points are stubs. Read BRIEF, ARCHITECTURE and WORLD first. Reopen the relevant references, especially the turnaround for every hero pass.

## First playable — $25 API cap

Rough targets: **$22 for P1–P6 + $3 reserve** for overruns and fixes. Track actual spend after each task. Stop at the cap or after P6, whichever comes first. Apply the gates below only to the slice in scope.

- [x] P1 **$5 — Dinosaur.** Model and rig the turnaround hero in Blender: ceramic skull, dark sockets, toothy grin, colourful blocks, glowing chest and segmented tail. Export GLB; inspect all four views.
- [x] P2 **$4 — Playable movement.** Boot Three.js/Rapier with a follow camera. Blend idle, walk, run, jump, fall, land and slide with tail motion. Check foot contact and responsive controls in Chrome.
- [ ] P3 **$4 — Neon Crossroads.** Build one walkable loop from the workshop past glowing shops and a food stall to the Dino Run kiosk. Layer signs, cables and rooftop silhouettes; keep the path and hero readable.
- [ ] P4 **$5 — Dino Run.** Reuse the street kit for an endless three-lane chase. Switch lanes, jump barriers, slide under gates and collect cubes. Show distance and score; support pause, crash, retry and return to the kiosk.
- [ ] P5 **$1 — Story opening.** Wake in the dark workshop. A chest flicker and short message reveal the blackout and scattered cores. Teach movement on the way to the kiosk.
- [ ] P6 **$3 — Polish and verify.** Add title, prompts, sound cues and results. Tune camera and hazard timing. Play from wake-up through a crash, retry and return; inspect captures and run typecheck, tests and build.

## Later expansions — only after a budget increase

Keep IDs 01–45 and their full acceptance checks. Extend the playable work rather than rebuilding it; partial coverage does not close a task.

**Completion rules.** Check a box only after its acceptance check **and** the applicable gates below. Record task number, changed files, commands, seed/route, evidence paths, measurements and remaining issues at the end of this file. Update design contracts when deliberately changing them. Next session starts at first unchecked item.

- Logic/data: add focused Vitest cases under `app/src`; run `typecheck`, `test` and `build`. A zero-test pass is not evidence.
- Visual/interaction: use Chrome `playtest`, actual controls, reload, inspect console and **view** captured images. Test entry, exit and repeat, not just a debug warp. No new errors or missing files.
- Art: save generator, editable project and runtime export; view Blender renders and in-engine GLB at intended scale and distance. Check UVs, normals, origins, mats, clips, bounds and budget. No shipping greyboxes.
- Every district finish includes both power states, unique landmark and dressing, complete traversable paths, interaction and sound hooks, **10 cubes / 5 tokens / 3 fragments**, safe save/return, on-foot approach and reverse traversal, before/after captures at street and roof level. Later audio pass replaces test tones.

## 1 — Make the design measurable

- [ ] 01 Boot and lifecycle. Local WebGL2 canvas, Rapier init, loaders, error/retry screen, mode scopes and dev readout. **Done:** cold load, resize, forced missing asset and three teardown/restarts leave one loop and no leaked handlers.
- [ ] 02 Clock, actions and replay. **Done:** same recorded inputs at 30/60/144 render Hz produce identical tick actions; one jump per edge, no movement after blur/pause.
- [ ] 03 Content contracts. Encode WORLD survey, anchors, prerequisites and paths; validators and debug map. **Done:** duplicate IDs and dangling links fail tests; both branch orders reach seven cores, no early SK route.
- [ ] 04 Blender → Three calibration and cache. **Done:** asymmetric metre prop, hinged child, emissive swatch and two instances load facing correct way; releasing one preserves other, releasing both frees resources.
- [ ] 05 Collision test room. **Done:** stand on ramp, ride lift, block on wall/ceiling, walk steps, detect trigger once, recover from pit; overlay agrees with floors.
- [ ] 06 Exploration motor. **Done:** verify walk/run/sprint, turn, crouch/slide, climb, buffered/coyote and double jumps against measured WORLD gaps, headroom and apex; cannot air-reset a third time.
- [ ] 07 Orbit camera. **Done:** rotate through narrow alley, under arch, on stairs and beside moving lift without wall clips or losing landing; mouse and key control, recenter and sensitivity work.
- [ ] 08 Whole-city greybox. Build seven volumes, switchbacks, shutters, ladders, shortcut toggles and challenge paths. **Done:** walk every link using placeholder switches, climb to 76 m, trace both loops back, measure `dash` and `belt` times; resolve impossible jumps and bypasses now.
- [ ] 09 Streaming skeleton. **Done:** sprint across seams and ride high lifts with artificial slow loads; no unloaded floors, visible holes, duplicate sensors or stale results after warp/return.

## 2 — Hero first, then one finished block

- [ ] 10 Skull likeness. Sculpt smooth ceramic shell, rear plates, recessed stepped dark sockets, paired nostrils, hinged smile and interlocking little teeth. **Done:** match front/back/both profiles to turnaround crops, inspect three-quarter and underside; no painted-on voids or scary proportions.
- [ ] 11 Mechanical silhouette. Build torso, neck, dark pivots, tiny articulated arms and fingers, short legs, large split feet, tapering segmented tail. **Done:** centred 1.50 m rest pose matches all four outlines and rear spine spacing; clean articulation clearances.
- [ ] 12 Hero surfaces. Place individual glossy cyan/blue/pink/purple/yellow blocks, fasteners, UV textures and amber chest with pixel glyph. **Done:** compare four matched orthographic renders and in-city close-up to reference, verify ceramic highlights, dark sockets, readable glow, triangle/draw caps.
- [ ] 13 Rig/export. **Done:** named controller/deform hierarchy, rigid bindings, accessory sockets and jaw/tail extremes survive GLB inspection; no scale drift, tearing or root travel.
- [ ] 14 Locomotion clips `idle`, `walk`, `run`, `sprint`, `turn`, `tail`, `look_around`. **Done:** view loop boundaries and heel contacts, measure stride, show follow-through in tail, jaw and skull.
- [ ] 15 Action clips `jump`, `double_jump`, `fall`, `land`, `slide`, `crouch`, `celebrate`, `collect`, `damage`, `interact`. **Done:** inspect every exported clip, silhouettes and return pose; no limb, tail or floor penetration in key poses.
- [ ] 16 Presenter/blending. **Done:** play obstacle room at all speeds with final rig; foot contact tracks travel, jumps/landings sync, slide fits clearance, pickup never cancels movement, reactions recover cleanly.
- [ ] 17 City construction kit. Modular walls/corners, roofs, window bands, stairs, bridges, supports and service fittings with LODs. **Done:** assemble three distinct blocks with flush joins; instance count rises without per-piece draw growth.
- [ ] 18 Street and commerce kit. Make shutters, kiosks, stalls, furniture, food, vending machines, bins, signs, lamps, planters, markings, cables and traffic props. **Done:** stage a stocked 6 m shop and narrow street; signs legible, repeated props varied, aisle and camera clear.
- [ ] 19 Night renderer. **Done:** compare NC street, roof and interior to env-01/02/03/07 for layering, depth, exposure and silhouettes; toggle bloom, LOD, fog and shadow quality without hiding hero or path. Capture first performance baseline.
- [ ] 20 Progress and storage. **Done:** unit-test reducers, duplicate rewards, purchase bounds, version migration, backup, denied storage and New Game scope; reload retains beacon/facts, never an unsafe pose.
- [ ] 21 Interaction and pickup kit. Build actual switches, doors, machine parts, cores, cubes, tokens, fragments, shield and magnet. **Done:** nearest visible prompt wins; cannot activate through walls or twice; district hint unlocks at third fragment and survives reload.
- [ ] 22 Dialogue, objectives, shots and challenge engine. **Done:** fixture covers conditional lines, ordered rings, retroactive discovery, timer pause/cancel/retry and skipped shot; re-entry pays once, interleaved story facts work.
- [ ] 23 Bit and Wick. **Done:** original animated NPC GLBs, differentiated voices/gestures, tutorial conversation and companion follow/perch/hint in NC; neither traps the player.
- [ ] 24 Playable NC slice. Finish workshop, waking shot, loop, shops, tree, tram, tower base, C1 and `swerve`/`thirty` starts. **Done:** new player can exit unaided, win/fail course, light both shutters, reload and return. Inspect composition and performance before scaling up.

## 3 — Run a second game on the same rig

- [ ] 25 Lane sim and chase view. **Done:** one-edge lane switches, queued reversal, jump, slide, pause, speed tiers and constant precision after 100 km simulated; see all lanes and avatar at top speed.
- [ ] 26 Runner/industrial hazard kit. Author road barriers, boxes, platforms, traffic, construction, falling loads, lasers, vents, mechanical gates, gap modules and warnings. **Done:** view each in motion and test safe/unsafe sweeps at min/max speed, including moving support and lane transitions.
- [ ] 27 Pattern library and endless recycling. **Done:** ≥24 authored patterns across three tiers, every permitted join has a replayable safe path with cue margin at allowed speeds; 100 seeded 5 km simulations, repeatable outcomes, bounded pools, no visible corridor reset.
- [ ] 28 Score, pickups and `clean`. **Done:** verify combo decay/cap, shield vs pit, fragments, magnet, token bank, best and 449/450 m boundary. Restart and title/terminal return cannot double-settle or change story pickups.
- [ ] 29 Run presentation. **Done:** finished city-lined track, animated warnings, HUD, sounds, result, same-seed retry and new seed; play from title and NC kiosk through failure, pause, retry and return, including a real 450 m clean run.

## 4 — Complete both loops and the ascent

- [ ] 30 BA. Pipe/AC/fire escape kit, hidden bench, steam valve, C2, `coil`, tram lever. **Done:** follow fan clue both before and after accepting, revisit secret, walk shortcut home and tunnel north.
- [ ] 31 OT. Sable rig, stores, tile kit, court, underground scene, bell cable, C3, `nest`. **Done:** reach garden and return, hear clue with/without C5; half-powered west door explains remaining task.
- [ ] 32 NM. Till and Pip rigs, inhabited shop details, order printer, carousel repair, C4, `dash`, winch. **Done:** shop and NPCs respond pre/post repair, race beatable with margin, high crossing to BA and freight ramp usable.
- [ ] 33 Trading and equipment. Model three accessories and three trail variants. **Done:** preview/cancel, insufficient funds, buy once, equip/remove, reload, check fit through all hero moves and both currencies remain separate.
- [ ] 34 IZ. Foundry machinery, vents, conveyors, pressure puzzle, bypass, recorder, C5, `belt`. **Done:** compare both approaches, retry timed route with identical phases, test C3/C5 in both orders and both VC doors.
- [ ] 35 VC. Twin drums, planted void, suspended route, lifts, bypass, C6 and `spire`. **Done:** complete ascent without lift, miss a ring and retry, unlock return paths; look down at intact street layers from 40 m.
- [ ] 36 SK. Distant skyline, aerial traffic, giant sign crossing, moving cradle, high checkpoints, C7. **Done:** climb from VC without cheats, recover at each safe pad, identify NC below, socket refuses incomplete inventory.
- [ ] 37 Restoration and postgame. **Done:** compare watched/skipped tower sequence, feeder waves, signs, shops, residents, transport, rooftop pose, credits and express descent; reload restored state, finish leftover tasks, no duplicate finale awards.

## 5 — Ship finish

- [ ] 38 Interface pass. Original title staging, all six main choices, pause/results, controls/settings, loading and error states. **Done:** keyboard and mouse navigate every transition, locked choices explain why, focus/escape reliable at 1280×720, 1920×1080 and ultrawide.
- [ ] 39 HUD and journal. **Done:** chest status, compass/district, tracked gates, prompts, totals, combo, distance, score, records and all eight challenges reflect live and loaded saves; no overlap in long dialogue, no HUD in finale shots.
- [ ] 40 Sound design. **Done:** original layered district beds, shop loops, hum, buzz, mechanisms, surface footsteps, jump/slide, pickups, NPCs and UI placed and mixed; inspect transitions, mute, blur, caption coverage and voice cleanup.
- [ ] 41 Music. **Done:** distinct original exploration, escalating run and restoration cues loop/transition cleanly, duck for lines, resume on gesture and respect saved levels. Listen through a full ending.
- [ ] 42 Cohesion pass. **Done:** ground/roof image pairs in seven districts, both power states, all four hero angles, reviewed against references. Fix repetition, camera catches, drifting props, unclear hazards and illegible signs. Validate reduced motion and non-colour cues.
- [ ] 43 Completion audit. **Done:** two fresh playthroughs opposite branch orders, one interleaved checkpoint reload; test 7 cores, 70 cubes, 35 tokens, 21 fragments, all shortcuts, trades, eight stamps and postgame. Test default controls without warps, record blockers and rerun fixes.
- [ ] 44 Budget pass. **Done:** run ARCHITECTURE stress suite, tune batches, shaders, LOD, streaming and memory; repeat with cold cache and 10 mode cycles. Log CPU/GPU, frame percentiles, bytes, device and quality. Flag target hardware verification pending if unavailable.
- [ ] 45 Release check. **Done:** clean typecheck, nonempty tests, production build, offline local-asset smoke, no external requests, missing assets, unhandled errors or debug controls. Recheck save recovery and long-run stability. Record build, controls, credits, evidence and any unverified hardware or known limits; do not mark unverified checks passed.

## Execution log

P1–P2 (first playable only). Existing turnaround views in blender/exports/previews/{front,back,left,right}.png. Run blender/scripts/rig.py on blender/projects/dino_panels.blend (unrigged backup, NOT the rigged output) → dino.blend, publish.py → app/public/assets/hero/dino.glb. 17 clips. Inspected rig.png proof; lowered slide for 1.05 m gate. app/index.html and app/src/{main,core/input,player/{Motor,Dino},camera/Orbit,render/stage}.ts. P3 replaces testTrack; Motor.step advances world. Typecheck, test (3 passed), build pass (bundle size warning). Chrome: Alt+W → Shift+W → Space twice over yellow → C under pink → arrow orbit, strafe/stop. recording/screenshots/{1797968721319-sprint,1797968742154-profile,1797969190113-run-final}.png. Corrected held frame at loop boundary, reduced camera dive under gate and grounded sink (~2 mm sampled vs 3 cm); final sprint/slide/stop lateral pass 143.7 fps at 1282×722, clean console. Short tool run only, not target hardware. No per-frame foot lock, extreme camera clearances and secondary clips not exhaustively verified. No actual cost meter available.
