Rig and animate the dinosaur, then make it playable (rest of P1, and P2 in `docs/PLAN.md`).

Read `docs/ARCHITECTURE.md`, the movement parts of `docs/WORLD.md` and your scripts in `blender/scripts/`. Rig `blender/projects/dino.blend`, create the clips needed for the first playable (idle, walk, run, sprint, jump, double jump, fall, land, slide, crouch, turn, look around, collect, damage, celebrate, interact, with natural tail motion and subtle head and jaw follow-through) and export the rigged GLB. Render key poses to check for clipping and stiffness; the character must feel alive, playful and weighty, never like a toy sliding along.

Then build the game foundation in `app/src`: boot and loading, renderer, fixed-step input and Rapier character movement, animation blending, and a follow camera the player can rotate. Use a simple test area; the real district is assembled in the next task.

Playtest with real key input: walk, sprint, jump, double jump, slide, turn, stop. Check foot contact, blending, camera behaviour and the console, and look at screenshots taken mid-movement. Add focused tests for logic, and run typecheck, test and build.

Another session may be working on the city kit: leave `blender/scripts/city/`, `app/public/assets/city/` and `docs/CITY_KIT.md` alone. The project cap stays at $25 and about $13 of it is left for everything still to come: this task, the district, Dino Run, the story opening and polish. Aim for about $4 here: get the clips that matter most in motion right first (idle, run, sprint, jump, slide, tail), keep the rest simple, and view images only when they decide something. End with a short summary of what is done, measured frame rate, and anything unfinished.
