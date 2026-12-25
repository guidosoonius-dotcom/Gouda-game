/**
 * Every source the facts in `sources.ts` lean on, with a link where one exists (feedback point 3:
 * "klikbaar waar dat kan"). A fact names its sources in words (`Fact.source`) and points here with
 * `Fact.refs`; the source window and the list in "Over dit spel" show these as links.
 * Rules: only addresses that were opened or found while researching; a book or archive file that is
 * not online links to its catalogue entry (`catalog: true`: WorldCat or the archive's own search),
 * and a source with neither has no `url` and is shown as its full reference only.
 */
export type RefKind = "archief" | "boek" | "web";

export interface Ref {
  /** How the list names it. */
  title: string;
  /** Who publishes or wrote it. */
  by: string;
  kind: RefKind;
  url?: string;
  /** The link is a catalogue entry or search, not the text itself. */
  catalog?: boolean;
}

const wiki = (page: string, title: string): Ref => ({ title, by: "Wikipedia", kind: "web", url: `https://nl.wikipedia.org/wiki/${page}` });
const worldcat = (query: string) => `https://search.worldcat.org/search?q=${encodeURIComponent(query)}`;
const SAMH_SEARCH = "https://samh.nl/archieven";

export const REFS = {
  // Archives
  "samh.0196": { title: "Collectie 0196, inventaris", by: "Streekarchief Midden-Holland", kind: "archief", url: "https://samh.nl/images/archives/pdf/0196.ead.pdf" },
  "samh.0200": { title: "Collectie varia (0200), inventaris; inv.nr. 307", by: "Streekarchief Midden-Holland", kind: "archief", url: "https://samh.nl/images/archives/pdf/0200.ead.pdf" },
  "samh.0198": { title: "Archief van de Ortskommandantur Gouda 1940–1945 (toegang 198)", by: "Streekarchief Midden-Holland", kind: "archief", url: SAMH_SEARCH, catalog: true },
  "samh.ac307": { title: "Luchtbeschermingsdienst Gouda (Ac 307)", by: "Streekarchief Midden-Holland", kind: "archief", url: SAMH_SEARCH, catalog: true },
  "gha.0398": { title: "Toegang 0398 (inventaris)", by: "Groene Hart Archieven", kind: "archief" },
  oranjehotel: { title: "Digitaal Namenregister: K.F.O. James", by: "Oranjehotel", kind: "archief", url: "https://digitaalmonument.oranjehotel.org/de/person/99990156/karel-frederik-otto-james" },
  "na.hongerwinter": { title: "Verhalenarchief: ‘Hongerwinter in Gouda’", by: "Nationaal Archief", kind: "archief", url: "https://www.nationaalarchief.nl/beleven/verhalenarchief/hongerwinter-in-gouda" },
  explosieven: { title: "Vooronderzoek conventionele explosieven Gouda (2011)", by: "onderzoeksrapport", kind: "archief" },

  // Books, theses and articles
  "boek.vandam": { title: "Gouda in de Tweede Wereldoorlog (2006)", by: "M.J. van Dam", kind: "boek", url: worldcat("Van Dam Gouda in de Tweede Wereldoorlog"), catalog: true },
  "boek.sijes": { title: "De razzia van Rotterdam (RIOD, 1951)", by: "B.A. Sijes", kind: "boek", url: worldcat("Sijes De razzia van Rotterdam"), catalog: true },
  "boek.kooistra": { title: "Bommen op Gouda (2021)", by: "E. Kooistra", kind: "boek", url: worldcat("Kooistra Bommen op Gouda"), catalog: true },
  "boek.winkel": { title: "De Ondergrondse Pers 1940–1945", by: "L.E. Winkel", kind: "boek", url: worldcat("Winkel De ondergrondse pers 1940-1945"), catalog: true },
  "boek.glaudemans": { title: "De Jeruzalemkapel in Gouda (1998)", by: "R. Glaudemans e.a.", kind: "boek", url: worldcat("De Jeruzalemkapel in Gouda"), catalog: true },
  "boek.gevelstenen": { title: "Goudse gevelstenen (2004)", by: "Theo de Jong", kind: "boek", url: worldcat("Goudse gevelstenen"), catalog: true },
  "boek.dejong4": { title: "Het Koninkrijk der Nederlanden in de Tweede Wereldoorlog, deel 4", by: "L. de Jong (NIOD)", kind: "boek", url: "https://www.niod.nl/nl/publicaties/het-koninkrijk-der-nederlanden-in-de-tweede-wereldoorlog" },
  "boek.denslagen.glazen": { title: "De gebrandschilderde glazen in de Sint Janskerk, Gouda", by: "Wim Denslagen", kind: "boek", url: worldcat("Denslagen glazen Sint Janskerk Gouda"), catalog: true },
  "boek.denslagen.gouda": { title: "Gouda (1977), ‘De verdedigingswerken’", by: "W. Denslagen, via DBNL", kind: "boek", url: "https://www.dbnl.org/tekst/dens002goud01_01/dens002goud01_01_0010.php" },
  "boek.stenvert": { title: "Monumenten in Nederland. Zuid-Holland (2004), Gouda", by: "R. Stenvert e.a., via DBNL", kind: "boek", url: "https://www.dbnl.org/tekst/sten009monu10_01/sten009monu10_01_0043.php" },
  "boek.dezwarte": { title: "The Hunger Winter (proefschrift, 2018)", by: "I.J.J. de Zwarte, UvA", kind: "boek", url: "https://pure.uva.nl/ws/files/21698086/Thesis.pdf" },
  "boek.bakker": { title: "Landoorlogreglement en Aanwijzingen", by: "R. Bakker, Verbum", kind: "boek", url: "https://verbum.nl/wp-content/uploads/2020/03/Side-boekje_Landoorlogreglement-en-Aanwijzingen.pdf" },
  "tidinge.2016": { title: "Tidinge 2016 nr. 2: ‘De aankomst van de bevrijders in Gouda’", by: "E. Kooistra, Die Goude", kind: "boek", url: "https://www.diegoude.nl/jaargang-34-n-2-2016" },
  "tidinge.2025": { title: "Tidinge 2025 nr. 2", by: "Die Goude", kind: "boek", url: "https://www.diegoude.nl/tidinge-2025-nr-2-jaargang-43" },
  "diegoude.nieuwsbrief140": { title: "Nieuwsbrief 140 (oktober 2024)", by: "Die Goude", kind: "boek", url: "https://www.diegoude.nl/wp-content/uploads/2024/10/Nieuwsbrief-nr.140-oktober-2024-bronbestand.pdf" },
  "ad.bonera": { title: "‘Chocoladefabriek Bonera in Gouda speelde een bijzondere rol tijdens de Tweede Wereldoorlog’", by: "AD", kind: "boek" },

  // Websites
  "w.sintjan": wiki("Sint-Janskerk_(Gouda)", "Sint-Janskerk (Gouda)"),
  "w.glazen": wiki("Gebrandschilderde_glazen_in_de_Grote_of_Sint-Janskerk_in_Gouda", "Gebrandschilderde glazen in de Grote of Sint-Janskerk in Gouda"),
  "w.avondklok": wiki("Avondklok", "Avondklok"),
  "w.havensluis": wiki("Havensluis", "Havensluis"),
  "waterstad.havensluis": { title: "‘De Havensluis’", by: "Gouda Waterstad", kind: "web", url: "https://goudawaterstad.eu/huidige-sluizen/de-havensluis" },
  "sluizenmuseum.havensluis": { title: "‘Havensluis’", by: "Gouds Virtueel Sluizenmuseum", kind: "web", url: "https://www.goudsvirtueelsluizenmuseum.nl?page_id=123" },
  "hoogeboezem.1953": { title: "‘Fietsroute Watersnood 1953’", by: "Gemaal De Hooge Boezem, Haastrecht", kind: "web", url: "https://www.gemaalhaastrecht.nl/fietsroute-watersnood-1953" },
  "rce.16785": { title: "Lage Gouwe 30, 2801 LG te Gouda", by: "Rijksdienst voor het Cultureel Erfgoed, monumentenregister", kind: "web", url: "https://monumentenregister.cultureelerfgoed.nl/monumenten/16785" },
  "w.molens": wiki("Molens_in_Gouda", "Molens in Gouda"),
  "w.synagoge": wiki("Synagoge_(Gouda)", "Synagoge (Gouda)"),
  "w.wittebrood": wiki("Zweeds_wittebrood", "Zweeds wittebrood"),
  "w.zalm": wiki("De_Zalm_(Gouda)", "De Zalm (Gouda)"),
  "w.turfmarkt": wiki("Turfmarkt_(Gouda)", "Turfmarkt (Gouda)"),
  "w.waag": wiki("Waag_(Gouda)", "Waag (Gouda)"),
  "w.lazarus": wiki("Lazaruspoortje", "Lazaruspoortje"),
  "w.jeruzalem": wiki("Jeruzalemkapel", "Jeruzalemkapel"),
  "w.weeshuis": wiki("Weeshuis_(Gouda)", "Weeshuis (Gouda)"),
  "w.noodgods": wiki("Nood-Godsbrug", "Nood-Godsbrug"),
  "w.arbeitseinsatz": wiki("Arbeitseinsatz", "Arbeitseinsatz"),
  "w.hongerwinter": wiki("Hongerwinter", "Hongerwinter"),
  "w.kaarsen": wiki("Stearine_Kaarsenfabriek_(Gouda)", "Stearine Kaarsenfabriek (Gouda)"),
  "w.elfsteden": wiki("Elfstedentocht", "Elfstedentocht"),
  "w.elfsteden1942": wiki("Elfstedentocht_1942", "Elfstedentocht 1942"),
  "w.gsv": wiki("GSV_(Gouda)", "GSV (Gouda)"),
  "w.jodanboys": wiki("CVV_De_Jodan_Boys", "CVV De Jodan Boys"),
  "w.station": { title: "Gouda railway station", by: "Wikipedia (Engels)", kind: "web", url: "https://en.wikipedia.org/wiki/Gouda_railway_station" },
  ngv: { title: "‘The Interior of St Janskerk at Gouda’", by: "National Gallery of Victoria", kind: "web", url: "https://www.ngv.vic.gov.au/essay/the-interior-of-st-janskerk-at-gouda-by-hendrick-cornelisz-van-der-vliet" },
  "canon.glazen": { title: "‘Goudse glazen in WOII’", by: "Canon van Nederland", kind: "web", url: "https://www.canonvannederland.nl/nl/page/105957/goudse-glazen-in-woii" },
  "canon.gouda": { title: "Canon van Gouda: ‘Tweede Wereldoorlog’", by: "Canon van Nederland", kind: "web", url: "https://www.canonvannederland.nl/nl/page/441133/tweede-wereldoorlog" },
  "rce.klokken": { title: "‘Parels uit het depot: De klokkenvordering in Nederland (1942-1943)’", by: "Rijksdienst voor het Cultureel Erfgoed", kind: "web", url: "https://www.cultureelerfgoed.nl/actueel/weblogs/bibliotheek/2026/parels-uit-het-depot-klokkenvordering" },
  "diegoude.bommen": { title: "‘Bommen op Gouda’ (lezing Erik Kooistra, 2018)", by: "Historische Vereniging Die Goude", kind: "web", url: "https://www.diegoude.nl/2018-11-26-bommen-op-gouda" },
  "diegoude.kroniek": { title: "‘Gouda 1901–1965, Kroniek van Gouda’", by: "Historische Vereniging Die Goude", kind: "web", url: "https://www.diegoude.nl/historie-gouda/gouda-1901-1965" },
  "diegoude.bioscopen": { title: "‘Gouda, stad van bioscopen’", by: "Historische Vereniging Die Goude", kind: "web", url: "https://www.diegoude.nl/publicaties/oud-gouda/gouda-stad-van-bioscopen" },
  "diegoude.grachten": { title: "‘Verdwenen grachten’", by: "Historische Vereniging Die Goude", kind: "web", url: "https://www.diegoude.nl/publicaties/oud-gouda/verdwenen-grachten" },
  "gouda4045.jozef": { title: "‘Bombardement Sint Jozef Paviljoen’", by: "Gouda 40-45", kind: "web", url: "https://gouda4045.nl/lijst/bombardement-sint-jozef-paviljoen" },
  "gouda4045.monumenten": { title: "‘Oorlogsmonumenten in Gouda’", by: "Gouda 40-45", kind: "web", url: "https://gouda4045.nl/oorlogsmonumenten-in-gouda" },
  gouda4045: { title: "Werkgroep Goudse oorlogsslachtoffers", by: "Gouda 40-45", kind: "web", url: "https://gouda4045.nl" },
  "4en5mei.jozef": { title: "Plaquette bombardement Sint Josefpaviljoen", by: "Nationaal Comité 4 en 5 mei", kind: "web", url: "https://www.4en5mei.nl/oorlogsmonumenten/zoeken/4405/gouda-plaquette-bombardement-sint-josefpaviljoen" },
  "4en5mei.glas": { title: "‘Gouda, Bevrijdingsglas’", by: "Nationaal Comité 4 en 5 mei", kind: "web", url: "https://www.4en5mei.nl/oorlogsmonumenten/zoeken/707/gouda-bevrijdingsglas" },
  "historiek.bezetting": { title: "‘Nederland in de Tweede Wereldoorlog: de bezetting’", by: "Historiek", kind: "web", url: "https://historiek.net/nederland-in-de-tweede-wereldoorlog/142127" },
  "historiek.citroen": { title: "Over Soesja Citroen in Gouda", by: "Historiek", kind: "web", url: "https://historiek.net/gouda-hier-woonden-soesja-citroen/136231" },
  joodserfgoed: { title: "Gouda", by: "Joods Erfgoed Rotterdam", kind: "web", url: "https://www.joodserfgoedrotterdam.nl/gouda" },
  niw: { title: "‘Wandelen in de mediene: Gouda’s glorie’", by: "NIW", kind: "web", url: "https://niw.nl/wandelen-in-de-mediene-goudas-glorie-555" },
  jck: { title: "Joodse gemeenten: Gouda", by: "Joods Cultureel Kwartier", kind: "web", url: "https://jck.nl/joodse-gemeenten/gouda" },
  "annefrank.verboden": { title: "‘Verboden voor Joden’ (tijdlijn)", by: "Anne Frank Stichting", kind: "web", url: "https://www.annefrank.org/nl/timeline/219/verboden-voor-joden" },
  veggouda: { title: "Turfmarkt (voormalige synagoge)", by: "veggouda.nl", kind: "web", url: "https://veggouda.nl/turfmarkt" },
  "vzm.bestuur": { title: "Kennisbank: ‘Duits bestuur’", by: "Verzetsmuseum", kind: "web", url: "https://www.verzetsmuseum.org/nl/kennisbank/bestuur" },
  "vzm.schaarste": { title: "Kennisbank: ‘Schaarste’", by: "Verzetsmuseum", kind: "web", url: "https://www.verzetsmuseum.org/nl/kennisbank/schaarste-2" },
  "vzm.hongerwinter": { title: "Kennisbank: ‘De Hongerwinter’", by: "Verzetsmuseum", kind: "web", url: "https://www.verzetsmuseum.org/nl/kennisbank/hongerwinter-1" },
  "vzm.spoorwegstaking": { title: "Kennisbank: ‘Spoorwegstaking’", by: "Verzetsmuseum", kind: "web", url: "https://www.verzetsmuseum.org/nl/kennisbank/spoorwegstaking" },
  "vzm.arbeidsinzet": { title: "Kennisbank: ‘Arbeidsinzet’", by: "Verzetsmuseum", kind: "web", url: "https://www.verzetsmuseum.org/nl/kennisbank/arbeidsinzet" },
  "vzm.zh": { title: "Over het station van Gouda", by: "Verzetsmuseum Zuid-Holland", kind: "web" },
  berghapedia: { title: "‘Aanwijzingen van 1937’", by: "Berghapedia", kind: "web", url: "https://www.berghapedia.nl/index.php/Aanwijzingen_van_1937" },
  anderetijden: { title: "‘Geschenk uit de hemel: de mythe van het Zweeds wittebrood’", by: "Andere Tijden", kind: "web", url: "https://anderetijden.nl/aflevering/391/Geschenk-uit-de-hemel-de-mythe-van-het-Zweeds-wittebrood" },
  geschiedenislokaal: { title: "‘Zweedse wittebrood in Gouda (1945)’", by: "Geschiedenislokaal Midden-Holland", kind: "web", url: "https://geschiedenislokaalmiddenholland.nl/bronnen/zweedse-wittebrood-in-gouda-1945" },
  oorlogsbronnen: { title: "Thema ‘Bevrijding Gouda’", by: "Oorlogsbronnen", kind: "web", url: "https://www.oorlogsbronnen.nl/thema/Bevrijding%20Gouda" },
  "rotterdam.razzia": { title: "‘De razzia’", by: "Stadsarchief Rotterdam", kind: "web", url: "https://stadsarchief.rotterdam.nl/de-razzia" },
  tourismutrecht: { title: "‘Een andere kijk op het station’", by: "Tourism Utrecht", kind: "web", url: "https://www.tourismutrecht.nl/een-andere-kijk-op-het-station-een-bommenregen-op-het-station" },
  tracesofwar: { title: "‘Granaatinslagen NS-station Gouda’", by: "TracesOfWar", kind: "web", url: "https://www.tracesofwar.nl/sights/2915/Granaatinslagen-NS-station-Gouda.htm" },
  "gd.zalm": { title: "‘Voormalig hotel de Zalm in de steigers’", by: "Gouds Dagblad", kind: "web", url: "https://goudsdagblad.nl/Lokaal/voormalig-hotel-de-zalm-op-de-markt-in-gouda-in-de-steigers" },
  "gd.verhoeve": { title: "‘Toespraak van Goudse burgemeester Pieter Verhoeve op 4 mei’", by: "Gouds Dagblad", kind: "web", url: "https://goudsdagblad.nl/lokaal/toespraak-van-goudse-burgemeester-pieter-verhoeve-op-4-mei" },
  "zogouds.klok": { title: "‘Originele fabrieksklok terug bij voormalige Bonerafabriek’", by: "ZoGouds", kind: "web", url: "https://zogouds.nl/nieuws/originele-fabrieksklok-terug-bij-voormalige-bonerafabriek" },
  "goudsepost.klok": { title: "‘Originele fabrieksklok terug bij voormalige Bonerafabriek’", by: "Goudse Post", kind: "web", url: "https://www.goudsepost.nl/nieuws/nieuws/441130/originele-fabrieksklok-terug-bij-voormalige-bonerafabriek-wer" },
  "indebuurt.bonera": { title: "‘Wist je dat… er aan de Lage Gouwe vroeger een chocoladefabriek zat?’", by: "indebuurt Gouda", kind: "web", url: "https://indebuurt.nl/gouda/toen-in/bonera-gouda~85458" },
  "indebuurt.grachten": { title: "‘Waarom zijn er zoveel grachten gedempt in Gouda?’", by: "indebuurt Gouda", kind: "web", url: "https://indebuurt.nl/gouda/genieten-van/mysteries/waarom-zoveel-grachten-gedempt-in-gouda~48738" },
  gzh: { title: "‘Kinderuitzendingen in de Hongerwinter’ (met reacties)", by: "Geschiedenis van Zuid-Holland", kind: "web", url: "https://www.geschiedenisvanzuidholland.nl/verhalen/verhalen/kinderuitzendingen-in-de-hongerwinter" },
  vrt: { title: "‘75 jaar geleden: het begin van de Hongerwinter’", by: "VRT NWS", kind: "web", url: "https://www.vrt.be/vrtnws/nl/drafts/jan-ouvry/75-jaar-geleden-market-garden-mislukt-het-begin-van-de-hongerw" },
  openbeelden: { title: "‘Nederland voedt zichzelf: De graanoogst begonnen’", by: "Beeld en Geluid, Open Beelden", kind: "web", url: "https://www.openbeelden.nl/media/14157" },
  "knmi.elfsteden": { title: "‘Elfstedentochten en het weer’", by: "KNMI", kind: "web", url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/elfstedentochten-en-het-weer" },
  "knmi.koudegolf": { title: "‘Koudegolf’", by: "KNMI", kind: "web", url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/koudegolf" },
  schaatsmuseum: { title: "‘Elfstedentocht’", by: "Schaatsmuseum Hindeloopen", kind: "web", url: "https://schaatsmuseum.nl/elfstedentocht" },
  knvb: { title: "Spreekbeurtpakket ‘Voetbal’", by: "KNVB", kind: "web", url: "https://knvb.nl/downloads/sites/bestand/knvb/22873/spreekbeurtpakket-voetbal-knvb" },
  hbv: { title: "‘ONA Gouda’", by: "Historie Betaald Voetbal", kind: "web", url: "https://historiebetaaldvoetbal.nl/ona" },
  goudakaarsen: { title: "‘Historie’", by: "Gouda Kaarsen", kind: "web", url: "https://www.goudakaarsen.nl/over-gouda/historie" },
  roeienzeil: { title: "‘Vereniging’", by: "Roei- en Zeilvereniging Gouda", kind: "web", url: "https://www.roeienzeil.nl/vereniging" },
  elfhoeven: { title: "‘Historie’", by: "Zeilvereniging Elfhoeven", kind: "web", url: "https://www.elfhoeven.nl/historie" },
  vvv: { title: "‘Het oude Stadhuis’", by: "VVV Gouda", kind: "web", url: "https://welkomingouda.nl/locaties/het-oude-stadhuis-gouda" },
  hijm: { title: "‘1668 Pieter Post bouwmeester Goudse Waag’", by: "HIJM.info", kind: "web", url: "https://www.hijm.info/historie/markante-personen/976269_1668-pieter-post-bouwmeester-goudse-waag" },
  sintjan: { title: "Sint-Jan Gouda", by: "Sint-Janskerk Gouda", kind: "web", url: "https://sintjan.com" },
  "omd.tolhuis": { title: "‘Tolhuis’", by: "Open Monumentendag", kind: "web", url: "https://www.openmonumentendag.nl/monument/tolhuis-5" },
  "oudgouda.poorten": { title: "‘Stadspoorten’", by: "Oud-Gouda.nl", kind: "web", url: "https://www.oud-gouda.nl/stadspoorten" },

  // Sporen and Gewoon leven, December 2026 (docs/research/sporen-gewoon.md)
  "metaheerhuis.monumenten": { title: "‘Joodse monumenten in Gouda’", by: "Stichting Gouds Metaheerhuis", kind: "web", url: "https://www.goudsmetaheerhuis.nl/joodse-monumenten-in-gouda" },
  "metaheerhuis.weerzien": { title: "‘Weerzien: in hun namen keren zij weer’", by: "Stichting Gouds Metaheerhuis", kind: "web", url: "https://www.goudsmetaheerhuis.nl/weerzien-in-hun-namen-keren-zij-weer" },
  "metaheerhuis.bezetting": { title: "‘Bezetting WOII’", by: "Stichting Gouds Metaheerhuis", kind: "web", url: "https://www.goudsmetaheerhuis.nl/bezetting-woii" },
  "metaheerhuis.route10": { title: "‘Stolpersteine route 10: Oosthaven 31’", by: "Stichting Gouds Metaheerhuis", kind: "web", url: "https://www.goudsmetaheerhuis.nl/stolpersteine-route-10-oosthaven-31" },
  "joodsmonument.cetin": { title: "‘Over het Israëlitisch Oude Mannen- en Vrouwenhuis’", by: "Joods Monument", kind: "web", url: "https://www.joodsmonument.nl/nl/page/668917/over-het-isra%C3%ABlitisch-oude-mannen--en-vrouwenhuis" },
  "hmdb.poortje": { title: "Gouda Jewish Memorial", by: "The Historical Marker Database", kind: "web", url: "https://www.hmdb.org/m.asp?m=311605" },
  "w.oorlogsmonumenten": wiki("Lijst_van_oorlogsmonumenten_in_Gouda", "Lijst van oorlogsmonumenten in Gouda"),
  "stolpersteine.guide": { title: "Oosthaven 31", by: "Stolpersteine Guide", kind: "web", url: "https://stolpersteine-guide.de/de/biografie/4025/oosthaven-31" },
  "zogouds.stolpersteine": { title: "‘Gunter Demnig plaatst laatste twee van in totaal 389 Stolpersteine’", by: "ZoGouds", kind: "web", url: "https://zogouds.nl/nieuws/gunter-demnig-plaatst-laatste-twee-van-in-totaal-389-stolpersteine" },
  "4en5mei.sintjoris": { title: "‘Gouda, Sint Joris en de draak’", by: "Nationaal Comité 4 en 5 mei", kind: "web", url: "https://www.4en5mei.nl/oorlogsmonumenten/zoeken/697/gouda-sint-joris-en-de-draak" },
  "vanberkel.sintjoris": { title: "‘Oswald Wenckebach: Sint Joris en de draak’", by: "Van Berkel Beelden", kind: "web", url: "https://vanberkelbeelden.pictures/beeldhouwers/s-z/oswald-wenckebach/sint-joris-en-de-draak" },
  "tow.sintjoris": { title: "‘Memorial Sint Joris en de Draak, Old Town Hall Gouda’", by: "TracesOfWar", kind: "web", url: "https://www.tracesofwar.com/sights/1483/Memorial-Sint-Joris-en-de-Draak-Old-Town-Hall-Gouda.htm" },
  "indebuurt.bank": { title: "‘Mysterie opgelost: dit is het verhaal achter het bankje bij molen ’t Slot’", by: "indebuurt Gouda", kind: "web", url: "https://indebuurt.nl/gouda/toen-in/mysterie-opgelost-dit-is-het-verhaal-achter-het-bankje-bij-molen-t-slot~158584" },
  "diegoude.wielrijders": { title: "‘Militairen in Gouda: het Wielrijders-depot’", by: "Historische Vereniging Die Goude", kind: "web", url: "https://www.diegoude.nl/publicaties/oud-gouda/wielrijders-depot-gouda" },
  "commons.wielrijdersbank": { title: "‘Herdenkingsmonument Wielrijdersbank in Gouda’", by: "Wikimedia Commons", kind: "web", url: "https://commons.wikimedia.org/wiki/File:Herdenkingsmonument._%22Wielrijdersbank%22_in_Gouda.jpg" },
  "w.pille": wiki("Toon_Pille", "Toon Pille"),
  "zogouds.pille": { title: "‘Herdenkingssteen Toon Pille verdient plek met meer allure’", by: "ZoGouds", kind: "web", url: "https://zogouds.nl/nieuws/herdenkingssteen-toon-pille-verdient-plek-met-meer-allure" },
  "w.fietsen": wiki("Geschiedenis_van_het_fietsen_in_Nederland", "Geschiedenis van het fietsen in Nederland"),
  "oorlogsbronnen.fiets": { title: "Thema ‘Rijwielvordering’", by: "Oorlogsbronnen", kind: "web", url: "https://www.oorlogsbronnen.nl/thema/Rijwielvordering" },
  "oorlogsbronnen.radio": { title: "Thema ‘Radiotoestellen’", by: "Oorlogsbronnen", kind: "web", url: "https://www.oorlogsbronnen.nl/thema/Radiotoestellen" },
  "nos.radio": { title: "Bevrijdingsjaar: het inleveren van de radio", by: "NOS", kind: "web", url: "https://nos.nl/bevrijdingsjaar/bericht/2334060" },
  "zuivel.knipsels": { title: "Knipsels zuivel 1940–1945", by: "Zuivelhistorie Nederland", kind: "web", url: "https://zuivelhistorienederland.nl/_wp_pdf/MAP_1940-45-Zuivelhistorienederland-WOII-knipsels_2012-06-14.pdf" },
  "diegoude.kaasmarkt": { title: "‘Het ontstaan van de Goudse kaasmarkt’", by: "Historische Vereniging Die Goude", kind: "web", url: "https://www.diegoude.nl/publicaties/oud-gouda/ontstaan-goudse-kaasmarkt" },
  "pkn.stam": { title: "‘De ontwikkeling van de Goudse pijpenindustrie in de 20e eeuw’ (jaarboek 2020)", by: "R. Stam, Pijpelogische Kring Nederland", kind: "boek", url: "https://s9b788c95abb802be.jimcontent.com/download/version/1750508938/module/9467976876/name/PKN%20JB%202020%20%5Bcompressed%5D%20De%20ontwikkeling%20van%20de%20Goudse%20pijpenindustrie%20in%20de%2020e%20eeuw%2C%20in%20economisch%20perspectief%20-%20R%20Stam.pdf" },
  "w.winterhulp": wiki("Winterhulp_Nederland", "Winterhulp Nederland"),
  "samh.eenpan": { title: "Affiche Winterhulp, eenpansmaaltijd in zaal Kunstmin (inv.nr. 0037.127)", by: "Streekarchief Midden-Holland, via Wikimedia Commons", kind: "archief", url: "https://commons.wikimedia.org/wiki/File:Winterhulp_Eenpansmaaltijd.jpg" },
  "samh.boom": { title: "Affiche ‘Spaar deze boom’, maart 1945 (inv.nr. 0037.28)", by: "Streekarchief Midden-Holland, via Wikimedia Commons", kind: "archief", url: "https://commons.wikimedia.org/wiki/File:Spaar_deze_boom.jpg" },
  "samh.brandstof": { title: "Verbod op vaste brandstoffen, september 1944 (inv.nr. 0037.621)", by: "Streekarchief Midden-Holland, via Wikimedia Commons", kind: "archief", url: "https://commons.wikimedia.org/wiki/File:Verbod_om_vaste_brandstoffen_af_te_leveren,_te_gebruiken_of_te_vervoeren,_september_1944.jpg" },
  "samh.bonnen": { title: "Bekendmaking Distributiedienst Gouda, maart 1945 (inv.nr. 0037.374)", by: "Streekarchief Midden-Holland, via Wikimedia Commons", kind: "archief", url: "https://commons.wikimedia.org/wiki/File:Distributiedienst_Gouda.jpg" },
  "historiek.hongerwinter": { title: "‘Hongerwinter 1944-1945’", by: "Historiek", kind: "web", url: "https://historiek.net/hongerwinter-1944-1945-hongersnood/69273" },
  "samh.ac0037": { title: "Collectie oorlogsaffiches Gouda 1932–1949 (toegang 0037)", by: "Streekarchief Midden-Holland", kind: "archief", url: SAMH_SEARCH, catalog: true },
} as const satisfies Record<string, Ref>;

export type RefId = keyof typeof REFS;

export const REF_KINDS: { kind: RefKind; title: string }[] = [
  { kind: "archief", title: "Archieven" },
  { kind: "boek", title: "Boeken en artikelen" },
  { kind: "web", title: "Websites" },
];

/** The site a link leads to, for the "Je verlaat het spel even" notice. */
export const siteOf = (url: string) => new URL(url).hostname.replace(/^www\./, "");
