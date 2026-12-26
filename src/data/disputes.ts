/**
 * Where historians disagree. Shown to players as "Bronnen verschillen": the sources side by side,
 * without choosing, plus what is settled. Each voice says what a source says, not what happened,
 * and names that source. `settled` is facts from the register: "Wat wel vaststaat" when all of them
 * are checked, otherwise "Wat we verder weten" (`ui/DisputeCard.tsx`).
 */
import type { FactId } from "./sources";

export interface Voice {
  year: string;
  who: string;
  says: string;
}

export interface Dispute {
  question: string;
  intro: string;
  voices: Voice[];
  settled: FactId[];
}

export const DISPUTES = {
  bevrijding: {
    question: "Was Gouda op 5 mei al bevrijd?",
    intro: "Historici kijken niet altijd hetzelfde naar wat er gebeurde. Hier zie je wie wat zegt, naast elkaar.",
    voices: [
      { year: "1985", who: "A. Scheygrond, Tidinge", says: "In De Zalm droeg de Ortskommandant op 5 mei de macht over. Daarmee was de bevrijding van Gouda een feit." },
      { year: "1995", who: "Rinus van Dam, ‘Gouda in de Tweede Wereldoorlog’", says: "Een hoofdstuk van zijn boek heet ‘Gouda bevrijdt zichzelf, 5 mei 1945’." },
      { year: "2025", who: "Erik Kooistra, ‘80 jaar in dienst van de vrijheid’", says: "Geen enkele Nederlandse stad werd op 5 mei bevrijd. In Gouda leefden verhalen die niet altijd klopten." },
    ],
    settled: ["liberation.overgave", "stadhuis.return", "liberation.canadezen"],
  },
  soldaten: {
    question: "Wie sliepen er in mei 1940 in de Sint-Jan?",
    intro: "Twaalfhonderd soldaten, gekomen uit Rotterdam: daarover zijn twee bronnen het eens. Maar bij welk leger hoorden ze?",
    voices: [
      { year: "recent", who: "G. Kooijman, ‘Kroniek van Gouda’ (Die Goude)", says: "Duitse wielrijders. Ze kwamen in de nacht van 15 op 16 mei en bleven tot en met 18 mei." },
      { year: "recent", who: "Wikipedia, ‘Sint-Janskerk (Gouda)’", says: "Nederlandse militairen, die in de kerk werden opgevangen." },
      { year: "2006", who: "M.J. van Dam, ‘Gouda in de Tweede Wereldoorlog’ (via REASeuro, 2021)", says: "Toen Nederland capituleerde, was er een bataljon Nederlandse huzaren-wielrijders in Gouda. Ze gooiden karabijnen in de Reeuwijkse plassen: zo kregen de Duitsers die niet. Over de kerk gaat dit stuk niet." },
    ],
    settled: ["spoor.bank.wielrijders", "spoor.zalm.1940"],
  },
  water: {
    question: "Stonden de polders bij Gouda echt onder water?",
    intro: "Over de linie zelf zijn de bronnen het eens. Hoeveel water er kwam, en wanneer, daarover niet.",
    voices: [
      { year: "2007", who: "T. de Kruijf, lezing bij Die Goude", says: "De plannen om dit deel van Holland onder water te zetten, zijn nooit uitgevoerd." },
      { year: "2011", who: "RAAP, archeologen", says: "In de loop van 1944 werden aan de westkant van de linie stroken land onder water gezet." },
      { year: "recent", who: "Canon van Gouda, ‘Tweede Wereldoorlog’", says: "In 1943 werden grote delen van de polders ten westen van Gouda onder water gezet. De voedselproductie kwam in gevaar." },
    ],
    settled: ["locks.route"],
  },
  nobelstraat: {
    question: "Was de kaarsenfabriek het doel?",
    intro: "Dat er bommen in de Nobelstraat vielen, staat in het politierapport van die nacht. Maar waarom daar? Twee onderzoeken zeggen niet hetzelfde.",
    voices: [
      { year: "2011", who: "REASeuro, onderzoek naar bommen in de Goudse grond", says: "In de buurt was, voor zover bekend, geen militair doel. In de officiële vluchtrapporten staat niets over deze bommen." },
      { year: "2018", who: "Erik Kooistra, lezing bij Die Goude", says: "De bom was bedoeld voor de kaarsenfabriek. Daar lagen Duitse goederen opgeslagen." },
    ],
    settled: ["kaarsen.bom"],
  },
  zesnovember: {
    question: "Hoeveel mensen stierven er door de bommen van 6 november 1944?",
    intro: "Dat er doden vielen, zeggen de bronnen allemaal. Het aantal is niet overal gelijk. Misschien tellen ze niet dezelfde mensen.",
    voices: [
      { year: "2018", who: "Erik Kooistra, lezing bij Die Goude", says: "Er vielen acht doden en tien gewonden." },
      { year: "recent", who: "Gouda 40-45, werkgroep Goudse oorlogsslachtoffers", says: "Op de ene pagina: acht mensen uit Gouda. Op een andere: uiteindelijk meer dan tien doden. Twee gewonden stierven pas weken later, onder wie een meisje van twee. Haar zus zag pas in 2013 dat haar naam op de lijst ontbrak." },
    ],
    settled: ["raid.6nov"],
  },
  zeilweek: {
    question: "Was er in 1942 al een Goudse Zeilweek?",
    intro: "Twee bronnen vertellen het anders. Misschien bedoelen ze niet hetzelfde: een zeilweek van één vereniging, of een van twee samen.",
    voices: [
      { year: "1942", who: "Programma’s in het Streekarchief Midden-Holland (Collectie varia, inv.nr. 307)", says: "Er zijn programma’s van de ‘Goudse zeilweek 1942’, en een uitnodiging voor die van 1943." },
      { year: "recent", who: "Zeilvereniging Elfhoeven, ‘Historie’", says: "De eerste gezamenlijke Goudse Zeilweek was met Pinksteren 1946." },
    ],
    settled: ["zeil.archief", "zeil.elfhoeven"],
  },
  hongerwinter: {
    question: "Zijn er in Gouda kinderen van de honger gestorven?",
    intro: "Bronnen over de hongerwinter in Gouda zeggen niet hetzelfde. Hier zie je wie wat zegt, naast elkaar. Ze tellen misschien niet dezelfde mensen.",
    voices: [
      { year: "1945", who: "Kindervoedingscomité Gouda (volgens I.J.J. de Zwarte, 2018)", says: "Dankzij de lokale hulp is in de stad geen enkel kind aan de honger gestorven." },
      { year: "1948", who: "Gedenkplaat aan het stadhuis", says: "In den hongerwinter steeg de sterfte tot het drievoudige." },
      { year: "2023", who: "Burgemeester Pieter Verhoeve, toespraak op 4 mei (Gouds Dagblad)", says: "Sommige kinderen stierven letterlijk van de honger." },
    ],
    settled: ["hongerwinter.rantsoen", "markt.hunger"],
  },
  oosthaven: {
    question: "Waarheen werden de bewoners van Oosthaven 31 gebracht?",
    intro: "Oudere boeken noemen een andere plaats dan de stenen in de stoep. Later is het voor iedere bewoner apart uitgezocht.",
    voices: [
      { year: "1972", who: "H.C. van Itterzon, ‘Gouda en de Joden’", says: "Met de trein via Rotterdam naar Westerbork, en vandaar al spoedig naar Auschwitz." },
      { year: "2001", who: "W. Denslagen, ‘Gouda’", says: "Alle bewoners werden naar Auschwitz gedeporteerd en omgebracht." },
      { year: "recent", who: "Joods Monument en Gouds Metaheerhuis", says: "De meesten werden in Sobibor vermoord. Een paar stierven in Auschwitz, Westerbork of een ander kamp." },
    ],
    settled: ["spoor.oosthaven.avond", "spoor.oosthaven.huis"],
  },
  namen: {
    question: "Hoeveel namen hangen er bij Sint-Joris?",
    intro: "In 1948 wist men nog niet wie er allemaal waren omgekomen. Ook nu tellen bronnen net anders.",
    voices: [
      { year: "1948", who: "De tekst in het monument", says: "Het noemt ‘honderd zeven en dertig Joodsche ingezetenen’." },
      { year: "recent", who: "Gouda 40-45, werkgroep Goudse oorlogsslachtoffers", says: "Het onderzoek kwam op 389 Joodse en 134 niet-Joodse slachtoffers: samen 523." },
      { year: "recent", who: "TracesOfWar", says: "Op de tableaus staan 521 namen." },
      { year: "recent", who: "Nationaal Comité 4 en 5 mei", says: "De lijst van 2022 telt meer dan vijfhonderd namen. Eerder hing er een met 146 namen." },
    ],
    settled: ["spoor.sintjoris.beeld", "spoor.sintjoris.namen"],
  },
  bank: {
    question: "Wanneer kwam de Wielrijdersbank er?",
    intro: "De tekst op de bank noemt juli 1940. Maar wanneer stond hij er echt? De bronnen zeggen het anders. Een oud politierapport helpt.",
    voices: [
      { year: "1941", who: "Dagrapport van de Goudse politie, 13 juni (via REASeuro, 2011)", says: "In de nacht viel er een bom in het plantsoen, ‘achter de wielrijdersbank’." },
      { year: "recent", who: "Wikimedia Commons, beschrijving bij de foto", says: "Aangeboden op 17 mei 1941." },
      { year: "2004", who: "R. Stenvert e.a., ‘Monumenten in Nederland. Zuid-Holland’", says: "‘Wielrijdersbank (1941).’" },
      { year: "recent", who: "Erik Kooistra, ‘Militairen in Gouda’ (Die Goude)", says: "Geschonken in 1941." },
      { year: "recent", who: "G. Kooijman, ‘Kroniek van Gouda’ (Die Goude)", says: "Geplaatst in 1947." },
    ],
    settled: ["spoor.bank.1941", "spoor.bank.wielrijders", "spoor.bank.gift"],
  },
} as const satisfies Record<string, Dispute>;

export type DisputeId = keyof typeof DISPUTES;
