/** Tweede reeks voor de politie. */
import { lees } from './lees';

export const POLITIEREEKS2 = lees(`
# kapsalon overval 1 v32 fluister stil uur=9-19
@ in de kapsalon
> Er staan twee jongens met een mes in mijn kapsalon. Ik zit in het verfhok.
? Overval op kapsalon
gebeurd!: Ze willen de kassa. Er zit een mevrouw met folie in haar haar.
wapens!: Een groot mes. De ander heeft een schaar gepakt. Van mij.
dader!: Ze zijn er nog.
signalement!: Zwarte regenjassen en blauwe handschoenen.
aantal!: Eén klant en een leerling.
letsel: Nee.
veilig!: Ze weten niet dat ik hier zit.
+blijf: Ik zeg niets meer, luister maar.
waarmee: In het verfhok.
= PO2 HG
- Twee aangehouden, op de achterplaats.
^ Zij nemen de leerling mee als schild. => NH4 VK
v 2 Jongen van 17, overval op kapsalon matig=1 slecht=0
1 De mevrouw zat er nog met haar folie. Het werd iets te blond.
2 Eén jongen is weg, met de schaar.
3 De leerling werd gewond gevonden, drie straten verder.

# avondwinkel overval 1 m27 gehaast straat uur=18-2
@ bij de avondwinkel
> Ze hebben de avondwinkel overvallen! De eigenaar rent erachteraan met een honkbalknuppel!
? Overval op avondwinkel, eigenaar achter dader aan
gebeurd!: Een man met een helm op trok de kassa eruit!
wapens!: Hij had iets in zijn zak dat op een pistool leek!
dader!: Weg, te voet! En Ahmed erachteraan!
signalement!: Een witte helm, een grijs trainingspak!
vlucht!: Naar het park!
aantal: Eén dader!
letsel: Nog niet, maar Ahmed is heel boos!
veilig: Ja, ik sta in de winkel.
+blijf: Ik let op de chips.
waarmee: In de winkel.
= PO2 HG
- Wij hebben eerst de eigenaar gevonden, en toen de helm.
^ Er is geschoten in het park. => NH4 AMB
v 1 Man van 25, overval op avondwinkel matig=0 slecht=0
1 De dader lag onder een struik. De kassa lag er naast.
2 De dader is weg. De helm hangt nu in de winkel.
3 De eigenaar werd in zijn been geschoten.

# bezorgkoerier overval 1 m19 bang straat uur=17-1
@ in de straat
> Ze hebben mij naar een leeg huis gelokt en mijn scooter en mijn geld gepakt!
? Bezorger beroofd bij leeg huis
gebeurd!: Vier pizza's besteld. Er deed niemand open, en toen stonden ze achter me.
wapens!: Eén had een hamer.
dader!: Net weg, op mijn scooter!
signalement!: Drie jongens, één met een rode muts!
vlucht!: Richting de rondweg!
aantal: Drie.
letsel!: Mijn schouder. Hij sloeg.
veilig: Ja, ik sta bij een mevrouw in de hal.
waarmee: Bij die mevrouw.
= PO2 HG
- De scooter is gezien. Wij rijden erachteraan.
v 3 Jongen van 17, straatroof met een hamer matig=1 slecht=0
1 Ze werden gepakt terwijl ze de pizza's opaten.
2 De scooter lag in de sloot, twee jongens zijn weg.
3 Ze deden het dezelfde avond nog een keer.

# kinderfeest vechten 2 v34 gehaast feest uur=11-19
@ in de speelhal
> Twee vaders vechten op een kinderfeestje! In de ballenbak!
? Vechtende vaders op kinderfeest
gebeurd: Het ging over wie er vals speelde bij het koekhappen.
aantal!: Twee. En twaalf kinderen die ze aanmoedigen.
wapens!: Ballen. Plastic ballen.
letsel!: Eén heeft een bloedneus.
dader!: Ze liggen er nog.
signalement: Eén is verkleed als piraat.
veilig: Ja.
+afstand: Ik haal de kinderen eruit.
waarmee: Naast de ballenbak.
= PO2
- Uit elkaar. Eén in de ballenbak, één op de glijbaan.
v 1 Man van 38, mishandeling in een ballenbak slecht=1
1 Ze moesten sorry zeggen. De kinderen telden af.
2 De piraat moest gehecht worden.
3 Een kind kreeg een elleboog in het gezicht.

# trapveld vechten 1 m23 paniek straat uur=15-23
@ op het voetbalveldje
> Er staan veertig man tegenover elkaar en ze komen met kettingen uit hun auto's!
? Twee groepen met wapens tegenover elkaar
gebeurd!: Het gaat over een meisje. Of over geld. Of allebei!
aantal!: Twintig aan elke kant!
wapens!: Kettingen, een moersleutel, ik zag ook een mes!
letsel!: Er ligt er al één op de grond!
dader!: Allemaal nog hier!
signalement: De ene kant heeft witte hoodies!
veilig!: Ik ben de kleedkamer in!
+blijf: Ik kijk door het raampje!
waarmee: In de kleedkamer!
= PO2
- Veel te veel voor ons. Wij houden afstand tot er meer zijn.
^ Er wordt gestoken. Er liggen twee mensen op het veld. => NH5 HG AMB2
v 4 Man van 21, openlijk geweld matig=2 slecht=0
1 De groepen zijn uit elkaar gehaald. Het meisje wilde ze allebei niet.
2 Drie gewonden, twee kettingen en geen oplossing.
3 Een jongen van negentien overleefde het niet.

# taartruzie vechten 2 v60 boos stil uur=13-22
> Mijn zwager gooide mijn moeders servies kapot en nu rolt iedereen over de grond!
? Familie vecht bij verdeling van erfenis
gebeurd: We zouden de spullen verdelen. Het ging mis bij de soepterrine.
aantal!: Zes. Nee, zeven, tante Riet doet nu ook mee.
wapens!: Tante Riet heeft een pollepel.
letsel!: Mijn broer heeft een scherf in zijn hand.
dader!: Mijn zwager staat te hijgen in de gang.
signalement: Een spijkerbroek en een rouwband.
veilig: Ik zit achter het dressoir. Dat wil trouwens niemand.
+afstand: Ik blijf hier.
waarmee: Achter het dressoir.
= PO2
- Iedereen zit nu op een eigen stoel.
~ Graag een ambulance voor een hand. => AMB
v 1 Man van 58, vernieling en mishandeling slecht=1
* Snee in de hand/WOND/SEH/3/55-65/blijft
1 De terrine is gelijmd. Tante Riet nam hem mee.
2 Ze praten nu alleen nog via de notaris.
3 De scherf had een slagader geraakt.

# balkoninbreker inbraak 1 v25 fluister stil uur=22-6
> Er klimt iemand op mijn balkon. Ik zie zijn hand. Ik woon twee hoog.
? Inbreker op balkon
gebeurd!: Hij heeft net mijn plantenbak omgegooid.
binnen!: Ik ben alleen.
dader!: Hij staat nu bij de schuifdeur.
signalement!: Een zwarte muts, iets in zijn hand.
wapens: Een schroevendraaier, denk ik.
aantal: Ik zie er één.
veilig!: Ik zit in de badkamer, op slot.
+blijf: Ik fluister.
waarmee: In de badkamer.
= PO2
- Hij hangt aan de regenpijp. Hij kan niet verder.
^ Hij is binnen en trapt tegen de badkamerdeur. => NH3 HG
v 1 Man van 33, inbraak via balkon slecht=0
1 De regenpijp brak af. Hij landde in de conifeer, en toen bij ons.
2 Hij is weg met haar laptop.
3 Zij werd geslagen toen de deur het begaf.

# nieuwbouw inbraak 2 m50 kalm stil uur=20-6
@ bij de nieuwbouwwijk
> Er rijdt een busje zonder licht tussen de nieuwe huizen. Ze halen er keukens uit.
? Diefstal van keukens uit nieuwbouw
gebeurd: Ik zag net een kookeiland voorbijkomen.
binnen!: Er woont nog niemand.
dader!: Ze zijn nog bezig. Ze gaan heel netjes te werk.
signalement!: Drie man in werkkleding.
voertuig!: Een witte bus, de nummerplaat is afgeplakt.
aantal!: Drie.
wapens: Alleen gereedschap.
veilig: Ja, ik woon ertegenover.
+blijf: Ik zit in het donker te kijken.
waarmee: Voor mijn slaapkamerraam.
= PO2
- Wij hebben de weg dichtgezet. Ze staan ertussen.
^ Het busje ramt onze auto en gaat ervandoor. => NH4 VK prio1
v 3 Man van 41, diefstal van keukens matig=1 slecht=0
1 Zes keukens terug, drie man op het bureau.
2 Eén man en twee ovens zijn weg.
3 De bus en de keukens zijn nooit teruggevonden.

# inbraakoma inbraak 1 v79 verward stil
> Er zit een vreemde man in mijn stoel televisie te kijken. Hij heeft mijn pantoffels aan.
? Onbekende man zit in woning
gebeurd: Ik kwam van de wc en daar zat hij.
binnen!: Hij en ik. Hij heeft koffie gepakt.
dader!: Hij zit er nog. Hij zapt.
signalement: Een nette man, een jaar of zestig.
wapens!: De afstandsbediening.
aantal: Eén.
veilig!: Ik geloof het wel. Hij zei goedenavond.
+afstand: Ik ga naar de buren.
waarmee: Bij de buren.
= PO2
- Meneer woont ernaast en heeft zich vergist. Zijn sleutel past ook.
1 Ze kijken nu elke donderdag samen. Hij heeft eigen pantoffels gekregen.
2 Hij schrok zo dat hij viel.
3 Hij bleek al drie dagen verdwaald.

# slijterij diefstal 3 v41 boos stil uur=7-22
@ bij de slijterij
> Met de slijterij. Ik heb een meneer met elf flessen onder zijn jas.
? Winkeldief met drank aangehouden
gebeurd: Hij rinkelde bij het weglopen.
dader!: Hij zit op een krat. Hij rinkelt nog steeds.
aantal: Eén man, elf flessen.
wapens!: Nee.
signalement: Een lange jas met heel veel binnenzakken.
letsel: Nee.
veilig: Ja, mijn man staat bij de deur.
waarmee: Achter de toonbank.
= PO
- Elf flessen terug. Eén zat in zijn laars.
v 1 Man van 44, diefstal van drank
1 Hij mag er een jaar niet meer in.
2 Er waren er drie gesneuveld.
3 Hij sloeg met een fles om zich heen.

# jurken diefstal 3 v29 kalm stil uur=10-20
@ in het warenhuis
> Een mevrouw heeft vier jurken over elkaar aan en ze zegt dat ze zo is gekomen.
? Winkeldief met vier jurken aan
gebeurd: Het alarm ging bij elke stap die ze zette.
dader!: Ze zit in ons kantoortje. Ze heeft het warm.
aantal: Eén mevrouw, vier jurken.
wapens!: Nee, wel een tangetje.
signalement: Vier kaartjes in haar nek.
letsel: Nee.
veilig: Ja hoor.
waarmee: In het kantoortje.
= PO
- Het waren er vijf.
v 1 Vrouw van 36, winkeldiefstal
1 De jurken hangen weer. Eén is nu wat ruimer.
2 Ze had ook al drie andere winkels gehad.
3 Ze rende weg door de nooduitgang.

# zelfscan diefstal 3 m22 kalm stil uur=8-22
@ in de supermarkt
> Met de supermarkt. Een klant heeft een kalkoen van acht kilo gescand als uien.
? Winkeldief bij zelfscankassa
gebeurd: Acht kilo uien. Voor één persoon.
dader!: Hij staat hier. Hij vindt het zelf ook best knap.
aantal: Eén.
wapens!: Nee. Alleen die kalkoen.
signalement: Een vrolijke meneer met een kerstmuts.
letsel: Nee.
veilig: Ja.
waarmee: Bij de servicebalie.
= PO
- Hij betaalt alsnog. Er lag ook een kreeft bij, als banaan.
v 1 Man van 51, winkeldiefstal matig=0
1 Hij krijgt een brief thuis. En een winkelverbod.
2 Hij liep weg terwijl niemand keek, zonder kalkoen.
3 Hij gooide met de kalkoen.

# steelscooter diefstal 2 v18 gehaast straat uur=9-23
@ bij het station
> Mijn gestolen scooter staat hier! En de jongen die erop zit wil net wegrijden!
? Gestolen scooter teruggevonden, dader erbij
gebeurd: Ik herken hem aan de sticker van mijn oma.
dader!: Hij zit erop. Hij krijgt hem niet aan. Dat had ik altijd ook.
aantal: Eén jongen.
wapens!: Dat zie ik niet.
signalement!: Een grijze jas, grote oren.
vlucht: Hij kan nergens heen.
voertuig!: Een lichtblauwe scooter met een windscherm.
veilig: Ja, ik sta achter de kaartautomaat.
+afstand: Ik zeg niets tegen hem.
waarmee: Achter de kaartautomaat.
= PO
- Scooter en jongen gevonden. Hij stond nog te trappen.
v 1 Jongen van 19, diefstal van een scooter slecht=0
1 De scooter gaat voortaan met drie sloten op slot.
2 Het windscherm is stuk.
3 Hij kreeg hem net op tijd aan.

# drumstel overlast 3 v48 boos stil uur=21-7
> Mijn bovenbuurman heeft een drumstel gekocht. Hij kan er niets van.
? Nachtelijke geluidsoverlast door drums
gebeurd: Het is al drie uur hetzelfde liedje. Het begin ervan.
dader!: Hij woont recht boven mij.
aantal: Eén drummer. Gelukkig geen band.
wapens: Twee stokken.
veilig: Ja, met kussens op mijn hoofd.
letsel: Mijn oren.
waarmee: Onder drie kussens.
= PO
- Hij stopt ermee. Hij vroeg of wij het mooi vonden.
1 Hij oefent nu op een rubberen matje.
2 Hij ging over op trompet.
3 De buurvrouw ging zelf naar boven, met een hamer.

# bladblazer overlast 3 m53 boos straat uur=5-8 maand=9-12
@ in de straat
> Er staat hier iemand met een bladblazer. Het is nog donker!
? Bladblazer in alle vroegte
gebeurd: Hij blaast de blaadjes naar de overkant. En dan loopt hij erheen en blaast hij ze terug.
dader!: Hij staat er nog. Hij heeft een koplamp op.
aantal: Eén.
wapens: Dat ding.
veilig: Ja, ik ben alleen moe.
signalement: Een oranje hesje.
waarmee: Voor het raam, in mijn pyjama.
= PO
- Hij wist niet dat de klok was verzet.
1 Hij komt voortaan om negen uur. Met koffie voor de straat.
2 Hij kwam de volgende dag weer om zes uur.
3 Een buurman gooide de bladblazer in de vijver, en de man erachteraan.

# kerkklok overlast 3 v37 verward stil uur=23-6
@ bij de kerk
> De kerkklok luidt al een halfuur. Is er iets aan de hand?
? Kerkklok blijft luiden in de nacht
gebeurd: Hij sloeg twaalf en toen dertien. Hij zit nu ver boven de driehonderd.
dader!: Ik zie licht in de toren.
aantal: De hele straat staat buiten.
wapens: Nee.
veilig: Ja.
signalement: Niemand te zien.
waarmee: Voor de kerk, in mijn badjas.
= PO
- De koster zit vast in het touw.
~ Graag de brandweer om hem los te halen. => TS
1 De koster hing eraan, letterlijk. Hij heeft nu een knop.
2 Hij had zijn schouder uit de kom.
3 Hij hing er al uren.

# steunbeer verward 2 m30 bang straat
@ in de tram
> Er zit een man in de tram die tegen iedereen zegt dat we moeten uitstappen, want de rails is van glas.
? Verwarde man in tram, passagiers bang
gebeurd: Hij huilt erbij. Hij is echt bang voor ons.
dader: Hij doet niemand iets.
aantal: Eén man.
wapens!: Nee, hij heeft een knuffel vast.
signalement!: Een nette jas, twee verschillende schoenen.
letsel!: Zijn voeten bloeden.
veilig!: Ja. Ik wil eigenlijk naast hem gaan zitten.
+afstand: Ik praat rustig tegen hem.
waarmee: In het achterste stuk.
= PO
- Hij is rustig. Hij is al twee dagen vermist bij een kliniek.
~ Graag een ambulance voor zijn voeten en om hem te brengen. => AMB
* Verward, wonden aan voeten/INTERN/SEH/3/40-50
x crisis
1 De kliniek stond met thee klaar. De man die belde kreeg een kaartje.
2 Hij moest eerst nog een nacht in het ziekenhuis blijven.
3 Hij stapte uit en liep het spoor op.

# koningin verward 3 v45 kalm stil uur=9-21
@ in het gemeentehuis
> Er staat een mevrouw in onze hal die zegt dat zij de nieuwe koningin is. Ze wil de sleutel van de stad.
? Verwarde vrouw in gemeentehuis
gebeurd: Ze heeft een gordijn om en ze knikt naar iedereen.
dader: Dat zou ik niet zeggen waar ze bij is.
aantal: Alleen zij. En haar hofhouding, zegt ze.
wapens!: Een toiletborstel. Als scepter.
signalement!: Een groen gordijn, met de ringen er nog aan.
letsel: Nee.
veilig: Ja, ik heb een buiging gemaakt.
waarmee: Achter de balie.
= PO
- Hare Majesteit gaat met ons mee.
x crisis
1 Haar broer haalde haar op. Ze heeft hem geridderd.
2 Ze moest een paar weken worden opgenomen.
3 Ze klom op het balkon om te zwaaien.

# tuinkabouter diefstal,verdacht 3 v68 boos stil uur=7-21
@ in de tuin
> Al mijn tuinkabouters zijn weg! Drieëntwintig stuks! En er ligt een briefje!
? Kabouters gestolen, briefje achtergelaten
gebeurd: Er staat: wij zijn op vakantie.
dader!: Geen idee, maar er loopt net een jongen langs met een puntmuts.
aantal!: Drieëntwintig. De oudste is van mijn man geweest.
wapens: Nee.
signalement!: Een groene jas, en hij lacht.
vlucht: Naar de bushalte.
veilig: Ja.
waarmee: Voor een lege tuin.
= PO
- Drie studenten en drieëntwintig kabouters gevonden.
v 1 Man van 20, diefstal van kabouters matig=0 slecht=0
1 De kabouters kwamen terug met een fotoalbum. Eén stond bij de Eiffeltoren.
2 Er missen er nog vier.
3 De oudste kabouter kwam in scherven terug.

# nachtgeluid verdacht 2 v31 fluister stil uur=23-5
> Er staat al een uur een man onder mijn slaapkamerraam. Hij kijkt alleen maar omhoog.
? Man staat onder slaapkamerraam
gebeurd: Vorige week stond hij er ook. Toen dacht ik nog dat het toeval was.
dader!: Hij staat er nog. Hij rookt.
aantal: Eén.
wapens!: Hij heeft een hand in zijn zak.
signalement!: Een lange man, een lichte jas.
voertuig: Er staat een grijze auto die ik niet ken.
veilig!: De deur is op slot. Ik ben alleen.
+blijf: Ik sta achter het gordijn.
waarmee: Achter het gordijn, in het donker.
= PO
- Wij hebben hem staande. Hij heeft foto's van haar bij zich.
^ Hij heeft een sleutel van haar voordeur en rent naar binnen. => NH3 prio1
v 1 Man van 39, stalking slecht=0
1 Hij mag niet meer in de straat komen. Er zit een nieuw slot op.
2 Hij was weg, maar zijn auto stond er nog. Dat werd zijn adres.
3 Hij was binnen voordat er iemand was.

# koffers verdacht 3 m58 kalm straat uur=6-22
@ bij de glascontainer
> Er staat iemand al een uur glas in de glasbak te gooien. Er is geen glas meer. Hij doet alsof.
? Verdacht gedrag bij glascontainer
gebeurd: Hij gooit steeds dezelfde fles erin en haalt hem er weer uit.
dader!: Hij staat er nog. Hij kijkt naar de juwelier.
aantal: Eén. En één in een auto.
wapens!: Dat zie ik niet.
signalement!: Een blauwe overall die nog nieuw is, met een vouw erin.
voertuig!: Een zwarte auto, de motor loopt.
veilig: Ja.
waarmee: In mijn auto, ik wilde ook glas wegbrengen.
= PO
- Twee man met een moker en een sporttas.
^ Zij slaan de ruit van de juwelier in. => NH3 HG prio1
v 2 Man van 28, voorbereiding van een overval matig=1 slecht=0
1 De overval ging niet door. De fles ging alsnog in de bak.
2 De auto is weg, met één van de twee.
3 De juwelier is leeg.

# drugslab verdacht 2 m47 kalm stil
@ bij de loods
> Er komt al weken een rare lucht uit de loods hiernaast. Alsof iemand anijs en verf kookt.
? Chemische lucht uit loods, mogelijk drugslab
gebeurd: Ze komen alleen 's nachts. En de ramen zijn dichtgeplakt.
dader!: Er staat nu een busje.
aantal: Twee of drie.
wapens!: Eén heeft een hond bij zich. Zo'n brede.
signalement: Ze dragen maskers.
gas!: Er staan gasflessen achter, met kapotte labels.
veilig: Ja, ik zit in mijn eigen bedrijf.
+afstand: Goed, ik ga er niet kijken.
waarmee: In mijn eigen bedrijf, ernaast.
= PO
- Dit is een drugslab. Wij gaan niet verder naar binnen.
~ Er staat iets te pruttelen. Graag de brandweer. => TS OVD
^ Er is een ketel ontploft. De loods staat in brand. => TS2 OVD HW AMB NH3 prio1
v 2 Man van 34, maken van drugs matig=1 slecht=0
1 Het lab is leeg. De buurman ruikt eindelijk zijn eigen koffie weer.
2 De loods is weg en één man ook.
3 De ketel ontplofte met iemand ernaast.

# buurtbus vernieling 3 m65 boos straat uur=19-7
@ bij het busstation
> Ze zijn met een stoeptegel op onze buurtbus aan het inslaan! Wij rijden hem als vrijwilligers!
? Buurtbus vernield
gebeurd: Alle ruiten aan de linkerkant al.
dader!: Twee jongens. Ze zijn nu met de rechterkant begonnen.
aantal!: Twee.
wapens!: Die tegel.
signalement!: Eén met een witte pet, één met krullen.
vlucht: Nog niet, ze zijn nog bezig.
veilig: Ik zit in het hokje.
waarmee: In het hokje van de chauffeur.
= PO
- Twee aangehouden. De tegel hebben we ook.
v 2 Jongen van 16, vernieling matig=1 slecht=0
1 Ze wassen de bus nu elke zaterdag, een halfjaar lang.
2 De bus staat een maand stil.
3 De chauffeur ging zelf naar buiten en kreeg de tegel.

# bankjezaag vernieling 3 v54 gehaast wind uur=7-22
@ in het park
> Er is een man het herdenkingsbankje aan het doorzagen! Met een handzaag!
? Man zaagt bankje in park door
gebeurd: Hij is al door één poot heen.
dader!: Hij zaagt nog.
aantal: Eén.
wapens!: Een zaag. Een flinke.
signalement!: Een geruite blouse.
letsel: Nee.
veilig: Ja, ik sta bij de eenden.
+afstand: Hij kijkt niet eens op.
waarmee: Bij de eenden.
= PO
- Hij heeft hem laten vallen. De zaag.
v 1 Man van 61, vernieling matig=0
1 Zijn ex had er haar nieuwe vriend ontmoet. Het bankje is gerepareerd.
2 Het bankje moest weg.
3 Hij zaagde ook in zijn eigen been.

# treinspuiters vernieling 2 m35 gehaast stil uur=23-5
@ bij het spoor
> Er zijn zes jongens een hele trein aan het verven. Er rijden hier straks weer treinen!
? Groep spuit trein vol, op het spoor
gebeurd: Ze hebben ladders bij zich. Het wordt best groot.
dader!: Ze zijn er nog, aan beide kanten van het spoor.
aantal!: Zes.
wapens!: Spuitbussen. En een kniptang van het hek.
signalement!: Allemaal zwart, met mondkapjes.
vlucht: Er zit een gat in het hek bij de volkstuinen.
veilig: Ik zit in de wachtpost.
+afstand: Ik kom er niet aan.
waarmee: In de wachtpost.
= PO
- Ze rennen over het spoor. Wij willen dat het verkeer stopt.
^ Een jongen heeft de bovenleiding geraakt. => AMB2 TS MMT NH2 prio1
x rws
v 3 Man van 22, spuit een trein vol matig=1 slecht=0
1 De trein reed twee dagen als kunstwerk rond en werd toen gewassen.
2 Vier van de zes zijn weg.
3 De eerste trein kwam te vroeg.

# goudvis inbraakna 3 v43 bang stil uur=6-22
> Wij zijn terug van vakantie en alles ligt door elkaar! Zelfs de goudvis is weg!
? Inbraak ontdekt na vakantie
gebeurd: Het keukenraam staat open. De kom is er nog. De vis niet.
dader: Er is niemand meer, denk ik.
binnen!: Mijn man heeft in alle kamers gekeken.
aantal!: Sieraden, de spelcomputer en Gerrit. Dat is de vis.
letsel: Nee.
veilig!: Ja.
+afstand: Goed, we raken niets meer aan.
waarmee: In de voortuin.
= PO
- Wij zoeken sporen. Er zit een mooie schoenafdruk in de gootsteen.
1 De buurjongen had Gerrit in huis genomen. De sieraden kwamen via een opkoper terug.
2 Alleen de vis is terug.
3 De dader kwam een week later nog een keer.

# kluisgat inbraakna 3 m52 kalm stil uur=7-12
@ bij het kantoor
> Er zit een gat in de muur van ons kantoor. Zo groot als een man. En de kluis is weg.
? Inbraak in kantoor, kluis verdwenen
gebeurd: Ze zijn vanuit het pand hiernaast gekomen. Er ligt overal gruis.
dader: Weg. Al uren, denk ik.
binnen!: Er is niemand meer.
aantal!: De kluis. Er zaten alleen postzegels in.
letsel: Nee.
veilig: Ja.
voertuig!: Er staan bandensporen in het gras.
+afstand: Ik houd iedereen buiten.
waarmee: Naast het gat.
= PO
- Mooie sporen. De kluis is zeker tweehonderd kilo.
1 De kluis lag in het kanaal, dicht. De postzegels waren nog droog.
2 De kluis is nooit gevonden.
3 De sporen waren al weggeveegd.

# wcslot huiselijk 1 v23 fluister stil
> Ik zit op de wc. Mijn vriend heeft mijn telefoon kapotgegooid, ik bel met de oude.
? Vrouw zit op slot in wc, vriend agressief
gebeurd!: Ik was tien minuten te laat thuis.
dader!: Hij staat voor de deur. Hij telt af.
wapens!: Hij heeft een riem in zijn hand.
letsel!: Mijn lip. En mijn pols.
aantal: Wij tweeën.
binnen: Ja, hij is binnen.
veilig!: Nee. Het slot is heel klein.
signalement: Hij is groot, hij heeft een grijs vest aan.
+blijf: Niet ophangen. Alsjeblieft.
waarmee: Op de wc, beneden.
= PO2
- Deur open, hij is geboeid. Zij heeft een ambulance nodig.
~ Graag een ambulance. => AMB
^ Hij heeft de deur ingetrapt en houdt haar vast. => NH4 HG
v 1 Man van 26, mishandeling slecht=1
* Pols gebroken/TRAUMA/SEH/2/22-24
1 Ze slaapt vannacht op een veilige plek.
2 Ze durfde geen aangifte te doen. Wij deden het voor haar.
3 Het slot hield het niet lang genoeg.

# kinderkast huiselijk 1 m11 fluister stil
> Papa slaat mama. Mijn zusje zit bij mij in de kast.
? Kind belt: vader slaat moeder
gebeurd!: Hij heeft gedronken. Er is van alles stuk.
dader!: Hij is in de keuken.
wapens!: Ik hoorde de la met de messen.
letsel!: Mama huilt niet meer.
aantal!: Mama. Wij niet.
binnen!: Mijn zusje en ik zijn boven.
veilig!: Er staat een stoel voor de deur.
signalement: Hij heeft een blauwe trui.
+blijf: Ja. Ik houd de telefoon vast.
+rustig: Mijn zusje heeft haar konijn.
waarmee: In de kast op mijn kamer.
= PO2
- Vader is aangehouden. Moeder is gewond.
~ Graag een ambulance voor moeder. => AMB
v 1 Man van 40, zware mishandeling
* Hoofdletsel/TRAUMA/SEH/1/36-40
x crisis
1 Moeder en kinderen zijn veilig. Het konijn kreeg ook een politiedeken.
2 Moeder ligt nog in het ziekenhuis.
3 De hulp kwam te laat voor moeder.

# broodmes huiselijk 1 v70 bang stil
> Mijn man herkent me niet meer. Hij denkt dat ik een inbreker ben en hij heeft een mes.
? Verwarde man bedreigt vrouw met mes
gebeurd!: Hij heeft dementie. Zo erg was het nog nooit.
dader!: Hij staat in de kamer. Hij is ook bang.
wapens!: Het broodmes.
letsel: Nee.
aantal: Wij samen.
binnen!: Ja.
veilig!: Ik sta op het balkon, met de deur dicht.
signalement: Een geruite pyjama. Hij is tachtig.
+rustig: Ik zing zijn liedje. Dat helpt soms.
+afstand: Ik blijf op het balkon.
waarmee: Op het balkon.
= PO2
- Mes is weg. Hij vroeg of wij thee wilden.
~ Graag een ambulance om hem rustig te vervoeren. => AMB
* Verward door dementie/NEURO/SEH/3/79-81
x crisis
1 Hij heeft een plek waar ze weten hoe hij heet. Zij komt elke dag zingen.
2 Hij sneed zich toen het mes viel.
3 Zij werd geraakt.

# rookverbod bedreiging 1 m46 bang verkeer uur=6-24
@ in de bus
> Ik ben buschauffeur. Er staat een man naast me met een mes omdat hij niet mag roken.
? Buschauffeur bedreigd met mes
gebeurd!: Ik zei dat het niet mocht. Nu moet ik doorrijden van hem.
wapens!: Een klapmes.
dader!: Hij staat naast mijn stoel.
aantal!: Elf passagiers.
letsel: Nee.
signalement!: Een leren jas, hij stinkt naar drank.
veilig!: Nee.
vlucht: Ik rijd naar het station. Heel langzaam.
+blijf: Ik heb u op de speaker. Hij denkt dat het de radio is.
waarmee: Achter het stuur.
= PO2
- Bus staat stil. De passagiers zijn eruit.
^ Hij heeft een passagier gestoken. => NH4 AMB HG
v 1 Man van 49, bedreiging met een mes slecht=0
1 De deur ging open en hij stapte zo in onze armen.
2 Hij sprong uit de bus en rende de tunnel in.
3 De chauffeur werd gestoken.

# deurbelbom bedreiging 1 v41 bang stil
> Er hangt een pakketje aan mijn voordeur met tape eromheen. En er knippert een lampje.
? Verdacht pakket met lampje aan voordeur
gebeurd!: Mijn man getuigt morgen tegen iemand.
wapens!: Ik weet niet wat het is. Er steken draden uit.
dader!: Niemand te zien. De camera is afgeplakt.
aantal!: Ik, mijn man en twee kinderen.
binnen!: Ja, we zijn binnen. Moeten we eruit?
signalement: Nee.
veilig!: Nee!
+buiten!: Via de achterdeur. We gaan nu!
+afstand: We gaan naar mijn zus.
waarmee: In de achtertuin, bij de poort.
= PO2
- Wij zetten de straat af en halen de buren eruit.
~ Graag de brandweer en een ambulance paraat. => TS OVD AMB
^ Het pakket is afgegaan. De gevel ligt open. => TS3 HW OVD AMB2 NH4
1 De specialisten maakten het onschadelijk. Hij getuigde gewoon.
2 De voordeur is weg, het gezin zat al bij zijn zus.
3 Er stond nog iemand in de gang.

# schoolapp bedreiging 1 v44 gehaast stil uur=7-16
@ bij de middelbare school
> Met de rector. Er gaat een bericht rond dat er vandaag iemand met een wapen naar school komt.
? Dreiging met wapen op school
gebeurd!: Er staat een foto bij van een wapen in een rugzak. Dat is onze gang.
wapens!: Op de foto een pistool.
dader!: We denken te weten wie het is. Hij zit in lokaal 9.
aantal!: Duizend leerlingen.
signalement!: Zestien, een zwarte rugzak met een witte streep.
letsel: Nee.
binnen: Iedereen is binnen.
veilig!: Alle deuren zitten op slot.
+blijf: Ja.
waarmee: In mijn kamer.
= PO2
- Wij gaan met zijn tweeën naar lokaal 9.
^ Hij is het lokaal uit gerend, met de rugzak. => NH5 HG AMB
v 1 Jongen van 16, bedreiging op school slecht=0
1 Het was een neppistool en een heel dom idee.
2 Hij gooide de rugzak weg. Die is nog niet terug.
3 Er werd geschoten in de aula.

# zwerverskogel schieten 1 m55 gehaast straat uur=18-4
@ in de straat
> Er zit een kogelgat in mijn voordeur. Mijn vrouw stond er net nog achter.
? Beschoten woning
gebeurd!: Drie knallen. Ik dacht eerst dat het vuurwerk was.
aantal!: Niemand is geraakt.
wapens!: Een wapen, ik zag alleen een arm uit een auto.
dader!: Weg.
voertuig!: Een donkere auto, een klein model.
vlucht!: Naar rechts, richting de rondweg.
letsel: Nee. Ze trilt alleen.
signalement: Ik zag een witte mouw.
veilig!: We liggen op de vloer van de keuken.
+blijf: We blijven laag.
waarmee: Op de keukenvloer.
= PO2
- Drie hulzen. Wij zetten de straat af.
^ De auto is terug en er wordt weer geschoten. => NH5 HG AMB
v 2 Man van 20, schieten op een woning matig=1 slecht=0
1 Ze hadden het verkeerde huisnummer. Ze zijn gepakt.
2 De auto stond uitgebrand in een bos.
3 Bij de tweede keer raakten ze zijn vrouw.

# jachtgeweer schieten 1 v38 bang wind uur=6-22
@ bij de boerderij
> Mijn buurman schiet op de drone van mijn zoon. Met zijn jachtgeweer. Er vliegt hagel over de tuin!
? Man schiet met jachtgeweer op drone
gebeurd!: Hij riep dat hij niet gefilmd wil worden!
aantal!: Mijn zoon heeft korreltjes in zijn arm!
wapens!: Een dubbelloops!
dader!: Hij staat op zijn erf te laden!
letsel!: Mijn zoon bloedt een beetje.
signalement: Een groene jas en klompen.
veilig!: We zitten achter de trekker!
vlucht: Hij woont hier.
+blijf: Ja!
+afstand: We gaan de schuur in!
waarmee: In de schuur!
= PO2
- Geweer ligt op de grond. Hij is mee.
~ Graag een ambulance voor de jongen. => AMB
^ Hij heeft zich in zijn boerderij opgesloten met het geweer. => NH4 HG
v 1 Man van 66, schieten met een jachtgeweer slecht=0
* Hagelkorrels in arm/WOND/SEH/3/13-15/blijft
1 De wapens zijn ingenomen. De drone ook, even.
2 De jongen moest geopereerd worden.
3 De buurman schoot nog een keer, en raakte.

# rapvideo schieten 1 v52 paniek straat uur=12-23
@ bij de parkeergarage
> Er staan tien jongens met geweren op het dak van de parkeergarage!
? Groep met vuurwapens op parkeerdak
gebeurd!: Ze zwaaien ermee en ze roepen!
aantal!: Tien!
wapens!: Grote geweren! En pistolen!
dader!: Ze zijn er allemaal nog!
letsel: Nog niemand!
signalement!: Zwarte jassen, gouden kettingen!
voertuig!: Twee dure auto's met de deuren open!
veilig!: Ik zit achter een muurtje!
+afstand: Ik ga naar beneden!
waarmee: In het trappenhuis!
= PO2
- Het is een videoclip. Die geweren zijn van plastic.
v 1 Man van 23, zwaaide met een nepwapen
1 De clip heeft nu een stukje met echte politie. Dat werd het populairste deel.
2 De hele wijk was een uur in paniek.
3 Iemand trok zijn nepwapen toen de politie kwam.

# messenbak steek 1 v28 paniek stil uur=12-23
@ in het park
> Er is een jongen gestoken bij het basketbalveldje! Hij is nog maar een kind!
? Jongen gestoken bij basketbalveld
gebeurd!: Er kwamen er twee op een fatbike! Eén stak hem en ze reden door!
aantal!: Eén!
aanspreekbaar!: Hij vraagt om zijn moeder!
ademt!: Snel!
letsel!: Zijn bil en zijn been! Er komt veel bloed uit!
dader!: Weg!
signalement!: Twee jongens, één met een witte jas!
vlucht!: Naar de tunnel!
wapens: Een groot mes!
veilig: Ja, ik zit bij hem!
+druk!: Ik druk met mijn trui! Heel hard!
waarmee: Bij het veldje!
= PO2 AMB MMT
- Slagader in het been. Wij binden af.
~ Graag meer auto's voor de zoektocht. => NH4 HG
v 2 Jongen van 15, steekpartij matig=1 slecht=0
* Steekwond in been/TRAUMA/TRAUMA/1/14-16
1 Zijn moeder was er eerder dan het nieuws. Hij loopt weer.
2 Hij houdt last van zijn been.
3 Hij verloor te veel bloed.

# keukenhulp steek 1 m50 gehaast stil uur=15-24
@ in het restaurant
> De kok heeft de afwasser gestoken! Het ging over de radio!
? Steekpartij in restaurantkeuken
gebeurd!: De één wilde rust, de ander niet!
aantal!: Eén gewonde!
aanspreekbaar!: Ja, hij scheldt in drie talen!
ademt!: Ja!
letsel!: In zijn schouder! Het mes zit er nog in!
dader!: De kok zit in de koelcel! Wij houden de deur dicht!
wapens!: Er hangen er nog twintig in die keuken, maar niet in de cel!
signalement: Een koksmuts!
veilig: Ja!
+nietbewegen: Het mes blijft zitten!
waarmee: In de keuken!
= PO2 AMB MMT
- De kok is aangehouden. Hij had het koud.
v 1 Man van 45, steekpartij in een keuken
* Mes in schouder/TRAUMA/TRAUMA/2/27-31
1 De afwasser is hersteld. De radio staat nu op klassiek.
2 Zijn arm blijft stijf.
3 Iemand trok het mes eruit.

# weglopertje vermist 1 v36 paniek stil uur=17-23
> Mijn zoontje heeft autisme en hij is het raam uit geklommen! Hij houdt van water!
? Jongen met autisme vermist, trekt naar water
gebeurd!: Ik was de was aan het ophangen! Vijf minuten!
leeftijd!: Zeven!
signalement!: Hij heeft een dinopak aan! Groen!
aantal: Alleen hij!
vlucht!: Er zijn hier overal sloten!
klachten!: Hij praat niet! Hij reageert niet op zijn naam, wel op een liedje!
veilig: Ik? Ja!
+opvang: Mijn man fietst langs het water!
waarmee: Voor ons huis!
= PO
- Wij zoeken langs het water. Graag Burgernet.
~ Graag een hond en de brandweer met een boot. => HG WO NH3
1 Een voorbijganger zong het liedje. Er kwam een dino uit het riet.
2 Hij was onderkoeld, maar hij lachte.
3 Hij werd in de vijver gevonden.

# zeilkamp vermist 2 m33 bang water maand=5-9 uur=17-23
@ bij het meer
> Met het zeilkamp. Wij missen een bootje met twee meisjes. Het wordt al donker.
? Zeilbootje met twee kinderen vermist
gebeurd!: Ze gingen om vier uur het water op. Alle anderen zijn terug.
leeftijd!: Twaalf en dertien.
aantal!: Twee.
signalement!: Oranje zwemvesten, een geel zeil.
vlucht!: Ze gingen richting het eilandje.
klachten: Eén heeft suikerziekte.
veilig: Ja.
+opvang: Er staat een begeleider op de steiger.
waarmee: Op de steiger.
= PO
- Wij kijken vanaf de kant. Graag een boot.
~ Graag de brandweer met een boot en een ambulance op de steiger. => WO AMB
1 Ze zaten op het eilandje, met een kampvuur en zonder roer.
2 Eén van hen had een veel te lage suiker.
3 Het bootje werd omgeslagen gevonden.

# demovermist vermist 2 v58 bang stil weer=kou
> Mijn moeder is weg uit het verzorgingshuis. Ze is haar jas vergeten en het vriest.
? Vrouw met dementie vermist in vrieskou
gebeurd!: Ze liep achter een bezoeker aan naar buiten.
leeftijd!: Zesentachtig!
signalement!: Een roze vest en pantoffels.
aantal: Eén.
vlucht!: Ze wil altijd naar haar oude huis. Dat staat er niet meer.
klachten!: Ze heeft een zwak hart.
veilig: Ja.
waarmee: Bij de ingang van het huis.
= PO
- Wij rijden naar het oude adres. Graag Burgernet.
^ Ze is gevonden in een steeg. Ze is ijskoud. => AMB NH2 prio1
1 Ze zat in de bus. De chauffeur had zijn jas om haar heen gelegd.
2 Ze lag een week in het ziekenhuis.
3 Ze werd de volgende ochtend gevonden.

# alpaca dierlos 2 m40 verward straat
@ op straat
> Er springt een alpaca over de auto's. Hij draagt een strikje.
? Alpaca los op straat
gebeurd: Er was een bruiloft in het park. Hij moest de ringen brengen.
aantal!: Eén. Met de ringen.
rijbaan!: Hij steekt steeds over.
letsel: Nee. Hij spuugt wel.
signalement: Wit, met een blauw strikje.
veilig: Ja, ik zit in mijn auto. Hij staat erop.
+afstand: Ik wacht tot hij eraf gaat.
waarmee: In mijn auto, onder een alpaca.
= PO
- Gevangen met een krop sla. De ringen zijn er nog.
^ Er is iemand voor hem uitgeweken en tegen een boom gereden. => AMB VK NH2 prio1
1 Het bruidspaar trouwde een uur later. De alpaca mocht niet meer mee.
2 Drie auto's hebben hoefafdrukken.
3 Hij veroorzaakte een aanrijding.

# zwijnen dierlos 2 v35 gehaast verkeer uur=18-8
@ op de weg
> Er lopen acht wilde zwijnen door de straat, met kleintjes! Ze gaan door de vuilnisbakken!
? Wilde zwijnen in woonwijk
gebeurd: De grootste joeg net een fietser de lantaarnpaal in.
aantal!: Acht grote, een heleboel kleintjes met streepjes.
rijbaan!: Ze staan midden op de weg.
letsel!: Die fietser heeft een schaafwond.
signalement: Eén mist een oor.
veilig: Ja, ik ben binnen.
+afstand: Iedereen blijft binnen.
waarmee: Voor het raam.
= PO
x dier
- Wij drijven ze met de auto langzaam naar het bos.
1 Ze gingen in ganzenpas de wijk uit. De kliko's hebben nu een klem.
2 Alle voortuinen zijn omgeploegd.
3 De moeder viel een kind aan.

# emoe dierlos 3 m28 kalm wind uur=6-22
@ langs het fietspad
> Er rent een emoe naast me. Ik fiets vijfentwintig en hij houdt me bij.
? Emoe loopt los langs fietspad
gebeurd: Hij kwam uit een weiland. Volgens mij vindt hij het leuk.
aantal: Eén.
rijbaan!: Hij blijft netjes op het fietspad.
letsel: Nee.
signalement!: Twee meter, bruin, grote ogen.
veilig!: Ik denk het. Als ik rem, remt hij ook.
+afstand: Dat probeer ik. Echt.
waarmee: Op de fiets, hij ook. Bijna dan.
= PO
- Wij hebben hem in een tennisbaan gelokt.
1 De eigenaar haalde hem op. Hij heet Max.
2 Hij schopte een deuk in onze auto.
3 Hij werd op de grote weg geraakt.

# buurtkind kindkwijt 1 m39 paniek straat uur=10-20
@ op de markt
> Ik ben mijn dochtertje kwijt op de markt! Iemand zag haar weglopen met een vrouw!
? Meisje kwijt op markt, mogelijk meegenomen
gebeurd!: Ik betaalde de kaas! Ik keek om en ze was weg!
leeftijd!: Vier!
signalement!: Een gele regenjas en twee staartjes!
aantal: Alleen zij!
dader!: Een vrouw met een rode kinderwagen!
vlucht!: Naar de parkeerplaats!
veilig: Ja! Kom alsjeblieft!
+opvang: De marktmeester roept het om!
waarmee: Bij de kaaskraam!
= PO2
- Wij sluiten de parkeerplaats af.
^ Er rijdt een auto hard weg, met een kind achterin. => NH4 VK
1 Die vrouw bracht haar net naar de marktmeester. Het meisje had een ijsje.
2 Ze zat een uur alleen in een speeltuin.
3 Ze is uren later gevonden, in een andere stad.

# opsporing arrestant 3 m44 kalm stil uur=9-17
@ bij de rechtbank
> Met de parketwacht. Een verdachte moet na de zitting terug naar de gevangenis en onze bus is stuk.
? Vervoer van rechtbank naar gevangenis
gebeurd: De bus maakt een geluid en ruikt naar toast.
aantal!: Eén man. Hij heeft er vrede mee.
wapens!: Nee, hij is gefouilleerd.
hoelaat!: Hij kan nu mee.
signalement: Een net pak, van zijn broer.
veilig: Ja, hij zit in de cel beneden.
waarmee: Bij de achteringang.
= PO
- Meneer zit achterin. Hij wil graag het raam open. Dat gaat niet.
1 Hij is afgeleverd, met zijn pak in een zak.
2 Hij zat drie uur te wachten in een te warme cel.
3 Hij klom uit de wachtruimte.

# schaduwplek ruzie 2 v33 gehaast straat uur=12-22
@ op de camping
> Twee gezinnen staan te schreeuwen om een plek met schaduw! Er wordt al met haringen gegooid!
? Ruzie op camping om schaduwplek
gebeurd: De één had er een handdoek gelegd. De ander een hele tent.
aantal!: Vier ouders, zeven kinderen en een oma.
wapens!: Haringen. Tentharingen bedoel ik.
letsel: Een vader heeft een bult.
dader!: Iedereen is er nog.
veilig: Ja, ik ben van de receptie.
+afstand: Ik ga achter de vlaggenmast staan.
waarmee: Achter de vlaggenmast.
= PO
- De zon is gedraaid. Er is nu geen schaduw meer om te verdelen.
1 Ze aten die avond samen pannenkoeken. Oma had het geregeld.
2 Eén gezin is boos vertrokken.
3 Een kind kreeg een haring in haar voet.

# kaartclub ruzie 3 m67 boos stil uur=10-22
@ in de kantine
> De kaartclub heeft ruzie! Er is een vals briefje gevonden onder een asbak!
? Ruzie bij kaartclub
gebeurd: Arie had vijf azen. Er zijn er vier.
aantal!: Acht man. Samen vijfhonderdnegentig jaar.
wapens!: Een wandelstok.
letsel: Nee, wel een gebroken bril.
dader!: Arie zit in de keuken, met de deur op slot.
veilig: Ja.
+rustig: Het gaat om vier euro.
waarmee: In de kantine.
= PO
- Arie gaf de vijfde aas terug. Er is weer koffie.
1 Arie moet een jaar de koffie schenken.
2 Vier leden hebben hun eigen club opgericht.
3 De wandelstok raakte iemand op zijn hoofd.

# menigte groep 2 m42 gehaast straat uur=19-2
@ op het plein
> Er staan tachtig mensen voor het huis van een man. Ze denken dat hij iets met kinderen heeft gedaan.
? Woedende menigte voor woning
gebeurd: Er ging een foto rond op internet. Volgens mij is het de verkeerde man.
aantal!: Tachtig, en er komen er steeds meer bij.
wapens!: Stenen. En iemand heeft een fakkel.
dader!: Er is een vrouw die ze opjut.
binnen!: Hij is binnen, met zijn moeder.
letsel: Nog niet.
veilig: Ik woon hiernaast.
+blijf: Ik sta achter het raam.
waarmee: Hiernaast.
= PO3
- Wij staan voor de deur. Dit wordt snel grimmiger.
^ Er gaat een fakkel door het raam. => NH5 HG TS2 prio1
v 2 Man van 36, openlijk geweld matig=1 slecht=0
1 Het was inderdaad de verkeerde man. Hij kreeg bloemen, van niemand een naam erbij.
2 Alle ramen zijn eruit. Ze zijn verhuisd.
3 Het huis brandde af.
`);
