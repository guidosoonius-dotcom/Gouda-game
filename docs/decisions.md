# Beslissingen

Keuzes die tijdens het bouwen zijn gemaakt en afwijken van, of verder gaan dan, het plan.
Formaat: beslissing · waarom · alternatief.

## Sessie 1 (M0–M4)

1. **Fonts via `@fontsource`, niet via `next/font/google`.**
   Waarom: de build mag niet afhangen van een netwerkverbinding met Google; fonts staan nu in het
   bundel en werken offline (belangrijk voor de PWA later). Alternatief: `next/font/google`.
2. **Tailwind v4 met tokens in `globals.css` (`@theme`).** Eén bron voor kleur en typografie;
   basisregels staan in `@layer base`, anders overschrijven ze utilities op knoppen.
3. **Eén pagina met een view-router in de store** (`title → map → dossier → task → mirror`), geen
   Next-routes. Waarom: het spel is één doorlopende ervaring en de WebGL-canvas mag alleen
   bestaan tijdens een minigame. Alternatief: routes per scherm (deelbare links, maar complexer
   met persistente state).
4. **Koerierstas wordt afgeleid, niet opgeslagen.** De inhoud is een functie van voltooide
   hoofdstukken en vlaggen. Daardoor past de hele voortgang in een herstelcode van 9 tekens
   (`KG-XXXXX-X`, Crockford base32 met controleteken).
5. **Ook taakuitkomsten zijn vlaggen** (`ch1.task = alleen | willem`). Mislukken verandert het
   verhaal: bij de derde schokgolf neemt Willem de kist over. Er is geen game over.
6. **Hoofdstuk 1 is een pakpuzzel geworden** ("elke kist exact vol") in plaats van "tik op drie
   sloten". Waarom: het is een echt spelletje met een heldere regel die uit het verhaal volgt
   (glas dat kan schuiven, breekt), bedienbaar met één vinger. De panelen worden procedureel
   getekend (geen afbeeldingen van de echte Goudse Glazen).
7. **Onverifieerde feiten: zichtbaar gemarkeerd in dev, achtergehouden in productie.**
   In productie staat er één eerlijke regel ("n feiten worden nog gecontroleerd"). Voor een
   preview voor de historicus: `NEXT_PUBLIC_SHOW_UNVERIFIED=1`.
8. **Kaart panned naar het gekozen zegel; alle zegels zijn aantikbaar.** Voltooide hoofdstukken:
   krant herlezen of opnieuw spelen. De lantaarn glijdt mee via geregistreerde CSS-variabelen
   (`@property`), zonder JavaScript-animatie.
9. **Twee extra scènebeelden voor hoofdstuk 1** (kerkinterieur, student) gemaakt met Higgsfield
   (5,5 credits). Het zijn illustraties bij fictie, geen archiefmateriaal; archiefplekken blijven
   `ArchivePlaceholder`.
10. **Basale GPS zit er al in** (afstand op de archiefkaart na toestemming, plus handmatige
    "Ik ben er"). De volledige locatiemodus (ankers, veiligheidsblokkade, PWA) blijft M8.

11. **Nachtvaart: de simulatie staat los van de weergave** (`sim.ts`, zonder three.js). Daardoor
    kan een testbot het parcours varen: de test bewijst dat het ongezien haalbaar is en dat
    30, 60 en 120 fps hetzelfde resultaat geven. Alternatief: logica in `useFrame`.
12. **"Links" stuurt naar links.** In een echte roeiboot draait de boot naar links als je de
    rechterriem trekt; de knop volgt de richting, de animatie de juiste riem. Alternatief: knop =
    riem (realistischer, maar verwarrend op een telefoon).
13. **Twee soorten licht in plaats van één.** Het zoeklicht van de brugwacht zwenkt zigzag (uitwijken
    opzij), de lamp op de sluis veegt een band over de hele breedte (alleen timing en riet helpen).
    De wal schampen kost alleen lawaai bij een echte klap, omdat het riet tegen de kade staat.
14. **Kit zonder huizen.** In de staande camera valt de bebouwing buiten beeld; de huizen zijn
    donkere blokken (twee draw calls). De kit bevat wat je wel ziet: schouw, riet, kade, brug,
    sluisdeuren, wacht, lantaarn. De subagent voor de kit liep vast op een gebruikslimiet; de kit is
    daarna in de hoofdsessie gebouwd.
15. (Vervallen in sessie 2: de proefvaart is hoofdstuk 4 geworden, zie 21.)

16. **Nachtvaart: camera lager en dichterbij.** Je kijkt nu de gracht in in plaats van er recht
    bovenop: de huizenrijen, de brug en het zoeklicht in de verte horen bij het beeld. De
    klokmelding is daarom een klein vakje bovenin geworden en Marie spreekt als ondertitel.
17. **Verduistering als sfeer én als regel.** Straatlantaarns zijn gedoofd en ramen donker; alleen
    hier en daar ontsnapt licht langs een luik of gordijn. Daardoor is het zoeklicht hét licht in
    beeld. Dit is scène-fictie; of en hoe Gouda in oktober 1944 verduisterd was, staat nog niet in
    het bronnenregister en wordt nergens als feit gepresenteerd.
18. **Soldaten zonder insignes.** Drie schildwachten in jas en helm: één loopt wacht op de brug
    (blijft staan, kijkt over de reling, rookt), twee bedienen een zoeklicht op statief en stappen
    mee als het licht zwenkt. Hoort de wacht riemen, dan draait hij zich naar de boot.
19. **Eén draw call per model.** Kleuren worden bij het laden naar vertexkleuren gebakken en
    samengevoegd; riet en bladeren wuiven via een kleine vertex-shader die ook op de boot reageert.
20. **Aangemeerde bootjes zijn obstakels.** Drie lege schouwen liggen aan meerpalen; je glijdt
    erlangs af, een harde klap maakt lawaai. Ze liggen nooit bij een rietkraag (getest).

21. **Het dilemma van hoofdstuk 4 komt vóór de vaart.** Zo bepaalt de keuze het spel: met Jaap
    aan boord is elke slag luider en de boot trager, maar in de maat roeien levert veel meer op.
    De store kent daarvoor één regel (`advance`): na een dilemma of opdracht volgt het volgende
    blad, en na het laatste blad de krant. Een testbot vaart beide varianten ongezien uit.
22. **Speelbare hoofdstukken zijn los te openen** zolang de tussenliggende nog gebouwd worden.
    Als alle vijf er zijn, kan de volgorde weer worden afgedwongen (één regel in `MapScreen`).

23. **Over de daken: camera achter de koerier langs de nok**, niet het zijaanzicht uit het
    ontwerp. In staand formaat zie je in zijaanzicht maar zes meter dak; langs de nok zie je de
    schoorstenen op een rij en het zoeklicht aankomen. Zelfde opzet als de Nachtvaart.
24. **Eén duim, twee werkwoorden:** tikken is rennen naar de volgende schoorsteen, vasthouden is
    plat gaan liggen (het licht telt dan voor 30%). Springen over stegen gaat vanzelf.
25. **De klok is de tweede tegenstander.** 80 seconden staan voor 19:52 tot 20:00. Te laat of drie
    keer gezien: je neemt de steeg en komt te laat; het verhaal gaat door (uitkomst `telaat`).
26. **Kees is een ruil, geen bonus.** Hij zegt wanneer een sprint veilig is (dezelfde berekening
    als de testbot), maar je bent trager en hij loopt twee meter achter je in het licht. Sinds december
    2026 fluistert hij alleen als er ook nog tijd is om te gaan: wie op hem vertrouwt, wordt niet gezien.
27. **De uitkijktorens met zoeklichten zijn decor bij de fictie**, net als de verduistering: niets
    daarvan staat als feit in het bronnenregister.

28. **Hoofdstuk 3 eindigt met een gedenkblad, niet met de krant.** Geen kop, geen stempel
    FICTIE, geen beloning. De scènes binnen zijn verzonnen en dragen dat label; er wordt geen
    naam van een slachtoffer verzonnen (een test bewaakt dat de lijst leeg blijft zolang de
    feiten niet geverifieerd zijn) en er is op deze plek geen gegenereerd beeld.

29. **Filmische afwerking zonder zware techniek.** Afgeronde en gladde modellen (bevel en
    gewogen normalen in Blender), maanlicht met zachte schaduwen, een nachthemel als
    omgevingslicht zodat water en helmen iets weerspiegelen, glanzend water met rimpels, en
    baksteen, dakpannen, hout en keien als procedureel patroon in de shader (geen afbeeldingen,
    geen downloads). Vignet, korrel en kleur zijn CSS. De eerdere regel "geen realtime schaduwen"
    is daarmee vervangen door schakelaars in `TUNING.gfx`: zet die uit als een telefoon de 60
    beelden per seconde niet haalt. Dat is nog niet op een echt toestel gemeten.

30. **Vluchtspoor: niemand raakt in beeld gewond.** Een inslag te dichtbij laat de mensen achter
    je uiteenstuiven; je belt ze terug. Loopt de tijd af, dan neemt Gerrit het over. De uitkomst
    zegt wie de kelder haalde, niet wie het niet overleefde. De echte doden van die dag komen
    alleen in de krant, en pas met naam als de bron is gecontroleerd.
31. **Het dilemma van hoofdstuk 5 zit in het spel zelf** (`taskChoice`), niet op een dossierblad:
    de man grijpt je stuur terwijl je rijdt. Kies je zoeken, dan neemt Gerrit je groep over en
    rijd je alleen door naar het ingestorte huis.
32. **De epiloog verandert niets en zegt dat ook.** Alle vier keuzes komen terug in wie er op de
    Markt staat (getest voor elke optie); de speler sluit af met een eigen brief. De bevrijding
    van Gouda staat als onverifieerd feit in het bronnenregister.

33. **Gegenereerde beelden als decor voor Vluchtspoor.** Een rokerige schemerlucht, naadloze natte
    keien en een stationsgevel komen uit Higgsfield (`public/img/bike/`, samen 350 KB). Dit
    verruimt de regel "geen afbeeldingen": alleen voor decor en ondergrond, nooit als
    archieffoto. Het station was eerst een generiek stationsgebouw; sinds besluit 61 is het een
    schildering naar een ansichtkaart van het Goudse station.
34. **Licht in Vluchtspoor: een lage zon achter het spoor** is de enige schaduwwerper. Die rakelt
    langs de straat, dus de schaduwen vallen naar de speler toe en de gevels zijn aan de rand
    verlicht. De lucht dient ook als omgevingsbeeld voor weerspiegelingen. Het vuur kleurt de
    ramen oranje via de shader (vier vuurpunten), zonder extra geometrie.
35. **Gevels kregen veel meer detail maar geen bevel.** Afgeronde randen op kleine onderdelen
    maakten elk huis 8.000 driehoeken; zonder bevel zijn het er ± 1.000. Personages en
    rekwisieten houden hun gladde vorm.
36. **Het waarschuwingsvlak van een bom is gameplay**, dus altijd getekend (ook als `gfx.life` uit
    staat), en op de heldere straat een witte pulserende ring op rood.
37. **Elke nachtscène krijgt een gegenereerde lucht die ook omgevingsbeeld is** (`canal/Sky.tsx`).
    De lucht volgt de camera, dus geen parallax en nooit een rand. In Nachtvaart kijkt de camera
    steil omlaag; daar zie je de lucht vooral terug in het water.
38. **Zoeklichtschaduw alleen voor wat ertoe doet.** Elke schaduwkaart tekende de hele set
    opnieuw. Nu tekent de maan alles en een zoeklicht alleen laag `SPOT_LAYER` (boot, riet,
    eenden, koeriers, schoorstenen). Lange rijen langs de gracht zijn in blokken van 50 m
    opgeknipt (`Instanced chunk`), en de camera van de vaart kijkt niet verder dan 130 m
    (de mist is daar al dicht).
39. **Dieren zijn sfeer, geen gameplay.** Eenden en duiven reageren op de speler, maar
    veranderen de simulatie niet: een kwak of opvliegende duiven alarmeert geen wacht. Kleine
    ronde dingen krijgen `build(smooth=True)` in plaats van bevel (een bevel verdrievoudigde de
    driehoeken van een eend).
40. **Personages komen uit Higgsfield, niet uit dozen.** De blokfiguren met draaiende benen waren
    het zwakste punt. Nu: character sheet → 3D-mesh met textuur (SAM 3D, 1 credit per stuk) →
    skelet met een echte loop- of renbeweging (Meshy, 8 credits per stuk, alleen voor koerier en
    soldaat) → `_figure.py`. Meshy 7 had mooiere gezichten gegeven, maar kost 38–47 credits per
    personage; op spelafstand is het verschil klein. Dit verruimt regel 3 voor personages.
41. **Eén skelet voor soldaat, man en vrouw.** Alle drie dragen een lange jas; de gewichten van de
    soldaat passen daarom goed. Zo delen ze hun clips (`moves.glb`) en was één betaald skelet genoeg.
42. **Geen AnimationMixer.** Elke frame bouwt een scène de houding opnieuw op: rusthouding, clip
    erin mengen, handgemaakte houding erin mengen (`Figure.begin/clip/blend`). Zitten, roeien en
    fietsen zijn geen clips maar een bereik-oplossing met twee botten: de voeten volgen de trappers,
    de handen de riemen. Geen verborgen toestand, dus een gepauzeerd spel kan niet wegdrijven.
43. **De sprong over een steeg time je zelf** (op verzoek, "dat maakt het leuker"). Vlak voor de
    afzet verschijnt een springbalk: tik je in het laatste stuk, dan is het een schone sprong.
    Tik je eerder, dan kom je te kort, grijp je de rand en trek je je op (0,9 s, in het open).
    Tik je niet, dan blijf je aarzelend aan de rand staan tot je tikt, ook in het open. Nooit een
    val: rule 9. De stegen staan in `ROOF.alleys`; de bot springt en haalt de tijd ruim.
    Hoogteverschillen tussen huizen die tegen elkaar staan blijven een automatisch sprongetje.
44. **De koerier loopt óp de nok.** Hij zweefde een meter boven de voorkant van het dak. Nu loopt
    hij over de nokpannen, staan de schoorstenen net achter de nok (tussen hem en de torens), en
    glijdt hij bij platliggen een halve meter de voorkant af.
45. **Waag en De Zalm naar foto's** (aangeleverd, van nu): de Waag met grijsbruine zandstenen
    voorgevel, boogdeur, wit reliëf van het kaaswegen, fronton met het stadswapen tussen leeuwen,
    leien schilddak met twee pironnen en witte luifels opzij; De Zalm met lichte gepleisterde gevel
    van vijf traveeën, balkonnetjes, kroonlijst op consoles, dakkapel met oeil-de-boeuf en de
    vergulde zalm boven de ingang. Of de gevel van De Zalm er in 1942 al zo uitzag, en hoe ze
    precies ten opzichte van elkaar staan, is niet gecontroleerd. Het is decor, geen bewering.
46. **De loopblokkade is streng op snelheid en mild op fouten.** Snelheid is de afstand over zes
    seconden (twee metingen vlak na elkaar zijn gps-ruis); drie metingen achter elkaar boven
    0,9 m/s blokkeren, drie seconden onder 0,5 m/s heffen op, en een gps die niets meer meldt
    telt als stilstaan (iOS meldt alleen bij beweging). Een kind kan "Ik sta of zit stil"
    indrukken; dat is bewust: een trein of een springende gps mag het spel niet onspeelbaar
    maken, en de blokkade is een hulp, geen slot. De waarden staan in `TUNING.location`.
47. **Ontgrendelen blijft vertrouwen.** Binnen 30 m staat er "Je bent er", ver weg blijft de
    knop dicht, maar een handmatige knop opent hem toch: gps in een smalle straat tussen hoge
    gevels is vaak een straat ernaast. Zonder meting opent "Ik ben er" meteen.
48. **De service worker bewaart, hij beslist niets.** Pagina's eerst via het netwerk (anders blijft
    een oude versie hangen), bestanden met hash en modellen uit de cache met verversing op de
    achtergrond. Alleen in productie geregistreerd. (Sinds 25 december 2026 hebben de bestanden van de
    3D-scènes een stempel in hun adres en worden ze niet meer ververst: zie ‘Als er onderweg iets misgaat’.)

49. **Zijsporen zijn bewust zijtakken.** Stadhuis, Weeshuis, Synagoge en Markt vertellen wat de
    hoofdlijn niet vertelt (het bestuur, de kinderen van vóór de oorlog, de Joodse gemeente, de
    honger), maar ze veranderen de afloop niet. Zo kan een bezoeker ze in elke wandelvolgorde
    meenemen en blijft de hoofdlijn kort. Ze gaan open na het hoofdstuk dat in de tijd ervóór ligt.
50. **Een puzzel per plek, geen score.** Woorden koppelen, een verborgen boodschap lezen, sterren
    aanraken, bonnen knippen: dingen die je met één duim doet en die iets over de plek vertellen.
    Een fout geeft uitleg, geen straf. De synagoge krijgt geen spel maar een gebaar en een
    gedenkblad, zoals hoofdstuk 3.

51. **Een zijspoor krijgt een spel, geen menu.** Kiezen uit vier knoppen en een gevolg lezen
    voelde als een formulier. Nu herhaal je één handeling (een fout zoeken, een plek kiezen) tegen
    regels die zelf zeggen of ze kloppen. Het leren zit in het gereedschap en de regels: de
    Aanwijzingen van 1937, een kalender, echte straten, de koosjere keuken.
52. **Argwaan is geen score en geen game over.** Bij te veel argwaan wordt de bode overgeplaatst;
    dat verandert het verhaal (hoofdstuk 4, de krant), het blokkeert niets. Dinsdag staat er
    bewust geen fout in het bevel: niet elk bevel van de bezetter was onwettig.

53. **De filmlook zit in de tone mapping, niet in een CSS-filter.** Een `filter` of blend mode
    boven een WebGL-canvas laat de browser elke frame het hele scherm via een extra laag
    samenstellen, op de volle schermresolutie (3× op een iPhone). Contrast, verzadiging en
    split-toning kosten in de tone mapping een paar instructies per pixel. Vignet en korrel blijven
    CSS, maar met gewone transparantie.
54. **Resolutie past zich aan, lichten niet.** Te weinig fps → lagere resolutie (in stappen van
    0,25, met afkoeltijd; een stand die twee keer te zwaar bleek, komt niet terug). Het aantal
    lichten blijft gelijk: een licht erbij of eraf hercompileert alle shaders (een hapering van
    seconden). Daarom verhuizen de vuurlichten naar het vuur bij de speler in plaats van aan en uit
    te gaan.

55. **Wat nog niet af is, ziet een speler niet.** Placeholders en [notities] zijn voor ons: in
    productie valt een Toen-en-nu-pagina zonder foto weg en blijft een vak zonder scan leeg. Zo
    oogt het spel af, ook terwijl de archieffoto's nog worden aangevraagd.
56. **Terug is terug, niet weg.** Op een telefoon is de terugknop de eerste reflex; die mag niet
    het spel sluiten midden in een hoofdstuk. In een 3D-spel betekent terug "pauze", want daar is
    het spel zelf het scherm.

57. **De hulpmodus verandert de moeilijkheid, niet het verhaal.** Een klas speelt met sterke en
    zwakke spelers; voor de geschiedenis maakt het niet uit of je in drie of vijf pogingen de sluis
    haalt. De uitkomst van een minigame (en dus de krant) hangt nog steeds af van hoe het ging.
58. **Geen gelijktijdige knoppen als enige manier.** Twee duimen tegelijk vasthouden is voor
    sommige spelers niet te doen; de instelling Eén knop geeft dezelfde handeling op één knop.

59. **Twee standen voor het beeld, één shader.** *Hoge beeldkwaliteit* zet een define in het
    kitmateriaal: dan komen baksteen, pannen, hout, steen, keien en pleister uit detailkaarten (één
    texture-array, één sampler) en wordt hun helderheid reliëf; uit tekent de shader de patronen
    zelf. Vocht, regenstrepen, mos en glans per materiaal zitten in beide. De kaarten bewaren een
    kleurverhouding tot hun gemiddelde, geen kleur: het model houdt zijn eigen tint, één kaart
    dient alle bakstenen. Omschakelen hercompileert één keer, vóór de warm-up.
60. **Diepte uit de gevel, niet uit de bevel.** Een voormuur van 22 cm met gaten (alleen de
    zichtbare vlakken) geeft echte neggen waar het maanlicht schaduw in werpt; de roeden zijn
    platte strips. Zo kregen de gevels diepte en werden ze toch lichter.
61. **Het station van Gouda, niet een station.** Naar een ansichtkaart van het echte station (twee
    puntgevels met rondboogfriezen, rondboogramen, glazen luifel), opnieuw geschilderd in dezelfde
    schemering, op ware grootte en schuin in het zicht zodat één puntgevel tussen de huizen past.
    Het blijft een schildering, geen archieffoto.

62. **Bomen van kaartjes, niet van bollen.** Een kruin van uitgesneden bladtrossen (alpha-test,
    dus geen sorteerproblemen en wel gespikkelde schaduw), met normalen vanuit het midden van de
    kruin zodat hij als één bol belicht wordt. Goedkoper dan de oude bollen en echt van vorm.
63. **Sfeerbeelden tonen geen gezichten van voren.** Gegenereerde gezichten verraden het snelst dat
    een beeld gemaakt is; figuren staan van achteren of klein in beeld en het gebouw draagt het
    beeld. Echte gebouwen (station, weeshuispoort) volgen een historische foto die we hebben.

64. **De toonbank laat de schaarste voelen in plaats van haar uit te leggen.** De mand bevat
    precies genoeg brood voor de rij en voor jou. Elke keuze om iemand meer te geven dan de bon
    toestaat, kost jou je eigen brood: zo wordt het dilemma van de distributie iets dat je zelf
    meemaakt. Het afsnijden is schatten op het oog (het hele blok weegt 400 gram), want dat deed
    een winkelier ook; de weegschaal oordeelt pas daarna.
65. **Herstelcode versie 4** voegt uitkomsten achteraan toe; codes van versie 1 tot en met 3
    blijven werken (getest met een echte versie-3-code).

66. **Verte geschilderd, nabij in 3D.** De skyline is één geschilderd vlak tussen de daken en de
    lucht: het kost niets, en wat in 3D al bestaat (de Waag, De Zalm) staat er niet op, zodat niets
    dubbel in beeld komt. De 3D-Sint-Jan is vervangen door de geschilderde.

67. **Het onderzoek corrigeerde vijf punten in het spel** (dossier “Onderzoeksdossier Gouda”,
    nov 2026). Gekozen oplossingen, steeds de kleinste die het spel intact laat:
    (1) Hoofdstuk 1 blijft op 14 mei 1940 (schokgolven, soldaten, Vroman), maar de glazen zijn
    sinds 28 augustus 1939 uit de kerk. De scène zegt dat nu, noemt de soldaten op stro (bron:
    Wikipedia, Sint-Janskerk) en de krant zegt dat de kisten van die dag verzonnen zijn.
    (2) De spertijd om acht uur in Hoofdstuk 2 blijft, als verzonnen gevolg van een aanslag;
    de krant zegt dat. In het register staan nu de echte uren.
    (3) De route over water in Hoofdstuk 4 is niet gevonden in bronnen; het register bevat nu
    alleen de Vordere Wasserstellung en de krant zegt dat de route niet bevestigd is.
    (4) Het register noemt het getroffen gebouw voluit (Sint Jozefpaviljoen, Duits lazaret),
    zonder totaal aantal doden: bronnen verschillen (17, of 16 Nederlandse en 15 Duitse).
    (5) Het Markt-zijspoor speelt in maart 1945; de margarine is 125 gram per persoon (was 100).
    Nog open: of Hoofdstuk 1 liever naar 1939 of 1943 verhuist; zie het dossier.

## Het Weeshuis in beeld (68)
Elke pagina en elke kamer een eigen geschilderd beeld, zonder gezichten. Geen kaart van Nederland
op de muur van de klas: beeldgeneratoren tekenen kaarten onbetrouwbaar en in 1939 bestond Flevoland
nog niet; een schoolplaat en een globe doen hetzelfde werk. De brieven van Max blijven gewone tekst
op een geschilderd papier, zodat ze scherp en schaalbaar zijn. De uploads van de foto's van de poort,
de binnenplaats en de overkant werden voor Higgsfield door de proxy geblokkeerd; de binnenplaats en
de witte gevel zijn daarom beschreven naar de foto's, niet erop gebaseerd. De slaapzalen tonen nog
niet de kleine ruitjes en rode luiken van de echte vleugel.

## Sporen (69)
Een aparte laag naast de avonden en de zijsporen: wat je nog kunt zien, per plek, met een
kijkopdracht. Geen punten, geen tijd, geen falen (zoals Hoofdstuk 3), en niets afdwingen met gps:
"Ik heb het gezien" werkt altijd, de afstand is alleen een hulp. De teksten zijn alleen feiten uit
het register; de intro en de kijkopdracht beweren niets zelf (test in `tests/sporen.test.ts`). De
stolpersteine-route is bewust niet meegenomen: de teksten zijn van Soesja Citroen en de Stichting
Gouds Metaheerhuis, daarvoor eerst toestemming vragen.

## Bronnen verschillen (70)
Waar historici elkaar tegenspreken, kiest het spel niet: het laat de bronnen naast elkaar zien,
met jaartal en naam, en daaronder wat vaststaat (feiten uit het register). Eerste geval: of Gouda
op 5 mei 1945 al bevrijd was (Scheygrond 1985, Van Dam 1995, Kooistra 2025). Referentiefoto's
gaan nu rechtstreeks naar Higgsfield (host `upload.higgsfield.ai` toegestaan in de omgeving), zodat
gebouwen natuurgetrouw geschilderd worden in plaats van naar een beschrijving.

## De krant als illegaal blad, en ongecontroleerde feiten zichtbaar (71)
De Koerier lijkt nu op een gestencild verzetsblad: zo'n blad bestond op 14 mei 1940 nog niet, dus de
kop zegt wat verzonnen is en wat uit de archieven komt. Op verzoek van de maker staan ongecontroleerde
feiten ook in productie in beeld, met een potloodstreep en de bron één tik verder, in plaats van
weggelaten (CLAUDE.md regel 7 aangepast). Artikelen zijn spannend geschreven maar bestaan alleen uit
feiten uit het register en zinnen zonder bewering (vragen, overgangen); de test weigert cijfers in
die eigen zinnen.

## Oosthaven 31: alleen de plek, op een echte prentbriefkaart (72)
Ingetogen gegenereerde beelden (gracht, lege stoelen, brood, envelop) zijn als concept gemaakt en
afgewezen: de maker wil op deze plek alleen een echte afbeelding van de plek zelf. Een anonieme
prentbriefkaart van vóór 1955 is in Nederland publiek domein (art. 38 Auteurswet); de archieftest
staat zo'n kaart toe naast Commons-bronnen, mits de maker of uitgever onbekend is en de licentie publiek
domein. De kaart staat alleen op de openingsscène, met bron; de gedenkpagina blijft zonder
gegenereerd beeld.

## Stadswandeling naast het spel (73)
Niet iedereen wil spelen; wie Gouda alleen wil leren kennen, krijgt een eigen ingang met een vaste
route (vanaf het station, waar de meeste bezoekers aankomen). De wandeling hergebruikt alles wat al
bestaat (beelden, feitenregister, kranten, sporen) en voegt geen nieuwe beweringen toe. In de krant
vallen de verzonnen delen weg, omdat er niets is gespeeld. De voortgang staat los van de
hoofdstukken, zodat je na de wandeling het verhaal nog onbevangen kunt spelen. Een stop toont maar
drie feiten; de rest staat in de krant, anders herhaalt de stop het blad.

De looproutes zijn met OpenStreetMap-routering uitgezet en in eigen woorden geschreven, zonder
huisnummers of kleuren die we niet hebben gezien. De tips onderweg zitten achter een knop: wie
alleen de weg wil, ziet alleen de weg. Ze gaan ook over gewone Goudse geschiedenis, maar elke bewering
staat in het feitenregister. De foto van het seinhuis komt rechtenvrij uit het Streekarchief
Midden-Holland, met het inventarisnummer in de credit (de archieftest eist dat).

## Stil beeld bij het station (74)
Het eerste beeld van hoofdstuk 5 was te filmisch: vuur, gejaagde mensen en herkenbare gezichten. Dat past
niet bij de echte foto's in de app en las als gegenereerd. Nieuwe lijn voor beelden bij rampplekken: de
nasleep in plaats van de klap, mensen klein en van achteren, geen gezichten, geen vuur, gedempt
en schilderachtig als het weeshuis en de Markt. Elk beeld krijgt een echte foto als voorbeeld voor het
gebouw en de straat (aangeleverd door de maker, zonder hem te tonen). Mag een foto niet worden getoond,
dan blijft hij alleen referentie.

## Een puzzel past op het scherm (75)
Een spelscherm dat scrolt midden in een handeling (de toonbank: mes boven, blok onder de vouw) breekt de
flow. Regel voor puzzels op de telefoon: de interactie moet zonder scrollen passen op 375×667; wat kan krimpen
(de schilderscène) krimpt eerst, tekst die je maar één keer leest staat in de kop, het speelveld krijgt de
rest. Meten kan met een script dat per stap `scrollHeight - clientHeight` leest.

## Polyfork-modellen toegestaan (76)
De maker verruimde regel 3: naast onze eigen Blender-modellen mag het spel de gratis lowpoly-modellen van
Polyfork gebruiken (licentie: games en producten, zonder naamsvermelding; de meshbestanden zijn ook CC BY 4.0).
Alleen de `.glb` van `/cdn`, niet de `.mjs`-programma's of HD-edities als bestand, en elk gebruikt model staat in
`assets/polyfork.json` met de credit (een test controleert dat elk GLB in `public/models` een Blender-script of een registerregel heeft). Ze volgen dezelfde budgetten en materiaalregel (geoptimaliseerd,
eenvoudige kleuren). Voor props en achtergrond waar de stijl past, niet voor mensen. Andere bronnen
blijven uitgesloten. De MCP-server staat in `.mcp.json`; de sleutel staat op de omgeving, niet in de repo.

## Hoe een Polyfork-model in het spel komt (77)
Eén pad, zodat de regel uit besluit 76 te controleren blijft: `scripts/polyfork.cjs` haalt de `.glb` van `/cdn`,
ruimt hem op (weld, dedup, prune, geen compressie) en zet hem in `public/models`; een dier gaat er met
`--static` doorheen (skelet, animaties en normalen eruit, een derde van de driehoeken) omdat het op het
dak toch klein blijft. Het model komt in `assets/polyfork.json`, in `Kit.tsx` (`NAMES`, en `MUTED` voor de
kleur) en de plaatsing staat als gegevens in `rooftop/props.ts`, zodat een test kan nagaan dat alles op het
goede dak staat en niet op de looproute. Kleuren worden gedempt in `Kit.tsx` en niet in het bestand: het
model blijft zoals Polyfork het levert.

## Twee borden kwark: een keuze, geen minigame (78)
Een kind dat zijn eten niet kan verdragen is geen spel om te winnen. Het spelelement is daarom één keuze
bij de zijdeur van de Kindervoeding: geef je kaartje aan een vriend, of ga zelf naar binnen. Geen score, geen
tijd, niets dat mislukt; beide wegen kosten iets, en beide keren terug in de krant en de epiloog. De
getuige (Van der Kist) is bron, geen personage: het kind dat je speelt en Dirk zijn verzonnen, en dat staat
erbij. Wat de bron zegt over het overgeven staat één keer, nuchter, zonder beeld. Waar bronnen over de sterfte
verschillen (comité, gedenkplaat, burgemeester) staat het geschil naast elkaar, niet beslist: ze tellen
mogelijk niet dezelfde mensen. De herstelcode kreeg versie 5 zodat het nieuwe zijspoor en zijn uitkomst
erin passen; de lijsten van oudere versies staan nu vast (`LATER_OUTCOMES`, `V4_OUTCOMES`) en worden niet
meer afgeleid van het einde van `OUTCOMES`.

## Een gezin als rode draad, sterren zonder oordeel (79)
Feedback van een geschiedenisdocent: het spel miste een doorlopend verhaal en een reden om het uit te
spelen. De rode draad is een gewoon gezin (vader, broer, zusje, moeder), omdat de meeste Gouwenaars
niet in het verzet zaten en ook geen slachtoffer of fout waren; de raamvertelling met een leerling in 2026
past bij de klas en bij de wandeling. De scènes zijn fictie, gelabeld, en elk staat op één feit uit het
register. De keuze over Bert heeft gevolgen, maar Bert sterft niet door een keuze: een spel mag een kind
niet straffen voor een morele afweging. Sterren meten alleen vaardigheid (ongezien, op tijd, alle bonnen
goed), nooit wat je kiest; waar een keuze het spel makkelijker of moeilijker maakt (Kees mee, de sleutel van
de kerkzolder) is dat het verhaal, geen straf. Opnieuw spelen verbetert alleen de sterren: de eerste keer
is jouw verhaal, zoals in het echt. Hulpmodus telt gewoon mee voor de sterren. De nieuwe keuze staat bij de
uitkomsten, niet bij de dilemma's, omdat de bitvolgorde van de dilemma's in oude herstelcodes vastligt.

## Gewoon leven, en grijs zonder oordeel (80)
Tweede punt van de docent: de meeste Gouwenaars zaten niet in het verzet, waren geen slachtoffer en waren
niet fout. Daarom een eigen laag naast Sporen, geen deel van de sporen: sporen zijn dingen die je nog kunt
zien, deze verhalen vaak niet. Twee verhalen kregen een klein spel (een ruilketting, een zeilrace) omdat ze
over gewone bezigheden gaan; de rest blijft een kaartje om te lezen. De spelletjes gaan over schaarste en
wind, niet over de oorlog zelf, en hebben sterren voor vaardigheid. Grijze verhalen (het kamp voor verdachte
collaborateurs) staan erbij, omdat ze ook bij gewoon leven horen, maar zonder oordeel: alleen feiten met een
bron en een vraag aan de lezer. Een plek buiten de oude stad (de plassen) staat aan de rand van de kaart en
niet op de wandeling. De herstelcode kreeg versie 7; omdat het versieveld 3 bits is, moet een volgende
uitbreiding een ontsnapping krijgen in plaats van versie 8.

## Klikbare bronnen, met een tussenstap (81)
Derde punt van de docent: bronnen moeten klikbaar zijn. De links staan er nu al, ook bij ongecontroleerde
feiten: die blijven gestippeld, en zelf kunnen nalezen helpt juist bij het controleren. Een link opent in een
nieuw tabblad zodat de voortgang en de wandeling blijven staan, met eerst een korte melding met de site: een
12-jarige verlaat het spel niet ongemerkt. Een feit noemt zijn bronnen in woorden (`source`, zoals een
voetnoot) en daarnaast als verwijzingen naar één register (`refs.ts`), zodat dezelfde bron één adres heeft en
de bronnenlijst in "Over dit spel" vanzelf compleet is. Boeken en archiefstukken die niet online staan linken
naar de catalogus en zeggen dat ook; geen link verzinnen waar geen adres bekend is.

## Een echte foto, ingekleurd en bewogen, met het origineel ernaast (82)
De maker leverde een oorlogsfoto van Gouda (rook boven de daken) met geregelde rechten en vroeg om een
subtiel ingekleurde, kort bewegende versie voor de krant. Regel 7 verbiedt nagemaakte archieffoto's; dit is
geen nagemaakte foto maar een bewerking van een echte, en dat moet je zien. Daarom: op het beeld zelf staat
"AI-inkleuring en beweging", het bijschrift zegt dat kleuren en beweging verzonnen zijn, en met één tik zie je
de echte foto. Het filmpje speelt één keer en blijft dan op het laatste beeld staan (een lus van rook en
lopende mensen zou terugspringen), met "minder beweging" staat er een stilstaand beeld. De inkleuring houdt
alle licht en donker van het origineel: de AI levert alleen de kleur, die over de originele grijswaarden
wordt gelegd, zodat er geen detail wordt verzonnen of weggepoetst. Bij de beweging (rook, de mensen op
straat) verzint de AI wel iets; dat is een keuze van de maker en staat in het bijschrift.

## Uitleg vooraf, een menu, en een tas die iets laat zien (83)
De kaart had drie knoppen zonder woorden en een tas die vooral een lijst was, met de instellingen en de
herstelcode eronder. Nu: één tandwiel voor het menu (zo werkt het, instellingen, geluid, over dit spel, de
herstelcode, opnieuw beginnen) en drie knoppen met een woord eronder: TAS, SPOREN, GEWOON. Sporen (een oog,
oker) en gewoon leven (een huisje, beige) hebben elk één teken in een ring, en datzelfde teken staat op de
kaart, op de knop en boven de lijst. Hun plek op de Blaeu-kaart is met de hand gezet, net als de adressen:
een rechtlijnige omrekening van gps naar de kaart van 1649 zat er tot 6% naast. Een spoor dat je hebt gezien
kleurt in. De uitleg komt één keer, na de keuze jongen of meisje en vóór de proloog (die over de tas gaat,
dus de knop heet "Open de tas"); spelers met een bestaande voortgang zien hem één keer bij "Ga verder", en
hij staat in het menu en op het beginscherm. De tas is de tas uit de proloog: open op een tafel, met de
nieuwste stukken ernaast als tekeningen, en elk stuk als kaart om te bekijken. Na een avond (en de scène
thuis) meldt "In je tas gestopt" wat erbij kwam, en de knop houdt een rood stipje tot je de tas opent. De
tekeningen (15 soorten voorwerpen) komen uit één Higgsfield-vel in de stijl van de krant-tekeningen; ze tonen
wat voor ding het is, niet het echte voorwerp, en dat staat erbij. Het kruis op het gedenkblad is weggehaald:
dat blad hoort bij een joods gezin. Hoge beeldkwaliteit staat nu standaard aan, ook in bestaande saves
(versie 3); wie het hapert, zet het uit in de instellingen.

## Muziek: één thema, een variant per plek, spanning die meegaat (84)
De muziek is met Suno gemaakt rond één thema ("D1": D-mineur, piano en strijkers), in varianten die de
maker per plek koos: rustig voor titel en kaart, hedendaags en intiem voor de proloog in 2026, een koraal
met orgel en klokken voor de Sint-Jan, jagende strijkers voor de daken, ingetogen piano voor Oosthaven 31,
een wiegend bootlied voor de nachtvaart, cello en orkest voor het vluchtspoor en een zachte wals voor mei
1945. Zijsporen nemen de variant van hun plek of tijd (Synagoge: de piano van de Oosthaven; Stadhuis 1940:
de Sint-Jan; gewoon leven: het kaartthema). Een eerder voorstel voor de Oosthaven, een eigen nigun in de
gebedsmodus Ahava Rabbah (`assets/music/nigun.py`), is bewaard maar niet gekozen; "Jeruzalem van goud" kon
niet (1967, beschermd, en past niet in 1942).
De nummers worden als buffer gedecodeerd en sample-precies herhaald: `assets/music/loops.py` zoekt twee
plekken die op elkaar lijken (harmonie en klank, en de aanslagen voor de maat), en voor de twee ritmische
stukken komen de lusgrenzen uit Suno's maatanalyse, op de eerste tel van dezelfde frase. Mono AAC 64 kbps,
afgesneden na het luspunt: 7,7 MB voor acht nummers, en alleen het nummer van het scherm wordt geladen.
De lagen in de minigames zijn niet uit stems gemaakt (dat kostte 150 tegoed en extra downloads) maar zo:
rustig klinkt de muziek ver weg (laagdoorlaatfilter op 1,4 kHz), en hoe dichter het gevaar (zoeklicht,
lawaai bij de wacht, een bom die valt; `roofDanger`, `canalDanger`, `bikeDanger`) hoe verder het filter
opengaat; daarboven komt een trillende lage cluster in de toonsoort van het stuk en een hartslag die
versnelt. Belangrijke geluiden (fluit, sirene, klok, inslag) drukken de muziek even weg. Een keuze, iets in
de tas en een afgesloten hoofdstuk hebben elk een korte toon; die van het hoofdstuk is de slotcadens van het
epiloog. Muziek heeft een eigen schakelaar naast geluid en achtergrondgeluid.
Twee verschillende stukken klinken nooit tegelijk: een crossfade tussen twee nummers (en de Sint-Jan staat
in Es, niet in d) klonk als muziek door elkaar. Nu zakt het oude stuk in 0,9 s weg, volgt een ademhaling
van 0,25 s en komt het nieuwe op; na de slottoon van een hoofdstuk wacht het kaartthema tot het akkoord
is uitgeklonken. De lus-crossfades binnen één nummer zijn 1,5 s (de ritmische stukken 0,5 s).

## Sporen en gewoon leven, uitbreiding (december 2026)
Elke wandelstop heeft nu minstens één spoor. Het spoor bij Oosthaven 31 is stil: hoofdstuk 3 heeft geen
score, dus dit spoor heeft geen stempel, geen geluid en telt niet mee in de teller of in "uitgespeeld";
de speler kan alleen aangeven dat die heeft stilgestaan. Gelezen verhalen in Gewoon leven tellen wel
mee, net als sporen: ze staan in dezelfde `seen` (sleutel `gewoon:<id>`), zodat er geen nieuwe
save-versie nodig was. Twee verhalen (fiets, radio) hebben geen beeld: liever niets dan een gegenereerd
"archiefbeeld". De foto's komen van Wikimedia Commons, niet uit de beeldbank van het Streekarchief: die
staat achter een botbeveiliging die we niet omzeilen. Commons weigert scriptdownloads vanaf de
cloudserver; die weigering omzeilen we evenmin, dus `npm run archive` draait op een eigen computer. Wie
er waarschijnlijk op Toon Pille schoot, staat er bewust niet in: een naam met ‘waarschijnlijk’ is te
zwaar zonder primaire bron. Spertijd (G4) en de volkstuinen (G5) zijn niet gebouwd: te weinig Goudse
bron, en de Korte Akkeren liggen buiten de kaart.

## Hoofdstuk 6, De rit (december 2026)
Een nieuw hoofdstuk naar het verhaal van Natura (Gouwe 30) uit Van Dam, *Gouda in de oorlog*, p. 131–132:
met paard en wagen graan van Boskoop naar een molen in de stad, door een controle bij een brug. Het
hoofdstuk heeft intern id 7 en wordt als hoofdstuk 6 getoond (`chapterNumber`): id 6 is al jaren de
epiloog in de herstelcode, de familiescènes en "uitgespeeld", en dat hernummeren zou oude codes breken.
`playOrder` zet de rit tussen 5 en de epiloog. Overdag en isometrisch, zonder tijdsdruk: de spanning zit
in hoe hard je rijdt en of de telling klopt, niet in een klok. Te hard rijden kost zakken; wie zakken
weggeeft aan mensen langs de weg, komt met een vrachtbrief die niet klopt bij de soldaat. Nooit een game
over: ook een wagen die wordt ingehouden komt bij de molen aan.
Alle feiten over Natura staan als onbevestigd in `facts-natura.ts`. Echte personen uit het boek
krijgen geen 3D-figuur en geen dialoog; de mensen in de scène zijn verzonnen en zo gemarkeerd. Het adres
(Hoge of Lage Gouwe 30) is niet zeker, dus de wandelstop wacht (`offWalk`). Welke molen het was en of die
in 1945 nog draaide weten we niet: daarom een molenromp zonder wieken en geen naam.
Paard en wagen komen van Polyfork; het paard had 1,4 MB aan animaties, `scripts/polyfork.cjs --clips=Walk`
hield alleen de loopcyclus (134 KB; sinds 25 december rekent het spel de gang zelf uit en is ook die weg). De luchtachtergrond en de dossierplaat zijn met Higgsfield gemaakt,
als sfeerbeeld, niet als archieffoto. De herstelcode kreeg versie 8: het versieveld van 3 bits was vol,
dus versie 8 schrijft 0 en daarna een versie van 5 bits; codes van versie 1 tot en met 7 werken nog.

Adres (20 december): de maker kiest de Lage Gouwe 30 (rijksmonument 16785, gepleisterde tuitgevel). Het boek
zegt alleen ‘Gouwe 30’, dus dat staat als aanname in `natura.adres`, onbevestigd en zichtbaar gemarkeerd;
de stop zit op de wandeling tussen de Bonera-gevel en de Markt. De ‘nu’-foto is een Commons-foto in het
publieke domein (`npm run archive`). Beeld: gras, zand en brugplanken zijn met Higgsfield gemaakte
materiaalfoto's, naadloos gemaakt en in wereldcoördinaten op twee schalen gesampled zodat de herhaling
niet opvalt. Eén grondshader tekent gras, zandweg, karrensporen, plassen in de kuilen en de oevers, en
snijdt het water uit (eerder lag het grasvlak over de Gouwe heen). De zon staat laag in het zuiden, voor
de wagen uit: Boskoop ligt ten noorden van Gouda. De wagenbak veert bij kuilen en hellingen en rammelt op
keien en planken; het paard ademt wolkjes in de kou (niet bij ‘minder beweging’).
Bediening (20 december): sturen is slepen waar je wilt over het scherm (een ring toont het beginpunt en
hoe ver je trekt); inhouden is een ronde knop met teugels, vastgehouden, in de stijl van de duimen en de bel
in de andere spellen. De HUD ligt onder de pauzeknop. Kuilen zijn een plas die de lucht spiegelt, met een
scherpe natte rand en een ring donkere modder, zodat je ze van ver ziet aankomen.
Geluid (20 december): kuilen, stoten en kraken zijn procedureel (`lib/rideSound.ts`, Web Audio, geen
bestanden). Een kuil is een doffe dreun met plons en spetters, een rammel van de bak en een plof van de
zakken, sterker naarmate je harder rijdt. Hellingen en de boom geven een houten klop; kraken is een
haperende zaagtand door een smal filter, hoger en dubbel als de lading verder helt. Elk geluid heeft al
een beeld: de bak veert, de balk ‘lading’ kleurt rood en de tekst zegt dat het touw kraakt.

## Polyfork WO2-props (20 december 2026)
Uit de WO2-set van Polyfork (60 delen) passen er zeven bij een bezette Hollandse stad; de rest is front
(tanks, loopgraven, Atlantikwall-versperringen), geallieerd (jeep, Nissen-hut, Bailey-brug) of een persoon.
Gebruikt: slagboom, schilderhuisje, motor met zijspan, verduisterde lantaarn, aanplakbord, zandzakken,
prikkeldraad. De slagboom is een remix met een boom van 4,8 m (het maximum; de weg is 6,2 m breed) en
draait echt open aan zijn eigen scharnier. `scripts/polyfork.cjs` kreeg vier opties: `--variant`,
`--paint` (een kleurvlak overschilderen, op zijn exacte albedo), `--lamp` (een kleurvlak naar het
lampmateriaal: de lichtspleet van de lantaarn) en `--join` + `--quantize` (één mesh, kleine getallen):
zonder die twee kostten de props in Vluchtspoor 39 draw calls, nu 9.
Kleuren: de set is geallieerd olijfgroen; wij schilderen veldgrijs. Het schilderhuisje krijgt zwart-wit
met rode randen en de slagboom rood-wit. Dat is een aanname van de makers over de Duitse
wachtposten, niet nagezocht. Het is geen bewering in de tekst, dus het staat niet in `sources.ts`; wie
een foto van een wachtpost in Gouda vindt, kan de kleuren in één regel aanpassen.
Gemeten: Vluchtspoor 191 draw calls (was 182), Nachtvaart 184–187, De rit 56. 3D per spel: De rit
1428 KB (budget 1,5 MB), totaal 2746 KB (budget 3 MB).

## Filmlook, tweede ronde (20 december 2026)
Korrel en vignet bestonden al (`Cinema`), maar de korrel was egaal grijze ruis met gewone
transparantie: dat legt een grauwe waas over het beeld. Nu is het een tegel van lichte en donkere
korrels rond nul (`FilmGrain`, één keer gemaakt op een canvas), die textuur geeft zonder het beeld
lichter te maken. Het vignet loopt zachter af en is per scène in te stellen: overdag in De rit lichter
en warmbruin, 's nachts zoals het was. De kleurcorrectie kreeg een ‘toe’ (`lift`): zwart wordt nooit
helemaal zwart, koel 's nachts, warm overdag, bijna niet in de brandende straat (daar werd de rook
melkig). Alles zonder extra renderpass; de draw calls bleven gelijk.
Bewust niet gedaan:
- bloom, scherptediepte, bewegingsonscherpte en chromatische aberratie: elk een extra pass over het hele beeld,
  te zwaar voor telefoons (regel 4);
- krassen, stof, flikkering en sepia: dan lijkt de 3D-wereld op een echt archieffilmpje, en dat is
  precies wat het spel nooit mag suggereren (regel 7). Flikkering botst bovendien met de 3 Hz-regel;
- zwarte balken (letterbox): kosten op een staand scherm te veel beeld en zitten de knoppen in de weg;
- camera die trilt of ‘weeft’: misselijkmakend en strijdig met ‘minder beweging’.
Onder ‘minder beweging’ staat de korrel stil.

## Grafische ronde over alle vier de 3D-spellen (21 december 2026)
Doel: een duidelijk rijker beeld binnen hetzelfde budget, zonder nabewerkingspasses. Alles is code; alleen
twee bomen zijn nieuw in Blender (`knotwilg`, `boom_kaal`) en de daken en gevels zijn daar verfijnd. Higgsfield
is niet gebruikt.
- **Spiegeling zonder spiegelbeeld** (`canal/mirror.ts`): de twee rijen huizen worden één keer plat in een
  textuur getekend; water en natte klinkers zoeken op waar een teruggekaatste straal die rij raakt. Een
  echte spiegeling tekent de hele set elk beeld opnieuw.
- **Water** (`canal/Water.tsx`): drie lagen rimpels, ringen van de riemen, een kielzog, lampen als
  lichtpaden. De maan krijgt een vierde, fijnste laag die haar spiegelbeeld in losse vonken breekt; zonder die
  laag was het een witte vlek.
- **Vuur, rook, gloed, druppels** (`canal/cards.ts`): één geïnstantieerde set kaartjes per soort, de vorm
  komt uit de shader. **Mist** (`canal/air.ts`) zit in de materialen zelf en ligt laag boven de grond.
- **Zoeklichten** (`canal/Beam.tsx`): zachte randen, stof in de bundel, en `floor` laat de kegel vlak boven het
  water uitdoven. Zonder dat snijdt de kegel het water en staat er een harde boog in beeld.
- **Vluchtspoor schuift het beeld op** (`TUNING.bike.lens`): de fietser stond achter het opschrift. De camera
  zelf laten zakken kantelt de gevels; een verschoven projectie (zoals een shiftlens) niet. De verschuiving
  volgt de hoogte van het scherm.
- **De rit in februari**: dor riet, rijp, kale bomen en knotwilgen, sloten, stoepranden in de stad.
Gemeten (schaduwen inbegrepen): Nachtvaart 82–125 draw calls en 180–264k driehoeken, Vluchtspoor 121–143 en
190–233k, De rit 54–78 en 127–171k, Over de daken 101–114 en 131–152k. 3D per spel hoogstens 1512 KB (De rit,
grens 1536), totaal 2964 KB (grens 3000): een nieuw model past er alleen nog bij als er iets kleiner wordt.
`tests/graphics.test.ts` bewaakt de grens per spel.

## Het hele spel nagelopen (21 december 2026)
Alle schermen gefotografeerd op 390×844, 360×640 en met de grootste letters, en per scherm automatisch
gemeten: tekst buiten beeld, knoppen kleiner dan 44 px, letters kleiner dan 11 px, contrast onder 4,5:1. Een bot
speelde de zeven zijspoorpuzzels uit via het scherm. Vaste keuzes die daaruit volgden:
- na een opgeloste puzzel schuift het antwoord vanzelf in beeld (`ui/Reveal.tsx`): op kleine telefoons viel
  ‘Verder’ onder de rand;
- in de spelschermen is het statuslabel kort (‘Onzichtbaar’) en legt het opschrift uit waarom; lange labels
  braken af of raakten de pauzeknop;
- een stempel op een foto staat altijd op papier, nooit rood op donker;
- namen met een streepje (Sint-Jan) blijven bij elkaar via `whitespace-nowrap`, niet met onzichtbare tekens: die
  maken de tekst onvindbaar voor zoeken en voor de tests.

## Beeld op het niveau van de dronegame (25 december 2026)
Wens van de maker: neem de eigen dronegame (`guidosoonius-dotcom/dronegame`) als maat, gebruik Higgsfield, en
gebruik de modellen van dat spel opnieuw. Overgenomen is de aanpak, niet de techniek: daar staan bloom,
omgevingsschaduw en een echte spiegel in, en die botsen met regel 4 (geen extra passes op een telefoon).
- **Materiaalbibliotheek uit foto's** (`assets/textures/materials.py`, `canal/library.ts`, `canal/surface.ts`):
  negen gegenereerde materiaalfoto's (`assets/textures/bron/`). Per materiaal een kleurverhouding tot het
  gemiddelde (het model houdt zijn eigen tint) en een hoogte in meters, waar de shader reliëf van maakt.
  Een foto bevat een heel aantal stenen of pannen; de shader geeft elke steen die hij tekent een andere uit de
  foto, dus geen muur herhaalt zich.
- **Ramen met iets erachter** (`canal/panes.ts`): kamers en winkels uit één plaat, op diepte achter het glas;
  's nachts verduisteringspapier met hier en daar een kier.
- **Groen uit uitsnedes** (`canal/Plants.tsx`, `canal/foliage.ts`): riet, gras, wilgentenen en lindeblad. Het
  oude model `riet` is weg.
- **Vuur en rook** (`canal/cards.ts`): 64 beelden uit een gegenereerd filmpje, door de shader op hitte gekleurd.
- **Mensen, boten en vogels uit de dronegame** (`assets/dronegame.json`, `assets/dronegame/`): negen
  voorbijgangers met elf bewegingen, een tjalk, een roeiboot, zwanen en eenden. `dress.py` kleedt ze aan voor
  1940–1945: donkere wol, kousen, leren schoenen, geteerde romp. De fietsers rijden op onze eigen opoefiets: de
  fiets van de dronegame is een Polyfork-model en veel te modern.
- **Kleiner zonder decoder** (`scripts/slim-glb.cjs`): posities in 16 bits, normalen in 8 bits. De kit ging van
  2964 naar 2834 KB terwijl er zeventien modellen bij kwamen. Later ook: hoekpunten die in alles gelijk zijn, staan er nog maar één
  keer in (`weld`). Dat scheelde 176 KB, vooral bij de Polyfork-modellen, en elk model bleef tot op de driehoek gelijk.
- **Eén openingsshot per spel** (`canal/crane.ts`): de camera staat laag of ver weg terwijl je de uitleg leest en
  zwaait daarna naar het speelbeeld. Klok en gevaar wachten tot je iets kunt zien of zelf begint (`wakeUp`).
  Onder ‘minder beweging’ is er geen zwaai.
- **De rit heeft lage winterzon** met resten sneeuw en dun ijs. Dat is sfeer, geen feit over een bepaalde dag.
Gemeten (schaduwen inbegrepen): Nachtvaart 90–125 draw calls en 150–200k driehoeken (blokkenbouw houdt het onder
265k), Vluchtspoor 121–150 en 190–211k, De rit 59–86 en 132–164k, Over de daken 77–116 en 108–150k. 3D per spel:
1165, 1438, 1440 en 921 KB. Niet gemeten: de beeldsnelheid op een echte telefoon. Na de nieuwe molen en het lamoen: De rit
1480 KB, de hele kit 2866 KB (grens 3000); De rit tekent onderweg 66–89 draw calls en 157–178k driehoeken, op het erf tot 193k.

## Achter de Havensluis ligt de rivier (25 december 2026)
De maker vroeg of het klopt dat er huizen achter de sluis staan. Nee: de Haven kwam daar uit op de Hollandse
IJssel (feiten `sluis.rivier` en `sluis.dam`, sinds 26 december 2026 gecontroleerd). Nu houdt de stad op bij de
sluis en ligt erachter open water in het maanlicht.
- **De overkant** (`canal/River.tsx`, `img/canal/oever.webp`) is één gegenereerde plaat, uitgesneden en 90 meter
  verderop gezet: een dijk met boerderijen, geen bestaande plek.
- **Het water** is één vlak in één draw call; `beyondLock` spiegelt daar de overkant en de deuren in plaats van
  de grachtenhuizen.
- **Wegvaren** (`canal/outro.ts`, getest): wie de sluis haalt, ziet de sluiswachter een deur op een kier duwen,
  glijdt erdoor en roeit de rivier op. Zes tot tien seconden, tikken slaat het over; bij een omweg en onder
  ‘minder beweging’ valt het weg. De sluiswachter is verzonnen; de krant beweert niets over hem.
- De bronnen verschillen over het jaar van de afsluiting (1954 of 1956). Daarom staat er ‘in de jaren vijftig’.

**De titel van hoofdstuk 4 (26 december 2026).** "Nachtvaart bij het Verlaat" kon naar een andere sluis wijzen. Het hele hoofdstuk
speelt in de haven, tot aan de Havensluis. Het heet nu "Nachtvaart naar de Havensluis", zoals de sluis ook op de kaart en in de feiten heet.

## Moeilijkheid gemeten met gesimuleerde spelers (25 december 2026)
`tests/players.ts` speelt elk 3D-spel als beginner, gemiddelde, goede speler en als iemand die niet oplet
(reactietijd, ongelijk ritme, vergissingen). `tests/players.test.ts` legt de grenzen vast. Het zijn geen mensen: de
speeltest blijft nodig. Per 200 pogingen, van voor naar na deze ronde:
- **Nachtvaart**, beginner: omweg van 93% naar 24%. Een goede speler blijft in 71% ongezien (met Jaap 57%). De wacht
  luistert eerst en zoekt dan, en op het rode scherm staat waardoor je gezien bent.
- **Vluchtspoor**, beginner: van 0,9 naar 6,3 van de 10 mensen in de kelder. Na een inslag gooien mensen zich plat
  naast de fiets in plaats van onbereikbaar achter je. Alleen zelf aankomen is één ster.
- **De rit**, beginner: was te makkelijk (95% zonder fout), verliest nu gemiddeld één zak. Wie nooit inhoudt, 29.
- **Over de daken** bleef gelijk: 96% van de beginners die wachten komt ongezien over.
Sterren meten alleen vaardigheid, nooit een keuze. Na een zware avond biedt het eindscherm de hulpmodus aan.

## Grote letters op een kleine telefoon (25 december 2026)
Op 360×640 met de grootste letters viel de bovenkant weg van het titelscherm, de scènes thuis en de kaarten over
de 3D-spellen, en lag aan het eind van het verhaal de tijdlijn over de knoppen van de kaart. Vaste regel: wat onder
aan het scherm hangt, staat in een laag die scrollt zodra hij hoger is dan het scherm (`ui/OverScene.tsx` voor de
3D-spellen). De kaart heeft een minimale hoogte voor zijn eigen knoppen. Op een laag scherm past de kop van de
krant op één regel en scrollt de regel over de koerierstas mee.

## Als er onderweg iets misgaat (25 december 2026)
Dit spel wordt buiten gespeeld, op mobiele data. Vijf dingen bleken mis te kunnen gaan, elk nagebootst en getest:
- **Eén bestand komt niet binnen**: dat gaf een witte Engelse foutpagina. Nu vraagt de service worker er drie keer
  om (`public/sw.js`), en anders komt er een Nederlands scherm (`ui/Mishap.tsx`): probeer opnieuw, of lees verder
  zonder dit spel. Het verhaal neemt dan de middelste afloop, zonder sterren (`game/without.ts`). Dat geldt ook voor
  een telefoon die geen 3D kan tonen, en wie langer dan 20 seconden op het laden wacht, krijgt dezelfde uitweg.
- **De telefoon heeft nog bestanden van de vorige versie**: de service worker gaf eerst het oude model en haalde pas
  daarna het nieuwe op. Met nieuwe code liep De rit daarop vast en bleef Nachtvaart zwart. Elk bestand van een
  3D-scène heeft nu een stempel van zijn inhoud in het adres (`lib/asset.ts`, gemaakt in `next.config.ts`; een test
  bewaakt dat niemand het vergeet). Zo'n bestand wordt één keer opgehaald en daarna niet meer: minder data.
- **De telefoon neemt het 3D-beeld weg** (weinig geheugen, een andere app): het spel pauzeert en `GameCanvas` bouwt
  het beeld opnieuw op. De stand van het spel staat buiten het canvas en blijft.
- **Het openen**: het eerste beeld hield de pagina seconden vast. Nu worden de shaders vooraf gemaakt, ook die voor de
  spiegelingen, achter een doek (`canal/curtain.ts`). De uitleg is meteen te lezen, op de knop staat LADEN tot de
  scène er is. Op deze machine duurt het niet korter: hier ontbreekt de uitbreiding waarmee een telefoon shaders
  naast de pagina maakt. Een canvas dat zelf infadet gaf in Chrome soms een gat in het beeld; vandaar het doek.
- **De telefoon op zijn kant**: de kist van hoofdstuk 1 paste dan niet meer in beeld en de klok liep door. Nu vraagt
  `ui/Upright.tsx` om de telefoon rechtop te zetten en staat alles stil (`lib/pause.ts`). Wie dat niet kan, bijvoorbeeld
  met een houder aan een rolstoel, kiest ‘Toch zo spelen’: alle spellen werken ook liggend, de kist ligt dan naast de
  panelen.
- **Grote letters in de krant**: lange woorden liepen van de pagina af (‘kaarsenfabriek’ zelfs met gewone letters).
  De twee kolommen worden er nu één zodra de letters er te groot voor zijn.

## Wat een filmpje van het spel liet zien (25 december 2026)
Losse foto's van het spel waren goed, maar bij het opnemen van een doorlopend filmpje kwamen deze fouten boven:
- **Per beeldje in plaats van per seconde.** Tegen een puinhoop halveerde de snelheid bij elk beeld. Op een telefoon met
  120 beelden per seconde hing je daar 13 seconden, met 30 beelden 6. De bots draaien op 30 en merkten niets. Nu is het
  overal ruim 4 seconden als je niet stuurt, met één klap en de regel ‘Puin op straat. Stuur eromheen!’.
  `tests/rate.test.ts` speelt alle vier de spellen op 30, 60, 120 en 144 beelden per seconde en vergelijkt de ritten.
- **De fietser viel uit beeld** langs de stoep: op een smal scherm volgde de camera te weinig opzij. Nu volgt hij los in
  het midden en strak aan de kant (`bike/framing.ts`). Kees rijdt altijd aan de straatkant, om het puin heen.
- **De stoep is 14 cm hoog**, maar de wielen zakten erin. De fiets gaat nu de stoeprand op. Alles wat op de stoep staat
  staat in één lijst (`bike/course.ts`): daar rijden jij en de voorbijgangers omheen. Wie staat te wachten, stapt opzij.
- **Een inslag** gooide gladde blokjes rond en het stof eindigde in een rechte streep op straat. Nu zijn het ruwe brokken
  en splinters die blijven liggen, dunt het stof uit boven de grond en blijft er een zwartgeblakerde plek achter.
- **De riemen** staken door de kademuur. Langs de kade en langs een aangemeerd schip sleept de riem aan die kant nu
  langszij (`canal/oars.ts`), en de boot raakt de meerpalen niet meer.
- **De handen** van alle fietsers hingen achter het stuur. Ze houden het nu vast.
- **Wie meegaat** paste niet in de openingsshots. Kees' arm hing pal voor de camera: hij wacht nu iets verderop, laat je
  voorbij en sluit achter je aan (`followKees`). Op het dak viel hij van het beeld af. Jaaps voeten staken door de
  achterkant van de boot.
- **Een gestreepte luifel** aan het laatste huis bij de sluis leek tegen het water op een vlag. Daar staat nu een huis
  zonder winkel.
- **De zwanen** zwommen zo dicht langs de boot dat een riem over hun rug ging. Vogels zien de boot nu op 12 meter
  aankomen, maken ruimte, zo nodig naar de overkant, en zwemmen dan met de boot mee: dwars op de boot lag hun staart
  nog steeds onder het blad. Ze houden ook onderling afstand, elk met een eigen koersje; anders lijken twee zwanen
  stempels (`canal/birds.ts`; `tests/birds.test.ts` vaart alle koersen na en telt het hele lijf).
- **Minder beweging** maakte de lichtflits van een inslag niet zachter. Nu blijft er een kwart van over.
- **De rit hield midden op de weg op.** Je zag de molen, het doel van de hele rit, aan het eind niet eens: het beeld keek
  recht op de keien. Nu loopt het paard na de finish vanzelf het erf op (`ride/arrive.ts`, getest), zakt de camera naar
  ooghoogte, komt de molenaar naar buiten en gaan de zakken met de takel omhoog (`MillYard.tsx`). Daarna schuift de
  camera naar achteren, zodat molen en wagen boven de tekst blijven. Zes tot acht seconden, tikken slaat het over, onder
  ‘minder beweging’ staat de wagen er meteen. Niets hiervan telt mee. De molen (`build_molen.py`) heeft nu planken, een
  stelling, ramen en een molenhuis, en nog steeds geen kap of wieken: of hij in 1945 draaide, weten we niet. Teer is
  dof (anders glom de molen beige in de lage zon) en sneeuw op verre daken vormde een stippelraster; dat is nu weg.
- **Bij het weggaan** rekende een 3D-spel nog door terwijl het vervaagde. Nu blijft het laatste beeld stilstaan
  (`GameCanvas`): het oude scherm is op deze machine na 0,44 seconde weg in plaats van na 1,35 tot 1,65.

## Geluid dat bij het beeld hoort (25 december 2026)
- **Wat ontbrak.** Je zag een paard, een beslagen wagen en brandende huizen, maar je hoorde alleen de kuilen en de bel.
  Roeien was één plons, lopen op het dak een zachte tik die op een telefoon wegviel.
- **De rit:** elke hoef klinkt op het moment dat hij in beeld neerkomt (`landed` in `ride/gait.ts`, getest in
  `tests/gait.test.ts`), op wat eronder ligt: dof op zand, klinkend op keien, hol op de planken
  van de brug. De voorhoeven klinken dus eerder op de brug dan de wielen. De ijzeren banden ratelen mee, harder en sneller met de
  vaart. Zo hoor je ook waar je langzaam moet: het geluid verandert op de plek waar de lading gaat schuiven. Staat het paard
  stil, dan blaast het hoorbaar uit bij zijn eerste ademwolk. En de Gouwe kabbelt.
- **Vluchtspoor:** de branden loeien en knetteren, harder naarmate je dichterbij bent en van de kant waar het brandt
  (`fireHeard` in `bike/street.ts`), en de fiets rammelt over de keien (`lib/streetSound.ts`).
- **Nachtvaart:** een riem tikt in de dol, bijt in het water en druipt na, links en rechts apart. Hoe meer lawaai de boot
  maakt (het metertje), hoe harder en helderder; slaat de Sint-Jan, dan blijft er bijna niets van over. Zo hoor je de
  regel van het spel. **Over de daken:** voetstappen op gebakken pannen, en gerinkel bij een harde landing of
  een sprong die te vroeg kwam (beide in `lib/nightSound.ts`).
- **Geen bestanden:** alles bestaat uit losse tikken die op de telefoon worden uitgerekend (`lib/knocks.ts`, afgespeeld door
  `lib/voices.ts`). Dat gebeurt terwijl de uitleg openstaat, één stukje per beeld, zodat er niets hapert.
- **Afgesteld op een telefoon.** Een telefoonspeaker geeft onder ongeveer 450 Hz bijna niets. De eerste planken klonken op
  180 Hz: mooi op een koptelefoon, weg op een telefoon. Alles is daarom ook door zo'n filter gemeten, naast de muziek die er
  dan speelt. Gemeten, niet beluisterd: of het prettig klinkt, moet een mens zeggen.
- **Wat doorgaat, kan uit:** vuur, wielen en water zitten achter ‘Achtergrondgeluid’; hoeven, riemen, voetstappen, bel en
  inslagen zijn effecten.
- **Samen niet harder dan de luidspreker kan** (26 december). Bij het nameten van het filmpje bleek het vuur bij het ingestorte huis
  luider dan de inslag, terwijl je daar juist staat te lezen. Het blijft daar nu op afstand (`TUNING.bike.end.fire`). En alles wat
  tegelijk klinkt, gaat als laatste door één bocht (`bend` in `lib/knocks.ts`): tot 0,7 verandert er niets, daarboven buigt het
  geluid af in plaats van te kraken.
- **De sirene ging mee naar de kaart** als je Vluchtspoor vroeg verliet, en klonk dubbel na ‘Opnieuw’. `letGo()` laat nu alles
  wat van een spel nog klinkt in een halve seconde los.
- **Kon de Sint-Jan in oktober 1944 nog slaan?** Het spel vertelde bij het stadhuis dat ‘de klokken’ uit de toren waren
  gehaald, en liet ze in Nachtvaart toch slaan. Volgens Wikipedia gingen er in 1943 twee van de vier weg en bleven de twee
  grootste hangen, omdat ze aan het carillon vastzaten. De regel van het spel blijft dus, de zin bij het stadhuis is
  minder stellig, en de krant van Nachtvaart vertelt het (`sintjan.klokken`, nog niet nagekeken).

## Paard en wagen van dichtbij (25 december 2026)
- **Wat er mis was.** In het slotshot staat de wagen ineens dichtbij. De dissel van het model, gemaakt voor twee paarden, lag
  plat op de grond tussen de benen van ons ene paard. De schenen van de koerier staken door het voorschot in het paard, zijn
  handen hielden niets vast en het tuig verdween hier en daar onder de huid.
- **Nu:** het paard loopt in een lamoen (`build_lamoen.py`): twee bomen langs de flanken, een zwenghout met strengen, een draagriem
  en een broek. Het staat een halve meter verder naar voren (`HORSE_Z` in `ride/team.ts`). De koerier zit op een bankje boven op de
  bak, de voeten op een plank, met de teugels echt in de hand (`ride/reins.ts`); houdt hij in, dan leunt hij achterover en gaat het
  hoofd van het paard omhoog. De dissel is van het Polyfork-model af (`--trim`) en het paard houdt al zijn driehoeken (`--full`):
  half zo fijn zakte het tuig in de huid. Eén paard in een lamoen is gewoon passend tuig, geen bewering over de echte rit.
- **De gang wordt uitgerekend, niet afgespeeld** (`ride/gait.ts`, `ride/legs.ts`). Het model had alleen een stap. In draf ging die
  sneller, en stond de wagen stil, dan bevroor het paard midden in een pas. Nu blijft elke hoef op zijn plek op de weg tot hij wordt
  opgetild, ook bij wegrijden, inhouden, sturen en de bocht het erf op. `tests/gait.test.ts` rekent dat na: hooguit 1,5 cm, in een
  bocht 3,5 cm omdat het paard op zijn hoef draait. Stappen gaat in vier tikken, draven in twee, met een moment dat alle hoeven los
  zijn. Staat het stil, dan zet het zijn benen één voor één recht, ademt, draait een oor en zwaait met zijn staart. Het
  loopfilmpje is uit het bestand: 100 KB in plaats van 138.
- **Vroeg iemand om een zak,** dan stond de wagen in één beeld stil, ook uit volle draf. Nu rolt hij uit en blijft hij naast de
  vrager staan (`halt` in `ride/sim.ts`, `TUNING.ride.halt`).

## Alles met beide benen op de grond (25 december 2026)
- **Contactschaduwen** (`canal/contact.ts`, `canal/Contact.tsx`). De zon geeft één schaduw, maar in de schaduw van een huis had
  een wiel er geen: wielen, hoeven, voeten, fietsen en zakken leken een vingerbreed te zweven. Onder alles wat de grond raakt
  ligt nu een zachte donkere vlek die meebeweegt en vervaagt als een hoef of voet omhoog gaat. Dit is de goedkope vervanger van
  de omgevingsschaduw van de dronegame: ongeveer tachtig vlekken in één tekenopdracht, zonder extra beeldpas (regel 4). In De rit
  en Vluchtspoor; op het water en de daken voegt het niets toe.
- **Wat daarbij boven water kwam.** Op de brug zakten wielen en hoeven twaalf centimeter in de planken. De zakken bij de
  molendeur zweefden. In de lucht die de plassen weerspiegelen zat een harde naad (`assets/textures/horizon.py` maakt de randen
  gelijk). De jute was van dichtbij een visnet: het weefsel is nu twee keer zo fijn. De zandzakken van de wachtpost waren geel als
  stro: per model en per materiaal is de kleur bij te stellen (`tone` en `under` in `canal/looks.ts`).
- **De controlepost.** De slagboom ging dwars door het dak van het wachthuisje, het prikkeldraad stak in een gevel, en de soldaat
  schoof zijwaarts langs het paard terwijl de tekst zei dat hij telde. Nu staat de boom naast de stoeprand (`ride/RideWorld.tsx`).
  De soldaat (`ride/Soldier.tsx`) steekt zijn hand op als de wagen komt en stapt naar voren, zodat hij ook bij een vroege stop op
  tijd bij de lading is. Hij loopt erheen, telt met zijn vinger langs de zakken en tikt tegen zijn helm, of wijst aan wat hier
  blijft. Die zakken liggen daarna naast de post.
- **Figuren zonder binnenwerk** (`_figure.py`). De generator had onder elke lange jas ook een lijf, een broek en een zwarte
  voering verzonnen. Bij het lopen kwamen die als donkere vlekken door de stof, en bij de soldaat en de man waren ze bijna de
  helft van alle vlakjes. `hollow` haalt weg wat van geen enkele kant licht ziet, `tuck` maakt de benen dunner waar de jas ze
  verbergt, en `legs` geeft de vrouw de benen die onder haar rok ontbraken: bij het rennen liepen haar laarzen los van haar mee.
  De driehoeken die vrijkwamen, zitten nu in de buitenkant.
- **Omlopen.** Wie in Vluchtspoor achter je aan loopt, gaat om het puin heen in plaats van erdoor (`around` in `bike/course.ts`,
  getest). In De rit blijven drie voorbijgangers staan voor de brug en voor de vrouw met de lege tas: bij een trage speler liepen
  ze anders door de leuning of door haar heen.
- **De sluisdeur draaide de verkeerde kant op.** Eén minteken: het model zwaaide naar de stad, terwijl de boot, de sluiswachter en
  de test uitgingen van een deur die naar de rivier opengaat. De boot voer er dus dwars doorheen. De hoek staat nu op één plek
  (`swing` in `canal/outro.ts`) en de test hangt de deur op zoals het spel het doet. Les: een test die de vorm van een model
  natekent, bewijst niets over het model zelf.
- **Watervogels kijken waar de boot heen gaat.** In 60–80% van de tochten van de proefspelers voer de boot even door een eend of
  een zwaan: de oude test voer alleen rechte lijnen. Een vogel kiest nu de baan over de vaart met het minste gevaar en komt nooit
  meer in de romp, in een aangemeerde schuit of in de kade (`canal/birds.ts`, getest met alle vier de soorten spelers).
- **Vooruit trappen.** Alle fietsers trapten achteruit, en veel te snel; de fiets had geen trapas. Er zitten nu cranks en pedalen
  aan het model (`Cranks` in `fiets.glb`) die met de voeten meedraaien, 1,4 rad per meter: 67 slagen per minuut bij 5 m/s.
- **Voeten staan stil op de grond.** De passen van de eigen figuren waren op het oog geschat. Ze zijn nu gemeten aan de voet die
  draagt (lopen 0,79 en rennen 4,7 m/s bij gewone pasjes), en wie sneller of langzamer gaat, neemt ook grotere of kleinere
  passen (`stretch` in `canal/Figure.ts`). De voet gleed 20 tot 36% van de weg mee, nu 2 tot 5%.
- **Ieder zijn eigen trapper.** Sinds de cranks klopte de draairichting, maar de linkervoet stond op de rechtertrapper en andersom:
  van achteren, en zo zie je een fietser het hele spel, zat iedereen met gekruiste benen op de fiets.
- **Mensen op de stoep lopen ergens omheen.** De vluchtende mensen in Vluchtspoor liepen in rechte lijnen door brandjes, het ingestorte
  huis en elkaar (11% van de tijd dat je ze zag). Ze zijn nu een eigen rekenmodel (`bike/crowd.ts`, getest met hele ritten van de
  proefspelers): ze gaan om alles op de stoep heen (één lijst: `STREET.things`), houden in op smalle plekken, laten jou voorgaan
  en verdwijnen aan het eind echt door de deur van de schuilkelder.
- **Doorlopen.** Voorbijgangers in De rit bevroren halverwege een pas zodra er een vraag openstond. Ze lopen nu door.
- **Het einde van Vluchtspoor is te zien.** De tekst vertelde over een kelderdeur, een man en Gerrit, maar in beeld fietste je tegen
  een gevel met een boekenkast achter het glas en verdween iedereen in één beeld. Nu heeft de schuilkelder een echte deur met een
  trap naar beneden (`build_schuilkelder.py`), en elke afloop een eigen slotbeeld (`bike/arrive.ts`, `endings.ts`): iedereen gaat
  één voor één naar binnen, jij laat je fiets vallen en gaat als laatste, en de deuren gaan dicht; mist er iemand, dan kijkt Gerrit
  je aan en rent de rook weer in; bij het ingestorte huis graaf je naast de man tot er iets beweegt; ben je te laat, dan stijgt de
  camera boven de straat. Een tik slaat het over, bij ‘minder beweging’ staat het laatste beeld er meteen.
- **De man en Gerrit bestaan nu echt** (`bike/cast.ts`): ‘Een man springt voor je wiel’ stond alleen in de tekst. Hij rent op je af,
  houdt je stuur vast en gaat na je keuze graven. De camera komt bij die vraag dichterbij, van zijn kant, zodat je zijn gezicht
  ziet. Beiden zijn verzonnen; Gerrits lichte helm en witte band zijn algemene kenmerken, geen bewering over de Goudse
  luchtbescherming.
- **Alles op één plek doorgerekend, los van het tekenen** (`bike/stage.ts`): wie er op straat is, loopt door bij de vraag en na de
  afloop. Getest (`tests/bike-end.test.ts`): niemand verdwijnt op straat of verspringt, de deuren gaan pas dicht als iedereen
  binnen is, en het duurt op een trage telefoon even lang als op een snelle.
- **Over de daken eindigt bij Hendrik** (`rooftop/arrive.ts`, `PrintShop.tsx`). De tekst vertelde over een dakraam, een drukker en
  een achterdeur; in beeld bleef je gewoon bij de laatste schoorsteen staan. Nu heeft elke afloop zijn eigen beelden. Ongezien: je
  knielt op de pannen en tikt drie keer, de pers valt stil, het gordijn gaat opzij, Hendrik kijkt op en doet de lamp uit. Gezien:
  je houdt het raam open voor Kees en laat je zakken, het klapt dicht, en het zoeklicht vindt een leeg dak. Te laat: zwart, en dan
  de steeg, waar je op de achterdeur bonst tot er licht beweegt. Een tik slaat het over; bij ‘minder beweging’ staat het laatste
  beeld er meteen. Het dakraam is verduisterd, zoals in november 1942 moest: tot het gordijn opengaat zie je alleen een kier.
- **Kees blijft in beeld.** Aan de donkere kant van een schoorsteen viel Kees op een staand scherm links buiten beeld (bij de eerste
  twee helemaal), en de koerier zat tegen de rand. De camera draait nu mee met wie opzij kruipt, met Kees erbij iets verder
  (`ASIDE` in `RoofActors.tsx`). Gemeten op 390×844 en op een smalle telefoon van 360×840: allebei steeds minstens 7% van de rand.
- **Ook de omweg in Nachtvaart is te zien** (`comeRound` in `canal/outro.ts`). Wie te vaak gezien werd, kreeg de tekst over Maries
  sloot terwijl het beeld in het zoeklicht bleef hangen. Nu wordt het zwart, en een uur later komt de boot van opzij de rivier op,
  door het maanlicht, voorbij de sluis die dicht blijft. Zo eindigt elke afloop van de vier 3D-spellen met beeld.
- **Een zak weggeven is te zien** (`ride/gift.ts`, `Askers.tsx`). De belangrijkste keuze van De rit had geen beeld: de zak stond in
  één tel op de handkar, en bij de vrouw lag hij buiten beeld terwijl zij met lege handen wegliep. Nu gaat hij over de zijplank,
  laat een gat in de lading, neemt de man hem op zijn schouder mee naar zijn kar en knielt de vrouw erbij. Het paard wacht tot de
  zak ligt. Wie doorrijdt, leest wat de achterblijvers doen; het spel oordeelt niet en het kost geen ster.
- **De mensen van De rit zie je van dichtbij** (`ride/closeUp.ts`). Rijden doe je van schuin boven, zoals gekozen: zo zie je de
  kuilen aankomen. Maar wie om een zak vroeg was een poppetje van een centimeter, en de soldaat die telt ook. Staat de wagen
  stil, dan zakt de camera nu naar hen toe: over de schouder van de voerman naar de man en het meisje, naar de vrouw die zich
  aan de wagen vasthoudt met de wachtpost achter zich, en langs de lading met de soldaat mee. Daarna gaat hij weer omhoog, en
  dat is klaar als het minstens drie seconden duurt voor er iets te ontwijken valt (`tests/closeup.test.ts`). Bij ‘minder
  beweging’ blijft hij boven. Van dichtbij moest de tekst ook kloppen: er staat geen hek bij de vrouw, ze had geen tas en hield
  geen teugel vast, en de man laat zijn handkar staan. Wat de soldaat houdt, verdwijnt niet meer in één beeld van de wagen maar
  zak voor zak, terwijl de stapel bij zijn hokje groeit. De voerman kijkt mee (`whom`): naar wie iets vraagt, naar de zak die
  over de zijplank gaat en over zijn schouder naar de soldaat.
- **Wie dichtbij komt, heeft een gezicht.** De vrouw langs de weg was gemaakt voor een menigte: 680 driehoeken en een plaatje van
  256 beeldpunten, haar gezicht was van dichtbij een vlek. En ‘de man’ met de handkar was het model van een vrouw met een baret.
  Nu komen zij en de man uit de gedetailleerde versie van de dronegame (`LOD` in `assets/dronegame/dress.py`), met een derde minder
  driehoeken in jas en benen; hoofd en handen bleven zoals ze waren (`lighter` in `unpack.mjs`). De man heeft een grijze wollen jas,
  de vrouw is de vrouw met de baret. Haar hoofddoek leek van dichtbij te veel op een sluier van nu. De handkar kreeg spaakwielen in
  plaats van grijze schijven. In de rij voor de winkel staat nu iemand anders dan de vrouw die je net sprak.
- **De voerman heeft armen.** Van achteren zag je alleen een romp: zijn armen staken gestrekt vooruit. Nu houdt hij de teugels voor
  zijn buik, met gebogen ellebogen. En achter zijn oren zaten twee gaatjes in het model; sinds de binnenkant van een figuur donker
  is, waren dat zwarte ruitjes. `mend` in `assets/blender/_figure.py` maakt zulke gaatjes dicht bij alle vier onze eigen figuren
  (48 driehoeken samen, de rest van de modellen bleef gelijk). Het koper op het tuig is nu zo groot als een gesp en glimt.
- **Een opoefiets heeft een stuur dat naar je toe komt.** Gemeten: niemand op de fiets kon bij de handvatten, ook de koerier niet.
  Ze zaten 20 cm te ver weg, dus alle armen stonden strak en de handen van de voorbijgangers hingen boven het stuur. Het stuur
  buigt nu ver naar achteren, zoals bij elke fiets waarop je rechtop zit (`build_fiets.py`, `GRIP` in `canal/cycling.ts`).
- **Een zak gaat om je hoofd heen.** Van dichtbij viel op dat de man de zak recht omhoog tilde, dwars door zijn hoofd (gemeten: bijna
  het hele hoofd zat er even in). Nu zwaait hij hem langs zijn rechterkant omhoog, met beide handen eronder en zijn hoofd opzij
  (`held` in `ride/gift.ts`, `GRIPS` in `Askers.tsx`), en legt hij hem met beide handen in de kar. Wie om moet draaien, doet dat
  eerst en loopt dan pas, met een zak op de schouder langzamer (`tests/gift.test.ts` meet de afstand tot zijn hoofd en of er
  ergens een ruk in zit).
- **Geen gat in de stoep.** Onder het wachthuisje en de zandzakken bij de slagboom lag één grote contactschaduw: het leek een
  zwarte kuil. Het hokje en de muur hebben nu elk hun eigen plek (`canal/contact.ts`).
- **De drukkerij achter het glas is een plaatje** (Higgsfield, `assets/textures/bron/drukkerij.webp`; Hendrik is verzonnen). De shader
  legt het twee meter onder de ruit (`rooftop/pane.ts`), zodat het meeschuift als de camera beweegt. Een echte kamer met pers,
  tafels en een man had veel meer driehoeken en megabytes gekost.
- **Eén lamp met drie banen** (`rooftop/heroLight.ts`): het zwakke licht bij de koerier wordt aan het eind het licht dat uit het
  dakraam valt, of het licht langs de achterdeur. Een extra lamp had elk vlak van de hele tocht duurder gemaakt (regel 4).
- **Wie springt, komt eerst neer.** Werd je midden in een sprong betrapt, dan bleef je anderhalve seconde stil boven de steeg
  hangen (bij wie nooit oplet: één op de vijf keer). En wie van het dak werd verjaagd, hoorde de klok slaan terwijl het nog geen
  acht uur was.
- **De binnenkant van een jas ligt in het donker.** Bij elke plooi scheen het verlichte binnenste er als een stippellijntje doorheen
  (`rimmed` in `canal/Figure.ts`).
- **Gemeten na deze ronde** (schaduwlaag inbegrepen; grens ongeveer 200 en 270k): vaart 96–173 draw calls en 152–253k driehoeken,
  bombardement 143–195 en 182–253k (de slotbeelden 92–99 en 110–124k), De rit 64–94 en 138–211k (het meest van dichtbij, bij de
  vrouw), daken 120 en 156k (de slotbeelden 65–77 en 89–117k). De modellen samen: 2821 KB.

## Extra grafische stand: gloed en echte spiegelingen (26 december 2026)
De maker koos ervoor regel 4 te verruimen, alleen voor snelle telefoons en alleen hiervoor. Op andere telefoons blijft alles zoals
het was: zes momenten uit alle vier de spellen zijn beeldpunt voor beeldpunt met de vorige versie vergeleken, en het verschil is een
paar tinten in wat rietpunten. Alleen het geschilderde spiegelbeeld van de sluisdeuren is anders: dat volgt nu de schuine stand van de deuren. Er lag een driehoek
licht water achter de deur, en in het slotbeeld een donkere rechthoek met kaarsrechte randen.
- **Drie standen in de instellingen**, onder Beeld: automatisch, aan, uit. Bij ‘automatisch’ tekent het spel achter het doek een paar
  hele beelden en klokt het hoe lang de telefoon erover doet (`Probe` in `canal/quality.ts`). Eerst zonder de extra’s: een telefoon
  die daar al tijd voor nodig heeft, krijgt de vraag niet eens, en wacht dus ook niet langer. Tijdens het spelen kijkt `Quality` mee.
  Zakt het beeld onder de 48 per seconde terwijl de extra’s nieuw zijn, dan gaat eerst de spiegel weg en dan de gloed. Dat wordt een
  week onthouden, per spel. Zakt het later pas, dan is de telefoon warm geworden: dat geldt tot je de pagina opnieuw opent. Bij ‘aan’
  blijven ze aan en geeft alleen de scherpte mee. Staat ‘hoge beeldkwaliteit’ uit, dan vraagt ‘automatisch’ niets.
- **Alleen wat licht geeft, gloeit** (`canal/glow.ts`). De filmkleuring zit in de materialen, dus het beeld is al bewerkt als de
  gloed eroverheen gaat. `unshown` in `canal/grade.ts` rekent het terug naar licht. Sneeuw en een witte muur gloeien daarom niet, een
  zoeklicht en vuur wel. Rook laat vooral rood door: in Vluchtspoor kleurt de gloed oranje.
- **De spiegel tekent de scène nog een keer**, ondersteboven en op halve grootte, met de afstand erbij (`canal/real.ts`). Water en
  plassen buigen hun straal met de rimpels mee tot waar hij iets raakt; verder weg, en waar de rimpels het beeld samenpersen, wordt het
  waziger. Waar het ene ding ophoudt en het andere begint, klopt geen enkel antwoord helemaal. Daar vloeien drie antwoorden in elkaar
  over (dat van stil water, dat langs de gebogen straal, en nog een stap verder); het beste kiezen gaf spikkels langs verlicht riet. In
  de bundel van een zoeklicht kijk je het water in, dus daar spiegelt het minder. Een lamp die achter een muur of
  een romp staat, geeft geen lichtpad meer in het water. Wat zelf op het water of de straat ligt (bladeren, lichtvlekken,
  contactschaduw) staat op een eigen laag en komt niet in de spiegel. Over de daken heeft geen water of straat en krijgt alleen de gloed.
- **Geen tweede set shaders.** Voor een gewoon tussenbeeld maakt three elk materiaal opnieuw, midden in het spel. Een tussenbeeld dat
  zich voordoet als het scherm van een bril krijgt de shaders van het gewone beeld (`screenTarget` in `canal/fullscreen.ts`). Dat is een
  achterdeur, dus `tests/extra.test.ts` kijkt in three zelf of hij er na een update nog is.
- **Geen flits:** de extra’s komen en gaan in 0,4 seconde. In een filmpje van een seconde is het beeld met de extra’s niet onrustiger dan
  zonder (gemeten in Nachtvaart en Vluchtspoor).
- **Neemt de telefoon het beeld weg** terwijl er getekend wordt, dan was het te veel voor zijn geheugen. Het spel pauzeert, bouwt het
  beeld opnieuw op en doet het een trap minder, ook als de speler ‘aan’ koos. Gebeurt het achter een andere app, dan zegt het niets.
Gemeten met beide extra’s (schaduwen inbegrepen): Nachtvaart 144–277 draw calls en 211–396k driehoeken, Vluchtspoor 227–320 en
278–392k, De rit 111–152 en 181–283k; Over de daken (alleen gloed) 130 en 156k. Niet gemeten: een echte telefoon. De grenzen van
‘automatisch’ zijn dus een schatting, en de bewaking tijdens het spelen is het vangnet.

## Twee bronnen maken een feit (27 december 2026)
De maker vroeg alle bronnen na te lopen: wat door minstens twee betrouwbare bronnen wordt gedekt, mag als gecontroleerd gelden. Van de 245
feiten zijn er nu 149 gecontroleerd. De meetlat, wat er fout was, waar bronnen elkaar tegenspreken en wat nog open staat:
`docs/research/feitencontrole.md`.
- **De hele zin telt.** Zegt een tweede bron maar de helft, dan wordt het feit gesplitst. Daarom groeide het register van 168 naar 211 feiten (later kwamen er 34 bij, over nieuwe mensen), en
  staan er meer open dan je zou verwachten: elk los detail heeft nu zijn eigen vraagteken in plaats van een heel stuk tekst.
- **Stemmen, geen links.** `voicesOf` in `refs.ts` telt makers. Twee teksten van één onderzoeker, of een bericht dat een ander bericht als bron
  noemt, zijn samen één stem (`voice`). Wikipedia, een catalogusregel en een bron die niemand heeft geopend (`unopened`) tellen niet. Een test
  houdt `verified: true` tegen als er geen twee overblijven.
- **De tekst volgt de bron.** Een feit is lopende tekst in de krant, dus een correctie verandert wat de speler leest. Eigen zinnen van het
  spel die een open feit herhaalden, zijn neutraal gemaakt; ook een kop (‘Bommen in de Nobelstraat’).
- **Geen kant kiezen.** Vier nieuwe kaarten ‘Bronnen verschillen’: wie er in mei 1940 in de Sint-Jan sliepen, of de polders echt onder water
  stonden, of de bommen op de Nobelstraat voor de kaarsenfabriek waren, en hoeveel mensen er op 6 november 1944 omkwamen.
- **De speler ziet wat het betekent.** De legenda zegt dat alles zonder streepje in minstens twee bronnen staat; het bronvenster zegt het per
  feit, en noemt een bron ‘nog niet nagelezen’ als dat zo is. ‘Over dit spel’ zegt dat er nog geen historicus naar heeft gekeken. De regel ‘Bronnen: …’ onder een
  spoor of verhaal wordt uit het register gemaakt (`makers.ts`) en kan dus niet meer achterlopen.
- **Een inventaris is ook een bron.** Archivarissen schrijven voor in een inventaris de geschiedenis van een instelling, met verwijzingen naar de stukken. Zo kwamen de
  voetbalbond en de fietsbanden aan een tweede bron zonder dat iemand naar Den Haag hoefde.
- **De kaart van het Streekarchief telt per schrijver.** ‘WO2 Midden-Holland op de kaart’ verzamelt verhalen uit boeken en artikelen. Elk verhaal krijgt in
  `refs.ts` de stem van die schrijver, niet die van het archief: anders zou één boek twee keer tellen zodra het spel het ook zelf aanhaalt.
- **Een reactie van een lezer is geen bron.** Het adres van het kindercomité aan de Karekietstraat kwam uit een anonieme reactie en is weg.
- **De namen in hoofdstuk 3 zijn er nu.** De lege stenen wachtten tot de namen gecontroleerd waren. Drie lijsten zijn naast elkaar gelegd (`names.ts`):
  64 namen met leeftijd, als stenen die je rustig kunt lezen. Er valt niets te tellen of te verdienen.
- **16.44 uur blijft op het dossier van hoofdstuk 5 staan** als tijd van het verhaal. Hij komt uit het dagrapport van de politie. Twee onderzoekers lazen dat los
  van elkaar, dus het feit zegt ‘volgens het dagrapport’ en is gecontroleerd (`station.tijd`).
- **Een beter verhaal boven een los weetje.** Waar een detail geen tweede bron kreeg maar de zaak eromheen wel, staat nu die zaak er: in ‘Naar de film’ hoe
  het gejoel bij het journaal tot het verbod voor Joden leidde, in ‘IJs op de singels’ een dagboek van de dag van de tocht.
- **Echte vrouwen naast een verzonnen koerier.** De krant van hoofdstuk 2 vertelt over Hannie Sierink, die van hoofdstuk 6 over Christina van der Stam: wat zij
  deden staat in twee bronnen, en het past bij wat de speler net heeft nagespeeld. Ze komen niet in het spel als personage en zeggen niets wat ze niet echt
  hebben gezegd. Wie Christina verried, noemen we niet (zie `feitencontrole.md`).
- **Mieke Steensma staat op de gedenkpagina, niet in een krant.** Haar verhaal hoort bij dat van haar vriendin Carla, de juf van het Joodse schooltje achter de synagoge. Een kop en een
  krantenstuk maken er een avontuur van; de gedenkpagina vertelt het rustig, na de plek en vóór de namen. Een gedenkpagina kan daarom nu verhalen hebben (`stories`): korte stukken met een tussenkop, elk
  opgebouwd uit feiten, zodat elk vraagteken op zijn eigen zin staat.
- **Haar eigen woorden, met een vraagteken.** Wat alleen Mieke zelf vertelde, blijft gemarkeerd, ook al herhalen vijf teksten het. Een vraagteken betekent hier ‘nog één bron’, niet ‘niet waar’: het
  bronvenster zegt dat er een interview is dat je zelf kunt beluisteren.
- **Alleen stenen voor wie niet terugkwam, en alleen voor wie de pagina vertelt.** Zes namen, de jongste eerst. De bijna vierhonderd anderen staan op de panelen bij het stadhuis en in het Joods Monument; de
  pagina wijst daarheen.
- **De schoolkinderen zeggen niets.** Alleen wie het overleefde en het zelf opschreef, wordt aangehaald: Ies Cohen over zijn klas, en Mieke over de vraag van Carla’s vader.
- **Bij de wandelstop blijft het kort.** Buiten, bij de deur, toont de stop alleen de feiten over het gebouw. De verhalen lees je op de pagina zelf.
- **Een lang stuk krijgt de hele breedte.** In twee smalle kolommen liep een lang verhaal ver door naast een half lege kolom. `wide` op een artikel geeft het
  beide kolommen, en `fullWidth` zorgt dat er nooit een halve rij leeg blijft.
- **Eén bronvenster voor alles.** Het venster ‘Bronnen verschillen’ zat in de krant zelf en werd onderaan afgesneden. Het hangt nu, net als het bronvenster,
  één keer boven elk scherm (`SourceSheets` in `Game.tsx`).

## Bewegingen op het dak worden uitgerekend (2 januari 2027)
- **Waarom niet de clips van het model.** Die zijn gemaakt voor een vlakke vloer: op een schuin dak zweven de voeten of glijden ze weg, en de overgang van
  rennen naar springen naar hangen is een sprong in het beeld. Nu staat elke voet stil op zijn pan tot hij echt opstapt.
- **Hoe het werkt.** Een houding is een rij van 44 getallen (heup, borst, hoofd, voeten, handen; `moves/pose.ts`). `feet.ts` kiest waar de voeten komen,
  `ground.ts` laat het lichaam volgen met veren, `body.ts` maakt er een houding van en `wear.ts` zet die op het skelet. Hangen en uitglijden zijn met de hand gemaakte
  reeksen (`hang.ts`, `slip.ts`). `carry.ts` neemt plaats én snelheid mee van de ene beweging in de andere. Er wordt niets gedownload.
- **Een hand die iets vasthoudt, blijft daar.** Is de arm te kort, dan komt het lichaam naar de hand (`reach.ts`). Wat veel te ver weg is, wordt niet vastgehouden:
  op de nok trok een hand die naar de pannen zocht de koerier anders tot 4 cm boven het dak.
- **Wat de test bewaakt.** Geen schokken, handen en voeten binnen bereik, een staande voet die niet schuift, de heupen boven het dak, een sprong vanaf elke
  aanloop, en hetzelfde bij 30 en 144 beelden per seconde. De klap bij het vangen van een rand mag groter zijn dan de rest: die hoort erbij.
- **Lichte rand om mensen.** De rand in `canal/Figure.ts` kijkt nu ook naar de echte vorm van het vlak. Gebogen heupen en knieën kregen anders bleke vlekken. Dit
  geldt voor de mensen in alle 3D-spellen.
- **Gereedschap.** `scripts/moves/` toont de bewegingen los van het spel (`node scripts/moves/sheet.cjs uit.png sneak 0 2 12`).

## Over de daken: een nieuw spel (2 januari 2027)
- **Waarom het oude weg moest.** Je tikte en wachtte van schoorsteen naar schoorsteen: er viel niets te kiezen en niets te voelen. Wie nu alleen wacht of alleen
  rent, komt te laat of wordt gezien (`tests/players-roof.test.ts`).
- **Elk dak stelt een andere vraag** (`rooftop/course.ts`). Eerst twee gewone daken om het te voelen; dan steile, donker vlak onder de nok maar met losse pannen; dan lage,
  waar alleen de goot donker is, vlak boven de patrouille; dan platte, met alleen was en schoorstenen; na de breedste steeg twee zoeklichten; en de sprint.
  De testspelers bewaken dat nok, donkere kant en goot elk voor iemand de beste weg zijn.
- **Gezien is niet af.** De wachter heeft even nodig, en daarna kun je nog uit het licht. Drie keer gezien, of de klok op acht, en het verhaal gaat verder met ‘te laat’.
- **Stilliggen werkt altijd een beetje.** Wie helemaal niet beweegt, lijkt een schoorsteen: het licht laat los. Anders was er op een open stuk geen uitweg.
- **Wat je hoort, zie je ook.** Elke stap is een ring zo groot als het geluid, met een meter die zegt wanneer ze het horen. De laarzen staan in woorden op het scherm.
- **Niemand valt.** Waar je niet over een steeg kunt, sta je stil en zegt het scherm waarom. Een sprong die begonnen is, maak je af, ook als je loslaat of het scherm op slot gaat.
- **Kees gaat voorop.** In het plan liep hij achter je; dan liep hij steeds tussen jou en de camera. Nu wijst hij de weg, een halve meter opzij. Hij maakt geen duif en geen pan wakker, maar zijn
  stappen tellen mee. Bij de breedste steeg gaat hij eerst; wie te vroeg bij de rand is, wacht op hem.
- **Twee lampen met wisselende rollen** (`RoofLights.tsx`, `streetLight.ts`): toren, zaklamp, tweede toren, koplampen. Het aantal lampen blijft gelijk, dus er wordt niets opnieuw gecompileerd.
  Een onzichtbare muur onder elke nok zorgt dat de schaduwkant echt donker is.
- **In de goot draait de camera naar de straat.** Je hoorde de patrouille daar wel, maar zag hem niet. Nu lopen ze onder je door.
- **Te laat heeft drie redenen** (`words.ts`): de klok, de overvalwagen of drie keer gezien. Kaart en zin zeggen welke het was; de krant zegt alleen dat de bel al ging.
- **Donkere plek onder de voeten alleen op vlakke grond:** op platte daken, in de steeg en op straat. Die plek ligt waterpas en zou door een schuin dak steken; daar doet de maanschaduw het werk.
- **Spelen met één knop** kiest zelf de donkere weg en springt zelf (`auto.ts`); jij kiest wanneer. Blind vasthouden is niet genoeg.
- **Eigen overvalwagen en losse pan** uit Blender (`build_overvalwagen.py`, `build_pan.py`). De ladders van Polyfork die je niet kon gebruiken zijn weg, net als de waslijn: de lakens
  waarachter je schuilt zijn nu zo breed als hun schaduw.

## Stof en dakpannen (2 januari 2027)
- **Waarom het glad was.** De figuren hadden een plaatje van 17 KB zonder plooien, vingen geen schaduw en kregen van alle kanten evenveel licht. De daken waren een foto op
  een plat vlak: het licht boog mee, maar geen pan stond de volgende in de weg.
- **Plooien komen uit een proef, niet uit een tekening** (`assets/blender/cloth.py`). Blender maakt de kleren iets te ruim en laat ze vallen: vast bij schouders, zomen
  en riem. Wat er ontstaat, wordt gemeten als hoogte boven het gladde lichaam. Daar komen de naden van een kleermaker bij. Het spel krijgt één grijs plaatje per persoon
  (155–208 KB): hoe steil de stof loopt, en hoeveel licht erin komt (`canal/cloth.ts`). De modellen blijven zoals ze waren; De rit heeft geen ruimte voor meer.
- **Zonder plaatje speelt het ook.** Komt het niet aan, dan is de jas glad. Is een figuur opnieuw gemaakt, dan zegt `tests/cloth.test.ts` dat het plaatje niet meer past.
- **Pannen met diepte** (`canal/tiles.ts`). Dichtbij volgt de shader je blik tot in de holte tussen de pannen, en van daar de lijn naar de maan: zo valt er schaduw van pan op
  pan. Verder weg dan 17 m is een pan een paar beeldpunten en doet het gemiddelde het werk. Met ‘hoge beeldkwaliteit’ uit is de bolling geschilderd.
- **Losse pannen** geven geen schaduw op de schaduwkaart: ze zijn dunner dan één punt ervan (`thin` in `canal/looks.ts`). Ze zijn wat warmer van kleur dan het dak, want je moet
  ze op tijd zien. Waar het patroon van een rond ding van vlak wisselt, telt het reliëf daar niet mee; dat gaf stippellijntjes.
- **De maan staat lager** (32° in plaats van 50°) en er is minder licht van alle kanten. Strijklicht laat vorm zien; het donkere dakvlak blijft de kant van de straat.
- **Alleen de vier hoofdfiguren hebben een plooiplaatje.** De voorbijgangers uit de dronegame hebben hun plooien al in het model; zij krijgen alleen de ruwheid van wol.

## Open vragen
- Mag een archiefstuk zelf genoeg zijn? Een affiche dat we laten zien, bewijst zijn eigen tekst. Nu blijven die feiten gemarkeerd, want er is geen tweede
  bron (vier affiches, de programma’s van de zeilweek, het gastenboek, de toespraak van burgemeester Verhoeve).
- Extra grafische stand: op een paar echte telefoons kijken of ‘automatisch’ de goede kiest, en wat het met de batterij doet.
- Sloeg de Sint-Jan in oktober 1944 ’s avonds ook echt? Twee klokken hingen er nog, van het uurwerk weten we het niet.
- Tijdsdruk in hoofdstuk 1: nu 3 schokgolven × 30 s. Te krap of te ruim voor 12-jarigen? Speeltest.
- Blaeu-kaart: pin-posities zijn op het oog geplaatst. Georefereren met controlepunten in M8.
- Alle vier de 3D-spellen zijn op gesimuleerde spelers afgesteld, niet op mensen. Speeltest.
- Omgevingsschaduw over het hele beeld, zoals in de dronegame: niet gevraagd. De contactschaduwen doen dat werk nu, zonder extra pas.
