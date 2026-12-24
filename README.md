# BRICKCOAST

Take the coast road or build a shortcut. Collect orange bricks, turn a broken crossing into a permanent route, then race your own delivery time. A first delivery restores the lights and reveals hidden stars.

Serve **game/** with any static HTTP server, for example `python -m http.server 8024 --directory game`. Open http://localhost:8024 in desktop Chrome. All assets are local. Start at Sakura Post and press Enter. Hold W, steer with A/D. Press B as you approach the gap after collecting four packs.

| Input | Action |
| --- | --- |
| WASD / arrows | Accelerate, reverse and steer or walk |
| Space + steer | Drift and release for a boost |
| E / B | Get out or return within 5 m / build at a marked gap |
| J / T | Browse timed deliveries / checkpoint races |
| M | Map and click-to-route |
| R / X | Reset to road or retry / leave an event |
| N / V / drag | Change time of day / raise camera / look around |
| P / Esc | Progress / pause and controls |

The four photo states use the same game renderer and local models. Append `?shot=cover`, `?shot=map`, `?shot=walk` or `?shot=night`. These views do not modify your save.

The vehicle and skyline scripts in tools/blender run with Blender 4.5 in background mode. Three.js r170 and GLTFLoader share the MIT license in game/vendor. The contest hand-in uses the unchanged kit library and Node 22.18+.
