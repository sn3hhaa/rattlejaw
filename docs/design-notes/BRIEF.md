# NEON DINO: RUN THE LOST CITY (owner's brief)

A complete 3D adventure / endless runner / urban exploration / platforming game for desktop browsers, built with Blender, Three.js, TypeScript and WebGL. Third-person exploration plus fast dinosaur running, obstacle courses, collectibles, interactive locations and missions. It must feel like a complete indie game, not a Chrome dinosaur clone.

## Character (identity must be preserved exactly; see references/dino-turnaround.png)
Oversized white rounded skull, large dark eye sockets, small sharp teeth, cute but mischievous expression, white mechanical body, dark articulated joints, small robotic arms, short mechanical legs, large feet, colourful geometric blocks on the body, bright yellow glowing chest display, segmented mechanical tail; cyan, blue, pink, purple and yellow parts. Recognisable from every angle. Never a normal dinosaur head or tail, never realistic or frightening. Personality: playful, curious, mischievous, energetic.

Model in Blender as separate parts where useful: skull, back of skull, jaw, teeth, eye sockets, body, chest display, arms, joints, hands, legs, feet, tail segments, coloured blocks, mechanical details. Proper topology, bevels, clean UVs, PBR and emissive materials, textures, rig. Skull smooth and slightly ceramic; blocks glossy and vibrant; display emits bright yellow.

Animations: idle, walk, run, sprint, jump, double jump, slide, crouch, landing, falling, turning, celebration, collectible reaction, damage reaction, interaction, tail movement, look around. Natural tail; subtle secondary motion in head and jaw; blended in Three.js. It must not look like a rigid toy sliding along.

## World: original neon cyberpunk city, dense, layered, narrow, vertical; no wide empty roads
1. Neon Crossroads (start): neon signs, shop fronts, lamps, cables, billboards, food stalls, windows, rooftop detail, street markings, interactive objects. The dinosaur wakes in an abandoned little workshop and exits to the city. Teach movement here.
2. Night Market: stalls, signs, lanterns, display windows, tables, chairs, vending machines, narrow paths, interactive stalls, believable interiors where practical, small animated objects.
3. Back Alleys: pipes, AC units, fire escapes, signs, cables, metal doors, stairs, small shops, hidden doors, secret routes, collectibles, alternate routes and shortcuts.
4. Vertical City: elevated walkways, bridges, rooftop paths, suspended platforms, stairs, billboards, towers; movement between heights.
5. Old Town: small stores, traditional signs, narrow streets, old buildings, hanging decorations, markets, weathered walls, warm light, courtyards.
6. Industrial Zone: darker; factories, pipes, metal walkways, machinery, conveyors, containers, signs, steam, warning lights, mechanical obstacles, running challenges, interactive mechanisms.
7. Skyline (final): elevated rooftops over the whole city; skyscrapers, platforms, bridges, giant signs, distant flying vehicles, final challenge route. The most cinematic area.

## Modes
A. City exploration: walk, run, sprint, jump, double jump, slide, explore shops and alleys, cross bridges, climb designated routes, collect, talk to NPCs, find hidden areas and secret routes. Follow camera the player can rotate freely.
B. Dino Run: three lanes, lane switching, jumping, sliding, dodging, rising difficulty, score, distance, combo, missions, high score, restart, pause. Obstacles: road barriers, boxes, moving platforms, traffic, construction, falling objects, laser gates, steam vents, mechanical barriers, gaps. Collectibles: energy cubes, battery fragments, neon tokens, special upgrades. Smooth, responsive, fair collision, clear telegraphs.
C. Challenge missions, integrated in the exploration world: rooftop time trial, collect 30 energy cubes, no-hit run, obstacle course, reach a hidden rooftop, escape a conveyor system, find a secret neon workshop, vertical platforming.

## Story
The dinosaur is a small experimental robot made in an underground workshop to maintain the city's power network. The central energy system fails and the city goes dark. It wakes with its chest display still glowing and learns the energy cores are scattered across the districts. It recovers them, meeting strange robots and finding forgotten workshops, abandoned markets and dangerous industrial zones. The city was not destroyed: its people disappeared into hidden parts of it, and the dinosaur uncovers why. The final goal is to restore the central power tower. Ending: signs, shops and transport come alive, and the dinosaur looks over the restored city from a rooftop. Charming and adventurous; short conversations, environmental clues, small cutscenes, discoveries.

## NPCs and interactions
Small repair robot, floating delivery drone, shopkeeper robot, mysterious underground mechanic, little companion robot; each with its own look and personality. Talking, trading collectibles, receiving missions, unlocking routes, activating mechanisms, opening doors, repairing machines, discovering secrets. Shops unlock cosmetic accessories. Important locations have a reason to exist.

## Systems
Player controller, third-person camera, animation manager, physics and collision, runner controller, collectibles, score, combo, missions, quests, NPC interaction, shop, unlocks, save/load, audio, UI, loading, world streaming where useful. Modular TypeScript, not one source file.

## Art direction
Stylised 3D: detailed geometry, strong silhouettes, colourful materials, glowing neon, rich lighting, atmospheric depth, good composition. Night palette: deep navy, dark purple, cyan, electric blue, magenta, neon green, warm orange, yellow, red. Emissive signs, windows and lights; fog and controlled bloom. Never so bright it is unreadable; gameplay surfaces and the character stay clearly visible.

## Blender assets (real assets exported as GLB, modular with variation, Geometry Nodes where useful, hero assets individually made)
City: modular buildings, shop fronts, windows, doors, signs, neon signs, billboards, rooftops, bridges, walkways, stairs, platforms. Street: vending machines, lamps, tables, chairs, stalls, bins, traffic objects, barriers, crates, pipes, cables. Industrial: machines, conveyors, pipes, containers, platforms, gates, mechanical obstacles. Interactive: energy cubes, collectibles, doors, switches, power cores, NPCs, shop objects. Plus character accessories. Do not repeat the same building everywhere.

## Three.js
Instancing for repeated objects, LOD, frustum culling, optimised geometry and textures, neon materials and shaders, lighting, loading screen.

## UI
Main menu: New Game, Continue, Explore City, Dino Run, Challenges, Settings. HUD: score, distance, collectibles, current mission, compass or district indicator, health or energy if used, interaction prompts. Pause: Resume, Restart, Settings, Main Menu. Character status display using the yellow chest-display motif. Typography that suits the neon city.

## Audio
City ambience, electrical hum, neon buzz, shop ambience, footsteps, running, jumping, sliding, collectibles, UI, mechanical, NPC sounds; runner music, exploration music, final restoration soundtrack. Original only. Volume controls.
