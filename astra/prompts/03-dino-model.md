Stage 3: model the dinosaur in Blender.

Read `docs/ARCHITECTURE.md` and the character section of `docs/BRIEF.md`, and study `references/dino-turnaround.png` closely in all four views before you start.

Build the complete character with modular scripts in `blender/scripts/`, saving `blender/projects/dino.blend`. Construct it so that Stage 4 can rig and animate it: sensible part separation, pivots at the joints, separate jaw, tail segments, limbs, hands and feet. Call `neon_step()` after each visible part.

Likeness matters more than anything else here. Render front, back, left and right views matching the turnaround's framing, plus a three-quarter view, into `blender/exports/previews/`. Compare them with the reference yourself, list the differences that matter, fix them, and render again until the character is clearly the same one from every angle. Pay particular attention to the skull's profile and proportions, the stepped eye sockets, teeth and smile, back-of-skull plating, the chest emblem, the block colours and placement, and the tail.

Done means: likeness holds in all views, materials follow the brief, geometry suits a real-time hero character, and a first static GLB is exported to `app/public/assets/` and loads without errors.

Budget: the whole project is currently limited to $25 of your API usage, so aim to finish this task for about $5. Prefer small edits to rewriting files, and only view images you need. Likeness still comes first.
