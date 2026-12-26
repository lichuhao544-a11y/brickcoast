# BRICKCOAST

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/lichuhao544-a11y/brickcoast/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/lichuhao544-a11y/brickcoast/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

Take the coast road or build a shortcut. Collect orange bricks, turn a broken crossing into a permanent route, then race your own delivery time. A first delivery restores the lights and reveals hidden stars.

Serve **game/** with any static HTTP server, for example `python -m http.server 8024 --directory game`. Open http://localhost:8024 in desktop Chrome. All assets are local. Start at Sakura Post and press Enter. Hold W, steer with A/D. Press B as you approach the gap after collecting four packs.

| Input | Action |
| --- | --- |
| WASD / arrows | Accelerate, reverse and steer or walk |
| Shift | Nitro boost (car) or sprint on foot (recharges on release) |
| Space + steer | Drift and release for a boost |
| E / B | Exit, ask a nearby local for a tip or return within 5 m / build at a marked gap |
| J / T | Browse timed deliveries / checkpoint races |
| M | Map, drag to pan, scroll to zoom, click to route |
| G | Garage, Q/E to change driver, left/right to browse cars, Enter to drive |
| F | Set GPS for the east causeway or the trip back |
| Y | Show today's seeded race |
| R / X | Reset to road or retry / leave an event |
| N / V / drag | Change time of day / raise camera / look around |
| P / Esc | Progress / pause and controls |

## The island and the east coast

Six districts have 48 named places, 120 stars, 36 timed deliveries, 12 build sites, 24 named tracks (18 on the island and 6 across the streaming east coast), 36 multi-rival races (Sprint, 2-3 lap Circuit, Time Trial, Bridge Shortcut, Dusk and Night) and 16 unlockable cars across 7 original Blender chassis. The 4.03 km Coastline GP visits 22 gates. The first local parcel lights the district. More deliveries and race trophies open bonus events, 16 vehicle finishes and courier medals. A dark district hides its shortcuts after sundown. An illuminated crossing and your explored stars survive a reload.

Meet 26 locals at the delivery stops. Step out beside a neighbour, read their greeting, then press E to ask for directions. The harbour gets busier when the lights return. Four of the 12 drivers are available at the start. Every ten island stars unlock another. Pick a driver in the garage to change your livery and race the others. The models, portraits, dogs, boats and harbour details are built by the original scripts in game/src.

Follow the eastern road past Beacon Bay for a streaming wilderness. At the next outpost press J for local jobs or T for frontier races. Road exits use shared world coordinates. Only the changes you make persist. The HUD totals describe the island. The garage also accepts stars and race wins from the frontier.

The first contract runs from (0,575) to (0,-75). In Chrome with the Sprint, controller-driven tests on the same game clock took about 38 seconds around the inlet and 24 seconds across the built bridge. The route planner estimates its own times from distances and car performance.

The four photo states use the same game renderer and local models. Append `?shot=cover`, `?shot=map`, `?shot=walk` or `?shot=night`. These views do not modify your save.

The vehicle and skyline scripts in tools/blender (roadster.py, fleet.py, chassis.py, skyline.py) run with Blender 4.5 in background mode. Three.js r170 and GLTFLoader share the MIT license in game/vendor. The contest hand-in uses the unchanged kit library and Node 22.18+.
