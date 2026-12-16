/**
 * Facts for the sporen and Gewoon leven stories added in December 2026 (research notes:
 * `docs/research/sporen-gewoon.md`). Kept apart from `sources.ts` for size; spread into `FACTS` there
 * and under the same rule: nothing is verified until checked against a primary source.
 */
import type { Fact } from "./sources";

export const SPOREN_FACTS = {
  // S1 · the Jewish gate and ‘Weerzien’ (side story 11, the orphanage)
  "spoor.poortje.begraafplaats": {
    claim: "Het poortje was de ingang van de Joodse begraafplaats aan de Boelekade. Die werd in 1976 geruimd; de doden zijn onder toezicht van een rabbijn herbegraven in Wageningen. In 1980 kwam het poortje hier te staan.",
    source: "Stichting Gouds Metaheerhuis, ‘Joodse monumenten in Gouda’; Gouda 40-45, ‘Oorlogsmonumenten in Gouda’",
    refs: ["metaheerhuis.monumenten", "gouda4045.monumenten"],
    todo: "jaar van de ruiming en van de verplaatsing in een tweede bron",
    verified: false,
  },
  "spoor.poortje.monument": {
    claim: "Sinds 16 oktober 1960 is het een monument voor de vermoorde Joodse Gouwenaars, met een tekst uit Klaagliederen: ‘Gy allen die voorbygaat, aanschouwt toch en ziet, of er een smart is gelyk aan de smart, die my getroffen heeft.’ Eronder staan twee jaartallen: 1940-1945, en 5700-5705 in de Joodse jaartelling.",
    source: "Stichting Gouds Metaheerhuis, ‘Joodse monumenten in Gouda’; The Historical Marker Database; Wikipedia, ‘Lijst van oorlogsmonumenten in Gouda’",
    refs: ["metaheerhuis.monumenten", "hmdb.poortje", "w.oorlogsmonumenten"],
    todo: "spelling van de tekst ter plekke nalezen",
    verified: false,
  },
  "spoor.poortje.weerzien": {
    claim: "Sinds het najaar van 2016 hangt op de gevel ernaast het reliëf ‘Weerzien’ van Edwin Vreeken, gekozen uit zeventien ontwerpen. De woorden erbij komen uit het gedicht ‘Stolpersteine’ van Inez Meter: ‘in hun namen keren zij weer’.",
    source: "Stichting Gouds Metaheerhuis, ‘Weerzien: in hun namen keren zij weer’",
    refs: ["metaheerhuis.weerzien"],
    verified: false,
  },

  // S2 · the Turfmarkt (side story 13, the synagogue)
  "spoor.turfmarkt.fietsen": {
    claim: "Op 24 juli 1942 moesten de Joden van Gouda hun fietsen inleveren op het Stadserf aan de Turfmarkt.",
    source: "Stichting Gouds Metaheerhuis, ‘Bezetting WOII’",
    refs: ["metaheerhuis.bezetting"],
    todo: "waar het Stadserf precies lag; tweede bron (Streekarchief Midden-Holland)",
    verified: false,
  },
  "spoor.turfmarkt.borden": {
    claim: "In de stad hingen borden met ‘Verboden voor Joden’, onder meer bij de ingang van het Houtmansplantsoen.",
    source: "Stichting Gouds Metaheerhuis, ‘Bezetting WOII’",
    refs: ["metaheerhuis.bezetting"],
    todo: "vanaf wanneer; foto in het Streekarchief?",
    verified: false,
  },

  // S3 · Oosthaven 31 (chapter 3): quiet, no stamp
  "spoor.oosthaven.huis": {
    claim: "Het huis werd in 1893 gekocht en ging op 5 juni 1894 open voor dertien bewoners. Na een nieuwe vleugel in 1917 en een verbouwing in 1932 was er plaats voor zo’n vijftig mensen: het Centraal Tehuis voor Israëlieten in Nederland. Achter in de tuin stond sinds 1899 het Metaheerhuis, waar overledenen volgens de Joodse traditie werden gewassen.",
    source: "Joods Monument, ‘Over het Israëlitisch Oude Mannen- en Vrouwenhuis’",
    refs: ["joodsmonument.cetin"],
    verified: false,
  },
  "spoor.oosthaven.avond": {
    claim: "Op vrijdagavond 9 april 1943 ontruimden SS en politie het huis. De bewoners werden via Rotterdam naar Westerbork gebracht, en de meesten daarna naar Sobibor. Alleen de directrice, Sara Teixeira de Mattos, heeft het overleefd.",
    source: "Stichting Gouds Metaheerhuis, ‘Bezetting WOII’ en ‘Stolpersteine route 10: Oosthaven 31’",
    refs: ["metaheerhuis.bezetting", "metaheerhuis.route10"],
    todo: "datum en route in een tweede bron (Joods Monument)",
    verified: false,
  },
  "spoor.oosthaven.bewoners": {
    claim: "Er woonden toen veertien mannen en tweeënveertig vrouwen, onder wie de Goudse zussen Rozette en Mietje de Wolf, en mensen die uit Mannheim en Frankfurt waren gevlucht. De oudste was Paulina Elzas-Gersons uit Tilburg, drieënnegentig jaar.",
    source: "Stichting Gouds Metaheerhuis, ‘Stolpersteine route 10: Oosthaven 31’",
    refs: ["metaheerhuis.route10"],
    verified: false,
  },
  "spoor.oosthaven.stenen": {
    claim: "Op woensdag 27 februari 2013 legde Gunter Demnig hier zesenvijftig Stolpersteine, voor elke bewoner één. Sinds 2010 zijn er in Gouda 389 gelegd; de laatste twee op 23 april 2024.",
    source: "Stichting Gouds Metaheerhuis, ‘Stolpersteine route 10: Oosthaven 31’; ZoGouds",
    refs: ["metaheerhuis.route10", "zogouds.stolpersteine"],
    verified: false,
  },
  "spoor.oosthaven.gids": {
    claim: "De Stolpersteine Guide noemt bij Oosthaven 31 vierenzestig mensen.",
    source: "Stolpersteine Guide, ‘Oosthaven 31’",
    refs: ["stolpersteine.guide"],
    todo: "telt deze bron het personeel mee? Navragen bij het Metaheerhuis",
    verified: false,
  },

  // S4 · Sint-Joris en de draak (side story 12, the town hall)
  "spoor.sintjoris.beeld": {
    claim: "Het monument werd op 4 mei 1948 onthuld. Oswald Wenckebach hakte het uit vier blokken natuursteen van elk duizend kilo; het is 5,40 meter hoog.",
    source: "Nationaal Comité 4 en 5 mei, ‘Gouda, Sint Joris en de draak’; Van Berkel Beelden",
    refs: ["4en5mei.sintjoris", "vanberkel.sintjoris"],
    verified: false,
  },
  "spoor.sintjoris.ontwerp": {
    claim: "Wenckebach maakte twee ontwerpen. Het andere toonde mensen die een gewonde helpen, met engelen voor ‘Vrede’ en ‘Victorie’. Het comité koos Sint-Joris. Tot dan, vanaf 4 mei 1946, stond hier een eikenhouten kruis met een krans van pijnappels.",
    source: "Van Berkel Beelden, ‘Oswald Wenckebach: Sint Joris en de draak’; Gouda 40-45, ‘Oorlogsmonumenten in Gouda’",
    refs: ["vanberkel.sintjoris", "gouda4045.monumenten"],
    verified: false,
  },
  "spoor.sintjoris.tekst": {
    claim: "De tekst in de steen noemt wie er vielen: twee soldaten in mei 1940, zeven verzetsmensen bij naam, achttien die niet terugkwamen uit gevangenis of kamp, zesenveertig doden bij bombardementen en ‘honderd zeven en dertig Joodsche ingezetenen’. Hij eindigt met: ‘Toen het water tot de lippen was gerezen gaf God ons de bevrijding.’",
    source: "Nationaal Comité 4 en 5 mei, ‘Gouda, Sint Joris en de draak’ (volledige tekst)",
    refs: ["4en5mei.sintjoris"],
    verified: false,
  },
  "spoor.sintjoris.namen": {
    claim: "Sinds 4 mei 2022 hangen ernaast tableaus met namen. Onderzoek kwam op 389 Joodse en 134 niet-Joodse Goudse slachtoffers: veel meer dan in 1948 bekend was.",
    source: "Gouda 40-45 (werkgroep Goudse oorlogsslachtoffers)",
    refs: ["gouda4045"],
    todo: "aantal namen op de tableaus ter plekke tellen",
    verified: false,
  },
  "spoor.sintjoris.tow": {
    claim: "TracesOfWar schrijft dat er 521 namen op de tableaus staan.",
    source: "TracesOfWar, ‘Memorial Sint Joris en de Draak, Old Town Hall Gouda’",
    refs: ["tow.sintjoris"],
    verified: false,
  },

  // S5 · the Wielrijdersbank (chapter 4, the Havensluis)
  "spoor.bank.tekst": {
    claim: "Op de gemetselde bank staat ‘Aan de Goudse Burgerij 15 juli ’40’, en op de zijkanten ‘Aangeboden door het Depot-Wielrijders’ en ‘september 1939 – juli 1940’.",
    source: "indebuurt Gouda, ‘Mysterie opgelost: het verhaal achter het bankje bij molen ’t Slot’",
    refs: ["indebuurt.bank"],
    todo: "ter plekke nalezen",
    verified: false,
  },
  "spoor.bank.wielrijders": {
    claim: "De wielrijders waren soldaten op de fiets, van september 1939 tot juli 1940 in Gouda gelegerd. In mei 1940 vochten ze bij Bergschenhoek en Berkel tegen Duitse luchtlandingstroepen; twee van hen sneuvelden.",
    source: "indebuurt Gouda (E. Kooistra); Die Goude, ‘Militairen in Gouda: het Wielrijders-depot’",
    refs: ["indebuurt.bank", "diegoude.wielrijders"],
    todo: "zijn dit de twee soldaten op het monument Sint-Joris?",
    verified: false,
  },
  "spoor.bank.gift": {
    claim: "Het depot bood vijfhonderd gulden aan voor een bank, als aandenken aan hun verblijf. Het ontwerp kwam van L. Sollewijn Gelpke van Gemeentewerken. De bank is een gemeentelijk monument.",
    source: "Die Goude, ‘Kroniek van Gouda’; Wikimedia Commons (gemeentelijk monument 858)",
    refs: ["diegoude.kroniek", "commons.wielrijdersbank"],
    verified: false,
  },
  "spoor.bank.1941": {
    claim: "Volgens de beschrijving op Wikimedia Commons werd de bank op 17 mei 1941 aangeboden; indebuurt Gouda houdt het op 1941.",
    source: "Wikimedia Commons, ‘Herdenkingsmonument Wielrijdersbank in Gouda’; indebuurt Gouda",
    refs: ["commons.wielrijdersbank", "indebuurt.bank"],
    verified: false,
  },
  "spoor.bank.1947": {
    claim: "De kroniek van Die Goude zet het plaatsen van de bank in 1947.",
    source: "Die Goude, ‘Kroniek van Gouda’",
    refs: ["diegoude.kroniek"],
    verified: false,
  },

  // S6 · Toon Pille (chapter 5, the station)
  "spoor.pille.wie": {
    claim: "Toon Pille was stoffeerder in Waddinxveen, drieëntwintig jaar, en zat in het verzet. Op 29 september 1944 werd hij opgepakt en door de SD verhoord aan de Ridder van Catsweg.",
    source: "Wikipedia, ‘Toon Pille’; ZoGouds",
    refs: ["w.pille", "zogouds.pille"],
    todo: "tweede primaire bron (Oorlogsgravenstichting)",
    verified: false,
  },
  "spoor.pille.dood": {
    claim: "De volgende dag werd hij dood gevonden aan de nieuwe weg langs het spoor, nu de Burgemeester Jamessingel. Van zijn medestrijders werd daarna niemand opgepakt; daaruit wordt afgeleid dat hij heeft gezwegen.",
    source: "Wikipedia, ‘Toon Pille’; ZoGouds",
    refs: ["w.pille", "zogouds.pille"],
    verified: false,
  },
  "spoor.pille.steen": {
    claim: "In 1946 kwam er een houten kruis: ‘Hier viel op 30-09-44 in dienst van zijn vaderland TOON PILLE oud 23 jaar’. Sinds 2012 is er een steen, eerst in de bestrating. De letters sleten weg onder de voeten; in 2026 kreeg de steen een sokkel.",
    source: "Wikipedia, ‘Toon Pille’; ZoGouds, ‘Herdenkingssteen Toon Pille verdient plek met meer allure’",
    refs: ["w.pille", "zogouds.pille"],
    verified: false,
  },

  // Gewoon leven · the bicycle
  "gewoon.fiets.banden": {
    claim: "Vanaf maart 1941 gingen fietsbanden op de bon. Een nieuwe kreeg je alleen als je je oude inleverde en minstens vijf kilometer van je werk woonde. Omdat er bijna geen auto’s meer reden, werd er in 1941 juist veel meer gefietst: ruim 30 procent meer dan in 1938.",
    source: "Wikipedia, ‘Geschiedenis van het fietsen in Nederland’",
    refs: ["w.fietsen"],
    todo: "tweede bron",
    verified: false,
  },
  "gewoon.fiets.vordering": {
    claim: "Vanaf 20 juli 1942 vorderde de bezetter fietsen: eerst 100.000 herenfietsen, voor 50 gulden per stuk. Van de 4 miljoen fietsen in 1940 waren er in 1945 nog 2 miljoen over.",
    source: "Wikipedia, ‘Geschiedenis van het fietsen in Nederland’; Oorlogsbronnen, ‘Rijwielvordering’",
    refs: ["w.fietsen", "oorlogsbronnen.fiets"],
    todo: "hoe de vordering in Gouda verliep (Goudsche Courant, Streekarchief Midden-Holland)",
    verified: false,
  },

  // Gewoon leven · the radio
  "gewoon.radio.james": {
    claim: "Op 14 mei 1940, de dag van de capitulatie, sprak burgemeester James de inwoners van Gouda toe via de radiodistributie.",
    source: "Die Goude, ‘Kroniek van Gouda’",
    refs: ["diegoude.kroniek"],
    verified: false,
  },
  "gewoon.radio.inleveren": {
    claim: "Op 13 mei 1943 kwam het bevel om alle radiotoestellen in te leveren, behalve voor leden van de NSB. In elke gemeente leidde de burgemeester de inlevering.",
    source: "NOS, ‘Bevrijdingsjaar’; Oorlogsbronnen, ‘Radiotoestellen’",
    refs: ["nos.radio", "oorlogsbronnen.radio"],
    todo: "waar Gouda inleverde en hoeveel toestellen (Streekarchief Midden-Holland, affiches)",
    verified: false,
  },
  "gewoon.radio.verstopt": {
    claim: "Lang niet iedereen leverde alles in. Veel mensen verstopten een toestel, onder de vloer of achter een kast.",
    source: "NOS, ‘Bevrijdingsjaar’; Oorlogsbronnen, ‘Radiotoestellen’",
    refs: ["nos.radio", "oorlogsbronnen.radio"],
    verified: false,
  },

  // Gewoon leven · cheese on the ration
  "gewoon.kaas.markt": {
    claim: "In 1937 kwam er 4,5 miljoen kilo kaas op de Goudse markt, aangevoerd met 15.245 wagens.",
    source: "Die Goude, ‘Kroniek van Gouda’",
    refs: ["diegoude.kroniek"],
    verified: false,
  },
  "gewoon.kaas.bon": {
    claim: "Vanaf maandag 21 oktober 1940 ging alle kaas op de bon: één ons per persoon per week. Kwark viel erbuiten.",
    source: "Middelburgsche Courant, 23 oktober 1940, via Zuivelhistorie Nederland",
    refs: ["zuivel.knipsels"],
    todo: "tweede bron",
    verified: false,
  },
  "gewoon.kaas.centrale": {
    claim: "Op 28 augustus 1940 ging de Kaashandel Maatschappij ‘Gouda’ op in een Zuivelcentrale.",
    source: "nog te bepalen (Streekarchief Midden-Holland, inventaris van de Kaashandel Maatschappij ‘Gouda’)",
    todo: "toegang en inventarisnummer opzoeken",
    verified: false,
  },
  "gewoon.kaas.bonnen": {
    claim: "Tot het eind van de oorlog maakte de Distributiedienst Gouda bekend welke bonnen geldig waren, zoals voor de week van 18 tot en met 24 maart 1945.",
    source: "Streekarchief Midden-Holland, affiche inv.nr. 0037.374 (via Wikimedia Commons)",
    refs: ["samh.bonnen"],
    verified: false,
  },
  "gewoon.kaas.later": {
    claim: "Na de oorlog kwam de handel op de Goudse kaasmarkt niet meer terug zoals hij was geweest.",
    source: "Die Goude, ‘Het ontstaan van de Goudse kaasmarkt’",
    refs: ["diegoude.kaasmarkt"],
    todo: "liep de kaasmarkt in de oorlog door?",
    verified: false,
  },

  // Gewoon leven · pipes, a grey story
  "gewoon.pijpen.meer": {
    claim: "In de eerste oorlogsjaren werden er in Gouda juist meer pijpen gemaakt. Houten pijpen kwamen het land niet meer in, en veel rokers stapten over van de sigaar op de kleipijp.",
    source: "R. Stam, ‘De ontwikkeling van de Goudse pijpenindustrie in de 20e eeuw’ (Pijpelogische Kring Nederland, jaarboek 2020)",
    refs: ["pkn.stam"],
    verified: false,
  },
  "gewoon.pijpen.duitsland": {
    claim: "De export naar Duitsland groeide. In maart 1941 stond Goedewaagen als enige Goudse fabriek op de Leipziger Messe.",
    source: "R. Stam, Pijpelogische Kring Nederland, jaarboek 2020",
    refs: ["pkn.stam"],
    verified: false,
  },
  "gewoon.pijpen.onmisbaar": {
    claim: "De pijpen- en aardewerkfabrieken probeerden de hele oorlog te voorkomen dat hun mensen in Duitsland moesten werken, met verklaringen dat ze onmisbaar waren. Voor een flink deel lukte dat.",
    source: "R. Stam, Pijpelogische Kring Nederland, jaarboek 2020",
    refs: ["pkn.stam"],
    verified: false,
  },
  "gewoon.pijpen.teelt": {
    claim: "Mensen gingen hun eigen tabak telen. Goedewaagen beschilderde in 1944 pijpen met ‘Eigen Teelt’ en een tabaksplant.",
    source: "R. Stam, Pijpelogische Kring Nederland, jaarboek 2020",
    refs: ["pkn.stam"],
    verified: false,
  },
  "gewoon.pijpen.stil": {
    claim: "Van september 1944 tot februari 1945 werden er geen pijpen meer gegoten. Zonder stroom en brandstof lag de fabriek tot 22 mei 1945 stil.",
    source: "R. Stam, Pijpelogische Kring Nederland, jaarboek 2020",
    refs: ["pkn.stam"],
    verified: false,
  },

  // Gewoon leven · Winterhulp, a grey story
  "gewoon.winterhulp.opgericht": {
    claim: "Winterhulp Nederland werd op 22 oktober 1940 opgericht door rijkscommissaris Seyss-Inquart, de hoogste baas van de bezetter. Het moest alle hulp aan arme mensen overnemen: van de overheid, van particulieren en van de kerken.",
    source: "Wikipedia, ‘Winterhulp Nederland’",
    refs: ["w.winterhulp"],
    todo: "tweede bron (NIOD)",
    verified: false,
  },
  "gewoon.winterhulp.gouda": {
    claim: "Ook in Gouda werd in 1940 voor het eerst voor de Winterhulp gecollecteerd. Notabele Gouwenaars verleenden er hun naam aan; de kroniek schrijft erbij: ‘voor de laatste maal!’",
    source: "Die Goude, ‘Kroniek van Gouda’",
    refs: ["diegoude.kroniek"],
    verified: false,
  },
  "gewoon.winterhulp.collecte": {
    claim: "De collectes waren niet populair. Er werd opgeroepen niets te geven, en op affiches werd gekalkt: ‘Nog geen knoop van mijn gulp voor de winterhulp.’ Wie wel gaf, kreeg een speldje.",
    source: "Wikipedia, ‘Winterhulp Nederland’",
    refs: ["w.winterhulp"],
    verified: false,
  },
  "gewoon.winterhulp.eenpan": {
    claim: "In december 1943 kondigde de Winterhulp in Gouda een eenpansmaaltijd aan, tegen betaling, in zaal Kunstmin, tot maart 1944.",
    source: "Streekarchief Midden-Holland, affiche inv.nr. 0037.127 (via Wikimedia Commons)",
    refs: ["samh.eenpan"],
    todo: "waar zaal Kunstmin precies was",
    verified: false,
  },

  // Gewoon leven · ‘Spaar deze boom’
  "gewoon.boom.brandstof": {
    claim: "In september 1944 verbood het hoofd van de brandstoffenvoorziening in Gouda om vaste brandstoffen af te leveren, te gebruiken of te vervoeren.",
    source: "Streekarchief Midden-Holland, affiche inv.nr. 0037.621 (via Wikimedia Commons)",
    refs: ["samh.brandstof"],
    verified: false,
  },
  "gewoon.boom.kap": {
    claim: "In de hongerwinter zaagden mensen in de steden bomen om, voor hun kachel. Amsterdam verloor er zo ongeveer 20.000 van zijn 34.000.",
    source: "Historiek, ‘Hongerwinter 1944-1945’",
    refs: ["historiek.hongerwinter"],
    todo: "een Goudse bron voor bomenkap (Streekarchief Midden-Holland)",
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
