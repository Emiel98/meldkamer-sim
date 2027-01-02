/** Explosieven, op het land en onder water. Voor Defensie, zie `diensten.ts`. */
import { lees } from './lees';

export const EXPLOSIEF = lees(`
# eodbouwput explosief 2 m48 kalm verkeer uur=7-17
@ achter het bouwhek
> Wij zijn aan het graven en er zit iets groots van ijzer in de grond. Het heeft vinnen.
? Vliegtuigbom in een bouwput
gebeurd!: Mijn machinist tikte er met de bak tegenaan. Hij is nu even gaan zitten.
wapens!: Anderhalve meter lang, denk ik. Helemaal verroest.
aantal: Wij zijn met twaalf man.
gebouw: Ernaast staat een flat.
veilig!: Het ligt stil. Wij ook.
+afstand: Iedereen achter het hek. De kraan laat ik staan.
waarmee: Bij de gele keet.
= PO EO
- De put is afgezet. Wij wachten op de explosievenopruiming.
^ De ontsteker is beschadigd. De buurt moet verder weg. => PO3
< Er komt een sissend geluid uit! Is dat normaal?
1 Het was een Britse bom van 250 kilo. Hij is op de hei ontploft, precies zoals bedoeld.
2 De buurt sliep een nacht in een sporthal.
3 De bom ging af. Drie mensen zijn overleden.

# eodzolder explosief 3 v41 verward stil uur=9-21
> Ik ruim de zolder van mijn opa op en er ligt een handgranaat tussen de kerstballen.
? Handgranaat gevonden op zolder
gebeurd!: Ik tilde een doos op en daar rolde hij uit.
wapens!: Zo een met blokjes. De ring zit er nog aan.
aantal: Ik en mijn broer. Hij wilde er een foto mee maken.
binnen: Ja, op zolder.
veilig!: Hij ligt nu op een kussen.
+afstand: Goed, wij gaan naar buiten en laten alles liggen.
leeftijd: Mijn opa is tweeënnegentig. Hij zegt dat hij het vergeten was.
waarmee: De voordeur staat open.
= PO EO
- Iedereen is buiten. Ook de buren.
1 Er zat niets meer in. Opa kreeg hem terug als presse-papier.
2 De granaat was nog scherp. De straat was drie uur dicht.
3 De broer pakte hem toch op. Hij is zijn hand kwijt.

# eodtas explosief 1 v36 gehaast verkeer uur=6-23
@ bij de ingang
> Er staat al een uur een koffer voor de deur en er komt een draadje uit!
? Verlaten koffer met draad
gebeurd!: Niemand weet van wie hij is. Hij staat er sinds vanmorgen.
signalement!: Zwart, op wieltjes. Uit de zijkant komt een rood draadje.
aantal: Binnen zijn wel zestig mensen.
buiten: Er lopen mensen vlak langs.
veilig!: Ik sta er tien meter vandaan.
+afstand: Oké, iedereen gaat aan de achterkant naar buiten.
dader: Ik heb niemand gezien.
waarmee: Links van de schuifdeur.
= PO EO
- Wij zetten af en maken de straat leeg.
^ Er staat nog een tweede koffer, aan de achterkant. => PO3 EO2
< Er staat er nog een! Precies zo een!
1 Een lader voor een telefoon, en vijf overhemden.
2 Er zat een brief met dreigementen in. De politie zoekt de schrijver.
3 De koffer ging af. Er zijn gewonden gevallen.

# eoddeur explosief 1 m33 bang stil uur=0-7
> Er hangt iets aan mijn voordeur! Met tape, en er zit een lont aan!
? Explosief aan voordeur
gebeurd!: Ik hoorde een scooter en toen ging mijn camera af.
wapens!: Een pakje zo groot als een baksteen, met zilveren tape.
aantal!: Vier. Mijn vrouw en twee kinderen boven.
vuur!: De lont is uit. Hij is half op.
dader: Een jongen met een helm. Hij is weg.
vlucht: Naar de grote weg.
+afstand: Wij gaan aan de achterkant naar buiten.
binnen: Wij zijn allemaal nog binnen.
= PO EO
- Het gezin is eruit. Wij blijven zelf ook uit de buurt van die deur.
^ De buren hebben er ook een hangen. => PO3 EO2
< Mijn buurman belt. Bij hem hangt er ook een!
1 Het pakket is weggehaald. Een jongen van zestien is aangehouden.
2 De deur ging eruit, maar er was niemand meer binnen.
3 Het pakket ging af terwijl er nog iemand in de gang stond.

# eodmagneet duikbom 3 m16 bang water uur=9-21
@ op de kade
> Wij waren aan het magneetvissen en er hangt nu iets aan dat op een bom lijkt.
? Mogelijk explosief onder water
gebeurd!: Het was zo zwaar dat het touw knapte. Hij ligt weer op de bodem.
wapens!: Lang en rond, met een punt.
aantal: Ik en mijn neef.
veilig!: Wij staan op de kade.
+afstand: Ja, wij gaan weg bij het water. De fiets laten we liggen.
leeftijd: Zestien. Mijn neef is veertien.
waarmee: Waar onze emmer staat.
= ED
- De duikers zijn te water. Het zicht is een halve meter.
^ Er liggen er veel meer. Het is een hele stapel. => ED2
< Mijn neef zegt dat hij er vorige week ook al een zag!
1 Een granaat van tachtig jaar oud. De jongens vissen nu op snoek.
2 De brug bleef een dag dicht.
3 Bij het bergen ging het mis. Een duiker is overleden.

# eodbagger duikbom 2 m52 kalm water uur=7-18
@ bij de sluis
> Onze baggerboot heeft iets naar boven gehaald en meteen weer laten zakken.
? Bom geraakt bij baggeren
gebeurd!: De kraan had hem vast. De schipper keek, en liet los.
wapens!: Net een gasfles met een staart.
aantal: Vier man aan boord.
veilig!: De boot ligt er nog boven.
+afstand: Motor uit, en de bemanning gaat van boord.
voertuig: Een baggerschuit van dertig meter.
waarmee: Vlak voor de sluisdeur.
= ED
- Wij hebben hem gevonden. Hij ligt tegen de sluisdeur.
1 De bom is in een net naar open water gesleept.
2 De scheepvaart lag twee dagen stil.
3 De sluisdeur is vernield en de kelders in de buurt staan onder water.

# eodvijver duikbom 3 v57 verward water uur=8-20
@ in het park
> De vijver staat bijna droog en er steken drie van die mortierdingen uit de modder.
? Munitie in parkvijver
gebeurd!: Door de droogte is het water gezakt. Vorige week zag je ze nog niet.
wapens!: Drie stuks, met vinnetjes. Net kleine raketten.
aantal: Er staan wat mensen te kijken.
veilig!: Een man staat er met een stok in te prikken.
+afstand: Meneer, laat dat! Zo, hij komt eruit.
buiten: Er spelen kinderen op het gras.
waarmee: Bij het bankje onder de wilg.
= ED
~ Er staan te veel mensen omheen. Graag politie om af te zetten. => PO
- Wij zoeken de hele bodem af. Er liggen er meer.
1 Achttien stuks opgeruimd. De eenden zijn terug.
2 Het park bleef een week dicht.
3 De man met de stok ging toch terug. Hij is overleden.

# eodschuur explosief 2 v58 verward stil uur=8-20
> Mijn man is overleden en in zijn schuur staan twintig granaten op een plank. Met naambordjes.
? Verzameling granaten in schuur
gebeurd!: Ik mocht daar nooit komen. Nu snap ik dat.
wapens!: Kleine, grote, en een zo lang als mijn arm.
aantal: Alleen ik.
binnen: Ze staan in de schuur, achter in de tuin.
veilig!: Ik heb er één opgepakt om te stoffen.
+afstand: Ik doe de deur dicht en ga naar de buren.
gebouw: De schuur staat tegen het huis van de buren.
waarmee: Ik sta voor het huis.
= PO EO
- De tuin is afgezet. Niemand gaat die schuur in.
^ Een deel is nog scherp. De straat moet leeg. => PO3
< Er is er een van de plank gerold!
1 Zeventien waren leeg. De andere drie zijn op de hei ontploft.
2 De straat sliep een nacht ergens anders.
3 De schuur is ontploft. De buurman is overleden.

# eodhond explosief 3 m44 kalm wind uur=7-21
@ aan de bosrand
> Mijn hond komt terug met iets van ijzer in zijn bek. Het is geen stok.
? Hond vindt mortiergranaat
gebeurd!: Hij heeft het voor mijn voeten gelegd. Hij wil dat ik gooi.
wapens!: Een soort peer met vinnen.
aantal: Ik en de hond.
veilig!: Hij wil het weer oppakken.
+afstand: Hij is aan de lijn. Wij lopen terug.
buiten: In het bos, bij een omgevallen boom.
waarmee: Bij het bankje. De hond kwispelt.
= PO EO
- Het pad is dicht. De hond krijgt een koekje.
1 Er ligt daar nog meer. De hond is een dag beroemd.
2 Het bos was een week dicht.
3 De granaat ging af. De hond en zijn baas zijn overleden.

# eodkluis explosief 1 m39 gehaast stil uur=1-5
@ aan de voorkant
> Er zijn twee mannen weggereden bij de geldautomaat en er zit nu iets in de gleuf!
? Explosief in geldautomaat, niet afgegaan
gebeurd!: Ze liepen weg en wachtten. Er gebeurde niets. Toen reden ze weg.
wapens!: Een pakketje met een draad.
dader!: Twee, in het zwart.
vlucht!: Op een zwarte motor, richting de snelweg.
gebouw: Er wonen mensen boven.
veilig!: Ik kijk uit mijn raam, ertegenover.
+afstand: Ik ga aan de achterkant van mijn huis zitten.
waarmee: Het lampje brandt nog.
= PO EO
- De lading zit er nog in. De bewoners moeten eruit.
~ Wij krijgen de bewoners niet alleen naar buiten. => PO2
^ De mannen komen terug. => PO4
< De motor is terug! Ze stoppen!
1 Het geld zit er nog in, en de woningen staan er nog.
2 De gevel is eruit geslagen. Niemand is gewond.
3 De lading ging af. Een bewoner is overleden.

# eodbrief explosief 2 v33 bang stil uur=8-17
@ op de postkamer
> Er is een envelop binnengekomen en er tikt iets in!
? Verdachte envelop
gebeurd!: Hij kwam vanmorgen met de post. Er staat geen afzender op.
wapens!: Een dikke envelop. Er lekt iets vettigs uit.
aantal!: Er werken hier tachtig mensen.
gas: Ik ruik amandel. Of dat is mijn handcrème.
veilig!: Ik heb hem weggelegd.
+afstand: Iedereen gaat van de verdieping af.
binnen: Op de eerste verdieping.
waarmee: Vraag bij de balie naar mij.
= PO EO
- Het gebouw is leeg. De envelop ligt nog op tafel.
1 Een muzikale kaart met een lege batterij, en boterkoek.
2 Er zat vuurwerkkruit in. De politie zoekt de afzender.
3 De envelop ging af. Iemand is haar hand kwijt.

# eodauto explosief 1 v42 paniek straat
> Er zit iets onder mijn auto! Met een magneet!
? Verdacht voorwerp onder auto
gebeurd!: Ik liet mijn sleutel vallen en toen zag ik het.
wapens!: Een zwart doosje met een antenne.
voertuig!: Een grijze Audi, voor mijn deur.
aantal: Mijn kinderen staan bij mij.
dader: Mijn ex heeft gezegd dat ik iets zou merken.
veilig!: Wij staan ernaast.
+afstand: Wij lopen naar de hoek. Ik zet hem niet aan, nee.
waarmee: De deur van de auto staat open.
= PO EO
- De straat is dicht. Wij hebben de buren naar achteren gestuurd.
~ De ex rijdt hier rondjes. Graag een extra auto. => PO2
1 Het was een zender om haar te volgen. Haar ex is aangehouden.
2 Het was een explosief. Het is op tijd weggehaald.
3 Het voorwerp ging af. Een van de kinderen is gewond.

# eodvuurwerk explosief 1 m30 bang stil uur=8-23
> Mijn onderbuurman heeft zijn hele kelder vol zwaar vuurwerk! Ik heb het net gezien!
? Kelder vol zwaar vuurwerk
gebeurd!: Ik wilde de meter bekijken. Er staan dozen tot het plafond.
wapens!: Van die dikke rollen. Italiaans, geloof ik.
aantal!: Er wonen zestien gezinnen in de flat.
vuur!: Nee. Maar hij rookt daar wel.
dader: Hij is niet thuis.
veilig!: Ik sta weer in mijn eigen woning.
+afstand: Ik ga naar buiten en neem de buren mee.
gebouw: Een flat van vier lagen.
waarmee: De kelderdeur staat open.
= PO EO
- Dit is meer dan duizend kilo. De hele flat moet leeg.
^ Er zijn meer kelders. En iemand ruikt rook. => PO3 TS2
< Ik ruik rook! Het komt uit de kelder!
1 Er zijn drie vrachtwagens nodig geweest. De buurman is aangehouden.
2 Zestien gezinnen sliepen twee nachten in een hotel.
3 De flat is ontploft. Er zijn doden gevallen.

# eodschool explosief 2 v47 kalm stil uur=8-16
@ in lokaal drie
> Een leerling heeft een granaat meegenomen voor zijn spreekbeurt.
? Leerling neemt granaat mee naar school
gebeurd!: Van zijn oom. Hij had er een mooi verhaal bij.
wapens!: Een ronde, zo groot als een appel. Er zit geen pen meer in.
aantal!: Achtentwintig kinderen, en ik.
leeftijd: De kinderen zijn elf.
veilig!: Hij ligt op mijn bureau.
+afstand: De hele school gaat naar het veld. Wij oefenen dat elk jaar.
binnen: In het lokaal.
waarmee: Ik sta bij het hek met een hesje.
= PO EO
- De school is leeg. De klas zwaait naar ons.
1 Hij was leeg. De spreekbeurt kreeg een negen.
2 Hij was scherp. De school bleef twee dagen dicht.
3 De granaat ging af. Er zijn kinderen gewond.

# eodkist explosief 3 m63 kalm stil uur=8-20
> Ik heb op een veiling een oude kist gekocht. Er zitten patronen in. Heel veel.
? Kist munitie uit veiling
gebeurd!: Er stond gereedschap op het briefje.
wapens!: Lange patronen, op een band. En drie buizen.
aantal: Alleen ik.
veilig!: Ik heb de kist in de auto staan.
+afstand: Ik laat hem staan en loop weg. Jammer van het geld.
voertuig: Een rode stationwagen op de oprit.
waarmee: De achterklep is open.
= PO EO
- De oprit is afgezet. De buurman wil weten wat hij kostte.
1 De kist mocht hij houden. De inhoud niet.
2 De auto moest ook onderzocht worden.
3 Bij het uitladen ging er een af. Hij is overleden.

# eodfeest explosief 1 v35 gehaast feest uur=12-23
@ bij het grote podium
> Er staat een rugzak onder het podium en niemand weet van wie! Er staan hier vijfduizend mensen!
? Verlaten rugzak onder podium
gebeurd!: Een van de geluidsmensen zag hem. Hij staat er al sinds vanmiddag.
signalement!: Een zware groene rugzak. Er hangt een slotje aan.
aantal!: Vijfduizend, zei ik toch.
veilig!: De band speelt nog.
+afstand: Muziek uit. Iedereen naar de andere kant van het veld.
dader: Er hing een man rond met een pet. Die is weg.
waarmee: Achter het podium, bij de kabels.
= PO EO
- Het veld loopt leeg.
~ Er is iemand onder de voet gelopen. => AMB
^ Er ontstaat paniek bij de uitgang. => PO4
< Ze rennen allemaal naar één hek!
* Onder de voet gelopen/TRAUMA/SEH/2/16-30
1 Brood, sokken en een regenjas. De drummer was hem kwijt.
2 Bij de uitgang raakten twaalf mensen gewond.
3 De rugzak ging af. Er zijn doden gevallen.

# eodboerin explosief 2 v55 boos verkeer uur=6-20 maand=3-11
@ achter de grote schuur
> Er ligt weer zo'n rotding in mijn aardappels. Dat is nummer drie dit jaar.
? Granaat in aardappelveld
gebeurd!: Hij kwam met de rooier mee omhoog.
wapens!: Veertig centimeter. Net een te grote aardappel.
aantal: Ik en twee man personeel.
veilig!: Ik heb hem aan de kant gelegd. Dat doe ik altijd.
+afstand: Jaja. Wij gaan naar de schuur.
buiten: Ja, midden op het land.
waarmee: Bij de tractor. Er staat een emmer overheen.
= PO EO
- Onder die emmer ligt hij inderdaad.
^ Er liggen er meer onder. => EO2
< Mijn knecht ziet er nog drie liggen!
1 Ze zijn weg. De emmer kreeg ze terug, met een gat erin.
2 Ze kon een week niet oogsten.
3 De granaat ging af onder de tractor. De knecht is overleden.

# eodkerk explosief 2 m72 fluister stil uur=8-20 binnen=1800
@ bij de zijdeur
> Er ligt een bom onder de vloer van onze kerk. De loodgieter zit er nog naast.
? Vliegtuigbom onder kerkvloer
gebeurd!: Hij haalde een plank weg voor de verwarming.
wapens!: Groot. Ik zie alleen de achterkant.
aantal!: De loodgieter, ik, en het koor. Dat oefent.
binnen!: Ja, onder de vloer.
veilig!: Ze zingen nog.
+afstand: Ik stuur iedereen naar buiten. Ik fluister al, voor de zekerheid.
gebouw: Er staan huizen omheen.
waarmee: De zijdeur is open.
= PO EO
- Iedereen is buiten. Het koor zingt op straat verder.
^ Hij heeft een ontsteker die op tijd werkt. De buurt moet leeg. => PO3
< De loodgieter zegt dat hij iets hoort tikken!
1 Tachtig jaar lang zat er elke zondag iemand bovenop.
2 De ramen van de kerk zijn eruit.
3 De bom ging af. De kerk is weg en de loodgieter is overleden.

# eodkelder explosief 1 m26 paniek stil
> Mijn huisgenoot maakt dingen in de kelder! Er zit nu een gat in de muur!
? Zelfgemaakte explosieven in kelder
gebeurd!: Er was een knal. Hij zegt dat het zo hoort.
wapens!: Potjes, draden en wit poeder. Er staat nog veel.
aantal!: Hij en ik.
rook: Er hangt een witte damp.
veilig!: Hij is weer naar beneden gegaan.
+afstand: Ik ga naar buiten. Hij wil niet mee.
waarmee: Ik sta op blote voeten op de stoep.
= PO EO
- Hij is boven. Zijn vingers zijn verbrand.
~ Hij heeft een ambulance nodig, en de trap moet dicht. => AMB PO2
^ Het poeder wordt warm. Dit kan elk moment afgaan. => PO3 TS2
< Er komt nu rook uit het kelderraam!
* Brandwonden aan handen/TRAUMA/SEH/2/24-28
v 1 Man van 26, maakte explosieven matig=1 slecht=0
1 Het poeder is verbrand in een kuil. Hij zit vast.
2 Het halve blok moest twee dagen weg.
3 De kelder is ontploft. Hij is overleden.

# eodslotgracht duikbom 3 v38 kalm water uur=8-18
@ bij de brug
> Wij maken de gracht schoon en er staan kisten op de bodem. Er staat munitie op.
? Munitiekisten in slotgracht
gebeurd!: Het water is afgelaten. Er staat nog een meter.
wapens!: Vier houten kisten. Een is er open.
aantal: Wij zijn met vijf vrijwilligers.
veilig!: Wij staan op de brug.
+afstand: Wij gaan de tuin in. De modder blijft liggen.
waarmee: Bij de kruiwagens.
= ED
- De duikers voelen het op de tast. Je ziet er niets.
~ De wandelaars komen steeds dichterbij. Graag politie. => PO
1 Achtduizend patronen. Eén kist staat nu in het museum, leeg.
2 Het kasteel was een maand dicht.
3 Een kist brak open en ging af. Een duiker is overleden.

# eodhaven duikbom 1 m49 gehaast water binnen=1800
@ aan de kade
> Er zit iets aan de onderkant van ons schip! Onze duiker kwam meteen naar boven!
? Verdacht voorwerp aan scheepsromp
gebeurd!: Hij maakte de schroef schoon. Er zit een pakket tegen de romp.
wapens!: Een pakket in plastic, met magneten eraan.
voertuig: Een vrachtschip van honderd meter.
aantal!: Elf man aan boord.
veilig!: Wij zijn nog aan boord.
+afstand: Iedereen gaat de kade op, en verder.
waarmee: Loods zeven.
= ED
- De kade is leeg. De duikers bekijken het pakket.
~ Er komen kijkers. Wij hebben politie op de kade nodig. => PO
^ Er zit een tweede aan de andere kant. => PO3 ED2
< Onze duiker zegt dat hij er nog een zag!
1 Tachtig kilo drugs. Het schip vertrok met vertraging.
2 De haven lag een dag stil.
3 Het pakket ging af. Het schip is gezonken.

# eodzwemplas duikbom 1 v31 bang water uur=9-20 maand=5-9 binnen=1800
@ bij het zwemstrandje
> Mijn zoontje dook iets op uit de plas en het ziet eruit als een granaat!
? Granaat opgedoken in zwemplas
gebeurd!: Hij kwam boven en riep dat hij een schat had.
wapens!: Rond en bruin, met een hendel.
aantal!: Er zijn wel honderd mensen hier.
leeftijd: Hij is acht.
veilig!: Hij heeft hem weer laten vallen, in het ondiepe.
+afstand: Iedereen gaat uit het water en achter de bomen.
waarmee: De badmeester staat te fluiten.
= ED
- Het strandje is leeg. De duikers gaan het ondiepe af.
~ Iedereen wil zijn spullen halen. Wij hebben politie nodig. => PO
^ Er ligt een hele kist. En er ligt nog iemand in het water. => PO2 ED2
< Er ligt nog een luchtbed met iemand erop! Die slaapt!
1 Zes granaten eruit. Volgende week mag er weer worden gezwommen.
2 De plas bleef de hele zomer dicht.
3 Een granaat ging af. Een kind is overleden.

# eodbrug duikbom 2 m57 kalm water uur=6-20
@ onder de brug
> Wij controleren de pijlers en er ligt een vliegtuigbom tegen aan.
? Vliegtuigbom bij brugpijler
gebeurd!: Onze camera ging naar beneden, en daar lag hij.
wapens!: Een meter twintig. De neus steekt in de modder.
aantal: Wij zijn met z'n vieren in de boot.
gebouw!: Er rijden treinen over deze brug.
veilig!: Wij liggen er nog boven.
+afstand: Wij varen langzaam weg en laten geen anker vallen.
waarmee: Bij de derde pijler.
= ED
- De brug is dicht. De duikers binden er een ballon aan.
~ Er staan auto’s voor de brug. Wij hebben politie nodig. => VK
^ De stroom trekt hem los. => ED2 PO
< Hij beweegt! Ik zie het op de camera!
1 Hij is stroomafwaarts gesleept en ontploft. Er bleef een dode snoek over.
2 De brug was drie dagen dicht.
3 De bom ging af tegen de pijler. De brug is weg.

# eodmijn duikbom 1 m53 bang water uur=4-20 binnen=1800
@ aan de steiger
> Ik heb een zeemijn in mijn net. Hij ligt nu op mijn dek.
? Zeemijn op dek van vissersboot
gebeurd!: Ik haalde het net op en toen bonkte het.
wapens!: Zo'n grote ronde, met punten.
voertuig: Een viskotter van twintig meter.
aantal!: Drie man.
veilig!: Wij durven niet te bewegen.
+afstand: Wij gaan heel zachtjes van boord. Op onze sokken.
waarmee: Ik lig aan het eind, alleen.
= ED
- De steiger is dicht. De mijn mag niet uitdrogen, dus wij houden hem nat.
~ De bemanning wil weer aan boord. Wij hebben politie nodig. => PO
^ Er breekt een punt af. => PO3
< Er drupt iets uit! Een van die punten is eraf!
1 De mijn is op zee ontploft. De vangst van die dag was toch niets.
2 De kotter is met mijn en al gezonken.
3 De mijn ging af. Er zijn drie mensen overleden.

# eodput duikbom 2 v44 verward stil uur=8-19
> Wij hebben een oude waterput in de tuin en er zit munitie op de bodem.
? Munitie in waterput
gebeurd!: Mijn man liet een lamp zakken. Het glom.
wapens!: Lange koperen dingen. Tientallen.
aantal: Wij zijn met twee.
veilig!: Mijn man wil er een magneet in hangen.
+afstand: Ik heb de magneet. Hij moppert, maar hij komt mee.
buiten: Achter in de tuin, onder een deksel.
waarmee: Volg het tuinpad.
= ED
- Eén duiker past er net in. De rest houdt het touw vast.
1 Honderdtwaalf hulzen en een theelepel.
2 De tuin is een krater. De put was toch droog.
3 De put stortte in. De duiker is overleden.
`);
