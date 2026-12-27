Turn the city into a real game. The owner played it and asked: "can we add a little map to direct where the things are, also not just 38 blocks, also the dino has to die, game over. Is it a game or more like an interactive page?" Today it is closer to the second. Fix that.

Read `docs/DECISIONS.md`, then play the current build with real input. You design the rules; there is no story and no Dino Run. Required, in this order:

1. **A goal and a loop.** The player always knows what to do, can win, can lose, and wants another go. Build it on what exists: the power-up, the city areas and cubes. Gliding from the tower comes in the next task; leave a place for it in the goal. Cubes alone are not enough: add a few different things to find or do, with a clear purpose.
2. **Danger and game over.** The dinosaur has visible health or energy (the yellow chest display is a natural place to echo it), can be hurt by hazards that fit the city, and can die. Hazards are clearly announced, fair and avoidable, and use the existing damage reaction. Then a GAME OVER screen with the result and an instant retry. Falling from a height must have a sensible outcome. Death must never leave broken saved progress.
3. **A small map** in a corner: streets and levels in simple form, the player's position and heading, and markers for the current goal, undiscovered points of interest, dangers and the glide tower. Readable at a glance, with a larger view on a key.
4. **Start, pause and win screens**, with the title in one constant, plus restart and best result.
5. **Sound and feedback:** original audio made in code for movement, pickups, damage, power-up, game over and a quiet city bed, with a volume control.

Balance it by actually playing: a first run should be losable but not frustrating. Keep the approved dinosaur, its walk, the reference look and the performance budget. Nothing may overlap or pass through anything else.

Test in Chrome with real input: win once, die from each hazard once, retry, reload, fresh save. Add focused tests for health, game over and reset. Run typecheck, tests and build.

The cap is $45.14 in total and little is left: aim for about $4, do the items in order, keep the code small, and view images only when they decide something. The glide still has to fit afterwards. End with a short, truthful summary, including what did not fit.
