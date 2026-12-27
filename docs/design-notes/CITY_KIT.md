# Neon Crossroads | Relay kit r1

Load `/assets/city/relay.glb` once. Select **node names**, not indices: append `_lod0` to each stem below except `_far` stems, which take `_lod1`. Do NOT display the whole scene: prototypes overlap at identity. **Every pivot** is bottom centre of the visual bounds, including shutter, spans, hanging items and pickups. Dimensions below are width × depth × height in metres, rounded (runtime X × Z × Y). Blender exterior +Y → runtime −Z; yaw π to read signs from the south. No extra rotation or scale correction. Place facade centres 3 m behind the building line, stack at 4 m. Allow trim overhangs; collisions and sensors must be authored separately.

|Stem|W × D × H|Use|
|---|---|---|
|orbit|8 × 6.012 × 4|Blue wraparound diner, chamfered corner|
|orbit_far|8 × 6 × 4|Diner proxy|
|halo, halo_far|8 × 6 × 4|Ribbon window floor / proxy|
|loft, loft_far|8 × 6 × 4|Warm louvred floor / proxy; mix with halo|
|gallery, gallery_far|6 × 6 × 4|Teal balcony / proxy|
|flute, flute_far|4 × 6 × 4|Purple vertical fins / proxy|
|nova|6 × 6.002 × 4|Stocked 24h shop, closed display, not enterable|
|volt|4 × 6 × 4|Shuttered storefront|
|workshop|8 × 1.4 × 4|Through portal, 3 × 3 opening; supply room behind|
|shutter|3 × .452 × 3|Align to portal centre; translate up 3 m into a concealed pocket|
|spire|6.06 × 6.2 × 22.15|Stepped distant skyline; vary height|
|cistern|3.06 × 3.085 × 4.22|Roof tank with decorative ladder|
|aerial|2.33 × 1.461 × 6.378|Roof mast|
|roof_rail|4 × .151 × 1.074|Roof trim; use 1.1 m guard collider|
|heat_pump|2.54 × 1.428 × .869|Twin roof fans|
|ac_twin|1.3 × .784 × 1.23|Wall compressor|
|riser|.91 × .736 × 3.49|Copper pipes and valve|
|cable_span|8.033 × .36 × 1.666|Sagging wires along X; pivot at low point height|
|pennants|8.015 × .045 × 1.432|Overhead bunting along X|
|lane_road|5 × 6 × .172|Wet street, tile along Z; asphalt at pivot +.16|
|runner_road|6.6 × 8 × .172|Same surface; lane centres −2.2, 0, +2.2|
|sidewalk|1.5 × 4 × .191|Slabs along Z, top +.175|
|kerb|.3 × 4 × .199|Edge along Z, sink base to keep step low|
|crossing|4.68 × 1.789 × .006|Crosswalk paint above markings|
|arrows|.865 × .865 × .006|Paired route chevrons|
|drain|.77 × .77 × .072|Recess grate nearly flush|
|stair|2.4 × 3.203 × 2.006|10 steps, +2 m over 3.2 m toward runtime +Z; ramp collider|
|walkway|6 × 2.76 × 1.225|Guarded X span, deck top +.279|
|tram_deck|8 × 3.4 × .796|Green transit ribbon along X|
|tram_pier|2.8 × 2.9 × 9.935|Support; sink to match deck underside|
|awning|3.597 × 1.62 × .538|Striped projecting shade|
|parasol|3.749 × 3.749 × 3.815|Umbrella behind counter|
|lantern|.624 × .624 × .794|Paper light; preview shop uses .65 scale|
|lamp|.69 × 1.62 × 3.845|Street pole with projecting head|
|tea_blade|1.375 × .418 × 2.62|Two-sided vertical sign; bracket toward local +X|
|bowl_sign|1.78 × .255 × 1.78|Steam and bowl wall neon|
|shelter_board|6 × .717 × 3.775|Shelter Service billboard including legs|
|broth_cart|2.94 × 1.42 × 2.915|Noodle counter, pot, bowls and menu; pair with parasol|
|dino_run|2.81 × 2.01 × 3.11|Runner kiosk; prompt in front of console|
|vending|1.05 × .75 × 2.08|Drink machine|
|battery_crate|.993 × .914 × .941|Marked step box|
|cargo_crate|.93 × .911 × .71|Wooden cargo|
|bin|.742 × .708 × 1.115|Kerbside bin|
|jump_barrier|1.89 × .62 × .823|Single lane hurdle|
|slide_barrier|2.27 × .59 × 1.59|Gate, 1.05 m clear; inset hurtbox, don't block neighbouring lanes|
|energy_cube|.48 × .48 × .48|Cyan trail pickup|
|token|.589 × .313 × .589|Gold coin, spin about Y|
|relay_core|.866 × .866 × 1.039|Mint district objective|
|planter|2.09 × 2.09 × 1|Potted verge planting|
|relay_tree|4.838 × 4.736 × 6.284|Branching tree and island planter; collide with base, not canopy|

## Handoff

- 10,251,656 bytes; 54 meshes (49 designs + 5 proxies), 38,480 triangles for one of each, one primitive per mesh, shared `mat_relay`. Batch by geometry/material/cell. Use proxies from ~24 m, cull small fittings and substitute simpler bays for distant shops (nova alone 6,496 tris); use spires behind. Frame budgets are not measured by the kit counts.
- Standalone Three GLTFLoader check: all 54 meshes have UVs/normals and share material. Embedded 2048² base and 1024² emission in sRGB; 1024² normal and packed roughness G / metallic B linear, ~37 MiB RGBA8 with mips. Preserve material, emissive intensity 3, tone map once. Use cool fill, warm/cool projected pools, a reflection environment and nearest local lights. Wet-film normals, varied roughness, tinted streaks, weather, labels and room silhouettes are baked; actual specular highlights depend on lighting. Don't crank global bloom to imitate bounce.
- Regenerate from empty via `blender/scripts/city/build.py`; editable `blender/projects/city/relay.blend` has a hidden prototype grid and linked street sample. `preview.py` is a staging example, **not** the district layout. See `blender/exports/previews/city/{eye,above,shop}.png`. No runtime layout, physics, interactive logic, lights, power transitions or animation clips included.
