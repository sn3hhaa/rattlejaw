Build the Neon Crossroads in the game (P3 in `docs/PLAN.md`).

Read `docs/CITY_KIT.md`, the Neon Crossroads and art rules in `docs/WORLD.md`, `docs/ARCHITECTURE.md` and the current `app/src`. Assemble the district from the city kit with real collision, so the dinosaur can explore one connected loop from the workshop, past the shops and food stall, to the Dino Run kiosk.

The owner's instruction: combine all of their references into one city, and build it with what already exists. So this is one place where every reference is recognisable at once, not separate themed corners, and the current kit, materials and dinosaur are your starting point.

`references/city-board.jpg` shows all eight together; view that first and open a single image only when you need its detail. What each contributes:
- `env-02`, `env-03`, `env-07`: the city itself. Many different buildings stacked close together at different heights, colours and window shapes; rounded corners, balconies, rooftop structures, pennants, a small plaza with a planted tree, stairs and a raised walkway; lit towers behind.
- `env-01`, `env-06`: layers above and below the player. Bridges, railings, glowing edges, views down to another level.
- `env-04`: strings of lanterns, hanging banners, large signs overhead, wide steps.
- `env-05`, `env-08`: how realistic materials and light should be. Wet ground, stacked vertical neon signs, warm shopfronts, crowded small detail.

Your sample street already has the material quality, but it is one straight corridor with repeated shops and mostly English signs. The district needs the variety, vertical layers and crowding of the references, and some original Japanese-inspired signage with correct, simple text. Get that variety mainly by recombining, recolouring, scaling and stacking existing kit pieces. Model a new piece only where a reference clearly needs something the kit does not have. Keep it an original place: no copied layouts, logos or characters.

**Colour and glow must match the references. The owner has asked for particular care here, so treat it as an acceptance check, judged on in-game screenshots and not Blender renders:**
- Base: deep navy and violet night, with shadows that stay coloured, never grey or flat black.
- Windows (`env-02`, `env-03`, `env-07`): whole bands of saturated cyan, electric blue, lime, magenta-pink and warm yellow-orange, varied from building to building. They are the main light of the skyline. Your current street has too few lit windows and is mostly teal and brown.
- Building bodies: distinct colours side by side, such as orange, blue, purple, green and brick red.
- Street level: green light spilling from the walkway and plaza (`env-01`, `env-02`), warm red-orange shops and lanterns (`env-05`), acid-green and turquoise signs (`env-08`).
- Glow: bright saturated cores with a soft coloured halo that tints nearby walls and the wet ground. Signs stay readable and keep their hue; nothing burns out to white, and there is no haze over the whole image.

Put your screenshots next to `city-board.jpg` and compare hue, saturation, the share of lit areas, and contrast. Adjust until they clearly belong together.

Match the rest of the night lighting in Three.js too: fog, controlled bloom, coloured light pools, reflections on wet ground. The dinosaur and the walkable path must stay easy to read. Keep to the performance budget and measure it.

**Interactive city.** The owner also wants the city to be interactive, not only scenery. You choose and design the details, using your own ideas in `docs/WORLD.md`. At minimum:
- One big moment: the player restores power to the district and sees it light up in a wave (windows, signs, shutters, lanterns). It must look good both before and after; the after state is the one that must match the reference colours.
- Several small things that respond to the dinosaur by touch or by one interact key with a clear prompt, such as shops, the vending machine, the food stall, lanterns or signs.
- Glowing cubes to collect along the loop, with a visible count.
- Bit, the repair bot, only if a simple version fits the budget; otherwise say so and leave it for later.
Keep the interaction code small and reusable, because Dino Run and the story opening come next. The look of the city comes first if you must choose.

Playtest the full loop and every interaction with real input. Take screenshots from the player's camera at several points, compare them with the references, and fix the largest differences first. Run typecheck, test and build.

The project cap is $35.14 in total, with Dino Run, the story opening and polish still to come: aim for about $5 here, and put the extra into matching the references. End with a short summary, the measured frame rate and what still falls short of the references.
