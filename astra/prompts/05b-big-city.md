The owner played the Neon Crossroads and says: the city is very short, there is only a little space and two stairs to move on, nothing else; make it properly like a city, following the references, and expand it.

Read `docs/DECISIONS.md` first, then `references/city-board.jpg`, `app/src/content/`, `app/src/city/` and `docs/CITY_KIT.md`. The walkable area is now only about 48 x 34 m, crossed in about ten seconds. Buildings all around it are backdrop.

**Expand it into a real city quarter**, in the same place, keeping what already looks good:
- Walkable area about 140 x 110 m or more, with a street network: a wide main avenue, several cross streets, narrow alleys, a market lane, a plaza with the tree, courtyards. Walking the outer loop should take over a minute, with many junctions and loops and few dead ends.
- Real height differences, as in `env-01`, `env-02` and `env-06`: raised walkways and bridges that connect across streets, several different staircases, terraces and roofs you can walk on, a lower canal or service level you can look down to and enter.
- Different areas you can recognise at once, for example the lantern market, the green neon alley, the colourful stacked houses, the quiet canal. Long views that end in something worth walking to. Landmarks so the player never feels lost.
- The density of the references everywhere the player can go: no empty wide roads, no bare walls, no row of identical fronts. Get variety from the kit through colour, height, setbacks, signs and props; model a few new pieces only where they matter most.
- Include the tall landmark building with a real walkable or lift route to a rooftop the player can stand on. The next task adds the moon and gliding from it over the whole quarter, so all roofs must look finished from above.
- Spread the glowing cubes through it (more than ten now), and let the power wave travel through the whole quarter in a satisfying order.

**Build it efficiently.** Generate the layout from compact data and reusable block rules rather than placing every item by hand. Use instancing, distance culling or chunks, and simple collision, and keep to the performance budget from street and roof.

**Finish what the previous session left open**, since it stopped at its step limit: nothing overlapping or passing through anything (use and extend `clearance.ts`, for buildings, props, player and camera), correct stairs both ways, reference colours and glow after power-up, and the DINO RUN kiosk and signs turned into something else, because that mode is cancelled. The walk is approved; leave movement alone.

There is no story, and the game's name is temporary: keep the title in one constant. Playtest with real input: walk the outer loop, every level, and the tower route, then power up. Compare in-game screenshots with the reference board and fix the largest differences. Run typecheck, tests and build.

The project cap is $35.14 in total and about $12 is left for this, the glide and the final polish: aim for about $5. If you must choose, prefer size, density and beauty of the city. End with a short, truthful summary: walkable size, loop time, frame rate, and what is unfinished.

**Follow the owner's main directive for the areas.** They want the city built the way it is described there. Read only "PART FIVE — WORLD DESIGN" (Districts 1 to 7) in `docs/DIRECTIVE.md`, and build those as connected areas of this one city, reached on foot without loading: Neon Crossroads, Night Market, Back Alleys, Vertical City, Old Town, Industrial Zone and Skyline. Each needs its own look, landmark and signature items from its list. Make them compact and dense rather than large. If the budget cannot cover all seven well, finish them in this order: Crossroads, Night Market, Back Alleys, Vertical City with the Skyline rooftop, Old Town, Industrial Zone. Leave a natural closed edge where a later area would join, and say which are missing. Characters, story, missions and Dino Run stay out.
