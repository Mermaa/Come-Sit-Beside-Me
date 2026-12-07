# Come Sit Beside Me

An interactive, fictional artwork about visiting a woman who lives with dementia. Her objects carry fragments of a Shanghai family's life. Darkness holds her memories; your attention is a light.

[Visit the artwork](https://mermaa.github.io/Come-Sit-Beside-Me/)

## Experience

Choose sound or silence at the doorway, then enter with or without a camera. Headphones are recommended. Move your pointer slowly, or use touch or the arrow keys, to find objects. Stay with an object as it approaches and she speaks. Space pauses drifting. Controls opens Help and the sound switch.

Seven quiet dots at the bottom distinguish undiscovered, remembered and fading memories. Finding all seven unlocks her invitation to sit beside the teacup. Forgetting does not erase discovery. With a working camera, sitting is detected locally. Without camera detection, resting the light on the teacup for eight seconds counts as sitting.

## Objects

| Age | Object |
| --- | --- |
| 02 | Embroidered tiger hat |
| 11 | School exercise book |
| 17 | Transistor radio |
| 24 | Sewing machine and wooden tabletop |
| 36 | CRT television, watched with her son on her lap |
| 52 | Her son's childhood toy car |
| 68 | Reading glasses |
| 83 | Lidded teacup, reserved for the ending |

Outside lucid moments, objects are faded and physically damaged. Each memory has an individually written hesitation; television and radio retain a few incomplete spoken starts. Greater confusion can mix memories, names and tenses. Lucidity first becomes possible at confusion 0.4; later moments grow shorter and further apart. As clarity leaves, her current sentence finishes and its final words fade without restarting.

## Camera, accessibility and sound

Camera frames are processed on the device for an indistinct silhouette and posture detection. They are not recorded or uploaded. The experience also works without a camera, using a generic silhouette. Camera permission is optional.

Keyboard controls, screen-reader announcements and reduced-motion handling are included. The seven dots are noninteractive and have an accessible description. Sound is enabled only after the doorway choice and entry gesture; recordings play while an object is attended to and quiet during clarity and the ending.

Audio associations accompany the exercise book, radio, sewing machine, television, toy car and reading glasses. The sewing-machine excerpt uses seconds 21.5–39.5 of the supplied recording. Audio provenance and unverified permissions are listed in Help and `assets/audio/sources.json`. The memories are fictional, not recordings of this family or documentary evidence of particular years. Credits do not establish exhibition permission.

## Run locally

Serve this directory with `python3 -m http.server 8081 --bind 127.0.0.1`, then open `http://127.0.0.1:8081/`. Opening the HTML file directly is insufficient for loading the 3D assets. The macOS launcher is also included.

Three.js is pinned to 0.170.0. Models are loaded sequentially, with Meshopt decoding and WebP textures. Intact and damaged models share display bounds; distant objects use a lower-resolution renderer. The project uses pinned browser dependencies from CDNs, so an internet connection is needed. `?debug` exposes optional testing controls.

See `COME-SIT-BESIDE-ME.md` for the current design rules. Model provenance is recorded in `assets/models/model-sources.json`.
