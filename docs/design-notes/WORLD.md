# The Relay Basin | city build sheet

One continuous city, not seven level selects. A green elevated tram loops around a tree growing out of an old substation. Follow its dark copper feeder lines from a cellar to the crown above it. The player should recognise this intersection from the last roof.

## Survey

Metres; **(east x, south z)@floor y**, north is −Z. Coordinates denote standing surfaces, not mesh centres. Six 96 × 96 m blocks, playable footprint 288 × 192 m, plus an overlapping high district. Set dressing extends another 120 m into fog; perimeter returns via locked shop rows, canals, railings and viaducts, not open asphalt or invisible walls.

| ID / block | x range | z range | playable y | beacon | silhouette / roof heights above datum |
|---|---:|---:|---:|---|---|
| `ot` Old Town NW | −144…−48 | −144…−48 | −4…16 | (−96,−96)@0 | stepped tile eaves 8–16, bell stack 26 |
| `vc` Vertical City N | −48…48 | −144…−48 | 0…40 | (0,−96)@12 | split lift drums 44, fins 62–88 |
| `iz` Industrial Zone NE | 48…144 | −144…−48 | 0…20 | (96,−96)@0 | sawtooth sheds 12–24, flues 46 |
| `ba` Back Alleys SW | −144…−48 | −48…48 | −4…16 | (−96,0)@0 | ribbed service backs 14–28, tank 32 |
| `nc` Neon Crossroads S | −48…48 | −48…48 | −4…12 | (0,0)@0 | rounded shops 12–24, central tower (0,−28), crown 96 |
| `nm` Night Market SE | 48…144 | −48…48 | 0…12 | (96,0)@0 | lantern canopy 6, stacked arcades 12–28 |
| `sk` Skyline overhead | −36…36 | −120…−12 | 56…76 | (0,−96)@56 | roof gardens, suspended letters, tower ring 76; distant spires 110–160 |

Beacon = 3 × 3 m safe pad, save, map and travel to other *visited* pads outside attempts. Also save at wake bench and tower deck. Give each block a folded perimeter walk, a direct feeder between exits and a second traversable level with at least two ways down. Ground streets 5–7 m wall to wall (clear 3.2 m), alleys 2.6–4 m (clear 2.2), shop bays 4/6/8 m, floors 4 m, doors ≥1.8 × 2.4 m. Largest plaza 18 × 16 m broken up with islands. Playable bridges 2.4–4 m wide. Railing 1.1 m except marked jumps. Stairs rise 0.2 per 0.32 tread, land every 2 m rise, use switchbacks. No unmarked full-height climbs.

Normal running jumps ≤2.2 m clear gap with ≤1.2 m rise; double-jump tutorial then ≤2.6 m rise across ≤2 m; give ≥3 m run-up and ≥2.5 m landing depth. Longer transfers use stairs, yellow rung ladders or counterweighted lifts. Keep overhead 3 m clear except marked slides (1.05 m). Falling to a safe lower street is exploration; hazards, missed suspended courses or out-of-bounds fade to last stable pad, no currency loss. During timed attempts reset to start on fall/hit unless specified. Protect story gates physically (enclosed shutters/lifts) and check conditions at cores too.

## Links and power order

Both directions once open unless noted. Draw in plan first: west and east loops meet at NC and VC, **no direct north street through the tower**. Edges below are the only district crossings. Sign both ends with destination icon, direction and missing power symbols. Inactive districts retain emergency lighting.

| Link | Seam / route | Opens |
|---|---|---|
| NC–BA | west noodle lane (−48,0)@0, under tram | NC core |
| NC–NM | east arcade (48,0)@0, through stacked lanterns | NC core |
| BA–OT | wash house tunnel (−96,−48)@0 | BA core |
| NM–IZ | freight ramp (96,−48)@4, stairs at both ends | NM core |
| OT–VC | bell stairs to (−48,−96)@12, west drum door | OT **and** IZ cores |
| IZ–VC | crane elevator to (48,−96)@12, east drum door | OT **and** IZ cores |
| NC–VC | service passage (20,−48)@0 to base at (20,−84)@0, lift to 12 | release from VC beacon; return shortcut |
| VC–SK | central lift (0,−96)@40 → 56 | VC core |
| SK–NC | tower express (8,−28)@72 → 0 | open from top after restoration |

Extra shortcuts: BA tank lever opens tram maintenance deck west across (−48,16)@8 to NC stair (−16,16)@8. NM canopy winch lowers matching east span via (48,16)@8 to NC stair (16,16)@8. Join the stairs over the workshop exit with a pedestrian arch. These form a continuous optional high route, not a new lock. Add a one-way safe drop to each beacon. The moving tram runs on a separate fenced track at 10 m.

**Story graph:** NC → {BA → OT, NM → IZ in either order or interleaved} → VC → SK → tower. One unique recoverable core per district. Each recovery seats a glowing pip on the chest UI, wakes that local circuit and changes its sound. No paid/story grind, optional challenges never gate the ending. First completed branch lights half the VC door and points to the missing branch. Use two independent dialogue flags so the second clue completes the explanation in either order.

## Walkthrough and set pieces

- **NC / First spark.** Last light goes out in a 10 × 12 m underground repair room. The yellow chest boots at (0,34)@−4; a bench drawing identifies this little experimental grid keeper. A breaker opens the shutter, stair from (0,28)@−4 to (0,20)@0. Frame a curved blue diner, split green tram, umbrella noodle stall and living tree at (−5,−3), then reveal the unlit tower through cables. Repair bot **Bit** (−3,4)@0 offers a test loop: run east, hop cable trough, slide under striped awning, double jump via marked battery crates to sign balcony. Assist stairs round back. Repair relay at **(24,−6)@4 → C1**; west/east shutters light. Runner kiosk (10,6)@0. Clues: empty coats, station board stuck on “Shelter service”.
- **BA / Missing shift.** Blue condensation, corrugated shops, pipes and fans mask a service street. Cut from (−72,0)@0 through a laundrette to (−84,−20)@0; alternate narrow stair behind bins. Trace pulsing conduit to a rotating valve, stop steam, climb fire escape to **(−112,−16)@8 → C2**. Tank catwalk lever (−120,8)@8 opens tram shortcut. A mismatched fan grille conceals a second workshop below (see challenges); its spare charging cradles show the city's keepers were prototypes, not abandoned toys.
- **OT / The bell below.** Warm repaired plaster, tiled roofs, shallow stores, bunting and a shuttered produce court. Cross the 14 × 12 m lantern court (−96,−80)@0; follow ringing drain covers down to **Sable** (−112,−100)@−4. Reconnect the bell cable downstairs, then take exterior stairs or courtyard lift to ring at **(−80,−112)@8 → C3**. The mechanic reveals the residents voluntarily moved to sealed stations under the market; answering lights blink beneath the grates. The bell stairs climb east to the west drum door. From the roof unlatch the courtyard lift back to ground.
- **NM / Last order.** Two offset rows of stalls flank a 3 m weave, with tables, stools, vending wall, steaming pots, paper fish and swinging lanterns. Enter a stocked 8 × 6 m lit corner shop at (108,8)@0. **Till** (104,6)@0 trades accessories and asks for help: follow **Pip** (84,−8)@0 to the jammed cold-store switch (116,−16)@0. Release it; awning stairs lead to the dispatch carousel **(112,−20)@8 → C4**. Winch at (88,16)@8. Silent order printer still issues meal tickets to underground platforms; freight ramp now opens north.
- **IZ / Safety trip.** Charcoal foundry with orange gauges, cargo cages, tanks and rotating fans. From beacon take grated stairs to breaker (80,−80)@4, cross belted sorting floor with refuge islands, vent the pressure at (120,−104)@4. Slower route via perimeter gantry at 12 m to same valve. Furnace lift exposes **(104,−120)@12 → C5**. Event recorder: a coolant failure triggered a protective shutdown; emergency ejection scattered cores to local catchers to keep shelter fans alive. Green gauges confirm safe restart. Unbolt return chute to beacon. Crane elevator at (64,−96)@0 carries player to east drum door.
- **VC / Up the hollow.** Twin tower halves flank a planted circular void. Arrive at 12 m, see streets below; open NC bypass. Cross west catwalk to (−20,−108)@16, suspended platforms and maintenance ladders to (−16,−80)@24, bridge through giant moving billboard to (20,−80)@28, switchback to (20,−112)@36, glass span and stair to **(0,−96)@40 → C6**. Each +4 m band uses intermediate pads or stairs, not a single leap. Midway call lift after reaching 24; through-lift after C6. Radio from below: “We kept the lights off for you. Ready when you are.”
- **SK / Home current.** Rise into wind and a quiet score. From 56 m turn west onto a 4 m bridge, climb to (−28,−76)@60, jump paired service pads under a giant letter, ride a moving sign cradle to (−16,−60)@64. Traverse the suspended span east past slow rotating shutters, climb to (24,−60)@68. Safe pad here and at 60. Last double-jump steps curl south to rooftop collector **(24,−32)@72 → C7**; cross final bridge to socket (0,−28)@72. Clouds below, traffic silhouettes above, no blind leaps. Require all seven to start. Skip-safe finale: insert power, trace feeder waves down both loops, reveal shops rolling open, passengers silhouetted in lifts, tram and flyers starting up. Celebration, then rear three-quarter view at (0,−20)@76 looking south over the tree. Credits, restored free roam, express lift. Preserve optional routes and challenge machinery.

## People, rewards and challenges

Short conversations (1–3 lines at a time), distinct chirp rhythms, response after local power and after finale. **Bit**: yellow single-wheel repair bot, oversized wrench, overcautious tutorial host. **Pip**: blue floating parcel drone with split fins, impatient racing starter. **Till**: wide coral till-bot with receipt moustache, deadpan vendor. **Sable**: underground mechanic in indigo insulated coat and round amber visor, deliberate, tells the truth in fragments. **Wick**: tiny mint spring-legged companion released at NC workbench, skips behind, perches during runs, points toward nearby secrets on request; no blocking collider. Use silhouettes readable against their home palette.

Per district author **10 unique energy cubes** (4 feeder, 3 vertical, 3 detour), **5 tokens** (shops/side paths), **3 battery fragments** (one trail). No respawn or repeated credit. Completing a district battery powers its map's remaining pickup hints. Till sells bolt cuffs (5), prism shoulder pins (10), luminous tail band (15); preview, equip or remove at shop and menu. Never hide head, chest or joint action. City tokens only for Till. Banked Run tokens buy profile-only trail colours (10 each: lime, rose, ice). Challenge first clears give named chest-menu stamps; repeats improve records only.

| ID / host and start | Ordered test / finish | Pass and retry |
|---|---|---|
| `thirty` Bit, NC (−3,4)@0 | count distinct city cubes globally incl. earlier finds | 30, persistent; auto-credit on acceptance if met |
| `clean` Bit, NC kiosk | launch seeded Run, distance from zero | 450 m no contact incl. shield; bank once on result, retry same seed |
| `swerve` Bit, NC (−32,8)@0 | barricade → awning → turning cargo arm → crate steps at (−20,−20)@4 | all gates clean; hit/miss resets |
| `coil` Wick, BA (−84,−20)@0 | inspect reversed fan (−124,20)@0, switch behind ducts, enter neon bench (−128,28)@−4 | door persists; discovery counts retroactively |
| `nest` Sable, OT (−96,−80)@0 | laundry ladder → awning (−120,−88)@8 → bell eaves → hidden garden (−124,−120)@16 | scan roof beacon; safe stair back, retroactive |
| `dash` Pip, NM (88,16)@8 | roof arches (120,12)@8 → (128,−24)@12 → (76,−28)@8 → (68,8)@8 | ≤30 s, in order, ramps between; fall restarts |
| `belt` IZ console (80,−80)@4 | start reverse belts → (112,−80)@4 → piston bay (128,−88)@4 → valve (120,−104)@4 | escape in 22 s; steam, pit or timeout resets local phases |
| `spire` VC panel (0,−96)@12 | four route rings at 16, 24, 28, 36 m as above → 40 m pad | one ascent without fall or bypass lift; log time |

Make optional starts available on district discovery (Run also at title); no conflicting active timers. Show route markers only for tracked goal, elapsed/remaining time and next ring. Countdown after load, cancel returns to start; retries reset hazard phase, never restore lost pickups. Keep exploration and challenge effects independent.

## One visual language

- Grounded stylisation, not toy plastic or photography. Match `blender/exports/previews/city/{eye,above,shop}.png` and `CITY_KIT.md`. Keep the keeper's clean ceramic shapes readable against weathered streets. Use env-05 for warm shop pools and shelf depth, env-08 for layered green light, worn service metal and projecting signs.
- Carry the finish into glTF: padded UVs, mottled paint, drip marks, panel seams, worn edges, varied roughness/metalness and fine normal relief. Break wet asphalt highlights with aggregate, tyre tracks and drier patches. Supply local light and an environment for specular response; no flat mirror roads. Recess window backs behind narrow frames and sills; alternate blinds, unlit panes, silhouettes and stocked displays. Branch trees into sprays of small folded leaves rather than faceted blobs.
- Local falloff and shadow between pools, not a uniform glow. Separate letters, rows and sign borders; move cables and fittings off important text at approach angles. Check cyan pickups retain dark frames and colour with bloom on. Verify shop close-up as well as street and overhead; Blender bounce and glare are not included in GLB.

- Use `references/env-01/02` for crossing depth, elevated green ribbon, grilles and pockets of foliage; `03/07` for stacked luminous window bands, pennants and readable roof silhouettes against night. `04` suggests a monumental suspended object above a tight stair fan; `05` the inviting strip-lit corner, lantern bounce and stocked glass. `06` informs the VC downward reveal around a planted void; `08` the service alley's projecting sign layers, ducts and worn panels. Original buildings, transit symbols, lettering, props and framing; do not reproduce maps, logos, characters or HUDs.
- Shared navy structure, violet shadows, pale ceramic street fittings, copper power conduits, chamfered square bolts like the hero's blocks. Cool cyan rim on walkable edges, split yellow bars for usable devices, violet dotted clue traces, striped red motion envelopes for danger. Icons and motion as well as hue. Accents: NC blue/lime, BA teal/violet, OT apricot, NM rose/gold, IZ rust/red, VC cobalt/mint, SK silver/yellow. Carry accents across a bay on each border.
- Foreground prop clusters, playable middle plane, silhouetted tall layer. Every bend frames a destination and a secondary path. Vary bay width, setbacks, corners, roofline, materials, signs and service attachments; never stamp adjacent identical facades. At eye level show handles, food, drains, street markings and repairs; above, tanks, AC, wires and plantings. Leave jump arcs, prompts and camera sightlines clear.
- Emergency power is selective, not pitch black: readable pavement, pool lights, a few alive windows; restored circuits add patterned windows, moving signs, interiors, people and transit, not global exposure. Reserve peak warm yellow for the chest. Fog separates blocks without hiding landings. Compare both night states from ground and roofs with bloom off as well as on.
