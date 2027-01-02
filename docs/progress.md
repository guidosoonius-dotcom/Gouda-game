# Voortgang

Laatste update: 2 januari 2027 (zes hoofdstukken, zeven zijsporen en de epiloog speelbaar). Start: `npm install && npm run dev` → http://localhost:3000.
Kies "Speel thuis".

## Af
- **Over de daken is een nieuw spel (2 januari 2027):** sluipen met je hart in je keel, en aan het eind één sprint. Sleep over het hele scherm: een klein
  stukje is sluipen, ver is rennen, loslaten is wegduiken. Elk dak heeft een snelle weg waar ze je zien en een donkere die iets kost. Geluid lokt het zoeklicht, in de straat
  blijven de laarzen staan, en op het laatst rijdt de overvalwagen voor. Kees gaat voorop en trekt je op bij de breedste steeg. De bewegingen zijn zelf gemaakt
  (`src/components/rooftop/moves/`), zonder Higgsfield-credits. Gemeten: hoogstens 143 draw calls en 233k driehoeken; 914 KB 3D. Nog te doen: speeltest
  met echte kinderen, en luisteren op een echte telefoon.
- **Stof en pannen in plaats van plastic (2 januari 2027):** de vier hoofdfiguren (koerier, soldaat, man, vrouw) dragen kleren met plooien, naden en slijtage, in
  alle 3D-spellen; op de daken werpt elke pan schaduw op de volgende, met een eigen tint, mos en roet; ronde vorsten, lood met naden, een kat met
  een vacht, en een lagere, strakkere maan. Zonder Higgsfield-credits, en zonder extra driehoeken. Nog te doen: op een echte telefoon kijken of de daken soepel blijven.
- **Het Joodse schooltje, Carla en Mieke (27 december 2026):** de gedenkpagina van het zijspoor over de synagoge vertelt nu over de mensen die er hoorden:
  de klas van Ies Cohen, juf Carla Mogendorff, haar hartsvriendin Mieke Steensma die haar hielp, en Margarete Dieckhoff. Zes struikelstenen, 22 feiten, waarvan
  vijftien in twee bronnen (`src/data/facts-schooltje.ts`). Nog te doen: toestemming vragen voor de schoolfoto, en de herinneringen van Ies Cohen lezen.
- **Twee Goudse vrouwen in de krant (27 december 2026):** koerierster Hannie Sierink (hoofdstuk 2) en Christina van der Stam, die Joodse onderduikers hielp
  (hoofdstuk 6), met twaalf feiten waarvan acht in twee bronnen.
- **Alle bronnen nagelopen (27 december 2026):** 149 van de 245 feiten staan nu in minstens twee betrouwbare bronnen die los van elkaar zijn, en gelden als
  gecontroleerd. Drie echte fouten hersteld (het bioscoopverbod, het inleveren van de fietsen en de kaashandel), veel zinnen ingekort tot wat de bronnen zeggen, vier nieuwe
  kaarten ‘Bronnen verschillen’, en in hoofdstuk 3 de 64 namen van de bewoners. Wat er nog openstaat en wat het zou oplossen, met leestips:
  `docs/research/feitencontrole.md`. Nog te doen: de bladzijden uit het boek van Van Dam, en een historicus laten meelezen.
- **Extra grafische stand voor snelle telefoons (26 december 2026):** lampen, zoeklichten en vuur gloeien, en water, plassen en
  natte klinkers spiegelen wat er echt staat en beweegt. In te stellen onder Beeld (automatisch, aan, uit); bij automatisch merkt het
  spel zelf of de telefoon het aankan, en stapt het terug als het te traag of te warm wordt. Op andere telefoons bleef het beeld
  gelijk. Nog te doen: op echte telefoons kijken of automatisch goed kiest.
- **Hoofdstuk 4 heet nu ‘Nachtvaart naar de Havensluis’**, naar de sluis waar het over gaat.
- **Beeld op het niveau van de dronegame, en alles kritisch gespeeld (25 december 2026):** materialen uit
  Higgsfield-foto's met echt reliëf, kamers achter de ramen, riet en bomen uit uitsnedes, vuur en rook uit een
  filmpje; voorbijgangers, fietsers, boten en watervogels uit de eigen dronegame, aangekleed voor 1940–1945; een
  openingsshot per spel; De rit in lage winterzon; achter de Havensluis de Hollandse IJssel, met sluisdeuren die op
  een kier gaan en een boot die echt wegvaart (of, na een omweg, van opzij de rivier op komt); De rit eindigt op het erf van de molen, met een paard dat in een
  lamoen loopt en echt stapt en draaft; geef je onderweg een zak weg, dan zie je wat ermee gebeurt; wie erom vraagt en de soldaat die telt zie je van dichtbij. Onder wielen, hoeven en voeten ligt schaduw, ook in de schaduw van een
  huis; de soldaat bij de brug telt echt langs de zakken. Vluchtspoor eindigt bij een schuilkelder met een echte deur
  en trap, met een slotbeeld per afloop, en de man van het ingestorte huis is er nu ook te zien. Over de daken eindigt bij het
  dakraam van de drukkerij (drie tikken, en Hendrik kijkt op van de pers), erdoorheen, of in de steeg bij de achterdeur.
  Hoefslag, wielen, vuur, riemen en dakpannen klinken mee met het beeld.
  Bestand tegen slecht bereik, oude bestanden in het geheugen en een telefoon zonder 3D: er is altijd een
  Nederlandse uitweg. Een telefoon op zijn kant krijgt een verzoek om hem rechtop te zetten en de klok wacht.
  Moeilijkheid bijgesteld met gesimuleerde spelers, sterren en ‘Nog een keer’ aan het eind van elk spel en elke
  puzzel, trillen (uit te zetten). Kleine telefoon met grote letters: alles past of scrollt, ook de kolommen van de
  krant. Elk spel speelt op elke telefoon even snel (getest van 30 tot 144 beelden per seconde). Zie decisions.md.
  Nog te doen: speeltest met echte kinderen op een echte telefoon.
- **Grafische ronde en nalooptocht (21 december 2026):** water met spiegelingen, vuur en rook uit shaders, natte
  daken en klinkers, lage mist, zachte zoeklichten, De rit in februari; daarna alle schermen, puzzels en
  spelschermen nagekeken op drie formaten (zie decisions.md). Nog te doen: speeltest met echte kinderen op een
  echte telefoon (beeldsnelheid is hier alleen in draw calls en driehoeken gemeten).
- **Polyfork WO2-props (20 december 2026):** slagboom (draait open), schilderhuisje, zandzakken,
  prikkeldraad, zijspan en aanplakbord bij de wachtpost in De rit; verduisterde lantaarns, aanplakborden,
  zandzakken bij de schuilkelder en een zijspan in Vluchtspoor; zandzakken, prikkeldraad, schilderhuisje
  en aanplakbord bij de brug in Nachtvaart. Overgeschilderd naar veldgrijs (aanname, zie decisions.md).
  Geluid in De rit voor kuilen, stoten en het kraken van het touw (`lib/rideSound.ts`).
- **Hoofdstuk 6, De rit (december 2026):** paard en wagen met 40 zakken graan van Boskoop naar de molen,
  overdag, isometrische camera (`src/components/ride/*`, pure `sim.ts` met bot-tests). Sturen met een
  sleepstrook, inhouden met een knop; keien, kuilen en de brug laten de lading schuiven. Twee vragen
  langs de weg (geef je een zak?), een telling bij de wachtpost, drie aflopen (klopt, opgeschreven,
  ingehouden), krant No. 6 en epiloog-echo's. Intern id 7, getoond als 6. Herstelcode versie 8.
  Gemeten: 56 draw calls, 106k driehoeken. Wandelstop Lage Gouwe 30 (aanname, gemarkeerd). Higgsfield-
  texturen voor gras, zand en planken; veren, rammelen en adem van het paard. Nog te doen: feiten over
  Natura verifiëren, `npm run archive` voor de foto van Lage Gouwe 30.
- **M0 Fundament:** Next.js 16 (App Router, TS), Tailwind v4-tokens, zelf-gehoste fonts, Zustand-store
  met persist, view-router, procedureel geluid (`src/lib/sound.ts`).
- **M1 Hoofdstuk 1 speelbaar:** titel → Blaeu-kaart (lantaarn, lakzegels, tijdlijn, archiefkaart) →
  dossier (getypt briefje, toen-en-nu, opdracht) → pakpuzzel (2 kisten, schokgolven, Willem) →
  dilemma → krant "De Koerier" → koerierstas met herstelcode.
- **M2 Keuzesysteem:** `src/game/choices.ts` (keuzes, uitkomsten, echo's), herstelcode
  (`src/game/save.ts`), unittests.
- **M3 Blender-pijplijn:** `npm run assets` bouwt de modellen uit `assets/blender/build_*.py`. Zie `assets/blender/README.md`.
- **Nachtvaart aangekleed (sessie 2):** lagere camera de gracht in, 59 grachtenhuizen in drie
  geveltypes, bomen, meerpalen, aangemeerde bootjes, fietsen, vracht, wachtpost; drie soldaten met
  twee zoeklichten; wuivend riet, mist, drijvende bladeren, lichtkieren achter verduisterde ramen,
  kielzog, roeier en passagier die bewegen en wegduiken, omgevingsgeluid. 16 modellen, 254 KB.
- **M4 Nachtvaart, prototype:** pure simulatie (`src/components/canal/sim.ts`) met roeien, lawaai,
  zoeklicht, lichtband, riet en klokken; R3F-scène met de kit; HUD volgens ontwerp; drie aflopen
  (stil, gezien, omweg), geen game over. Een testbot vaart het parcours ongezien in 68 s.

- **Hoofdstuk 4 compleet (sessie 2):** dossier met echo van hoofdstuk 1, het dilemma over Jaap
  (vóór de vaart: neem je hem mee, dan roeit hij mee en is de boot zwaarder en luider), de vaart
  en krant No. 4 met zes varianten. Speelbare hoofdstukken mag je in elke volgorde openen zolang
  2, 3 en 5 nog in de maak zijn.

- **Hoofdstuk 2 compleet (sessie 2):** dossier, het dilemma over Kees (vóór de tocht), "Over de
  daken" en krant No. 2 met zes varianten. Eén duim: tik = ren naar de volgende schoorsteen,
  vasthouden = plat op de pannen. Twee zoeklichten op uitkijktorens, de klok naar acht uur.
  Met Kees: hij fluistert wanneer het veilig is, maar loopt achter je in het licht. Wie in
  hoofdstuk 1 het bewijs bewaarde, begint twee daken verder (Willems sleutel).

- **Hoofdstuk 3 compleet (sessie 2):** de getuigenis aan de Oosthaven. Geen spel, klok, keuze of
  score, en geen gegenereerd beeld. Vier stille momenten (gelabeld als verzonnen), daarna een
  gedenkblad in plaats van een krant: feiten uit het bronnenregister, de stenen met de namen van de
  bewoners (sinds 26 december 2026), en "houd vast voor een moment stilte".

- **Visuele verfijning (sessie 2):** alle rekwisieten en personages afgerond en glad, schaduwen
  van maan en zoeklichten, weerspiegelend water, procedurele texturen, vignet en filmkorrel.
  21 modellen, samen ongeveer 560 KB.

- **Hoofdstuk 5 compleet (sessie 3):** Vluchtspoor. Je fietst door een straat bij het station
  tijdens een luchtaanval: sturen om het puin, bellen zodat mensen achter je aan lopen, en weg
  blijven van het rode vlak waar een bom gaat vallen (anders stuift iedereen uiteen; niemand
  raakt in beeld gewond). Het dilemma komt midden in de rit: help je de man zoeken of breng je
  de groep eerst? Krant No. 5 met zes varianten. Kees fietst mee als je hem in hoofdstuk 2 meenam.
- **Epiloog (sessie 3):** mei 1945 op de Markt. Wie er staan hangt af van je vier keuzes; daarna
  je keuzes op een rij en een brief aan later (blijft op het toestel). Opent zodra alle
  vijf hoofdstukken gespeeld zijn.

- **Vluchtspoor drastisch verbeterd (sessie 3):** een straat met leven. Lucht, station en keien
  zijn met Higgsfield gegenereerd (`public/img/bike/`); de lucht is ook de weerspiegeling in de
  plassen. Gevels met kozijnen, lateien, regenpijpen, winkelpuien, luifels en beschadigde
  varianten (uitgeblazen ramen, roet, gebroken gevel); ramen gloeien door de branden. Rennende
  mensen, vliegtuigen met gedrein, sirene, vuur met rook, vonken en as, puin en stof bij elke
  inslag, een lage zon die lange schaduwen de straat in werpt. Camera lager, met lucht erboven.
  Gemeten: ± 200 draw calls en 250k driehoeken per beeld (schaduwlaag inbegrepen).

- **Nachtvaart en Over de daken dezelfde behandeling (sessie 3):** elk een gegenereerde nachtlucht
  (`public/img/canal/sky.webp`, `public/img/rooftop/sky.webp`) via het gedeelde `canal/Sky.tsx`;
  die lucht is ook de weerspiegeling in water en ruiten. Hier en daar licht achter de
  verduistering (`useWindowGlow`). Leven: eenden op de gracht die wegpeddelen voor de boot en
  soms kwaken, duiven op de nokken die klapwiekend opvliegen als de koerier aankomt, dunne
  kolenrook uit een deel van de schoorstenen. De nieuwe gevels zijn in beide scènes bekeken.
  Zoeklichten werpen alleen nog schaduw van wat ertoe doet (laag `SPOT_LAYER`: boot, riet, eenden,
  koeriers, schoorstenen), en de lange rijen langs de gracht worden per blok van 50 m
  weggelaten als ze buiten beeld zijn. Gemeten: vaart 186 draw calls en 240–262k driehoeken
  (was 374k), daken 55 calls en 145k (was 256k).

- **Echte personages (sessie 3):** koerier, soldaat, man en vrouw zijn vervangen door getextureerde
  figuren met een skelet (character sheets in `docs/characters/`). De koerier rent met een echte
  renbeweging, hurkt achter de schoorsteen en ligt plat; op de fiets volgen zijn voeten de
  trappers en houden zijn handen het stuur vast; in de schouw trekt hij aan de riemen. Soldaten
  lopen over de brug, roken en houden het zoeklicht vast; burgers lopen, rennen en duiken weg.
  Gemeten: fietsstraat 145 draw calls en 265–270k driehoeken (was 250k), vaart 255–278k, daken 160k.
  Nog niet gedaan: gezichten zijn van dichtbij vaag, er zijn geen kinderfiguren (een kind is een
  verkleinde volwassene), en Marie en Jaap hebben geen eigen model.

- **Over de daken afwisselender (sessie 3):** drie soorten daken (donkere pannen, steile rode
  pannen met hijsbalk, plat loodsdak achter een borstwering), hoogteverschillen tot 2,2 m tussen
  buren, en vijf stegen van 1,7 tot 2,4 m. De sprong over een steeg time je zelf met een
  springbalk: op tijd een schone sprong, te vroeg grijp je de rand, te laat blijf je aarzelend
  aan de rand staan. Hij loopt nu
  echt op de nok (zweefde eerst boven het dak). De Waag en De Zalm staan op de achtergrond, links
  vooruit over de Markt, naast de Sint-Jan. De camera gaat omhoog als een hoger dak het zicht
  dreigt te blokkeren. Gemeten: 54 draw calls en 143k driehoeken.
  Ontwikkelhulp: `/?roof=1&cam=wide` bekijkt de koerier van dichtbij vanaf de straatkant.

- **Locatiemodus (M8, sessie 3):** een hoofdstuk ontgrendelt binnen 30 m van het adres ("Je bent
  er"); verder dan dat staat er "Nog 1,4 km lopen" en blijft "Ik ben er al · zonder gps" als
  terugval; zonder gps of zonder meting werkt "Ik ben er" meteen. In een hoofdstuk (dossier en
  minigame) kijkt een loopdetector mee: boven 0,9 m/s over zes seconden, drie metingen achter
  elkaar, komt er een scherm "Blijf even staan" en wachten alle minigames en de klok van het
  inpakspel; na drie seconden stilstaan (of als de gps niets meer meldt, zoals iOS doet) gaat het
  weg. "Ik sta of zit stil" zet de blokkade negentig seconden uit (trein, bankje, gps die springt).
  De detector vraagt nooit zelf om toestemming: pas nadat de kaart ("meet") of een eerdere keer is
  toegestaan. PWA: manifest, lakzegel-icoon (gewoon, maskable, Apple), service worker die de
  pagina, modellen en beelden bewaart (werkt met slecht bereik) en een eenmalige tip "Zet op
  beginscherm" (Installeer-knop op Android, uitleg over Deel op iOS).
  Nog open voor M8: de ankers ter plekke (zie hieronder) en een veldtest met twee spelers.

- **Kaart beweegbaar (sessie 3):** de kaart sleep je met een vinger (met een beetje uitloop), zoom je met
  knijpen, de +/−-knoppen of het muiswiel (1× tot 2,6×); bij 1× staat de hele stad met alle vijf
  de adressen en het station in beeld. Een hoofdstuk kiezen laat de kaart er nog steeds naartoe
  glijden, en de knop met het vizier brengt je terug. Zegels houden hun grootte bij elke zoom, en
  een sleepbeweging die op een zegel begint kiest het hoofdstuk niet. Code: `map/useMapView.ts`.
  De kaart blijft de Blaeu-plattegrond (een kaart uit 1940 was niet te vinden: Wikimedia heeft
  niets tussen ± 1866 en nu voor Gouda, Topotijdreis, Delpher en Archive.org zijn vanuit de sessie
  geblokkeerd). Op verzoek staat het jaartal niet meer op de kaart, maar onder "Over dit spel"
  (titelscherm en koerierstas): wie het maakte, wat echt is en wat verzonnen, AI-beelden, privacy.

- **Vier zijsporen (sessie 3):** korte verhalen met een puzzel (geen 3D) op vier plekken in het
  centrum, met een okerkleurige ruit op de kaart. Ze zijn optioneel: ze zetten geen keuzes en
  houden de epiloog niet tegen. Het Weeshuis (april 1939, vanaf het begin open): veertig Joodse
  jongens uit Duitsland en Oostenrijk; koppel Duitse aan Nederlandse woorden met "Max" (verzonnen).
  Het Stadhuis (juni 1940, na hoofdstuk 1): burgemeester James weigert mee te werken en wordt
  opgepakt; in een verduisteringsbekendmaking spellen de beginletters HOUD MOED. De Synagoge
  (zomer 1943, na hoofdstuk 3): het wapen van Gouda met zes sterren, één valt eruit, zoals op de
  plaquette van Ralph Prins aan de Turfmarkt; daarna een gedenkblad, zonder score. De Markt
  (maart 1945, na hoofdstuk 5): Zweeds wittebrood, knip de geldige bonnen. Code: `data/sides.ts`,
  `data/places.ts`, `components/puzzles/*`. De herstelcode is versie 2 (vier bits erbij); oude
  codes werken nog. De coördinaten van hoofdstuk 1–3 zijn gecorrigeerd (Oosthaven 31 lag 250 m
  verkeerd); kaartposities volgen nu uit twee ijkpunten (stadhuis en Sint-Jan).

- **Stadhuis en Weeshuis als echte minigames (sessie 3):** ontworpen met de skills prototype-fast,
  puzzle, card-game en game-feel (één kernhandeling, regels die terugduwen, voelbare feedback).
  Het puzzeltje van eerst is nu de opwarmer (`warmup` in `sides.ts`). *Op het bureau*
  (`game/bureau.ts`, `data/bureau.ts`): de week van 3 tot 7 juni 1940; elke dag een verzonnen
  bevel. Vind de regel die niet klopt en stuur het zonder gevaar terug, laat het liggen (dag winst,
  argwaan omhoog) of teken. Elke dag komt er een gereedschap bij: de regels van 1937, een kalender
  van juni 1940, het adresboek met echte Goudse straten. De argwaan bepaalt uitkomst `side12.bode`
  (stil, lijstje, weg), die terugkomt bij de opdracht van hoofdstuk 4 en in de krant. *Het huis vult
  zich* (`game/rooms.ts`, `data/rooms.ts`): elke maand een kamer, één nieuw soort regel per keer
  (slaapzaal, koosjere keuken, klaslokaal, twee zalen), tik een naam en dan een plek; met stap
  terug, opnieuw, en een brief van Max tussen de kamers. Tests bewijzen dat elk niveau oplosbaar is.
  Herstelcode versie 3 (uitkomsten die later kwamen; oude codes werken nog).

- **3D-minigames sneller en vloeiender (sessie 3):** gemeten met `night-shots`-achtige scripts
  (draw calls, driehoeken, shaders, JS per frame, lange taken). Gevonden en verholpen: (1) de
  CSS-filmlaag (filter op de canvas, korrel en split-toning met blend modes) kostte elke frame extra
  beeldvullende compositing-passes: de kleurcorrectie zit nu in de tone mapping, korrel en gloed
  zijn gewone transparantie; (2) de HUD (10× per seconde) liet de hele 3D-scène in React opnieuw
  renderen: de scène is nu gememoïseerd in `canal/GameCanvas.tsx`; (3) `place()` maakte per
  aanroep nieuwe vectoren (afval voor de garbage collector, elke frame): nu hergebruikt; (4) daken
  en fietsstraat waren één groot instanced-blok zonder culling, ook in elke schaduwpass: nu in
  blokken van 48 m (daken 144k → 108k driehoeken, straat 272k → 224k); (5) acht puntlichten in de
  fietsstraat → vijf (drie vuurlichten die met de speler meegaan, één flits voor alle bommen);
  (6) shaders worden vooraf gecompileerd, ook van wat pas later verschijnt, en in productie zonder
  synchrone foutcontrole. Nieuw: adaptieve resolutie (start op 1,5, omhoog tot 2 als er ruimte is,
  omlaag tot 1 onder 50 fps). De camerabeving bij een inslag is vloeiend en valt weg bij
  ‘minder beweging’.

- **Eerste reviewronde (sessie 3):** (1) *Pauze* in de drie 3D-spellen (`ui/PauseLayer.tsx`):
  knop, Escape, de terugknop van de telefoon, en vanzelf als de pagina naar de achtergrond gaat.
  Gepauzeerd staat de klok stil, zwijgt het geluid en tekent de scène niet; vandaar Verder,
  Opnieuw of Naar de kaart, plus geluid en tekstgrootte. (2) *Tekst schaalbaar*: elke tekstmaat is
  `calc(px * var(--ts))`, met drie standen (100/115/130 %) in de koerierstas, in "Over dit spel"
  en in de pauze; niets kleiner dan 11 px; knijpzoomen mag weer (dubbeltik zoomt niet).
  (3) *Geen placeholders voor spelers*: Toen-en-nu verschijnt alleen met een echte archieffoto,
  of op locatie met een afgemaakte opdracht (`dossierPages`); lege scan- en fotovakken alleen in
  dev en preview. Een archieffoto verschijnt pas als `npm run archive` het bestand maakte
  (`archive-files.json`). (4) *Terugknop*: terug gaat een pagina of scherm terug in plaats van het
  spel uit (de krant telt dan als gelezen; in een 3D-spel pauzeert het).

- **Tweede reviewronde (sessie 3):** *Instellingen* (`ui/SettingsSheet.tsx`), te openen vanaf het
  titelscherm, de koerierstas en de pauze: tekstgrootte, geluid en achtergrondgeluid apart (een
  eigen bus in `lib/sound.ts`), Minder beweging (bovenop de systeeminstelling; `lib/still.ts`),
  Hulpmodus en Eén knop. *Hulpmodus* (`game/assist.ts`, factoren in `TUNING.assist`): meer tijd,
  tragere zoeklichten, ruimere sprongen, minder bommen, minder schokgolven; het verhaal blijft
  gelijk. *Eén knop*: een knop Stil (Nachtvaart) en Rem (Vluchtspoor) in plaats van twee duimen
  tegelijk. *Opslag versie 2*: instellingen, en waar je was: na herladen (of als iOS het tabblad
  sloot) kom je terug in het dossier, een minigame begint dan opnieuw bij zijn opdracht.
  *Menu's*: "Ga verder" noemt het volgende hoofdstuk; de kaart toont 2/5 avonden en de zijsporen
  met het ruitje als uitleg; onder elke krant staat de herstelcode.
- **Beeldkwaliteit (3D):** instelling *Hoge beeldkwaliteit* (standaard aan bij 6+ kernen en 4+ GB).
  Aan: zes detailkaarten uit gegenereerde materiaalfoto's (`public/img/kit/`: baksteen, pannen,
  hout, natuursteen, keien, pleister; samen ~580 KB) met reliëf, natte klinkers met glimmende
  voegen in Vluchtspoor en een maanschaduw van 2048. Altijd: optrekkend vocht en regenstrepen op
  muren, mos op pannen, lichte voegen, glans per materiaal (glas en lood spiegelen). Gevels hebben
  een echte voormuur met verzonken ramen en deuren en een kroonlijst; roeden zijn platte strips, dus
  minder driehoeken dan voorheen (fiets 217k, vaart 261k, daken 105k). Achter Vluchtspoor staat
  nu het station van Gouda zoals het was (naar een ansichtkaart), op ware grootte. Zijspoor
  *Hemels Gewoon* heeft een sfeerbeeld. Nachtvaart: natte klinkers op de kadestraten (gedeeld
  met Vluchtspoor, `canal/WetStreet.ts`), een waterlijn met algen en natte steen op de kademuren
  (`setWaterLine`), water dat langs de kades de muren spiegelt in plaats van de lucht, lichtstrepen
  van de lantaarns, verweerde kadestenen en riet van donker naar strokleur. Bomen: echte vertakking
  en een kruin van bladkaartjes (`img/kit/leaves.webp`, herfstlinde, uitgesneden), rond belicht,
  met wiegende kruin en bladeren; 526 driehoeken per boom (was ruim 1600). Bast met groeven. Het
  sfeerbeeld van het Weeshuis is opnieuw gemaakt naar een foto van de echte poort (1643), zonder
  gezichten naar de kijker. Over de daken: loden nokken (de route vangt het maanlicht), loden
  dakkapellen met wit kozijn en glas, verweerde schoorsteenkappen, een uitkijktoren met kroonlijst,
  banden en plint (252 driehoeken, was 1404); de daken samen 101k driehoeken (`scenes/markt.webp`); Oosthaven 31 en de synagoge blijven
  bewust zonder illustratie (plekken van herdenking, getest).

- **Zijspoor Hemels Gewoon: Achter de toonbank.** De bonkaartpuzzel is een spel geworden: je
  helpt achter de toonbank. Vijf klanten (`data/toonbank.ts`, model `game/toonbank.ts`, getest):
  bonnen knippen volgens het bord, margarine afsnijden op het oog en wegen op een weegschaal met
  slingerende wijzer, brood in de tas slepen. Mevrouw Kok met een verlopen bon en een ziek kind
  (keuze), een man met haast die er één brood bij wil (keuze). De mand heeft precies genoeg; wat
  je weggeeft zonder bon is er niet als jij aan de beurt bent. Een rij die gaat morren (lichte
  druk, nooit game over). Uitkomst `side14.brood` (thuis, kok, leeg) kleurt de krant; herstelcode
  versie 4. Beelden geschilderd met Higgsfield (`public/img/markt/`), geen gezichten in beeld.

- **Over de daken, graphics (design: canvas "Over de daken · graphics"):** links een geschilderde
  skyline van Gouda bij nacht (Sint-Jan, stadhuis, daken in mist; `img/rooftop/skyline.webp`,
  `RoofSkyline`), de grijze 3D-Sint-Jan is weg; twee banken nevel tussen de verre huizenrijen;
  loden platte daken met naden en plassen die maan en zoeklicht spiegelen (shader); lichtkoepels van
  glas in een houten sponning; bakstenen puntgevels met muurankers en zolderraam op de dakhuizen;
  De Zalm heeft ramen en banden op zijn zijgevels. 79–85 calls, 102–110k driehoeken.

- **Onderzoeksdossier verwerkt (vijf tegenspraken):** Hoofdstuk 1 (glazen al sinds 1939 uit de
  kerk), Hoofdstuk 2 (spertijd als verzonnen gevolg), Hoofdstuk 4 (route over water niet bevestigd),
  Hoofdstuk 5 (lazaret, geen totaal), Markt in maart 1945 met 125 g margarine. Register bijgewerkt
  (nog steeds `verified: false`); zie decisie 67.

- **Het Weeshuis, visueler (design: canvas "Weeshuis — visuele scènes"):** twee scènepagina's
  (poort naar jouw foto, nieuwe binnenplaats naar jouw foto van de bakstenen vleugel met rode
  luiken), eigen taakbeeld (schrift), woordenspel op het schrift, een geschilderd beeld boven elke
  kamer (slaapzaal, keuken, klas, twee zalen), Max' brieven als tekst op luchtpostpapier
  (`MaxLetter`) en het afscheid in december met de witte gevel aan de overkant van de straat.
  De klas heeft geen kaart van Nederland meer (Flevoland bestond nog niet); een schoolplaat en een
  globe in plaats daarvan. Beelden in `public/img/weeshuis/*.webp`, gemaakt met Higgsfield.

- **Sporen (nieuwe laag op de kaart):** een oog-knop naast de koerierstas opent het blad "Sporen",
  plekken in het centrum waar de oorlog nog te zien is, zonder score of tijd. Eerste twee, aansluitend
  op bestaande avonden: het Bevrijdingsglas in de Sint-Jan (Hoofdstuk 1) en de bominslagen in de
  stalen balken bij perron 3 en 5 (Hoofdstuk 5). Elk spoor heeft een kijkopdracht, feiten uit het
  register (alle `verified: false`, dus zichtbaar gemarkeerd in dev) en "Ik heb het gezien"
  (`seen` in de opslag, blijft op het apparaat). Data in `src/data/sporen.ts`, scherm in
  `components/map/SporenSheet.tsx`. Nog te doen ter plekke: of de inslagen na de renovatie van 2022
  zichtbaar zijn, en de aantallen bij het stationsbombardement.

- **Sporen, ronde 2 (design: canvas "Sporen — De nacht in de kerk en De Zalm"):** vier sporen,
  gegroepeerd per plek. Nieuw: "De nacht in de kerk" (Rotterdamse razzia, 10–11 november 1944, de
  mannen sliepen in de Sint-Jan) en "Waar het begon en eindigde" (De Zalm, mei 1940 en 5 mei 1945).
  Nieuw onderdeel "Bronnen verschillen" (`data/disputes.ts`, `ui/DisputeCard.tsx`): Scheygrond,
  Van Dam en Kooistra naast elkaar over 5 mei, plus wat vaststaat. Onder de krant van Hoofdstuk 1
  een kaart naar het nieuwe spoor (`SpoorTeaser`); de epiloog heeft "Drie dagen in mei" en de open
  vraag over de vrouwen in de BS-parade; na de epiloog ligt het gastenboek van het Wehrmachtheim
  (Streekarchief, inv.nr. 20) in de koerierstas. Beelden met Higgsfield, nu met de foto's van de
  speler als referentie: `img/sporen/*.webp` en de weeshuisbeelden (poort, binnenplaats,
  slaapzaal, zalen, afscheid) opnieuw.

- **De Koerier als illegaal blad (design: canvas "De Koerier als illegaal blad"):** de krant na
  elk hoofdstuk en zijspoor is nu een gestencild blaadje op dun papier (`img/krant/papier.webp`),
  kop in stencilletters, tekst in typemachineletter. Jouw verhaal blijft FICTIE; daaronder
  uitgeschreven artikelen (`src/data/newspapers.ts`): per krant een hoofdartikel met een
  tekening (Higgsfield, gemarkeerd als tekening, geen foto) en kleinere stukken. Elke alinea is een
  feit uit het register of een zin die niets beweert (test). Tik op een stuk tekst voor de bron;
  ongecontroleerde feiten staan er in elke build, met potloodstreep en ?. Nieuwe feiten: soldaten op
  stro (1940), De Vrije Gedachte in de grafkelder, Vrij Nederland bij Verzijl, de bommen van 1941 en
  het draailicht, de bom voor de kaarsenfabriek, 6 november 1944, kinderen naar het oosten.

- **Oosthaven 31: één echt beeld van de plek.** De openingsscène toont een oude prentbriefkaart
  van de Oosthaven (aangeleverd door de maker, anoniem en van vóór 1955, dus publiek domein), met
  bronvermelding. Verder geen beelden in dit hoofdstuk; gegenereerde beelden blijven hier verboden
  (test). De kaart is uit 1916, uitgever onbekend.

- **Stadswandeling zonder spellen.** Derde knop op het beginscherm. Een vaste route langs alle
  negen plekken (`src/data/route.ts`: station, synagoge, Markt, Waag, stadhuis, Sint-Jan, weeshuis,
  Oosthaven 31, Havensluis; ongeveer 1,3 km in rechte lijn) op de oude kaart, met afstand per stuk.
  Per stop: de beelden (echte foto met bron, of "illustratie, geen foto"), de eerste feiten van het
  hoofdartikel, de krant zonder "Jouw verhaal", herstelcode of beloning, en de sporen. "Hoe ver is
  het?" meet de afstand alleen als je erom vraagt. Wat je zag (`walkSeen`) staat los van de
  hoofdstukken; die blijven open om later te spelen. Tests: `tests/route.test.ts`.
- **Wandeling: looproute en tips.** Tussen elke twee stops een korte looproute in gewone woorden
  (uitgezet met OpenStreetMap, looproutering; afstanden langs de straten, samen ongeveer 1,9 km) en
  achter de knop "Onderweg te zien" twaalf tips over wat je passeert: Kleiwegspoort, Turfmarkt,
  stadhuis op het veen, Waag, klokkenspel, langste kerk, Lazaruspoortje, Jeruzalemkapel,
  weeshuispoort, kasteelheuvel, Nood-Godsbrug, Tolhuis (`tip.*` in `sources.ts`, ongecontroleerd,
  bron één tik weg). Bij het station staat een foto van het kapotte seinhuis (Streekarchief
  Midden-Holland, inv.nr. 0440.68543, rechtenvrij; dezelfde foto staat bij NIOD als beeldnr. 73356).
- **Stillere beelden bij het station.** Het drukke Vluchtspoor-beeld (rennende mensen, vuur, een
  fietser met gezicht) is vervangen door een smalle Goudse straat na het alarm, met de LBD-schuilkelder,
  zandzakken en een fiets, mensen alleen klein en van achteren. De straat volgt een echte foto van
  een gebombardeerde straat die de maker aanleverde (alleen als voorbeeld, niet getoond). Bij het
  spoor "De inslagen in het staal" staat nu het perron met opengescheurde kap, naar de perronfoto van de
  maker. Beide zijn Higgsfield-beelden in de stijl van het weeshuis en de Markt (`scenes/vluchtspoor.webp`,
  `sporen/station.webp`), op de wandeling gemarkeerd als illustratie.

- **Toonbank (witbrood) zonder scrollen.** De hele puzzel past nu op één scherm, van 390×844 tot een klein
  toestel van 375×667 (gemeten bij elke stap met `tbm.cjs`-achtige meting: 0 px scrollen, behalve 19 px bij de
  beslissing van mevrouw Kok op het kleinste toestel). De scène krimpt als het scherm kleiner is, de
  uitleg staat als regeltje onder de titel, de weegschaal staat naast het gewicht in plaats van erboven en het
  blok margarine is bijgesneden. Nieuw: stapjes per klant ("1 · Bonnen, 2 · Margarine, 3 · Brood") en een tik
  op het brood geeft het ook weg (slepen blijft). De uitleg staat nu boven het speelveld in plaats van eronder.

- **Over de daken: leven op het dak (eerste Polyfork-modellen).** Zes gratis modellen uit Polyfork
  (`assets/polyfork.json`, binnengehaald met `node scripts/polyfork.cjs <id> <naam>`): windvanen op drie
  schoorstenen, houten dakladders op de schuine daken, waslijn, tonnen en een dakluik op de platte daken en
  één zwarte kat op een nok (`rooftop/props.ts`, getest in `tests/roof-props.test.ts`). Polyfork bewaart
  kleur in vertexkleuren en is veel kleuriger dan onze daken: `canal/Kit.tsx` leest nu ook die kleuren en
  dempt ze per model (`MUTED`: windvaan als smeedijzer, waslijn als linnen). De kat is uit zijn skelet gehaald
  en vereenvoudigd (209 KB → 17 KB). Gemeten: de daken 109 draw calls en 124k driehoeken (was 85 en 110k;
  grens 200 en 270k); 3D op de daken samen ongeveer 1,13 MB van 1,5 MB (was 0,77 MB).

- **Zijspoor 15: Twee borden kwark (Bonera, Lage Gouwe).** Winter 1944–45, nu na hoofdstuk 5 open. Op de plek
  van de oude snoepfabriek zat de Kindervoeding: tafels en banken in de lege hal, zure kwark zonder suiker,
  een toegangskaartje. Het spelelement is geen minigame maar één keuze, `data/kaartje.ts` (`side15.kaartje`):
  geef Dirk (verzonnen) je kaartje, of eet zelf. Beide kosten iets, niets kan mislukken; elk keert terug in
  de krant en met een regel in de epiloog. De nuchtere regel over het overgeven staat één keer (test). Tekst
  is grotendeels uit één herinnering (AD, Johannes van der Kist); hij is niet het personage, hij staat als
  bron. 17 nieuwe feiten (`bonera.*`, `hongerwinter.*`, `gouda.hongertocht`, `manna.gouda`) allemaal ongecontroleerd,
  met wat nog nagegaan moet worden. Nieuw geschil "Zijn er in Gouda kinderen van de honger gestorven?" (comité
  1945, gedenkplaat 1948, burgemeester). Spoor "De klok en de letters", en op de wandeling stop 3 van 10 met
  looproutes van en naar de Markt. Herstelcode nu versie 5 (oude codes blijven werken, getest met een echte
  versie-4-code). Beelden: een winterse gevel naar de AD-foto en een pentekening van de hal (Higgsfield).

- **Feedback leraar 1: doorlopende verhaallijn en sterren.**
  - *Gezin en raamvertelling* (`data/family.ts`, `components/thuis/*`): een leerling in 2026 krijgt de
    koerierstas voor een werkstuk (proloog en slot); na de krant van elk hoofdstuk een scène thuis aan de
    Gouwe: vader bij de spoorwerkplaats, Bert die wordt opgeroepen (keuze: Willem om een onderduikadres
    vragen of niet, `ch2.bert`), de lege stoel, vader op zolder na de spoorwegstaking, Rie met de vuilnisauto
    naar het oosten. Brieven van Bert (uit Duitsland met censuurbalken, of zonder afzender), vader en Rie in de
    koerierstas. Elke scène staat op één feit uit het register (drie nieuwe: Arbeitseinsatz, 2.200 Gouwenaars,
    spoorwegstaking). In de epiloog "Thuis aan de Gouwe", en Bert komt terug, hoe hangt af van je keuze;
    nooit dood door een keuze (test). Zes nieuwe beelden in `public/img/thuis/`.
  - *Jongen of meisje* (`game/hero.ts`): gekozen bij de start, te wijzigen bij Instellingen. Tekst schrijft
    `{jongen|meisje}`; opgeslagen als vlag `hero`.
  - *Sterren* (`game/stars.ts`): een ster voor klaar, twee en drie voor goed spel, per minigame en puzzel
    (niet bij H3, de synagoge en Bonera). Ze meten alleen vaardigheid, nooit een keuze. Beste poging telt;
    opnieuw spelen verandert je verhaal niet (`game/replay.ts`). Zichtbaar in de krant en op de kaart.
  - *Uitgespeeld %* (`game/completion.ts`) op de kaart: avonden, zijsporen, bekeken sporen en sterren.
  - *Herstelcode versie 6*: met sterren, jongen/meisje en de keuze over Bert; 16 tekens; oude codes werken nog.

- **Feedback leraar 2: gewone Gouwenaars.**
  - *Gewoon leven* (`data/gewoon.ts`, `components/map/GewoonSheet.tsx`): een eigen knop (huisje) op de kaart
    naast Sporen, met vijf korte verhalen: de Nieuwehaven gedempt (1940), naar de film (Thalia, De Réunie,
    Tobis Nieuws, Joden geweerd), ijs op de singels (drie strenge winters), de kaarsenfabriek, en, grijs, met
    een vraag in plaats van een oordeel: het interneringskamp op hetzelfde terrein na de bevrijding. Op de
    wandeling staan ze bij "onderweg te zien" waar de route er langs komt (ijs en film op weg naar de Kleiweg,
    de Nieuwehaven op weg naar de Turfmarkt).
  - *Zijspoor 16 "Zondag op het veld"* (najaar 1942, de Kleiweg, nu stop 2 van 11 op de wandeling): de veter
    van de clubbal is geknapt en leer is schaars. Ruil je een weg door de straat (`game/ruil.ts`, acht verzonnen
    mensen, twee doodlopende ruilen); sterren voor het aantal ruilen tegen het minimum (5).
  - *Zijspoor 17 "Zeilweek 1942"* (de plassen bij Reeuwijk, buiten de oude stad: aan de rand van de kaart, niet
    op de wandeling): zeil rond twee boeien en terug, recht tegen de wind in kan niet, overstag kost een slag
    (`game/zeil.ts`, Dijkstra voor de snelste koers, 16). Nieuw geschil: programma's van 1942 in het archief
    tegen "eerste gezamenlijke zeilweek 1946" bij Elfhoeven.
  - 22 nieuwe feiten (`gewoon.*`, `voetbal.*`, `zeil.*`), allemaal ongecontroleerd. Elf nieuwe beelden
    (Higgsfield): `public/img/gewoon/`, `public/img/zijspoor/`, twee pentekeningen voor de krant.
  - *Herstelcode versie 7*: de twee zijsporen en hun sterren; de sterrenlijst van versie 6 staat nu vast.
    Versie 7 is de laatste die in het versieveld van 3 bits past (zie `game/save.ts`).

- **Feedback leraar 3: klikbare bronnen.**
  - *Bronnenregister* (`data/refs.ts`): 98 bronnen (archieven, boeken en artikelen, websites), elk feit
    wijst er met `refs` naar; alleen adressen die bij het uitzoeken echt gevonden zijn. Een boek of
    archiefstuk dat niet online staat linkt naar de catalogus (WorldCat of het Streekarchief); zonder
    catalogus staat alleen de volledige verwijzing ("niet online"). De zeven feiten met "nog te bepalen"
    hebben geen link.
  - *Bronvenster bij elk feit*: onder "Waar het vandaan komt" staat "Zelf nalezen" met de links. Een tik
    toont eerst "Je verlaat het spel even" met de site, daarna opent de bron in een nieuw tabblad. Ook
    feiten in lopende tekst (Gewoon leven, Sporen, epiloog, getuigen, bureau) openen nu dat venster
    (`store/useSourceSheet.ts`, één venster in `Game.tsx`); ongecontroleerd blijft gestippeld met [?].
  - *Bronnenlijst* in "Over dit spel" (`ui/SourceList.tsx`), gegroepeerd per soort.
  - Bronteksten verbeterd: ‘Stearine Kaarsenfabriek (Gouda)’ (de oude titel bestond niet), KNMI ‘Koudegolf’
    en ‘Elfstedentochten en het weer’ (geen pagina ‘Strenge winters’), roeienzeil.nl, Anne Frank Stichting
    voor de verordeningen van 1941, en de niet-bestaande Wikipedia-pagina over de spoorwegstaking eruit.

- **Rook boven Gouda, ingekleurd.** Een oorlogsfoto die de maker aanleverde (rechten geregeld) staat in de
  krant van hoofdstuk 5 bij "Bommen op het spoor", in plaats van de tekening. Subtiel ingekleurd (Higgsfield
  GPT Image, daarna alleen de kleur over de originele grijswaarden gelegd: geen detail verzonnen) en vijf
  seconden bewogen (Seedance 2.0 fast: rook en de mensen op straat). Op het beeld staat
  "AI-inkleuring en beweging", één tik toont de echte foto; met minder beweging een stilstaand beeld
  (`mirror/ArchiveFilm.tsx`, `public/video/stad-rook-kleur.mp4`, 344 KB). Ontbreekt het origineel, dan
  staat de tekening er weer.

- **Uitleg, menu en de koerierstas** (beslissing 83). "Zo werkt het" één keer na jongen/meisje, vóór de
  proloog, en terug te lezen in het menu en op het beginscherm (`ui/IntroSheet.tsx`, ontwerp op het
  Design-canvas). Tandwielmenu met instellingen, geluid, over dit spel en de herstelcode (`ui/MenuSheet.tsx`).
  Knoppen TAS / SPOREN / GEWOON met woord (`map/MapButton.tsx`); sporen en gewoon leven met één teken op
  kaart, knop en lijst (`Mark` in `ui/icons.tsx`, `map/MapMarks.tsx`, `map` in `sporen.ts`/`gewoon.ts`).
  Tas: open op een tafel met tekeningen per voorwerp (`map/SatchelTable.tsx`, `public/img/tas/*.webp`),
  "In je tas gestopt" na een avond (`map/InSatchel.tsx`), rood stipje tot gezien. Hoge beeldkwaliteit
  standaard aan (save versie 3).
- Muziek (Suno, één thema in varianten): per scherm en plek (`data/music.ts`), sample-precieze lussen en
  crossfades (`lib/music.ts`, lusgrenzen uit `assets/music/loops.py`), spanningslaag en hartslag in de drie
  minigames die het gevaar volgen (`lib/musicSynth.ts`, `*Danger` in de sims), ducking onder fluit,
  sirene en klok, tonen bij een keuze, de tas en een afgesloten hoofdstuk, eigen schakelaar "Muziek".
  Bestanden: `assets/music/build.sh` maakt `public/audio/*.m4a` van de Suno-downloads (niet in de repo).
- Sporen en gewoon leven uitgebreid (onderzoek in `docs/research/sporen-gewoon.md`). Zes sporen erbij,
  één per wandelstop die er nog geen had: het Joodse poortje (Weeshuis), de fietsen op het Stadserf
  (Turfmarkt), Stenen in de stoep (Oosthaven 31, stil: "IK HEB STILGESTAAN", geen stempel, telt niet mee),
  Sint-Joris en de draak (stadhuis), de Wielrijdersbank (Havensluis) en de steen voor Toon Pille
  (station). Zes verhalen in Gewoon leven erbij: de fiets, de radio, kaas op de bon, pijpen (grijs),
  de Winterhulp (grijs) en ‘Spaar deze boom’. Gelezen verhalen zijn af te vinken (in `seen` als
  `gewoon:<id>`) en tellen mee voor "uitgespeeld". Drie nieuwe "Bronnen verschillen" (`oosthaven`,
  `namen`, `bank`). Feiten in `src/data/facts-sporen.ts`, ingevoegd in `FACTS`.
  Echte foto's en affiches via Wikimedia Commons (negen, met maker en licentie in `data/archive.ts`),
  getoond met naamsvermelding (`map/StoryPicture.tsx`, `pictureOf`); zonder bestand geen beeld.
  De sporenlijst staat in drie uitklapbare categorieën (`THEMES` in `sporen.ts`, `map/SporenList.tsx`):
  Waar het gebeurde, Joods Gouda, Om te onthouden; elk met hoeveel je er al hebt gezien.


## Half af
- De negen nieuwe foto's (sporen en gewoon leven) staan klaar in `npm run archive` maar zijn nog niet
  gedownload: Commons weigerde downloads vanaf de cloudserver (HTTP 429, robotbeleid). Draai
  `npm run archive` op je eigen computer, bekijk elke foto, controleer de `alt` in `data/archive.ts`
  en commit de webp-bestanden met `archive-files.json`. Tot dan tonen die sporen en verhalen geen beeld.
- Open punten uit het onderzoek: waar het Stadserf lag, waar zaal Kunstmin precies stond, 56 of 64
  bewoners, 521 of 523 namen, 1941 of 1947 voor de Wielrijdersbank, en een Goudse bron voor bomenkap.
- Nachtvaart is nog niet op een echte iPhone gespeeld (fps, duimbereik, moeilijkheid).
- De tekst van hoofdstuk 3 is een voorstel: laat die lezen door iemand van het Joods Monument
  of het Streekarchief voordat hij openbaar wordt.
- Over de daken en Nachtvaart zijn op de testbot afgesteld, niet op mensen.
- De Waag en De Zalm zijn naar foto's van nu gemaakt; of De Zalm er in 1942 zo uitzag, is niet nagegaan.
- De springtiming (venster 2,6 m, schoon in de laatste 1,3 m) is op de bot afgesteld; speeltest met 12-jarigen.
- De 3D-scènes zijn na de optimalisatie nog steeds niet op een echte telefoon gemeten; de
  adaptieve resolutie vangt zwakkere toestellen op. Meet op een iPhone: `window.__quality` (dev).
- De zwaarste scène (Vluchtspoor) is niet op een telefoon gemeten. In software haalt hij 1 beeld
  per seconde; schakel anders `gfx.life`, schaduwen of details uit in `src/game/tuning.ts`.
- Locatiemodus: ankers ontbreken nog. Het dossier toont alleen een zin ("zoek in de kerk…", "voor de
  deur liggen de Stolpersteine"); wat er precies te vinden is (jaartal, kisten, namen) moet ter
  plekke bekeken en in `sources.ts` gezet worden. De loopdetector en de 30 m zijn nooit op straat
  geprobeerd, alleen met een nagebootste gps (`node scripts/location-check.cjs`, na `npm run build`).
- De bureau- en kamerpuzzels zijn op een bot en op het oog afgesteld, niet op 12-jarigen.
- De zijsporen Synagoge en Markt hebben nog geen sfeerbeeld (Higgsfield-tegoed op).
- 96 feiten hebben nog geen tweede bron. Elk open feit zegt in `todo` wat er ontbreekt; per vindplaats staan ze in
  `docs/research/feitencontrole.md`. De kaart van Blaeu: 1648 of 1649, de bronnen verschillen.

## Controle
- `npm run build` · `npm test` (314 tests) · `npm run test:e2e` (speelt hoofdstuk 1 door op 390×844,
  speelt het dossier van hoofdstuk 4 tot in de vaart en zet screenshots in `test-results/`) · `npm run assets`.
- Ontwikkelhulp (alleen in dev): `/?canal=1` opent de vaart direct, `&z=-60` start verderop;
  `/?roof=1` opent de daken, `&cover=8` start verderop; `/?bike=1` opent de fietstocht (`&bomb=1` laat direct een bom vallen, `&plane=1` toont een
  vliegtuig; `node scripts/bike-shots.cjs` en `bike-impact.cjs` maken screenshots). `node scripts/roof-shots.cjs` maakt screenshots.
  `node scripts/figure-shots.cjs` maakt close-ups van de personages (`/?bike=1&cam=side` bekijkt de
  fietser van opzij). `node scripts/canal-shots.cjs` maakt screenshots van de vaart; `node scripts/night-shots.cjs` maakt
  vier vaste shots van vaart en daken en meldt draw calls en driehoeken. `node scripts/location-check.cjs`
  (na een build) test de locatiemodus met een nagebootste gps en controleert manifest en service worker.

## Volgende stap
0000000. Muziek: luister op een telefoon of de lussen naadloos zijn (vooral de daken en het vluchtspoor),
   of de muziek onder het lezen zacht genoeg is (`LEVEL` in `data/music.ts`) en of de spanning in de
   minigames op het goede moment komt (`TUNING.music`). Ik kon de muziek zelf niet horen.
000000. Kaart en tas: kijk op een telefoon of de tekens van sporen en gewoon leven op de goede plek op de
   Blaeu-kaart staan (met de hand gezet, `map` in `sporen.ts`/`gewoon.ts`) en of "In je tas gestopt" na elke
   avond niet te vaak komt. Speeltest: vinden 12-jarigen het tandwielmenu en lezen ze "Zo werkt het"?
00000. Rook boven Gouda: vul archief, inventarisnummer en datum van de foto in (`data/archive.ts`,
   `stadRook`); hoort hij echt bij 6 november 1944 en het spoor? Anders verhuist hij naar het juiste artikel.
0000. Bronnen: lees in een gewone browser wat in `data/refs.ts` nog `unopened: true` heeft (die sites laten geen
   programma’s toe of zijn vanuit de ontwikkelomgeving niet te openen), haal de vlag weg en kijk of een open feit
   daarmee zijn tweede bron krijgt. Zoek een adres voor het AD-artikel over Bonera.
   Kranten uit de tijd zelf: open de links uit `docs/research/krantenlijst.md` en plak de berichten in de chat.
000. Gewoon leven: lees de Tidinge 2025 nr. 2 over het kamp op het kaarsenfabriekterrein, zoek een bron voor
   schaatsen op de Goudse singels in 1940–1942, zie Collectie varia 0200 inv.nr. 307 (zeilweek) in, en vraag
   waar in 1942 werd gezeild. Herinneringen van Gouwenaars (met toestemming) kunnen hier later bij.
00. Bonera: loop de Lage Gouwe en zoek de gevel (de coördinaten zijn op tientallen meters gezet), check de
   looproute van de Synagoge en naar de Markt, en vraag het Streekarchief of Groene Hart Archieven om het
   archief van het Comité Kinderuitzending en -Voeding (0398) en een foto van de fabriek. Vraag toestemming
   aan Johannes van der Kist (via het AD of Die Goude) voor zijn naam in het spel.
0. Loop de stadswandeling één keer met de app: kloppen de looproutes en de plek van het Weeshuis,
   de Waag en Oosthaven 31? Speelt het klokkenspel tijdens de verbouwing van het stadhuis?
1. Speel hoofdstuk 1 en 4 op een iPhone; pas daarna `src/game/tuning.ts` aan.
2. Locatiemodus afmaken (M8): de ankers ter plekke, na een veldbezoek, en de veldtest met twee spelers.
   Daarna afwerking (M9): stemmen, toegankelijkheidscheck, archieffoto's. Kees (hoofdstuk 2) en Jaap (hoofdstuk 4) komen daar terug; de echo's staan als data klaar.
3. Laat een historicus het spel lezen (de Gouda Tijdmachine of Die Goude) en vraag de eerste archieffoto's aan.
