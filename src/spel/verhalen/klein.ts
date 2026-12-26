/** Bellers zonder spoed, en alles wat voor een instantie is. */
import { lees } from './lees';

export const KLEINREEKS = lees(`
# pizzakoud overlast 3 m22 boos straat uur=17-1
> Mijn pizza is koud en er zit ananas op. Ik had duidelijk gezegd geen ananas.
? Klacht over een pizza
gebeurd: Ik heb een uur gewacht. En nu dit.
dader!: Die jongen op de scooter. Of de kok. De kok vooral.
aantal: Eén pizza. Acht punten ananas.
veilig: Ja, maar ik ben teleurgesteld.
letsel: In mijn hart.
waarmee: Aan tafel, tegenover de pizza.
! verwijs
1 Hij haalde de ananas eraf. Het viel eigenlijk best mee.
2 Het gesprek duurde lang en de pizza werd nog kouder.
3 Er reed een eenheid voor ananas.

# tijdvraag overlast 3 v84 verward stil
> Dag. Kunt u mij zeggen hoe laat het is? Mijn klok staat stil.
? Vrouw wil weten hoe laat het is
gebeurd!: De batterij is op. En mijn dochter neemt niet op.
dader: Nee kind, niemand.
aantal: Ik ben alleen.
veilig!: Ja hoor. De deur is op slot en ik zit warm.
klachten: Nee, ik heb net een boterham op.
letsel: Nee.
waarmee: In mijn stoel bij het raam.
! verwijs
1 Ze weet nu hoe laat het is, en dat ze haar dochter altijd mag bellen.
2 Ze vertelde ook over haar kleinkinderen. Alle negen.
3 Er reed een eenheid met een batterij.

# huiswerk overlast 3 v9 kalm stil uur=15-20
> Hallo, met Noor. Hoeveel is zeven keer acht?
? Kind belt met huiswerkvraag
gebeurd!: Juf zei dat je hulp moet vragen als je het niet weet.
dader: Mijn juf.
aantal: Zeven keer acht. Dus veel.
veilig!: Ja, mama staat te koken.
letsel: Nee.
klachten: Nee, alleen moeilijk.
waarmee: Aan de keukentafel.
! verwijs
1 Ze weet nu dat het zesenvijftig is, en dat dit nummer voor echte nood is.
2 Er kwam ook nog een vraag over breuken.
3 Er reed een eenheid voor de tafel van zeven.

# wifi overlast 3 m35 boos stil
> Mijn internet doet het niet en ik heb over tien minuten een vergadering!
? Internet doet het niet
gebeurd: Het lampje knippert rood. Ik heb hem al drie keer uit en aan gezet.
dader!: Mijn provider! Dat is de dader!
aantal: Ik ben alleen getroffen, geloof ik.
veilig: Lichamelijk wel.
letsel: Nee.
waarmee: Onder mijn bureau.
! verwijs
1 De stekker zat er niet goed in.
2 Hij belde nog een keer, met dezelfde vraag.
3 Er reed een eenheid voor een modem.

# buurkat overlast 3 v55 boos stil uur=7-22
> De kat van de buren poept in mijn moestuin! Ik wil aangifte doen!
? Kat van buren in moestuin
gebeurd: Tussen de sla! Al de hele zomer!
dader!: Een dikke rode! Hij zit nu op de schutting te kijken!
aantal: Eén kat, vier hopen.
veilig: Ja.
letsel: Nee, wel mijn sla.
waarmee: In de moestuin, met een schepje.
! verwijs
1 De buren brachten een zak met geurkorrels en een krop sla.
2 Ze wilde het signalement van de kat nog doorgeven. Uitgebreid.
3 Er reed een eenheid voor een kat.

# broekzak overlast 3 m41 kalm straat
> Schuif eens een stukje op. Nee, daar moet je links. Ja, daar.
? Per ongeluk gebeld vanuit broekzak
gebeurd!: Hè? Hallo? Is daar iemand? O nee, heb ik gebeld?
veilig!: Ja, alles is goed! Mijn telefoon zat in mijn achterzak!
aantal: Nee, er is niets aan de hand!
letsel: Nee!
dader: Mijn eigen achterwerk.
waarmee: In de auto, ik zit op de bijrijdersstoel.
! vergist
1 Niets aan de hand. Hij bewaart zijn telefoon nu in zijn jas.
2 Het duurde even voor hij begreep dat er iemand aan de lijn was.
3 Er reed een eenheid naar een achterzak.

# rijbewijs diefstal 3 m28 verward stil uur=7-22
> Goedemiddag, ik ben mijn rijbewijs kwijt. Moet ik nu lopen?
? Rijbewijs kwijt
gebeurd: Ik denk dat het in de was zat. Er zit iets hards in de filter.
dader!: Nee, ik ben zelf de dader.
aantal: Eén rijbewijs en twee sokken.
veilig: Ja hoor.
letsel: Nee.
waarmee: Bij de wasmachine.
! verwijs
1 Hij vroeg een nieuw aan bij de gemeente. De foto was eindelijk beter.
2 Hij wilde weten of een gewassen rijbewijs ook telt.
3 Er reed een eenheid naar een wasmachine.

# ufo verdacht 3 m66 kalm wind uur=20-5
> Ik wil een vliegende schotel melden. Hij hangt al een kwartier boven het bos en hij knippert.
? Man ziet lichtjes in de lucht
gebeurd!: Rood, wit, rood. En hij maakt geen geluid.
dader: Dat is lastig te zeggen vanaf hier.
aantal: Eén. De rest is er vast ook.
veilig!: Ik denk het wel. Ik heb een pan op.
signalement: Rond. Of driehoekig.
letsel: Nee.
waarmee: Op mijn dakkapel.
! verwijs
1 Het was de zendmast. Die stond er al twintig jaar.
2 Hij gaf ook nog een beschrijving van vorige week.
3 Er reed een eenheid naar een zendmast.

# rekening overlast 3 v47 boos stil uur=8-20
> Mijn energierekening klopt niet! Dit is gewoon diefstal!
? Klacht over energierekening
gebeurd: Ze willen negenhonderd euro! Ik heb één lampje!
dader!: Dat bedrijf! Ik heb al veertig minuten in de wacht gestaan!
aantal: Eén rekening. Met nullen.
veilig: Ja, maar niet warm.
letsel: Nee.
waarmee: Aan tafel, met een deken om.
! verwijs
1 Er stond een komma verkeerd. Ze kreeg geld terug.
2 Ze las de hele rekening voor.
3 Er reed een eenheid voor een komma.

# buurtfeestvraag overlast 3 v38 kalm stil uur=9-21
> Hoi, wij willen zaterdag de straat afzetten voor een feestje. Regelt u dat?
? Vraag over straatfeest
gebeurd: Er komt een springkussen en oom Henk doet de barbecue.
dader!: Nee, niemand heeft iets gedaan. Nog niet.
aantal: Veertig man, denken we.
veilig: Ja hoor.
letsel: Nee. Behalve als oom Henk de barbecue doet.
waarmee: Thuis.
! verwijs
1 De gemeente gaf een vergunning. Oom Henk mocht alleen de sla doen.
2 Ze wilde ook weten hoe laat de muziek uit moest.
3 Er reed een eenheid voor een feest dat pas zaterdag is.

# tandpijn val 3 m46 bang stil uur=18-8
> Ik heb zo'n kiespijn dat ik tegen de muur op loop. Kunt u een tandarts sturen?
? Hevige kiespijn
gebeurd: Al sinds gisteren. Ik heb een kruidnagel geprobeerd.
klachten!: Het klopt tot in mijn oor. Geen koorts, ik kan gewoon slikken.
letsel!: Mijn wang is een beetje dik.
aanspreekbaar: Ja, met één kant van mijn mond.
ademt: Ja.
leeftijd: Zesenveertig.
huisarts: De huisartsenpost weet welke tandarts open is? Fijn.
waarmee: Tegen de koelkast, die is koud.
! huisarts
1 Een tandarts met avonddienst haalde de kies eruit.
2 Hij beschreef ook zijn andere kiezen.
3 Er reed een ambulance voor een kies.

# slapeloos onwel 3 v33 verward stil uur=0-6
> Ik kan al drie nachten niet slapen. Heeft u een tip?
? Kan niet slapen
gebeurd: Ik lig maar te draaien. Ik heb al duizend schapen geteld.
klachten!: Nee, geen pijn. Mijn hoofd staat gewoon niet stil.
letsel!: Nee.
aanspreekbaar: Ja, heel erg.
ademt: Ja.
leeftijd: Drieëndertig.
huisarts: Ja, dat is een goed idee. Morgen bel ik.
veilig: Ja hoor.
waarmee: In bed.
! huisarts
1 De huisarts hielp haar op weg. Ze sliep die nacht door de wekker heen.
2 Het gesprek duurde lang, want ze had toch de tijd.
3 Er reed een ambulance voor schapen.

# pilvraag onwel 3 m59 kalm stil uur=8-23
> Goedemiddag, ik ben vergeten of ik mijn pil al had genomen. Mag ik er nog één?
? Vraag over vergeten pil
gebeurd: Het is een pilletje voor mijn maag. Het doosje zegt niks.
klachten!: Nee, ik voel me prima.
letsel!: Nee hoor.
aanspreekbaar: Ja.
ademt: Ja.
leeftijd: Negenenvijftig.
huisarts: Of de apotheek? Goed idee, die zit om de hoek.
waarmee: In de badkamer.
! huisarts
1 De apotheek gaf hem een doosje met de dagen erop.
2 Hij las eerst de hele bijsluiter voor.
3 Er reed een ambulance voor een maagpil.

# haarbal val 3 v26 bang stil
> Ik heb per ongeluk kauwgom ingeslikt. Blijft dat zeven jaar in je maag?
? Kauwgom ingeslikt
gebeurd: Ik moest lachen en toen was hij weg.
klachten!: Nee, niks. Ik ben alleen bang.
letsel!: Nee.
ademt: Ja, gewoon.
aanspreekbaar: Ja.
leeftijd: Zesentwintig.
huisarts: Dus het kan geen kwaad? O, wat een opluchting.
waarmee: Op mijn werk, op de wc.
! huisarts
1 Het was de volgende dag alweer weg.
2 Ze vroeg ook naar appelpitten.
3 Er reed een ambulance voor kauwgom.

# babyhik kind 3 m30 bang stil
> Onze baby van drie weken heeft de hik. Is dat gevaarlijk? Wij slapen al niet meer.
? Baby heeft de hik
gebeurd: Na elke fles. Haar hele lijfje schokt mee.
klachten!: Ze drinkt goed en ze heeft geen koorts.
aanspreekbaar!: Ja, ze kijkt heel verbaasd.
ademt: Ja, met een piepje bij elke hik.
leeftijd: Drie weken.
letsel: Nee.
huisarts: Oké. Dus het hoort erbij. Mijn vriendin huilt nu van opluchting.
waarmee: Op de rand van het bed, alle drie.
! huisarts
1 De hik ging vanzelf over. De ouders vielen in slaap naast de wieg.
2 Ze stelden alle vragen die ze hadden bewaard.
3 Er reed een ambulance voor de hik.

# reiger gewonddier 3 v44 bang water
@ bij de sloot
> Er staat een reiger met een vishaak in zijn snavel. Hij kan niet meer eten.
? Reiger met vishaak in snavel
gebeurd: Er hangt nog een heel stuk draad aan.
letsel!: De haak zit door de onderkant. Het bloedt een beetje.
rijbaan!: Hij staat aan de kant van het water.
aantal: Eén.
signalement: Hij is heel mager.
veilig: Ja.
+afstand: Als ik dichterbij kom, loopt hij weg.
waarmee: Op de brug.
! dier
1 De haak is eruit. Hij at dezelfde avond vier vissen.
2 Het vangen duurde een halve dag.
3 Hij was te zwak om nog te helpen.

# pony gewonddier 3 v23 bang wind uur=7-22
@ bij het weiland
> Er staat een pony met een touw om zijn been en het zit helemaal in zijn vel.
? Pony met ingegroeid touw om been
gebeurd: Ik fiets er elke dag langs. Vandaag kon hij niet meer lopen.
letsel!: Het is dik en het stinkt.
rijbaan!: Hij staat achter een hek.
aantal: Eén. Er staat ook een geit bij, die is oké.
signalement: Een witte pony met vlekken.
veilig: Ja.
+afstand: Ik praat over het hek met hem.
waarmee: Bij het hek.
! dier
1 Het been is gered. Hij staat nu op een boerderij waar iemand wel kijkt.
2 Hij moet nog weken op stal blijven.
3 Het been was niet meer te redden.

# vleermuis gewonddier 3 m38 bang stil uur=19-7
> Er hangt een vleermuis aan mijn gordijn en hij heeft een gat in zijn vleugel.
? Gewonde vleermuis in huis
gebeurd: Mijn kat bracht hem mee. Als cadeautje.
letsel!: Een scheurtje. Hij piept heel zacht.
rijbaan!: Hij is binnen. In de slaapkamer.
aantal: Eén. En één teleurgestelde kat.
veilig: Ja, ik heb een ovenwant aan.
+afstand: Ik raak hem niet aan, dat las ik.
waarmee: Op de gang.
! dier
1 Na twee weken vloog hij weer. De kat zat achter het raam.
2 Hij zat eerst nog een uur achter de kast.
3 De kat was sneller dan de dierenambulance.

# schildpad gewonddier 3 v31 kalm verkeer uur=7-22
@ op de weg
> Er steekt een schildpad de weg over. Hij is al op de helft, maar het gaat niet hard.
? Schildpad op de weg met barst in schild
gebeurd: Er reed net een auto rakelings langs. Zijn schild is gebarsten.
letsel!: Een barst, geen bloed.
rijbaan!: Ik houd mijn fiets ervoor. Iedereen is heel geduldig.
aantal: Eén. Zo groot als een taart.
signalement: Er staat een telefoonnummer op zijn buik. Zes cijfers, heel oud.
veilig: Ja hoor.
+afstand: Ik loop naast hem.
waarmee: Naast de schildpad.
! dier
1 Hij was al elf jaar kwijt. Het nummer klopte nog, met een cijfer ervoor.
2 Zijn schild is gelijmd.
3 Een brommer zag hem te laat.

# honden gewonddier 2 m52 bang straat
@ bij het tankstation
> Er zitten twee honden in een auto in de zon. Eén ligt plat en hijgt heel raar.
? Honden in hete auto
gebeurd: De eigenaar is nergens. Dit duurt al een halfuur.
letsel!: Zijn tong is paars. Hij kijkt niet meer op.
rijbaan!: De auto staat in een vak.
aantal!: Twee honden.
voertuig: Een zilveren auto, de ramen zijn dicht.
veilig: Ja.
+afstand: Ik houd een zeil tegen het zonlicht.
waarmee: Naast de auto.
! dier
1 Beide honden zijn gered. De eigenaar moest lopend naar huis.
2 Eén hond ligt aan het infuus.
3 Voor één hond was het te laat.

# kraan stroom 3 v41 boos water uur=6-23
> Wij hebben geen water! Ik sta onder de douche met shampoo in mijn haar!
? Geen water in de straat
gebeurd: Het sputterde en toen hield het op! De buren hebben ook niks!
gas!: Nee, alleen geen water!
aantal: Iedereen in de straat. Wij met ons vieren.
binnen!: Ja, ik sta in een handdoek!
gebouw: Gewone huizen, een stuk of dertig.
veilig: Ja, maar ik zie niks.
waarmee: In de badkamer.
! net
1 Na een uur was er weer water. Haar haar is nog nooit zo zacht geweest.
2 De straat zat een halve dag droog.
3 Er was een grote leiding gesprongen die niemand had gemeld.

# gasstoring stroom 2 m70 kalm stil maand=10-4
> Goedenavond, de verwarming doet het niet. Bij de buren ook niet. Er is geen gas.
? Gas uitgevallen in de wijk
gebeurd: De ketel gaf een foutje en het fornuis geeft geen vlam.
gas!: Nee, ik ruik niets. Er komt gewoon niets uit.
aantal!: Mijn vrouw is ziek en ze heeft het koud.
binnen!: Wij tweeën.
gebouw: Een seniorenflat, vijf lagen.
veilig: Ja, we hebben dekens.
+buiten: Dat hoeft toch niet?
waarmee: In de woonkamer, met een muts op.
! net
1 Er werden kacheltjes gebracht en rond tienen brandde alles weer.
2 De flat zat een nacht zonder verwarming.
3 Een bewoner stak binnen een barbecue aan.

# zekering stroom 3 v29 bang stil uur=17-8
> Alles is donker in ons blok en de lift is ook uit. Mijn buurman ligt thuis aan een zuurstofapparaat.
? Stroomstoring, buurman heeft zuurstofapparaat
gebeurd: Er was een plof en toen was alles weg.
gas!: Nee, ik ruik niets.
aantal!: Mijn buurman. Hij heeft nog een fles voor twee uur.
binnen!: Zestig woningen. Iedereen staat op de gang.
gebouw: Een flat van tien lagen.
veilig: Ja, we hebben zaklampen.
+rustig: Ik zit bij hem met een kaars. Nee, zonder kaars.
waarmee: Bij mijn buurman.
! net
1 Het netbedrijf zette een aggregaat neer. De buurman won met kaarten.
2 De storing duurde vijf uur, met een extra fles net op tijd.
3 De fles raakte op voordat de stroom terug was.

# boomtak wegdek 3 m43 kalm wind
@ in het park
> Hallo, er is een tak zo dik als een lantaarnpaal op het speeltoestel gevallen.
? Grote tak op speeltoestel gevallen
gebeurd: Een halfuur geleden zaten er nog kinderen op.
rijbaan!: Het is in het park. Er rijden geen auto's.
aantal!: Er is niemand geraakt.
gas: Nee.
veilig: Er hangt nog een tak. Die kraakt.
+afstand: Ik heb een jas aan het hek gehangen en iedereen weggestuurd.
waarmee: Bij de ingang van de speeltuin.
! gemeente
1 De boom is gesnoeid en het toestel gemaakt. De kinderen kozen de kleur.
2 De speeltuin was een maand dicht.
3 De tweede tak viel toen er iemand onder stond.

# ratten wegdek 3 v58 boos stil
@ in de straat
> Er lopen ratten door de straat! Zo groot als konijnen! Ze zitten in de put!
? Rattenplaag in de straat
gebeurd: Sinds ze aan het riool werken. Ik zag er net één met een croissant.
rijbaan!: Ze steken gewoon over.
aantal!: Ik telde er acht.
gas: Het stinkt wel.
veilig: Ik sta op mijn tuintafel.
+afstand: Ik kom er niet af.
waarmee: Op mijn tuintafel.
! gemeente
1 Het gat in het riool is dicht. De ratten ook, om het zo maar te zeggen.
2 Het duurde drie weken voor ze weg waren.
3 De halve wijk had er last van.

# ijsweg wegdek 2 m56 gehaast verkeer weer=glad
@ op de brug
> De brug is één grote ijsbaan! Er staan al vier fietsers onderaan te huilen!
? Spekgladde brug
gebeurd: Er is hier niet gestrooid. Ik gleed zelf ook zo weg.
rijbaan!: De hele brug. Auto's komen de helling niet op.
aantal!: Blauwe plekken, niemand hoeft naar het ziekenhuis.
gas: Nee.
veilig: Ik houd me vast aan de reling.
+afstand: Ik roep dat iedereen moet afstappen.
waarmee: Op de brug, aan de reling.
! gemeente
1 De strooiwagen was er binnen twintig minuten.
2 Er waren nog zes valpartijen.
3 Een auto gleed door de reling.

# olievlek wegdek 3 v35 kalm water uur=7-21
@ bij het water
> Er drijft een regenboog op het water. Mooi, maar ik denk dat het olie is.
? Olie op het water
gebeurd: Het komt uit een pijp bij de brug. Het wordt steeds meer.
rijbaan!: Het is alleen in het water.
aantal!: Er zitten eenden in. Ze worden bruin.
gas: Het ruikt naar een garage.
veilig: Ja.
+afstand: Ik houd mijn hond aan de lijn.
waarmee: Bij de brug.
! gemeente
1 Er ligt een scherm om de pijp. De garage verderop kreeg een boete.
2 Veertig eenden moesten in bad.
3 De olie zat de volgende dag in de hele vijver.

# spiegelei pech 3 v48 gehaast verkeer uur=6-22
@ op de weg
> Er komt stoom uit mijn motorkap en ik sta midden in een bocht!
? Auto met kokende motor in bocht
gebeurd: Het metertje stond op rood. Ik dacht, dat haal ik nog wel.
rijbaan!: Half op de weg. Ze zien me pas als ze de bocht om zijn.
voertuig!: Een oude groene stationwagen.
paal: Nee.
aantal: Alleen ik en een kwark die warm wordt.
veilig!: Ik sta erachter met een driehoek.
+afstand: Goed, ik zet hem verder naar achteren en ga in de berm staan.
waarmee: In de berm.
! berger
1 Weg gesleept voordat er iets gebeurde. De kwark is nog goed.
2 Er moesten twee auto's hard remmen.
3 Iemand kwam te snel de bocht om.

# huisje pech 3 m60 kalm verkeer uur=7-22 terrein=snelweg
> Goedemorgen, het wiel van mijn caravan is eraf. Het rolde mij net voorbij.
? Caravan verliest wiel op snelweg
gebeurd: Ik keek naar rechts en daar ging mijn eigen wiel.
rijbaan!: Ik sta op de vluchtstrook. Het wiel ligt in het gras.
voertuig!: Een witte caravan met bruine strepen.
paal!: Achtentachtig komma twee, rechts.
aantal: Mijn vrouw en ik.
veilig!: Mijn vrouw zit in de caravan koffie te zetten.
+afstand: Truus, kom eruit! We moeten achter de vangrail!
waarmee: Achter de vangrail, met koffie.
! berger
1 De caravan ging op een plateau. De koffie was voor de berger.
2 Ze stonden drie uur in de berm.
3 Een vrachtwagen raakte de caravan.
`);
