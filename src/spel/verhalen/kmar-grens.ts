/** Marechaussee aan de grens, in havens en stations, en valse papieren. */
import { lees } from './lees';

export const KMGRENSREEKS = lees(`
# kmkoelwagen kmmensen 1 m46 paniek verkeer terrein=grens
@ op de parkeerplaats
> Er wordt op mijn vrachtwagen gebonkt, van binnenuit! Er zitten mensen in!
? Mensen in koelwagen bij de grens
gebeurd!: Ik stopte om te plassen en toen hoorde ik het.
aantal!: Heel veel stemmen.
aanspreekbaar!: Ze schreeuwen in een taal die ik niet ken.
ademt!: Dat weet ik niet. Het is een koelwagen!
voertuig: Mijn eigen trailer, met diepvriesgroente.
+buiten: Ik zet de deuren open.
waarmee: Achter mijn trailer.
= KM2
- De deuren zijn open. Wij tellen elf mensen.
~ Graag ambulances. => AMB2
^ Achterin liggen er drie die niet bewegen. => AMB3 MMT TS OVDG
1 Alle elf waren verkleumd, maar ze leven.
2 Drie van hen liggen in het ziekenhuis.
3 Voor twee van hen kwam de hulp te laat.

# kmomkeer kmgrens 1 m39 gehaast verkeer terrein=grens
@ bij de controle
> Er keert een auto om vlak voor de controle en hij rijdt nu tegen het verkeer in!
? Auto ontwijkt grenscontrole en rijdt spook
gebeurd!: Hij zag de hesjes en gooide het stuur om.
voertuig!: Een donkerblauwe stationwagen, achterin helemaal vol.
vlucht!: Terug de grens over, over de verkeerde baan.
aantal: Ik zag twee mensen.
rijbaan!: Iedereen gaat aan de kant.
waarmee: In de rij.
= KM
- Wij rijden erachteraan, op de goede baan.
^ Hij heeft een andere auto geraakt en rent het veld in. => PO3 HG AMB
v 1 Man van 28, reed in op het verkeer slecht=0
1 Achterin lagen driehonderd sloffen sigaretten. Hij rookt zelf niet.
2 De bijrijder is ontkomen, met één slof. De bestuurder is aangehouden.
3 Hij is ontkomen en in de andere auto raakte een gezin gewond.

# kmpakbos kmsmokkel 2 v58 bang wind uur=21-5 terrein=grens
@ op het bospad
> Er rijden auto's zonder licht door het bos en ze laden dingen over.
? Auto's laden zonder licht goederen over
gebeurd!: Elke dinsdagnacht. Nu weer.
aantal!: Drie auto's en drie mannen.
voertuig!: Twee busjes en een terreinwagen.
wapens!: Ik zag iets glimmen.
dader: Ze staan er nog.
+afstand: Ik sta achter mijn gordijn.
waarmee: Thuis, met het licht uit.
= KM
- Wij komen te voet, zonder zaklamp.
^ Ze hebben ons gezien en rijden op ons in. => PO3 HG AMB HEP prio1
v 3 Man van 36, smokkel van drugs matig=1 slecht=0
1 Vijfhonderd kilo, in dozen van een babywinkel.
2 De terreinwagen is ontkomen, dwars door een sloot. De rest is aangehouden.
3 Alle drie zijn ontkomen en een collega is aangereden.

# kmbaby kmgrens 1 v34 kalm verkeer terrein=grens
@ bij de controle
> Wij hebben hier een vrouw met een baby. Ze weet niet hoe de baby heet.
? Vrouw met baby van een ander bij de grens
gebeurd!: Eerst zei ze Emma. Nu zegt ze Noah.
dader!: Ze zit in de auto. De motor loopt nog.
aantal!: Een baby van een paar weken.
voertuig!: Een rode auto. Het kinderzitje heeft nog een prijskaartje.
signalement: Een vrouw van dertig met een wijde jas.
waarmee: Naast de auto, met de sleutel in mijn zak.
= KM
- Wij halen eerst de baby uit de auto.
~ Graag een ambulance om de baby na te kijken. => AMB
^ Ze heeft een tweede sleutel en rijdt weg met de baby. => PO3 HEP HG
v 1 Vrouw van 30, ontvoerde een baby slecht=0
1 De baby heet Sofie. Ze was nog niet eens als vermist opgegeven.
2 De baby is in orde. De ouders zagen haar pas de volgende dag.
3 Ze is ontkomen. De zoekactie gaat door.

# kmcaravan kmgrens 3 m60 boos verkeer uur=7-22 terrein=grens
@ in de file
> Er is hier een controle en die man voor mij maakt er een toneelstuk van.
? Automobilist weigert controle bij de grens
gebeurd!: Hij moest zijn caravan openmaken. Nu zit hij op het trapje met zijn armen over elkaar.
dader!: Hij zegt dat hij rechten heeft. Dat zegt hij heel vaak.
aantal: Alleen hij, zijn vrouw en een papegaai.
wapens: Nee.
rijbaan!: Er staan veertig auto's achter hem.
waarmee: In auto nummer twee.
= KM
- Wij drinken even koffie met meneer.
^ Hij heeft de caravan losgekoppeld en rijdt ermee tegen onze auto. => PO3 AMB prio1
1 In de caravan lagen twaalf hammen. De papegaai verraadde ze.
2 De file stond er drie uur.
3 Een motorrijder reed achter op de file en is zwaargewond.

# kmkofferbak kmmensen 1 v27 paniek verkeer terrein=grens
@ op de vluchtstrook
> Er steekt een hand uit de achterkant van de auto voor mij!
? Persoon in kofferbak van rijdende auto
gebeurd!: Er zat een doek tussen de klep en nu komt er een hand uit!
voertuig!: Een oude zilveren auto. Hij hangt heel laag.
aantal!: Dat weet ik niet. Meer dan één, denk ik.
dader!: Eén man achter het stuur.
vlucht!: Hij rijdt nu de parkeerplaats op.
+afstand: Ik blijf erachter, maar niet dichtbij.
waarmee: In mijn auto.
= KM2
- De auto staat. Wij maken de klep open.
~ Graag een ambulance. => AMB
^ De bestuurder rent weg en gooit de sleutel in het water. => PO3 HG TS
v 1 Man van 43, mensensmokkel slecht=0
1 Drie broers, stijf van het liggen. Ze lopen alweer.
2 Een van hen heeft een verlamde voet.
3 Hij is ontkomen en een van de broers overleefde het niet.

# kmgeldauto kmsmokkel 3 m35 kalm verkeer terrein=grens
@ bij de controle
> Onze scanner geeft aan dat er iets in de deuren van deze auto zit.
? Verborgen ruimte in auto bij de grens
gebeurd!: De raampjes gaan niet open. Er zit iets in de weg.
dader!: De bestuurder zegt dat hij de auto net heeft gekocht.
voertuig!: Een witte huurauto.
wapens: Niet gezien.
signalement: Een jongen van twintig met een te groot horloge.
waarmee: Achter de scanner.
= KM
- Wij schroeven de deuren open.
^ Er rijdt een auto op ons af. Zijn vrienden willen hem terug. => PO3 HG prio1
v 1 Man van 20, witwassen slecht=0
1 Tweehonderdduizend euro in briefjes van twintig. Het tellen duurde een middag.
2 De auto erachter is ontkomen. De verdachte is aangehouden.
3 Hij is ontkomen, met de helft van het geld.

# kmdronkengrens kmgrens 2 v50 bang verkeer uur=20-6 terrein=grens
@ bij het oude douanehuisje
> Er staat een man midden op de weg en hij controleert paspoorten. Hij is niet van jullie.
? Man houdt nepcontrole bij oude grenspost
gebeurd!: Hij heeft een pet op en een vlaggetje. Hij ruikt naar bier.
dader!: Hij heeft net een bus laten stoppen.
wapens!: Een stopbord.
rijbaan!: Nee, hij staat er middenop.
signalement: Een pet van een postbode.
waarmee: In de auto. Ik heb mijn paspoort al laten zien.
= KM
- Wij laten hem onze pas zien. Hij is tevreden.
^ Er is een auto op de stilstaande bus geklapt. => PO3 AMB3 TS HV prio1
1 Hij werkte hier vroeger echt. Hij mist het.
2 Er was één blikschade en één heel lange file.
3 De chauffeur van de auto is overleden.

# kmkoeriers kmsmokkel 1 v43 fluister stil terrein=grens
@ in het tankstation
> Er zit een jongen op de wc te huilen. Hij zegt dat ze hem gaan doodschieten.
? Jonge drugskoerier wil stoppen en is bang
gebeurd!: Hij moest een rugzak wegbrengen. Nu durft hij niet meer.
leeftijd!: Vijftien.
aantal: Alleen hij.
dader!: Buiten staat een auto met twee mannen.
voertuig!: Zwart, met de motor aan.
wapens!: Hij zegt van wel.
+blijf: Ik heb de deur op slot gedaan.
waarmee: Achter de kassa.
= KM
- Wij gaan via de achterdeur naar binnen.
^ De mannen komen naar binnen. Een van hen heeft een pistool. => PO3 AT AMB OVDP
v 2 Man van 25, dwong een minderjarige tot smokkel matig=1 slecht=0
1 De jongen is veilig en vertelde alles wat hij wist.
2 De jongen is veilig, maar één man is ontkomen. De ander is aangehouden.
3 Ze zijn ontkomen en hebben de jongen meegenomen.

# kmpuppy kmsmokkel 3 v31 boos verkeer terrein=grens
@ op de parkeerplaats
> Hier staat een busje vol puppy's en ze hebben geen water!
? Bestelbus vol puppy's op parkeerplaats
gebeurd!: Ik hoorde piepen. Er staan kratjes tot aan het dak.
aantal!: Zeker veertig hondjes.
dader!: De chauffeur zit te eten in het restaurant.
voertuig!: Een grijs busje met een buitenlandse plaat.
letsel: Een paar liggen heel stil.
waarmee: Naast het busje. Ik ga niet weg.
x dier
= KM
- De papieren van de hondjes zijn allemaal hetzelfde, ook de geboortedag.
^ De chauffeur wil wegrijden en er hangt een vrouw aan de spiegel. => PO3 AMB prio1
v 1 Man van 47, smokkel van honden slecht=0
1 Alle hondjes redden het. De vrouw nam er eentje mee naar huis.
2 Zes hondjes waren te ziek.
3 Hij is ontkomen, met alle hondjes nog in de bus.

# kmsluiproute kmgrens 2 m67 kalm wind uur=22-6 terrein=grens
@ bij het beekje
> Er lopen mensen door mijn maïs, met koffers.
? Groep mensen loopt 's nachts door het veld
gebeurd!: Ze komen uit het bos en lopen achter een man met een lampje aan.
aantal!: Vijftien, ook kinderen.
dader!: De man met het lampje loopt voorop.
signalement: Hij heeft een hoofdlamp op.
vlucht!: Richting de grote weg.
wapens: Nee.
waarmee: Op mijn erf.
= KM
- Wij lopen er rustig naartoe met dekens.
^ De man is weg en de groep loopt verspreid op de snelweg. => PO3 HG AMB prio1
v 1 Man van 33, mensensmokkel slecht=0
1 De boer had al soep gemaakt.
2 De groep is veilig. De man met het lampje is aangehouden, maar hij zegt niets.
3 Hij is ontkomen en op de snelweg is een kind aangereden.

# kmkettingbus kmpapier 2 v36 kalm verkeer terrein=grens
@ bij de controle
> Wij hebben een bus vol mensen die allemaal dezelfde identiteitskaart hebben.
? Reisbus met valse identiteitskaarten
gebeurd!: Andere foto's, maar steeds hetzelfde nummer.
aantal!: Tweeëntwintig mensen.
dader!: De chauffeur zegt dat hij alleen rijdt.
voertuig: Een oude reisbus zonder verwarming.
wapens: Nee.
waarmee: Voorin de bus.
= KM
- Wij praten met de mensen, één voor één.
^ De chauffeur start de bus en rijdt weg met mijn collega erin. => PO3 HEP prio1
v 1 Man van 51, vervoerde mensen met valse kaarten slecht=0
1 Ze waren beloofd dat ze in een hotel zouden werken. Het hotel bestond niet.
2 De helft wilde niets vertellen.
3 De chauffeur is ontkomen in een maïsveld. De bus lag op zijn kant.

# kmvuurbus kmsmokkel 1 m28 gehaast verkeer maand=11-12 terrein=grens
@ bij de controle
> Deze bestelbus zit tot het dak vol zwaar vuurwerk en de chauffeur rookt!
? Bestelbus vol illegaal vuurwerk bij de grens
gebeurd!: We trokken de deur open en alles rolde eruit.
aantal!: Wel duizend kilo.
dader!: Hij heeft zijn sigaret nu uit.
gas!: Het ruikt naar kruit.
rijbaan!: Er staan auto's omheen.
+afstand: Wij gaan achter de vangrail.
waarmee: Achter de vangrail.
= KM
- Wij zetten de weg af. De chauffeur zit bij ons.
~ Graag de brandweer. => TS
^ Er komt rook uit de laadruimte. => TS3 PO3 AMB2 OVD
v 1 Man van 24, vervoerde zwaar vuurwerk slecht=1
1 Alles is veilig vernietigd, met een flinke knal in een zandkuil.
2 De weg was de hele nacht dicht.
3 De bus is ontploft. Er zijn vijf gewonden.

# kmtrekker kmgrens 2 m54 boos verkeer terrein=grens
@ op de grens
> Er staan hier trekkers dwars op de weg. Niemand kan het land in of uit.
? Trekkers blokkeren de grensovergang
gebeurd!: Ze zijn boos over de prijs van de aardappels. Er liggen er nu een paar duizend.
aantal!: Twaalf trekkers.
dader: Ze staan er koffie te drinken.
wapens: Aardappels.
rijbaan!: Nee, helemaal dicht.
waarmee: In mijn vrachtwagen. Ik vervoer uien.
= KM
- Wij praten met de voorste chauffeur.
^ Een automobilist wil erlangs en rijdt een boer omver. => PO3 AMB2 OVDP prio1
1 Ze gingen naar huis om te melken. Iedereen mocht aardappels meenemen.
2 De weg was de hele dag dicht.
3 De boer ligt met een gebroken bekken in het ziekenhuis.

# kmwissel kmgrens 1 v22 fluister verkeer terrein=grens
@ in de bus
> Ik zit in een busje en ik denk dat ze me ontvoeren. We gaan zo de grens over.
? Vrouw tegen haar wil in busje bij de grens
gebeurd!: Ze zeiden dat ik in een restaurant ging werken. Mijn telefoon is afgepakt, dit is een andere.
dader!: Twee mannen, voorin.
voertuig!: Een wit busje. Ik zie een sticker van een loodgieter.
aantal!: Er zitten nog twee meisjes naast me.
wapens!: Dat weet ik niet.
+blijf: Ja. Maar ik praat zachtjes.
waarmee: Achterin, op de vloer.
= KM
- Wij zien het busje in de rij staan.
^ Ze rijden door de afzetting heen. => KM2 PO3 HEP HG
v 2 Man van 41, mensenhandel matig=1 slecht=0
1 Alle drie zijn vrij. Eén van hen belde meteen haar moeder.
2 Eén man is ontkomen. De vrouwen zijn vrij. De ander is aangehouden.
3 Ze zijn ontkomen. Het busje is leeg gevonden.

# kmkaas kmsmokkel 3 v46 kalm verkeer uur=7-22 terrein=grens
@ bij de controle
> Er lekt iets uit deze vrachtwagen en het stinkt verschrikkelijk.
? Vrachtwagen met bedorven en verstopte lading
gebeurd!: Op papier zijn het bloembollen. Het is vis. Oude vis.
dader!: De chauffeur heeft een wasknijper op zijn neus.
aantal: Alleen de chauffeur.
voertuig!: Een groene vrachtwagen.
wapens: Alleen de geur.
waarmee: Aan de andere kant van de weg.
= KM
- Wij maken de lading open. Wij hebben spijt.
^ Onder de vis liggen wapens. De chauffeur zet het op een rennen. => PO3 HG AT prio1
v 1 Man van 49, smokkel onder een lading vis slecht=0
1 Hij is gevonden op de geur.
2 De vrachtwagen moet nog zeker een maand buiten staan.
3 Hij is ontkomen. De vis niet.

# kmgipsvlucht kmgrens 1 m30 paniek verkeer terrein=grens
@ bij de oude brug
> Er is een auto op jullie controlepost ingereden! Er liggen mensen!
? Auto rijdt in op grenscontrole
gebeurd!: Hij gaf gas in plaats van te remmen!
aantal!: Twee mensen in een geel hesje.
aanspreekbaar!: Eén schreeuwt. De ander zegt niks.
ademt!: Ja, ze ademen.
letsel!: Zijn been staat de verkeerde kant op.
leeftijd: Dertig, denk ik.
dader!: Hij reed door.
voertuig!: Een grijze auto, de voorkant is kapot.
+nietbewegen: Ik leg mijn jas eroverheen.
waarmee: Bij die jongen op de grond.
= KM
- Collega's gewond. Wij beginnen met eerste hulp.
~ Graag ambulances. => AMB2
^ De auto komt terug en rijdt weer op ons af. => PO3 AMB3 AT MMT
* Bovenbeen gebroken/TRAUMA/TRAUMA/1/28-34
v 1 Man van 38, reed in op een controle slecht=0
1 Allebei zijn ze weer aan het werk, voorlopig achter een bureau.
2 Een van hen moet opnieuw leren lopen.
3 Hij is ontkomen en een van de collega's overleefde het niet.

# kmschoolreis kmgrens 3 v39 gehaast verkeer uur=7-20 terrein=grens
@ op de parkeerplaats
> Onze schoolbus mag niet verder want de chauffeur heeft geen rijbewijs. Ik heb vijftig kleuters!
? Schoolbus aan de grens zonder geldig rijbewijs
gebeurd!: Hij is verlopen. Al sinds de kleuters geboren zijn.
aantal!: Vijftig kinderen. Er moeten er twintig plassen.
dader: De chauffeur zit op een steen.
letsel: Eén kind heeft een bloedneus van het peuteren.
rijbaan!: Ze lopen nu langs de weg!
+rustig: Hand in hand, jongens!
waarmee: Bij de bus.
= KM
- Wij houden de kinderen bij elkaar.
^ Er is een kleuter zoek. => PO3 HG prio1
1 Een andere chauffeur kwam. De kleuters mochten allemaal even de pet op.
2 Ze kwamen vijf uur te laat bij de dierentuin.
3 De kleuter liep op de snelweg en is aangereden.

# kmbootje kmgrens 1 v55 bang water terrein=grens
@ bij de rivier
> Er steken mensen de rivier over in een opblaasboot en hij zakt!
? Overvol bootje op de grensrivier
gebeurd!: Ze komen van de overkant. Het is veel te diep daar.
aantal!: Acht, met een baby.
aanspreekbaar!: Ze zwaaien en roepen.
letsel: Dat zie ik niet.
+afstand: Ik blijf op de kant met een tak.
waarmee: Op de oever.
= KM
- Wij gooien een lijn uit.
~ Graag de brandweer. => TS
^ De boot is om. Wij zien er nog vijf. => WO AMB2 PO3
1 Alle acht zijn op de kant. De baby sliep overal doorheen.
2 Drie mensen liggen onderkoeld in het ziekenhuis.
3 Twee mensen zijn niet op tijd gevonden.

# kmherder kmgrens 3 m71 verward wind terrein=grens
@ op het grenspad
> Mijn schapen zijn in het buitenland en nu mag ik er niet bij.
? Schapen over de grens gelopen
gebeurd!: Het hek stond open. Tachtig stuks. Ze staan nu in een ander land gras te eten.
aantal!: Tachtig. Mijn hond is ook mee.
dader: Er staat daar een man te schreeuwen.
rijbaan!: Ze staan half op de weg.
wapens: Hij heeft een hooivork.
waarmee: Precies op de grens.
= KM
- Wij bellen de collega's aan de overkant.
^ De twee boeren zijn met elkaar op de vuist en er rijdt een auto in op de schapen. => PO3 AMB prio1
1 Er zijn er tachtig weg en tweeëntachtig terug. Daar praten ze nog over.
2 De weg was een halve dag dicht.
3 De automobilist is zwaargewond.

# kmnepkenteken kmgrens 2 m33 kalm verkeer terrein=grens
@ bij de controle
> De camera ziet hier hetzelfde kenteken twee keer. Tegelijk.
? Twee auto's met hetzelfde kenteken
gebeurd!: De ene rijdt eruit, de andere erin.
voertuig!: Allebei zwart en snel.
dader!: De tweede staat nu in de rij.
aantal!: Twee mensen erin.
wapens!: Er ligt een jas over iets langs.
waarmee: Achter het scherm.
= KM
- Wij gaan naast de tweede auto staan.
^ Hij ramt zich uit de rij en rijdt weg. => PO3 HEP AMB prio1
v 2 Man van 29, reed in een gestolen auto met een wapen matig=1 slecht=0
1 Ze waren op weg naar een geldautomaat. Die staat er nog.
2 De bijrijder is ontkomen. De bestuurder is aangehouden.
3 Ze zijn ontkomen. Die nacht is er een plofkraak gepleegd.

# kmbruid kmgrens 2 v25 paniek verkeer uur=8-21 terrein=grens
@ op de parkeerplaats
> Mijn ouders brengen mij de grens over om te trouwen en ik wil niet!
? Jonge vrouw wordt onder dwang meegenomen
gebeurd!: Ik zei dat ik moest plassen. Ze wachten bij de auto.
leeftijd!: Ik ben negentien.
dader!: Mijn vader en twee ooms.
voertuig!: Een bruine bus.
wapens!: Mijn oom heeft altijd een mes.
+blijf: Ja, ik blijf aan de telefoon.
waarmee: In het toiletgebouw.
= KM
- Wij gaan bij haar staan en laten haar kiezen.
^ De ooms hebben haar gevonden en trekken haar de bus in. => KM2 PO3 HG prio1
v 1 Man van 48, dwang en vrijheidsberoving slecht=0
1 Ze slaapt vannacht op een geheim adres.
2 Ze is veilig, maar haar zusje zat nog in de bus.
3 Ze zijn ontkomen over de grens. Er wordt naar haar gezocht.

# kmlachtruck kmsmokkel 2 m41 gehaast verkeer terrein=grens
@ bij de controle
> Er zit een lading gasflessen in deze bus en ze rollen overal heen.
? Bestelbus met losse gasflessen
gebeurd!: Lachgas. De bus maakte een bocht en de deuren gingen open.
aantal!: Honderden flessen, over drie rijstroken.
gas!: Ik hoor er een sissen.
dader!: De chauffeur lacht. Hij lacht heel veel.
rijbaan!: Nee, er ligt er overal een.
+afstand: Ik blijf in de auto.
waarmee: In mijn auto.
= KM
- Wij zetten de weg stil en rapen.
~ Graag de brandweer voor de lekkende flessen. => TS
^ Een auto is over een fles gereden en gekanteld. => PO3 AMB2 HV TS2 prio1
v 1 Man van 23, reed onder invloed met een illegale lading
1 Er zijn 612 flessen geraapt. Er was geen kras op de weg.
2 De weg was vier uur dicht.
3 In de gekantelde auto is iemand overleden.

# kmoma kmgrens 3 v68 verward verkeer uur=8-22 terrein=grens
@ bij het tankstation
> Ik was onderweg naar mijn zus in Zutphen, maar de borden zijn ineens in het Duits.
? Oudere vrouw verdwaald over de grens
gebeurd!: Ik rijd al zes uur. Het is meestal twintig minuten.
leeftijd!: Achtenzestig. Of zesentachtig.
aanspreekbaar: Ja hoor. Met wie spreek ik?
klachten!: Ik heb dorst en ik weet niet waar mijn pillen zijn.
voertuig!: Een klein blauw autootje.
+rustig: U bent een aardige jongen.
waarmee: Naast de broodjes.
= KM
- Mevrouw zit bij ons. Wij hebben water en een broodje.
^ Ze is ineens weer in haar auto gestapt en rijdt de verkeerde kant op. => PO3 AMB prio1
1 Haar zus kwam haar halen. De taart was nog goed.
2 Ze rijdt niet meer. Dat vindt ze heel erg.
3 Ze reed tegen het verkeer in en overleefde het niet.

# kmtolk kmgrens 2 m27 gehaast verkeer terrein=grens
@ in de trein bij de grens
> Er zit een man onder de bank in de trein. Hij houdt mijn enkel vast.
? Persoon verstopt zich in internationale trein
gebeurd!: Bij de controle dook hij eronder. Nu knijpt hij.
dader!: Hij is bang, denk ik.
aantal: Alleen hij.
wapens!: Geen idee, ik zie alleen vingers.
letsel: Mijn enkel slaapt.
+rustig: Ik zeg dat het goed komt. In drie talen.
waarmee: In rijtuig vijf.
= KM
- Wij gaan door rijtuig vijf.
^ Hij heeft de noodrem gebruikt en loopt op het spoor. => PO3 AMB HG prio1
1 Hij was zijn kaartje kwijt en schaamde zich dood.
2 De trein stond er twee uur.
3 Hij is geraakt door een andere trein.

# kmwapentas kmsmokkel 1 v37 fluister verkeer terrein=grens
@ in de reisbus
> Ik ben de reisleidster. Er zit een pistool in een tas die in ons rek ligt.
? Vuurwapen in tas in reisbus
gebeurd!: De tas viel open. Hij heeft hem snel dichtgedaan en kijkt nu naar mij.
dader!: Rij acht. Hij heeft een pet op.
aantal!: Er zijn vijftig mensen in de bus.
wapens!: Zeker weten. Mijn man schiet op de club.
signalement!: Een rode pet en een baard.
+rustig: Ik glimlach.
waarmee: Voorin, met de microfoon uit.
= KM
- De bus staat stil. Wij laten iedereen uitstappen voor een plaspauze.
^ Hij blijft zitten en houdt een vrouw bij zich. => PO3 AT AMB OVDP
v 1 Man van 45, vuurwapenbezit slecht=1
1 Hij stapte uit om te plassen en was toen aangehouden.
2 De vrouw is ongedeerd, maar wil nooit meer met de bus.
3 Er is geschoten. Twee reizigers zijn gewond.

# kmkraan kmgrens 1 m44 gehaast verkeer terrein=grens
@ bij de slagboom
> Er staat een tankwagen in brand, precies bij de controle!
? Brandende tankwagen bij grenscontrole
gebeurd!: De remmen werden rood en toen vlogen ze in brand.
aantal!: De chauffeur is eruit. Er staan auto's omheen.
vuur!: Bij de achterwielen.
rook!: Zwart.
gas!: Hij heeft benzine in de tank!
+afstand: Wij rennen!
waarmee: Honderd meter verder.
= KM
- Wij halen iedereen weg bij de tankwagen.
~ Graag de brandweer. => TS
^ De tank wordt heet. Hij kan ontploffen. => TS3 PO3 AMB2 OVD
1 De brand was uit voordat de tank iets merkte.
2 De weg is een maand dicht.
3 De tank is ontploft. Er zijn negen gewonden.

# kmwinkelbus kmgrens 3 v42 boos verkeer uur=8-20 terrein=grens
@ op de parkeerplaats
> Die mannen verkopen paspoorten uit hun kofferbak. Naast de frietkraam!
? Verkoop van identiteitsbewijzen vanuit een auto
gebeurd!: Je kon kiezen uit vier landen. Het derde was gratis.
dader!: Twee mannen in trainingspak.
voertuig!: Een groene auto.
signalement: Eén heeft een map onder zijn arm.
wapens: Nee.
waarmee: Bij de frietkraam.
= KM
- Wij doen alsof wij friet kopen.
^ Ze hebben ons door en rijden dwars door het terras. => PO3 AMB2 prio1
v 2 Man van 37, handel in valse paspoorten matig=1 slecht=0
1 In de map zaten honderd paspoorten en een bonnetje voor twee kroketten.
2 Eén man is ontkomen, met de map. De ander is aangehouden.
3 Ze zijn ontkomen en op het terras raakten vier mensen gewond.

# kmpech kmmensen 1 v47 gehaast verkeer terrein=grens
@ op de vluchtstrook
> Er staat een busje met pech en er blijven maar mensen uit komen.
? Busje met pech vol mensen langs de weg
gebeurd!: Het is voor negen personen. Ik zit nu op negentien.
aantal!: Negentien, en er zit een zwangere vrouw bij.
dader!: De bestuurder is aan het bellen, met zijn rug naar me toe.
klachten!: Zij houdt haar buik vast.
rijbaan!: Ze lopen op de vluchtstrook!
+afstand: Achter de vangrail, allemaal!
waarmee: Achter de vangrail.
= KM2
- Iedereen staat veilig. De bestuurder kijkt om zich heen.
~ Graag een ambulance. => AMB
^ De baby komt nu, in de berm. => AMB2 MMT PO3
v 1 Man van 40, mensensmokkel slecht=0
1 Het werd een meisje. Ze noemden haar naar de ambulancezuster.
2 Moeder en kind liggen in het ziekenhuis. De bestuurder zit vast.
3 Hij is ontkomen en de baby kwam te vroeg.

# kmslagboom kmgrens 2 m62 boos verkeer terrein=grens
@ bij de camperplaats
> Er wordt in mijn camper gesnuffeld en het zijn geen douaniers.
? Neppe douaniers doorzoeken campers
gebeurd!: Ze hadden een lampje en een klembord. Ze willen geld zien.
dader!: Drie mannen. Ze zijn nu bij de buren.
signalement!: Gele hesjes van de bouwmarkt.
wapens!: Eén heeft een knuppel.
aantal: Mijn vrouw en ik.
veilig!: We zitten in de camper op slot.
waarmee: In de camper.
= KM
- Wij lopen met onze echte hesjes naar ze toe.
^ Ze slaan een oudere man neer en rijden weg. => PO3 AMB HG prio1
v 3 Man van 30, beroving met een neppe controle matig=1 slecht=0
1 De bon van de bouwmarkt zat nog in hun zak.
2 Twee van de drie zijn ontkomen. De ander is aangehouden.
3 Ze zijn ontkomen en de oudere man ligt in het ziekenhuis.

# kmsteenbok kmgrens 2 v19 gehaast feest uur=20-5 terrein=grens
@ op het feestterrein
> Dit feest is precies op de grens en nu weten de beveiligers niet wie de baas is.
? Illegaal feest precies op de grens
gebeurd!: De bar staat in Nederland, de dansvloer in het andere land.
aantal!: Driehonderd, denk ik.
klachten!: Er liggen mensen in de berm.
wapens: Nee.
letsel: Iemand is van de speaker gevallen.
waarmee: Bij de bar. Dus in Nederland.
= KM
- Wij doen de bar. De buren doen de dansvloer.
~ Graag een ambulance. => AMB
^ De muziek is uit en ze gooien met flessen naar beide kanten. => PO3 ME AMB2 prio1
1 Om drie uur ging iedereen naar huis, ieder naar zijn eigen land.
2 Vier mensen liggen in het ziekenhuis door dezelfde pillen.
3 Een jongen van twintig is overleden.

# kmtunnel kmsmokkel 2 m56 kalm stil terrein=grens
@ bij de oude schuur
> Mijn hond is in een gat gevallen en het is geen gat, het is een tunnel.
? Tunnel gevonden onder schuur bij de grens
gebeurd!: Er ligt licht in. En vloerbedekking.
dader!: Ik hoor stemmen. En een karretje.
aantal!: Twee of drie man.
wapens: Niet gezien.
signalement: Alleen een helm met een lampje.
+afstand: Ik heb de hond vast en ik ga terug.
waarmee: Bij de schuur.
= KM
- Wij gaan bij de ingang liggen en luisteren.
^ De tunnel is ingestort. Er roept iemand. => TS2 HV AMB PO3 prio1
v 2 Man van 34, smokkel via een tunnel matig=1 slecht=1
1 De tunnel was achthonderd meter lang en keurig behangen.
2 Eén man kwam er aan de andere kant uit en is ontkomen. De ander is aangehouden.
3 Eén man leefde niet meer toen hij werd uitgegraven.

# kmijsberg kmgrens 1 v32 paniek wind maand=12-2 uur=17-8 terrein=grens
@ langs het bospad
> Ik heb een jongetje gevonden in het bos! Hij heeft geen jas aan!
? Kind alleen en onderkoeld in grensbos
gebeurd!: Hij zat tegen een boom. Hij wijst steeds naar het bos.
leeftijd!: Een jaar of zeven.
aanspreekbaar!: Hij fluistert, maar ik versta het niet.
ademt!: Ja.
aantal!: Ik denk dat zijn moeder daar nog is.
+nietbewegen: Hij zit in mijn jas, bij mij.
waarmee: Bij de boom.
= KM
- Wij hebben het jongetje. Wij gaan zoeken naar de moeder.
~ Graag een ambulance. => AMB
^ De sporen gaan naar een ven. Er ligt een schoen op het ijs. => WO TS AMB2 HG PO3
* Onderkoeld kind/KOUD/KIND/2/7-7
1 Zijn moeder is gevonden, tweehonderd meter verder. Ze was hulp aan het zoeken.
2 Zijn moeder ligt in het ziekenhuis. Hij slaapt naast haar.
3 Voor zijn moeder kwam de hulp te laat.

# kmautotrein kmgrens 2 m36 gehaast verkeer terrein=grens
@ op de parkeerplaats
> Hier staat een autotransporter en ik zie mijn eigen auto erop staan!
? Gestolen auto's op transporter bij de grens
gebeurd!: Hij is vannacht gestolen. Het kinderzitje zit er nog in.
voertuig!: Een transporter met zes auto's. Die van mij staat bovenop.
dader!: De chauffeur koopt broodjes.
aantal: Eén man.
wapens!: Geen idee.
waarmee: Naast de transporter. Ik blijf ervoor staan.
= KM
- Wij controleren alle zes de kentekens.
^ De chauffeur geeft gas en de eigenaar staat ervoor. => PO3 AMB2 HV prio1
v 1 Man van 44, vervoerde gestolen auto's slecht=0
1 Alle zes gestolen. Meneer reed in zijn eigen auto naar huis.
2 Drie eigenaren kregen hun auto terug met flinke schade.
3 Hij is ontkomen en de eigenaar is zwaargewond.

# kmferry kmreis 2 v44 gehaast water terrein=haven
@ bij de slagboom van de terminal
> Er klimmen mensen over het hek naar de veerboot!
? Mensen klimmen over hek van havenbedrijf
gebeurd!: Ze gebruikten een matras voor het prikkeldraad.
aantal!: Zes mannen.
dader!: Ze rennen tussen de trailers door.
signalement!: Donkere kleren en rugzakken.
wapens: Nee, volgens mij niet.
waarmee: In mijn hokje bij de poort.
= KM
- Wij lopen de rijen trailers af.
^ Eén is tussen twee trailers geraakt toen er een ging rijden. => PO3 AMB TS HG prio1
1 Alle zes zijn gevonden. Eén zat in een vuilcontainer.
2 De veerboot vertrok drie uur te laat.
3 Een van de mannen is doodgereden.

# kmuithaler kmsmokkel 1 m38 bang wind uur=20-6 terrein=haven
@ op het containerterrein
> Er lopen jongens tussen de containers en één container staat open!
? Uithalers op het containerterrein
gebeurd!: Ze slepen sporttassen. Mijn collega is bedreigd.
aantal!: Vier, met bivakmutsen.
wapens!: Een breekijzer en misschien meer.
dader!: Ze zitten in rij veertien.
vlucht: Er staat een bootje bij de kade.
+afstand: Ik zit hoog in de kraan.
waarmee: In mijn kraan.
= KM
- Wij gaan met gedoofde lichten het terrein op.
^ Ze hebben zich opgesloten in de container en één krijgt geen lucht. => PO3 HG AMB2 TS
v 4 Jongen van 18, haalde drugs uit een container matig=2 slecht=0
1 Ze zaten al twee dagen in een container met bananen. Ze willen nooit meer een banaan.
2 Twee zijn ontkomen met het bootje. De andere twee zijn aangehouden.
3 Ze zijn ontkomen, op één na. Die leefde niet meer.

# kmverstekboot kmmensen 1 m53 gehaast water terrein=haven
@ aan de kade
> Er zitten verstekelingen in het ruim van ons schip en ze willen er niet uit!
? Verstekelingen in ruim van zeeschip
gebeurd!: We hoorden hoesten tussen de cacao.
aantal!: Vier mannen. Eén is ziek.
klachten!: Hij heeft hoge koorts en is slap.
aanspreekbaar!: Bijna niet.
leeftijd: Heel jong. Twintig, hooguit.
wapens!: Ze hebben een ijzeren staaf, maar ze zijn vooral bang.
waarmee: Op het dek.
= KM2
- Wij klimmen naar beneden met water.
~ Graag een ambulance. => AMB
^ De lucht in het ruim is slecht. Eén is flauwgevallen. => TS2 AMB3
* Uitgedroogd met hoge koorts/INTERN/AFD/2/19-22
1 Ze waren elf dagen onderweg, op cacaobonen en regenwater.
2 Eén van hen ligt nog in het ziekenhuis.
3 In het ruim was te weinig lucht. Eén van hen is overleden.

# kmcruise kmreis 3 v61 boos water uur=7-22 terrein=haven
@ bij de loopplank
> Mijn cruiseschip vaart zonder mij weg en deze meneer laat mij niet door!
? Reizigster mist cruiseschip en rent de kade op
gebeurd!: Ik was een magneetje kopen. Ze hebben mijn man aan boord.
dader: Die meneer met dat touw. Hij is heel onaardig.
aantal: Alleen ik. En het magneetje.
veilig!: Ik sta op de rand van de kade. Ik kan er bijna bij!
wapens: Een paraplu.
waarmee: Op de rand!
= KM
- Mevrouw staat nu achter de lijn. Ze heeft haar paraplu nog.
^ Ze is gesprongen en ligt tussen het schip en de kade. => WO TS2 AMB2 RB prio1
1 Ze is met een taxi naar de volgende haven gebracht. Haar man had het nog niet gemerkt.
2 Ze brak haar enkel en miste ook de volgende haven.
3 Ze raakte bekneld en overleefde het niet.

# kmvrachtgas kmreis 1 m48 gehaast wind terrein=haven
@ op het autodek van de veerboot
> Er lekt een vaatje op het autodek en iedereen wordt duizelig!
? Lekkende lading op autodek van veerboot
gebeurd!: Uit een vrachtwagen. Er staat een doodshoofd op.
aantal!: Er zitten nog dertig mensen in hun auto.
klachten!: Duizelig en prikkende ogen.
gas!: Het ruikt naar bleek.
+buiten: We gaan naar het buitendek!
waarmee: Op de trap.
= KM
- Wij stoppen het laden en houden iedereen op afstand.
~ Graag de brandweer en een ambulance. => TS AMB
^ Er liggen mensen in de auto's op het onderste dek. => TS3 AMB3 OVD
1 De stof is opgevangen in een emmertje. Een dure emmer.
2 Zes mensen zijn nagekeken in het ziekenhuis.
3 Twee chauffeurs zijn overleden aan de damp.

# kmgestolenjacht kmreis 2 v49 kalm water terrein=haven
@ in de jachthaven
> Er wil een man uitvaren met een jacht dat van mijn buurman is. Mijn buurman staat naast me.
? Diefstal van jacht uit de haven
gebeurd!: Hij heeft de touwen al los. Hij vaart achteruit. Heel slecht.
dader!: Eén man met een kapiteinspet.
signalement!: Die pet, en verder een badjas.
voertuig!: Een wit jacht van twintig meter.
wapens: Niet gezien.
waarmee: Op de steiger.
= KM
- Wij roepen hem vanaf de kade.
^ Hij vaart tegen de benzinesteiger en er lekt brandstof. => TS2 RB PO3 AMB prio1
v 1 Man van 56, diefstal van een jacht slecht=0
1 Hij lag na honderd meter vast in het riet. De pet mocht hij houden.
2 Er zijn acht boten beschadigd.
3 Hij is ontkomen in een bijbootje en de steiger is afgebrand.

# kmcontainerkind kmreis 1 m33 paniek stil terrein=haven
@ op het containerterrein
> Er is een kind op het haventerrein gekropen en ik zie hem niet meer!
? Kind vermist op containerterrein
gebeurd!: Zijn bal ging over het hek. Hij paste onder de poort door.
leeftijd!: Acht. Het is mijn zoon.
signalement!: Een geel shirt met nummer tien.
aantal: Hij is alleen.
rijbaan!: Er rijden overal van die hoge wagens!
+rustig: Ik roep hem steeds.
waarmee: Bij de poort.
= KM
- Wij laten alle wagens stoppen.
^ Zijn bal ligt aan de rand van het water. => WO TS HG AMB PO3
1 Hij zat in de cabine van een kraan. Hij wil nu kraanmachinist worden.
2 Hij is gevonden met een gebroken arm.
3 Hij is te laat uit het water gehaald.

# kmkratten kmsmokkel 2 v40 kalm water terrein=haven
@ op de kade
> Deze vissersboot heeft gewoon vis gevangen, zegt hij. In waterdichte koffers.
? Vissersboot met verdachte koffers
gebeurd!: Ze lagen onder de garnalen. Er zit een zendertje in.
aantal!: Twintig koffers.
dader!: De schipper en zijn zoon.
wapens!: Een fileermes, maar dat hoort erbij.
vlucht: Ze liggen nog vast.
waarmee: Op de kade.
= KM
- Wij gaan aan boord.
^ Er komt een snelle boot aan. Ze komen de koffers halen. => PO3 RB AT AMB prio1
v 2 Man van 52, haalde drugs op uit zee matig=1 slecht=0
1 De garnalen waren ook nog te klein. Dat is een extra boete.
2 De zoon is ontkomen met drie koffers. De schipper is aangehouden.
3 Ze zijn allebei ontkomen en een collega is overboord geslagen.

# kmhavenbrug kmreis 2 m29 boos verkeer uur=6-22 terrein=haven
@ bij de terminal
> De chauffeurs hier staan al twaalf uur te wachten en nu blokkeren ze de poort.
? Boze chauffeurs blokkeren de haventerminal
gebeurd!: Het systeem ligt eruit. Er is één toilet voor tweehonderd man.
aantal!: Tweehonderd vrachtwagens.
dader: Niemand is hier de baas.
rijbaan!: Alles staat vast.
wapens: Een paar hebben een bandenlichter.
waarmee: In mijn cabine.
= KM
- Wij regelen eerst een foodtruck en dan de rest.
^ Ze trekken de poort eruit met een trekker en rijden het terrein op. => PO3 ME AMB prio1
1 Het systeem deed het weer na een keer uit en aan.
2 De haven stond een dag stil.
3 Een beveiliger is klemgereden bij de poort.

# kmdekstoel kmreis 2 v53 gehaast water terrein=haven
@ aan boord van de veerboot
> Er is ruzie op de veerboot en we leggen zo aan. Ze hebben de kok opgesloten.
? Vechtpartij op veerboot bij aankomst
gebeurd!: Een vrijgezellenfeest. De friet was op.
aantal!: Tien mannen in een jurk.
dader!: De bruidegom is de ergste.
wapens!: Ze hebben pollepels uit de keuken.
letsel: Een tand uit een mond.
+afstand: Ik zit in de stuurhut.
waarmee: In de stuurhut.
= KM
- Wij staan klaar op de kade.
~ Graag een ambulance. => AMB
^ Er is een man overboord geslagen. => RB WO AMB2 PO3 prio1
v 2 Man van 32, openlijk geweld in een bruidsjurk matig=1
1 De kok is bevrijd. De bruiloft gaat door, zonder friet.
2 Twee man zitten vast. De bruid ook, maar dan in de file.
3 De man is niet op tijd uit het water gehaald.

# kmkoperdief kmreis 3 m45 kalm wind terrein=haven
@ bij de loods
> Er is een gat in ons hek en de koperen kabels zijn weg. Er zit nog iemand binnen.
? Koperdief in loods op haventerrein
gebeurd!: Ik hoor zagen.
dader!: Hij zit achter in de loods.
aantal!: Eén, denk ik.
wapens!: Hij heeft in elk geval een zaag.
voertuig: Een bakfiets.
waarmee: Bij het hek.
= KM
- Wij gaan het gat door.
^ Hij heeft een stroomkabel geraakt en ligt op de grond. => AMB2 TS MMT prio1
v 1 Man van 39, diefstal van koper slecht=0
1 De bakfiets was ook gestolen. Van een kleuterschool.
2 De haven zat uren zonder stroom.
3 Hij is ontkomen en een monteur raakte zwaargewond door de losse kabel.

# kmzeeman kmreis 1 v35 paniek water terrein=haven
@ aan de kade
> Een matroos bedreigt de kapitein met een bijl! Ze staan op de brug van het schip!
? Matroos bedreigt kapitein met bijl
gebeurd!: Hij heeft al acht maanden geen loon gehad.
dader!: Hij staat boven en laat niemand door.
aantal!: De kapitein en twee anderen.
wapens!: Een brandbijl.
signalement: Een blauwe overall.
+afstand: De rest staat op de kade.
waarmee: Op de kade.
= KM
- Een van ons praat met hem via de portofoon.
^ Hij heeft de kapitein een klap gegeven en de motor aangezet. => PO3 AT AMB2 RB
v 1 Man van 34, bedreiging en gijzeling slecht=1
1 Hij legde de bijl neer. De rederij betaalde nog dezelfde dag.
2 De kapitein heeft een gebroken arm.
3 Het schip is op de kade gevaren. Er zijn twee doden.

# kmtoeterbus kmreis 3 v28 kalm straat uur=6-1 terrein=trein
@ op perron drie
> Er slaapt een man in de trein en hij wil er bij het eindpunt niet uit.
? Man weigert internationale trein te verlaten
gebeurd!: Hij zegt dat dit Parijs is. Het is geen Parijs.
dader: Hij ligt op vier stoelen.
aantal: Eén man.
wapens: Een stokbrood.
signalement!: Een baret.
klachten!: Hij praat een beetje raar.
waarmee: In het gangpad.
= KM
- Wij lopen het rijtuig in.
^ Hij rent de tunnel in, over de rails. => PO3 HG AMB prio1
1 Hij heeft nu een kaartje naar Parijs. En een nieuwe baret, want de oude ligt nog in de trein.
2 Het treinverkeer lag een uur stil.
3 Hij is door een trein geraakt.

# kmrugzakspoor kmbagage 1 v36 bang straat terrein=trein
@ op het perron
> Er staat een rugzak op het perron en er lopen draden uit!
? Verdachte rugzak op het perron
gebeurd!: Hij staat tegen een pilaar. Er brandt een lampje.
aantal!: Het perron staat vol. Er komt zo een trein.
signalement!: Een jongen met een muts zette hem neer.
vlucht!: Hij nam de trap naar beneden.
+afstand: Ik loop naar de andere kant.
waarmee: Bij de trap.
= KM
- Wij ontruimen het perron en houden de trein tegen.
^ Er staat een tweede rugzak, met dezelfde draden. => PO3 TS2 AMB OVDP
1 Een schoolproject over aardbeien. Eén tien en één waarschuwing.
2 Het station was vijf uur dicht.
3 In het gedrang vielen mensen op het spoor.

# kmtreinkaart kmreis 2 m26 gehaast straat uur=6-1 terrein=trein
@ in de trein op spoor vijf
> Ik ben conducteur. Een groep jongens heeft mij ingesloten in het halletje.
? Conducteur ingesloten door groep reizigers
gebeurd!: Ik vroeg om hun kaartje. Ze hadden er geen.
aantal!: Zeven.
dader!: Ze staan om me heen. Eén heeft mijn pet op.
wapens!: Eén houdt zijn hand in zijn jas.
signalement: Zwarte jassen.
letsel: Ik heb een duw gehad.
+rustig: Ik praat rustig met ze.
waarmee: In het halletje.
= KM
- De trein staat stil. Wij gaan bij hem staan.
^ Ze hebben hem de trein uit geduwd, tussen de wagon en het perron. => PO3 AMB2 TS prio1
v 2 Jongen van 19, mishandeling van een conducteur matig=1 slecht=0
1 De pet is terug. Zeven boetes en zeven boze moeders.
2 De conducteur zit een maand thuis.
3 Ze zijn ontkomen en de conducteur is een been kwijt.

# kmnachttrein kmmensen 1 v24 fluister stil terrein=trein
@ in de nachttrein
> In de slaapcoupé naast mij huilt een meisje en een man zegt dat ze stil moet zijn.
? Meisje mogelijk slachtoffer van mensenhandel in trein
gebeurd!: Ze klopte op de muur. Drie keer kort, steeds weer.
leeftijd!: Jong. Veertien?
dader!: Eén man. Hij stapte in met drie meisjes.
aantal!: Drie meisjes.
signalement!: Een nette man met een grijze snor.
wapens: Niet gezien.
+blijf: Ik klop steeds terug.
waarmee: In coupé twaalf.
= KM2
- De trein staat stil. Wij kloppen op coupé dertien.
^ Hij heeft het raam ingeslagen en houdt een meisje voor zich. => PO3 AT AMB OVDP
v 1 Man van 51, mensenhandel slecht=0
1 Alle drie zijn veilig. Drie keer kort was de afspraak met haar zusje.
2 Alle drie zijn veilig. Een van hen heeft snijwonden.
3 Hij is ontkomen met een van de meisjes.

# kmspoorloper kmreis 1 m40 gehaast wind terrein=trein
@ aan het einde van het perron
> Er lopen mensen over het spoor, richting de tunnel!
? Groep mensen loopt op het spoor
gebeurd!: Ze stapten van het perron af toen ze jullie auto zagen.
aantal!: Vijf. Eén draagt een kind.
vlucht!: De tunnel in.
signalement: Ze hebben plastic tassen bij zich.
rijbaan!: Er kan elk moment een trein komen!
waarmee: Op het perron.
= KM
- Het treinverkeer ligt stil. Wij gaan de tunnel in.
^ Er ligt iemand tussen de rails met een gebroken been. => TS AMB2 HG PO3
1 Ze zijn alle vijf veilig. Het kind vond het een spannende tunnel.
2 Een man heeft een gebroken been.
3 De trein kon niet op tijd stoppen.

# kmzakkenrol kmreis 3 v57 boos straat uur=7-22 terrein=trein
@ in de stationshal
> Er zijn hier zakkenrollers bezig en ik zie ze gewoon staan!
? Zakkenrollers actief in de stationshal
gebeurd!: Eén vraagt de weg, met een kaart van de verkeerde stad. De ander pakt de portemonnee.
dader!: Twee mannen en een vrouw.
signalement!: Zij heeft een hoed met een veer.
aantal: Al drie mensen zijn iets kwijt.
vlucht: Ze staan er nog.
wapens: Nee.
waarmee: In de koffietent, met goed zicht.
= KM
- Wij kopen koffie en kijken mee.
^ Een van hen steekt om zich heen als wij hem vastpakken. => PO3 AMB HG prio1
v 3 Man van 27, zakkenrollerij matig=1 slecht=0
1 In de hoed zaten elf portemonnees.
2 De vrouw met de hoed is ontkomen. De rest is aangehouden.
3 Ze zijn alle drie ontkomen en een reiziger is gestoken.

# kmdakreis kmreis 1 v21 paniek straat uur=18-5 terrein=trein
@ op het perron
> Er staat een jongen bovenop de trein! Onder de draden!
? Persoon op dak van trein onder bovenleiding
gebeurd!: Hij klom erop voor een filmpje.
aantal!: Eén op het dak. Zijn vriend filmt.
aanspreekbaar!: Ja. Hij danst.
leeftijd: Zestien of zo.
letsel: Nog niks!
+afstand: Ik roep dat hij stil moet zitten.
waarmee: Op het perron.
= KM
- De trein blijft staan. Wij praten hem naar beneden.
^ Er was een vlam en een knal. Hij ligt nu op het dak. => TS2 HW AMB2 MMT
1 Hij kwam zelf naar beneden. Zijn moeder heeft het filmpje ook gezien.
2 Hij heeft zware brandwonden.
3 De stroom sprong over. Hij was op slag dood.

# kmkluisje kmreis 2 m59 kalm stil terrein=trein
@ bij de bagagekluizen
> Er komt een rare lucht uit kluisje 114 en er druipt iets uit.
? Vloeistof uit bagagekluis op het station
gebeurd!: Het is geel. Het maakt gaatjes in de vloer.
aantal!: Er stonden drie mensen bij. Eén heeft het aan zijn schoen.
klachten!: Zijn voet wordt warm.
gas!: Het prikt in je neus.
+afstand: We staan nu bij de fietsen.
waarmee: Bij de fietsenstalling.
= KM
- Wij zetten de hal af.
~ Graag de brandweer. => TS
^ Het kluisje ernaast begint te roken. => TS3 AMB2 PO3 prio1
1 Accuzuur van een elektrische step. De eigenaar heeft nu een dure vloer.
2 Het station was een middag dicht.
3 Twee mensen zijn blijvend blind aan één oog.

# kmsupporters kmreis 2 v48 bang feest uur=12-24 terrein=trein
@ op perron zeven
> Er stappen hier supporters uit de internationale trein en ze sluiten elkaar in!
? Twee groepen buitenlandse supporters op station
gebeurd!: Rood kwam van links en geel van rechts.
aantal!: Tweehonderd bij elkaar.
wapens!: Vlaggenstokken en riemen.
dader: Iedereen zingt en niemand luistert.
letsel: Nog niet.
+afstand: Ik heb de kiosk dichtgedaan.
waarmee: Achter het rolluik van de kiosk.
= KM
- Wij gaan ertussen staan.
^ Er vliegen stenen van het spoor over en weer. => PO3 ME AMB2 OVDP prio1
1 Rood ging links weg en geel rechts. De kiosk verkocht alles.
2 Negen mensen zijn aangehouden.
3 Een man is op het spoor geduwd en overleden.

# kmtassenman kmreis 2 v30 bang stil uur=20-6 terrein=trein
@ in de fietsenstalling
> Er volgt een man mij al sinds de vorige trein. Ik zit nu verstopt.
? Vrouw wordt gevolgd op het station
gebeurd!: Ik stapte over en hij ook. Ik wachtte en hij wachtte.
dader!: Hij loopt langs de rijen.
signalement!: Lang, met een legerjas.
wapens!: Hij heeft handschoenen aan. Het is niet koud.
+blijf: Niet ophangen, oké?
waarmee: Achter de bakfietsen.
= KM
- Wij komen van twee kanten.
^ Hij heeft haar gevonden en trekt haar mee. => PO3 HG AMB prio1
v 1 Man van 42, belaging op het station slecht=0
1 Hij had een foto van haar in zijn zak. Hij zit vast.
2 Ze is veilig, maar reist voorlopig niet alleen.
3 Hij is ontkomen. Zij ligt gewond in het ziekenhuis.

# kmkooldamp kmreis 1 m37 gehaast stil terrein=trein
@ op het rangeerterrein
> Er zijn mensen in een goederenwagon geklommen en ze reageren niet!
? Personen bewusteloos in goederenwagon
gebeurd!: Er zit graan in. Ze zijn erin gezakt.
aantal!: Twee hoofden zie ik.
aanspreekbaar!: Nee!
ademt!: Eén hoest!
+afstand: Ik ga er niet in, je zakt meteen weg.
waarmee: Op het trapje van de wagon.
= KM
- Wij gooien lijnen naar beneden.
~ Graag de brandweer en een ambulance. => TS AMB
^ Eén is helemaal onder het graan verdwenen. => TS3 HV AMB2 MMT
1 Allebei zijn ze eruit getrokken. Het kietelde, zeiden ze later.
2 Eén van hen heeft graan in zijn longen.
3 Voor één van hen duurde het te lang.

# kmtrouwstad kmpapier 3 v45 kalm stil uur=9-17
@ in het gemeentehuis
> Ik moet zo een bruidspaar trouwen, maar zij kennen elkaars naam niet.
? Vermoeden van schijnhuwelijk
gebeurd!: Hij noemde haar Linda. Ze heet Petra.
aantal!: Het bruidspaar en een man die alles regelt.
dader!: Die man heeft een envelop voor ze bij zich.
signalement: Een glimmend pak.
wapens: Nee.
waarmee: Achter de trouwzaal.
= KM
- Wij gaan op de achterste rij zitten.
^ De regelaar grijpt de papieren en duwt de ambtenaar van de trap. => PO3 AMB prio1
v 1 Man van 46, regelde schijnhuwelijken slecht=0
1 Er is die dag niet getrouwd. De taart is opgegeten door de balie.
2 De regelaar had al zeven paren getrouwd gekregen.
3 Hij is ontkomen en de ambtenaar brak haar heup.

# kmhotelkopie kmpapier 3 m32 kalm stil
@ in het hotel
> Er checkt hier een man in met een paspoort dat nog warm is van de printer.
? Hotelgast met vals paspoort
gebeurd!: De inkt gaf af op mijn vingers.
dader!: Hij is op kamer 208.
aantal!: Er is nog een man bij hem.
wapens: Niet gezien.
signalement: Een nette man met blauwe vingers.
waarmee: Bij de receptie.
= KM
- Wij gaan naar kamer 208.
^ Ze gooien de printer uit het raam en springen erachteraan. => PO3 AMB HG prio1
v 2 Man van 35, maakte valse paspoorten matig=1 slecht=0
1 In bad lagen honderd paspoorten te drogen.
2 Eén man is ontkomen. De ander is aangehouden.
3 Ze zijn ontkomen en de printer raakte een voorbijganger.

# kmuitzend kmpapier 3 v39 boos stil uur=7-18
@ in het uitzendbureau
> Vier mannen melden zich voor werk en ze heten alle vier Jan de Boer.
? Werkzoekenden met dezelfde identiteit
gebeurd!: Zelfde geboortedag ook. Ze zeiden dat het een vierling is.
aantal!: Vier.
dader!: Een vijfde man wacht buiten in een bus. Hij heeft hun echte papieren.
voertuig!: Een blauwe bus.
wapens: Nee.
waarmee: Achter mijn bureau.
= KM
- Wij praten binnen, en met de bus buiten.
^ De bus rijdt weg met een van de mannen aan de deur. => PO3 AMB prio1
v 1 Man van 49, buitte werknemers uit met valse papieren slecht=0
1 De mannen kregen hun echte namen terug, en hun loon.
2 De bus is leeg teruggevonden.
3 Hij is ontkomen en een van de mannen is overreden.

# kmrijles kmpapier 3 m58 boos verkeer uur=8-20
@ bij het examencentrum
> Er zit iemand examen te doen die ik vorige week ook al had. Met een andere naam.
? Iemand legt rijexamen af voor een ander
gebeurd!: Hij rijdt perfect. Dat is juist verdacht.
dader!: Hij staat nu te wachten op zijn uitslag.
signalement!: Hij heeft een plaksnor.
aantal: Alleen hij.
wapens: Nee.
waarmee: In mijn lesauto.
= KM
- Wij geven hem de uitslag.
^ Hij springt in de lesauto en rijdt weg. => PO3 HEP prio1
v 1 Man van 31, deed examens voor anderen slecht=0
1 Zesentwintig keer geslaagd. Nu één keer gezakt.
2 De lesauto is gevonden, keurig geparkeerd.
3 Hij is ontkomen, en zesentwintig mensen rijden rond zonder te kunnen rijden.

# kmdrukker kmpapier 2 v52 bang stil
> Mijn huurder heeft mijn schuur vol machines en er hangen paspoorten aan de waslijn.
? Drukkerij van valse papieren in schuur
gebeurd!: Ik wilde de grasmaaier pakken.
aantal!: Honderden. Ook bankpasjes.
dader!: Hij is nu binnen. Hij draait muziek.
voertuig!: Er staan twee auto's.
wapens!: Er lag een pistool op de lamineermachine.
+afstand: Ik zit weer in huis.
waarmee: In mijn keuken.
= KM
- Wij gaan aan twee kanten staan.
^ Hij steekt de schuur in brand om alles te vernietigen. => TS2 PO3 AMB AT prio1
v 2 Man van 38, runde een drukkerij voor valse papieren matig=1 slecht=0
1 De grasmaaier stond er ook nog.
2 De helft van de passen is verbrand.
3 Ze zijn ontkomen en de schuur is afgebrand.

# kmbankpas kmpapier 3 v33 kalm stil uur=9-17
@ in de bank
> Een klant wil een rekening openen met een identiteitskaart van iemand die dood is.
? Identiteitsfraude in bank
gebeurd!: Ik was op de begrafenis. Het is mijn oud-buurman.
dader!: Hij zit voor me en drinkt cappuccino.
aantal: Eén man.
signalement!: Veel jonger dan mijn buurman. En levend.
wapens: Niet gezien.
waarmee: Ik doe of ik de computer aan het herstarten ben.
= KM
- Wij schuiven aan bij de cappuccino.
^ Hij heeft een wapen en wil nu de kas. => PO3 AT AMB prio1
v 1 Man van 34, identiteitsfraude slecht=0
1 Hij las overlijdensberichten. Hij had er een heel plakboek van.
2 Er waren al vier rekeningen geopend.
3 Hij is ontkomen met de kas.

# kmstudent kmpapier 3 v41 kalm stil uur=8-18
@ op de universiteit
> Wij hebben een student met een diploma van een school die ik zelf heb opgericht. Hij zat er niet op.
? Vals diploma en vals visum
gebeurd!: Zijn visum hoort bij een ander nummer.
dader!: Hij zit op de gang.
aantal: Hij heeft een vriend bij zich.
wapens: Een rekenmachine.
signalement: Een blazer met een zelfgemaakt wapen erop.
waarmee: In mijn kantoor.
= KM
- Wij gaan met hem in gesprek.
^ Hij raakt in paniek en klimt uit het raam op de vierde. => TS HW AMB PO2 prio1
1 Hij had zesduizend euro betaald voor een nepdiploma. Hij doet nu aangifte.
2 De verkoper heeft zijn website al veranderd.
3 Hij is gevallen en zwaargewond.

# kmbouwpas kmpapier 2 m50 gehaast verkeer uur=6-18
@ op de bouwplaats
> Bij de controle hier rent de helft van mijn bouwvakkers weg!
? Bouwvakkers vluchten bij controle van papieren
gebeurd!: Er kwam iemand van de inspectie en toen was de steiger leeg.
aantal!: Twaalf weg, acht over.
vlucht!: Alle kanten op. Eén zit in de betonmolen.
dader: De man die ze leverde neemt niet op.
wapens: Nee.
letsel!: Eén is van de ladder gesprongen.
waarmee: Bij de keet.
= KM
- De betonmolen staat uit. Wij halen hem eruit.
~ Graag een ambulance. => AMB
^ Er zijn er twee op de giek van de kraan geklommen. => TS HW PO3 AMB2 prio1
1 De baas had hun paspoorten in zijn kluis. Die zijn nu terug.
2 Vier mannen zijn niet meer gevonden.
3 Eén man is van de kraan gevallen en overleden.

# kmtattoo kmpapier 3 v26 kalm straat uur=10-22
@ in de pasfotowinkel
> Een klant wil een pasfoto van zijn broer, maar dan met zijn eigen gezicht.
? Poging tot fraude met pasfoto
gebeurd!: Hij betaalde vooruit. Vijfhonderd euro voor vier fotootjes.
dader!: Hij wacht tot ze droog zijn.
signalement!: Een neptatoeage in zijn nek. Hij krult aan de rand.
wapens: Nee.
aantal: Hij alleen.
waarmee: In de winkel.
= KM
- De foto's zijn nog nat. Wij wachten even mee.
^ Zijn broer staat ook in de winkel en slaat de camera kapot. => PO3 AMB prio1
v 1 Man van 28, poging tot fraude met een paspoort slecht=0
1 De broers zitten in cellen naast elkaar. Je ziet het verschil niet.
2 Eén broer is weg. Wij weten niet welke.
3 Ze zijn allebei ontkomen en de fotografe heeft een gebroken neus.

# kmvisumwinkel kmpapier 3 m47 bang stil uur=9-21
@ in de belwinkel
> Ik heb hier betaald voor een verblijfsvergunning en nu ligt hij in mijn la en hij is nep.
? Oplichting met valse verblijfsvergunningen
gebeurd!: Vierduizend euro. Er staat een spelfout in Koninkrijk.
dader!: Hij zit achter in de winkel, met een nieuwe klant.
aantal!: Er wachten zes mensen.
signalement!: Een man met drie telefoons.
wapens!: Onder de toonbank ligt iets.
waarmee: Voor de winkel.
= KM
- Wij gaan in de rij staan.
^ De wachtende klanten horen het en vallen hem aan. => PO3 AMB2 prio1
v 1 Man van 44, verkocht valse vergunningen slecht=0
1 Het geld lag in een doos met opladers. Iedereen kreeg zijn deel terug.
2 Hij zit vast, maar het geld is al het land uit.
3 Hij is ontkomen door de achterdeur.

# kmzwemles kmpapier 2 v35 bang stil uur=9-18
@ bij de balie van de gemeente
> Deze man haalt een paspoort op voor een kind dat al een week vermist is.
? Man wil paspoort voor vermist kind
gebeurd!: De naam geeft een rode melding op mijn scherm.
dader!: Hij kijkt steeds op zijn horloge.
aantal!: Er zit een kind in zijn auto, denk ik.
voertuig!: Een groene auto voor de deur.
signalement: Een man van veertig met een pleister op zijn kin.
wapens: Niet gezien.
waarmee: Achter de balie.
= KM
- Eén van ons gaat naar de auto, de ander naar binnen.
^ Hij rent naar buiten en rijdt weg met het kind. => PO3 HEP HG prio1
v 1 Man van 40, ontvoering van een kind slecht=0
1 Het kind zat in de auto en is gezond.
2 Het duurde uren, maar het kind is terug.
3 Hij is ontkomen. Er loopt een Amber Alert.

# kmmatroos kmpapier 3 v60 verward stil uur=8-20
@ in het pension
> Mijn gast heeft elf paspoorten onder zijn matras. Ik wilde alleen het bed verschonen.
? Elf paspoorten gevonden in pension
gebeurd!: Allemaal dezelfde man, maar steeds een andere bril.
dader!: Hij zit te ontbijten. Hij is heel beleefd.
aantal: Alleen hij.
signalement!: Vandaag een ronde bril.
wapens!: Dat heb ik niet durven kijken.
waarmee: Boven, in kamer drie.
= KM
- Wij gaan bij hem aan tafel zitten.
^ Hij heeft een wapen onder zijn servet. => PO3 AT AMB prio1
v 1 Man van 55, gezocht in zes landen slecht=0
1 Hij werd in zes landen gezocht. Hij heeft netjes afgerekend.
2 Hij noemt geen van zijn elf namen.
3 Hij is ontkomen, met een nieuwe bril.

# kmkoerierpas kmpapier 2 m30 kalm verkeer uur=8-22
> Ik ben postbode en ik lever hier elke dag stapels enveloppen met paspoorten. Dat klopt toch niet?
? Veel identiteitsbewijzen bezorgd op één adres
gebeurd!: Eén scheurde open. Er zaten er zes in.
aantal!: Al weken, elke dag vijf enveloppen.
dader!: Er doet steeds een ander open.
voertuig!: Er staat altijd een zwart busje.
wapens: Niet gezien.
+afstand: Ik loop gewoon door met mijn ronde.
waarmee: Om de hoek, op mijn fiets.
= KM
- Wij bellen aan met een pakketje.
^ Er zitten mensen opgesloten in de kelder. => KM2 PO3 AMB2 HG prio1
v 2 Man van 45, handel in papieren en uitbuiting matig=1 slecht=0
1 Negen mensen kregen hun paspoort terug. De postbode kreeg een bos bloemen.
2 Eén verdachte is ontkomen met een tas vol paspoorten. De ander is aangehouden.
3 Ze zijn ontkomen en de kelder was leeg.

# kmlijkwagen kmpapier 2 v48 kalm verkeer uur=7-20
@ bij het uitvaartcentrum
> Er staat een lijkwagen met een kist, maar de papieren kloppen niet. En de kist beweegt.
? Lijkwagen met valse papieren
gebeurd!: Op het papier staat dat hij in 1892 is geboren.
dader!: De chauffeur huilt. Maar niet echt.
aantal!: Er zit iemand in die kist, en die leeft.
voertuig: Een grijze lijkwagen.
aanspreekbaar!: Er wordt geklopt.
waarmee: Naast de wagen, met kippenvel.
= KM
- Wij schroeven de kist open.
^ De man in de kist krijgt geen lucht meer. => AMB2 TS PO2 prio1
v 1 Man van 53, smokkelde een persoon met valse papieren slecht=0
1 De man stapte eruit en vroeg om een glas water.
2 De man ligt in het ziekenhuis. De chauffeur huilt nu wel echt.
3 De chauffeur is ontkomen en de papieren kloppen nu alsnog.

# kmgrenspaal kmgrens 3 m64 boos wind terrein=grens
@ bij de grenspaal
> Mijn buurman heeft de grenspaal verzet. Mijn schuur staat nu in het buitenland!
? Ruzie om een verplaatste grenspaal
gebeurd!: Twee meter. Hij deed het met zijn tractor.
dader!: Hij staat ernaast te zwaaien.
wapens!: Hij heeft een schop. Ik ook.
aantal: Wij tweeën. En de koeien.
rijbaan: De weg is vrij.
waarmee: In het buitenland, blijkbaar.
= KM
- Wij meten het na. Beide heren houden hun schop vast.
^ Ze slaan elkaar met de schop. => PO3 AMB prio1
1 De paal staat terug. De koeien hadden niets gemerkt.
2 De schuur is nu van niemand.
3 Eén van de buren ligt met een schedelbreuk in het ziekenhuis.

# kmsprinter kmsmokkel 2 v34 kalm straat uur=6-24 terrein=trein
@ op perron één
> Onze hond gaat bij elke coupé liggen, bij allemaal dezelfde blauwe koffers.
? Zelfde blauwe koffers verspreid door internationale trein
gebeurd!: Negen koffers in negen coupés. Niemand zegt dat ze van hem zijn.
aantal!: Negen.
dader!: Eén jongen loopt steeds op en neer om te kijken.
signalement!: Een sportpak en een blauwe koffer. Nummer tien dus.
wapens: Niet gezien.
waarmee: In het gangpad.
= KM
- Wij houden de deuren dicht en lopen naar de jongen toe.
^ Hij heeft iemand bij de keel om weg te komen. => PO3 HG AMB prio1
v 1 Man van 22, vervoerde drugs in de trein slecht=0
1 Tien koffers, tien kilo per stuk. De hond kreeg een balletje.
2 Hij noemt geen namen. De koffers waren al betaald.
3 Hij is ontkomen en een reizigster ligt in het ziekenhuis.

# kmgrensstation kmreis 1 m46 gehaast verkeer uur=6-24 terrein=trein
@ op het stationsplein
> De bus met reizigers voor de trein is door de ruit van de kiosk gereden!
? Touringcar in de kiosk bij het station
gebeurd!: Hij rolde gewoon door. Er zat niemand achter het stuur.
aantal!: Er zaten twintig mensen in de bus. In de kiosk stond er één.
bekneld!: Ze zit achter de toonbank vast.
aanspreekbaar!: Ja, ze roept.
letsel: Dat kan ik niet zien.
+rustig: Ik praat met haar door het luik.
waarmee: Bij het luik.
= KM
- Wij halen de reizigers uit de bus.
~ Graag de brandweer en een ambulance. => TS AMB
^ De bus verschuift en drukt de toonbank verder in. => HV TS2 AMB3 PO3
1 Ze had alleen een blauwe plek en heel veel verpletterde koeken.
2 Ze heeft drie gebroken ribben.
3 Ze zat te lang klem en overleefde het niet.

# kmspiegelpas kmpapier 3 v29 kalm stil uur=9-17
@ bij de notaris
> Deze meneer verkoopt een huis dat niet van hem is. Met een paspoort dat niet van hem is.
? Poging tot verkoop van huis met vals paspoort
gebeurd!: De echte eigenaar is mijn tandarts. Dit is niet mijn tandarts.
dader!: Hij wil snel tekenen.
aantal!: De koper zit er ook, met een koffer vol geld.
signalement!: Een snor en heel slechte tanden.
wapens: Niet gezien.
waarmee: Ik ben zogenaamd een pen aan het zoeken.
= KM
- Wij hebben een pen bij ons.
^ Hij grijpt de koffer en duwt de koper door de glazen deur. => PO3 AMB HG prio1
v 1 Man van 50, identiteitsfraude bij de verkoop van een huis slecht=0
1 Het huis is nog van de tandarts. Hij wil de verdachte best een keer nakijken.
2 De aanbetaling van vorige week is weg.
3 Hij is ontkomen met de koffer.
`);
