/**
 * Facts for the sporen and Gewoon leven stories added in December 2026 (research notes:
 * `docs/research/sporen-gewoon.md`). Kept apart from `sources.ts` for size; spread into `FACTS` there
 * and under the same rule for `verified`.
 */
import type { Fact } from "./sources";

export const SPOREN_FACTS = {
  // S1 · the Jewish gate and ‘Weerzien’ (side story 11, the orphanage)
  "spoor.poortje.begraafplaats": {
    claim: "Het poortje was de ingang van de Joodse begraafplaats aan de Boelekade. Die werd in 1976 geruimd; de doden zijn elders herbegraven, onder meer in Wageningen. In 1980 kwam het poortje hier te staan.",
    source: "Die Goude, ‘Gouda 1966–2000, Kroniek van Gouda’ (1976) en ‘Stolpersteine en Joodse begraafplaatsen in Gouda’; NIW, ‘Wandelen in de mediene: Gouda’s glorie’; Gouda 40-45, ‘Oorlogsmonumenten in Gouda’ (1980); Nationaal Comité 4 en 5 mei, ‘Het Joodse Poortje’ (1980)",
    refs: ["diegoude.1966", "diegoude.stolpersteine", "niw", "gouda4045.monumenten", "4en5mei.poortje"],
    verified: true,
  },
  "spoor.poortje.monument": {
    claim: "Sinds 1960 is het een monument voor de vermoorde Joodse Gouwenaars, met een tekst uit Klaagliederen: ‘Gy allen die voorby gaat, aanschouwt toch en ziet of er een smart is gelyk aan de smart die my getroffen heeft.’ Eronder staan twee jaartallen: 1940–1945, en 5700–5705 in de Joodse jaartelling.",
    source: "Gouda 40-45, ‘Oorlogsmonumenten in Gouda’ (16 oktober 1960); H.C. van Itterzon, ‘Gouda en de Joden’ (1972) (de volledige tekst); Stichting Gouds Metaheerhuis, ‘Joodse monumenten in Gouda’; NIW, ‘Wandelen in de mediene: Gouda’s glorie’",
    refs: ["gouda4045.monumenten", "diegoude.itterzon", "metaheerhuis.monumenten", "niw"],
    verified: true,
  },
  "spoor.poortje.weerzien": {
    claim: "Sinds het najaar van 2016 hangt op de gevel ernaast het kunstwerk ‘Weerzien’ van Edwin Vreeken. De woorden erbij komen uit het gedicht ‘Stolpersteine’ van Inez Meter: ‘in hun namen keren zij weer’.",
    source: "Stichting Gouds Metaheerhuis, ‘Weerzien: in hun namen keren zij weer’; Die Goude, ‘Straatpoëzie in Gouda’; NIW, ‘Wandelen in de mediene: Gouda’s glorie’",
    refs: ["metaheerhuis.weerzien", "diegoude.poezie", "niw"],
    verified: true,
  },

  // S2 · the Turfmarkt (side story 13, the synagogue)
  "spoor.turfmarkt.fietsen": {
    claim: "In juni 1942 moesten Joden in Nederland hun fiets inleveren.",
    source: "J. Presser, ‘Ondergang’ (1965), over de beschikking van 22 juni 1942; Anne Frank Stichting, ‘Verboden voor Joden’",
    refs: ["boek.presser", "annefrank.verboden"],
    verified: true,
  },
  "spoor.turfmarkt.stadserf": {
    claim: "In Gouda moest dat op het Stadserf, aan de Turfmarkt.",
    source: "Stichting Gouds Metaheerhuis, ‘Bezetting WOII’",
    refs: ["metaheerhuis.bezetting"],
    todo: "waar het Stadserf precies lag; en de dag: het Metaheerhuis noemt 24 juli, maar volgens historicus Jacques Presser was buiten Amsterdam 24 juni de laatste dag",
    verified: false,
  },
  "spoor.turfmarkt.borden": {
    claim: "Vanaf 1941 mochten Joden niet meer in parken komen, ook niet in het Houtmansplantsoen in Gouda. Op steeds meer plekken kwamen borden met ‘Verboden voor Joden’.",
    source: "Stichting Gouds Metaheerhuis, ‘Bezetting WOII’; NIW, ‘Wandelen in de mediene: Gouda’s glorie’; Anne Frank Stichting, ‘Verboden voor Joden’",
    refs: ["metaheerhuis.bezetting", "niw", "annefrank.verboden"],
    verified: true,
  },

  // S3 · Oosthaven 31 (chapter 3): quiet, no stamp
  "spoor.oosthaven.huis": {
    claim: "Het huis ging in 1894 open als tehuis voor Joodse ouderen. Later heette het Centraal Tehuis voor Israëlieten in Nederland. Achter in de tuin staat sinds 1899 het Metaheerhuis, waar overledenen volgens de Joodse traditie werden gewassen.",
    source: "Joods Monument, ‘Over het Israëlitisch Oude Mannen- en Vrouwenhuis’; H.C. van Itterzon, ‘Gouda en de Joden’ (1972); Die Goude, Nieuwsbrief 146 (oktober 2025)",
    refs: ["joodsmonument.cetin", "diegoude.itterzon", "diegoude.nieuwsbrief146"],
    verified: true,
  },
  "spoor.oosthaven.gedenkplaats": {
    claim: "Sinds juni 1994 is het Metaheerhuis een gedenkplaats, met op de wand de namen van de vermoorde Joodse Gouwenaars. Sara Teixeira de Mattos, de vroegere directrice, was bij de opening.",
    source: "Stichting Gouds Metaheerhuis, ‘Joodse monumenten in Gouda’; Nationaal Comité 4 en 5 mei, ‘Gouda, Gouds Metaheerhuis’ (17 juni 1994); Die Goude, Nieuwsbrief 146 (oktober 2025); NIW, ‘Wandelen in de mediene: Gouda’s glorie’",
    refs: ["metaheerhuis.monumenten", "4en5mei.metaheerhuis", "diegoude.nieuwsbrief146", "niw"],
    verified: true,
  },
  "spoor.oosthaven.avond": {
    claim: "Op vrijdagavond 9 april 1943 ontruimden SS en politie het huis. De bewoners en het personeel gingen met de trein via Rotterdam naar Westerbork. De meesten zijn in Sobibor vermoord. Van iedereen die werd weggevoerd, overleefde alleen de directrice, Sara Teixeira de Mattos, de oorlog.",
    source: "H.C. van Itterzon, ‘Gouda en de Joden’ (1972); Joods Monument, ‘Over het Israëlitisch Oude Mannen- en Vrouwenhuis’; Joods Erfgoed Rotterdam, ‘Gouda’; Stichting Gouds Metaheerhuis, ‘Bezetting WOII’; Die Goude, Nieuwsbrief 146 (oktober 2025)",
    refs: ["diegoude.itterzon", "joodsmonument.cetin", "joodserfgoed", "metaheerhuis.bezetting", "diegoude.nieuwsbrief146"],
    verified: true,
  },
  "spoor.oosthaven.bewoners": {
    claim: "Een van de bewoners was Paulina Elzas-Gersons, drieënnegentig jaar. Rozette de Wolf was tachtig, Mietje de Wolf tweeënzeventig; zij waren in Gouda zelf geboren.",
    source: "Stichting Gouds Metaheerhuis, ‘Stolpersteine route 10: Oosthaven 31’; Joods Monument, pagina’s van Paulina Elzas-Gersons, Rozette de Wolf en Mietje de Wolf; Gouda 40-45, lijst van slachtoffers",
    refs: ["metaheerhuis.route10", "joodsmonument.huis", "gouda4045.lijst"],
    verified: true,
  },
  "spoor.oosthaven.herkomst": {
    claim: "Rozette en Mietje waren zussen. Anderen kwamen uit Amsterdam, Rotterdam of Groningen, of waren gevlucht uit Mannheim en Frankfurt.",
    source: "Stichting Gouds Metaheerhuis, ‘Stolpersteine route 10: Oosthaven 31’",
    refs: ["metaheerhuis.route10"],
    todo: "een tweede bron voor de vluchtelingen; het Joods Monument noemt wel geboorteplaatsen in Duitsland, onder meer Mannheim",
    verified: false,
  },
  "spoor.oosthaven.stenen": {
    claim: "In 2013 legde Gunter Demnig hier zesenvijftig Stolpersteine; later kwamen er nog een paar bij. In heel Gouda liggen er nu 389. De laatste kwamen er in april 2024.",
    source: "Stichting Gouds Metaheerhuis, ‘Stolpersteine route 10: Oosthaven 31’; Joods Monument, ‘Over het Israëlitisch Oude Mannen- en Vrouwenhuis’ (zesenvijftig stenen); ZoGouds (389 stenen); Die Goude, Nieuwsbrief 149 (258 en 131 stenen); Stolpersteine Guide",
    refs: ["metaheerhuis.route10", "joodsmonument.cetin", "zogouds.stolpersteine", "diegoude.nieuwsbrief149", "stolpersteine.guide"],
    verified: true,
  },

  // S4 · Sint-Joris en de draak (side story 12, the town hall)
  "spoor.sintjoris.beeld": {
    claim: "Het monument werd op 4 mei 1948 onthuld. Het is een ontwerp van de beeldhouwer Oswald Wenckebach en bijna vijfenhalve meter hoog.",
    source: "Nationaal Comité 4 en 5 mei, ‘Gouda, Sint-Joris en de draak’; Die Goude, ‘Gouda 1901–1965, Kroniek van Gouda’ (1948)",
    refs: ["4en5mei.sintjoris", "diegoude.kroniek"],
    verified: true,
  },
  "spoor.sintjoris.kruis": {
    claim: "Twee jaar eerder, op 4 mei 1946, kwam hier een tijdelijk monument in de vorm van een kruis.",
    source: "Gouda 40-45, ‘Oorlogsmonumenten in Gouda’; Van Berkel Beelden, ‘Oswald Wenckebach: Sint Joris en de draak’, naar Groot Gouda van 1 mei 1946",
    refs: ["gouda4045.monumenten", "vanberkel.sintjoris"],
    verified: true,
  },
  "spoor.sintjoris.ontwerp": {
    claim: "Dat kruis was van eikenhout, met een krans van pijnappels. Voor het echte monument maakte Wenckebach twee ontwerpen. Het andere toonde mensen die een gewonde helpen, met engelen voor ‘Vrede’ en ‘Victorie’. Het comité koos Sint-Joris.",
    source: "Van Berkel Beelden, ‘Oswald Wenckebach: Sint Joris en de draak’, naar berichten in Groot Gouda (1 mei en 6 juni 1946)",
    refs: ["vanberkel.sintjoris"],
    todo: "een tweede bron: de krant Groot Gouda van 1 mei en 6 juni 1946 zelf",
    verified: false,
  },
  "spoor.sintjoris.tekst": {
    claim: "De tekst op het monument noemt wie er vielen: twee soldaten in mei 1940, zeven verzetsmensen bij naam, achttien die niet terugkwamen uit gevangenis of kamp, zesenveertig doden bij bombardementen en ‘honderd zeven en dertig Joodsche ingezetenen’. Hij eindigt met: ‘Toen het water tot de lippen was gerezen gaf God ons de bevryding.’",
    source: "Nationaal Comité 4 en 5 mei, ‘Gouda, Sint-Joris en de draak’ (volledige tekst); Gouda 40-45, ‘Oorlogsmonumenten in Gouda’ (volledige tekst)",
    refs: ["4en5mei.sintjoris", "gouda4045.monumenten"],
    verified: true,
  },
  "spoor.sintjoris.namen": {
    claim: "Sinds mei 2022 hangen er twee panelen bij met de namen van alle Goudse slachtoffers. Het zijn er meer dan vijfhonderd, van wie ongeveer 390 Joods: veel meer dan in 1948 bekend was.",
    source: "Gouda 40-45 (389 Joodse en 134 andere slachtoffers) en ‘Oorlogsmonumenten in Gouda’; Nationaal Comité 4 en 5 mei, ‘Gouda, Sint-Joris en de draak’ (‘meer dan 500 namen’); Canon van Gouda, ‘Tweede Wereldoorlog’ (390)",
    refs: ["gouda4045", "gouda4045.monumenten", "4en5mei.sintjoris", "canon.gouda"],
    verified: true,
  },
  "spoor.sintjoris.tow": {
    claim: "TracesOfWar schrijft dat er 521 namen op de tableaus staan.",
    source: "TracesOfWar, ‘Memorial Sint Joris en de Draak, Old Town Hall Gouda’",
    refs: ["tow.sintjoris"],
    todo: "de panelen ter plekke tellen",
    verified: false,
  },

  // S5 · the Wielrijdersbank (chapter 4, the Havensluis)
  "spoor.bank.tekst": {
    claim: "Op de gemetselde bank staat ‘Aan de Goudse Burgerij 15 juli ’40’, en op de zijkanten ‘Aangeboden door het Depot-Wielrijders’ en ‘september 1939 – juli 1940’.",
    source: "Die Goude, ‘Militairen in Gouda: het Wielrijders-depot’ (Erik Kooistra); indebuurt Gouda, ‘Mysterie opgelost: het verhaal achter het bankje bij molen ’t Slot’",
    refs: ["diegoude.wielrijders", "indebuurt.bank"],
    todo: "ter plekke nalezen",
    verified: false,
  },
  "spoor.bank.wielrijders": {
    claim: "Van september 1939 tot juli 1940 lag in Gouda het depot van de wielrijders: Nederlandse soldaten op de fiets.",
    source: "Die Goude, ‘Gouda 1901–1965, Kroniek van Gouda’ (1940); Die Goude, ‘Militairen in Gouda: het Wielrijders-depot’ (Erik Kooistra)",
    refs: ["diegoude.kroniek", "diegoude.wielrijders"],
    verified: true,
  },
  "spoor.bank.slag": {
    claim: "In mei 1940 vochten ze bij Bergschenhoek en Berkel tegen Duitse luchtlandingstroepen. Twee van hen sneuvelden.",
    source: "Die Goude, ‘Militairen in Gouda: het Wielrijders-depot’ (Erik Kooistra)",
    refs: ["diegoude.wielrijders"],
    todo: "een tweede bron; en zijn dit de twee soldaten op het monument Sint-Joris?",
    verified: false,
  },
  "spoor.bank.gift": {
    claim: "Het depot schonk de stad een bank, als aandenken aan zijn verblijf.",
    source: "Die Goude, ‘Gouda 1901–1965, Kroniek van Gouda’ (1940); Die Goude, ‘Militairen in Gouda: het Wielrijders-depot’ (Erik Kooistra)",
    refs: ["diegoude.kroniek", "diegoude.wielrijders"],
    verified: true,
  },
  "spoor.bank.bom": {
    claim: "In de nacht van 12 op 13 juni 1941 viel er een bom in het plantsoen, achter de bank.",
    source: "REASeuro, ‘Vooronderzoek conventionele explosieven Gouda’ (2011), p. 24 en 102 (naar het dagrapport van de politie, en naar Van Dam)",
    refs: ["reaseuro.gouda"],
    todo: "een tweede bron: Van Dam schrijft over deze nacht op p. 104–107 van ‘Gouda in de Tweede Wereldoorlog’",
    verified: false,
  },
  "spoor.bank.ontwerp": {
    claim: "Er was vijfhonderd gulden voor, een deel uit kleine giften van de soldaten zelf. L. Sollewijn Gelpke, directeur van Gemeentewerken, tekende het ontwerp.",
    source: "Die Goude, ‘Gouda 1901–1965, Kroniek van Gouda’ (vijfhonderd gulden); Die Goude, ‘Militairen in Gouda: het Wielrijders-depot’ (Erik Kooistra) (de giften en het ontwerp)",
    refs: ["diegoude.kroniek", "diegoude.wielrijders"],
    todo: "elk van deze gegevens staat tot nu toe in één bron",
    verified: false,
  },
  "spoor.bank.1941": {
    claim: "In 1941 stond de bank er al.",
    source: "REASeuro, ‘Vooronderzoek conventionele explosieven Gouda’ (2011), p. 102 (de politie noemt de bank in juni 1941); R. Stenvert e.a., ‘Monumenten in Nederland. Zuid-Holland’ (2004), Gouda; Die Goude, ‘Militairen in Gouda: het Wielrijders-depot’ (Erik Kooistra); Wikimedia Commons, ‘Herdenkingsmonument Wielrijdersbank in Gouda’ (17 mei 1941)",
    refs: ["reaseuro.gouda", "boek.stenvert", "diegoude.wielrijders", "commons.wielrijdersbank"],
    verified: true,
  },

  // S6 · Toon Pille (chapter 5, the station)
  "spoor.pille.wie": {
    claim: "Toon Pille uit Waddinxveen was drieëntwintig jaar en koerier in het verzet. Op 29 september 1944 werd hij opgepakt en door de SD verhoord, aan de Ridder van Catsweg in Gouda.",
    source: "Nationaal Comité 4 en 5 mei, ‘Gouda, monument voor Toon Pille’ (hij gaf boodschappen door); Gouds Dagblad (2019), met het onderzoek van het NIOD (‘koeriersdiensten’); Streekarchief Midden-Holland, WO2 Midden-Holland op de kaart, ‘Toon Pille’ (naar Hans Geel, 1996); ZoGouds (2024)",
    refs: ["4en5mei.pille", "gd.pille", "kaart.pille", "zogouds.pille"],
    verified: true,
  },
  "spoor.pille.dood": {
    claim: "De volgende dag werd hij doodgeschoten gevonden aan de nieuwe weg langs het spoor, nu de Burgemeester Jamessingel. Hij kende veel namen uit het verzet, maar niemand van hen werd opgepakt. Hij had gezwegen.",
    source: "Gouds Dagblad (2019), met het onderzoek van het NIOD; Streekarchief Midden-Holland, WO2 Midden-Holland op de kaart, ‘Toon Pille’ (naar Hans Geel, 1996); ZoGouds (2024); Nationaal Comité 4 en 5 mei, ‘Gouda, monument voor Toon Pille’",
    refs: ["gd.pille", "kaart.pille", "zogouds.pille", "4en5mei.pille"],
    verified: true,
  },
  "spoor.pille.steen": {
    claim: "Na de oorlog zetten vrienden uit het verzet daar een houten kruis. Sinds augustus 2012 ligt er een gedenksteen op het plein bij het Huis van de Stad.",
    source: "Nationaal Comité 4 en 5 mei, ‘Gouda, monument voor Toon Pille’; Gouda 40-45, ‘Oorlogsmonumenten in Gouda’",
    refs: ["4en5mei.pille", "gouda4045.monumenten"],
    verified: true,
  },
  "spoor.pille.plek": {
    claim: "Voorbijgangers liepen over de gedenksteen van Toon Pille, en de letters sleten. Daarom besloot de gemeente in 2026 hem een betere plek te geven.",
    source: "ZoGouds (2024 en 2026), naar berichten van de gemeente Gouda",
    refs: ["zogouds.pille", "zogouds.jamesplein"],
    todo: "alle berichten komen van de gemeente zelf; ter plekke kijken waar de steen nu ligt",
    verified: false,
  },
  "spoor.pille.tekst": {
    claim: "Op het kruis stond dat Toon Pille hier op 30 september 1944 viel, ‘oud 23 jaar’, in dienst van zijn vaderland.",
    source: "Nationaal Comité 4 en 5 mei, ‘Gouda, monument voor Toon Pille’; Streekarchief Midden-Holland, WO2 Midden-Holland op de kaart, ‘Toon Pille’ (naar Hans Geel, 1996); Wikipedia, ‘Toon Pille’",
    refs: ["4en5mei.pille", "kaart.pille", "w.pille"],
    verified: true,
  },

  // Gewoon leven · the bicycle
  "gewoon.fiets.banden": {
    claim: "Vanaf maart 1941 gingen fietsbanden op de bon. Een nieuwe kreeg je alleen als je je oude inleverde en minstens vijf kilometer van je werk woonde. Omdat er bijna geen auto’s meer reden, werd er in 1941 juist veel meer gefietst: ruim 30 procent meer dan in 1938.",
    source: "Nationaal Archief, inventaris van het Rijksbureau voor Rubber (2.06.076.12), p. 10 (het besluit over fietsbanden, 1941); Wikipedia, ‘Geschiedenis van het fietsen in Nederland’ (de maand, de regels en de groei)",
    refs: ["na.rubber", "w.fietsen"],
    todo: "een tweede bron voor de regels en de groei: die staan tot nu toe alleen op Wikipedia",
    verified: false,
  },
  "gewoon.fiets.rubber": {
    claim: "Door de oorlog kwam er bijna geen rubber meer van overzee. Fietsbanden werden schaars.",
    source: "Nationaal Archief, inventaris van het Rijksbureau voor Rubber (2.06.076.12), p. 8; Verzetsmuseum, kennisbank ‘Schaarste’",
    refs: ["na.rubber", "vzm.bonnen"],
    verified: true,
  },
  "gewoon.fiets.vordering": {
    claim: "In juli 1942 vorderde de bezetter in veel steden herenfietsen.",
    source: "‘Dagboekfragmenten 1940–1945’ (RIOD, 1954), p. 177–178; Verzetsmuseum, kennisbank ‘Vorderingen’; NH Nieuws, ‘Achter de foto’",
    refs: ["boek.dagboek", "vzm.vorderingen", "nh.fietsen"],
    verified: true,
  },

  // Gewoon leven · the radio
  "gewoon.radio.james": {
    claim: "Op 14 mei 1940, de dag van de capitulatie, sprak burgemeester James de inwoners van Gouda toe via de radiodistributie.",
    source: "Die Goude, ‘Kroniek van Gouda’",
    refs: ["diegoude.kroniek"],
    todo: "een tweede bron; en wat hij zei",
    verified: false,
  },
  "gewoon.radio.inleveren": {
    claim: "In mei 1943 kwam het bevel om alle radiotoestellen in te leveren.",
    source: "NOS, Het bevrijdingsjaar, over Radio Oranje (13 mei); Verzetsmuseum, kennisbank ‘Inlevering radio’s’; ‘Dagboekfragmenten 1940–1945’ (RIOD, 1954), p. 300",
    refs: ["nos.radio", "vzm.radio", "boek.dagboek"],
    verified: true,
  },
  "gewoon.radio.verstopt": {
    claim: "Lang niet iedereen leverde alles in. Veel mensen verstopten een toestel, onder de vloer of achter een kast.",
    source: "NOS, Het bevrijdingsjaar, over Radio Oranje; Verzetsmuseum, kennisbank ‘Inlevering radio’s’; ‘Dagboekfragmenten 1940–1945’ (RIOD, 1954), p. 300",
    refs: ["nos.radio", "vzm.radio", "boek.dagboek"],
    verified: true,
  },

  // Gewoon leven · cheese on the ration
  "gewoon.kaas.markt": {
    claim: "In 1937 kwam er 4,5 miljoen kilo kaas op de Goudse markt, aangevoerd met 15.245 wagens.",
    source: "Die Goude, ‘Gouda 1901–1965, Kroniek van Gouda’ (1937)",
    refs: ["diegoude.kroniek"],
    todo: "een tweede bron",
    verified: false,
  },
  "gewoon.kaas.opdebon": {
    claim: "In 1940 ging ook kaas op de bon.",
    source: "Verzetsmuseum, kennisbank ‘1940-1941: De vervanging van vlees’; Middelburgsche Courant, oktober 1940, via Zuivelhistorie Nederland",
    refs: ["vzm.vlees", "zuivel.knipsels"],
    verified: true,
  },
  "gewoon.kaas.bon": {
    claim: "Vanaf maandag 21 oktober 1940 mocht je één ons kaas per week kopen. Kwark viel erbuiten.",
    source: "Middelburgsche Courant, oktober 1940, via Zuivelhistorie Nederland",
    refs: ["zuivel.knipsels"],
    todo: "een tweede krant uit die week",
    verified: false,
  },
  "gewoon.kaas.centrale": {
    claim: "Vanaf 28 augustus 1940 moest alle kaas via de groothandel. Een boer mocht zijn kaas niet meer zelf aan klanten verkopen. De Zuivelcentrale bepaalde elke week welk deel moest worden ingeleverd, onder meer voor het buitenland.",
    source: "Leeuwarder Courant, 28 augustus 1940, via Zuivelhistorie Nederland",
    refs: ["zuivel.knipsels"],
    todo: "een tweede bron; en hoe de Goudse kaashandel hiermee omging: haar archief ligt in het Streekarchief Midden-Holland",
    verified: false,
  },
  "gewoon.kaas.bonnen": {
    claim: "Tot het eind van de oorlog maakte de Distributiedienst Gouda bekend welke bonnen geldig waren, zoals voor de week van 18 tot en met 24 maart 1945.",
    source: "Streekarchief Midden-Holland, affiche inv.nr. 0037.374 (via Wikimedia Commons)",
    refs: ["samh.bonnen"],
    todo: "het affiche zelf is de bron; een tweede bron zoeken we nog",
    verified: false,
  },
  "gewoon.kaas.later": {
    claim: "Na de oorlog verdween de grote kaashandel van de Markt. De kaasmarkt van nu is klein, en vooral voor bezoekers.",
    source: "Die Goude, ‘Het ontstaan van de Goudse kaasmarkt’; W. Denslagen, ‘Gouda’ (2001), ‘Ruimtelijke veranderingen’",
    refs: ["diegoude.kaasmarkt", "denslagen.ruimte"],
    verified: true,
  },

  // Gewoon leven · pipes, a grey story
  "gewoon.pijpen.meer": {
    claim: "In de eerste oorlogsjaren werden er in Gouda juist meer pijpen gemaakt. Houten pijpen kwamen het land niet meer in, en veel rokers stapten over van de sigaar op de kleipijp.",
    source: "R. Stam, ‘De ontwikkeling van de Goudse pijpenindustrie in de 20e eeuw’ (Pijpelogische Kring Nederland, jaarboek 2020)",
    refs: ["pkn.stam"],
    todo: "een tweede bron: tot nu toe staat het hele pijpenverhaal in één artikel, van een kenner",
    verified: false,
  },
  "gewoon.pijpen.duitsland": {
    claim: "De export naar Duitsland groeide. In maart 1941 stond Goedewaagen als enige Goudse fabriek op de Leipziger Messe.",
    source: "R. Stam, ‘De ontwikkeling van de Goudse pijpenindustrie in de 20e eeuw’ (Pijpelogische Kring Nederland, jaarboek 2020)",
    refs: ["pkn.stam"],
    todo: "een tweede bron",
    verified: false,
  },
  "gewoon.pijpen.onmisbaar": {
    claim: "De pijpen- en aardewerkfabrieken probeerden de hele oorlog te voorkomen dat hun mensen in Duitsland moesten werken, met verklaringen dat ze onmisbaar waren. Voor een flink deel lukte dat.",
    source: "R. Stam, ‘De ontwikkeling van de Goudse pijpenindustrie in de 20e eeuw’ (Pijpelogische Kring Nederland, jaarboek 2020)",
    refs: ["pkn.stam"],
    todo: "een tweede bron",
    verified: false,
  },
  "gewoon.pijpen.teelt": {
    claim: "Tabak werd schaars, en veel mensen gingen zelf tabak telen. Dat mocht, op een stukje van hoogstens honderd vierkante meter. Een fabriek maakte de bladeren rookklaar.",
    source: "Centraal Bureau voor de Statistiek, ‘De droge roes’ (Index nr. 10, 1999), p. 28 en 30; R. Stam, ‘De ontwikkeling van de Goudse pijpenindustrie in de 20e eeuw’ (Pijpelogische Kring Nederland, jaarboek 2020), p. 126",
    refs: ["cbs.tabak", "pkn.stam"],
    verified: true,
  },
  "gewoon.pijpen.eigenteelt": {
    claim: "Goedewaagen beschilderde in 1944 pijpen met de woorden ‘Eigen Teelt’ en een tabaksplant.",
    source: "R. Stam, ‘De ontwikkeling van de Goudse pijpenindustrie in de 20e eeuw’ (Pijpelogische Kring Nederland, jaarboek 2020), p. 126",
    refs: ["pkn.stam"],
    todo: "een tweede bron, of een foto van zo’n pijp",
    verified: false,
  },
  "gewoon.pijpen.stil": {
    claim: "Van september 1944 tot februari 1945 werden er geen pijpen meer gegoten. Zonder stroom en brandstof lag de fabriek tot 22 mei 1945 stil.",
    source: "R. Stam, ‘De ontwikkeling van de Goudse pijpenindustrie in de 20e eeuw’ (Pijpelogische Kring Nederland, jaarboek 2020)",
    refs: ["pkn.stam"],
    todo: "een tweede bron",
    verified: false,
  },

  // Gewoon leven · Winterhulp, a grey story
  "gewoon.winterhulp.opgericht": {
    claim: "In 1940 richtte de bezetter Winterhulp Nederland op, naar Duits voorbeeld: een organisatie die geld inzamelde voor arme mensen. Andere collectes werden verboden.",
    source: "Verzetsmuseum, kennisbank ‘Winterhulp’; ‘Dagboekfragmenten 1940–1945’ (RIOD, 1954), p. 63–66 (31 januari 1941)",
    refs: ["vzm.winterhulp", "boek.dagboek"],
    verified: true,
  },
  "gewoon.winterhulp.gouda": {
    claim: "Ook in Gouda werd in 1940 voor het eerst voor de Winterhulp gecollecteerd. Notabele Gouwenaars verleenden er hun naam aan; de kroniek schrijft erbij: ‘voor de laatste maal!’",
    source: "Die Goude, ‘Gouda 1901–1965, Kroniek van Gouda’ (1940)",
    refs: ["diegoude.kroniek"],
    todo: "een tweede bron",
    verified: false,
  },
  "gewoon.winterhulp.collecte": {
    claim: "De collectes waren niet populair: veel mensen gaven niets. Wie wel gaf, kreeg een speldje.",
    source: "Verzetsmuseum, kennisbank ‘Winterhulp’; ‘Dagboekfragmenten 1940–1945’ (RIOD, 1954), p. 63–66",
    refs: ["vzm.winterhulp", "boek.dagboek"],
    verified: true,
  },
  "gewoon.winterhulp.gulp": {
    claim: "Een bekende uitspraak was: ‘Geen knoop van mijn gulp voor de Winterhulp.’",
    source: "Verzetsmuseum, kennisbank ‘Winterhulp’; Nationaal Comité 4 en 5 mei, Tweedewereldoorlog.nl, ‘Winterhulp’; Willem Oltmans, die zich de uitspraak in 1973 herinnerde (‘Memoires 1973-1974’, p. 32); Wikipedia, ‘Winterhulp Nederland’",
    refs: ["vzm.winterhulp", "portaal.winterhulp", "boek.oltmans", "w.winterhulp"],
    verified: true,
  },
  "gewoon.winterhulp.eenpan": {
    claim: "In december 1943 kondigde de Winterhulp in Gouda een eenpansmaaltijd aan, tegen betaling, in zaal Kunstmin, tot maart 1944.",
    source: "Streekarchief Midden-Holland, affiche inv.nr. 0037.127 (via Wikimedia Commons)",
    refs: ["samh.eenpan"],
    todo: "het affiche zelf is de bron; een tweede bron zoeken we nog; en waar zaal Kunstmin precies was",
    verified: false,
  },

  // Gewoon leven · ‘Spaar deze boom’
  "gewoon.boom.brandstof": {
    claim: "In september 1944 verbood het hoofd van de brandstoffenvoorziening in Gouda om vaste brandstoffen af te leveren, te gebruiken of te vervoeren.",
    source: "Streekarchief Midden-Holland, affiche inv.nr. 0037.621 (via Wikimedia Commons)",
    refs: ["samh.brandstof"],
    todo: "het affiche zelf is de bron; een tweede bron zoeken we nog",
    verified: false,
  },
  "gewoon.boom.kap": {
    claim: "In de hongerwinter hakten mensen in de steden bomen om, voor hun kachel.",
    source: "Verzetsmuseum, kennisbank ‘De Hongerwinter’; ‘Dagboekfragmenten 1940–1945’ (RIOD, 1954)",
    refs: ["vzm.hongerwinter", "boek.dagboek"],
    verified: true,
  },
  "gewoon.boom.amsterdam": {
    claim: "Amsterdam verloor er zo ongeveer 20.000 van zijn 34.000.",
    source: "NOS, Het bevrijdingsjaar (van de 34.000 bomen zijn er nog 14.000 over); Historiek, ‘Hongerwinter 1944-1945’, naar I.J.J. de Zwarte",
    refs: ["nos.bomen", "historiek.hongerwinter"],
    todo: "het tweede stuk zelf nalezen; en een Goudse bron: hoeveel bomen gingen er in Gouda om?",
    verified: false,
  },
  "gewoon.boom.affiche": {
    claim: "In maart 1945 hing in Gouda een affiche met de woorden ‘Spaar deze boom’: een oproep om zuinig te zijn op het groen in de stad.",
    source: "Streekarchief Midden-Holland, affiche inv.nr. 0037.28 (via Wikimedia Commons)",
    refs: ["samh.boom"],
    todo: "de afzender en de volledige tekst van het affiche lezen",
    verified: false,
  },
  "gewoon.boom.water": {
    claim: "In april 1945 maakte het gemeentebestuur een ‘stringente beperking van de afgifte van drinkwater’ bekend.",
    source: "Streekarchief Midden-Holland, Collectie oorlogsaffiches (toegang 0037)",
    refs: ["samh.ac0037"],
    todo: "inventarisnummer van het affiche",
    verified: false,
  },
} as const satisfies Record<string, Fact>;
