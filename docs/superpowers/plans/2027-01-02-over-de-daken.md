# Over de daken, stap 2: het nieuwe spel — bouwplan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.
> Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Hoofdstuk 2 wordt een sluipspel: met één duim zelf je weg over de daken kiezen, terwijl licht en laarzen op je
geluid afkomen, met één sprint aan het slot.

**Architecture:** De regels blijven een pure simulatie (`sim.ts`), maar het lichaam daarin is nu de `Courier` uit stap 1:
waar die staat, hoe laag en hoe snel, is wat licht en patrouille zien en horen. Hoogten, dakkapellen en schoorstenen staan
één keer in `layout.ts` en gelden voor beeld én regels; het donker is de echte schaduw van de nok. Het beeld leest de
simulatie alleen uit.

**Tech Stack:** TypeScript, three/R3F, vitest, Playwright, Blender (`bpy`) voor de overvalwagen.

**Spec:** `docs/superpowers/specs/2027-01-02-over-de-daken-design.md`

## Global Constraints
- Regels van `CLAUDE.md`: Nederlandse tekst, Engelse code, componenten < 250 regels, getallen in `tuning.ts`, beweging per
  seconde, vast aantal lampen, ± 200 tekenopdrachten en 270k driehoeken, kit ≤ 3000 KB, ≤ 1,5 MB 3D per spel.
- Geen Higgsfield-credits. Niet naar main zonder ja van de gebruiker.
- Blijft: `ongezien` / `gezien` / `telaat`, hun krant, sterren en slotbeelden; Willems sleutel (twee daken verder); nooit
  "af"; pauzelaag; alles wat je hoort is ook te zien; "minder beweging"; bediening met één knop; hulpmodus.

## Review Focus
1. Duim loslaten, scherm vergrendelen of pauze midden in een sprong: de koerier komt neer en blijft liggen; niets loopt door.
2. Stilzitten of terug naar het begin slepen: geen vastloper, de klok maakt er een einde aan (`telaat`).
3. Tegen een dakkapel, schoorsteen of dakrand blijven duwen: eromheen of stoppen, nooit erdoor of eraf.
4. Een steeg die hier te hoog of te breed is: stoppen aan de rand, met de reden in beeld.
5. Kees kan niet achterblijven of vastzitten: hij is er weer vóór het slotbeeld.

## Task 1: de daken (baan, hoogten, obstakels)
**Files:** Create `src/components/rooftop/course.ts`; Modify `layout.ts`, `props.ts`; Test `tests/roof-layout.test.ts`.

**Interfaces (Produces):** `course.ts`: `CHIMNEYS: number[]`, `ALLEYS: {from,to}[]`, `TOWERS`, `BIRDS: {x,dz,n}[]`,
`TILES: {x,dz}[]`, `LADDER {alley,dz}`, `WIDE` (index van de breedste steeg). `layout.ts`: `HOUSES`, `houseAt`, `ridgeAt`,
`roofAt(x,dz)`, `height(x,z)` (nok, pannen, goot, plat dak, ladder; −20 waar niets is), `floorOf(x)` → `{flat, max}` (hoe ver
je naar de straat kunt), `BLOCKS` (dakkapellen, dakraampjes, pijpen, schoorstenen als `{x0,x1,d0,d1}`), `GUTTER` (dz).

- [ ] Tests: huizen in één blok zijn van dezelfde soort en schelen ≤ 0,35 m; alle drie de soorten komen voor; de breedste
  steeg is ≥ 3,2 m, de andere ≤ 2,4 m; de ladder ligt aan beide kanten binnen 0,15 m van het dak; geen losse pan, duif of
  ladder in een blok; op elk dak is er boven én onder elke dakkapel ≥ 0,7 m ruimte; bij elke steeg is er een hoogte op het
  dak waar je eroverheen kunt (≤ 0,75 m omhoog).
- [ ] Falen zien, bouwen, slagen. Commit.

## Task 2: licht, geluid en straat als regels
**Files:** Create `light.ts`, `street.ts`; Test `tests/roof-danger.test.ts`.

**Interfaces:** `Light {x, mode: "sweep"|"go"|"look"|"lock", …}`, `createLight(i)`, `stepLight(l, me, dt)`, `hears(l, x)`,
`litBy(l, body: {x,z,tall}) → 0..1`; `Patrol {x, mode: "walk"|"halt"|"shine", torch}`, `createPatrol(x)`, `stepPatrol`,
`patrolHears(p, x, dz, noise) → boolean`, `torchOn(p, body) → 0..1`; `tallOf(courier) → m`.

- [ ] Tests: op de nok in de bundel ben je te zien, op een steil dak 1,8 m eronder gehurkt niet; op een laag dak pas bij
  de goot; op een plat dak alleen in de schaduw van een schoorsteen niet; een hard geluid haalt het licht binnen 3 s naar
  die plek en na ≤ 5 s stilte gaat het verder; een patrouille onder je staat stil bij een stap op het zink en loopt door na
  stilte; wie stil in de goot hurkt wordt door de zaklamp niet gezien, wie loopt wel.
- [ ] Falen zien, bouwen, slagen. Commit.

## Task 3: sturen, springen en de simulatie
**Files:** Create `steer.ts`, `kees.ts`; Rewrite `sim.ts`; Modify `moves/courier.ts`, `moves/ground.ts` (sprong op elke
hoogte, trekhulp), `src/game/tuning.ts` (`rooftop`, `assist.rooftop`), `src/game/assist.ts` blijft; Test
`tests/rooftop.test.ts`, `tests/roof-moves.test.ts`, `tests/rate.test.ts`, `tests/music.test.ts`, `tests/round2.test.ts`.

**Interfaces:** `RoofInput {ahead: −1..1, side: −1..1}` (side > 0 = naar de straat); `steer(s, input) → {want, jump?}`;
`createRoof(kees, start)`, `stepRoof(s, input, dt) → RoofEvent[]`, `roofDanger(s)`, `autoInput(s, go)` (één knop);
`RoofSim {status, t, x, z, me: Courier, kees: Kees|null, lights, patrol, noise, seen, caught, timeLeft, raid, birds, tiles,
outcome, end}`; `RoofEvent.type`: `step jump land catch top slip tile birds heard halt shine seen hide raid done`.

- [ ] Tests: klein slepen sluipt (≤ 1,7 m/s, gehurkt), ver slepen rent (≥ 4 m/s op de nok), loslaten staat stil binnen 1 s;
  op de nok sneller dan op de pannen, op de pannen sneller dan in de goot; rennend op een steeg af: erover; sluipend: stil
  aan de rand; te hoog of te breed: stil aan de rand; breedste steeg: alleen hangen ≥ 2 s, met Kees ≤ 1,4 s, ladder zonder
  lawaai; rennen over een losse pan: uitglijden, sluipen: niet; duiven vliegen op voor wie rent, niet voor wie op 1,2 m
  langs sluipt; 1,5 s vol in het licht staan: gezien (1×), 3× gezien: `telaat`; de overvalwagen komt en wie dan sluipt is
  te laat, wie rent niet; niets doen: `telaat` op de klok; zelfde invoer bij 30 en 144 beelden: zelfde plek; de punten 1–5
  van Review Focus.
- [ ] Falen zien, bouwen, slagen. Commit.

## Task 4: testspelers en de moeilijkheid
**Files:** Modify `tests/players.ts`, `tests/players.test.ts`, `tuning.ts`.

- [ ] Spelers: `tikker` (rent altijd door), `wachter` (kort rennen, lang wachten, kijkt niet), `beginner`, `gemiddeld`,
  `goed`; elk met een vaste weg (`nok`, `kant`, `goot`) of `zelf`. Beloftes: `tikker` en `wachter` ongezien < 5%; `beginner`
  die zelf kiest `telaat` < 15% en ≥ 2 sterren ≥ 80%; `goed` ongezien ≥ 60%; elke weg is voor minstens één speler de beste
  (meeste sterren, bij gelijk de snelste); een rit duurt 45–110 s; met Kees is `gemiddeld` niet slechter dan zonder.
- [ ] Falen zien, getallen bijstellen, slagen. Commit.

## Task 5: het beeld (koerier, Kees, camera, besturing, HUD)
**Files:** Rewrite `RoofActors.tsx`, `RoofHud.tsx`, `RoofLoop.tsx`, `RoofGame.tsx`; Create `RoofCamera.tsx`, `Drag.tsx`;
Modify `RoofWorld.tsx`, `heroLight.ts`, `arrive.ts`, `finale.ts`, `HendrikKnows.tsx`, `tests/roof-end.test.ts`.

- [ ] Slepen over het hele scherm met ring (binnen: sluipen, buiten: rennen), pijltjes en spatie, één knop = vasthouden.
  Camera 5 à 6 m achter de koerier. HUD: klok, geluid, licht op je, één regel tekst. Slotbeelden sluiten aan op waar de
  koerier is. Tests van de slotbeelden blijven gelden.
- [ ] Schermafdrukken per dak op 390 × 844 bekijken. Commit.

## Task 6: wat je hoort en ziet
**Files:** Create `Marks.tsx` (geluidsringen, losse pannen, duiven), `Street.tsx` (patrouille, zaklamp, overvalwagen),
`assets/blender/build_overvalwagen.py`; Modify `RoofLife.tsx`, `lib/nightSound.ts`, `Kit.tsx`.

- [ ] Ringen bij elke stap zo groot als het geluid; bundel strijkt over je heen; laarzen hoorbaar en in de HUD; wagen met
  afgeplakte koplampen; ladder over de breedste steeg. Budget meten. Commit.

## Task 7: verhaal, controle, bewijs
**Files:** Modify `src/data/chapters.ts` (opdrachttekst), `docs/design.md`, `docs/progress.md`, `docs/decisions.md`,
`CLAUDE.md`, `scripts/roof-shots.cjs`, `scripts/e2e.cjs` zo nodig.

- [ ] Hele testreeks, `tsc`, build, e2e, tekenopdrachten/driehoeken/KB, schermafdrukken met grote letters en "minder
  beweging", een rit opnemen en beeld voor beeld bekijken, filmpje voor de gebruiker. Commit en push (werkbranch).
