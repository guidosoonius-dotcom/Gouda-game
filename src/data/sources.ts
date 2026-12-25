/**
 * Register of every factual claim and real name shown to players.
 * Rule (CLAUDE.md #7): nothing here is presented as fact until `verified` is true
 * and `source` points at a checkable reference.
 */
import type { RefId } from "./refs";
import { SPOREN_FACTS } from "./facts-sporen";
import { NATURA_FACTS } from "./facts-natura";

export interface Fact {
  /** Player-facing Dutch sentence. */
  claim: string;
  /** Where the claim was (or must be) checked. */
  source: string;
  /** The same sources as links (`refs.ts`); none while the source is still "nog te bepalen". */
  refs?: readonly RefId[];
  /** What exactly still needs checking. */
  todo?: string;
  verified: boolean;
}

const UNSOURCED = "nog te bepalen (Streekarchief Midden-Holland / Sint-Janskerk Gouda)";

export const FACTS = {
  // Not shown through FactText: the credit sits as plain text in `AboutSheet` ("Over dit spel"), as
  // the map caption did before it. Recorded here so it is checked like every other claim.
  "kaart.blaeu": {
    claim: "De kaart op het beginscherm is een plattegrond van Gouda door J. Blaeu, 1649, publiek domein.",
    source: "nog te bepalen (herkomst van het kaartbestand; Wikimedia Commons / Toonneel der Steden)",
    todo: "controleer jaar en editie (1649 eerste druk, 1652 Toonneel der Steden) en de rechten van de gebruikte scan",
    verified: false,
  },
  "glazen.what": {
    claim:
      "De oudste hangen er al sinds de zestiende eeuw: de Goudse Glazen, de gebrandschilderde ramen van de Sint-Janskerk.",
    source: "NGV, ‘The Interior of St Janskerk at Gouda’ (schenkingen tot 1603); Wikipedia, ‘Gebrandschilderde glazen in de Grote of Sint-Janskerk in Gouda’",
    refs: ["ngv", "w.glazen"],
    todo: "aantal glazen",
    verified: false,
  },
  "glazen.removed": {
    claim:
      "Dan komt 28 augustus 1939. Nederland mobiliseert, en direct daarna beginnen de werklieden. Paneel voor paneel lichten ze de ramen uit hun sponningen. Het glas verdwijnt in 201 houten kisten; in de sponningen komt dubbeldik vensterglas.",
    source: "Wikipedia, ‘Sint-Janskerk (Gouda)’; Canon van Nederland, ‘Goudse glazen in WOII’ (plan van 4 april 1939)",
    refs: ["w.sintjan", "canon.glazen"],
    todo: "uitvoerende glazenier; andere bron noemt september tot december 1939",
    verified: false,
  },
  "glazen.stored": {
    claim:
      "Gouda spreidt de kisten. In bankkluizen. In de kelders van boerderijen rond de stad. In het weeshuis van Moordrecht. En in 1943 gaan alle glazen naar de rijkskluizen bij Vogelenzang.",
    source: "Wikipedia, ‘Sint-Janskerk (Gouda)’; Canon van Nederland, ‘Goudse glazen in WOII’",
    refs: ["w.sintjan", "canon.glazen"],
    todo: "welke bankkluizen (in de stad?) en data van de transporten",
    verified: false,
  },
  "glazen.returned": {
    claim: "Na de bevrijding zijn de glazen teruggeplaatst. Je kunt ze vandaag in de kerk zien.",
    source: UNSOURCED,
    todo: "jaar van terugplaatsing; of er originele kisten in de kerk staan",
    verified: false,
  },
  "rotterdam.bombing": {
    claim:
      "Dinsdag 14 mei 1940. De binnenstad van Rotterdam wordt gebombardeerd.",
    source: "nog te bepalen (NIOD / Stadsarchief Rotterdam)",
    todo: "tijdstip; of de rook vanuit Gouda zichtbaar was",
    verified: false,
  },
  "vroman.flight": {
    claim:
      "De in Gouda opgegroeide dichter en bioloog Leo Vroman vluchtte in mei 1940 naar Engeland.",
    source: "nog te bepalen (biografie / Literatuurmuseum)",
    todo: "datum, route en vervoermiddel",
    verified: false,
  },
  "press.gouda": {
    claim:
      "Ook Gouda heeft zijn illegale bladen. De Flitspuit verschijnt van 1941 tot 1943, later komt De Vrije Gedachte. Koeriers brengen ze rond, van hand tot hand.",
    source: "‘De Ondergrondse Pers 1940–1945’ (De Flitspuit); Canon van Gouda, ‘Tweede Wereldoorlog’ (De Vrije Gedachte); Streekarchief Midden-Holland, collectie 0196",
    refs: ["boek.winkel", "canon.gouda", "samh.0196"],
    todo: "drukkers en adressen; de Flitspuit werd gestencild, niet gedrukt",
    verified: false,
  },
  "oosthaven.home": {
    claim: "Aan de Oosthaven 31 was tot 1943 een Joods bejaardentehuis gevestigd.",
    source: "nog te bepalen (Joods Monument / Streekarchief Midden-Holland)",
    todo: "naam van het tehuis, aantal bewoners en personeel",
    verified: false,
  },
  "oosthaven.deportation": {
    claim: "In het voorjaar van 1943 zijn de bewoners weggevoerd. Bijna niemand van hen heeft de oorlog overleefd.",
    source: "nog te bepalen (Joods Monument / Stichting Stolpersteine Gouda)",
    todo: "datum, route, aantallen en alle namen",
    verified: false,
  },
  "station.raid": {
    claim:
      "Op zondagmiddag 26 november 1944 om 16.44 uur vielen geallieerde vliegtuigen het station en het spoor bij Gouda aan. Bommen troffen ook het Sint Jozefpaviljoen, door de Duitsers als lazaret gebruikt; daar vielen doden.",
    source: "Gouda 40-45, ‘Bombardement Sint Jozef Paviljoen’; Nationaal Comité 4 en 5 mei, plaquette Sint Josefpaviljoen; Vooronderzoek conventionele explosieven Gouda (2011)",
    refs: ["gouda4045.jozef", "4en5mei.jozef", "explosieven"],
    todo: "aantal doden: 17 (4 en 5 mei) of 16 Nederlandse en 15 Duitse (Canon van Gouda); namen; aantal toestellen (14, 18 of 26)",
    verified: false,
  },
  "lbd.role": {
    claim: "De Luchtbeschermingsdienst, in Gouda opgericht in 1938, hielp na een bombardement bij het redden en richtte schuilplaatsen in, ook op de Markt.",
    source: "Historische Vereniging Die Goude, ‘Bommen op Gouda’ (lezing Erik Kooistra); Streekarchief Midden-Holland, Ac 307 (LBD)",
    refs: ["diegoude.bommen", "samh.ac307"],
    todo: "schuilkelders bij het station; rol bij het alarm",
    verified: false,
  },
  "liberation.gouda": {
    claim: "In mei 1945 werd Gouda bevrijd.",
    source: UNSOURCED,
    todo: "datum en verloop van de bevrijding van Gouda: op 5 mei droeg de Ortskommandant de macht in De Zalm over aan de Binnenlandse Strijdkrachten en kwam burgemeester James terug (Canon van Gouda; Wikipedia), maar de eerste bevrijders kwamen pas op 7 mei (RAF) en 8 mei (Canadezen); Erik Kooistra (boek ‘80 jaar in dienst van de vrijheid’, 2025) corrigeert het verhaal dat Gouda op 5 mei werd bevrijd; gebruik dus niet ‘eerste stad’ of ‘bevrijd op 5 mei’ zonder die bron",
    verified: false,
  },
  "curfew.hours": {
    claim:
      "Vanaf 1 november 1940 gold in bezet Nederland een spertijd, aanvankelijk van middernacht tot vier uur. Later werd die vervroegd: voor Joden vanaf juni 1942 tot acht uur ’s\u00a0avonds, na aanslagen ook in Amsterdam, en vanaf september 1944 voor iedereen van acht tot vier.",
    source: "Wikipedia, ‘Avondklok’; Historiek, ‘Nederland in de Tweede Wereldoorlog: de bezetting’",
    refs: ["w.avondklok", "historiek.bezetting"],
    todo: "welke uren gold in Gouda in november 1942?",
    verified: false,
  },
  "locks.route": {
    claim:
      "In 1943 gaan polders ten westen van Gouda onder water: de Vordere Wasserstellung, een verdedigingslinie van water. De voedselproductie komt daardoor in gevaar.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’",
    refs: ["canon.gouda"],
    todo: "bron voor mensen of voedsel over water via de Goudse sluizen in 1944–45 (niet gevonden)",
    verified: false,
  },
  "sluis.rivier": {
    claim:
      "De Havensluis staat er sinds 1615, op de plek waar de Haven uitkwam op de Hollandse IJssel. Op die rivier was het eb en vloed. Ging de sluis open, dan voer je zo de rivier op.",
    source: "Gouda Waterstad, ‘De Havensluis’; Gouds Virtueel Sluizenmuseum, ‘Havensluis’; Wikipedia, ‘Havensluis’",
    refs: ["waterstad.havensluis", "sluizenmuseum.havensluis", "w.havensluis"],
    todo: "stond de sluis in oktober 1944 open voor schepen, en wie bediende hem?",
    verified: false,
  },
  "sluis.dam": {
    claim:
      "In 1954 is aan de rivierkant een dam voor de sluis gelegd, omdat het verkeer steeds drukker werd. Sindsdien vaart er geen schip meer door. De sluisdeuren zijn er nog.",
    source: "Gouda Waterstad, ‘De Havensluis’; Gemaal De Hooge Boezem, ‘Fietsroute Watersnood 1953’",
    refs: ["waterstad.havensluis", "hoogeboezem.1953"],
    todo: "het jaar: Gouda Waterstad noemt 1954, Gemaal De Hooge Boezem noemt 1957 voor de weg langs het Tolhuis",
    verified: false,
  },
  "sintjan.klokken": {
    claim:
      "De bezetter wil brons voor zijn oorlogsindustrie. In 1943 worden de klokken van de Sint-Jan gevorderd. Twee van de vier luidklokken gaan uit de toren. De twee grootste blijven hangen, omdat ze aan het carillon vastzitten. Na de oorlog worden de andere twee teruggehaald uit Hamburg.",
    source: "Wikipedia, ‘Sint-Janskerk (Gouda)’, onder ‘Klokken’; Rijksdienst voor het Cultureel Erfgoed, ‘De klokkenvordering in Nederland (1942-1943)’",
    refs: ["w.sintjan", "rce.klokken"],
    todo: "sloeg het uurwerk in oktober 1944 ook ’s\u00a0avonds nog? (de Canon van Gouda schrijft kortweg dat ‘de klokken’ zijn weggehaald)",
    verified: false,
  },
  // ---------- zijsporen (research Nov 2026; sources found, not yet checked by a historian) ----------
  "weeshuis.arrival": {
    claim:
      "3 april 1939. Veertig Joodse jongens komen aan bij het weeshuis aan de Spieringstraat. Ze zijn gevlucht uit nazi-Duitsland en komen uit het quarantainekamp in Rotterdam.",
    source: "joodserfgoedrotterdam.nl/gouda; NIW, ‘Wandelen in de mediene: Gouda’s glorie’",
    refs: ["joodserfgoed", "niw"],
    todo: "datum en aantal nalezen in het archief van het vluchtelingencomité (Streekarchief Midden-Holland)",
    verified: false,
  },
  "weeshuis.care": {
    claim:
      "De keuken wordt koosjer gemaakt. Er komt les, ook in het Nederlands.",
    source: "joodserfgoedrotterdam.nl/gouda",
    refs: ["joodserfgoed"],
    verified: false,
  },
  "weeshuis.help": {
    claim:
      "En Gouda helpt. Vrijwilligers verbouwen mee, de Goudsche Stoombleekerij doet gratis de was, en het personeel van de Garenspinnerij staat drie maanden lang 1 procent van het loon af.",
    source: "NIW, ‘Wandelen in de mediene: Gouda’s glorie’ (citaat Dekker)",
    refs: ["niw"],
    todo: "originele bron van het citaat zoeken",
    verified: false,
  },
  "weeshuis.end": {
    claim:
      "Er woonden uiteindelijk ruim honderd vluchtelingenkinderen. Eind 1939 werd de opvang opgeheven en gingen de kinderen naar tehuizen elders, vooral in Amsterdam. Twee op de drie overleefden de oorlog.",
    source: "NIW (110 kinderen, tweederde overleefde); joodserfgoedrotterdam.nl (120 kinderen, december 1939, Amsterdam)",
    refs: ["niw", "joodserfgoed"],
    todo: "aantal (110 of 120) en het aandeel overlevenden vaststellen",
    verified: false,
  },
  "stadhuis.refuse": {
    claim:
      "1940. De bezetter wil arbeiders uit Gouda om vliegveld Ypenburg te herstellen. Burgemeester K.F.O. James weigert mee te werken. Hij beroept zich op het Landoorlogreglement.",
    source: "Die Goude, ‘Gouda 1901–1965, Kroniek van Gouda’; L. de Jong, Het Koninkrijk der Nederlanden in de Tweede Wereldoorlog, deel 4",
    refs: ["diegoude.kroniek", "boek.dejong4"],
    verified: false,
  },
  "stadhuis.paratrooper": {
    claim:
      "In de meidagen zocht James een gevangen Duitse parachutist op in een cel van het politiebureau en zei hem: ‘Deutsche Pflicht, Deutsche Ehre, Deutsche Treue, ich kenne das, ich pfeife darauf.’",
    source: "L. de Jong, Het Koninkrijk der Nederlanden in de Tweede Wereldoorlog, deel 4 (citaat van James zelf)",
    refs: ["boek.dejong4"],
    verified: false,
  },
  "stadhuis.arrest": {
    claim:
      "Op 7 juni 1940 werd hij gearresteerd. Hij kreeg een jaar gevangenisstraf, die hij uitzat in Scheveningen, het ‘Oranjehotel’. Na zijn vrijlating in juni 1941 dook hij onder.",
    source: "Digitaal Namenregister Oranjehotel (K.F.O. James); Canon van Gouda, ‘Tweede Wereldoorlog’",
    refs: ["oranjehotel", "canon.gouda"],
    verified: false,
  },
  "stadhuis.liera": {
    claim:
      "Later wordt de NSB’er E.A.A. Liera burgemeester van Gouda. Uit de toren van de Sint-Jan en uit het stadhuis worden klokken weggehaald.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’ (canonvannederland.nl)",
    refs: ["canon.gouda"],
    todo: "datum van de benoeming en van het weghalen van de klokken",
    verified: false,
  },
  "stadhuis.return": {
    claim: "Op 5 mei 1945 kwam James terug op het stadhuis en werd hij weer burgemeester.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’; Digitaal Namenregister Oranjehotel",
    refs: ["canon.gouda", "oranjehotel"],
    verified: false,
  },
  "stadhuis.aanwijzingen": {
    claim:
      "Volgens de Aanwijzingen van 1937 bleven ambtenaren in oorlogstijd op hun post, zolang dat in het belang van de bevolking was. De bezetter mocht goederen en diensten vorderen en soldaten inkwartieren, maar niets eisen wat rechtstreeks met de oorlogvoering te maken had.",
    source: "Verzetsmuseum, kennisbank ‘Duits bestuur’; Berghapedia, ‘Aanwijzingen van 1937’; R. Bakker, ‘Landoorlogreglement en Aanwijzingen’ (Verbum)",
    refs: ["vzm.bestuur", "berghapedia", "boek.bakker"],
    todo: "tekst van de Aanwijzingen zelf nalezen (artikel 1 en de bepalingen over vorderingen)",
    verified: false,
  },
  "synagoge.building": {
    claim: "De synagoge aan de Turfmarkt werd in 1827 ingewijd. Al sinds 1798 kwam de Joodse gemeente van Gouda op deze plek bijeen.",
    source: "joodserfgoedrotterdam.nl/gouda; Joods Cultureel Kwartier, ‘Gouda’",
    refs: ["joodserfgoed", "jck"],
    verified: false,
  },
  "synagoge.war": {
    claim:
      "Van de ongeveer 500 Joodse Gouwenaars werden er tussen 1940 en 1945 zo’n 390 vermoord. In 1943 werd de synagoge geplunderd. De thorarollen waren verstopt en zijn na de oorlog teruggevonden.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’; Joods Cultureel Kwartier, ‘Gouda’",
    refs: ["canon.gouda", "jck"],
    verified: false,
  },
  "synagoge.after": {
    claim: "In 1950 moest de kleine Joodse gemeente het gebouw verkopen. Sindsdien is het een kerk van de Vrije Evangelische Gemeente.",
    source: "Wikipedia, ‘Synagoge (Gouda)’; veggouda.nl/turfmarkt",
    refs: ["w.synagoge", "veggouda"],
    verified: false,
  },
  "synagoge.plaque": {
    claim:
      "Sinds 9 september 1997 hangt op de deur een plaquette van Ralph Prins: het wapen van Gouda, waaruit één van de zes sterren is gescheurd. Elk jaar op 4 mei is hier een korte herdenking.",
    source: "veggouda.nl/turfmarkt; Canon van Gouda, ‘Tweede Wereldoorlog’",
    refs: ["veggouda", "canon.gouda"],
    verified: false,
  },
  "brood.ships": {
    claim:
      "Het ‘Zweedse wittebrood’ valt niet uit de lucht. Het wordt in Nederlandse bakkerijen gebakken, van meel dat het Zweedse Rode Kruis per schip aanvoert; de eerste schepen komen op 28 januari 1945 in Delfzijl aan. Vanaf eind februari en in maart 1945 wordt het in de steden verdeeld: 800 gram brood en 125 gram margarine per persoon.",
    source: "Andere Tijden, ‘Geschenk uit de hemel: de mythe van het Zweeds wittebrood’; Wikipedia, ‘Zweeds wittebrood’",
    refs: ["anderetijden", "w.wittebrood"],
    verified: false,
  },
  "brood.gouda": {
    claim:
      "In Gouda gaat het brood onder meer over de toonbank bij Albert Heijn aan de Markt.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’; Geschiedenislokaal Midden-Holland, ‘Zweedse wittebrood in Gouda (1945)’ (foto)",
    refs: ["canon.gouda", "geschiedenislokaal"],
    todo: "adres van de winkel in 1945",
    verified: false,
  },
  "brood.gouka": {
    claim: "Jan Gouka, toen een jongen, vond het brood ‘hemels gewoon’, vooral geroosterd.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’",
    refs: ["canon.gouda"],
    verified: false,
  },
  "markt.hunger": {
    claim:
      "Razzia’s en een ernstig tekort aan voedsel en brandstof maakten de laatste oorlogswinter zwaar. Eind april 1945 volgden voedseldroppings in de Zuidplaspolder, tussen Gouda en Moordrecht.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’",
    refs: ["canon.gouda"],
    verified: false,
  },
  // Sporen: things to look at on location (side layer of the map, `data/sporen.ts`)
  "spoor.glas.maker": {
    claim: "In de Sint-Janskerk hangt het Bevrijdingsglas uit 1947, ontworpen door Charles Eyck. Burgemeester James liet het maken, nadat alle glazen na de oorlog waren teruggeplaatst.",
    source: "Wim Denslagen, ‘De gebrandschilderde glazen in de Sint Janskerk, Gouda’ (DBNL), met verwijzing naar Dolder, Goudse Glazen (1995) en Vaandrager, Bevrijdingsglas (1997)",
    refs: ["boek.denslagen.glazen"],
    todo: "controleer het initiatief van James in een tweede bron; het glas heet glas 28a",
    verified: false,
  },
  "spoor.glas.beeld": {
    claim: "Bovenin het glas hangen donkere wolken met de ruiters uit Openbaringen 6, die dood en verderf zaaien. In het midden trekt een kleurrijke stoet voorbij, de vreugde van de bevrijding. Op de zijpanelen zie je de beproevingen van de oorlog, onder meer verdronken land, een brandende toren, een razzia en uitgehongerde mensen in de kampen.",
    source: "Wim Denslagen, ‘De gebrandschilderde glazen in de Sint Janskerk, Gouda’ (DBNL); Nationaal Comité 4 en 5 mei, ‘Gouda, Bevrijdingsglas’",
    refs: ["boek.denslagen.glazen", "4en5mei.glas"],
    todo: "twee bronnen stemmen overeen over de zijpanelen, maar ter plekke bevestigen; het razzia-paneel toont niet per se de nacht van 10 op 11 november 1944 in de kerk, zeg dat dus niet; dichtregel: Denslagen noemt Yge Foppema, 4en5mei de bundel ‘Oude en Nieuwe Geuzenliederen’",
    verified: false,
  },
  "spoor.station.inslagen": {
    claim: "In een aantal stalen balken van de overkapping van de perrons zijn de inslagen van de bommen uit november 1944 nog te zien, bij perron 3 en 5.",
    source: "Wikipedia, ‘Gouda railway station’; Verzetsmuseum Zuid-Holland; Tourism Utrecht, ‘Een andere kijk op het station’; TracesOfWar, ‘Granaatinslagen NS-station Gouda’",
    refs: ["w.station", "vzm.zh", "tourismutrecht", "tracesofwar"],
    todo: "ter plekke controleren of de balken na de renovatie van 2022 nog zichtbaar zijn en bij welke pijlers precies",
    verified: false,
  },
  "spoor.station.doel": {
    claim: "Het station werd op 6 en 26 november 1944 gebombardeerd: de geallieerden wilden voorkomen dat de Duitsers dit spoorknooppunt tussen oost en west konden gebruiken. De aanval op het spoor zelf mislukte grotendeels.",
    source: "Verzetsmuseum Zuid-Holland; Tourism Utrecht; Historische Vereniging Die Goude, ‘Bommen op Gouda’ (Erik Kooistra, over de V2-trein van 6 november)",
    refs: ["vzm.zh", "tourismutrecht", "diegoude.bommen"],
    todo: "aantal vliegtuigen en bommen (138 vliegtuigen en 43,6 ton in één bron); aantal doden en welke aanval",
    verified: false,
  },
  "spoor.station.blindgangers": {
    claim: "Bij werkzaamheden rond het station moet Gouda nog steeds rekening houden met niet ontplofte bommen in de grond.",
    source: "Tourism Utrecht, ‘Een andere kijk op het station’; Vooronderzoek conventionele explosieven Gouda (2011)",
    refs: ["tourismutrecht", "explosieven"],
    todo: "actuele situatie bij de gemeente of Omgevingsdienst",
    verified: false,
  },
  "spoor.kerk.razzia": {
    claim: "Op 10 en 11 november 1944 hielden de Duitsers in Rotterdam en Schiedam een razzia op mannen van 17 tot 40 jaar.",
    source: "Stadsarchief Rotterdam, ‘De razzia’; B.A. Sijes, ‘De razzia van Rotterdam’ (RIOD, 1951)",
    refs: ["rotterdam.razzia", "boek.sijes"],
    todo: "aantal weggevoerden: ongeveer 52.000 (Stadsarchief) of 51.000 (Wikipedia)",
    verified: false,
  },
  "spoor.kerk.nacht": {
    claim: "Ongeveer 2.400 van hen moesten te voet naar Gouda en brachten de nacht door in de Sint-Jan. Het was er stikdonker, op een paar kaarsvlammetjes na. Ze lagen op stro op de stenen vloer, in hun natte jassen.",
    source: "B.A. Sijes, ‘De razzia van Rotterdam’ (RIOD, 1951), getuigenissen over de Grote Kerk in Gouda; M.J. van Dam, ‘Gouda in de Tweede Wereldoorlog’ (2006), p. 222; Wikipedia, ‘Sint-Janskerk (Gouda)’",
    refs: ["boek.sijes", "boek.vandam", "w.sintjan"],
    todo: "aantal (2.400, in twee groepen, de tweede van ongeveer 1.200 om 23.00 uur) in Van Dam nalezen; een deel ging via Waddinxveen",
    verified: false,
  },
  "spoor.kerk.ochtend": {
    claim: "In de duisternis wisten sommigen zich te verstoppen of te vluchten. ’s\u00a0Ochtends kregen de mannen brood en kaas en liepen ze verder naar Utrecht.",
    source: "Wikipedia, ‘Sint-Janskerk (Gouda)’ (naar Van Dam); B.A. Sijes (1951)",
    refs: ["w.sintjan", "boek.sijes"],
    todo: "vertrektijd: om vijf uur (Wikipedia) of het bevel om zeven uur (getuige bij Sijes)",
    verified: false,
  },
  "spoor.zalm.1940": {
    claim: "Op 15 mei 1940 trokken Duitse troepen Gouda binnen. De commandant en zijn staf namen eerst hun intrek in hotel De Zalm; op 19 mei verhuisden ze naar een groot huis aan de Kattensingel.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’",
    refs: ["canon.gouda"],
    todo: "tweede bron (Van Dam 2006, hoofdstuk 1)",
    verified: false,
  },
  "spoor.zalm.1945": {
    claim: "Op 5 mei 1945 droeg de Duitse Ortskommandant in De Zalm de macht over de stad over aan de Binnenlandse Strijdkrachten.",
    source: "A. Scheygrond, ‘Hotel de Zalm’, Tidinge van Die Goude 1985 nr. 2 (via Wikipedia, ‘De Zalm (Gouda)’)",
    refs: ["w.zalm"],
    todo: "onafhankelijke tweede bron zoeken; de huidige uitbater noemt 7 mei; verschil met ‘bevrijd’: zie het geschil ‘bevrijding’",
    verified: false,
  },
  "spoor.zalm.gevelsteen": {
    claim: "Een gevelsteen uit 1670, ‘Niet te hooch niet te laech van passe’, herinnert eraan dat de nieuwe herberg niet hoger mocht worden dan de Waag ernaast.",
    source: "Theo de Jong, ‘Goudse gevelstenen’ (2004), via Wikipedia, ‘De Zalm (Gouda)’; Gouds Dagblad, ‘Voormalig hotel de Zalm in de steigers’",
    refs: ["boek.gevelstenen", "w.zalm", "gd.zalm"],
    todo: "ter plekke: waar de steen zit",
    verified: false,
  },
  "liberation.may": {
    claim: "Op 7 mei 1945, tegen zeven uur ’s\u00a0avonds, reden vrachtauto’s van de RAF de Markt op: de eerste bevrijders in Gouda. Een dag later kwamen de Canadezen.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’; Oorlogsbronnen, ‘Bevrijding Gouda’; E. Kooistra, ‘De aankomst van de bevrijders in Gouda’, Tidinge 2016 nr. 2",
    refs: ["canon.gouda", "oorlogsbronnen", "tidinge.2016"],
    todo: "Wikipedia noemt 8 mei rond 18.45 uur voor de RAF; artikel van Kooistra nalezen",
    verified: false,
  },
  "bs.vrouwen": {
    claim: "Op 16 juni 1945 liepen in Gouda ook vrouwen mee in een parade van de Binnenlandse Strijdkrachten. Wie zij waren, wordt nog uitgezocht.",
    source: "Historische Vereniging Die Goude, Nieuwsbrief 140 (oktober 2024), foto uit de collectie-Daems; AD, 1 mei 2024",
    refs: ["diegoude.nieuwsbrief140"],
    todo: "geen namen gebruiken zonder overleg met Die Goude",
    verified: false,
  },
  "tas.gastenboek": {
    claim: "Het Streekarchief Midden-Holland bewaart het gastenboek van het Duitse soldatentehuis in Gouda, 1942 tot 1944. Op de laatste bladzijde staat een aantekening van de commandant van de Binnenlandse Strijdkrachten, van 9 mei 1945.",
    source: "Streekarchief Midden-Holland, archief van de Ortskommandantur Gouda 1940–1945 (toegang 198), inv.nr. 20",
    refs: ["samh.0198"],
    todo: "het stuk inzien: waar stond het soldatentehuis, wat staat er in de aantekening",
    verified: false,
  },
  // Newspapers (De Koerier): facts that only the articles use
  "kerk.soldaten": {
    claim: "In de meidagen van 1940 trekken ongeveer 1.200 Nederlandse militairen, wielrijders, zich vanuit Rotterdam terug naar Gouda. Ze belanden in de Sint-Jan. Dagenlang slapen ze op stro. Er is één wc voor allemaal; water wordt in gamellen aangesleept.",
    source: "Wikipedia, ‘Sint-Janskerk (Gouda)’ (tijdlijn: 1940, opvang van 1200 Nederlandse militairen)",
    refs: ["w.sintjan"],
    todo: "nalezen in M.J. van Dam, ‘Gouda in de Tweede Wereldoorlog’ (2006); welke dagen precies",
    verified: false,
  },
  "press.grafkelder": {
    claim: "De redactie van De Vrije Gedachte vindt onderdak op een onverwachte plek: een lege grafkelder op de rooms-katholieke begraafplaats aan de Graaf Florisweg.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’; L.E. Winkel, ‘De Ondergrondse Pers 1940–1945’ (De Vrije Gedachte)",
    refs: ["canon.gouda", "boek.winkel"],
    todo: "vanaf wanneer (volgens Winkel vanaf voorjaar 1944)",
    verified: false,
  },
  "press.verzijl": {
    claim: "Tussen najaar 1944 en mei 1945 wordt Vrij Nederland in Gouda een paar keer nagedrukt, bij drukkerij B.A. Verzijl.",
    source: "L.E. Winkel, ‘De Ondergrondse Pers 1940–1945’, nr. 972 (Vrij Nederland, Gouda)",
    refs: ["boek.winkel"],
    todo: "adres van de drukkerij",
    verified: false,
  },
  "bommen.1941": {
    claim: "In 1941 wordt Gouda door minstens twintig luchtaanvallen getroffen. De eerste bommen vallen in februari, op de Fluwelensingel.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’; M.J. van Dam, ‘Gouda in de Tweede Wereldoorlog’ (2006), hoofdstuk ‘Bommen op Gouda’ (25 februari 1941: Fluwelensingel)",
    refs: ["canon.gouda", "boek.vandam"],
    verified: false,
  },
  "bommen.baken": {
    claim: "De oorzaak staat aan de overkant van de IJssel: een draailicht, een baken voor Duitse vliegtuigen op weg naar Engeland. Het is geen nepvliegveld, zoals lang werd gedacht. Eind 1941 wordt het weggehaald.",
    source: "Historische Vereniging Die Goude, ‘Bommen op Gouda’ (lezing Erik Kooistra, 2018); E. Kooistra, ‘Bommen op Gouda’ (2021); Canon van Gouda (lichtbaken aan de zuidkant van Gouda)",
    refs: ["diegoude.bommen", "boek.kooistra", "canon.gouda"],
    verified: false,
  },
  "kaarsen.bom": {
    claim: "Op 18 september 1944 valt er een bom in de Nobelstraat. Hij is bedoeld voor de kaarsenfabriek, waar de Duitsers goederen hebben opgeslagen.",
    source: "Historische Vereniging Die Goude, ‘Bommen op Gouda’ (lezing Erik Kooistra, 2018); M.J. van Dam (2006), ‘18 september 1944: Nobelstraat’",
    refs: ["diegoude.bommen", "boek.vandam"],
    todo: "slachtoffers en schade",
    verified: false,
  },
  "kaarsen.beslag": {
    claim: "Eind 1944 nemen de Duitsers de kaarsenfabriek in beslag. Tot november 1945 ligt de productie stil.",
    source: "Gouda Kaarsen, ‘Historie’",
    refs: ["goudakaarsen"],
    todo: "tweede bron (Streekarchief)",
    verified: false,
  },
  "raid.6nov": {
    claim: "Maandag 6 november 1944, rond acht uur ’s\u00a0ochtends: zes bommen vallen tussen de Ridder van Catsweg en de nieuwe verbindingsweg. Later die ochtend volgt een tweede aanval. Acht Gouwenaars komen die dag om.",
    source: "M.J. van Dam, ‘Gouda in de Tweede Wereldoorlog’ (2006), p. 224; Werkgroep Goudse oorlogsslachtoffers (gouda4045.nl)",
    refs: ["boek.vandam", "gouda4045"],
    todo: "aantal toestellen en bommen van de tweede aanval",
    verified: false,
  },
  "kinderen.ikb": {
    claim: "In 1945 worden via het Interkerkelijk Bureau 125 Goudse kinderen naar het oosten van het land gestuurd, waar nog eten is. Dat is ongeveer één op de honderd kinderen in de stad.",
    source: "I.J.J. de Zwarte, ‘The Hunger Winter’ (proefschrift UvA, 2019), tabel 7.1",
    refs: ["boek.dezwarte"],
    todo: "andere uitzendingen vanuit Gouda (UNO, ds. Ten Brink) los daarvan",
    verified: false,
  },
  // Along the city walk (route.ts): what you pass between the stops, not all about the war.
  "tip.kleiwegspoort": {
    claim: "Bij de brug over de singel stond vanaf 1378 de Kleiwegspoort, een van de poorten in de stadsmuur. In 1843 werd hij gesloopt.",
    source: "W. Denslagen, ‘Gouda’ (Zeist 1977), hoofdstuk ‘De verdedigingswerken’, via DBNL; Oud-Gouda.nl, ‘Stadspoorten’",
    refs: ["boek.denslagen.gouda", "oudgouda.poorten"],
    verified: false,
  },
  "tip.turfmarkt": {
    claim: "De Turfmarkt was eerst een stadsgracht. Hier werd turf verkocht, maar ook elzenhout, varkens en eieren. Kijk hoe laag de straat ligt: maar een paar centimeter boven het water.",
    source: "Wikipedia, ‘Turfmarkt (Gouda)’",
    refs: ["w.turfmarkt"],
    verified: false,
  },
  "tip.stadhuis.veen": {
    claim: "Na de stadsbrand van 1438 wilde het stadsbestuur een stadhuis dat vrij stond. Het kwam midden op het marktveld, toen nog drassig veen.",
    source: "VVV Gouda (welkomingouda.nl), ‘Het oude Stadhuis’",
    refs: ["vvv"],
    verified: false,
  },
  "tip.waag": {
    claim: "Pieter Post ontwierp de Waag in 1668, maar zag hem nooit af: hij stierf een jaar voordat in 1670 de weegschalen werden opgehangen. Het marmeren reliëf aan de voorkant is een kopie; het gebroken origineel van Bartholomeus Eggers staat binnen.",
    source: "Wikipedia, ‘Waag (Gouda)’; HIJM.info, ‘1668 Pieter Post bouwmeester Goudse Waag’",
    refs: ["w.waag", "hijm"],
    verified: false,
  },
  "tip.klokkenspel": {
    claim: "Aan de zijgevel van het stadhuis hangt sinds 1961 een klokkenspel met mechanische poppen. Twee minuten over het hele en het halve uur verleent graaf Floris V daar Gouda opnieuw stadsrechten, zoals in 1272.",
    source: "VVV Gouda (welkomingouda.nl), ‘Het oude Stadhuis’",
    refs: ["vvv"],
    todo: "speelt het klokkenspel tijdens de verbouwing van het stadhuis (2025–2027)?",
    verified: false,
  },
  "tip.langste": {
    claim: "Met 123 meter is de Sint-Jan de langste kerk van Nederland.",
    source: "Sint-Jan Gouda (sintjan.com); Wikipedia, ‘Sint-Janskerk (Gouda)’",
    refs: ["sintjan", "w.sintjan"],
    verified: false,
  },
  "tip.lazarus": {
    claim: "Het Lazaruspoortje uit 1609 was de ingang van het huis voor melaatsen. Het werd in 1940 afgebroken en in 1964 hier weer opgebouwd, als ingang van de tuin van Museum Gouda. Erop: de rijke man en de arme Lazarus, met honden die zijn zweren likken.",
    source: "Wikipedia, ‘Lazaruspoortje’ (naar Groene Hart Archieven)",
    refs: ["w.lazarus"],
    verified: false,
  },
  "tip.jeruzalem": {
    claim: "Vlak bij het Weeshuis staat de Jeruzalemkapel: twaalf zijden, gebouwd rond 1500 naar het voorbeeld van de Heilig Grafkerk in Jeruzalem, door een Goudse priester die daar op pelgrimstocht was geweest.",
    source: "Wikipedia, ‘Jeruzalemkapel’; R. Glaudemans e.a., ‘De Jeruzalemkapel in Gouda’ (1998)",
    refs: ["w.jeruzalem", "boek.glaudemans"],
    verified: false,
  },
  "tip.weeshuispoort": {
    claim: "Boven de poort van het Weeshuis staan twee weeskinderen met het wapen van Gouda, en het jaartal 1643.",
    source: "Wikipedia, ‘Weeshuis (Gouda)’ (rijksmonument 16920)",
    refs: ["w.weeshuis"],
    verified: false,
  },
  "tip.kasteel": {
    claim: "Waar nu de Molenwerf is, verrees rond 1200 de ronde kasteelheuvel van de heren Van der Goude.",
    source: "R. Stenvert e.a., ‘Monumenten in Nederland. Zuid-Holland’ (2004), Gouda, via DBNL",
    refs: ["boek.stenvert"],
    verified: false,
  },
  "tip.noodgods": {
    claim: "De Nood-Godsbrug heet naar de Noodgodskapel, die vroeger aan de Westhaven stond.",
    source: "Wikipedia, ‘Nood-Godsbrug’",
    refs: ["w.noodgods"],
    verified: false,
  },
  "tip.tolhuis": {
    claim: "Al in 1389 stond hier een tolhuis. Schepen tussen het zuiden en het noorden van Holland moesten door Gouda en betaalden hier tol, tot 1795. Gouda verdiende ook aan de schippers die in de stad op hun beurt wachtten.",
    source: "Open Monumentendag Gouda, ‘Tolhuis’; R. Stenvert e.a., ‘Monumenten in Nederland. Zuid-Holland’ (2004), via DBNL",
    refs: ["omd.tolhuis", "boek.stenvert"],
    verified: false,
  },
  "tip.gouwe": {
    claim: "Gouda ontstond in de twaalfde eeuw rond de monding van de Gouwe in de Hollandse IJssel. Als Hoge en Lage Gouwe loopt die rivier nog altijd door de binnenstad.",
    source: "R. Stenvert e.a., ‘Monumenten in Nederland. Zuid-Holland’ (2004), Gouda, via DBNL; Wikipedia, ‘Turfmarkt (Gouda)’",
    refs: ["boek.stenvert", "w.turfmarkt"],
    verified: false,
  },
  // The family running through the story (data/family.ts): the history their fiction stands on.
  "arbeitseinsatz.oproep": {
    claim: "Vanaf 1942 moesten steeds meer jonge Nederlandse mannen in Duitsland gaan werken. In 1943 werden hele jaargangen tegelijk opgeroepen. Wie niet ging, moest onderduiken.",
    source: "Verzetsmuseum Amsterdam, ‘Arbeitseinsatz’; Wikipedia, ‘Arbeitseinsatz’",
    refs: ["vzm.arbeidsinzet", "w.arbeitseinsatz"],
    todo: "welke jaargangen wanneer werden opgeroepen; hoe de oproepen in Gouda werden bezorgd",
    verified: false,
  },
  "arbeitseinsatz.gouda": {
    claim: "Volgens de gedenkplaat aan het stadhuis (1948) moesten ruim 2.200 Gouwenaars voor de bezetter werken. Ongeveer zestig van hen kwamen niet terug.",
    source: "Goudse slachtoffers van de oorlog (gouda4045.nl), ‘Oorlogsmonumenten in Gouda’ (tekst van de gedenkplaat)",
    refs: ["gouda4045.monumenten"],
    todo: "waar de getallen op de plaat op gebaseerd zijn",
    verified: false,
  },
  spoorwegstaking: {
    claim: "Op 17 september 1944 riep de Nederlandse regering in Londen via Radio Oranje het spoorwegpersoneel op om te staken, om de Duitsers te hinderen. De spoormannen die het werk neerlegden, moesten onderduiken. De staking duurde tot de bevrijding.",
    source: "Verzetsmuseum Amsterdam, ‘De Hongerwinter’ en ‘Spoorwegstaking’",
    refs: ["vzm.hongerwinter", "vzm.spoorwegstaking"],
    todo: "hoeveel spoormannen in Gouda staakten; wat er met de werkplaats bij het station gebeurde",
    verified: false,
  },
  // The Kindervoeding at Bonera, Lage Gouwe (side story 15) and the hunger winter in Gouda. Mostly from one local
  // memory (AD, with Johannes van der Kist): to be checked against the committee's archive.
  "bonera.fabriek": {
    claim: "In 1897 begon de familie Arends aan de Lage Gouwe een koekfabriek. In 1936 nam Theo Smulders die over en ging verder als chocolade- en suikerwerkfabriek Bonera.",
    source: "indebuurt Gouda, ‘Wist je dat… er aan de Lage Gouwe vroeger een chocoladefabriek zat?’ (Kirsten Spooren); AD, ‘Chocoladefabriek Bonera in Gouda speelde een bijzondere rol tijdens de Tweede Wereldoorlog’ (Groene Hart in…)",
    refs: ["indebuurt.bonera", "ad.bonera"],
    todo: "bedrijfsarchief of Gouds adresboek; waar precies de oude fabriekspoort zat",
    verified: false,
  },
  "bonera.gevel": {
    claim: "De herkenbare fabrieksgevel met de klok en de keramiekletters is volgens archiefonderzoek van rond 1942, gebouwd als ingang voor een groot fabrieksblok aan de Lage Gouwe en de Nieuwe Haven.",
    source: "ZoGouds.nl, ‘Originele fabrieksklok terug bij voormalige Bonerafabriek’ (21 oktober 2025)",
    refs: ["zogouds.klok"],
    todo: "welk archiefstuk dit zegt; hoe het zich verhoudt tot indebuurt, dat een oudere ingang tussen twee kantoren noemt",
    verified: false,
  },
  "bonera.klok": {
    claim: "In oktober 2025 is de fabrieksklok aan de gevel hersteld, na meer dan 35 jaar stilstand.",
    source: "ZoGouds.nl, ‘Originele fabrieksklok terug bij voormalige Bonerafabriek’ (21 oktober 2025); Goudse Post, idem",
    refs: ["zogouds.klok", "goudsepost.klok"],
    verified: false,
  },
  "bonera.tegels": {
    claim: "Aan de gevel aan de Lage Gouwe herinneren keramieken tegeltableaus en letters nog aan Bonera.",
    source: "AD, ‘Chocoladefabriek Bonera in Gouda speelde een bijzondere rol tijdens de Tweede Wereldoorlog’ (foto Rijksdienst voor het Cultureel Erfgoed); indebuurt Gouda",
    refs: ["ad.bonera", "indebuurt.bonera"],
    verified: false,
  },
  "bonera.stil": {
    claim: "In de hongerwinter lag de fabriek stil, door gebrek aan grondstoffen, elektriciteit en brandstof, net als veel andere bedrijven.",
    source: "AD, ‘Chocoladefabriek Bonera in Gouda speelde een bijzondere rol tijdens de Tweede Wereldoorlog’, met Johannes van der Kist",
    refs: ["ad.bonera"],
    todo: "bedrijfsarchief; wanneer de productie stopte en weer begon",
    verified: false,
  },
  "bonera.kindervoeding": {
    claim: "In de lege opslagruimten achter een zij-ingang aan de Nieuwe Haven stonden tafels en banken. Daar zat in de hongerwinter de ‘Kindervoeding’.",
    source: "AD, ‘Chocoladefabriek Bonera in Gouda speelde een bijzondere rol tijdens de Tweede Wereldoorlog’, met Johannes van der Kist (herinnering)",
    refs: ["ad.bonera"],
    todo: "Groene Hart Archieven, Comité Kinderuitzending en -Voeding Gouda 1944-1953 (toegang 0398): wanneer en waar de Kindervoeding hier zat",
    verified: false,
  },
  "bonera.kwark": {
    claim: "Wie er at, kreeg onder meer kwark. Er was geen korreltje suiker meer, dus de kwark was behoorlijk zuur. Veel kinderen konden het voedsel niet meer verdragen en gaven het op weg naar huis weer over.",
    source: "AD, ‘Chocoladefabriek Bonera in Gouda speelde een bijzondere rol tijdens de Tweede Wereldoorlog’, met Johannes van der Kist (herinnering)",
    refs: ["ad.bonera"],
    todo: "tweede bron voor het menu; of ‘achterlaten op de straat’ in zijn woorden ook ‘overgeven’ betekent",
    verified: false,
  },
  "bonera.kaartje": {
    claim: "Er at alleen wie een toegangskaartje had. Een jongen liet zijn vriendje stiekem met zijn kaartje naar binnen gaan. Ook dat vriendje liet zijn kwark buiten op straat achter.",
    source: "AD, ‘Chocoladefabriek Bonera in Gouda speelde een bijzondere rol tijdens de Tweede Wereldoorlog’, met Johannes van der Kist (als kind)",
    refs: ["ad.bonera"],
    todo: "toestemming om zijn naam in het spel te noemen; Groene Hart Archieven (0398) voor hoe de kaartjes werkten",
    verified: false,
  },
  "bonera.later": {
    claim: "Na de oorlog maakte Bonera onder meer Goudse Arendjes en hopjes. Begin jaren vijftig verhuisde het bedrijf naar Breda en in 1961 nam Haribo het over. Het pand aan de Lage Gouwe is later verbouwd tot appartementen.",
    source: "AD, ‘Chocoladefabriek Bonera in Gouda speelde een bijzondere rol tijdens de Tweede Wereldoorlog’; indebuurt Gouda (Kirsten Spooren)",
    refs: ["ad.bonera", "indebuurt.bonera"],
    todo: "het jaar van de verhuizing naar Breda; de volgorde van drukkerij en appartementen",
    verified: false,
  },
  "hongerwinter.comite": {
    claim: "In Gouda bestond het Comité Kinderuitzending en -Voeding (1944-1953). Begin 1945 zat het aan de Karekietstraat.",
    source: "Groene Hart Archieven, toegang 0398 (inventaris); reactie van een lezer bij Geschiedenis van Zuid-Holland, ‘Kinderuitzendingen in de Hongerwinter’",
    refs: ["gha.0398", "gzh"],
    todo: "wat het comité precies deed en of het de Kindervoeding bij Bonera beheerde; het adres bij de Karekietstraat",
    verified: false,
  },
  "hongerwinter.geenkind": {
    claim: "In de zomer van 1945 concludeerde een kindervoedingscomité in Gouda dat er dankzij de lokale hulp geen enkel kind aan de honger was gestorven.",
    source: "I.J.J. de Zwarte, ‘The Hunger Winter’ (proefschrift UvA, 2019), hoofdstuk over lokale kindervoeding, noot 75",
    refs: ["boek.dezwarte"],
    todo: "welk comité en welk stuk; of het alleen kinderen telde die het hielp",
    verified: false,
  },
  "hongerwinter.plaquette": {
    claim: "Op de gedenkplaat aan het stadhuis, van vlak voor 4 mei 1948, staat: ‘In den hongerwinter steeg de sterfte tot het drievoudige.’",
    source: "Goudse slachtoffers van de oorlog (gouda4045.nl), ‘Oorlogsmonumenten in Gouda’",
    refs: ["gouda4045.monumenten"],
    todo: "waar het cijfer ‘drievoudige’ op is gebaseerd en voor wie het geldt (alle Gouwenaars, of ook kinderen)",
    verified: false,
  },
  "hongerwinter.burgemeester": {
    claim: "Burgemeester Pieter Verhoeve zei in een toespraak op 4 mei dat in de hongerwinter in Gouda sommige kinderen letterlijk van de honger stierven.",
    source: "Gouds Dagblad, ‘Toespraak van Goudse burgemeester Pieter Verhoeve op 4 mei’",
    refs: ["gd.verhoeve"],
    todo: "het jaartal van de toespraak en waarop hij dit baseert",
    verified: false,
  },
  "hongerwinter.rantsoen": {
    claim: "Het officiële dagrantsoen zakte in de winter van 1944-1945 ver onder de 1.000 kilocalorieën. Het Verzetsmuseum noemt ongeveer 550 in december en ongeveer 340 in februari.",
    source: "Verzetsmuseum, ‘De Hongerwinter’; VRT NWS, ‘75 jaar geleden: het begin van de Hongerwinter’",
    refs: ["vzm.hongerwinter", "vrt"],
    todo: "andere bronnen noemen rond de 580 voor januari of februari; nagaan wat per rantsoenperiode en gebied gold",
    verified: false,
  },
  "hongerwinter.vuilnisauto": {
    claim: "Op maandagavond 29 januari 1945 gingen uit Gouda in het diepste geheim kinderen in een vuilnisauto naar boerengezinnen in Overijssel en Drenthe. Een van hen herinnert zich dat er onderweg op hen werd geschoten en dat de melk bij aankomst haar direct ziek maakte.",
    source: "Brief van mevrouw Herstel-De Ruiter, aangehaald in de toespraak van burgemeester Pieter Verhoeve op 4 mei (Gouds Dagblad)",
    refs: ["gd.verhoeve"],
    todo: "de volledige brief; het jaartal van de toespraak; wat de ‘Zwolsebrug’ is",
    verified: false,
  },
  "hongerwinter.duiven": {
    claim: "In de Kadenbuurt aten duivenmelkers hun eigen duiven op.",
    source: "Gouds Dagblad, ‘Toespraak van Goudse burgemeester Pieter Verhoeve op 4 mei’",
    refs: ["gd.verhoeve"],
    todo: "tweede bron",
    verified: false,
  },
  "gouda.hongertocht": {
    claim: "Eind november 1944 liep een Gouwenaar met een geleend fabriekswagentje naar Raalte, ongeveer 150 kilometer, om huisraad te ruilen voor eten.",
    source: "Nationaal Archief, Verhalenarchief, ‘Hongerwinter in Gouda’ (herinnering van zijn kind)",
    refs: ["na.hongerwinter"],
    todo: "naam van de verteller; datum van het verhaal",
    verified: false,
  },
  "manna.gouda": {
    claim: "Vanaf 29 april 1945 werd voedsel gedropt boven onder meer Rotterdam, Gouda en Ypenburg (Operatie Manna).",
    source: "Wikipedia, ‘Hongerwinter’ (afspraken van Achterveld)",
    refs: ["w.hongerwinter"],
    todo: "de precieze plek van de dropping bij Gouda",
    verified: false,
  },

  // Gewoon leven: the everyday town beside resistance, victims and collaboration (`data/gewoon.ts`).
  "gewoon.nieuwehaven": {
    claim: "In 1940 begon Gouda met het dempen van de Nieuwehaven. Het stilstaande water was slecht voor de gezondheid, en de stad wilde ruimte voor het verkeer.",
    source: "Die Goude, ‘Verdwenen grachten’; indebuurt Gouda, ‘Verdwenen grachten in Gouda’",
    refs: ["diegoude.grachten", "indebuurt.grachten"],
    todo: "begin- en einddatum van de demping (gemeenteraadsbesluit, Streekarchief Midden-Holland)",
    verified: false,
  },
  "gewoon.kaarsen.door": {
    claim: "De Goudse kaarsenfabriek bleef in de oorlog werken, met een kleinere productie.",
    source: "Gouda Kaarsen, ‘Geschiedenis’ (goudakaarsen.nl)",
    refs: ["goudakaarsen"],
    todo: "tweede bron; wat er bij gebrek aan paraffine werd gemaakt",
    verified: false,
  },
  "gewoon.kaarsen.beslag": {
    claim: "Eind 1944 namen de Duitsers de fabriek in beslag. Tot november 1945 lag het werk stil.",
    source: "Gouda Kaarsen, ‘Geschiedenis’ (goudakaarsen.nl)",
    refs: ["goudakaarsen"],
    todo: "tweede bron; datum van de inbeslagname",
    verified: false,
  },
  "gewoon.kamp": {
    claim: "Na de bevrijding werd het terrein van de kaarsenfabriek een kamp voor ongeveer 2000 mensen die werden verdacht van collaboratie.",
    source: "Die Goude, Tidinge 2025 nr. 2; Wikipedia, ‘Stearine Kaarsenfabriek (Gouda)’",
    refs: ["tidinge.2025", "w.kaarsen"],
    todo: "aantal en periode controleren in het artikel in de Tidinge",
    verified: false,
  },
  "gewoon.kamp.namen": {
    claim: "De loodsen in het kamp kregen namen als ‘Kamp Westerbork’ en ‘Kamp Vught’.",
    source: "Die Goude, Tidinge 2025 nr. 2; Wikipedia, ‘Stearine Kaarsenfabriek (Gouda)’",
    refs: ["tidinge.2025", "w.kaarsen"],
    todo: "controleren in het artikel in de Tidinge",
    verified: false,
  },
  "gewoon.film.zalen": {
    claim: "Gouda had in de oorlog meer dan één bioscoop, onder meer Thalia aan de Kleiweg en De Réunie aan de Oosthaven.",
    source: "Die Goude, ‘Gouda, stad van bioscopen’",
    refs: ["diegoude.bioscopen"],
    todo: "adressen en jaren van Thalia, De Réunie en de schouwburgbioscoop in Kunstmin",
    verified: false,
  },
  "gewoon.film.reunie": {
    claim: "De Réunie aan de Oosthaven ging in 1931 open.",
    source: "Die Goude, ‘Gouda, stad van bioscopen’",
    refs: ["diegoude.bioscopen"],
    todo: "tweede bron",
    verified: false,
  },
  "gewoon.film.journaal": {
    claim: "Vóór de film kwam het journaal. Vanaf 1 januari 1941 heette het Tobis Nieuws: de Nederlandse makers moesten samenwerken met het Duitse filmbedrijf Tobis.",
    source: "Beeld en Geluid, Open Beelden, ‘Nederland voedt zichzelf: De graanoogst begonnen’ (toelichting)",
    refs: ["openbeelden"],
    todo: "tweede bron (Polygoon in de Tweede Wereldoorlog)",
    verified: false,
  },
  "gewoon.film.joden": {
    claim: "Vanaf september 1941 mochten Joden niet meer naar de bioscoop, ook niet in Gouda.",
    source: "Historiek, over Soesja Citroen in Gouda; Anne Frank Stichting, ‘Verboden voor Joden’",
    refs: ["historiek.citroen", "annefrank.verboden"],
    todo: "datum van de maatregel in Gouda; de Anne Frank Stichting noemt al 7 januari 1941, toen de Bioscoopbond Joden weerde",
    verified: false,
  },
  "gewoon.ijs.winters": {
    claim: "De winters van 1940, 1941 en 1942 waren streng. Alle drie de jaren werd de Elfstedentocht gereden.",
    source: "KNMI, ‘Elfstedentochten en het weer’; Wikipedia, ‘Elfstedentocht’ (30 januari 1940, 6 februari 1941, 22 januari 1942)",
    refs: ["knmi.elfsteden", "w.elfsteden"],
    verified: false,
  },
  "gewoon.ijs.kou": {
    claim: "Op 27 januari 1942 was het in De Bilt 24,8 graden onder nul.",
    source: "KNMI, ‘Koudegolf’",
    refs: ["knmi.koudegolf"],
    verified: false,
  },
  "gewoon.ijs.finish": {
    claim: "In 1942 heette de finish van de Elfstedentocht ‘eindcontrole’: de bezetter wilde geen wedstrijd met een winnaar.",
    source: "Schaatsmuseum Hindeloopen; Wikipedia, ‘Elfstedentocht 1942’",
    refs: ["schaatsmuseum", "w.elfsteden1942"],
    todo: "de reden in een tweede bron",
    verified: false,
  },
  // Side story 16: Zondag op het veld
  "voetbal.door": {
    claim: "Het voetbal ging in de oorlog door. Clubs kregen er leden bij, en er kwam meer publiek dan ervoor.",
    source: "KNVB, spreekbeurtpakket ‘Voetbal in de Tweede Wereldoorlog’",
    refs: ["knvb"],
    todo: "tweede bron; cijfers",
    verified: false,
  },
  "voetbal.stop": {
    claim: "In het najaar van 1944 stopte de competitie.",
    source: "KNVB, spreekbeurtpakket ‘Voetbal in de Tweede Wereldoorlog’; Wikipedia, ‘GSV (Gouda)’ (geen reguliere competitie in 1944/45)",
    refs: ["knvb", "w.gsv"],
    verified: false,
  },
  "voetbal.leer": {
    claim: "Leer was schaars. Leren voetbalschoenen mochten niet meer worden gemaakt.",
    source: "Verzetsmuseum, ‘Schaarste’",
    refs: ["vzm.schaarste"],
    todo: "jaar van de maatregel",
    verified: false,
  },
  "voetbal.koninklijk": {
    claim: "In 1941 moest de KNVB het woord ‘Koninklijke’ uit zijn naam halen, en mochten Joden geen lid meer zijn van een club.",
    source: "Historie Betaald Voetbal, ‘ONA Gouda’; Anne Frank Stichting, ‘Verboden voor Joden’",
    refs: ["hbv", "annefrank.verboden"],
    todo: "tweede bron voor de naamswijziging",
    verified: false,
  },
  "voetbal.jodanboys": {
    claim: "De Goudse club Jodan Boys speelde op zaterdag. Vanaf het seizoen 1940-41 moest de club lid worden van de KNVB; ze ging spelen in de Rotterdamsche Voetbalbond, om haar zaterdag te houden.",
    source: "Wikipedia, ‘CVV De Jodan Boys’",
    refs: ["w.jodanboys"],
    todo: "tweede bron (clubgeschiedenis)",
    verified: false,
  },
  // Side story 17: Zeilweek 1942
  "zeil.archief": {
    claim: "In het Streekarchief Midden-Holland liggen programma’s van de Goudse Zeilweek van 1942, en een uitnodiging en inschrijfbiljet voor die van 1943.",
    source: "Streekarchief Midden-Holland, Collectie varia (0200), inv.nr. 307",
    refs: ["samh.0200"],
    todo: "het stuk zelf inzien",
    verified: false,
  },
  "zeil.vereniging": {
    claim: "De zeilweek werd georganiseerd door de Roei- en Zeilvereniging ‘Gouda’, opgericht op 4 februari 1911.",
    source: "Streekarchief Midden-Holland, Collectie varia (0200), inv.nr. 307; Roei- en Zeilvereniging Gouda (roeienzeil.nl), ‘Vereniging’",
    refs: ["samh.0200", "roeienzeil"],
    verified: false,
  },
  "zeil.plas": {
    claim: "De vereniging zeilt op de ’s-Gravenbroekse plas, bij Reeuwijk.",
    source: "Roei- en Zeilvereniging Gouda (roeienzeil.nl), ‘Vereniging’",
    refs: ["roeienzeil"],
    todo: "sinds wanneer; waar werd in 1942 gezeild?",
    verified: false,
  },
  "zeil.elfhoeven": {
    claim: "Zeilvereniging Elfhoeven schrijft dat het clubleven in 1940–1945 laag lag en dat er in 1944 boten werden gevorderd.",
    source: "Zeilvereniging Elfhoeven, ‘Historie’",
    refs: ["elfhoeven"],
    verified: false,
  },
  // Sporen and Gewoon leven, December 2026
  ...SPOREN_FACTS,
  ...NATURA_FACTS,
} as const satisfies Record<string, Fact>;

export type FactId = keyof typeof FACTS;

/** Unverified claims are only shown (clearly marked) in dev and preview builds. */
export const SHOW_UNVERIFIED =
  process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_SHOW_UNVERIFIED === "1";

export function unverifiedFacts(): FactId[] {
  return (Object.keys(FACTS) as FactId[]).filter((id) => !FACTS[id].verified);
}
