Parallel task: model the Neon Crossroads city kit in Blender, while another session of yours finishes the dinosaur.

Read `docs/ARCHITECTURE.md`, `docs/WORLD.md` (Neon Crossroads and the art rules) and P3 in `docs/PLAN.md`. View `references/env-01.jpg` to `env-08.jpg` as needed for mood; keep the designs original.

Make the reusable, varied pieces P3 and P4 need: building modules that combine into visibly different facades, shop fronts, the workshop exterior and its door, a food stall, the Dino Run kiosk, neon signs and a billboard, lamps, cables, AC units and pipes, awnings, lanterns, vending machine, crates, bins, barriers, ground and kerb pieces, rooftop silhouettes, and energy cube, token and core pickups. Detailed, layered and colourful, with emissive neon. Design the kit for instancing, shared materials and the budgets in the architecture document.

To check it, assemble a sample stretch of street in Blender and render it at the player's eye level and from above. Judge the renders against the references for density, depth and colour, and improve what falls short.

Because two sessions share this project:
- Put scripts in `blender/scripts/city/`, projects in `blender/projects/city/`, renders in `blender/exports/previews/city/` and GLBs in `app/public/assets/city/`. Do not change anything else, except one new file, `docs/CITY_KIT.md`, listing each piece, its size, pivot and use.
- Do not use the browser playtest tool. Blender jobs wait their turn, so run them deliberately.

The whole project is limited to $25; aim for about $2.50 here. Assembling the district in the game comes later. End with a short summary of what is done and what is missing.
