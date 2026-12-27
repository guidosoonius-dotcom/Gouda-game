/**
 * Register of every factual claim and real name shown to players (CLAUDE.md #7).
 * `verified: true` ("Gecontroleerd") means: at least two reliable sources by different makers were opened and
 * each says the whole claim (`voicesOf` in `refs.ts` counts them, `tests/content.test.ts` holds us to it). So
 * split or trim a claim until that is true, and leave the rest open with a `todo`. The method, the claims that
 * were corrected and where sources contradict each other: `docs/research/feitencontrole.md`.
 */
import type { RefId } from "./refs";
import { SPOREN_FACTS } from "./facts-sporen";
import { NATURA_FACTS } from "./facts-natura";
import { SCHOOLTJE_FACTS } from "./facts-schooltje";
import { VERZET_FACTS } from "./facts-verzet";

export interface Fact {
  /** Player-facing Dutch sentence. */
  claim: string;
  /** Where the claim was (or must be) checked. */
  source: string;
  /** The same sources as links (`refs.ts`); none while the source is still "nog te bepalen". */
  refs?: readonly RefId[];
  /** What exactly still needs checking: players read this, so in plain Dutch. Only while not verified. */
  todo?: string;
  verified: boolean;
}

export const FACTS = {
  // Not shown through FactText: the credit sits as plain text in `AboutSheet` ("Over dit spel"), as
  // the map caption did before it. Recorded here so it is checked like every other claim.
  "kaart.blaeu": {
    claim: "De kaart op het beginscherm is een plattegrond van Gouda door J. Blaeu, 1649, publiek domein.",
    source: "Die Goude, ‘Gouda 1601–1700, Kroniek van Gouda’ (1649); W. Denslagen, ‘Gouda’ (2001), hoofdstuk ‘De verdedigingswerken’ (‘de kaart van Joan Blaeu uit 1649’)",
    refs: ["diegoude.1600", "denslagen.poorten"],
    verified: true,
  },
  "glazen.what": {
    claim: "De oudste hangen er al sinds de zestiende eeuw: de Goudse Glazen, de gebrandschilderde ramen van de Sint-Janskerk.",
    source: "G.J. Vaandrager, ‘De gebrandschilderde glazen in de Sint Janskerk’, in: W. Denslagen, ‘Gouda’ (2001) (het eerste glas werd in 1555 geplaatst); R. Stenvert e.a., ‘Monumenten in Nederland. Zuid-Holland’ (2004), Gouda; NGV, ‘The Interior of St Janskerk at Gouda’",
    refs: ["boek.vaandrager", "boek.stenvert", "ngv"],
    verified: true,
  },
  "glazen.removed": {
    claim: "Eind augustus 1939 mobiliseert Nederland. In de maanden daarna gaan de ramen uit de Sint-Jan. Werklieden halen ze er paneel voor paneel uit en pakken ze in houten kisten, meer dan tweehonderd in totaal. Op 26 oktober komt prins Bernhard kijken.",
    source: "Die Goude, ‘Gouda 1901–1965, Kroniek van Gouda’ (in de loop van 1939 en 1940, in 201 kisten); M.J. van Dam, ‘Gouda in de Tweede Wereldoorlog’ (2006), p. 27 (3 september tot 16 december 1939, in 201 kisten); Canon van Nederland, ‘Goudse glazen in WOII’ (‘honderden kisten’, foto van 26 oktober 1939); Jaarboek Monumentenzorg 1995, p. 57",
    refs: ["diegoude.kroniek", "vandam.inkijk", "canon.glazen", "boek.monumentenzorg"],
    verified: true,
  },
  "glazen.stored": {
    claim: "Gouda spreidt de kisten. In bankkluizen. In de kelders van boerderijen. En later in bunkers in de duinen.",
    source: "M.J. van Dam, ‘Gouda in de Tweede Wereldoorlog’ (2006), p. 27 (welk glas waar lag); Die Goude, ‘Gouda 1901–1965, Kroniek van Gouda’ (boerderijen, duinen en bankkluizen); G.J. Vaandrager, in: W. Denslagen, ‘Gouda’ (2001) (kelders van kaasboerderijen, later bunkers); Canon van Nederland, ‘Goudse glazen in WOII’ (bankkluizen en boerderijen)",
    refs: ["vandam.inkijk", "diegoude.kroniek", "boek.vaandrager", "canon.glazen"],
    verified: true,
  },
  "glazen.returned": {
    claim: "Na de bevrijding zijn de glazen teruggeplaatst. Je kunt ze vandaag in de kerk zien.",
    source: "Die Goude, ‘Gouda 1901–1965, Kroniek van Gouda’ (21 januari 1947: alle ramen weer geplaatst); Canon van Nederland, ‘Goudse glazen in WOII’; G.J. Vaandrager, in: W. Denslagen, ‘Gouda’ (2001)",
    refs: ["diegoude.kroniek", "canon.glazen", "boek.vaandrager"],
    verified: true,
  },
  "rotterdam.bombing": {
    claim: "Dinsdag 14 mei 1940. De binnenstad van Rotterdam wordt gebombardeerd.",
    source: "Verzetsmuseum, ‘Bombardementen in Nederland’; Die Goude, ‘Gouda 1901–1965, Kroniek van Gouda’ (een stroom daklozen komt vanuit Rotterdam in Gouda aan); B. Peperkamp en M. Salverda, ‘Het Vroman-effect’ (1990)",
    refs: ["vzm.inval", "diegoude.kroniek", "boek.vroman"],
    verified: true,
  },
  "vroman.flight": {
    claim: "De in Gouda opgegroeide dichter en bioloog Leo Vroman was Joods. Op 14 mei 1940 nam hij in Gouda afscheid van zijn ouders. Vanaf de kust vluchtte hij in een bootje naar Engeland.",
    source: "B. Peperkamp en M. Salverda, ‘Het Vroman-effect’ (1990), levensloop; NIW, ‘Wandelen in de mediene: Gouda’s glorie’ (de plaquette op Krugerlaan 87); Die Goude, ‘Bekende Gouwenaars’",
    refs: ["boek.vroman", "niw", "diegoude.bekend"],
    verified: true,
  },
  "press.gouda": {
    claim: "Ook Gouda heeft zijn illegale bladen: eerst De Flitspuit, later De Vrije Gedachte, en in het laatste oorlogsjaar De Vrije Pers. Ze worden gestencild, soms gedrukt. Koeriers brengen illegale kranten in het geheim rond, van hand tot hand.",
    source: "L.E. Winkel, ‘De Ondergrondse Pers 1940–1945’, nr. 1003 en 1028; M.J. van Dam, ‘Gouda in de Tweede Wereldoorlog’ (2006), p. 148–154 (De Flitspuit en De Vrije Pers); Canon van Gouda, ‘Tweede Wereldoorlog’ (De Vrije Gedachte); Die Goude, ‘Gouda 1801–1900, Kroniek van Gouda’ (1876, over De Vrije Pers); Verzetsmuseum, ‘Illegale pers’; Die Goude, Nieuwsbrief 145 (over Hannie Sierink, die als koerierster Trouw rondbracht in Gouda)",
    refs: ["boek.winkel", "vandam.inkijk", "canon.gouda", "diegoude.1800", "vzm.illegalepers", "diegoude.nieuwsbrief145"],
    verified: true,
  },
  "press.flitspuit": {
    claim: "De Flitspuit is er al in 1942: een gestencild blad.",
    source: "L.E. Winkel, ‘De Ondergrondse Pers 1940–1945’ (De Flitspuit, Gouda, 1941–1943); Streekarchief Midden-Holland, WO2 Midden-Holland op de kaart, ‘Politieagent Willem Knecht’ (in 1942 opgepakt en verdacht van het stencilen ervan); M.J. van Dam, ‘Gouda in de Tweede Wereldoorlog’ (2006), p. 149 (alleen de titel); Streekarchief Midden-Holland, collectie 0196",
    refs: ["boek.winkel", "kaart.knecht", "vandam.inkijk", "samh.0196"],
    verified: true,
  },
  "oosthaven.home": {
    claim: "Aan de Oosthaven 31 was tot 1943 een Joods bejaardentehuis gevestigd.",
    source: "Joods Monument, ‘Over het Israëlitisch Oude Mannen- en Vrouwenhuis’; H.C. van Itterzon, ‘Gouda en de Joden’ (1972); Nationaal Comité 4 en 5 mei, ‘Het Joodse Poortje’; R. Stenvert e.a., ‘Monumenten in Nederland. Zuid-Holland’ (2004), Gouda",
    refs: ["joodsmonument.cetin", "diegoude.itterzon", "4en5mei.poortje", "boek.stenvert"],
    verified: true,
  },
  "oosthaven.deportation": {
    claim: "In april 1943 zijn de bewoners en de mensen die voor hen zorgden weggevoerd. Van hen overleefde alleen de directrice de oorlog.",
    source: "Joods Monument, ‘Over het Israëlitisch Oude Mannen- en Vrouwenhuis’ (9 april 1943); Nationaal Comité 4 en 5 mei, ‘Het Joodse Poortje’",
    refs: ["joodsmonument.cetin", "4en5mei.poortje"],
    verified: true,
  },
  "oosthaven.namen": {
    claim: "Zij woonden of werkten in dit huis. Geen van hen overleefde de oorlog.",
    source: "Joods Monument, ‘Centraal Israëlitisch Oude Mannen- en Vrouwenhuis’ (alle bewoners); Stichting Gouds Metaheerhuis, ‘Stolpersteine route 10: Oosthaven 31’ (namen en leeftijden); Gouda 40-45, lijst van slachtoffers. Elke naam staat in minstens twee van deze lijsten. Waar de spelling verschilt, volgen we het Joods Monument",
    refs: ["joodsmonument.huis", "metaheerhuis.route10", "gouda4045.lijst"],
    verified: true,
  },
  "station.raid": {
    claim: "Op zondagmiddag 26 november 1944 vielen geallieerde vliegtuigen het station en het spoor bij Gouda aan. Bommen troffen ook het Sint Jozefpaviljoen, dat de Duitsers als hospitaal gebruikten. Daar kwamen zeventien Nederlanders om, onder wie twaalf zusters.",
    source: "Nationaal Comité 4 en 5 mei, ‘Plaquette bombardement Sint Josefpaviljoen’; Gouda 40-45, ‘Bombardement Sint Jozef Paviljoen’; Die Goude, ‘Bommen op Gouda’ (lezing Erik Kooistra); Tourism Utrecht, ‘Een andere kijk op het station’ (twaalf zusters); REASeuro, ‘Vooronderzoek conventionele explosieven Gouda’ (2011), p. 53",
    refs: ["4en5mei.jozef", "gouda4045.jozef", "diegoude.bommen", "tourismutrecht", "reaseuro.gouda"],
    verified: true,
  },
  "station.namen": {
    claim: "Hun namen staan op een plaquette in het Sint Jozefpaviljoen, aan de Graaf Florisweg.",
    source: "Nationaal Comité 4 en 5 mei, ‘Plaquette bombardement Sint Josefpaviljoen’; Die Goude, ‘Het Sint Jozefziekenhuis’; Gouda 40-45, ‘Bombardement Sint Jozef Paviljoen’ (met alle zeventien namen)",
    refs: ["4en5mei.jozef", "diegoude.jozef", "gouda4045.jozef"],
    verified: true,
  },
  "station.tijd": {
    claim: "Volgens het dagrapport van de Goudse politie begon de aanval van 26 november ‘omstreeks 16.44 uur’.",
    source: "REASeuro, ‘Vooronderzoek conventionele explosieven Gouda’ (2011), p. 53 en bijlage 10 (met het dagrapport van de politie); Gouda 40-45, ‘Bombardement Sint Jozef Paviljoen’ (naar hetzelfde dagrapport, in het Streekarchief Midden-Holland)",
    refs: ["reaseuro.gouda", "gouda4045.jozef"],
    verified: true,
  },
  "lbd.role": {
    claim: "De Luchtbeschermingsdienst werkte met vrijwilligers. Zij hielpen mee om de schade van een bombardement te beperken. In Gouda kwamen er schuilplaatsen, ook op de Markt.",
    source: "Die Goude, ‘Bommen op Gouda’ (lezing Erik Kooistra); Verzetsmuseum, ‘Verduistering en luchtbescherming’; Andere Tijden, ‘Geschenk uit de hemel’ (een vrijwilliger van de luchtbescherming); Die Goude, ‘Gouda 1901–1965, Kroniek van Gouda’ (foto van het bord bij de schuilkelder op de Markt). Het archief van de dienst ligt in het Streekarchief Midden-Holland (Ac 307)",
    refs: ["diegoude.bommen", "vzm.lucht", "anderetijden", "diegoude.kroniek", "samh.ac307"],
    verified: true,
  },
  "liberation.gouda": {
    claim: "In mei 1945 werd Gouda bevrijd.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’; Die Goude, ‘Gouda 1901–1965, Kroniek van Gouda’; toespraak van burgemeester Verhoeve, 4 mei 2023 (Gouds Dagblad)",
    refs: ["canon.gouda", "diegoude.kroniek", "gd.verhoeve"],
    verified: true,
  },
  "curfew.hours": {
    claim: "In bezet Nederland mocht je ’s\u00a0nachts niet op straat: de spertijd. In het begin moest iedereen om twaalf uur ’s\u00a0nachts binnen zijn, ook in Gouda. Voor Joden was dat vanaf 30 juni 1942 al om acht uur ’s\u00a0avonds, tot zes uur ’s\u00a0ochtends.",
    source: "J. Presser, ‘Ondergang’ (1965), p. 236; Anne Frank Stichting, ‘Verboden voor Joden’ (30 juni 1942); Die Goude, ‘Gouda 1901–1965, Kroniek van Gouda’ (15 mei 1940); ‘Dagboekfragmenten 1940–1945’ (1954), p. 91",
    refs: ["boek.presser", "annefrank.verboden", "diegoude.kroniek", "boek.dagboek"],
    verified: true,
  },
  "curfew.1944": {
    claim: "Vanaf begin september 1944 mocht niemand meer op straat zijn van acht uur ’s\u00a0avonds tot vier uur ’s\u00a0nachts.",
    source: "NOS, Het bevrijdingsjaar (4 september 1944, met de bekendmaking van Rauter); Nationaal Comité 4 en 5 mei, Tweedewereldoorlog.nl, ‘Avondklok en verduistering’ (het affiche uit de beeldbank van het NIOD: vanaf 5 september, van 20 tot 4 uur); Verzetsmuseum, ‘Verduistering en luchtbescherming’ (na acht uur, zonder datum)",
    refs: ["nos.noodtoestand", "portaal.avondklok", "vzm.lucht"],
    verified: true,
  },
  "locks.route": {
    claim: "In de oorlog leggen de Duitsers ten westen van Gouda een verdedigingslinie aan. Het plan is oud en Nederlands: zet de polders onder water, en een leger loopt vast.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’; Die Goude, ‘Van Hollandse waterlinie naar Duitse verdedigingslinie’ (lezing T. de Kruijf, 2007); RAAP, ‘Een tankval van de Vordere Wasserstellung’ (2011)",
    refs: ["canon.gouda", "diegoude.waterlinie", "raap.tankval"],
    verified: true,
  },
  "locks.naam": {
    claim: "De Duitsers noemden hun linie bij Gouda de Vordere Wasserstellung: de voorste waterstelling.",
    source: "RAAP, ‘Een tankval van de Vordere Wasserstellung’ (2011), p. 8; Canon van Gouda, ‘Tweede Wereldoorlog’",
    refs: ["raap.tankval", "canon.gouda"],
    verified: true,
  },
  "sluis.rivier": {
    claim: "De Havensluis staat er sinds 1615, op de plek waar de Haven uitkwam op de Hollandse IJssel. Op die rivier was het eb en vloed. Ging de sluis open, dan voer je zo de rivier op.",
    source: "W. Denslagen, ‘Gouda’ (2001), hoofdstuk ‘De waterstaat’; R. Stenvert e.a., ‘Monumenten in Nederland. Zuid-Holland’ (2004), Gouda; Open Monumentendag, ‘Tolhuis’",
    refs: ["denslagen.water", "boek.stenvert", "omd.tolhuis"],
    verified: true,
  },
  "sluis.dam": {
    claim: "In de jaren vijftig, na de watersnood van 1953, is de Haven van de IJssel afgesloten. Tussen de stad en de rivier kwam een brede weg. Sindsdien vaart er geen schip meer door de sluis.",
    source: "W. Denslagen, ‘Gouda’ (2001), hoofdstuk ‘De waterstaat’ (1954: een duiker in plaats van de sluis); H. Breedveld, Die Goude, ‘Stad aan de rivier: een veranderend stadsbeeld’ (de Nieuwe Veerstal, 1956); Open Monumentendag, ‘Tolhuis’ (na de watersnoodramp van 1953)",
    refs: ["denslagen.water", "diegoude.veerstal", "omd.tolhuis"],
    verified: true,
  },
  "sintjan.klokken": {
    claim: "De bezetter wil brons voor zijn oorlogsindustrie. Overal in Nederland laat hij klokken uit de torens halen. Ook in Gouda: zelfs Gabriël, de oude klok van het stadhuis, moet eruit.",
    source: "Jaarboek Monumentenzorg 1995 en Rijksdienst voor het Cultureel Erfgoed, ‘De klokkenvordering in Nederland’ (vorderingen vanaf oktober 1942, voor de oorlogsindustrie); NH Nieuws, ‘Achter de foto’ (Hoorn, maart 1943); Canon van Gouda, ‘Tweede Wereldoorlog’ (klokken uit de Sint-Jan en het stadhuis); Die Goude, ‘Het stadhuis: de geschiedenis van het gebouw en zijn voorgangers’ (Gabriël kwam na de bevrijding terug); W. Denslagen, ‘Gouda’ (2001), hoofdstuk ‘Bijzondere gebouwen’ (het opschrift van Gabriël)",
    refs: ["boek.monumentenzorg", "rce.klokken", "nh.klokken", "canon.gouda", "diegoude.stadhuis", "denslagen.gebouwen"],
    verified: true,
  },
  "sintjan.toren": {
    claim: "Ook uit de toren van de Sint-Jan gaan klokken weg: twee van de vier luidklokken. De twee grootste blijven hangen, omdat ze aan het carillon vastzitten. Na de oorlog worden de andere twee teruggehaald uit Hamburg.",
    source: "Wikipedia, ‘Sint-Janskerk (Gouda)’, onder ‘Klokken’; Canon van Gouda, ‘Tweede Wereldoorlog’ (het weghalen van de klokken uit de toren)",
    refs: ["w.sintjan", "canon.gouda"],
    todo: "welke klokken bleven hangen: een boek uit 2001 telt vijf oude luidklokken, andere bronnen vier; Van Dam schrijft over de kerk in de oorlog op p. 77–82 van zijn boek; en sloeg het uurwerk in oktober 1944 ook ’s\u00a0avonds nog?",
    verified: false,
  },
  // ---------- zijsporen (side stories 11-17) ----------
  "weeshuis.arrival": {
    claim: "Begin april 1939. Veertig Joodse kinderen komen aan bij het weeshuis aan de Spieringstraat, de meesten jongens. Ze zijn gevlucht uit nazi-Duitsland.",
    source: "Die Goude, ‘Het Verenigd Wees- en Aalmoezeniershuis te Gouda’ (4 april); Joods Erfgoed Rotterdam, ‘Gouda’ (3 april); NIW, ‘Wandelen in de mediene: Gouda’s glorie’",
    refs: ["diegoude.weeshuis", "joodserfgoed", "niw"],
    verified: true,
  },
  "weeshuis.care": {
    claim: "Er komt een koosjere keuken: daar wordt gekookt volgens de Joodse regels.",
    source: "Die Goude, ‘Het Verenigd Wees- en Aalmoezeniershuis te Gouda’; Joods Erfgoed Rotterdam, ‘Gouda’",
    refs: ["diegoude.weeshuis", "joodserfgoed"],
    verified: true,
  },
  "weeshuis.les": {
    claim: "De kinderen krijgen les, ook in het Nederlands.",
    source: "Joods Erfgoed Rotterdam, ‘Gouda’",
    refs: ["joodserfgoed"],
    todo: "een tweede bron; het archief van het vluchtelingencomité ligt in het Streekarchief Midden-Holland",
    verified: false,
  },
  "weeshuis.help": {
    claim: "En Gouda helpt. Vrijwilligers verbouwen mee, de Goudsche Stoombleekerij doet gratis de was, en het personeel van de Garenspinnerij staat drie maanden lang 1 procent van het loon af.",
    source: "NIW, ‘Wandelen in de mediene: Gouda’s glorie’ (citaat Pita Dekker)",
    refs: ["niw"],
    todo: "waar dit verhaal oorspronkelijk vandaan komt; het archief van het vluchtelingencomité ligt in het Streekarchief Midden-Holland",
    verified: false,
  },
  "weeshuis.end": {
    claim: "Er woonden uiteindelijk ruim honderd vluchtelingenkinderen. Eind 1939 werd de opvang opgeheven en gingen de kinderen naar tehuizen elders.",
    source: "NIW, ‘Wandelen in de mediene: Gouda’s glorie’ (110 kinderen); Joods Erfgoed Rotterdam, ‘Gouda’ (120 kinderen); Die Goude, ‘Het Verenigd Wees- en Aalmoezeniershuis te Gouda’ (december 1939)",
    refs: ["niw", "joodserfgoed", "diegoude.weeshuis"],
    verified: true,
  },
  "weeshuis.overleefden": {
    claim: "De meeste kinderen uit het weeshuis gingen naar Amsterdam. Twee op de drie overleefden de oorlog.",
    source: "Joods Erfgoed Rotterdam, ‘Gouda’ (Amsterdam); NIW, ‘Wandelen in de mediene: Gouda’s glorie’ (tweederde)",
    refs: ["joodserfgoed", "niw"],
    todo: "elk van deze twee zinnen staat tot nu toe in één bron",
    verified: false,
  },
  "stadhuis.refuse": {
    claim: "1940. Gouda is bezet. Burgemeester K.F.O. James weigert met de Duitsers mee te werken.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’ (hij ‘weigert alle medewerking’); Die Goude, ‘Gouda 1901–1965, Kroniek van Gouda’ (1940); A. Dubois, ‘De muren spreken’ (1946), p. 15 (gesprek met James)",
    refs: ["canon.gouda", "diegoude.kroniek", "boek.dubois"],
    verified: true,
  },
  "stadhuis.ypenburg": {
    claim: "De bezetter wil arbeiders uit Gouda voor werk aan een vliegveld. James weigert ze te leveren.",
    source: "Die Goude, ‘Gouda 1901–1965, Kroniek van Gouda’ (1940); A. Dubois, ‘De muren spreken’ (1946), p. 15 (gesprek met James)",
    refs: ["diegoude.kroniek", "boek.dubois"],
    verified: true,
  },
  "stadhuis.landoorlog": {
    claim: "Het ging om vliegveld Ypenburg. James beriep zich op het Landoorlogreglement.",
    source: "Die Goude, ‘Gouda 1901–1965, Kroniek van Gouda’ (1940); L. de Jong, Het Koninkrijk der Nederlanden in de Tweede Wereldoorlog, deel 4",
    refs: ["diegoude.kroniek", "boek.dejong4"],
    todo: "de naam van het vliegveld en het beroep op het Landoorlogreglement lazen we tot nu toe in één bron; De Jong nog nalezen",
    verified: false,
  },
  "stadhuis.paratrooper": {
    claim: "In de meidagen zocht James een gevangen Duitse parachutist op in een cel van het politiebureau en zei hem: ‘Deutsche Pflicht, Deutsche Ehre, Deutsche Treue, ich kenne das, ich pfeife darauf.’",
    source: "L. de Jong, Het Koninkrijk der Nederlanden in de Tweede Wereldoorlog, deel 4 (citaat van James zelf); Digitaal Namenregister Oranjehotel (het beledigen van een gevangen parachutist)",
    refs: ["boek.dejong4", "oranjehotel"],
    todo: "dat hij een Duitse parachutist beledigde, staat in twee bronnen; zijn woorden staan tot nu toe in één",
    verified: false,
  },
  "stadhuis.arrest": {
    claim: "Op 7 juni 1940 werd burgemeester James gearresteerd, omdat hij een Duitse militair had beledigd. Hij kreeg een jaar gevangenisstraf en zat die uit in Scheveningen, in het ‘Oranjehotel’. Na zijn vrijlating in juni 1941 dook hij onder.",
    source: "Digitaal Namenregister Oranjehotel (K.F.O. James); A. Dubois, ‘De muren spreken’ (1946), p. 15–25 (gesprek met James); J.E.J. Geselschap, ‘Negenentwintig burgemeesters en hun portretten’ (1963); Canon van Gouda, ‘Tweede Wereldoorlog’; Die Goude, ‘Bekende Gouwenaars’ (over zijn onderduiktijd)",
    refs: ["oranjehotel", "boek.dubois", "diegoude.burgemeesters", "canon.gouda", "diegoude.bekend"],
    verified: true,
  },
  "stadhuis.nsb": {
    claim: "Eerst neemt wethouder De Witt Wijnen het over. Later wordt een NSB’er burgemeester van Gouda: iemand van de partij die met de bezetter samenwerkt.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’; Die Goude, ‘Gouda 1901–1965, Kroniek van Gouda’ (1940, over De Witt Wijnen); toespraak van burgemeester Verhoeve, 4 mei 2023 (Gouds Dagblad) (over de NSB-burgemeester)",
    refs: ["canon.gouda", "diegoude.kroniek", "gd.verhoeve"],
    verified: true,
  },
  "stadhuis.liera": {
    claim: "De Canon van Gouda noemt E.A.A. Liera. Op 5 mei 1945 zat er een ander: Acket.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’ (Liera); toespraak van burgemeester Verhoeve, 4 mei 2023 (Gouds Dagblad) (Acket)",
    refs: ["canon.gouda", "gd.verhoeve"],
    todo: "van wanneer tot wanneer zij burgemeester waren; Van Dam schrijft daarover op p. 67–72 van ‘Gouda in de Tweede Wereldoorlog’",
    verified: false,
  },
  "stadhuis.return": {
    claim: "James kwam op 5 mei 1945 terug op het stadhuis en werd weer burgemeester.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’; J.E.J. Geselschap, ‘Negenentwintig burgemeesters en hun portretten’ (1963); Digitaal Namenregister Oranjehotel (K.F.O. James); A. Dubois, ‘De muren spreken’ (1946), p. 26; toespraak van burgemeester Verhoeve, 4 mei 2023 (Gouds Dagblad)",
    refs: ["canon.gouda", "diegoude.burgemeesters", "oranjehotel", "boek.dubois", "gd.verhoeve"],
    verified: true,
  },
  "stadhuis.aanwijzingen": {
    claim: "Volgens de Aanwijzingen van 1937 bleven ambtenaren in oorlogstijd op hun post, zolang dat in het belang van de bevolking was.",
    source: "Verzetsmuseum, kennisbank ‘Duits bestuur’; Die Goude, lezing van Ronald van der Wal over de Goudse politie (2024); J.Th.M. Houwink ten Cate in BMGN 105 (1990)",
    refs: ["vzm.bestuur", "diegoude.politie", "bmgn.winkelman"],
    verified: true,
  },
  "stadhuis.vorderen": {
    claim: "Volgens het Landoorlogreglement, een afspraak tussen landen uit 1907, mocht de bezetter goederen en diensten vorderen en soldaten inkwartieren. Maar niets eisen wat rechtstreeks met de oorlogvoering te maken had.",
    source: "J.Th.M. Houwink ten Cate in BMGN 105 (1990), over artikel 52 van het Landoorlogreglement; R. Bakker, ‘Landoorlogreglement en Aanwijzingen’ (Verbum)",
    refs: ["bmgn.winkelman", "boek.bakker"],
    todo: "de regel over vorderen staat in artikel 52; over het inkwartieren van soldaten zoeken we nog een tweede bron",
    verified: false,
  },
  "synagoge.building": {
    claim: "De synagoge aan de Turfmarkt werd in 1827 ingewijd. Al sinds 1798 kwam de Joodse gemeente van Gouda op deze plek bijeen.",
    source: "H.C. van Itterzon, ‘Gouda en de Joden’ (1972); NIW, ‘Wandelen in de mediene: Gouda’s glorie’; Joods Erfgoed Rotterdam, ‘Gouda’; R. Stenvert e.a., ‘Monumenten in Nederland. Zuid-Holland’ (2004), Gouda",
    refs: ["diegoude.itterzon", "niw", "joodserfgoed", "boek.stenvert"],
    verified: true,
  },
  "synagoge.war": {
    claim: "Tussen 1940 en 1945 werden ongeveer 390 Joodse Gouwenaars vermoord. In 1943 werd de synagoge geplunderd.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’; Gouda 40-45 (389 of 390 slachtoffers); Stichting Gouds Metaheerhuis, ‘Bezetting WOII’ (over de synagoge)",
    refs: ["canon.gouda", "gouda4045.monumenten", "metaheerhuis.bezetting"],
    verified: true,
  },
  "synagoge.thora": {
    claim: "De thorarollen waren verstopt en bleven gespaard.",
    source: "Stichting Gouds Metaheerhuis, ‘Bezetting WOII’; Joods Cultureel Kwartier, ‘Gouda’",
    refs: ["metaheerhuis.bezetting", "jck"],
    todo: "een bron die los staat van deze twee: hun zinnen zijn woord voor woord gelijk; en wie de rollen verstopte, en waar",
    verified: false,
  },
  "synagoge.after": {
    claim: "In 1950 verkocht de kleine Joodse gemeente het gebouw. Sindsdien is het een kerk van de Vrije Evangelische Gemeente.",
    source: "Die Goude, ‘Gouda 1901–1965, Kroniek van Gouda’ (21 juni 1950); NIW, ‘Wandelen in de mediene: Gouda’s glorie’; R. Stenvert e.a., ‘Monumenten in Nederland. Zuid-Holland’ (2004), Gouda",
    refs: ["diegoude.kroniek", "niw", "boek.stenvert"],
    verified: true,
  },
  "synagoge.plaque": {
    claim: "Sinds 1997 hangt op de deur een plaquette: het wapen van Gouda, waaruit één van de zes sterren is gevallen.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’; NIW, ‘Wandelen in de mediene: Gouda’s glorie’; Vrije Evangelische Gemeente Gouda, ‘Turfmarkt’",
    refs: ["canon.gouda", "niw", "veggouda"],
    verified: true,
  },
  "synagoge.prins": {
    claim: "Kunstenaar Ralph Prins maakte de plaquette op de deur van de oude synagoge.",
    source: "NIW, ‘Wandelen in de mediene: Gouda’s glorie’; Vrije Evangelische Gemeente Gouda, ‘Turfmarkt’",
    refs: ["niw", "veggouda"],
    todo: "een tweede bron: de site van de kerk zelf nog nalezen",
    verified: false,
  },
  "brood.ships": {
    claim: "Het ‘Zweedse wittebrood’ valt niet uit de lucht. In januari 1945 brengt het Zweedse Rode Kruis meel met schepen naar Nederland. In februari bakken Nederlandse bakkers er wit brood van.",
    source: "Andere Tijden, ‘Geschenk uit de hemel: de mythe van het Zweeds wittebrood’ (drie schepen naar Delfzijl, eind januari; gebakken vanaf 27 februari); Verzetsmuseum, kennisbank ‘De Hongerwinter’; Canon van Gouda, ‘Tweede Wereldoorlog’ (het Zweedse Rode Kruis)",
    refs: ["anderetijden", "vzm.hongerwinter", "canon.gouda"],
    verified: true,
  },
  "brood.portie": {
    claim: "Van het Zweedse wittebrood krijgt iedereen boven de vier jaar een half brood, met een klein pakje margarine.",
    source: "Andere Tijden, ‘Geschenk uit de hemel: de mythe van het Zweeds wittebrood’; NOS, Het bevrijdingsjaar (februari 1945)",
    refs: ["anderetijden", "nos.brood"],
    todo: "een bron die niet op Andere Tijden leunt: het bericht van de NOS noemt dat programma als bron",
    verified: false,
  },
  "brood.gouda": {
    claim: "In Gouda gaat het brood onder meer over de toonbank bij Albert Heijn aan de Markt.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’; Die Goude, ‘Gouda 1901–1965, Kroniek van Gouda’ (foto van het winkelpersoneel, april 1945)",
    refs: ["canon.gouda", "diegoude.kroniek", "geschiedenislokaal"],
    verified: true,
  },
  "brood.gouka": {
    claim: "Jan Gouka, toen een jongen, vond het brood ‘hemels gewoon’, vooral geroosterd.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’",
    refs: ["canon.gouda"],
    todo: "het hele verhaal van Jan Gouka, of een tweede bron",
    verified: false,
  },
  "markt.hunger": {
    claim: "Razzia’s en een ernstig tekort aan voedsel en brandstof maakten de laatste oorlogswinter zwaar. Eind april 1945 begonnen geallieerde vliegtuigen voedsel af te werpen, ook bij Gouda.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’; Andere Tijden, ‘Geschenk uit de hemel: de mythe van het Zweeds wittebrood’ (met Gouda op de lijst van plekken); Verzetsmuseum, kennisbank ‘De Hongerwinter’; Verzetsmuseum, kennisbank ‘1945: voedsel uit de lucht’",
    refs: ["canon.gouda", "anderetijden", "vzm.hongerwinter", "vzm.voedsel"],
    verified: true,
  },
  // Sporen: things to look at on location (side layer of the map, `data/sporen.ts`)
  "spoor.glas.maker": {
    claim: "In de Sint-Janskerk hangt het Bevrijdingsglas, glas 28a, van Charles Eyck. Het kwam er in 1947, toen alle oude glazen na de oorlog weer op hun plaats zaten.",
    source: "G.J. Vaandrager, ‘De gebrandschilderde glazen in de Sint Janskerk’, in: W. Denslagen, ‘Gouda’ (2001); Die Goude, ‘Gouda 1901–1965, Kroniek van Gouda’ (1947); Nationaal Comité 4 en 5 mei, ‘Gouda, Bevrijdingsglas’",
    refs: ["boek.vaandrager", "diegoude.kroniek", "4en5mei.glas"],
    verified: true,
  },
  "spoor.glas.beeld": {
    claim: "Bovenin het glas hangen donkere wolken met de vier ruiters uit de Bijbel, die dood en verderf zaaien. In het midden trekt een kleurige stoet voorbij, de vreugde van de bevrijding. Op de zijpanelen zie je de beproevingen van de oorlog: verdronken land, een brandende toren, een razzia en uitgehongerde mensen in de kampen.",
    source: "G.J. Vaandrager, ‘De gebrandschilderde glazen in de Sint Janskerk’, in: W. Denslagen, ‘Gouda’ (2001) (Openbaringen 6); Nationaal Comité 4 en 5 mei, ‘Gouda, Bevrijdingsglas’",
    refs: ["boek.vaandrager", "4en5mei.glas"],
    verified: true,
  },
  "spoor.station.inslagen": {
    claim: "In een aantal stalen balken van de overkapping boven de perrons zijn de inslagen van november 1944 nog te zien.",
    source: "Tourism Utrecht, ‘Een andere kijk op het station’; TracesOfWar, ‘Granaatinslagen NS-station Gouda’; Wikipedia, ‘Gouda railway station’",
    refs: ["tourismutrecht", "tracesofwar", "w.station"],
    todo: "ter plekke kijken bij welke perrons, en of ze na de verbouwing van 2022 nog te zien zijn",
    verified: false,
  },
  "spoor.station.doel": {
    claim: "De geallieerden bombardeerden het station op 6 en 26 november 1944. Gouda was een belangrijk knooppunt van spoorlijnen, en er kwamen Duitse legertreinen langs.",
    source: "Tourism Utrecht, ‘Een andere kijk op het station’; Die Goude, ‘Bommen op Gouda’ (lezing Erik Kooistra, over de trein met V2’s); Stichting Gouds Metaheerhuis, ‘Bezetting WOII’",
    refs: ["tourismutrecht", "diegoude.bommen", "metaheerhuis.bezetting"],
    verified: true,
  },
  "spoor.station.blindgangers": {
    claim: "Bij werkzaamheden rond het station moet Gouda nog steeds rekening houden met niet-ontplofte bommen in de grond. In 2010 werd er nog een gevonden, aan de Burgemeester Jamessingel.",
    source: "REASeuro, ‘Vooronderzoek conventionele explosieven Gouda’ (2011), p. 46 en 66; Expload, ‘Stationsgebied Gouda, kavel 5’ (2018), p. 13; Tourism Utrecht, ‘Een andere kijk op het station’; Omgevingsdienst Midden-Holland, ‘Ontplofbare oorlogsresten’",
    refs: ["reaseuro.gouda", "expload.kavel5", "tourismutrecht", "explosieven"],
    verified: true,
  },
  "spoor.kerk.razzia": {
    claim: "Op 10 en 11 november 1944 hielden de Duitsers in Rotterdam en Schiedam een razzia op mannen van 17 tot en met 40 jaar.",
    source: "NOS, ‘Rotterdam herdenkt grootste razzia van Nederland, 80 jaar geleden’; ‘Dagboekfragmenten 1940–1945’ (RIOD, 1954), p. 443–447 (ooggetuigen); Stadsarchief Rotterdam, ‘De razzia’",
    refs: ["nos.razzia", "boek.dagboek", "rotterdam.razzia"],
    verified: true,
  },
  "spoor.kerk.nacht": {
    claim: "Ongeveer 2.400 van hen moesten te voet naar Gouda en brachten de nacht door in de Sint-Jan. Het was er stikdonker, op een paar kaarsvlammetjes na. Ze lagen op stro op de stenen vloer, in hun natte jassen.",
    source: "B.A. Sijes, ‘De razzia van Rotterdam’ (RIOD, 1951), getuigenissen over de Grote Kerk in Gouda; M.J. van Dam, ‘Gouda in de Tweede Wereldoorlog’ (2006), p. 222; Wikipedia, ‘Sint-Janskerk (Gouda)’; ‘Dagboekfragmenten 1940–1945’ (1954), p. 443–447 (de voettocht naar Gouda)",
    refs: ["boek.sijes", "vandam.inkijk", "w.sintjan", "boek.dagboek"],
    todo: "de tocht naar Gouda staat in dagboeken uit 1944, en Van Dam heeft een stuk over deze mannen in de Sint-Jan (p. 222); de nacht zelf en het aantal nog nalezen bij hem en bij Sijes",
    verified: false,
  },
  "spoor.kerk.ochtend": {
    claim: "In de duisternis wisten sommigen zich te verstoppen of te vluchten. ’s\u00a0Ochtends kregen de mannen brood en kaas en liepen ze verder naar Utrecht.",
    source: "Wikipedia, ‘Sint-Janskerk (Gouda)’ (naar Van Dam); B.A. Sijes (1951)",
    refs: ["w.sintjan", "boek.sijes"],
    todo: "in een tweede bron nalezen, met het uur van vertrek: om vijf uur (Wikipedia) of om zeven uur (een getuige bij Sijes)",
    verified: false,
  },
  "spoor.zalm.1940": {
    claim: "Op 15 mei 1940 trokken Duitse troepen Gouda binnen.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’; Die Goude, ‘Gouda 1901–1965, Kroniek van Gouda’ (1940)",
    refs: ["canon.gouda", "diegoude.kroniek"],
    verified: true,
  },
  "spoor.zalm.staf": {
    claim: "De commandant en zijn staf namen eerst hun intrek in hotel De Zalm. Op 19 mei verhuisden ze naar een groot huis aan de Kattensingel.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’",
    refs: ["canon.gouda"],
    todo: "een tweede bron: Van Dam schrijft over deze dagen op p. 48–54 van ‘Gouda in de Tweede Wereldoorlog’",
    verified: false,
  },
  "liberation.overgave": {
    claim: "Op 5 mei 1945 gaven de Duitsers in Gouda de macht over.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’; toespraak van burgemeester Verhoeve, 4 mei 2023 (Gouds Dagblad)",
    refs: ["canon.gouda", "gd.verhoeve"],
    verified: true,
  },
  "spoor.zalm.1945": {
    claim: "Dat gebeurde in hotel De Zalm, aan de Markt. ‘We verwachten u om 11.30’, had burgemeester James die ochtend aan de Duitse bevelhebber geschreven.",
    source: "toespraak van burgemeester Verhoeve, 4 mei 2023 (Gouds Dagblad), met een regel uit de brief van James; A. Scheygrond, ‘Hotel de Zalm’, Tidinge van Die Goude 1985 nr. 2 (via Wikipedia, ‘De Zalm (Gouda)’)",
    refs: ["gd.verhoeve", "w.zalm"],
    todo: "het artikel van Scheygrond zelf nalezen: volgens Wikipedia schrijft hij dat niet James, maar de commandant van de Binnenlandse Strijdkrachten de Duitser liet komen",
    verified: false,
  },
  "spoor.zalm.gevelsteen": {
    claim: "Een gevelsteen uit 1670, ‘Niet te hooch, niet te laech, van passe’, herinnert eraan dat de nieuwe herberg niet hoger mocht worden dan de Waag ernaast. Hij zit nu in de zijgevel.",
    source: "Die Goude, ‘Gouda 1601–1700, Kroniek van Gouda’ (1670); W. Denslagen, ‘Gouda’ (2001), ‘Ruimtelijke veranderingen’; R. Stenvert e.a., ‘Monumenten in Nederland. Zuid-Holland’ (2004), Gouda",
    refs: ["diegoude.1600", "denslagen.ruimte", "boek.stenvert"],
    verified: true,
  },
  "liberation.may": {
    claim: "Tegen zeven uur ’s\u00a0avonds reden vrachtauto’s van de RAF Gouda binnen, onderweg naar Den Haag: de eerste bevrijders in de stad.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’ (7 mei); E. Kooistra, ‘De aankomst van de bevrijders in Gouda’, Tidinge 2016 nr. 2",
    refs: ["canon.gouda", "tidinge.2016"],
    todo: "of dat op 7 of op 8 mei was: de Canon van Gouda noemt 7 mei, burgemeester Verhoeve en Wikipedia 8 mei; nog nalezen bij Erik Kooistra, en bij Van Dam (p. 273–280)",
    verified: false,
  },
  "liberation.canadezen": {
    claim: "Op 8 mei 1945 kwamen de Canadezen in Gouda aan.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’; toespraak van burgemeester Verhoeve, 4 mei 2023 (Gouds Dagblad)",
    refs: ["canon.gouda", "gd.verhoeve"],
    verified: true,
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
    claim: "Mei 1940. In de Sint-Jan slapen ongeveer 1.200 wielrijders: soldaten op de fiets, gekomen uit Rotterdam. Dagenlang liggen ze op stro. Er is één wc voor allemaal; water wordt in gamellen aangesleept.",
    source: "Die Goude, ‘Gouda 1901–1965, Kroniek van Gouda’ (1.200 Duitse wielrijders, van de nacht van 15 op 16 mei tot en met 18 mei); Wikipedia, ‘Sint-Janskerk (Gouda)’ (1.200 Nederlandse militairen, het stro en de wc)",
    refs: ["diegoude.kroniek", "w.sintjan"],
    todo: "of het Duitse of Nederlandse soldaten waren: de bronnen spreken elkaar tegen; het stro, de wc en het water staan alleen bij Wikipedia; Van Dam schrijft over de kerk in de oorlog op p. 77–82 van zijn boek",
    verified: false,
  },
  "press.grafkelder": {
    claim: "De redactie van De Vrije Gedachte vindt onderdak op een onverwachte plek: een lege grafkelder op de rooms-katholieke begraafplaats.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’ (de begraafplaats aan de Graaf Florisweg); L.E. Winkel, ‘De Ondergrondse Pers 1940–1945’, nr. 1003 (vanaf voorjaar 1944)",
    refs: ["canon.gouda", "boek.winkel"],
    verified: true,
  },
  "press.verzijl": {
    claim: "En midden in de stad, aan de Korte Tiendeweg, werkt drukkerij Verzijl in het laatste oorlogsjaar in het geheim mee aan illegale bladen.",
    source: "Die Goude, ‘Gouda 1801–1900, Kroniek van Gouda’ (1876: hier werd De Vrije Pers gestencild en soms gedrukt); L.E. Winkel, ‘De Ondergrondse Pers 1940–1945’, nr. 972 en 1028",
    refs: ["diegoude.1800", "boek.winkel"],
    verified: true,
  },
  "bommen.1941": {
    claim: "In 1941 wordt Gouda door ongeveer twintig luchtaanvallen getroffen. De eerste bommen vallen in februari, op de Fluwelensingel.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’ (minstens twintig; de eerste in februari); Die Goude, ‘Bommen op Gouda’ (lezing Erik Kooistra, 2018) (ongeveer twintig); REASeuro, ‘Vooronderzoek conventionele explosieven Gouda’ (2011), p. 19 (25 februari 1941: Fluwelensingel); M.J. van Dam, ‘Gouda in de Tweede Wereldoorlog’ (2006), p. 97",
    refs: ["canon.gouda", "diegoude.bommen", "reaseuro.gouda", "vandam.inkijk"],
    verified: true,
  },
  "bommen.baken": {
    claim: "De oorzaak staat aan de zuidkant van de stad: een draailicht, een baken voor Duitse vliegtuigen.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’ (een Duits lichtbaken aan de zuidkant van Gouda); Die Goude, ‘Bommen op Gouda’ (lezing Erik Kooistra, 2018) (een draailicht, aan de overkant van de IJssel); REASeuro, ‘Vooronderzoek conventionele explosieven Gouda’ (2011), p. 27 (het politierapport van 9 juli 1941: ‘het geleidelicht aan den Gouderakschen Dijk’)",
    refs: ["canon.gouda", "diegoude.bommen", "reaseuro.gouda"],
    verified: true,
  },
  "bommen.nepveld": {
    claim: "Lang werd gedacht dat aan de overkant van de IJssel een nepvliegveld lag, om vliegers in de war te brengen.",
    source: "REASeuro, ‘Vooronderzoek conventionele explosieven Gouda’ (2011), p. 19 (dat er in 2011 nog van uitgaat); Die Goude, ‘Bommen op Gouda’ (lezing Erik Kooistra, 2018) (een schijnvliegveld, ‘zoals lang is gedacht’)",
    refs: ["reaseuro.gouda", "diegoude.bommen"],
    verified: true,
  },
  "bommen.kooistra": {
    claim: "Onderzoeker Erik Kooistra ontdekte dat het geen nepvliegveld was, maar een draailicht.",
    source: "Die Goude, ‘Bommen op Gouda’ (lezing Erik Kooistra, 2018); E. Kooistra, ‘Bommen op Gouda’ (2021)",
    refs: ["diegoude.bommen", "boek.kooistra"],
    todo: "dat er geen nepvliegveld was, staat tot nu toe alleen bij de onderzoeker zelf; de politie schrijft in 1941 wel over ‘het geleidelicht’",
    verified: false,
  },
  "kaarsen.bom": {
    claim: "In de nacht van 18 op 19 september 1944 vallen er bommen in de Nobelstraat.",
    source: "REASeuro, ‘Vooronderzoek conventionele explosieven Gouda’ (2011), p. 36 en 106 (het dagrapport van de politie: rond half twee ’s\u00a0nachts); M.J. van Dam, ‘Gouda in de Tweede Wereldoorlog’ (2006), p. 110 (18 september 1944: Nobelstraat); Die Goude, ‘Bommen op Gouda’ (lezing Erik Kooistra, 2018)",
    refs: ["reaseuro.gouda", "vandam.inkijk", "diegoude.bommen"],
    verified: true,
  },
  "kaarsen.huizen": {
    claim: "Het zijn er twee. Achter de huizen slaan ze diepe kraters, en twee huizen storten bijna helemaal in.",
    source: "REASeuro, ‘Vooronderzoek conventionele explosieven Gouda’ (2011), p. 36 en 106 (naar het dagrapport van de politie, en naar Van Dam)",
    refs: ["reaseuro.gouda"],
    todo: "een tweede bron: Van Dam schrijft over deze nacht op p. 110–113 van ‘Gouda in de Tweede Wereldoorlog’",
    verified: false,
  },
  "kaarsen.doel": {
    claim: "Volgens onderzoeker Erik Kooistra was de kaarsenfabriek het doel, waar de Duitsers goederen hadden opgeslagen.",
    source: "Die Goude, ‘Bommen op Gouda’ (lezing Erik Kooistra, 2018)",
    refs: ["diegoude.bommen"],
    todo: "een ander onderzoek (REASeuro, 2011) kent in die buurt geen militair doel; Van Dam schrijft over deze nacht op p. 110–113 van ‘Gouda in de Tweede Wereldoorlog’",
    verified: false,
  },
  "kaarsen.beslag": {
    claim: "Eind 1944 nemen de Duitsers de kaarsenfabriek in beslag. Tot november 1945 ligt de productie stil.",
    source: "Gouda Kaarsen, ‘Historie’ (de geschiedenis op de site van de fabriek zelf)",
    refs: ["goudakaarsen"],
    todo: "een bron van buiten de fabriek, bijvoorbeeld in het Streekarchief Midden-Holland",
    verified: false,
  },
  "raid.6nov": {
    claim: "Maandag 6 november 1944. Geallieerde vliegtuigen bombarderen het station, en raken ook de huizen eromheen, zoals aan de Boelekade. Er vallen doden en gewonden.",
    source: "Gouda 40-45, ‘Johanna Antonia van der Laan’ en ‘Wilhelmus (Wimpie) Kleinherenbrink’; Die Goude, ‘Bommen op Gouda’ (lezing Erik Kooistra); Tourism Utrecht, ‘Een andere kijk op het station’; Canon van Gouda, ‘Tweede Wereldoorlog’; REASeuro, ‘Vooronderzoek conventionele explosieven Gouda’ (2011), p. 42–45; M.J. van Dam, ‘Gouda in de Tweede Wereldoorlog’ (2006), p. 224",
    refs: ["gouda4045.laan", "gouda4045.kleinherenbrink", "diegoude.bommen", "tourismutrecht", "canon.gouda", "reaseuro.gouda", "vandam.inkijk"],
    verified: true,
  },
  "kinderen.ikb": {
    claim: "In 1945 worden via het Interkerkelijk Bureau 125 Goudse kinderen naar het oosten van het land gestuurd, waar nog eten is. Dat is ongeveer één op de honderd kinderen in de stad.",
    source: "I.J.J. de Zwarte, ‘The Hunger Winter’ (proefschrift UvA, 2018), tabel 7.1",
    refs: ["boek.dezwarte"],
    todo: "dit staat tot nu toe in één bron, een proefschrift met tabellen uit de archieven van het Interkerkelijk Bureau",
    verified: false,
  },
  // Along the city walk (route.ts): what you pass between the stops, not all about the war.
  "tip.kleiwegspoort": {
    claim: "Bij de brug over de singel stond eeuwenlang de Kleiwegspoort, een van de poorten in de stadsmuur. In 1843 werd hij gesloopt.",
    source: "W. Denslagen, ‘Gouda’ (2001), hoofdstuk ‘De verdedigingswerken’; Die Goude, ‘Gouda 1801–1900, Kroniek van Gouda’ (1843)",
    refs: ["denslagen.poorten", "diegoude.1800"],
    verified: true,
  },
  "tip.turfmarkt": {
    claim: "Hier werd turf verkocht, de brandstof van toen. In 1566 was er zo veel turf dat de Turfmarkt te klein werd; toen meerden er ook schuiten af aan de Raam, een gracht verderop. Tot in de zeventiende eeuw kon je hier ook varkens kopen.",
    source: "W. Denslagen, ‘Gouda’ (2001), hoofdstuk ‘Ruimtelijke veranderingen’; Die Goude, ‘Kroniek van Gouda’ (1566 en 1635)",
    refs: ["denslagen.ruimte", "diegoude.1500", "diegoude.1600"],
    verified: true,
  },
  "tip.stadhuis.veen": {
    claim: "Het stadhuis staat los, midden op de Markt, op grond die ooit drassig veen was. Die plek kreeg de stad al in 1395. Rond 1450 begon de bouw, na de grote stadsbrand van 1438.",
    source: "W. Denslagen, ‘Gouda’ (2001), hoofdstuk ‘Bijzondere gebouwen’ (1395 en 1450); Die Goude, ‘Het stadhuis: de geschiedenis van het gebouw en zijn voorgangers’ (1395, het veen en de brand van 1438); R. Stenvert e.a., ‘Monumenten in Nederland. Zuid-Holland’ (2004), Gouda (gebouwd in 1448–1459)",
    refs: ["denslagen.gebouwen", "diegoude.stadhuis", "boek.stenvert"],
    verified: true,
  },
  "tip.waag": {
    claim: "Pieter Post ontwierp de Waag, die in 1668 werd gebouwd. Hier werd de kaas gewogen. Dat zie je ook op het reliëf aan de voorkant, van beeldhouwer Bartholomeus Eggers.",
    source: "W. Denslagen, ‘Gouda’ (2001), hoofdstuk ‘Bijzondere gebouwen en hofjes’; R. Stenvert e.a., ‘Monumenten in Nederland. Zuid-Holland’ (2004), Gouda; Die Goude, ‘Gouda 1601–1700, Kroniek van Gouda’ (1668)",
    refs: ["denslagen.waag", "boek.stenvert", "diegoude.1600"],
    verified: true,
  },
  "tip.klokkenspel": {
    claim: "Aan de zijgevel van het stadhuis zit een klokkenspel met mechanische poppen. Om het halve uur geeft graaf Floris V daar Gouda opnieuw stadsrechten, zoals in 1272. Tijdens de verbouwing van het stadhuis kan het stilstaan.",
    source: "VVV Gouda, ‘Het oude Stadhuis’; W. Denslagen, ‘Gouda’ (2001), hoofdstuk ‘Bijzondere gebouwen’ (elk half uur); R. Stenvert e.a., ‘Monumenten in Nederland. Zuid-Holland’ (2004), Gouda (de stadsrechten van 1272)",
    refs: ["vvv", "denslagen.gebouwen", "boek.stenvert"],
    verified: true,
  },
  "tip.langste": {
    claim: "De Sint-Jan is de langste kerk van Nederland.",
    source: "Die Goude, ‘De Sint-Janskerk in Gouda’ (naar B. van den Berg, 2008) (123 meter); VVV Gouda, ‘Sint-Janskerk’; Sint-Janskerk Gouda",
    refs: ["diegoude.sintjan", "vvv.sintjan", "sintjan"],
    verified: true,
  },
  "tip.lazarus": {
    claim: "Het Lazaruspoortje uit 1609 was de ingang van het huis voor melaatsen. Het werd in 1939 afgebroken en in de jaren zestig hier weer opgebouwd, als ingang van de tuin van Museum Gouda. Erop zie je het verhaal van de rijke man, die volop te eten heeft, en de arme Lazarus, die op de grond zit te bedelen.",
    source: "W. Denslagen, ‘Gouda’ (2001), hoofdstuk ‘Nieuwe instellingen in de voormalige kloosters’; R. Stenvert e.a., ‘Monumenten in Nederland. Zuid-Holland’ (2004), Gouda; Die Goude, ‘Kroniek van Gouda’ (1609, 1939 en 1964)",
    refs: ["denslagen.weeshuis", "boek.stenvert", "diegoude.kroniek", "diegoude.1600"],
    verified: true,
  },
  "tip.jeruzalem": {
    claim: "Vlak bij het Weeshuis staat de Jeruzalemkapel: twaalf zijden, gebouwd rond 1500 naar het voorbeeld van de Heilig Grafkerk in Jeruzalem, door een Goudse priester die daar op pelgrimstocht was geweest.",
    source: "W. Denslagen, ‘Gouda’ (2001), hoofdstuk ‘Kapellen, gasthuizen en andere instellingen van liefdadigheid’; Die Goude, ‘Gouda 1401–1500, Kroniek van Gouda’ (1496: gesticht door Ghysbert Willemsz. Raet, na zijn bezoek aan Jeruzalem); R. Stenvert e.a., ‘Monumenten in Nederland. Zuid-Holland’ (2004), Gouda; R. Glaudemans e.a., ‘De Jeruzalemkapel in Gouda’ (1998)",
    refs: ["denslagen.kapellen", "diegoude.1400", "boek.stenvert", "boek.glaudemans"],
    verified: true,
  },
  "tip.weeshuispoort": {
    claim: "Boven de poort van het Weeshuis staan twee weeskinderen met het wapen van Gouda, en het jaartal 1643.",
    source: "W. Denslagen, ‘Gouda’ (2001), hoofdstuk ‘Nieuwe instellingen in de voormalige kloosters’; Rijksdienst voor het Cultureel Erfgoed, monumentenregister, nummer 16920",
    refs: ["denslagen.weeshuis", "rce.weeshuis"],
    verified: true,
  },
  "tip.kasteel": {
    claim: "Waar nu de Molenwerf is, lag rond 1200 waarschijnlijk een ronde kasteelheuvel, van de heren Van der Goude.",
    source: "R. Stenvert e.a., ‘Monumenten in Nederland. Zuid-Holland’ (2004), Gouda; W. Denslagen, ‘Gouda’ (2001), hoofdstuk ‘De motte’",
    refs: ["boek.stenvert", "denslagen.motte"],
    verified: true,
  },
  "tip.noodgods": {
    claim: "Bij de Nood-Godsbrug stond vroeger de Noodgodskapel, aan de Westhaven. Daar werd een beeld van Maria met haar gestorven zoon bewaard. In de zestiende eeuw werd de kapel afgebroken.",
    source: "W. Denslagen, ‘Gouda’ (2001), hoofdstuk ‘Kapellen, gasthuizen en andere instellingen van liefdadigheid’; Die Goude, ‘Kroniek van Gouda’ (de afbraak, en de plaquette bij de brug)",
    refs: ["denslagen.kapellen", "diegoude.1500", "diegoude.1966"],
    verified: true,
  },
  "tip.tolhuis": {
    claim: "Al in 1389 stond hier een tolhuis. Schepen tussen het zuiden en het noorden van Holland moesten door Gouda en betaalden hier tol, tot 1795. Gouda verdiende ook aan de schippers die in de stad op hun beurt wachtten.",
    source: "Open Monumentendag, ‘Tolhuis’; W. Denslagen, ‘Gouda’ (2001), hoofdstukken ‘De waterstaat’, ‘De verdedigingswerken’ en ‘Bijzondere gebouwen’",
    refs: ["omd.tolhuis", "denslagen.water", "denslagen.poorten", "denslagen.gebouwen"],
    verified: true,
  },
  "tip.gouwe": {
    claim: "Gouda ontstond in de twaalfde eeuw rond de monding van de Gouwe in de Hollandse IJssel. Als Hoge en Lage Gouwe loopt die rivier nog altijd door de binnenstad.",
    source: "R. Stenvert e.a., ‘Monumenten in Nederland. Zuid-Holland’ (2004), Gouda; W. Denslagen, ‘Gouda’ (2001), hoofdstuk ‘De waterstaat’",
    refs: ["boek.stenvert", "denslagen.water"],
    verified: true,
  },
  // The family running through the story (data/family.ts): the history their fiction stands on.
  "arbeitseinsatz.oproep": {
    claim: "Vanaf 1942 moesten steeds meer jonge Nederlandse mannen voor de Duitsers gaan werken. In 1943 werden ze op grote schaal naar Duitsland geroepen. Veel mannen gingen niet, en doken onder.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’ (dienstplicht vanaf maart 1942, een jaar later naar Duitsland); H.A.M. Klemann, in BMGN 114 (1999) (vanaf 1942; en hoeveel mannen onderdoken); Verzetsmuseum, kennisbank ‘Dwangarbeid’ en ‘Arbeidsinzet’ (1943); Gouda 40-45, ‘Hendrik van Driel’",
    refs: ["canon.gouda", "boek.klemann99", "vzm.dwangarbeid", "vzm.arbeidsinzet", "gouda4045.driel"],
    verified: true,
  },
  "arbeitseinsatz.gouda": {
    claim: "Volgens de tekst op het monument aan het stadhuis, uit 1948, moesten tweeëntwintighonderd Gouwenaars gedwongen voor de vijand werken. Zestig van hen kwamen niet terug.",
    source: "Nationaal Comité 4 en 5 mei, ‘Gouda, Sint-Joris en de draak’; Gouda 40-45, ‘Oorlogsmonumenten in Gouda’",
    refs: ["4en5mei.sintjoris", "gouda4045.monumenten"],
    verified: true,
  },
  spoorwegstaking: {
    claim: "Op 17 september 1944 riep de Nederlandse regering in Londen het spoorwegpersoneel op om te staken, om de Duitsers te hinderen. Zo’n dertigduizend spoormannen doken onder. De staking duurde tot de bevrijding.",
    source: "Verzetsmuseum, kennisbank ‘Spoorwegstaking’; C.L.W. Fock, ‘De Nederlandse regering in Londen en de spoorwegstaking’, De Gids 1955; ‘Dagboekfragmenten 1940–1945’ (RIOD, 1954)",
    refs: ["vzm.spoorwegstaking", "gids.staking", "boek.dagboek"],
    verified: true,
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
    todo: "welk archiefstuk dit zegt: een handboek over monumenten noemt voor de fabriek ‘circa 1920’, en indebuurt een oudere ingang tussen twee kantoren",
    verified: false,
  },
  "bonera.klok": {
    claim: "In oktober 2025 is de fabrieksklok aan de gevel hersteld, na meer dan 35 jaar stilstand.",
    source: "ZoGouds.nl, ‘Originele fabrieksklok terug bij voormalige Bonerafabriek’ (21 oktober 2025); Goudse Post, idem",
    refs: ["zogouds.klok", "goudsepost.klok"],
    todo: "een tweede bron, los van het bericht van de bewoners",
    verified: false,
  },
  "bonera.tegels": {
    claim: "Aan de gevel aan de Lage Gouwe herinneren keramieken tegeltableaus en letters nog aan Bonera.",
    source: "AD, ‘Chocoladefabriek Bonera in Gouda speelde een bijzondere rol tijdens de Tweede Wereldoorlog’ (foto Rijksdienst voor het Cultureel Erfgoed); indebuurt Gouda",
    refs: ["ad.bonera", "indebuurt.bonera"],
    todo: "een tweede bron, of ter plekke kijken",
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
    claim: "In Gouda bestond het Comité Kinderuitzending en -Voeding (1944-1953).",
    source: "Groene Hart Archieven, toegang 0398 (inventaris)",
    refs: ["gha.0398"],
    todo: "wat het comité precies deed, waar het zat, en of het de Kindervoeding bij Bonera beheerde",
    verified: false,
  },
  "hongerwinter.geenkind": {
    claim: "In de zomer van 1945 concludeerde een kindervoedingscomité in Gouda dat er dankzij de lokale hulp geen enkel kind aan de honger was gestorven.",
    source: "I.J.J. de Zwarte, ‘The Hunger Winter’ (proefschrift UvA, 2018), hoofdstuk over lokale kindervoeding, noot 75",
    refs: ["boek.dezwarte"],
    todo: "welk comité en welk stuk; of het alleen kinderen telde die het hielp",
    verified: false,
  },
  "hongerwinter.plaquette": {
    claim: "Op het monument aan het stadhuis, van 4 mei 1948, staat: ‘In den hongerwinter steeg de sterfte tot het drievoudige.’",
    source: "Nationaal Comité 4 en 5 mei, ‘Gouda, Sint-Joris en de draak’; Gouda 40-45, ‘Oorlogsmonumenten in Gouda’",
    refs: ["4en5mei.sintjoris", "gouda4045.monumenten"],
    verified: true,
  },
  "hongerwinter.burgemeester": {
    claim: "Burgemeester Pieter Verhoeve zei in zijn toespraak op 4 mei 2023 dat in de hongerwinter in Gouda sommige kinderen letterlijk van de honger stierven.",
    source: "Gouds Dagblad, ‘Toespraak van Goudse burgemeester Pieter Verhoeve op 4 mei’ (2023)",
    refs: ["gd.verhoeve"],
    todo: "waarop hij dit baseert",
    verified: false,
  },
  "hongerwinter.rantsoen": {
    claim: "Het officiële dagrantsoen zakte in de winter van 1944-1945 ver onder de 1.000 kilocalorieën. Begin 1945 waren het er nog maar 500, of zelfs minder.",
    source: "Verzetsmuseum, kennisbank ‘De Hongerwinter’ (550 in december, 340 in februari); H. Klemann in BMGN 115 (2000) (ongeveer 500 in januari en februari); NOS, Het bevrijdingsjaar (476 in februari)",
    refs: ["vzm.hongerwinter", "boek.klemann", "nos.brood"],
    verified: true,
  },
  "hongerwinter.vuilnisauto": {
    claim: "Op maandagavond 29 januari 1945 gingen uit Gouda in het diepste geheim kinderen in een vuilnisauto naar boerengezinnen in Overijssel en Drenthe. Een van hen herinnert zich dat er onderweg op hen werd geschoten en dat de melk bij aankomst haar direct ziek maakte.",
    source: "Brief van mevrouw Herstel-De Ruiter, aangehaald in de toespraak van burgemeester Pieter Verhoeve, 4 mei 2023 (Gouds Dagblad)",
    refs: ["gd.verhoeve"],
    todo: "een tweede bron: filmclub Toverlint maakte een documentaire over deze kindertransporten; en wat de ‘Zwolsebrug’ is",
    verified: false,
  },
  "hongerwinter.duiven": {
    claim: "In de Kadenbuurt aten duivenmelkers hun eigen duiven op.",
    source: "Gouds Dagblad, toespraak van burgemeester Pieter Verhoeve, 4 mei 2023",
    refs: ["gd.verhoeve"],
    todo: "tweede bron",
    verified: false,
  },
  "gouda.hongertocht": {
    claim: "Eind november 1944 liep een Gouwenaar met een geleend fabriekswagentje naar Raalte, ongeveer 150 kilometer, om huisraad te ruilen voor eten.",
    source: "Nationaal Archief, Verhalenarchief, ‘Hongerwinter in Gouda’ (verhaal van Frans Tillemans, 2010)",
    refs: ["na.hongerwinter"],
    todo: "een tweede bron",
    verified: false,
  },
  "manna.gouda": {
    claim: "De pakketten kwamen neer in de polder tussen Gouda en Moordrecht.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’ (de Zuidplaspolder, eind april); Streekarchief Midden-Holland, WO2 Midden-Holland op de kaart, ‘De voedseldroppings van mei 1945’ (naar Panc Vink, 1995: bij de Provinciale weg, langs de Moordrechtse dijk, tussen 2 en 5 mei)",
    refs: ["canon.gouda", "kaart.droppings"],
    verified: true,
  },

  // Gewoon leven: the everyday town beside resistance, victims and collaboration (`data/gewoon.ts`).
  "gewoon.nieuwehaven": {
    claim: "In 1940 liet Gouda de gracht van de Nieuwehaven dempen: hij werd dichtgegooid en werd een straat.",
    source: "Die Goude, ‘Gouda 1901–1965, Kroniek van Gouda’ (1940); W. Denslagen, ‘Gouda’ (2001), ‘Ruimtelijke en architectonische veranderingen binnen de singels’; Die Goude, ‘Verdwenen grachten’",
    refs: ["diegoude.kroniek", "denslagen.wandeling", "diegoude.grachten"],
    verified: true,
  },
  "gewoon.nieuwehaven.riool": {
    claim: "De Kroniek van Gouda schrijft dat het ‘zeer primitief’ ging: de bekisting voor het riool werd van deuren en schotten gemaakt.",
    source: "Die Goude, ‘Gouda 1901–1965, Kroniek van Gouda’ (1940)",
    refs: ["diegoude.kroniek"],
    todo: "waarom de gracht dicht moest: om het verkeer, om de gezondheid, of om allebei",
    verified: false,
  },
  "gewoon.kaarsen.door": {
    claim: "De Goudse kaarsenfabriek bleef in de oorlog werken.",
    source: "Gouda Kaarsen, ‘Historie’; NIW, ‘Wandelen in de mediene: Gouda’s glorie’ (over een verzetsman die er in ploegen werkte)",
    refs: ["goudakaarsen", "niw"],
    verified: true,
  },
  "gewoon.kaarsen.beslag": {
    claim: "Er werden wel minder kaarsen gemaakt. Eind 1944 namen de Duitsers de fabriek in beslag, en tot november 1945 lag het werk stil.",
    source: "Gouda Kaarsen, ‘Historie’ (de geschiedenis op de site van de fabriek zelf)",
    refs: ["goudakaarsen"],
    todo: "een bron van buiten de fabriek; en de datum van de inbeslagname",
    verified: false,
  },
  "gewoon.kamp": {
    claim: "Na de bevrijding werd het terrein van de kaarsenfabriek een kamp voor mensen die werden verdacht van collaboratie.",
    source: "Die Goude, Tidinge 2025 nr. 2 (Laurens van Deventer, over het Goudse interneringskamp) en Nieuwsbrief 143; Streekarchief Midden-Holland, WO2 Midden-Holland op de kaart, ‘Arrestatie NSB’ers’ (naar Dick Blanken, 2007: NSB’ers uit Bergambacht zaten er tot hun berechting); Wikipedia, ‘Stearine Kaarsenfabriek (Gouda)’",
    refs: ["tidinge.2025", "diegoude.nieuwsbrief143", "kaart.nsb", "w.kaarsen"],
    verified: true,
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
    source: "Die Goude, ‘Gouda, stad van bioscopen’; Die Goude, ‘Gouda 1901–1965, Kroniek van Gouda’; W. Denslagen, ‘Gouda’ (2001), ‘Ruimtelijke en architectonische veranderingen binnen de singels’",
    refs: ["diegoude.bioscopen", "diegoude.kroniek", "denslagen.wandeling"],
    verified: true,
  },
  "gewoon.film.reunie": {
    claim: "De Réunie aan de Oosthaven ging in 1931 open.",
    source: "Die Goude, ‘Gouda, stad van bioscopen’; W. Denslagen, ‘Gouda’ (2001), ‘Ruimtelijke en architectonische veranderingen binnen de singels’",
    refs: ["diegoude.bioscopen", "denslagen.wandeling"],
    verified: true,
  },
  "gewoon.film.journaal": {
    claim: "Bij de film hoorde een journaal, en dat zat vol propaganda van de bezetter.",
    source: "Verzetsmuseum, kennisbank ‘Duitse propaganda’; Vrij Nederland, ‘De bioscoop in de oorlog’ (1990); Andere Tijden, ‘Rembrandt in de oorlog’ (het verplichte programma van een bioscoop in 1942)",
    refs: ["vzm.propaganda", "vn.bioscoop", "anderetijden.rembrandt"],
    verified: true,
  },
  "gewoon.film.protest": {
    claim: "In de donkere zaal lieten mensen soms horen wat ze van die propaganda vonden.",
    source: "Verzetsmuseum, kennisbank ‘Cultuur’ en ‘Duitse propaganda’; Vrij Nederland, ‘De bioscoop in de oorlog’ (1990); J. Presser, ‘Ondergang’ (1965), p. 74",
    refs: ["vzm.cultuur", "vzm.propaganda", "vn.bioscoop", "boek.presser"],
    verified: true,
  },
  "gewoon.film.schuld": {
    claim: "De bezetter gaf de Joden de schuld van dat rumoer in de bioscopen.",
    source: "J. Presser, ‘Ondergang’ (1965), p. 74; Vrij Nederland, ‘De bioscoop in de oorlog’ (1990)",
    refs: ["boek.presser", "vn.bioscoop"],
    verified: true,
  },
  "gewoon.film.joden": {
    claim: "Vanaf januari 1941 mochten Joden niet meer naar de bioscoop, in heel Nederland niet.",
    source: "J. Presser, ‘Ondergang’ (1965), p. 74–75; Anne Frank Stichting, ‘Verboden voor Joden’",
    refs: ["boek.presser", "annefrank.verboden"],
    verified: true,
  },
  "gewoon.film.druk": {
    claim: "Het verzet riep op om de bioscoop te mijden. Toch gingen er in de oorlog meer mensen naar de film dan ervoor.",
    source: "Verzetsmuseum, kennisbank ‘Cultuur’; Vrij Nederland, ‘De bioscoop in de oorlog’ (1990); Andere Tijden, ‘Rembrandt in de oorlog’ (over de drukte in 1943)",
    refs: ["vzm.cultuur", "vn.bioscoop", "anderetijden.rembrandt"],
    verified: true,
  },
  "gewoon.ijs.winters": {
    claim: "In 1940, 1941 en 1942 werd in Friesland de Elfstedentocht gereden, drie winters achter elkaar.",
    source: "Andere Tijden, ‘100 jaar Elfstedentocht’; NOS, over de filmbeelden van 1940, 1941 en 1942",
    refs: ["anderetijden.elfsteden", "nos.elfsteden40", "nos.elfsteden41", "nos.elfsteden42"],
    verified: true,
  },
  "gewoon.ijs.1942": {
    claim: "De Elfstedentocht van 1942 was op 22 januari, in bittere kou.",
    source: "NOS, ‘Huldiging vrouwelijke winnaars te zien op nieuwe beelden Elfstedentocht 1942’ (zeventien graden vorst); ‘Dagboekfragmenten 1940–1945’ (1954), p. 143; Andere Tijden, ‘100 jaar Elfstedentocht’",
    refs: ["nos.elfsteden42", "boek.dagboek", "anderetijden.elfsteden"],
    verified: true,
  },
  "gewoon.ijs.dagboek": {
    claim: "Een tramconducteur in Rotterdam schreef op die 22ste januari in zijn dagboek: ‘In de keuken is niets meer vloeibaar, alles is bevroren, de theepot, de melk, de vaatdoeken alles is ijs, zelfs op de W.C. vriest het.’",
    source: "‘Dagboekfragmenten 1940–1945’ (1954), p. 143, uitgegeven door het Rijksinstituut voor Oorlogsdocumentatie",
    refs: ["boek.dagboek"],
    todo: "het dagboek zelf is de bron; een tweede bron zoeken we nog",
    verified: false,
  },
  "gewoon.ijs.kou": {
    claim: "Vijf dagen later, op 27 januari 1942, werd in Winterswijk het kouderecord van Nederland gemeten: 27,4 graden onder nul.",
    source: "KNMI, ‘Koudegolf’; NOS, ‘22,9 graden vorst in Lelystad’ (2012) en ‘Het is berekoud’ (2010)",
    refs: ["knmi.koudegolf", "nos.kou"],
    verified: true,
  },
  // Side story 16: Zondag op het veld
  "voetbal.door": {
    claim: "Het voetbal ging in de oorlog door, en het was populairder dan ooit. Clubs kregen er veel leden bij, en de stadions zaten vol.",
    source: "Verzetsmuseum, kennisbank ‘Voetbal gaat door’; NOS, Het bevrijdingsjaar, over voetbal in de bezettingstijd",
    refs: ["vzm.voetbal", "nos.voetbal"],
    verified: true,
  },
  "voetbal.schoenen": {
    claim: "Ook voetbalschoenen gingen op de bon.",
    source: "NOS, Het bevrijdingsjaar, over voetbal in de bezettingstijd; Verzetsmuseum, kennisbank ‘Schaarste’ (een jongen koopt ze op zijn schoenenbon)",
    refs: ["nos.voetbal", "vzm.schaarste"],
    verified: true,
  },
  "voetbal.stop": {
    claim: "Na Dolle Dinsdag, in september 1944, legde de voetbalbond de competitie stil.",
    source: "NOS, Het bevrijdingsjaar, over de voetbalcompetitie; KNVB, spreekbeurtpakket ‘Voetbal in de Tweede Wereldoorlog’",
    refs: ["nos.voetbalstop", "knvb"],
    todo: "een tweede bron: legde de bond zelf het voetbal stil, of deed de bezetter dat? Het pakket van de KNVB nog nalezen",
    verified: false,
  },
  "voetbal.leer": {
    claim: "Leer was schaars. De voetbalschoenenfabriek Quick mocht geen leren schoenen meer maken, en verkocht klompen.",
    source: "Verzetsmuseum, kennisbank ‘Schaarste’",
    refs: ["vzm.schaarste"],
    todo: "een tweede bron, en het jaar",
    verified: false,
  },
  "voetbal.joden": {
    claim: "Vanaf oktober 1941 mochten Joden geen lid meer zijn van een vereniging, dus ook niet van een voetbalclub.",
    source: "J. Presser, ‘Ondergang’ (1965), over de verordening van 22 oktober 1941; Anne Frank Stichting, ‘Verboden voor Joden’; NOS, Het bevrijdingsjaar, over voetbal in de bezettingstijd",
    refs: ["boek.presser", "annefrank.verboden", "nos.voetbal"],
    verified: true,
  },
  "voetbal.eenbond": {
    claim: "In de zomer van 1940 gingen de verschillende voetbalbonden samen verder als één bond. Die raakte de titel ‘Koninklijk’ kwijt.",
    source: "Nationaal Archief, inventaris van het archief van de KNVB (2.19.123), p. 22–24 (31 juli 1940); Verzetsmuseum, kennisbank ‘Voetbal gaat door’; NOS, Het bevrijdingsjaar, over voetbal in de bezettingstijd",
    refs: ["na.knvb", "vzm.voetbal", "nos.voetbal"],
    verified: true,
  },
  "voetbal.jodanboys": {
    claim: "De Goudse club Jodan Boys speelde op zaterdag. Vanaf het seizoen 1940-41 moest ook die club bij de grote voetbalbond. Ze ging spelen in de Rotterdamsche Voetbalbond, om haar zaterdag te houden.",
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
    todo: "een tweede bron: haar geschiedenis lazen we tot nu toe alleen op haar eigen site",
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
    claim: "Zeilvereniging Elfhoeven schrijft dat het clubleven in 1940–1945 laag lag, en dat er in 1944 boten werden gevorderd en naar Duitsland gingen.",
    source: "Zeilvereniging Elfhoeven, ‘Historie’",
    refs: ["elfhoeven"],
    todo: "een tweede bron",
    verified: false,
  },
  // Sporen and Gewoon leven, December 2026
  ...SPOREN_FACTS,
  ...NATURA_FACTS,
  ...VERZET_FACTS,
  ...SCHOOLTJE_FACTS,
} as const satisfies Record<string, Fact>;

export type FactId = keyof typeof FACTS;

/** How many of these facts are checked: the legends under a text say it in words. */
export function checkedOf(ids: readonly FactId[]): "all" | "some" | "none" {
  const n = ids.filter((id) => FACTS[id].verified).length;
  return n === ids.length ? "all" : n > 0 ? "some" : "none";
}

/** Empty frames where an archive picture is still to come: a note for us, only in dev and preview builds. */
export const SHOW_UNVERIFIED =
  process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_SHOW_UNVERIFIED === "1";
