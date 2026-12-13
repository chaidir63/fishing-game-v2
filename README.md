[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200) [![Rank](https://make.fun/badge/best-fishing-game-20261213-1200/chaidir63/fishing-game-v2/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200) [![Reward](https://make.fun/badge/best-fishing-game-20261213-1200/chaidir63/fishing-game-v2/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200)

# Gilded Current

An offline canvas fishing game: three illustrated shores, five anatomically distinct species, species-specific runs, a four-minute day, permanent tackle upgrades and a balanced daily ledger.

Run with Node 22 or newer:

    node serve.ts

Open the local address printed by the server. The game starts immediately. There are no runtime dependencies, downloads, remote fonts or asset requests.

## How to play

- Hold Space or press and hold the water to charge. Release to cast. The projected arc shows distance; stronger rods cast farther.
- Wait for the float to dip and the gold **BITE** cue. Press Space or click within 1.65 seconds to hook.
- Hold Space or the mouse to reel when the fish is tired. Release during its run. Keep the tension marker in green and empty the fish energy bar. Each species has a different run rhythm; larger fish pull harder.
- A landed fish is automatically counted and sold. Acknowledge the catch to cast again.
- 1 / 2 / 3 change shore between casts. Dawn favors bass in the reeds; daytime favors perch at the pier; dusk brings catfish to the granite drop-off. Spinner + a long cast attracts trout; minnows attract bass in the reeds.
- G opens tackle. Click a purchase, or use Left / Right then Enter. Purchased equipment can be re-equipped free. B cycles owned baits.
- H or ? opens help. P pauses. M toggles generated audio. N begins another day after sunset, keeping your purse and equipment.

## Design and files

DESIGN.md explains the critique and choices against the five judging criteria. In game/src/, logic.js owns simulation and accounting; config.js defines habitat, tackle and species; scene.js paints the lake and shores; fish-art.js draws anatomy; action.js composes the rod, leader and hooked fish; effects.js adds spray, ripples and ambient life; hud.js owns controls and ledger; audio.js synthesizes sound; staging.js creates repeatable portraits using actual catches and purchases; main.js runs the canvas and input. Everything in game/ is self-contained.

shots.json defines four portraits, all with seed 15. The first is a bass fight at the pier in daylight, followed by a dawn cast in the willow reeds, a large trout landing at dusk on the granite shore, and dusk tackle with earned coins and prices.

## Verification

    npm run verify
    npm run test:browser
    npm run capture
    mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

The verify script runs four full-day simulations, checks failure paths and the balanced ledger, exercises the real boot module's keyboard/pointer listeners with a minimal DOM, scans for network references, validates the JPG files and compares every output file's hash across two dossier builds. Results are recorded in VERIFICATION.json.

**Environment limitation:** this workspace denies TCP listen and Chromium's internal socket operations (sandbox_host_linux.cc, shutdown: Operation not permitted). Both normal server startup and /opt/meta-chromium/chrome were attempted. The real Chrome full-loop playtest and screenshot capture could not run. The browser scripts are ready for a host with those operations available; serve.ts --stdio relays local static files over a process pipe in socket-restricted hosts.

The four current JPGs are honestly labeled fallback portraits: scripts/review-renders.mjs executes the unchanged canvas drawing functions into an SVG recorder, then system librsvg/Cairo rasterizes them. They were visually inspected and validated as 1280×720, nonblank, >10 KB and <256 KiB. They are not Chrome screenshots. Run npm run capture to replace them with the required Chrome captures. The game itself never loads the recorder or SVG files.

## Local commits

The provided .git is mounted read-only; git add fails creating .git/index.lock. Actual incremental Git commits are stored in the repository-local .git-work directory instead:

    git --git-dir=.git-work --work-tree=. log --oneline
    git --git-dir=.git-work --work-tree=. status --short

A commits.bundle contains that history for recovery into a writable clone. No push or submission was performed.
