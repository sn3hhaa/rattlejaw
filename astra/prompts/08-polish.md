Final polish round. Read `docs/DECISIONS.md` and `docs/CHECKLIST.md`, then play the whole game with real input as a new player would.

Fix first what you listed as unfinished after the city expansion: repeated building fronts, bare rooftops, small overlaps, and the camera getting too close or inside things. Nothing may overlap or pass through anything else, so audit placed pieces by bounds and test the dinosaur and camera in every area. Then bring Old Town and the Industrial Zone up to the level of the central areas, using their lists in "PART FIVE" of `docs/DIRECTIVE.md`. Compare in-game screenshots of every area with `references/city-board.jpg` and correct colour, glow and density where they fall short.

After that, balance and bugs: goal, hazards, game over, retry, map, glide, saving, sound and menus. Keep the approved dinosaur, its walk and the frame rate. No new features.

Run typecheck, tests and build, and finish with a full play-through: start, win, die, retry, reload. The cap is $45.14 in total: check what is left, aim for about $3.50, and leave at least $2.50 unspent for the owner's own fixes. End with a short, truthful summary and anything still open.

Also simplify the large map: it carries too many small symbols and lines of help text. A new player should see their position, the next goal and the dangers at a glance.

Seen in the glide screenshots: the launch roof shows thin dark flickering lines (likely shadow acne or z-fighting), and the round red-ringed towers repeat many times side by side in one area. Fix both. Measure the frame rate again at street level, on the roof and while gliding.

**Start here:** the glide session ran out of steps right after editing `app/src/player/Glide.ts`. Recheck that last edit first: launch from every edge of the deck, bank, wall contact, landing on street, stairs and roofs, landing in a run, retry and reload. Then do the polish list. About $5.60 of the cap is left, so aim for about $3.20 and stop there. Prefer few steps with several edits each, and view images only when they decide something.
