# Feitencontrole: alle bronnen nagelopen

Stand: 27 december 2026. Alle feiten in het register (`src/data/sources.ts`, `facts-sporen.ts`, `facts-natura.ts`, `facts-verzet.ts`,
`facts-schooltje.ts`) zijn nagelopen. Het waren er 168, geen ervan gecontroleerd. Nu zijn het er 245: **149 gecontroleerd, 96 open**. Het totaal
groeide doordat samengestelde feiten zijn gesplitst (het deel met twee bronnen is gecontroleerd, het detail met één bron staat er nu apart en gemarkeerd
naast), door twaalf nieuwe feiten over twee Goudse vrouwen in het verzet, en door 22 over het Joodse schooltje, Carla en Mieke (zie hieronder).
Welke dat zijn, staat niet hier maar in het register zelf; de bronnenlijst in het spel telt ze altijd actueel.

## De meetlat

Afgesproken met de maker: een feit is gecontroleerd als minstens twee betrouwbare bronnen het zeggen. Zo is dat toegepast:

- **De hele bewering moet in beide bronnen staan.** Stond maar een deel in twee bronnen, dan is het feit gesplitst: het
  deel met twee bronnen is gecontroleerd, de rest bleef gemarkeerd.
- **Twee verschillende makers.** Teksten van dezelfde schrijver of instelling, en teksten die van elkaar zijn overgenomen,
  tellen als één stem. In `refs.ts` krijgen zulke bronnen dezelfde `voice`; `voicesOf` telt de stemmen.
- **Zelf gelezen.** Alleen bronnen die tijdens deze controle echt zijn geopend. Een verwijzing in een ander stuk telt niet. Bronnen die eerder
  zijn gevonden maar nu niet open konden, hebben in `refs.ts` de vlag `unopened`: het spel toont ze met ‘nog niet nagelezen’ en telt ze niet.
  Wie er een heeft gelezen, haalt de vlag weg.
- **Wikipedia telt nooit mee**, een catalogusregel zonder het stuk zelf ook niet.
- **Een precieze datum** mag uit één bron komen als dat een officieel register of het archiefstuk zelf is, en een tweede
  bron de gebeurtenis en de tijd eromheen bevestigt. Dat geldt nu voor de nacht van de bommen op de Nobelstraat (18 op 19 september 1944, uit het
  dagrapport van de politie). De arrestatie van James op 7 juni 1940 had die regel niet meer nodig: hij noemt de dag zelf ook (Dubois, 1946).
- Wat als betrouwbaar gold: archieven en musea, officiële registers, het Nationaal Comité 4 en 5 mei, de Rijksdienst voor
  het Cultureel Erfgoed, wetenschappelijke boeken en artikelen, kranten en dagboeken uit de tijd zelf, de historische
  vereniging Die Goude, de Canon van Gouda, en voor zaken van nu ook nieuws met een redactie.

`tests/content.test.ts` bewaakt dit: `verified: true` kan alleen met twee stemmen in `refs`, een open feit moet zeggen
wat er nog ontbreekt (`todo`), en wat op een kaart ‘Bronnen verschillen’ vaststaat, moet gecontroleerd zijn.

**Vier rondes.** Na het verzamelen zijn alle gecontroleerde feiten nog eens zin voor zin naast de tekst van hun bronnen gelegd. Dat haalde er
fouten uit die in de eerste ronde waren blijven staan: het kavel van het stadhuis, de acht doden van 6 november, en de NOS en Andere Tijden,
die als twee stemmen telden terwijl de NOS dat programma als bron noemt. De derde ronde bracht vooral de oorlogskaart van het Streekarchief: elk
verhaal daar noemt het boek of artikel waar het op rust, en die schrijver telt als de stem. De vierde ronde las de laatste sites en twee
inventarissen van het Nationaal Archief (de voetbalbond, het Rijksbureau voor Rubber). Dat leverde zes gecontroleerde feiten meer op, en in het
kaasverhaal kwam nog een echte fout boven.

**De grens van deze meetlat.** Lokale teksten kunnen allebei op hetzelfde boek leunen, vaak dat van Rinus van Dam, zonder het
te zeggen. En een historicus heeft het spel nog niet nagelezen. Dat laatste staat ook in ‘Over dit spel’.

## Wat er fout of te stellig was

Alleen de wijzigingen die ertoe doen. Bij de overige feiten is ingekort tot wat beide bronnen zeggen.

| Feit | Er stond | Er staat nu | Waarom |
|---|---|---|---|
| `gewoon.film.joden` | bioscoopverbod vanaf september 1941 | vanaf januari 1941 | Presser: het verbod kwam in januari; september was een latere, bredere maatregel |
| `spoor.turfmarkt.fietsen` | fietsen inleveren op 24 juli 1942 | in juni 1942 | de Anne Frank Stichting en Presser noemen juni; 24 juli staat alleen bij het Metaheerhuis |
| `gewoon.kaas.centrale` | de Kaashandel Maatschappij ‘Gouda’ ging op 28 augustus 1940 op in een Zuivelcentrale | vanaf die dag moest alle kaas via de groothandel | het bedrijf bestond tot 1 januari 1972 (J. Dijkstra, ADC Rapport 5312, naar het familiearchief). Wat er die dag wél veranderde, staat in de Leeuwarder Courant |
| `glazen.removed` | de werklieden beginnen direct na 28 augustus 1939 | ‘in de maanden daarna’ | geen bron zegt dat het meteen begon |
| `oosthaven.deportation` | ‘bijna niemand’ overleefde | alleen de directrice | drie bronnen zeggen het zo |
| `weeshuis.arrival` | 3 april, veertig jongens | begin april, veertig kinderen, de meesten jongens | de bronnen noemen 3 en 4 april, en er waren meisjes bij |
| `sintjan.klokken` | de klokken van de Sint-Jan gevorderd in 1943 | overal in Nederland; ook Gabriël uit het stadhuis | wat er in de toren bleef hangen, staat apart en gemarkeerd (`sintjan.toren`) |
| `stadhuis.ypenburg` | arbeiders voor vliegveld Ypenburg; James beroept zich op het Landoorlogreglement | arbeiders voor een vliegveld; James weigert ze | dat zeggen de Kroniek en James zelf. De naam en het reglement staan apart (`stadhuis.landoorlog`) |
| `voetbal.eenbond` | van de bezetter mocht de voetbalbond niet meer ‘Koninklijk’ heten | de bonden werden in de zomer van 1940 één bond, en die raakte de titel kwijt | het Verzetsmuseum schrijft dat de Duitsers het verboden, de inventaris van het KNVB-archief dat de bonden zelf fuseerden om de bezetter voor te zijn |
| `stadhuis.liera` | Liera wordt burgemeester | de Canon noemt Liera, op 5 mei 1945 zat er Acket | elders staat ook Draaijer |
| `locks.route` | in 1943 staan de polders onder water | de linie en het plan | of het water echt kwam, is omstreden: nu een kaart ‘Bronnen verschillen’. De naam ‘Vordere Wasserstellung’ staat apart en is gecontroleerd (`locks.naam`) |
| `raid.6nov` | acht Gouwenaars komen om | doden en gewonden | acht staat bij Kooistra; Gouda 40-45 schrijft ‘acht personen uit Gouda’ en elders ‘uiteindelijk meer dan tien’: nu een kaart ‘Bronnen verschillen’ |
| `station.raid` | de aanval begon om 16.44 uur | zondagmiddag | het tijdstip staat apart (`station.tijd`): ‘volgens het dagrapport van de politie’, dat twee onderzoekers los van elkaar lazen |
| `tip.stadhuis.veen` | na de brand van 1438 kwam het stadhuis op het marktveld | de stad kreeg die plek al in 1395, de bouw begon rond 1450 | alleen de VVV legt de keuze na de brand; Denslagen en de geschiedenis van het stadhuis noemen 1395 |
| `kaarsen.bom` | een bom op de Nobelstraat, bedoeld voor de kaarsenfabriek | bommen, in de nacht van 18 op 19 september 1944 | het politierapport telt er twee (`kaarsen.huizen`). Het doel staat alleen bij Kooistra (`kaarsen.doel`), en een onderzoek uit 2011 kent daar geen doel: nu een kaart ‘Bronnen verschillen’ |
| `bommen.nepveld` | het is geen nepvliegveld | lang werd gedacht dat er een nepvliegveld lag | dat het een draailicht was, staat apart (`bommen.kooistra`): het is de ontdekking van één onderzoeker |
| `curfew.1944` | op veel plaatsen niemand meer na acht uur op straat | van acht tot vier uur, vanaf begin september 1944 | de NOS toont de bekendmaking van Rauter, het NIOD het affiche. Welke uren er later in Gouda golden, weten we nog niet |
| `gewoon.film.journaal` | het journaal heette Tobis Nieuws | het zat vol propaganda, het publiek joelde, en de bezetter gaf de Joden daarvan de schuld | Presser en Vrij Nederland (1990) beschrijven allebei hoe dat naar het verbod van januari 1941 leidde |
| `gewoon.ijs.finish` | de bezetter wilde in 1942 geen winnaar, de finish heette ‘eindcontrole’ | weg; nu de tocht van 22 januari 1942, en een dagboek van die dag | voor de reden is geen bron gevonden, en andere sites noemen voor 1942 wél een winnaar |
| `gewoon.ijs.kou` | 24,8 graden onder nul in De Bilt | 27,4 in Winterswijk, het landelijke record | dat noemen het KNMI en de NOS |
| `press.flitspuit` | rondgebracht van 1941 tot 1943 | er al in 1942, en gestencild | de jaren staan alleen bij Winkel. De kaart van het Streekarchief vertelt over een Goudse agent die in 1942 werd opgepakt omdat hij het zou stencilen |
| `manna.gouda` | in de Zuidplaspolder | in de polder tussen Gouda en Moordrecht | de naam van de polder staat alleen in de Canon; de kaart van het Streekarchief noemt de weg langs de Moordrechtse dijk |
| `hongerwinter.comite` | begin 1945 aan de Karekietstraat | weg | dat adres kwam uit een anonieme reactie van een lezer, en dat is geen bron |
| `spoor.pille.tekst` | de tekst op het kruis, letter voor letter | dezelfde tekst in eigen woorden | twee bronnen geven hem net anders; alleen ‘oud 23 jaar’ is gelijk |
| `spoor.sintjoris.kruis` | in één adem met de twee ontwerpen | apart: op 4 mei 1946 kwam er een tijdelijk kruis | dat zeggen twee bronnen; de rest (`spoor.sintjoris.ontwerp`) één |
| `gewoon.kaarsen.door` | bleef werken, met een kleinere productie | bleef werken | dat er minder werd gemaakt, zegt alleen de fabriek zelf (nu bij `gewoon.kaarsen.beslag`) |
| `kerk.soldaten` | 1.200 Nederlandse militairen | 1.200 wielrijders | de Kroniek zegt Duitsers, Wikipedia Nederlanders: nu een kaart ‘Bronnen verschillen’ |
| `press.verzijl` | Vrij Nederland hier nagedrukt | werkt mee aan illegale bladen | welke bladen, zeggen de bronnen verschillend |
| `spoor.glas.maker` | James liet het Bevrijdingsglas maken | het kwam er in 1947 | over wie het schonk, zijn de bronnen het niet eens |
| `sluis.dam` | dam in 1954 | in de jaren vijftig, na de watersnood | 1954 en 1956 komen allebei voor |
| `tip.lazarus` | afgebroken in 1940, honden likken zijn zweren | afgebroken in 1939, Lazarus zit te bedelen | twee bronnen noemen 1939; voor de honden is geen bron gevonden |
| `tip.turfmarkt` | vroeger stadsgracht, laag boven het water | turf, schuiten en varkens | voor de oude tekst was geen tweede bron |
| `tip.kleiwegspoort` | vanaf 1378 | eeuwenlang | het jaar staat in één bron |
| `tip.kasteel` | verrees rond 1200 | lag er waarschijnlijk | Stenvert schrijft ‘rond 1200’, Denslagen ‘de veronderstelde hofstede’, met vondsten vanaf het einde van de twaalfde eeuw |
| `gewoon.fiets.vordering` | 100.000 fietsen, 50 gulden, van 4 naar 2 miljoen | in juli 1942, in veel steden | de aantallen lopen sterk uiteen (NIOD: ongeveer 50.000 gevorderd) |
| `hongerwinter.rantsoen` | 550 en 340 kilocalorieën | 500 of minder | het Verzetsmuseum, Klemann en de NOS geven net andere getallen |
| `brood.ships` | 800 gram brood en 125 gram margarine | meel uit Zweden, wit brood in februari | hoeveel iedereen kreeg, staat alleen bij Andere Tijden; de NOS noemt dat programma als bron (`brood.portie`) |
| `synagoge.plaque` | gemaakt door Ralph Prins | de plaquette, sinds 1997 | de maker staat in één bron (`synagoge.prins`); voor een jaarlijkse herdenking op die plek is geen bron gevonden |
| `tip.langste` | 123 meter, de langste kerk | de langste kerk | het aantal meters staat alleen bij Die Goude |
| `spoor.pille.wie`, `spoor.pille.steen` | stoffeerder; steen op een sokkel | koerier; de steen ligt op het plein | ‘stoffeerder’ staat alleen bij ZoGouds. Dat de steen verhuist, staat alleen in berichten van de gemeente (`spoor.pille.plek`) |

Ook de eigen zinnen van het spel (intro’s, tussenkopjes, vragen) zijn nagelezen: een zin zonder streepje mag geen feit
herhalen dat nog open staat.

## Twee Goudse vrouwen in het verzet

Nieuw in de krant sinds 27 december 2026 (`src/data/facts-verzet.ts`): Hannie Sierink in die van hoofdstuk 2, Christina van der Stam in die van hoofdstuk 6.

- **Hannie Sierink** (‘Jopie’) bracht Trouw rond. Twee stemmen: Trouw zelf, met haar interview uit 2010 en het bericht na haar overlijden
  ([overgenomen in het Gemeenteblad](https://repository.officiele-overheidspublicaties.nl/officielepublicaties/gmb/2022/gmb-2022-494120/1/pdf/gmb-2022-494120.pdf) bij het besluit over haar straat), en de man die
  de kranten stencilde, Theo de Kool ([Reformatorisch Dagblad, 2009](https://www.documentatiegroep40-45.nl/stencilpost-stolwijkersluis-ontmaskerd/)). Wanneer ze begon, verschilt: 1943 (Trouw) of op haar zeventiende, dus op
  zijn vroegst in 1944 ([het paneel in haar straat](https://zogouds.nl/nieuws/onthulling-infopanelen-over-goudse-verzetsvrouwen-in-oosterwei)); de stencilpost begon in september 1944. Het spel zegt ‘in het laatste oorlogsjaar’.
- Nieuwsbrief 145 schrijft dat zij de kranten in het frame van haar fiets verstopte. In het bericht van Trouw, dat de Nieuwsbrief volgt, gaat die zin over
  alle koeriersters. Daarom staat het niet in het spel.
- **Christina van der Stam** hielp Joodse onderduikers. Twee stemmen: dominee Dubois (1946) en historicus Peter Beukema, die haar brief uit 1945 en het
  politierapport vond ([Nieuwsbrief 150](https://www.diegoude.nl/nr-150-juni-2026/)). Ze zat vier en een halve week vast (Dubois) of van 10 februari tot 6 maart 1944 (Beukema); de
  man aan de deur was van de NSB-politie (Dubois) of van de SD (Beukema). Het kwartier staat alleen bij Beukema en is gemarkeerd.
- De naam van degene die haar verried, staat bewust niet in het spel: één bron, en hij en zijn gezin zijn zelf vermoord.

## Het Joodse schooltje, Carla en Mieke

Sinds 27 december 2026 op de gedenkpagina van het zijspoor over de synagoge (`src/data/facts-schooltje.ts`): vijftien van de 22 feiten staan in twee bronnen.

- **Twee kanten die los van elkaar werkten.** Soesja Citroen zocht voor de struikelstenen iedereen op in de archieven, met hulp van historicus Hans Suijs
  ([Metaheerhuis, 2016](https://www.goudsmetaheerhuis.nl/stolpersteine/plaatsingen-2016)). Mieke Steensma vertelde het zelf: in een
  [interview uit 2002](https://www.philips-kommando.nl/erfgoed/interviews.php?tonen=Ja&pagina=totaal&id_interview=66&interview=24&personalia=16), met geluid en tekst, en in haar boek ‘Zo was het ongeveer’ (1984).
- **Alles over wat Mieke deed, komt van Mieke.** De [toespraak van haar dochter](https://www.nmkampvught.nl/media/wepb1zzf/toespraak-jetske-van-den-burger-892024-nm-kamp-vught.pdf) (2024), het Gemeenteblad, Nieuwsbrief 145 en de
  [scriptie van Lieke van Eerdt](https://www.eur.nl/sites/corporate/files/VanEerdtThesis.pdf) (2009, blz. 70–74; daar zegt ze dat ze gewoon haar vriendinnetje had willen helpen) volgen haar. Samen zijn ze één stem. Ook het paneel in haar straat doet dat waarschijnlijk: daarom staat het jaartal van haar arrestatie
  (1943) in het gemarkeerde deel.
- **De tas en de Goudse Glazen.** Mieke werd opgehaald in de apotheek waar ze werkte. De apothekeres vond verboden krantjes in haar tas en verstopte ze in een kist met Goudse Glazen,
  ‘onder het stro’, in de spoelkelder. Van Dam somt op waar alle ramen lagen (blz. 27); de apotheek staat er niet bij. Het blijft dus open, met die opmerking erbij. De apotheek zat volgens Mieke in het gebouw van
  het huidige Museum Gouda.
- **Carla’s dood.** Het Joods Monument en het Metaheerhuis: 30 september 1944, ‘Midden-Europa’. Mieke hoorde dat het tyfus was. Daarom staat er ‘kwam om’, en niet ‘werd vermoord’.
- **De padvindsters.** [Scouting Nederland](https://vrijheid.scouting.nl/~documents/scouts-in-de-oorlog/joodse-scouts/joodse-scouts-carla-mogendorff/?layout=file) vond Carla terug in het blad De Padvindster van 15 maart 1940: het hoofd van de Finse padvindsters bedankte haar voor de hulp aan Finland. Voor wat Mieke deed
  volgt ook dat stuk het interview.
- **De klas.** Ies Cohen overleefde, en schreef: ‘Ik gedenk hier mijn klasgenootjes’. Zijn herinneringen heten ‘De oorlogsjaren van Ies Cohen’. We kennen ze alleen uit de aanhalingen van het Metaheerhuis.
  Een exemplaar ligt waarschijnlijk bij [Yad Vashem](https://collections.yadvashem.org/en/documents/14383555) (nog niet geopend). Wie ze leest, kan twee open feiten oplossen: `school.tuin` en `school.klas`.
- **Bewust niet in het spel:** hoe de politie bij Mieke, Carla en Margarete kwam. De bronnen spreken elkaar daarin tegen en noemen namen. Ook de namen van helpers en buren uit het interview staan nergens in het
  spel of in deze documenten.
- **Niet gebruikt:** de padvindsters op de zolder van de Waag, ‘lange tijd geleid door Mieke Steensma’ (Dicky ten Bergen in [Tidinge 2016 nr. 4](https://www.diegoude.nl/jaargang-34-n-4-2016/)). Welke jaren dat waren, staat er niet bij.
  Als dat duidelijk wordt, past het bij het spoor over de Waag.

## De namen op de gedenkpagina van hoofdstuk 3

De pagina toont nu de 64 namen van de Stolpersteine voor Oosthaven 31 (`src/data/names.ts`). Drie lijsten zijn naast elkaar
gelegd: het Gouds Metaheerhuis (route, halte 10), Gouda 40-45 en de bewonerslijst van het Joods Monument.

- 55 namen staan in alle drie letterlijk hetzelfde. Bij de andere negen verschilt een letter of een voornaam; daar volgt het
  spel de schrijfwijze die in twee lijsten staat.
- De leeftijden zijn nagerekend met de data van het Joods Monument. Twee lijsten hebben een klein foutje: **Lion Heijmans** werd 80
  (het Metaheerhuis schrijft 79), **Lilli Marie de Leeuw-Dreijfus** 23 (Gouda 40-45 schrijft 22). Fijn om door te geven.
- Niet iedereen is op 9 april 1943 uit het huis gehaald: Bertus en Jacoba Meijer waren eerder naar Amsterdam gegaan. Daarom staat
  er ‘zij woonden of werkten in dit huis’.
- Basia Austeiczer-Udler, de moeder van een van Christina’s onderduikers, staat er terecht niet bij. Zij woonde er vanaf november 1942, maar verhuisde op
  27 februari 1943 naar de Sophiastraat; haar steen ligt aan de Graaf Florisweg 98 ([Metaheerhuis](https://www.goudsmetaheerhuis.nl/verhaal-van-basia-austeiczer-udler-en-haar-dochter-bertha)). Nieuwsbrief 150 schrijft dat ze er in april nog woonde.
- Volgens Gouda 40-45 zijn 55 van de 64 in Sobibor vermoord. De anderen stierven in Auschwitz (vijf), Westerbork, Dachau,
  Bergen-Belsen, en één in ‘Midden-Europa’.

De zeventien namen van het Sint Jozefpaviljoen (26 november 1944) staan compleet bij
[Gouda 40-45](https://gouda4045.nl/lijst/bombardement-sint-jozef-paviljoen). Een artikel van Die Goude noemt 29 november en de
grafsteen 28 november; de plaquette en de overige bronnen 26 november.

## Waar bronnen elkaar tegenspreken

Het spel kiest niet. Wat hier vet staat, heeft een kaart ‘Bronnen verschillen’ (`src/data/disputes.ts`).

- **Bevrijding:** 5 mei (Scheygrond, Van Dam) of niet (Kooistra). De RAF kwam op 7 mei (Canon) of 8 mei (Verhoeve, Wikipedia). Wie de Duitse
  commandant liet komen: James (Verhoeve) of de Binnenlandse Strijdkrachten (Scheygrond, via Wikipedia).
- **Soldaten in de Sint-Jan, mei 1940:** Duitse (Kroniek) of Nederlandse wielrijders (Wikipedia). Van Dam noemt een bataljon Nederlandse huzaren-wielrijders
  in Gouda op de dag van de capitulatie, maar niet de kerk (blz. 147–148, aangehaald in het rapport over Waddinxveen van 2021).
- **Polders onder water:** nooit gebeurd (De Kruijf, 2007), smalle stroken in 1944 (RAAP, 2011) of grote delen in 1943 (Canon).
- **De bommen op de Nobelstraat, september 1944:** bedoeld voor de kaarsenfabriek (Kooistra), of in een buurt zonder bekend doel (REASeuro, 2011).
- **Bewoners van Oosthaven 31:** Auschwitz (Itterzon 1972, Denslagen 2001) of Sobibor (Joods Monument, Metaheerhuis, Gouda 40-45).
- **Doden van 6 november 1944:** acht (Kooistra), of uiteindelijk meer dan tien (Gouda 40-45). Die laatste site schrijft op een andere pagina ‘acht
  personen uit Gouda’: misschien tellen ze niet dezelfde mensen. Ook het aantal vliegtuigen verschilt (80 of 138).
- **Kinderen en honger**, **aantal namen bij Sint-Joris** (521, 523, ‘meer dan vijfhonderd’), **jaar van de Wielrijdersbank** (1941 of
  1947; de politie noemt de bank al in een rapport van 13 juni 1941), **Goudse Zeilweek in 1942**.
- Zonder kaart: wie de voetbalbonden in 1940 samenvoegde (de Duitsers, of de bonden zelf om hen voor te zijn); vier of vijf luidklokken; vertrek van de mannen uit Rotterdam om vijf of zeven uur; Havensluis dicht in 1954 of 1956;
  Lazaruspoortje terug in 1964 of 1965; synagoge ingewijd in 1827 of 1832; 257, bijna 300 of ongeveer 500 Joodse Gouwenaars vóór de
  deportaties; 385 tot 390 slachtoffers; 64 of 65 stenen voor het huis; fietsen inleveren op 12 juni, 24 juni of 24 juli 1942; Blaeu 1648 of 1649;
  Duitse doden op 26 november 1944: vijftien (Canon) of nooit bekendgemaakt (Gouda 40-45, Nationaal Comité); varkensmarkt weg van de Turfmarkt in
  1635 (Kroniek) of 1644 (Denslagen); voedsel uit de lucht bij Gouda ‘eind april’ (Canon) of ‘tussen 2 en 5 mei’ 1945 (Vink); acht of negen kogels bij Toon
  Pille, en zijn steen onthuld op 30 of 31 augustus 2012; agent Willem Knecht opgepakt eind januari of op 28 februari 1942 (allebei op dezelfde pagina).

## Wat nog open staat, en wat het zou oplossen

- **Het boek van Van Dam** (‘Gouda in de Tweede Wereldoorlog’, 1995, herdruk 2006). De inhoudsopgave staat online, dus deze bladzijden zijn te vinden:
  45–54 (mei 1940, De Zalm: `spoor.zalm.staf`, `kerk.soldaten`), 64–72 (avondklok, NSB-burgemeesters: `stadhuis.liera`), 77–82 (de Sint-Jan, de klokken:
  `sintjan.toren`), 95–107 (het nepvliegveld: `bommen.kooistra`; de bom bij de bank: `spoor.bank.bom`), 110–113 (Nobelstraat: `kaarsen.huizen`,
  `kaarsen.doel`), 131–133 (Natura: `natura.*`), 148–154 (De Flitspuit:
  van wanneer tot wanneer), 222–223 (de mannen uit Rotterdam in de kerk: `spoor.kerk.nacht`), 235–260 (honger en voedseldroppings), 265–280 (bevrijding: `liberation.may`),
  285–298 (het kamp: hoeveel mensen, tot wanneer, en `gewoon.kamp.namen`). Natura heeft daarna nog een tweede bron nodig.
- **Het Streekarchief Midden-Holland:** toegang 0196 (LO Gouda en De Flitspuit), 0198 (gastenboek van het soldatentehuis), 0200 (zeilweek), het archief van
  het vluchtelingencomité (weeshuis), het adresboek 1940–1945 (Hoge of Lage Gouwe 30), bekendmakingen (spertijd in Gouda) en de dagrapporten van de
  politie (Ac 346, doos 300–304): daarin staat elke bom, met tijd en huisnummer. En het archief van de Kaashandel Maatschappij ‘Gouda’
  ([0470, inventaris](https://samh.nl/images/PDF/AC0470_Archief_van_de_Kaashandel_Maatschappij_Gouda_NV_1870-1970.pdf)): hoe de kaasstad de oorlog doorkwam.
- **De vrouwen in het verzet:** het boek ‘Frits S.S. van Stolwijkersluis’ van Corrie de Kool (2009) en de bijlage ‘De laatsten van Trouw’ (1 mei 2010) voor
  Hannie Sierink (`sierink.kool`, `sierink.voorzichtig`), de brief van Christina van der Stam uit 1945 in het Streekarchief (`stam.kwartier`, `stam.vrouwen`).
- **Tidinge 2025 nr. 2:** het interneringskamp op het terrein van de kaarsenfabriek (de namen van de loodsen, het aantal mensen), en de burgemeesters.
- **Sijes, ‘De razzia van Rotterdam’:** de nacht van 10 op 11 november 1944 in de Sint-Jan.
- **Kranten uit de tijd zelf:** het ons kaas per week, de kaasmarkt van 1937, de regels voor fietsbanden, de Winterhulp in Gouda, het voetbal en de
  spertijd in 1944. De beste vindplaatsen, met een link per bericht, staan in [krantenlijst.md](krantenlijst.md): Delpher en de krantenbank van
  Leiden (leiden.courant.nu) zijn alleen voor mensen te openen. Voor het voetbal is er ook rsssf.org, nog niet geprobeerd.
- **Ter plekke kijken:** de inslagen op het station, de tekst op de Wielrijdersbank, de tegels van Bonera, de panelen bij Sint-Joris.
- **Het stuk zelf is de bron:** vier affiches (bonnen, eenpansmaaltijd, brandstof, ‘Spaar deze boom’), de programma’s van de zeilweek, het
  gastenboek en de toespraak van burgemeester Verhoeve. Daar komt waarschijnlijk nooit een tweede bron bij. Ze blijven gemarkeerd,
  tenzij de maker besluit dat een archiefstuk zelf genoeg is.
- **Eén kenner:** het verhaal over de pijpen rust op het artikel van R. Stam, dat over het draailicht op Erik Kooistra (`bommen.kooistra`).

**Zelf te openen in een browser.** Deze sites laten zich niet automatisch lezen, dus zijn ze niet gebruikt. Een mens kan er wel terecht:
- [Het hoofdstuk over de politiek uit ‘Duizend jaar Gouda’](https://oudewebsite.diegoude.nl/wp-content/uploads/2016/03/Duizend-Jaar-Gouda-Politiek-17.pdf): de verzetsgroepen, de LO en ‘Natura’ (`natura.lo`, `natura.papieren`).
- [Leden van het Natura-netwerk](https://www.natura-apparaat.nl/leden-van-het-natura-netwerk/): Bennis, Haring en Aantjes (`natura.gouwe30`, `natura.boskoop`, `natura.papieren`).
- [De Jong, deel 4](https://resolver.loedejongdigitaal.nl/nl.vk.d.4-1?view=html), doorzoekbaar: burgemeester James en Ypenburg (`stadhuis.landoorlog`, `stadhuis.paratrooper`).
- [Delpher](https://www.delpher.nl) en de [Leidse krantenbank](https://leiden.courant.nu), de kranten van toen: zie [krantenlijst.md](krantenlijst.md), met een link per bericht.
- Verder: samh.nl, kranten.samh.nl, beeldbankwo2.nl, oorlogsbronnen.nl, historiek.net, tracesofwar.com, wetten.overheid.nl, veggouda.nl, verbum.nl, pure.uva.nl
  en stadsarchief.rotterdam.nl (controle op robots of dicht voor programma’s), goudsepost.nl, geschiedenislokaalmiddenholland.nl en tracesofwar.nl (de sites vragen dit
  soort programma’s weg te blijven), knvb.nl (het voetbal van 1944, `voetbal.stop`), vergetenkinderen.eu (gaf geen antwoord) en indebuurt.nl (niet toe te voegen).

## Leestips

**Eerst dit**
- [De muren spreken](https://www.nmkampvught.nl/media/hzanuktb/de-muren-spreken-als-pdf.pdf) van dominee A. Dubois (1946), gratis bij Nationaal Monument Kamp Vught. Hij vroeg stadgenoten die gevangen hadden
  gezeten om hun verhaal. Burgemeester James vertelt (blz. 15–26) hoe de Duitse commandant opbelde: binnen een uurtje zou hij terug zijn. Het werd een jaar. Hij gooide een speld weg en ging
  hem weer zoeken, om de tijd door te komen, en tekende op wc-papier, dat in beslag werd genomen als eigendom van de staat. Briefjes van een
  medegevangene gingen mee naar buiten in een afscheidskus. Mevrouw van der Stam (blz. 27) zat vast voor hulp aan Joden, wethouder Polet (blz. 29–58) kwam in Buchenwald.
- [WO2 Midden-Holland op de kaart](https://www.wo2-middenholland.nl) van het Streekarchief: 739 plekken, 522 in en bij Gouda. De meeste zijn slachtoffers, met naam en huis; bij de verhalen staat de bron. De mooiste voor dit spel:
  - [Christina van der Stam-van de Water](https://www.wo2-middenholland.nl/verzet/verzet-gouda/christina-van-der-stam-van-de-water/pointofinterest/detail): zij bracht Joodse onderduikers naar hun adres. Bij haar
    arrestatie in 1944 vroeg ze de SD’er of hij zich kon legitimeren. Hij bleef een kwartier weg om dat te regelen, en zo lang hadden haar onderduikers om zich te verstoppen.
  - [Politieagent Willem Knecht](https://www.wo2-middenholland.nl/verzet/verzet-gouda/politieagent-willem-knecht/pointofinterest/detail): riep in de eerste helft van 1940 al mensen bijeen over verzet.
  - De Joodse families van Gouda, onder wie [Van Collem en Schenkolewski](https://www.wo2-middenholland.nl/joods-leven/joods-leven-gouda/families-van-collem-en-schenkolewski/pointofinterest/detail),
    [Van Tijn met dansschool Ter Gouw](https://www.wo2-middenholland.nl/joods-leven/joods-leven-gouda/familie-van-tijn/pointofinterest/detail) en [de Joodse jeugdfarm](https://www.wo2-middenholland.nl/joods-leven/joods-leven-gouda/de-joodse-jeugdfarm/pointofinterest/detail). Ze leunen op Soesja Citroen, ‘Hier woonden’ (2020).
  - Een bericht uit de Goudsche Courant van 15 juli 1944: elke ochtend gingen twee- tot driehonderd Goudse kinderen met de trein erwten plukken, voor vier à vijf cent per kilo.
- [Alle bommen op Gouda](https://www.odmh.nl/publish/pages/1119/vooronderzoek_conventionele_explosieven_gouda.pdf) (REASeuro voor de gemeente, 2011): per bombardement de politierapporten zelf (met foto’s van de
  getypte bladen), de logboeken van de RAF, luchtfoto’s en een kaart. Daarin ook een passagierstrein die op 5 september 1944 bij Gouda werd beschoten, met zes doden.
- [Gouda in de Tweede Wereldoorlog](https://www.boekhandelsmit.nl/9789059721142/) van Rinus van Dam: de boekhandel laat de inhoudsopgave en de eerste 28 bladzijden gratis
  lezen. Daarin staat glas voor glas waar de ramen van de Sint-Jan verstopt lagen.

**Mensen**
- [Ies Cohen en Oosthaven 31](https://stolpersteine-guide.de/de/biografie/4025/oosthaven-31) (Stolpersteine Guide, Nederlandse tekst): de jongen stond aan de overkant van het water en zag van twee kanten een agent het
  huis in gaan. Zijn vader, die er tijdelijk werkte, ontsnapte over een schutting. Ook familie van de dichter Leo Vroman woonde in het huis.
- [Een schip met 45 kinderen uit Reeuwijk](https://nos.nl/bevrijdingsjaar/bericht/2327905) (NOS): dominee Warmenhoven voer met ondervoede kinderen naar Hoogeveen, zonder te weten of daar iemand op hen wachtte.
- [Vrouwen in Gouda in het verzet? Een oproep](https://www.diegoude.nl/wp-content/uploads/2024/10/Nieuwsbrief-nr.140-oktober-2024-bronbestand.pdf) (Nieuwsbrief 140, blz. 25): vrouwen lopen op 16 juni 1945 mee in
  de parade van de Binnenlandse Strijdkrachten op de Fluwelensingel. Vijf Goudse namen zijn bekend, hun verhaal nog niet. Die Goude zoekt wie meer weet.
- [Hannie Sierink en Mieke Steensma](https://www.diegoude.nl/nr-145-september-2025/) (Nieuwsbrief 145): een echte Goudse koerierster, ‘Jopie’, en een
  apothekersassistente die Vught en Ravensbrück overleefde. Zij kregen allebei een straatnaam in Oosterwei.
- [Mieke Steensma vertelt zelf](https://www.philips-kommando.nl/erfgoed/interviews.php?tonen=Ja&pagina=totaal&id_interview=66&interview=24&personalia=16) (Stichting Geschiedschrijving Philips-Kommando, 2002): ruim drieënhalf uur, te
  beluisteren en te lezen. Over Carla, de tas in de kist met Goudse Glazen, het zingen in het Maleis, en de kampen. De mooiste vondst van deze ronde.
- [Carla Mogendorff](https://vrijheid.scouting.nl/~documents/scouts-in-de-oorlog/joodse-scouts/joodse-scouts-carla-mogendorff/?layout=file) (Scouting Nederland): de juf van het Joodse schooltje als padvindster.
- [Plaatsingen 2016](https://www.goudsmetaheerhuis.nl/stolpersteine/plaatsingen-2016) (Gouds Metaheerhuis): Helga Kahlenberg, Carla Mogendorff en Margarete Dieckhoff, met wat Ies Cohen over zijn klas schreef.
- [Het Joodse schooltje in Gouda](https://www.joodsmonument.nl/nl/page/709698/het-joodse-schooltje-in-gouda.) (Joods Monument): de schoolfoto. Mooi om toestemming voor te vragen, voor de gedenkpagina.
- [De stencilpost van Stolwijkersluis](https://www.documentatiegroep40-45.nl/stencilpost-stolwijkersluis-ontmaskerd/) (Reformatorisch Dagblad, 2009): onderwijzer Theo de Kool, 97, ziet zijn koerierster Jopie na
  meer dan zestig jaar terug. Bij een razzia werd zijn huis per ongeluk overgeslagen.
- [Sara Teixeira de Mattos](https://www.diegoude.nl/nr-146-oktober-2025/) (Nieuwsbrief 146): de directrice van Oosthaven 31. Zij verbrandde haar valse
  persoonsbewijs op de avond van de deportatie, omdat ze haar mensen niet alleen wilde laten.
- [Jopie van der Laan](https://gouda4045.nl/lijst/johanna-antonia-van-der-laan/), twee jaar, en [Wimpie Kleinherenbrink](https://gouda4045.nl/lijst/wilhelmus-kleinherenbrink/), twaalf: de bommen van
  6 november 1944 op de Boelekade. Jopie staat pas op de slachtofferlijst sinds haar zus die in 2013 las.
- [Abraham de Korte](https://gouda4045.nl/lijst/abraham-de-korte/): banketbakker met gedropte wapens in een pakhuis op de Punt dat hij voor de helft aan de
  Ortskommandant verhuurde. Van Dam noemt dat pakhuis ook, dus hier liggen al twee bronnen klaar voor een nieuw spoor.
- [Willem Dercksen sr.](https://gouda4045.nl/lijst/willem-johannes-dercksen-sr/) (de LO in Gouda) en [Johan Prinsenberg](https://gouda4045.nl/lijst/johan-prinsenberg/) (Putten).
- [Cornelis Koster](https://www.4en5mei.nl/oorlogsmonumenten/zoeken/2307/gouda-plaquette-in-het-ns-station/), spoorman, met een plaquette in het station: een mogelijk nieuw spoor.
- [Toon Pille](https://goudsdagblad.nl/Vroeger/erkenning-en-straatnaambord-voor-toon-pille1): hoe hij in 2019 alsnog op de Erelijst kwam.
- [Alle bewoners van Oosthaven 31](https://www.joodsmonument.nl/nl/page/45346/centraal-israelitisch-oude-mannen-en-vrouwenhuis) bij het Joods Monument, elk met een eigen pagina, en de
  [Stolpersteineroute](https://www.goudsmetaheerhuis.nl/stolpersteine-route-10-oosthaven-31) van het Metaheerhuis met zestien haltes.

**Om te lezen**
- [De kaaspakhuizen aan de Kattensingel](https://www.ruimtelijkeplannen.nl/documents/NL.IMRO.0513.0501DeBlaauweHaan-DF01/b_NL.IMRO.0513.0501DeBlaauweHaan-DF01_tb1.pdf) (J. Dijkstra, ADC Rapport 5312, 2021): de Kaashandel Maatschappij ‘Gouda’ van
  1870 tot 1972, met oude foto’s en tekeningen.
- [Zuivel in de krant, 1940–1945](https://zuivelhistorienederland.nl/_wp_pdf/MAP_1940-45-Zuivelhistorienederland-WOII-knipsels_2012-06-14.pdf) (Zuivelhistorie Nederland): 142 bladzijden berichten over melk, boter en kaas.
- [Het archief van de voetbalbond](https://www.nationaalarchief.nl/onderzoeken/archief/2.19.123/download/pdf) (inventaris van het Nationaal Archief): hoe de bonden in juli 1940 één werden. De afdeling Gouda heeft er een eigen
  hoofdstuk, met de berichten uit de Goudsche Courant van 1941, 1942 en 1943.
- [De droge roes](https://www.cbs.nl/-/media/imported/documents/1999/47/index1455.pdf) (CBS, 1999): waarom er in de oorlog in zoveel tuinen tabak stond.
- [Het enige schilderij van de Sint-Jan van binnen](https://www.ngv.vic.gov.au/essay/the-interior-of-st-janskerk-at-gouda-by-hendrick-cornelisz-van-der-vliet) (National Gallery of Victoria): uit 1662, en herkend door de koster van Gouda.
- [Een tankval van de Vordere Wasserstellung](https://www.ruimtelijkeplannen.nl/documents/NL.IMRO.0627.HospiceWveen-0401/b_NL.IMRO.0627.HospiceWveen-0401_tb3.pdf) (RAAP, 2011): wat archeologen
  van de Duitse linie terugvonden, en wat er van de plannen terechtkwam.
- [Waddinxveen in de oorlog](https://www.odmh.nl/publish/pages/1119/ro-210270_74311_actualisatie_hvo-oo_gemeente_waddinxveen_versie_1-0.pdf) (2021): ooggetuigen van 11 mei 1940, en karabijnen die uit de Reeuwijkse plassen zijn gevist.
- [Stationsgebied Gouda, kavel 5](https://www.ruimtelijkeplannen.nl/documents/NL.IMRO.0513.BPHotelkavel-DF01/b_NL.IMRO.0513.BPHotelkavel-DF01_tb16.pdf) (Expload, 2018): de bom van 2010 lag op zeveneneenhalve meter diep.
- [100 jaar Elfstedentocht](https://anderetijden.nl/programma/1/Andere-Tijden/aflevering/290/100-jaar-Elfstedentocht) (Andere Tijden): de tochten van 1941 en 1942, met Fred Lobatto, die als Joodse Amsterdammer
  onder de naam ‘Van den Heuvel’ meereed en twee keer zijn kruisje haalde. Een mooi verhaal voor ‘IJs op de singels’, nu nog met één bron.
- [De bioscoop in de oorlog](https://www.dbnl.org/tekst/_vri013boek10_01/_vri013boek10_01_0190.php) (Vrij Nederland, 1990): waarom de zalen vol bleven zitten.
- [Het bevrijdingsjaar](https://nos.nl/bevrijdingsjaar) van de NOS: het nieuws van september 1944 tot september 1945, dag voor dag.
- [Negenentwintig burgemeesters en hun portretten](https://www.diegoude.nl/publicaties/uitgaven/burgemeesters-van-gouda/burgemeesters/) (1963): alle portretten tekende James zelf. Hij was weer gaan tekenen in
  de oorlogsjaren, die hij deels in de gevangenis doorbracht.
- [De meeste agenten probeerden er het beste van te maken](https://www.diegoude.nl/2024-11-25-meeste-agenten-probeerden-er-het-beste-van-te-maken/): lezing van Ronald van der Wal over de Goudse politie.
- [De Schrik van Gouda](https://www.diegoude.nl/2010-01-18-de-schrik-van-gouda/): lezing van Jan Kompagnie over SD-man Han Balvert.
- [Wielrijders-depot Gouda](https://www.diegoude.nl/publicaties/oud-gouda/wielrijders-depot-gouda): met Albert Plesman, later van de KLM, en een muziekkorps op de fiets.
- [Hongerwinter in Gouda](https://www.nationaalarchief.nl/beleven/verhalenarchief/hongerwinter-in-gouda) van Frans Tillemans (Nationaal Archief).
- [Sint-Joris en de draak](https://vanberkelbeelden.pictures/beeldhouwers/s-z/oswald-wenckebach/sint-joris-en-de-draak) (Kijken naar beelden): het tijdelijke kruis van 1946 en het ontwerp dat het niet werd, met een foto.
- [De klokkenvordering in Nederland](https://www.cultureelerfgoed.nl/actueel/weblogs/bibliotheek/2026/parels-uit-het-depot-klokkenvordering) (Rijksdienst, 2026): hoe 6700 klokken uit de torens kwamen, en hoe een schip met gestolen klokken bij Urk strandde.
- [Koudegolf](https://www.knmi.nl/kennis-en-datacentrum/uitleg/koudegolf) (KNMI), met de winter van 1942.
- [Houwink ten Cate over burgemeesters en het Landoorlogreglement](https://www.dbnl.org/tekst/_bij005199001_01/_bij005199001_01_0013.php) (BMGN, 1990), de achtergrond bij Het trage bureau.
- J. Presser, ‘Ondergang’, en ‘Dagboekfragmenten 1940–1945’ (1954), beide gratis bij de DBNL. In dat laatste staan ooggetuigen van de mannen die in
  november 1944 naar Gouda werden gebracht, en geruchten over Gouda uit de meidagen van 1945.
- L.E. Winkel, ‘De ondergrondse pers’, gratis als pdf (adres in `boek.winkel`), met De Vrije Gedachte en haar lege grafkelder.

**Gevonden, nog niet geopend**
- De brieven van 54 Goudse oorlogsgevangenen aan dominee Dubois, en de podcasts van Peter Beukema daarover, onder meer over [Willem Knecht](https://www.triplers.nl/blog/2025/04/03/podcast-willem-knecht-illegale-pers/) en
  [Christina van der Stam](https://www.triplers.nl/blog/2025/04/17/podcast-christina-vd-stam-vd-de-water-jodenhulp/) (de tekst is gelezen, het geluid niet beluisterd).
- ‘Omzien naar kinderen’ (Horstra), over de kindertransporten uit Gouda ([catalogus](https://www.bibliotheek.nl/catalogus/titel.061479497.html/omzien-naar-kinderen/)), en [vergetenkinderen.eu](https://www.vergetenkinderen.eu) over 45 kinderen
  uit Reeuwijk die per schip naar Drenthe gingen: misschien de tweede bron voor `hongerwinter.vuilnisauto` en `kinderen.ikb`.
- Tidinge 2025 nr. 2, een themanummer over de oorlog (NSB, luchtbescherming, oorlogskinderen, het interneringskamp).
- [Een geschutsstelling in Moordrecht](https://www.academia.edu/6570854/Een_geschutsstelling_in_de_Vordere_Wasserstellung._Onderzoek_van_een_toevalsvondst_aan_de_Vijfde_Tochtweg_te_Moordrecht_gemeente_Zuidplas_), ook van de Duitse linie.
- [Vliegtuigbommen bij de A20](https://www.rijkswaterstaat.nl/nieuws/archief/2024/11/vliegtuigbommen-uit-tweede-wereldoorlog-bij-de-a20-80-jaar-terug-in-de-tijd) (Rijkswaterstaat, 2024).
- L. de Jong, [Het Koninkrijk der Nederlanden in de Tweede Wereldoorlog](https://www.niod.nl/publicaties/het-koninkrijk-der-nederlanden-in-de-tweede-wereldoorlog), helemaal gratis bij het NIOD.
- [Het verhaal achter de steen van Toon Pille](https://gereformeerdekerken.info/2018/05/04/het-verhaal-achter-de-steen-van-toon-pille/).

**Al twee bronnen, nog niet in het spel**
- Agent Willem Knecht: het verzet zat ook bij de politie (kaart van het Streekarchief, en de lezing van Ronald van der Wal). Past bij ‘Gouda drukt door’.
- Het pakhuis van Abraham de Korte op de Punt (Gouda 40-45, Van Dam, en het straatnaambord in Oosterwei).

**Mogelijke nieuwe sporen in de stad**: de gevelsteen van molen De Korenbloem in een muur van de Koningshof; de resten van een Duitse bunker aan de Oostringdijk
(lezing De Kruijf, 2007); een paar kisten van de Goudse Glazen die nog in de Sint-Jan staan, rechts van het orgel; de Boelekade, waar op 6 november 1944 de
huizen instortten; het puin van de verbrande stad van 1438 onder het stadhuis; de lege plek van de bommen van 25 februari 1941 aan de Fluwelensingel, bij de
nummers 42 tot 44 (al twee bronnen: Kooistra en REASeuro); de schuilloopgraaf op Klein Amerika, te zien op een luchtfoto van 26 februari 1945.
