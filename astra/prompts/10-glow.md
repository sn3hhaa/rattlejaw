One small fix. The owner says things glow too much in the actual game and wants it to look like the screenshots they were shown.

`references/glow-target.jpg`: left is the look they want, right is the game now after the power comes on. With power on, filled signs, windows and shopfronts are so bright that they turn flat and the lettering on them fades.

- Lower the glow after power-up to the level on the left: rich colour, a thin soft halo, readable lettering on every sign, visible window detail, no flat bright rectangles. Look at the emissive strength of the powered state, the bloom threshold and strength, and the exposure in `app/src/render/`. Check that window size and device pixel ratio do not change the glow.
- Powering up must still be a clear, satisfying change: more lights on, not brighter ones. Keep the dinosaur's blocks and chest as they are.
- Look in Chrome at the title, a street before power, the same street after power, and the roof, at 1280x720 and in the maximised window. Then run typecheck, tests and build.

The right half is the owner's own screenshot. It also shows jagged, dotted edges on railings, window frames and paving: add a cheap antialiasing fix if one is missing, but the glow comes first.

Money is almost gone: read only the files you need, make few steps, view at most four images, and spend at most $0.60. End with two or three sentences.
