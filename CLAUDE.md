# Koerier aan de Gouwe — agent rules

Historical WWII location game for Gouda (1940–1945), mobile web, ages 12+.
Full design: `docs/design.md`. Plan and current milestone: `docs/roadmap.md`.
Read only the section you need; do not load whole documents by default.

## Stack
- Next.js (App Router, TypeScript), Tailwind, Framer Motion, Zustand (persist).
- 3D: three + @react-three/fiber + @react-three/drei, loaded with `dynamic(..., { ssr: false })`.
- Audio: Web Audio API; short compressed files (m4a/mp3) are allowed for ambience and voice. Music: Suno
  tracks in `public/audio/*.m4a` (mono AAC, <= 1.2 MB each, `assets/music/build.sh`), played by `lib/music.ts`.
  Hooves, wheels, fire, oars and roof tiles are worked out from small knocks (`lib/knocks.ts`, played by `voices.ts`;
  `wagonSound.ts`, `streetSound.ts`, `nightSound.ts`, `roofSound.ts`); a phone speaker gives almost nothing under 450 Hz, so check
  sounds above that too.

## Hard rules
1. Player-facing text in Dutch. Code, identifiers, comments in English.
2. Mobile-first: portrait, `100dvh`, `max-w-[430px]` centered, `touch-action: none` on canvases,
   touch targets >= 44px, safe-area insets respected.
3. 3D assets come from Blender scripts in this repo (`assets/blender/*.py`, run headless via
   `bpy` or the `bpy` MCP server), exported to `public/models/*.glb`, or from Polyfork
   (polyfork.dev, the `polyfork` MCP server in `.mcp.json`): its free low-poly models may be used in the
   game under its licence (games and products, no attribution needed; the mesh files are also CC BY 4.0).
   Take only the `.glb` from `/cdn/{id}.glb`, never the `.mjs` programs or the HD editions as files, and
   list every model used in `assets/polyfork.json` (id, name, file, credit line, date; `tests/polyfork.test.ts` checks it). A Polyfork model goes
   through `gltf-transform optimize` and obeys the same budgets and simple-material rule as our own; use it
   for props and background where its flat low-poly look fits the scene, not for people. Models of our own
   drone game (`guidosoonius-dotcom/dronegame`, made with Higgsfield: passers-by, boats, birds) may be reused:
   dressed for 1940–1945 by `assets/dronegame/dress.py` and listed in `assets/dronegame.json` (tested). No other
   third-party model downloads. Budget: <= 250 KB per GLB after `gltf-transform optimize`,
   <= 1.5 MB of 3D per minigame (the models that minigame loads; `npm run assets` checks the whole kit against 3 MB). Keep model materials simple (base color only): `canal/flatten.ts` bakes them to vertex
   colours and the shader (`canal/surface.ts`) lays the material library over them. Image textures are
   allowed only for what Higgsfield made: backdrops (also cut out, like the far bank of the river), ground, the
   material library and its heights, plants and leaves, rooms behind the windows, flames and smoke
   (`public/img/<minigame>/*.webp`, `public/img/kit/*.webp`, <= 250 KB each, made by `assets/textures/*.py`
   from `assets/textures/bron/`, never presented as archive photographs), and for the folds of the clothes
   (`public/img/people/*.webp`, worked out by `assets/blender/cloth.py`, worn through `canal/cloth.ts`; run it again when a figure's GLB changes). Props use `build(bevel=...)` for rounded, smooth
   edges; big architecture stays unbevelled. Lighting is designed in R3F, not in Blender.
   Exception, the people: each character starts from a sheet (`docs/characters/*.webp`), is lifted to a
   textured mesh and rigged with Higgsfield (originals in `assets/characters/`) and is then made
   phone-sized by `assets/blender/_figure.py` (hidden layers under a coat out, decimate, small holes closed, 512 px WebP texture, shared skeleton and
   clips). Original characters only, never a real person. In the game they are `canal/Figure.ts`
   (skinned mesh, clips, two-bone reach) with hand-made poses in `canal/poses.ts`.
4. Mount the canvas only in the minigame view (always through `canal/GameCanvas.tsx`, with memoised
   children so the HUD never re-renders the scene); dispose on exit. Preload the minigame chunk
   while the dossier is open. Resolution is adaptive (`TUNING.gfx.dpr*`: starts at 1.5, max 2).
   Keep the number of lights constant during play (a change recompiles every shader). Measured budget per frame (shadow pass included):
   about 200 draw calls and 270k triangles for the bicycle street, the heaviest scene; keep new
   work inside that (the kit is at 2817 of 3000 KB, De rit at 1535 of its 1536; `scripts/slim-glb.cjs` packs every model), and keep architecture models unbevelled (bevels multiply triangles by ~8). Shadows: one 1024 moon map that follows the player
   plus one per searchlight, all switchable in `TUNING.gfx`; no post-processing passes in the ordinary picture. One exception, for fast
   phones only (`settings.extra`, `TUNING.gfx.extra`): a glow (`canal/glow.ts`) and a real mirror (`canal/real.ts`),
   drawn by `canal/paint.ts`, which asks the phone behind the curtain and keeps watch (`canal/quality.ts`). With both:
   at most about 400 draw calls and 500k triangles. The ordinary picture must not change by it, switching compiles no
   material again (`tests/extra.test.ts`), and what does not belong in the mirror goes on layer `UNMIRRORED`. The film
   look: vignette and grain in CSS with plain alpha only (no CSS `filter` or blend modes over the
   canvas: each costs a full-screen compositing pass), colour grade and split toning in the tone
   mapping (`Grade` in `GameCanvas`). Shared effects, reuse them: `canal/mirror.ts` (reflections from one
   baked strip), `canal/cards.ts` (instanced flames, smoke, halos, drops), `canal/air.ts` (low mist in every
   kit material), `canal/looks.ts` (surfaces per model), `canal/tiles.ts` (roofs, lead, fur: depth between the tiles), `useBeam` in `canal/Beam.tsx` (searchlight cones;
   pass `floor` above water), `canal/Contact.tsx` (the dark spot where wheels, hooves, feet and things touch the
   ground, all in one draw call: `<Contact />` last in the scene; footprints per model in `canal/contact.ts`). Every 3D game opens with one shot while the briefing is open (`canal/crane.ts`):
   clocks and dangers wait for it (`craning()`), the first input ends it (`wakeUp()`).
5. All movement and damping is frame-rate independent (`1 - Math.exp(-k * dt)`), never per-frame factors.
6. Gameplay numbers live in `src/game/tuning.ts`, never inline.
7. History: never present fiction as fact. Every factual claim and real name lives in
   `src/data/sources.ts` with a source and a `verified: boolean`. Unverified facts are shown in
   every build, visibly marked (dotted line and ?) with their source one tap away. `verified: true` only when two reliable
   sources by different makers each say the whole claim and were read (`refs`, counted by `voicesOf`, tested); otherwise
   split or trim it. How, what is open and what sources contradict: `docs/research/feitencontrole.md`. No generated "archive photos": use `ArchivePlaceholder`
   until a licensed scan exists. Exception: a real photo whose rights are arranged may also be shown
   coloured in and briefly moved with AI (`mirror/ArchiveFilm.tsx`), labelled as such on the picture,
   with the original one tap away and a still under "minder beweging" (`public/video/*.mp4`, <= 1.5 MB).
8. Chapter 3 (Oosthaven 31) has no score, timer, failure state or modifiers.
9. No game over: failing a minigame changes the story outcome, it never blocks progress. Nor does a download that
   fails or a phone without 3D (`ui/Mishap.tsx`, `game/without.ts`). Ask for every file of a 3D scene with `asset()`
   (`lib/asset.ts`): phones keep old copies.
10. Accessibility: `prefers-reduced-motion`, no flashing above 3 Hz, contrast 4.5:1,
    text scalable (write font sizes as `text-[length:calc(Npx*var(--ts,1))]`, N >= 11; no
    `maximumScale`), every audio cue also visual. iOS has no `navigator.vibrate`. Every 3D
    minigame has a `PauseLayer`; players never see placeholders (dev and preview only). Whatever hangs at the
   bottom of a screen scrolls when large text makes it taller than the phone (`ui/OverScene.tsx` over 3D).

## Working style (token-efficient)
- One milestone per session; finish its acceptance checks, commit, stop.
- Edit files, do not regenerate them. Keep components < 250 lines.
- Verify UI with one Playwright screenshot at 390x844 (deviceScaleFactor 1) and look at it.
- Verify Blender assets with one low-res EEVEE render (480x270, 8 samples) and look at it.
- Use the installed skills when relevant: `prototype-fast`, `game-feel`, `camera-systems`,
  `threejs-*`, `audio-design`, `game-ui-ux`, `dialogue-systems`, `save-systems`.

## Where things are
- Content: `src/data/chapters.ts`, side stories `src/data/sides.ts` (puzzles in
  `src/components/puzzles/*`, desk and rooms logic in `src/game/bureau.ts` and `src/game/rooms.ts`, all places in `src/data/places.ts`), facts `src/data/sources.ts` (plus `facts-sporen.ts`, `facts-natura.ts`, `facts-verzet.ts`, `facts-schooltje.ts`; their sources `refs.ts`, where these disagree `disputes.ts`, the residents of Oosthaven 31 `names.ts`), choices and echoes `src/game/choices.ts`.
- Screens: `src/components/screens/*`; chapter 1 puzzle `src/components/packing/*`;
  Nachtvaart `src/components/canal/*`, Over de daken `src/components/rooftop/*`, Vluchtspoor
  `src/components/bike/*`
  (each a pure `sim.ts` tested by a bot; shared model helpers in `canal/Kit.tsx`, lighting in
  `canal/Night.tsx`, generated sky plus environment map in `canal/Sky.tsx`).
- Materials and pictures in 3D: `canal/library.ts` (load), `surface.ts` (shader), `panes.ts` (windows),
  `Plants.tsx`, `foliage.ts`; people `Figure.ts`, `moves.ts`, `cycling.ts`; the river behind the lock
  `canal/River.tsx`, `outro.ts`; everybody in the street of Vluchtspoor `bike/stage.ts` (steps `folk.ts`, `crowd.ts`, `cast.ts`),
  its end shots `bike/arrive.ts`, the shelter door `door.ts`; the horse of De rit has no clips, its gait is worked out (`ride/gait.ts`, `legs.ts`); who asks for a sack and what they do with it `ride/gift.ts`, `Askers.tsx`; the camera that comes down to them and to the soldier's count `ride/closeUp.ts`; the end `ride/arrive.ts`, `MillYard.tsx`; the rules of Over de daken `rooftop/steer.ts`, `light.ts`, `street.ts`, `kees.ts` (what lies where: `course.ts`),
  its people have no clips either (`rooftop/moves/`: poses worked out, every foot stays where it stands), its two lamps change roles (`RoofLights.tsx`); the end
  `rooftop/arrive.ts`, `finale.ts`, `PrintShop.tsx` (the shop behind the skylight is a picture in a shader, `pane.ts`). Cards over 3D: `ui/Briefing.tsx`, `ui/Spotted.tsx`, `ui/Earned.tsx` (stars).
- Difficulty: `tests/players.ts` plays every 3D game at four levels; run `tests/players.test.ts` after a change in
  `tuning.ts`. Bots are not people. `tests/rate.test.ts` checks that a ride is the same at 30 and at 144 pictures a second.
- State of the work: `docs/progress.md`; why things are the way they are: `docs/decisions.md`.

## Commands
- `npm run dev` / `npm run build` / `npm test` / `npm run test:e2e` (needs a build first)
- `npm run assets [-- name]` — runs every `assets/blender/build_*.py` (or one) and packs the GLBs.
