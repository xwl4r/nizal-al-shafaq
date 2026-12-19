# Duskbreaker (كاسر الشفق) – handoff

Formerly نزال الشفق / Twilight Duel. Package `com.duskbreaker.game`. Display names: Kael, Kaya, Torin, Vane, Zane, Mira and the boss Eclipse (الكسوف); the code keeps the internal ids haitham, jamra, ghaith, layl, raad, reem, eclipse.

3D anime arena fighter, played like the Ninja Storm games. Owner: عايض الحارثي (Ayed Alharthi). Vanilla JS + raw WebGL2, no libraries. Runs in the browser and as an Android APK (WebView).

**Talk to the owner in Saudi-dialect Arabic, short and direct. He wants you to do the work end to end: do not hand him manual steps unless only he can do them (a login, a purchase, testing on his phone). Tell him plainly what you could not test.**

## Goal
He finds the fighters unconvincing: plain round heads, simple faces and hair, box-like fists, muscles lost in shadow. Bring them as close as possible to the *quality* of a Storm-style anime game. File size may grow a lot.

Do it in this order, and show him one finished fighter before doing the rest:
1. **Haitham only.** Replace the code-sculpted mesh with a real anime model (see Pipeline).
2. Fix the lighting so faces and muscles read in every arena. Worst case is the moon lake (`AR[3]`), where the key light `L` sits behind the fighter. Consider a camera-side key light for fighters only.
3. When he approves, do jamra, ghaith, layl, raad, reem.
4. Replace hand-written poses with motion-capture clips where they look better. Keep hit timing.

## Hard rules
- Original characters only. Never use, rip, trace or imitate Naruto, Dragon Ball or any other franchise's characters, models, costumes, symbols or animations. Style and quality are the reference, not the content.
- Only use assets whose licence allows use in a distributed, possibly commercial game (CC0 preferred). Open the licence page yourself, and record source, author and licence in `ASSETS.md`. If a licence is unclear, skip the asset.
- The signing key is NOT in this package. He keeps it in a private backup. Never ask him to paste it in chat, never commit or upload it, never generate a new one for this package name: updates must be signed with the same key.
- Keep the © line (`rights` string) on the title screen.
- Keep gameplay as it is: 4 combo directions, jutsu, clash, awakening, swap, assist, parry, grab, all modes, 15 languages. Each combo string is 6 to 10 hits; long combos (30+) come from chaining strings, assists and jutsu (`tools/sim.py` reports the longest).
- No sun glare, light shafts, film grain, chromatic aberration or radial blur. He asked for those to be removed.

## Setup
- Python 3 and Node. `python build.py` joins the parts into `index.html`. Open it through a local server: `python -m http.server`.
- Use Git from the first minute and commit before each change.
- `npm install` once (esbuild), then `python build.py dist` writes the shipped bundle to `dist/`: `index.html`, minified `game.js`, `lang.js`, `bodies.js`, `fonts/`, `img/`, `audio/`. Nothing else goes in: never `tools/`, `models/`, `*.md` or `.claude/`.
- Test and helper scripts live in `tools/` and run from anywhere (`python tools/sim.py`). They use Playwright; `tools/pw.py` writes `tmp/test.html` (the page plus a `window.T` hook) and finds Chromium (set `CHROMIUM` if it can't). Output goes to `tmp/`.
- The game runs offline: fonts are self-hosted in `fonts/`, portraits are pre-rendered in `img/` (`python tools/portraits.py` after a model change).

## Files
| File | Contents |
| --- | --- |
| `head.html` | page shell, CSS, menus, HUD, settings |
| `0_i18n.js`, `i18n/*.txt`, `i18n/gen.py` | strings. One line per key, same order as `keys.txt`. `python i18n/gen.py` writes `lang.js` |
| `1_engine.js` | WebGL helpers, shaders (`PM` characters and world, `PS` sky, `PG` ground, `PC` composite), mesh builder, particles |
| `2_models.js` | roster `CH`, `rig()` (joints from the real model), `buildFighter()` (ponytail, weapons, props), arenas `AR` |
| `3_game.js` | poses `PO`, fighter class `Fi`, hits, projectiles, AI |
| `3a_moves.js` | moves `MV`, combo lists `KIT` |
| `3b_sys.js` | assist, jutsu clash, awakening |
| `4a_render.js` | render targets, shadows, bloom, `world()`, `render()` |
| `4_main.js` | audio (SFX, music manager `BGM` with the synth `music()` as fallback), camera, match flow, input (touch, keyboard, gamepad), UI, lost-context recovery |
| `4c_ult.js` | the seven ultimates (`ULT`, one scripted list of shots per fighter), `startCine`, `cineStep`, `ultSkip`; joined into `4_main.js` at `//ULT` |
| `4b_meta.js` | progression (XP, rank, Dusk Shards), palettes, missions, profile, survival upgrade cards, tournament bracket, Eclipse phase 2, first-time hints; ends with the start-up line |
| `bodies.js` | real model meshes and texture atlases, written by `models/conv.py` |
| `build.py` | joins the parts into `index.html`; `python build.py dist` also writes the release bundle `dist/` |
| `fonts/`, `img/` | Rakkas and Changa (woff2, OFL), pre-rendered portraits, `emblem.svg` |
| `audio/` | music loops `menu`, `battle1`, `battle2`, `boss` (mp3), rendered by `tools/music.py` |
| `android/` | Android app: Kotlin WebView, Gradle, AAB for Google Play |
| `tools/` | tests and helpers: `sim`, `flow`, `land`, `lang_t`, `look`, `t`, `d2`, `p4_check`, `inset_check`, `dist_check`, `feel_check` (game feel, HUD, menus, training lab), `move_check` (ninja move, dash, buffer, wall splat, switch), `ult_shots` (a frame per ultimate shot, damage, clean end, skip on replay), `pad_check` (simulated gamepad on every screen), `move_shots` (fight-moment screenshots), `ui_shots` (menu and HUD screenshots, `UI_LANG=ar` for another language), `portraits`, `emblem` (icons), `music` (needs numpy, scipy, ffmpeg) |

## Systems to keep working
- Graphics tiers `S.q`: 2 Max (DPR 2.5, MSAA 4x, HDR targets, half-res lake reflection, full grass, 7 ghosts), 1 Balanced, the phone default (DPR 1.5, no MSAA or HDR, quarter-res reflection, half grass, 2 ghosts), 0 Low (DPR 1.2, flat reflection colour, no grass, no ghosts).
- `render()` makes no typed arrays per frame: use the scratch matrices in `4a_render.js`.
- Lost WebGL context: the page pauses, shows `rgfx`, and on `webglcontextrestored` runs every function in `GLR` to re-create GPU objects in place. Create programs with `prog()` and meshes with `MB.build()`, which register themselves; anything else made with `gl.create*` at load time needs its own `GLR.push(rebuild)`.
- Music: `BGM` plays `audio/*.mp3` through Web Audio (exact loops, 1.2 s crossfades, ducking under ultimates, clashes, KO and pause). From `file://`, or when a file fails, it uses the synth `music()`.
- Saves stay in localStorage `shafaq` (kept from the first release so old progress loads).
- Ultimates: each entry of `ULT` in `4c_ult.js` is `{D,H,K,s:[[start,enter,step],...],fx}`: D length, H the hit (damage, KO, mash bonus), K the shot the skip button jumps to. `S.us` lists the ultimates already seen; the skip button only shows on a replay. Sky tint goes through `G.sky` (the `uSky` uniform), cleared at the end and on every match start.
- Gamepad (standard mapping): in a fight A jump, B throw, X attack, Y chakra, LB assist, RB guard (RB + LB leader switch), LT jutsu, RT ultimate, Start pause or skip. In menus the stick or d-pad moves the focus (`navMove`), A presses, B goes back. While a pad is used `#app.gp` hides the touch controls; a touch shows them again. Give a screen's main button `data-f` so it gets the first focus.

## Skeleton and mesh format
- Metres, y up, fighter faces +z, +x is the fighter's LEFT.
- 18 bones: 0 hips, 1 chest, 2 head, 3/4/5 left upper arm, forearm, hand, 6/7/8 right, 9/10/11 left thigh, shin, foot, 12/13/14 right, 15/16/17 hair tail. Parents in `PAR`, rest positions in `BIND` and `rig()`.
- Rest pose is an A-pose: arms 46° from vertical, legs 8°. Must match `ATH`/`APH` in `2_models.js`.
- Vertex: 14 floats: pos3, normal3, colour3, (boneA, boneB, weightA), uv2. `uv.x`: >=0 face texture, -1 plain (then `uv.y` is baked occlusion), -2 emissive, -3 hair highlight.
- Weapons and props are attached with `on(bone, ...)` in `buildFighter`.

## Pipeline for real models
1. Get a base anime humanoid as VRM or glTF with a suitable licence. He can also export his own from VRoid Studio, but do not depend on it.
2. Script Blender headless (`blender -b -P script.py`) to restyle it as this game's character: outfit, colours, hair, build (see `CH` and the current look), fists closed, then pose it into the A-pose above.
3. Write an offline converter: map the humanoid bones to the 18 bones (fold fingers into the hand, spine into the chest), keep the 2 strongest weights, pack textures into one atlas per fighter, export binary data.
4. Extend the vertex format and `PM` shader with an albedo atlas and keep the cel ramp, outline pass and shadow pass. Bake the 4 face states (normal, hurt, shout, blink) from the model's expressions.
5. Optional mocap: retarget clips offline to the 18 bones and sample them into pose keys.

Budget: about 25k triangles and one 2048 atlas per fighter, 60 fps target on a mid-range phone, APK under about 60 MB. Keep the Low and Balanced graphics tiers working.

## Before you say it is done
- Look at renders yourself: every fighter, front, side and back, in idle, punch, kick, hurt, in all 4 arenas, plus the portraits and ultimate close-ups.
- `tools/sim.py` must report `bad 0` (60 AI matches). Run `tools/flow.py` for all modes, `tools/p4_check.py`, `tools/dist_check.py` (offline bundle), `tools/feel_check.py`, `tools/move_check.py`, `tools/ult_shots.py`, `tools/pad_check.py` and `tools/inset_check.py`.
- No console errors.
- Android release (Google Play): `cd android && ./gradlew bundleRelease` (needs JDK 17+ and the Android SDK; it runs `python build.py dist` first) writes `android/app/build/outputs/bundle/release/app-release.aab`. Signing comes only from environment variables `SIGNING_STORE_FILE`, `SIGNING_STORE_PASSWORD`, `SIGNING_KEY_ALIAS`, `SIGNING_KEY_PASSWORD`, or the same values as `signing.storeFile` etc. in `android/local.properties` (gitignored), which only the owner sets on his machine. Without them the bundle is unsigned. Raise `versionCode` in `android/app/build.gradle.kts` every release. Package `com.duskbreaker.game`, compileSdk/targetSdk 36, minSdk 24, no INTERNET permission; assets are served by `WebViewAssetLoader` on https://appassets.androidplatform.net, file access is off, WebView debugging only in the debug (`.test`) build. `./gradlew assembleDebug` makes the side-by-side test app. `tools/inset_check.py` checks the notch layout and the back button.
