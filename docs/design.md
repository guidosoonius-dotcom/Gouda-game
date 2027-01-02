# Koerier aan de Gouwe — ontwerpdocument v2

> Herziening van het master-GDD v1. Alle feiten, namen, datums en aantallen staan als
> **[te verifiëren]** tot ze zijn gecontroleerd (Streekarchief Midden-Holland, Joods Monument,
> Oorlogsbronnen, Stichting Stolpersteine Gouda). Concept-beelden: `docs/concept/`.
> Schermontwerpen (3 richtingen): zie de Design-canvas "Koerier aan de Gouwe – schermontwerpen".

## 1. Kern

- **Doelgroep:** 12+ en algemeen publiek. Speelbaar op locatie (wandeling door Gouda) én thuis.
- **Speelduur:** ±10–15 min per hoofdstuk, 60–75 min totaal; wandelroute [afstand te meten].
- **Belofte:** *Jij was erbij.* Zes dagen in Gouda, 1940–1945. Je maakt keuzes zonder goed
  antwoord, en daarna laat de Historische Spiegel zien wat er echt gebeurde.
- **Toon:** spannend in de minigames, stil en eerlijk in de Spiegel. Geen heldenverhaal waarin
  iedereen in het verzet zat: de omstanders en de grenzen van wat je kon doen horen erbij.

## 2. Wat het spel meeslepender maakt

1. **Eén rode draad met terugkerende personages.** De speler is een jonge koerier. Kees (14,
   zoon van drukker Hendrik) en Marie (schippersdochter) komen in latere hoofdstukken terug;
   hoe hangt af van jouw keuzes.
2. **Keuzes met echo.** Elke keuze zet een vlag. Elk volgend hoofdstuk leest minstens één eerdere
   vlag (een zin, wie er aanwezig is, een voorwerp in je tas, een andere route). Geen keuze
   verandert de geschiedenis, wel jouw verhaal erin.
3. **De keuze bepaalt de gameplay, niet andersom.** Geen "zwaar of licht"-stats meer: wie Marie's
   broer meeneemt, heeft een zwaardere en luidere boot, maar ook een tweede roeier.
4. **De plek speelt mee (locatiemodus).** Per locatie een *anker*: een echt detail dat je ter
   plekke moet zoeken (een jaartal in een gevel, de kisten in de kerk, de Stolpersteine). In
   thuismodus vervangt een foto het anker.
5. **Tijd voelt echt.** In locatiemodus loopt de klok van het hoofdstuk mee met echte minuten
   (gecomprimeerd in de minigame). "Acht minuten voor spertijd" betekent dan iets.
6. **Geluid draagt de sfeer.** Per hoofdstuk een ambient-laag (regen op dakpannen, water tegen de
   kade, sirenes), ingesproken sleutelzinnen in het Nederlands, de klokken van de Sint-Jan als
   terugkerend motief. Koptelefoon aanbevolen.
7. **De koerierstas als archief.** Beloningen zijn echte bronnen (scans van verzetsbladen,
   brieven, foto's), geen punten. De tas groeit tot een klein museum.
8. **Geen game over.** Mislukken verandert de afloop, nooit de voortgang.
9. **Een epiloog.** Mei 1945 op de Markt: wie er nog zijn, hangt van je keuzes af. Je schrijft een
   korte *brief aan later*. Optioneel: anoniem zien hoe andere spelers kozen (bruikbaar in de klas).

## 3. Structuur en schermen

`SPLASH → KAART → DOSSIER (scène, anker, dilemma) → MINIGAME of PUZZEL → SPIEGEL → KAART`

- **Kaart:** volgend adres, afstand (locatie) of direct tikken (thuis), voortgang 1940–1945.
- **Dossier:** scène, archieffoto-vergelijker (1940-heden), dilemma.
- **Spiegel:** "Jouw verhaal" (fictie, zo gelabeld) naast "Wat echt gebeurde" (bronnen).
- **Koerierstas:** verzamelde bronnen, brieven en de vlaggen van je keuzes.

Visuele richting: **v2 · gecombineerd** (zie de canvas): filmische scènes (Nachtlicht) met
papieren archiefkaarten en briefjes (Archief) en de Spiegel als krant (Illegale Pers).
- **Kaart:** de plattegrond van Joan Blaeu (1649/1652, publiek domein, `docs/concept/kaart/`) als
  nachtversie; een dwalende lantaarn toont de kleurversie rond het actieve adres. Pins zijn lakzegels.
  Het station ligt buiten de kaart van 1649 en krijgt een randmarkering. In de app georefereren
  met controlepunten (de kaart is niet op het noorden gericht).
- **Typografie:** IM Fell DW Pica (titels, 17e-eeuwse Hollandse types), Newsreader (lopende tekst),
  Archivo Narrow (labels/knoppen), Special Elite (getypte berichten), Stardos Stencil (stempels).
  Geen afgeronde pillen: rechthoekige knoppen, tabs met onderstreping, kaartjes en strookjes.
- **Beweging:** traag en betekenisvol (lantaarn, zoeklicht, mist, typecursor, stempel); alles uit
  bij `prefers-reduced-motion`.

Kleurtokens v1 blijven geldig (`night-slate #14181D`, `canal-deep #1C252C`, `parchment #EAE3D2`,
`stamp-ink #23272A`, `wax-red #9E2A2B`, `ochre #D99B26`).

## 4. Hoofdstukken

### 1 · De Kisten van Sint-Jan — 14 mei 1940
- **Locatie:** Sint-Janskerk, zuidzijde. **Anker:** [de opslagkisten in de kerk, te verifiëren].
- **Spel (2D):** Glas inpakken: sleep scherven in stro en vergrendel de kisten voordat de
  schokgolf van [Rotterdam, te verifiëren] de ramen laat trillen.
- **Dilemma:** Een jonge student wil vluchten en heeft het enige reservedoorgangsbewijs van de
  kerkvoogdij nodig, dat ook bestemd is voor het transport van de glazen.
  A: *Geef het aan de student.* B: *Bewaar het voor de glazen.*
- **Echo:** A → in hoofdstuk 4 zit een kaart uit Engeland in je tas. B → Willem vertrouwt je;
  in hoofdstuk 2 kent hij een veiligere route.
- **Spiegel:** De Goudse Glazen en hun opslag [te verifiëren]; Leo Vroman [te verifiëren].

### 2 · Drukinkt in het Donker — november 1942
- **Locatie:** De Waag / Markt. **Anker:** [detail aan de gevel van de Waag].
- **Spel (3D):** *Over de daken*, sluipen in het donker en één sprint (zie §5.1).
- **Dilemma:** Kees (14) wil mee als uitkijk. A: *Hij gaat mee* (ziet patrouilles eerder, maar
  is langzamer en jouw verantwoordelijkheid). B: *Je gaat alleen.*
- **Echo:** Kees komt terug in hoofdstuk 5, als koerier (A) of als boze jongen die je niet
  vertrouwt (B). In beide gevallen helpt hij.
- **Spiegel:** De Goudse illegale pers [titels en drukkers te verifiëren].

### 3 · Stille Getuigen aan de Oosthaven — voorjaar 1943
- **Locatie:** Oosthaven 31. **Anker:** de Stolpersteine voor de deur.
- **Vorm:** *Getuigenis*, zonder score, timer, faalstaat of modifier. Je loopt met Johanna mee,
  je luistert, je kijkt. Een bewoner geeft je een brief voor familie; die zit in je tas.
- **Interactie:** foto-vergelijker; tik op een steen voor een levensverhaal; *houd vast voor een
  moment stilte*.
- **Spiegel:** het tehuis, de ontruiming en de bewoners [alle namen, datum en aantallen te
  verifiëren via Joods Monument]. De brief: wat ermee gebeurde [fictie, als zodanig gelabeld].

### 4 · Nachtvaart naar de Havensluis — oktober 1944
- **Locatie:** Havensluis. **Anker:** [de sluisdeuren].
- **Spel (3D):** *Nachtvaart*, roeien en verstoppen (zie §5.2).
- **Dilemma:** Marie's broer (17) is opgeroepen voor de Arbeitseinsatz en wil mee. A: *Neem hem
  mee* (boot zwaarder en luider, maar hij roeit mee). B: *Laat hem achter* (hij moet zelf een
  onderduikadres vinden).
- **Echo:** A → hij staat in de epiloog op de Markt. B → [open, epiloog-variant].
- **Spiegel:** sluizen, plassengebied en vervoer van onderduikers [te verifiëren].

### 5 · Vluchtspoor bij het Station — 26 november 1944
- **Locatie:** Stationsplein. **Anker:** [gedenkteken of plaquette, te verifiëren].
- **Spel (3D):** *Vluchtspoor*, mensen naar de schuilkelder leiden (zie §5.3).
- **Dilemma (midden in het spel):** Een man roept dat zijn vrouw nog onder het puin ligt.
  A: *Help zoeken* (Gerrit brengt de groep, de level wordt een zoekactie). B: *Breng de groep
  eerst* (de man blijft achter).
- **Spiegel:** het bombardement en het Sint Jozef Paviljoen [slachtoffers en tijd te
  verifiëren]. Toon de namen alleen na verificatie en met zorg.

### Epiloog · Mei 1945
- **Locatie:** Markt. Bevrijding van Gouda [datum te verifiëren]. Wie er staan, hangt af van je
  vlaggen. *Brief aan later.* Overzicht van je vijf keuzes, naast hoe anderen kozen (optioneel).

## 5. Minigames

Alle getallen staan in `src/game/tuning.ts` en worden pas vastgezet na een speeltest.
Beweging en demping zijn frame-onafhankelijk.

### 5.1 Over de daken (H2)
- 3D, camera vlak achter de koerier. Eén duim, overal op het scherm: een klein stukje slepen is sluipen, ver is rennen, loslaten is wegduiken. Rennend spring je over een
  steeg; sluipend stop je aan de rand.
- Per dak een keuze: over de **nok** (snel, zichtbaar), in het **donker** eronder (trager, losse pannen) of door de **goot** (onzichtbaar, vlak boven de patrouille).
- **Geluid** lokt het zoeklicht en de patrouille: rennen, een losse pan, duiven. Wie stil ligt, laat het gevaar voorbijgaan. Gezien worden is niet meteen af: je kunt nog weg uit het licht.
- Met Kees: hij gaat voorop en trekt je op bij de breedste steeg, maar twee maken meer lawaai. Alleen is stiller, maar dan moet je klimmen of de ladder zoeken.
- Slot: de overvalwagen rijdt de straat in en het laatste stuk is rennen. Drie keer gezien of te laat: het verhaal gaat anders verder (geen game over).

### 5.2 Nachtvaart (H4)
- Isometrisch. LINKS en RECHTS roeien en sturen; beide vasthouden remt en duikt.
- **Lawaai** stijgt per slag en daalt over tijd. **Dekking door geluid:** als de klokken van de
  Sint-Jan slaan of de wind aanwakkert, tellen slagen niet mee. Dat zijn de momenten om door te
  roeien. Riet verbergt de boot.
- Met Marie's broer: zwaarder en luider, maar alternerend roeien geeft extra kracht.
- Doel: de sluis. Betrapt: de wacht roept, terug naar het laatste riet.

### 5.3 Vluchtspoor (H5)
- Isometrisch. Sturen met een pad, de bel trekt groepjes aan in een volgketting.
- Het dilemma splitst de level (zoeken of escorteren).
- Loopt de tijd op, dan neemt Gerrit het over; het verhaal registreert hoeveel mensen veilig zijn.

## 6. Techniek (aanvullingen op `CLAUDE.md`)

- **Opslag:** Zustand persist naar `localStorage`. iOS Safari wist die na ±7 dagen zonder bezoek;
  bied daarom "Zet op beginscherm" (PWA) aan en toon een herstelcode voor de voortgang.
- **GPS:** HTTPS, toestemming na een uitleg-scherm, `watchPosition` alleen op de kaart,
  ontgrendelen binnen 30 m én een handmatige "Ik ben er"-knop als GPS-terugval.
- **Veiligheid:** minigames nooit tijdens het lopen (blokkeren bij snelheid > 1 m/s);
  waarschuwing bij grachten en verkeer.
- **Prestaties:** doel 60 fps op iPhone 12; minder dan 100 draw calls en minder dan 150k driehoeken per scène.

## 7. Blender-pijplijn

- `assets/blender/build_<asset>.py`: één script per asset, parametrisch (bijvoorbeeld
  gevelbreedte, aantal treden). Kit: trapgevel (5 varianten), dakvlak met pannen,
  schoorsteen, kademuur, rietpluim, ophaalbrug, sluisdeur, schouw, fiets, puin, zandzakken.
- Stijl: low-poly, vlakke kleuren, ingebakken AO in vertexkleuren. Herkenbare gebouwen
  (Sint-Jan, Stadhuis) als silhouet-kaart in mist, voorgerenderd naar WebP.
- `npm run assets`: Blender headless, export GLB, `gltf-transform optimize` (meshopt, WebP),
  budgetcontrole. Elke asset krijgt één voorbeeldrender als QA.
- De Higgsfield-beelden in `docs/concept/` zijn het **doel-gevoel** (licht, kleur, sfeer), niet de
  camera: de minigames blijven isometrisch of 2.5D.

## 8. Bronnen en verificatie

`src/data/sources.ts` bevat per feit: tekst, bron, URL of inventarisnummer, `verified`.
Een inhoudelijke check door een historicus of het Streekarchief gebeurt vóór publicatie.
Archieffoto's alleen met licentie; tot die er is, gebruik je `ArchivePlaceholder`.
