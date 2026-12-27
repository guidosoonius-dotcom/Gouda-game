/**
 * Every source the facts in `sources.ts` lean on, with a link where one exists (feedback point 3:
 * "klikbaar waar dat kan"). A fact names its sources in words (`Fact.source`) and points here with
 * `Fact.refs`; the source window and the list in "Over dit spel" show these as links.
 * Rules: only addresses that were opened or found while researching; a book or archive file that is
 * not online links to its catalogue entry (`catalog: true`: WorldCat or the archive's own search),
 * and a source with neither has no `url` and is shown as its full reference only.
 * The rule for "gecontroleerd" (docs/research/feitencontrole.md): two reliable sources by different makers say it.
 * `voicesOf` counts them; Wikipedia, a catalogue entry and a page nobody opened (`unopened`) never count.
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
  /** Found, but not opened in the check of December 2026 (blocked, refused, or offline): shown, never counted. Drop the flag once somebody has read it. */
  unopened?: boolean;
  /** Texts that lean on one another (one author, or a copy) share a voice and count once. Without it: `by`. */
  voice?: string;
}

const wiki = (page: string, title: string): Ref => ({ title, by: "Wikipedia", kind: "web", url: `https://nl.wikipedia.org/wiki/${page}` });
const worldcat = (query: string) => `https://search.worldcat.org/search?q=${encodeURIComponent(query)}`;
const SAMH_SEARCH = "https://samh.nl/archieven";
const GOUDE = "Historische Vereniging Die Goude";
const goude = (path: string, title: string, voice: string, by = GOUDE): Ref => ({ title, by, voice, kind: "web", url: `https://www.diegoude.nl/${path}/` });
const kroniek = (years: string, path: string): Ref => goude(`historie-gouda/${path}`, `‘Gouda ${years}, Kroniek van Gouda’`, "kroniek", `G. Kooijman, ${GOUDE}`);
const dbnl = (page: string, title: string, by: string, voice: string): Ref => ({ title, by: `${by}, via DBNL`, voice, kind: "boek", url: `https://www.dbnl.org/tekst/${page}` });
/** Chapters of one book: W. Denslagen, ‘Gouda’ (2001). */
const denslagen = (chapter: string, title: string): Ref => dbnl(`dens002goud01_01/dens002goud01_01_00${chapter}.php`, `Gouda (2001), ‘${title}’`, "W. Denslagen", "denslagen");
const vzm = (slug: string, title: string): Ref => ({ title: `Kennisbank: ‘${title}’`, by: "Verzetsmuseum", kind: "web", url: `https://www.verzetsmuseum.org/nl/kennisbank/${slug}` });
const comite = (page: string, title: string): Ref => ({ title, by: "Nationaal Comité 4 en 5 mei", kind: "web", url: `https://www.4en5mei.nl/oorlogsmonumenten/zoeken/${page}` });
const gouda4045 = (path: string, title: string): Ref => ({ title, by: "Gouda 40-45", kind: "web", url: `https://gouda4045.nl/${path}` });
const nos = (path: string, title: string): Ref => ({ title, by: "NOS", kind: "web", url: `https://nos.nl/${path}` });
/** The archive's own map of the war in the region. Each story leans on a book or an article: that author is the voice. */
const kaart = (path: string, title: string, voice: string): Ref => ({ title: `WO2 Midden-Holland op de kaart: ‘${title}’`, by: "Streekarchief Midden-Holland", voice, kind: "web", url: `https://www.wo2-middenholland.nl/${path}/pointofinterest/detail` });
const portaal = (slug: string, title: string): Ref => ({ title: `Tweedewereldoorlog.nl: ‘${title}’`, by: "Nationaal Comité 4 en 5 mei", kind: "web", url: `https://www.tweedewereldoorlog.nl/kennis/themas/alomvattend-karakter-conflict/dagelijks-leven/duitse-maatregelen/${slug}/` });
const register = (nr: string, address: string): Ref => ({ title: address, by: "Rijksdienst voor het Cultureel Erfgoed, monumentenregister", voice: "monumentenregister", kind: "web", url: `https://monumentenregister.cultureelerfgoed.nl/monumenten/${nr}` });

export const REFS = {
  // Archives
  "samh.0196": { title: "Collectie 0196, inventaris", by: "Streekarchief Midden-Holland", kind: "archief", url: "https://samh.nl/images/archives/pdf/0196.ead.pdf", unopened: true },
  "samh.0200": { title: "Collectie varia (0200), inventaris; inv.nr. 307", by: "Streekarchief Midden-Holland", kind: "archief", url: "https://samh.nl/images/archives/pdf/0200.ead.pdf", unopened: true },
  "samh.0198": { title: "Archief van de Ortskommandantur Gouda 1940–1945 (toegang 198)", by: "Streekarchief Midden-Holland", kind: "archief", url: SAMH_SEARCH, catalog: true },
  "samh.ac307": { title: "Luchtbeschermingsdienst Gouda (Ac 307)", by: "Streekarchief Midden-Holland", kind: "archief", url: SAMH_SEARCH, catalog: true },
  "gha.0398": { title: "Toegang 0398 (inventaris)", by: "Groene Hart Archieven", kind: "archief" },
  oranjehotel: { title: "Digitaal Namenregister: K.F.O. James", by: "Oranjehotel", kind: "archief", url: "https://digitaalmonument.oranjehotel.org/nl/person/99990156/karel-frederik-otto-james/" },
  "na.hongerwinter": { title: "Verhalenarchief: ‘Hongerwinter in Gouda’", by: "Nationaal Archief", kind: "archief", url: "https://www.nationaalarchief.nl/beleven/verhalenarchief/hongerwinter-in-gouda" },

  // Books, theses and articles
  "boek.vandam": { title: "Gouda in de Tweede Wereldoorlog (2006)", by: "M.J. van Dam", kind: "boek", url: worldcat("Van Dam Gouda in de Tweede Wereldoorlog"), catalog: true, voice: "van dam" },
  "vandam.inkijk": { title: "Gouda in de Tweede Wereldoorlog (2006): de inhoudsopgave en de eerste 28 bladzijden", by: "M.J. van Dam, via Boekhandel Smit", kind: "boek", url: "https://www.boekhandelsmit.nl/pdf/pip7r/9789059721142/gouda-in-de-tweede-wereldoorlog-inkijkexemplaar.pdf?ref=1", voice: "van dam" },
  "reaseuro.gouda": { title: "‘Vooronderzoek Revitalisering gemeente Gouda: CE-bodembelastingkaart’ (2011): alle bommen op Gouda, met de politierapporten", by: "REASeuro", kind: "boek", url: "https://www.odmh.nl/publish/pages/1119/vooronderzoek_conventionele_explosieven_gouda.pdf" },
  "expload.kavel5": { title: "‘Stationsgebied Gouda, kavel 5’: onderzoek naar explosieven (2018)", by: "Expload", kind: "boek", url: "https://www.ruimtelijkeplannen.nl/documents/NL.IMRO.0513.BPHotelkavel-DF01/b_NL.IMRO.0513.BPHotelkavel-DF01_tb16.pdf" },
  // leans on two articles by T. de Kruijf (its note 2), so it shares a voice with that lecture
  "raap.tankval": { title: "‘Een tankval van de Vordere Wasserstellung’ (RAAP-notitie 3798, 2011)", by: "R.S. Kok e.a., RAAP", voice: "de kruijf", kind: "boek", url: "https://www.ruimtelijkeplannen.nl/documents/NL.IMRO.0627.HospiceWveen-0401/b_NL.IMRO.0627.HospiceWveen-0401_tb3.pdf" },
  "boek.sijes": { title: "De razzia van Rotterdam (RIOD, 1951)", by: "B.A. Sijes", kind: "boek", url: worldcat("Sijes De razzia van Rotterdam"), catalog: true },
  "boek.kooistra": { title: "Bommen op Gouda (2021)", by: "E. Kooistra", kind: "boek", url: worldcat("Kooistra Bommen op Gouda"), catalog: true, voice: "kooistra" },
  "boek.winkel": { title: "De Ondergrondse Pers 1940–1945 (3e druk, 1989)", by: "L.E. Winkel, via Wikimedia Commons", kind: "boek", url: "https://upload.wikimedia.org/wikipedia/commons/2/23/PDF_of_De_Ondergrondse_Pers_1940-1945_-_derde_druk_-_1989.pdf" },
  "boek.glaudemans": { title: "De Jeruzalemkapel in Gouda (1998)", by: "R. Glaudemans e.a.", kind: "boek", url: worldcat("De Jeruzalemkapel in Gouda"), catalog: true },
  "boek.dejong4": { title: "Het Koninkrijk der Nederlanden in de Tweede Wereldoorlog, deel 4", by: "L. de Jong (NIOD)", kind: "boek", url: "https://www.niod.nl/nl/publicaties/het-koninkrijk-der-nederlanden-in-de-tweede-wereldoorlog", unopened: true },
  "boek.vaandrager": dbnl("dens002goud01_01/dens002goud01_01_0012.php", "Gouda (2001), ‘De gebrandschilderde glazen in de Sint Janskerk’", "G.J. Vaandrager", "vaandrager"),
  "denslagen.motte": denslagen("04", "De motte"),
  "denslagen.water": denslagen("08", "De waterstaat"),
  "denslagen.poorten": denslagen("10", "De verdedigingswerken"),
  "denslagen.kapellen": denslagen("13", "Kapellen, gasthuizen en andere instellingen van liefdadigheid"),
  "denslagen.gebouwen": denslagen("15", "Bijzondere gebouwen"),
  "denslagen.ruimte": denslagen("18", "Ruimtelijke veranderingen"),
  "denslagen.weeshuis": denslagen("21", "Nieuwe instellingen in de voormalige kloosters"),
  "denslagen.waag": denslagen("22", "Bijzondere gebouwen en hofjes"),
  "denslagen.wandeling": denslagen("26", "Ruimtelijke en architectonische veranderingen binnen de singels"),
  "boek.stenvert": { title: "Monumenten in Nederland. Zuid-Holland (2004), Gouda", by: "R. Stenvert e.a., via DBNL", voice: "stenvert", kind: "boek", url: "https://www.dbnl.org/tekst/sten009monu10_01/sten009monu10_01_0043.php" },
  "boek.dezwarte": { title: "The Hunger Winter (proefschrift, 2018)", by: "I.J.J. de Zwarte, UvA", kind: "boek", url: "https://pure.uva.nl/ws/files/21698086/Thesis.pdf", unopened: true },
  "boek.bakker": { title: "Landoorlogreglement en Aanwijzingen", by: "R. Bakker, Verbum", kind: "boek", url: "https://verbum.nl/wp-content/uploads/2020/03/Side-boekje_Landoorlogreglement-en-Aanwijzingen.pdf", unopened: true },
  "tidinge.2016": { title: "Tidinge 2016 nr. 2: ‘De aankomst van de bevrijders in Gouda’", by: "E. Kooistra, Die Goude", voice: "kooistra", kind: "boek", url: "https://www.diegoude.nl/jaargang-34-n-2-2016" },
  "tidinge.2025": { title: "Tidinge 2025 nr. 2", by: "Die Goude", kind: "boek", url: "https://www.diegoude.nl/tidinge-2025-nr-2-jaargang-43" },
  "diegoude.nieuwsbrief140": { title: "Nieuwsbrief 140 (oktober 2024)", by: "Die Goude", kind: "boek", url: "https://www.diegoude.nl/wp-content/uploads/2024/10/Nieuwsbrief-nr.140-oktober-2024-bronbestand.pdf" },
  "ad.bonera": { title: "‘Chocoladefabriek Bonera in Gouda speelde een bijzondere rol tijdens de Tweede Wereldoorlog’", by: "AD", kind: "boek" },

  // Websites
  "w.sintjan": wiki("Sint-Janskerk_(Gouda)", "Sint-Janskerk (Gouda)"),
  "rce.16785": register("16785", "Lage Gouwe 30, 2801 LG te Gouda"),
  "w.molens": wiki("Molens_in_Gouda", "Molens in Gouda"),
  "w.zalm": wiki("De_Zalm_(Gouda)", "De Zalm (Gouda)"),
  "w.kaarsen": wiki("Stearine_Kaarsenfabriek_(Gouda)", "Stearine Kaarsenfabriek (Gouda)"),
  "w.jodanboys": wiki("CVV_De_Jodan_Boys", "CVV De Jodan Boys"),
  "w.station": { title: "Gouda railway station", by: "Wikipedia (Engels)", kind: "web", url: "https://en.wikipedia.org/wiki/Gouda_railway_station" },
  ngv: { title: "‘The Interior of St Janskerk at Gouda’", by: "National Gallery of Victoria", kind: "web", url: "https://www.ngv.vic.gov.au/essay/the-interior-of-st-janskerk-at-gouda-by-hendrick-cornelisz-van-der-vliet" },
  "canon.glazen": { title: "‘Goudse glazen in WOII’", by: "Canon van Nederland", voice: "canon", kind: "web", url: "https://www.canonvannederland.nl/nl/page/105957/goudse-glazen-in-woii" },
  "canon.gouda": { title: "Canon van Gouda: ‘Tweede Wereldoorlog’", by: "Canon van Nederland", voice: "canon", kind: "web", url: "https://www.canonvannederland.nl/nl/page/441133/tweede-wereldoorlog" },
  "rce.klokken": { title: "‘Parels uit het depot: De klokkenvordering in Nederland (1942-1943)’", by: "Rijksdienst voor het Cultureel Erfgoed", kind: "web", url: "https://www.cultureelerfgoed.nl/actueel/weblogs/bibliotheek/2026/parels-uit-het-depot-klokkenvordering" },
  "diegoude.bommen": { title: "‘Bommen op Gouda’ (lezing Erik Kooistra, 2018)", by: GOUDE, voice: "kooistra", kind: "web", url: "https://www.diegoude.nl/2018-11-26-bommen-op-gouda" },
  "diegoude.kroniek": kroniek("1901–1965", "gouda-1901-1965"),
  "diegoude.bioscopen": { title: "‘Gouda, stad van bioscopen’", by: GOUDE, voice: "oud gouda", kind: "web", url: "https://www.diegoude.nl/publicaties/oud-gouda/gouda-stad-van-bioscopen" },
  "diegoude.grachten": { title: "‘Verdwenen grachten’", by: `E. Kooistra, ${GOUDE}`, voice: "kooistra", kind: "web", url: "https://www.diegoude.nl/publicaties/oud-gouda/verdwenen-grachten" },
  "diegoude.jozef": goude("publicaties/oud-gouda/sint-jozefziekenhuis", "‘Het Sint Jozefziekenhuis’", "oud gouda"),
  "gouda4045.jozef": { title: "‘Bombardement Sint Jozef Paviljoen’", by: "Gouda 40-45", kind: "web", url: "https://gouda4045.nl/lijst/bombardement-sint-jozef-paviljoen" },
  "gouda4045.monumenten": { title: "‘Oorlogsmonumenten in Gouda’", by: "Gouda 40-45", kind: "web", url: "https://gouda4045.nl/oorlogsmonumenten-in-gouda" },
  gouda4045: { title: "Werkgroep Goudse oorlogsslachtoffers", by: "Gouda 40-45", kind: "web", url: "https://gouda4045.nl" },
  "4en5mei.jozef": { title: "Plaquette bombardement Sint Josefpaviljoen", by: "Nationaal Comité 4 en 5 mei", kind: "web", url: "https://www.4en5mei.nl/oorlogsmonumenten/zoeken/4405/gouda-plaquette-bombardement-sint-josefpaviljoen" },
  "4en5mei.glas": { title: "‘Gouda, Bevrijdingsglas’", by: "Nationaal Comité 4 en 5 mei", kind: "web", url: "https://www.4en5mei.nl/oorlogsmonumenten/zoeken/707/gouda-bevrijdingsglas" },
  joodserfgoed: { title: "Gouda", by: "Joods Erfgoed Rotterdam", kind: "web", url: "https://www.joodserfgoedrotterdam.nl/gouda" },
  niw: { title: "‘Wandelen in de mediene: Gouda’s glorie’", by: "NIW", kind: "web", url: "https://niw.nl/wandelen-in-de-mediene-goudas-glorie-555" },
  // one sentence (the Torah scrolls) is word for word the same on the site of the Metaheerhuis: one voice
  jck: { title: "Joodse gemeenten: Gouda", by: "Joods Cultureel Kwartier", voice: "Stichting Gouds Metaheerhuis", kind: "web", url: "https://jck.nl/joodse-gemeenten/gouda" },
  "annefrank.verboden": { title: "‘Verboden voor Joden’ (tijdlijn)", by: "Anne Frank Stichting", kind: "web", url: "https://www.annefrank.org/nl/timeline/219/verboden-voor-joden" },
  veggouda: { title: "Turfmarkt (voormalige synagoge)", by: "veggouda.nl", kind: "web", url: "https://veggouda.nl/turfmarkt", unopened: true },
  "vzm.bestuur": { title: "Kennisbank: ‘Duits bestuur’", by: "Verzetsmuseum", kind: "web", url: "https://www.verzetsmuseum.org/nl/kennisbank/bestuur" },
  "vzm.schaarste": { title: "Kennisbank: ‘Schaarste’", by: "Verzetsmuseum", kind: "web", url: "https://www.verzetsmuseum.org/nl/kennisbank/schaarste-2" },
  "vzm.hongerwinter": { title: "Kennisbank: ‘De Hongerwinter’", by: "Verzetsmuseum", kind: "web", url: "https://www.verzetsmuseum.org/nl/kennisbank/hongerwinter-1" },
  "vzm.spoorwegstaking": { title: "Kennisbank: ‘Spoorwegstaking’", by: "Verzetsmuseum", kind: "web", url: "https://www.verzetsmuseum.org/nl/kennisbank/spoorwegstaking" },
  "vzm.arbeidsinzet": { title: "Kennisbank: ‘Arbeidsinzet’", by: "Verzetsmuseum", kind: "web", url: "https://www.verzetsmuseum.org/nl/kennisbank/arbeidsinzet" },
  anderetijden: { title: "‘Geschenk uit de hemel: de mythe van het Zweeds wittebrood’", by: "Andere Tijden", voice: "andere tijden", kind: "web", url: "https://anderetijden.nl/aflevering/391/Geschenk-uit-de-hemel-de-mythe-van-het-Zweeds-wittebrood" },
  geschiedenislokaal: { title: "‘Zweedse wittebrood in Gouda (1945)’", by: "Geschiedenislokaal Midden-Holland", kind: "web", url: "https://geschiedenislokaalmiddenholland.nl/bronnen/zweedse-wittebrood-in-gouda-1945", unopened: true },
  "rotterdam.razzia": { title: "‘De razzia’", by: "Stadsarchief Rotterdam", kind: "web", url: "https://stadsarchief.rotterdam.nl/de-razzia", unopened: true },
  tourismutrecht: { title: "‘Een andere kijk op het station’", by: "Tourism Utrecht", kind: "web", url: "https://www.tourismutrecht.nl/een-andere-kijk-op-het-station-een-bommenregen-op-het-station" },
  tracesofwar: { title: "‘Granaatinslagen NS-station Gouda’", by: "TracesOfWar", kind: "web", url: "https://www.tracesofwar.nl/sights/2915/Granaatinslagen-NS-station-Gouda.htm", unopened: true },
  "gd.verhoeve": { title: "‘Toespraak van Goudse burgemeester Pieter Verhoeve op 4 mei’", by: "Gouds Dagblad", kind: "web", url: "https://goudsdagblad.nl/lokaal/toespraak-van-goudse-burgemeester-pieter-verhoeve-op-4-mei" },
  "zogouds.klok": { title: "‘Originele fabrieksklok terug bij voormalige Bonerafabriek’", by: "ZoGouds", kind: "web", url: "https://zogouds.nl/nieuws/originele-fabrieksklok-terug-bij-voormalige-bonerafabriek" },
  "goudsepost.klok": { title: "‘Originele fabrieksklok terug bij voormalige Bonerafabriek’", by: "Goudse Post", voice: "ZoGouds", kind: "web", url: "https://www.goudsepost.nl/nieuws/nieuws/441130/originele-fabrieksklok-terug-bij-voormalige-bonerafabriek-wer", unopened: true },
  "indebuurt.bonera": { title: "‘Wist je dat… er aan de Lage Gouwe vroeger een chocoladefabriek zat?’", by: "indebuurt Gouda", kind: "web", url: "https://indebuurt.nl/gouda/toen-in/bonera-gouda~85458", unopened: true },
  "knmi.koudegolf": { title: "‘Koudegolf’", by: "KNMI", kind: "web", url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/koudegolf" },
  knvb: { title: "Spreekbeurtpakket ‘Voetbal’", by: "KNVB", kind: "web", url: "https://knvb.nl/downloads/sites/bestand/knvb/22873/spreekbeurtpakket-voetbal-knvb", unopened: true },
  goudakaarsen: { title: "‘Historie’", by: "Gouda Kaarsen", kind: "web", url: "https://www.goudakaarsen.nl/over-gouda/historie" },
  roeienzeil: { title: "‘Vereniging’", by: "Roei- en Zeilvereniging Gouda", kind: "web", url: "https://www.roeienzeil.nl/vereniging" },
  elfhoeven: { title: "‘Historie’", by: "Zeilvereniging Elfhoeven", kind: "web", url: "https://www.elfhoeven.nl/historie" },
  vvv: { title: "‘Het oude Stadhuis’", by: "VVV Gouda", kind: "web", url: "https://welkomingouda.nl/locaties/het-oude-stadhuis-gouda" },
  "vvv.sintjan": { title: "‘Sint-Janskerk’", by: "VVV Gouda", kind: "web", url: "https://welkomingouda.nl/locaties/sint-janskerk" },
  sintjan: { title: "Sint-Jan Gouda", by: "Sint-Janskerk Gouda", kind: "web", url: "https://sintjan.com" },
  "omd.tolhuis": { title: "‘Tolhuis’", by: "Open Monumentendag", kind: "web", url: "https://www.openmonumentendag.nl/monument/tolhuis-5" },

  // Sporen and Gewoon leven, December 2026 (docs/research/sporen-gewoon.md)
  "metaheerhuis.monumenten": { title: "‘Joodse monumenten in Gouda’", by: "Stichting Gouds Metaheerhuis", kind: "web", url: "https://www.goudsmetaheerhuis.nl/joodse-monumenten-in-gouda" },
  "metaheerhuis.weerzien": { title: "‘Weerzien: in hun namen keren zij weer’", by: "Stichting Gouds Metaheerhuis", kind: "web", url: "https://www.goudsmetaheerhuis.nl/weerzien-in-hun-namen-keren-zij-weer" },
  "metaheerhuis.bezetting": { title: "‘Bezetting WOII’", by: "Stichting Gouds Metaheerhuis", kind: "web", url: "https://www.goudsmetaheerhuis.nl/bezetting-woii" },
  "metaheerhuis.austeiczer": { title: "‘Verhaal van Basia Austeiczer-Udler en haar dochter Bert(h)a’", by: "Stichting Gouds Metaheerhuis", kind: "web", url: "https://www.goudsmetaheerhuis.nl/verhaal-van-basia-austeiczer-udler-en-haar-dochter-bertha" },
  "metaheerhuis.route10": { title: "‘Stolpersteine route 10: Oosthaven 31’", by: "Stichting Gouds Metaheerhuis", kind: "web", url: "https://www.goudsmetaheerhuis.nl/stolpersteine-route-10-oosthaven-31" },
  "joodsmonument.huis": { title: "‘Centraal Israëlitisch Oude Mannen- en Vrouwenhuis’, met alle bewoners", by: "Joods Monument", kind: "web", url: "https://www.joodsmonument.nl/nl/page/45346/centraal-israelitisch-oude-mannen-en-vrouwenhuis" },
  "joodsmonument.cetin": { title: "‘Over het Israëlitisch Oude Mannen- en Vrouwenhuis’", by: "Joods Monument", kind: "web", url: "https://www.joodsmonument.nl/nl/page/668917/over-het-isra%C3%ABlitisch-oude-mannen--en-vrouwenhuis" },
  // written by the maker of the walking route of the Metaheerhuis: one voice
  "stolpersteine.guide": { title: "Oosthaven 31", by: "Stolpersteine Guide", voice: "Stichting Gouds Metaheerhuis", kind: "web", url: "https://stolpersteine-guide.de/de/biografie/4025/oosthaven-31" },
  "zogouds.stolpersteine": { title: "‘Gunter Demnig plaatst laatste twee van in totaal 389 Stolpersteine’", by: "ZoGouds", kind: "web", url: "https://zogouds.nl/nieuws/gunter-demnig-plaatst-laatste-twee-van-in-totaal-389-stolpersteine" },
  "4en5mei.sintjoris": { title: "‘Gouda, Sint Joris en de draak’", by: "Nationaal Comité 4 en 5 mei", kind: "web", url: "https://www.4en5mei.nl/oorlogsmonumenten/zoeken/697/gouda-sint-joris-en-de-draak" },
  "vanberkel.sintjoris": { title: "‘Oswald Wenckebach: Sint Joris en de draak’", by: "Van Berkel Beelden", kind: "web", url: "https://vanberkelbeelden.pictures/beeldhouwers/s-z/oswald-wenckebach/sint-joris-en-de-draak" },
  "tow.sintjoris": { title: "‘Memorial Sint Joris en de Draak, Old Town Hall Gouda’", by: "TracesOfWar", kind: "web", url: "https://www.tracesofwar.com/sights/1483/Memorial-Sint-Joris-en-de-Draak-Old-Town-Hall-Gouda.htm", unopened: true },
  "indebuurt.bank": { title: "‘Mysterie opgelost: dit is het verhaal achter het bankje bij molen ’t Slot’", by: "indebuurt Gouda", voice: "kooistra", kind: "web", url: "https://indebuurt.nl/gouda/toen-in/mysterie-opgelost-dit-is-het-verhaal-achter-het-bankje-bij-molen-t-slot~158584", unopened: true },
  explosieven: { title: "‘Ontplofbare oorlogsresten’", by: "Omgevingsdienst Midden-Holland", kind: "web", url: "https://www.odmh.nl/thema/bodem-archeologie/ontplofbare/" },
  "diegoude.wielrijders": { title: "‘Militairen in Gouda: het Wielrijders-depot’", by: `E. Kooistra, ${GOUDE}`, voice: "kooistra", kind: "web", url: "https://www.diegoude.nl/publicaties/oud-gouda/wielrijders-depot-gouda" },
  "commons.wielrijdersbank": { title: "‘Herdenkingsmonument Wielrijdersbank in Gouda’", by: "Wikimedia Commons", kind: "web", url: "https://commons.wikimedia.org/wiki/File:Herdenkingsmonument._%22Wielrijdersbank%22_in_Gouda.jpg", unopened: true },
  "w.pille": wiki("Toon_Pille", "Toon Pille"),
  "zogouds.pille": { title: "‘Herdenkingssteen Toon Pille verdient plek met meer allure’", by: "ZoGouds", kind: "web", url: "https://zogouds.nl/nieuws/herdenkingssteen-toon-pille-verdient-plek-met-meer-allure" },
  "w.fietsen": wiki("Geschiedenis_van_het_fietsen_in_Nederland", "Geschiedenis van het fietsen in Nederland"),
  "nos.radio": { title: "Bevrijdingsjaar: het inleveren van de radio", by: "NOS", kind: "web", url: "https://nos.nl/bevrijdingsjaar/bericht/2334060" },
  "zuivel.knipsels": { title: "Knipsels zuivel 1940–1945", by: "Zuivelhistorie Nederland", kind: "web", url: "https://zuivelhistorienederland.nl/_wp_pdf/MAP_1940-45-Zuivelhistorienederland-WOII-knipsels_2012-06-14.pdf" },
  "diegoude.kaasmarkt": { title: "‘Het ontstaan van de Goudse kaasmarkt’", by: `E. Kooistra, ${GOUDE}`, voice: "kooistra", kind: "web", url: "https://www.diegoude.nl/publicaties/oud-gouda/ontstaan-goudse-kaasmarkt" },
  "pkn.stam": { title: "‘De ontwikkeling van de Goudse pijpenindustrie in de 20e eeuw’ (jaarboek 2020)", by: "R. Stam, Pijpelogische Kring Nederland", kind: "boek", url: "https://s9b788c95abb802be.jimcontent.com/download/version/1750508938/module/9467976876/name/PKN%20JB%202020%20%5Bcompressed%5D%20De%20ontwikkeling%20van%20de%20Goudse%20pijpenindustrie%20in%20de%2020e%20eeuw%2C%20in%20economisch%20perspectief%20-%20R%20Stam.pdf" },
  "w.winterhulp": wiki("Winterhulp_Nederland", "Winterhulp Nederland"),
  "samh.eenpan": { title: "Affiche Winterhulp, eenpansmaaltijd in zaal Kunstmin (inv.nr. 0037.127)", by: "Streekarchief Midden-Holland, via Wikimedia Commons", kind: "archief", url: "https://commons.wikimedia.org/wiki/File:Winterhulp_Eenpansmaaltijd.jpg", unopened: true },
  "samh.boom": { title: "Affiche ‘Spaar deze boom’, maart 1945 (inv.nr. 0037.28)", by: "Streekarchief Midden-Holland, via Wikimedia Commons", kind: "archief", url: "https://commons.wikimedia.org/wiki/File:Spaar_deze_boom.jpg", unopened: true },
  "samh.brandstof": { title: "Verbod op vaste brandstoffen, september 1944 (inv.nr. 0037.621)", by: "Streekarchief Midden-Holland, via Wikimedia Commons", kind: "archief", url: "https://commons.wikimedia.org/wiki/File:Verbod_om_vaste_brandstoffen_af_te_leveren,_te_gebruiken_of_te_vervoeren,_september_1944.jpg", unopened: true },
  "samh.bonnen": { title: "Bekendmaking Distributiedienst Gouda, maart 1945 (inv.nr. 0037.374)", by: "Streekarchief Midden-Holland, via Wikimedia Commons", kind: "archief", url: "https://commons.wikimedia.org/wiki/File:Distributiedienst_Gouda.jpg", unopened: true },
  "historiek.hongerwinter": { title: "‘Hongerwinter 1944-1945’", by: "Historiek", kind: "web", url: "https://historiek.net/hongerwinter-1944-1945-hongersnood/69273", unopened: true },
  // The fact check of December 2026 (docs/research/feitencontrole.md)
  "diegoude.1400": kroniek("1401–1500", "gouda-1401-1500"),
  "diegoude.1500": kroniek("1501–1600", "gouda-1501-1600"),
  "diegoude.1600": kroniek("1601–1700", "gouda-1601-1700"),
  "diegoude.1700": kroniek("1701–1800", "gouda-1701-1800"),
  "diegoude.1800": kroniek("1801–1900", "gouda-1801-1900"),
  "diegoude.1966": kroniek("1966–2000", "gouda-1966-2000"),
  "diegoude.2001": kroniek("2001–heden", "gouda-2001-heden"),
  "diegoude.itterzon": goude("publicaties/uitgaven/gouda-zeven-eeuwen-stad/gouda-en-de-joden", "‘Gouda en de Joden’ (1972)", "itterzon", `H.C. van Itterzon, ${GOUDE}`),
  "diegoude.weeshuis": goude("publicaties/uitgaven/gouda-zeven-eeuwen-stad/weeshuis", "‘Het Verenigd Wees- en Aalmoezeniershuis te Gouda 1495–1948’ (1972)", "geselschap", `J.E.J. Geselschap, ${GOUDE}`),
  "diegoude.burgemeesters": goude("publicaties/uitgaven/burgemeesters-van-gouda/burgemeesters", "‘Negenentwintig burgemeesters en hun portretten’ (1963)", "burgemeestersboek"),
  "diegoude.sintjan": goude("historie-gouda/sint-janskerk", "‘De Sint-Janskerk in Gouda’ (naar B. van den Berg, 2008)", "van den berg"),
  "diegoude.stadhuis": goude("publicaties/uitgaven/zevende-verzameling-bijdragen/geschiedenis-stadhuis", "‘Het stadhuis: de geschiedenis van het gebouw en zijn voorgangers’", "stadhuisboek"),
  "diegoude.bekend": goude("historie-gouda/bekende-gouwenaars", "‘Bekende Gouwenaars’", "bekende gouwenaars"),
  "diegoude.stolpersteine": goude("publicaties/oud-gouda/stolpersteine-joodse-begraafplaatsen-gouda", "‘Stolpersteine en Joodse begraafplaatsen in Gouda’", "oud gouda"),
  "diegoude.poezie": goude("publicaties/oud-gouda/straatpoezie-in-gouda", "‘Straatpoëzie in Gouda’", "oud gouda"),
  "diegoude.veerstal": goude("publicaties/oud-gouda/stad-aan-de-rivier-veerstal", "‘Stad aan de rivier: een veranderend stadsbeeld’", "breedveld", `H. Breedveld, ${GOUDE}`),
  "diegoude.waterlinie": goude("2007-03-05-van-hollandse-waterlinie-naar-duitse-verdedigingslinie", "‘Van Hollandse waterlinie naar Duitse verdedigingslinie’ (lezing T. de Kruijf, 2007)", "de kruijf"),
  "diegoude.nieuwsbrief143": goude("nr-143-april-2025", "Nieuwsbrief 143 (april 2025)", "tidinge 2025"),
  "diegoude.politie": goude("2024-11-25-meeste-agenten-probeerden-er-het-beste-van-te-maken", "‘Meeste agenten probeerden er het beste van te maken’, over de Goudse politie in de oorlog", "van der wal", `Lezing van Ronald van der Wal, ${GOUDE}`),
  "bmgn.winkelman": dbnl("_bij005199001_01/_bij005199001_01_0013.php", "‘Generaal Winkelman, secretaris-generaal Hirschfeld en de Duitse bezettingspolitiek in mei-juni 1940’, BMGN 105 (1990)", "J.Th.M. Houwink ten Cate", "houwink ten cate"),
  "diegoude.nieuwsbrief144": goude("nr-144-juni-2025", "Nieuwsbrief 144 (juni 2025), ‘54 Goudse oorlogsgevangenen en een schrijvende dominee’", "beukema", `Naar een lezing van Peter Beukema, ${GOUDE}`),
  // the decision on the street name quotes the obituary in Trouw (2011) in full, and newsletter 145 follows it: one voice
  "gemeenteblad.sierink": { title: "Gemeenteblad 2022, nr. 494120: het besluit over de Hannie Sierinkstraat, met het bericht uit Trouw", by: "Gemeente Gouda", voice: "trouw", kind: "boek", url: "https://repository.officiele-overheidspublicaties.nl/officielepublicaties/gmb/2022/gmb-2022-494120/1/pdf/gmb-2022-494120.pdf" },
  "diegoude.nieuwsbrief145": goude("nr-145-september-2025", "Nieuwsbrief 145 (september 2025), over de koerierster Hannie Sierink", "trouw"),
  "diegoude.nieuwsbrief146": goude("nr-146-oktober-2025", "Nieuwsbrief 146 (oktober 2025), over het Teixeira de Mattoshof achter Oosthaven 31", "nieuwsbrief 146"),
  "diegoude.nieuwsbrief149": goude("nr-149-april-2026", "Nieuwsbrief 149 (april 2026), over ‘Hier woonden 2’ en de laatste 131 Stolpersteine", "nieuwsbrief 149"),
  "diegoude.nieuwsbrief150": goude("nr-150-juni-2026", "Nieuwsbrief 150 (juni 2026), ‘Onderduiken in de Joubertstraat’", "beukema", `Naar een lezing van Peter Beukema, ${GOUDE}`),
  "boek.presser": dbnl("pres003onde01_01/", "Ondergang. De vervolging en verdelging van het Nederlandse jodendom 1940–1945 (1965)", "J. Presser", "presser"),
  "boek.dagboek": dbnl("sjen001dagb01_01/", "Dagboekfragmenten 1940–1945 (1954)", "Rijksinstituut voor Oorlogsdocumentatie", "dagboekfragmenten"),
  "boek.monumentenzorg": dbnl("_jaa030199501_01/", "Jaarboek Monumentenzorg 1995. Monumenten en oorlogstijd", "Rijksdienst voor de Monumentenzorg", "jaarboek monumentenzorg"),
  "boek.vroman": dbnl("salv007vrom01_01/salv007vrom01_01_0013.php", "Het Vroman-effect (1990), levensloop van Leo Vroman", "B. Peperkamp en M. Salverda", "peperkamp"),
  "boek.klemann99": dbnl("_bij005199901_01/", "‘Belangrijke gebeurtenissen vonden niet plaats… De Nederlandse industrie 1938–1948’, BMGN 114 (1999)", "H.A.M. Klemann", "klemann"),
  "gids.staking": dbnl("_gid001195501_01/", "‘De Nederlandse regering in Londen en de spoorwegstaking’, De Gids (1955)", "C.L.W. Fock", "fock"),
  "boek.klemann": dbnl("_bij005200001_01/", "‘De zwarte markt in voedingswaren 1940–1948’, BMGN 115 (2000)", "H.A.M. Klemann", "klemann"),
  "4en5mei.poortje": comite("705/gouda-het-joodse-poortje/", "‘Gouda, Het Joodse Poortje’"),
  "4en5mei.pille": comite("706/gouda-monument-voor-toon-pille/", "‘Gouda, monument voor Toon Pille’"),
  "4en5mei.metaheerhuis": comite("4134/gouda-gedenkplaats-joodse-stadgenoten-1940-1945/", "‘Gouda, Gouds Metaheerhuis’"),
  "gouda4045.lijst": gouda4045("lijst/", "Lijst van alle Goudse slachtoffers"),
  "gouda4045.driel": gouda4045("lijst/hendrik-van-driel/", "‘Hendrik van Driel’"),
  "gouda4045.laan": gouda4045("lijst/johanna-antonia-van-der-laan/", "‘Johanna Antonia van der Laan’"),
  "gouda4045.kleinherenbrink": gouda4045("lijst/wilhelmus-kleinherenbrink/", "‘Wilhelmus (Wimpie) Kleinherenbrink’"),
  "gouda4045.dercksen": gouda4045("lijst/willem-johannes-dercksen-sr/", "‘Willem Johannes Dercksen sr.’"),
  "vzm.inval": vzm("inval", "Bombardementen in Nederland"),
  "vzm.lucht": vzm("verduistering-en-luchtbescherming", "Verduistering en luchtbescherming"),
  "vzm.dwangarbeid": vzm("dwangarbeid", "Dwangarbeid"),
  "vzm.illegalepers": vzm("illegale-pers", "Illegale pers"),
  "vzm.koeriers": vzm("legale-en-illegale-pers", "Legale en illegale pers"),
  "vzm.radio": vzm("inlevering-radio-s", "Inlevering radio’s"),
  "vzm.vorderingen": vzm("vorderingen", "Vorderingen"),
  "vzm.winterhulp": vzm("winterhulp", "Winterhulp"),
  "vzm.voetbal": vzm("voetbal-gaat-door", "Voetbal gaat door"),
  "vzm.lolkp": vzm("lo-en-lkp", "Onderduik(hulp)"),
  "vzm.voedsel": vzm("1945-voedsel-uit-de-lucht", "1945: voedsel uit de lucht"),
  "vzm.propaganda": vzm("duitse-propaganda", "Duitse propaganda"),
  "vzm.cultuur": vzm("cultuur", "Cultuur"),
  "vn.bioscoop": dbnl("_vri013boek10_01/_vri013boek10_01_0190.php", "‘De bioscoop in de oorlog’ (1990), over het boek van Thomas Leeflang", "Vrij Nederland", "vrij nederland"),
  "anderetijden.rembrandt": { title: "‘Rembrandt in de oorlog’", by: "Andere Tijden", voice: "andere tijden", kind: "web", url: "https://anderetijden.nl/aflevering/397/Rembrandt-in-de-oorlog" },
  "anderetijden.elfsteden": { title: "‘100 jaar Elfstedentocht’", by: "Andere Tijden", voice: "andere tijden", kind: "web", url: "https://anderetijden.nl/programma/1/Andere-Tijden/aflevering/290/100-jaar-Elfstedentocht" },
  "nos.elfsteden40": nos("video/2505046-nieuwe-beelden-vertoond-van-de-elfstedentocht", "‘Nieuwe beelden vertoond van de Elfstedentocht’ (onder meer 1940)"),
  "nos.elfsteden41": nos("artikel/246625-beelden-elfstedentocht-1941-te-zien", "‘Beelden Elfstedentocht 1941 te zien’"),
  "nos.elfsteden42": nos("artikel/2505358-huldiging-vrouwelijke-winnaars-te-zien-op-nieuwe-beelden-elfstedentocht-1942", "‘Huldiging vrouwelijke winnaars te zien op nieuwe beelden Elfstedentocht 1942’"),
  "nos.kou": nos("artikel/337214-22-9-graden-vorst-in-lelystad", "‘22,9 graden vorst in Lelystad’ (met het record van 1942)"),
  "nos.noodtoestand": nos("bevrijdingsjaar/bericht/2300030", "Bevrijdingsjaar: ‘Seyss-Inquart kondigt noodtoestand af, samenscholingen verboden’"),
  "nos.bomen": nos("bevrijdingsjaar/bericht/2328779", "Bevrijdingsjaar: ‘Boomloos en smerig: Amsterdam een ruïne’"),
  "nh.fietsen": { title: "‘Achter de foto: in beslag genomen fietsen bij de Verblifa-blikfabriek’", by: "NH Nieuws, met het Noord-Hollands Archief", kind: "web", url: "https://www.nhnieuws.nl/nieuws/261035/achter-de-foto-in-beslag-genomen-fietsen-bij-de-verblifa-blikfabriek" },
  "nh.klokken": { title: "‘Achter de foto: de Grote Kerk wordt ontdaan van haar klokken’", by: "NH Nieuws, met het Noord-Hollands Archief", kind: "web", url: "https://www.nhnieuws.nl/nieuws/261023/achter-de-foto-de-grote-kerk-wordt-ontdaan-van-haar-klokken" },
  "nos.brood": { ...nos("bevrijdingsjaar/bericht/2324732", "Bevrijdingsjaar: het Zweedse brood"), voice: "andere tijden" },
  "nos.voetbal": nos("bevrijdingsjaar/bericht/2300027", "Bevrijdingsjaar: voetbal in de bezettingstijd"),
  "nos.voetbalstop": nos("bevrijdingsjaar/bericht/2314074", "Bevrijdingsjaar: de voetbalcompetitie stilgelegd"),
  "nos.razzia": nos("artikel/2544153-rotterdam-herdenkt-grootste-razzia-van-nederland-80-jaar-geleden", "‘Rotterdam herdenkt grootste razzia van Nederland, 80 jaar geleden’"),
  "rce.weeshuis": register("16920", "Spieringstraat 1, 2801 ZH te Gouda"),
  "gd.pille": { title: "‘Erkenning en straatnaambord voor Toon Pille’ (2019)", by: "Gouds Dagblad", kind: "web", url: "https://goudsdagblad.nl/Vroeger/erkenning-en-straatnaambord-voor-toon-pille1" },
  "zogouds.infopanelen": { title: "‘Onthulling infopanelen over Goudse verzetsvrouwen in Oosterwei’ (2025)", by: "ZoGouds", voice: "werkgroep oosterwei", kind: "web", url: "https://zogouds.nl/nieuws/onthulling-infopanelen-over-goudse-verzetsvrouwen-in-oosterwei" },
  "rd.stencilpost": { title: "‘Stencilpost Stolwijkersluis ontmaskerd’ (2009)", by: "Reformatorisch Dagblad, via Documentatiegroep ’40-’45", voice: "de kool", kind: "web", url: "https://www.documentatiegroep40-45.nl/stencilpost-stolwijkersluis-ontmaskerd/" },
  "zogouds.jamesplein": { title: "‘Plein Burgemeester Jamesplein verandert in uitnodigende, groene verblijfsplek’ (2026)", by: "ZoGouds", kind: "web", url: "https://zogouds.nl/nieuws/plein-burgemeester-jamesplein-verandert-in-uitnodigende-groene-verblijfsplek" },
  "samh.ac0037": { title: "Collectie oorlogsaffiches Gouda 1932–1949 (toegang 0037)", by: "Streekarchief Midden-Holland", kind: "archief", url: SAMH_SEARCH, catalog: true },
  "kaart.droppings": kaart("bevrijding/bevrijding-moordrecht/de-voedseldroppings-van-mei-1945", "De voedseldroppings van mei 1945", "vink"),
  "kaart.nsb": kaart("bevrijding/bevrijding-bergambacht/arrestatie-nsb-ers", "Arrestatie NSB’ers", "blanken"),
  "kaart.knecht": kaart("verzet/verzet-gouda/politieagent-willem-knecht", "Politieagent Willem Knecht", "beukema"),
  "kaart.stam": kaart("verzet/verzet-gouda/christina-van-der-stam-van-de-water", "Christina van der Stam-van de Water", "beukema"),
  "triplers.stam": { title: "‘Podcast Christina vd Stam-vd Water, Jodenhulp’ (2025)", by: "Peter Beukema", voice: "beukema", kind: "web", url: "https://www.triplers.nl/blog/2025/04/17/podcast-christina-vd-stam-vd-de-water-jodenhulp/" },
  // The little Jewish school, Carla Mogendorff and Mieke Steensma. What Mieke did, every text has from Mieke: one voice
  "metaheerhuis.2016": { title: "‘Plaatsingen 2016’, over Helga Kahlenberg, Carla Mogendorff en Margarete Dieckhoff", by: "Stichting Gouds Metaheerhuis", voice: "citroen", kind: "web", url: "https://www.goudsmetaheerhuis.nl/stolpersteine/plaatsingen-2016" },
  "kaart.collem": kaart("joods-leven/joods-leven-gouda/families-van-collem-en-schenkolewski", "Families van Collem en Schenkolewski", "citroen"),
  "joodsmonument.helga": { title: "‘Helga Kahlenberg’", by: "Joods Monument", kind: "web", url: "https://www.joodsmonument.nl/nl/page/137329/helga-kahlenberg" },
  "joodsmonument.john": { title: "‘John Beek’", by: "Joods Monument", kind: "web", url: "https://www.joodsmonument.nl/nl/page/137369/john-beek" },
  "joodsmonument.mirjam": { title: "‘Mirjam Schenkolewski’", by: "Joods Monument", kind: "web", url: "https://www.joodsmonument.nl/nl/page/220225/mirjam-schenkolewski" },
  "joodsmonument.moses": { title: "‘Moses Schenkolewski’", by: "Joods Monument", kind: "web", url: "https://www.joodsmonument.nl/nl/page/220224/moses-schenkolewski" },
  "joodsmonument.school": { title: "Foto: ‘Het Joodse schooltje in Gouda’", by: "Joods Monument", kind: "web", url: "https://www.joodsmonument.nl/nl/page/709698/het-joodse-schooltje-in-gouda." },
  "joodsmonument.jetje": { title: "‘Jetje Carla Mogendorff’", by: "Joods Monument", kind: "web", url: "https://www.joodsmonument.nl/nl/page/225336/jetje-carla-mogendorff" },
  "joodsmonument.carla": { title: "‘Over Jetje Carla Mogendorff’, met het opsporingsbericht van 1 oktober 1942", by: "Joods Monument", kind: "web", url: "https://www.joodsmonument.nl/nl/page/534454/about-jetje-carla-mogendorff" },
  "joodsmonument.steen": { title: "Foto: de struikelsteen voor Jetje Carla Mogendorff", by: "Joods Monument", kind: "web", url: "https://www.joodsmonument.nl/nl/page/735198/stolperstein-for-jetje-carla-mogendorff" },
  "scouting.carla": { title: "‘Joodse scouts: Carla Mogendorff’", by: "Scouting Nederland", kind: "web", url: "https://vrijheid.scouting.nl/~documents/scouts-in-de-oorlog/joodse-scouts/joodse-scouts-carla-mogendorff/?layout=file" },
  "philipskommando.mieke": { title: "Interview met Mieke van den Burger-Steensma (2002): geluid en tekst", by: "Stichting Geschiedschrijving Philips-Kommando", voice: "steensma", kind: "web", url: "https://www.philips-kommando.nl/erfgoed/interviews.php?tonen=Ja&pagina=totaal&id_interview=66&interview=24&personalia=16" },
  "nmkv.toespraak": { title: "Toespraak bij de herdenking van de ontruiming van Kamp Vught (2024)", by: "Jetske van den Burger, via Nationaal Monument Kamp Vught", voice: "steensma", kind: "web", url: "https://www.nmkampvught.nl/media/wepb1zzf/toespraak-jetske-van-den-burger-892024-nm-kamp-vught.pdf" },
  "eur.eerdt": { title: "‘Herinneren met een boodschap. Ravensbrück in Nederlandse memoires, 1945-2005’ (2009), p. 70-74", by: "L. van Eerdt, Erasmus Universiteit Rotterdam", voice: "steensma", kind: "boek", url: "https://www.eur.nl/sites/corporate/files/VanEerdtThesis.pdf" },
  "gemeenteblad.steensma": { title: "Gemeenteblad 2022, nr. 494120: het besluit over de Mieke Steensmastraat", by: "Gemeente Gouda", voice: "steensma", kind: "boek", url: "https://repository.officiele-overheidspublicaties.nl/officielepublicaties/gmb/2022/gmb-2022-494120/1/pdf/gmb-2022-494120.pdf" },
  "nieuwsbrief145.steensma": goude("nr-145-september-2025", "Nieuwsbrief 145 (september 2025), over Mieke Steensma", "steensma"),
  "tidinge.bergen": { title: "Tidinge 2016 nr. 4: ‘Dicky ten Bergen-van Vliet vertelt’", by: "G.J. Jansen, Die Goude", voice: "ten bergen", kind: "boek", url: "https://www.diegoude.nl/jaargang-34-n-4-2016" },
  "kaart.pille": kaart("verzet/verzet-waddinxveen/toon-pille-1921-1944", "Toon Pille", "geel"),
  "portaal.winterhulp": portaal("winterhulp", "Winterhulp"),
  "portaal.avondklok": portaal("avondklok-en-verduistering", "Avondklok en verduistering"),
  "boek.oltmans": dbnl("oltm003memo16_01/oltm003memo16_01_0003.php", "Memoires 1973-1974", "W. Oltmans", "oltmans"),
  "boek.dubois": { title: "De muren spreken (1946), met de verhalen van burgemeester James en mevrouw Van der Stam", by: "A. Dubois", kind: "boek", url: "https://www.nmkampvught.nl/media/hzanuktb/de-muren-spreken-als-pdf.pdf" },
  "na.knvb": { title: "Inventaris van het archief van de KNVB (toegang 2.19.123)", by: "Nationaal Archief", kind: "archief", url: "https://www.nationaalarchief.nl/onderzoeken/archief/2.19.123/download/pdf" },
  "na.rubber": { title: "Inventaris van het archief van het Rijksbureau voor Rubber (toegang 2.06.076.12)", by: "Nationaal Archief", kind: "archief", url: "https://www.nationaalarchief.nl/onderzoeken/archief/2.06.076.12/download/pdf" },
  "cbs.tabak": { title: "‘De droge roes: commerciële tabaksteelt in ons land duurt tot 1974’ (Index nr. 10, 1999)", by: "Centraal Bureau voor de Statistiek", kind: "boek", url: "https://www.cbs.nl/-/media/imported/documents/1999/47/index1455.pdf" },
  "vzm.bonnen": vzm("schaarste-1", "Schaarste"),
  "vzm.vlees": vzm("1940-1941-de-vervanging-van-vlees", "1940-1941: De vervanging van vlees"),
} as const satisfies Record<string, Ref>;

export type RefId = keyof typeof REFS;

export const REF_KINDS: { kind: RefKind; title: string }[] = [
  { kind: "archief", title: "Archieven" },
  { kind: "boek", title: "Boeken, artikelen en rapporten" },
  { kind: "web", title: "Websites" },
];

/** The independent voices behind a fact: Wikipedia, catalogue entries and pages nobody opened do not count. */
export const voicesOf = (refs: readonly RefId[]): Set<string> => {
  const read = refs.map((id): Ref => REFS[id]).filter((r) => r.url && !r.catalog && !r.unopened && !/wikipedia/i.test(r.voice ?? r.by));
  return new Set(read.map((r) => r.voice ?? r.by));
};

/** The site a link leads to, for the "Je verlaat het spel even" notice. */
export const siteOf = (url: string) => new URL(url).hostname.replace(/^www\./, "");
