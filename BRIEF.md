# Fishing game v2 — builder brief

You are building a complete fishing game in this repository for the make.fun
competition "Make the best fishing game" (best-fishing-game-20261213-1200).
This is a v2 improvement of an earlier entry that scored poorly (29.52%,
rank 9,244/9,613 in round 1). Your job: critique the audit below, then build
a visibly stronger game from scratch in this repo. Do not copy any earlier
entry's code — you have not seen it and must not look for it. Do not paste
this brief's text into code or comments.

## How judging works (read carefully — design for this)

- Judge: z-ai/glm-5.3-flash, pairwise, two calls per pair in reversed order,
  margin 1-5, no ties. The first criterion on which entries differ decides,
  unless a later one differs by much more.
- The judge sees ONE contact sheet: the cover screenshot (first by name)
  large on top (fitted in 768x480), the other screenshots small beneath it,
  plus a short source outline (file paths, sizes, first declarations).
  Screenshots dominate. Every screenshot must read at a glance when shrunk,
  and the cover must sell the game alone at ~300px wide.
- Criteria, most important first:
  1. A complete fishing game, shown in screenshots of the game itself:
     water, a line, a fish on the end of it, a catch that is counted, and a
     log or a shop that shows what the day was worth. Not playable loses.
  2. Fun and depth: spots and times that matter, gear that changes the
     cast, and a catch that needs reading rather than mashing.
  3. Feel and polish: a bite that reads in the frame, tension in the line,
     and a catch that lands with a weight you can see.
  4. Look and originality: water and sky that carry the mood, fish that
     look like their species, and an interface that stays out of the water.
     Copying a commercial game loses.
  5. Structure: source split into files with one clear job each, named for
     what they do. The outline shows names and sizes — a 28 KB render
     monolith hurt v1 here.

## Audit of v1 (from its screenshots + mock-judge breakdown)

Mock judge (Hermes) scored v1 mean 3.8/5: C1=5 C2=4 C3=3 C4=3 C5=4, no
FATAL. Real judge put it at 29.52%. Concrete weaknesses:

- C4 look (weakest): flat gradient water; the bottom ~40% of every frame is
  near-empty water; scalloped green shoreline; flat ellipse clouds; fish
  are simple blobs (catfish = grey oval with whiskers, bluegill = green
  oval); a cream side panel eats ~20% of the width and fish swim behind
  it — the interface sits IN the water, against criterion 4's own words.
- C3 feel: no screenshot shows the bite itself (bobber dip, splash, alert);
  the fight shot has no splash or motion cues and a thin, hard-to-read
  stamina bar; the catch banner is a big modal over the center and the
  caught fish is small.
- C2 depth invisible: 3 spots, 4 day phases, 5 species, 3 rods, 3 baits
  exist in config, but all four screenshots show the same pier scene —
  "Reed Beds" looks identical to "Sunny Pier". Depth the judge cannot see
  does not score.
- C5 structure: one render module held most presentation work (28 KB).
- Composition: action sits in the upper-middle band; fish are small
  relative to the frame; at thumbnail size the subject nearly vanishes.

## v2 design requirements

Keep the proven loop (cast -> bite -> fight -> catch -> ledger/shop, spots,
day phases, gear upgrades) and rebuild the presentation so every criterion
is VISIBLE in the screenshots:

- Cover screenshot (first by name): bright live gameplay at the bite or
  fight moment — big fish on the line, splash, bent rod, tension bar.
  Subject huge and readable. No title modal over the center. No structural
  darkness hiding the subject. Golden-hour light is welcome; murk is not.
- Water with depth: layered gradient, light rays, underwater plants,
  rocks and a sand bed filling the lower frame (kill the dead space),
  surface shimmer, ripples around bobber and fish.
- Fish drawn as their species, large on screen: perch (stripes, spiny
  dorsal), bluegill (disc body, ear flap), catfish (flat head, barbels),
  bass (big jaw), trout (spots) or a similar set of five. Fins, tails,
  patterns — no ovals.
- Three VISUALLY distinct spots (e.g. sunny pier / reed beds with reeds
  and lily pads / deep rock with boulders and deeper blue), day phases
  dawn -> day -> dusk with palette shifts. The screenshot set must show at
  least two different spots and two different times of day.
- Interface out of the water: slim top HUD; ledger/shop compact (bottom
  bar or narrow translucent panel) that never covers the action. The
  ledger and shop must still be visible in at least one screenshot with
  real numbers (catches, weights, coins, prices).
- Bite reads in frame: bobber dipped under, expanding rings, splash
  droplets, a clear bite indicator. Fight: tension bar with a marked
  sweet zone, readable stamina, line angle, splash at the surface. Catch:
  fish leaping big in the foreground, weight + coins floater, splash.
- Depth visible: cast power/range that changes with rod, bait choice
  shown, shop with prices, spot selector showing where you are.
- Modules split by job with clear names (scene, fish art, hud, effects,
  logic, staging...). No monolith.
- Descriptive system title, e.g. "Golden Hour Pier — Read the Bite, Fight
  the Fish: Three Spots, Tackle & the Day's Ledger" (yours to refine).

## Technical constraints (kit rules — breaking these invalidates the entry)

- Static HTML5 game in game/, keyboard + mouse, fully offline: NO network
  references anywhere in game/ (no CDN, no web fonts, no remote images).
  Everything drawn in canvas code. Vanilla JS/canvas preferred; any
  library must be vendored as *.min.js under game/vendor/.
- Repo layout follows the starter already copied in: main.ts (dossier
  entrypoint), serve.ts, shots.json, screenshots/, game/, vendor/.
  Read main.ts, serve.ts and vendor/makefun-game.ts to learn the hand-in
  mechanics before writing code. `node serve.ts` serves game/ locally.
  `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` builds the dossier.
- main.ts must run deterministically: same output bytes on repeated runs
  (seeded randomness only). It must contain lines you authored, and you
  must revise at least one file across two separate writes (natural
  iteration satisfies this).
- Screenshots: 3-4 JPGs in screenshots/, each <= 256 KiB, long side
  <= 1280, short side >= 480. Stage them deterministically via ?shot=
  queries + seed (the starter shots.json pattern): cover first by name.
  Planned set: 1-bite-or-fight cover, 2-cast at a second spot/time,
  3-catch, 4-ledger-or-shop at dusk. Update shots.json to match.
- The game must actually play: cast, wait for bite, hook timing, fight
  with tension management, catch counted, coins, shop purchases, spot
  switching, day clock advancing. Include a headless logic playtest
  (script or test page) proving a full day loop completes without errors,
  and run it.
- Commit your work in git with clear messages as you go. Do NOT push, do
  NOT submit anything, do NOT touch files outside this repository.

## Deliverable

A finished, playable, screenshot-ready game in this repo, committed, with:
screenshots staged and sized correctly, dossier building deterministically,
playtest passing. End with a short summary: design choices per criterion,
how to play, files created, and anything you could not finish.
