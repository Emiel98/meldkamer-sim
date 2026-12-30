/** Redding aan de kust en op open water. Voor de waterredding, zie `diensten.ts`. */
import { lees } from './lees';

export const KUSTREEKS = lees(`
# zeevlieger strandhulp 1 v32 bang wind uur=8-21 terrein=strand
@ bij de trap naar het water
> Mijn vriend is met zijn vlieger het water op gesleurd! Hij komt niet meer terug!
? Kitesurfer drijft af van de kant
gebeurd!: Een windvlaag. De lijn brak en nu drijft hij weg van de kant.
aantal: Alleen hij.
veilig: Ik sta op de kant.
afstand!: Zeker driehonderd meter.
+afstand: Nee, ik ga er niet in. Ik blijf naar hem wijzen.
signalement: Een zwart pak, en de vlieger is geel.
waarmee: Bij de trap, ik zwaai met mijn jas.
= RD
- Wij zien hem. Hij hangt aan zijn plank.
~ Hij is op de kant, maar hij rilt en praat warrig. Graag een ambulance. => AMB
^ Hij laat de plank los en gaat kopje-onder. => RD2
< Hij zwaait niet meer. Ik zie alleen nog die vlieger!
* Onderkoeld en uitgeput/HART/SEH/2/300-600
1 Hij stond na een warme douche alweer over een nieuwe vlieger te praten.
2 Hij bleef een nacht in het ziekenhuis.
3 Hij is overleden.

# zeezandbank strandhulp 2 m45 kalm water uur=9-20 terrein=strand
@ bij de parkeerplaats
> Wij staan met vier man op een droge plaat, en die plaat wordt kleiner.
? Vier mensen op zandbank, water komt op
gebeurd!: Wij gingen een stukje lopen. Nu is er overal water omheen.
aantal!: Vier. Twee volwassenen en twee kinderen.
afstand!: Tweehonderd meter, schat ik.
+afstand: Oké. Wij blijven hier staan en nemen de kinderen op de arm.
veilig: Het komt nu tot onze enkels.
leeftijd: De kinderen zijn zeven en negen.
waarmee: Mijn zoon zwaait met een rode handdoek.
= RD
- Wij halen ze op in twee keer. De kinderen gaan eerst.
1 De kinderen mochten met de zwaailamp mee terug.
2 Een van de vaders gleed uit en brak zijn pols.
3 Een kind raakte van de kant en is overleden.

# zeeauto strandhulp 3 m28 verward water terrein=strand
@ aan de waterlijn
> Mijn auto zit vast in het zand. En het water komt eraan.
? Auto vast aan de waterlijn
gebeurd!: Ik wilde een foto maken met de zon erachter. Dat is wel gelukt.
voertuig: Een witte Mini. Van mijn moeder.
aantal: Alleen ik, en ik ben eruit.
veilig!: Ja, ik sta ernaast. Mijn sokken zijn nat.
+afstand: Goed, dan ga ik verder op de kant staan.
gas: Ik ruik niets geks.
waarmee: Je ziet hem vanzelf. Er staat verder geen auto.
= RD
- Wij leggen er een lijn aan en trekken hem los.
1 De auto is droog. Hoe je dit aan een moeder vertelt, moet hij zelf weten.
2 De auto startte niet meer.
3 De auto is weg. De benzine moest van de kant worden geschept.

# zeekind strandhulp 1 v37 paniek feest uur=9-20 maand=5-9 terrein=strand
@ bij de ijskraam
> Mijn dochter is weg! Ze was aan het graven en nu is ze weg!
? Kind van zes kwijt bij het water
gebeurd!: Ik betaalde het ijs, en toen lag alleen haar schep er nog.
leeftijd!: Zes jaar.
signalement!: Een blauw badpak met een haai erop. Haar haar zit in een vlecht.
buiten: Haar vader loopt langs het water.
aantal: Alleen zij.
+afstand: Ja. Ik blijf bij haar schep staan, voor als ze terugkomt.
waarmee: Bij de ijskraam, naast een gestreept scherm.
= RD
- Wij rijden langs de waterlijn en kijken in het water.
~ Wij kunnen niet overal tegelijk zoeken. Graag politie erbij. => PO
1 Zij stond bij een ander gezin aan een grotere kuil te graven.
2 Zij was twee kilometer verderop en had blaren op haar voeten.
3 Zij lag in het water en is overleden.

# zeezwemmer strandhulp 1 m51 gehaast water uur=9-21 maand=5-9 terrein=strand
@ bij de reddingspaal
> Er liggen drie mensen in het water en ze komen niet dichterbij, hoe hard ze ook zwemmen!
? Drie zwemmers in sterke stroming
gebeurd!: Er ging er één te ver. De andere twee wilden helpen.
aantal!: Drie. Er was er net nog een vierde, die staat hier nu te hijgen.
afstand: Honderd meter, en het wordt meer.
+afstand: Oké, ik roep dat ze zich laten drijven en opzij zwemmen.
buiten: Een hele rij mensen staat te kijken.
leeftijd: Twintigers, denk ik.
waarmee: Bij de rode paal met de boei. De boei is al weg.
= RD
- Twee hebben we. De derde hangt aan de boei.
~ Een van de drie is op de kant bijgekomen. Graag een ambulance. => AMB
^ De derde is de boei kwijt en onder water verdwenen. => RD2
< Ik zie er nog maar twee! Er waren er drie!
* Bijna verdronken/HART/IC/1/400-800
1 Alle drie op het droge. De vierde houdt nu les over stroming.
2 Een van de drie ligt nog in het ziekenhuis.
3 Een van de drie is overleden.

# zeemotor opwater 3 m55 kalm wind terrein=zee
> Mijn motor doet het niet meer en ik drijf. Heel rustig, hoor.
? Motorboot zonder motor, drijft af
gebeurd!: Er kwam eerst rook uit, en toen niets meer. Ook geen rook.
aantal!: Mijn vrouw en ik. En de hond.
veilig: Het anker houdt niet goed.
+afstand: Zwemvesten aan. Ja, de hond heeft er ook een.
voertuig: Een witte motorboot van negen meter. Hij heet Geduld.
vuur: Nee, geen vuur.
waarmee: Ik zie de kant nog. Er ligt een oranje kussen op het dak.
= ZE
- Wij hebben een sleeplijn vast. Wij gaan naar de haven.
1 De Geduld ligt weer in de haven.
2 De boot raakte een paal en lekt.
3 De boot is op de stenen gelopen en gezonken.

# zeelek opwater 1 v44 bang water terrein=zee
> Er staat water in de kajuit en de pomp kan het niet aan!
? Zeilboot maakt water
gebeurd!: Wij raakten iets hards. Nu komt het langs de vloer omhoog.
aantal!: Vijf. Wij zijn met vijf.
veilig!: Het staat tot mijn schenen.
+afstand: Ja, vesten aan en allemaal boven op het dek.
voertuig: Een zeilboot met een blauwe romp.
leeftijd: Allemaal volwassen. Al gedraagt mijn zwager zich niet zo.
waarmee: Wij hebben een rode fakkel klaarliggen.
= ZE
- Wij liggen ernaast en pompen mee.
^ De boot helt over en gaat onder. Iedereen ligt in het water. => ZE2
< Wij gaan om! Wij liggen er allemaal in!
1 De boot haalde de haven met drie pompen aan.
2 De boot is weg, maar iedereen is aan de kant.
3 Niet iedereen kon worden gered. Twee mensen zijn verdronken.

# zeemob opwater 1 m39 paniek wind terrein=zee
> Hij is overboord! Mijn broer ligt in het water en ik zie hem niet meer!
? Man overboord, uit het zicht
gebeurd!: Hij stond voorop en we klapten op een golf.
aantal!: Hij alleen. Ik ben nog aan boord.
signalement!: Een rood zwemvest. Dat heb ik hem gelukkig aangepraat.
veilig: Ik weet niet goed hoe je dit ding vaart.
+afstand: Oké. Gas eraf, en ik blijf wijzen naar waar ik hem het laatst zag.
leeftijd: Tweeënveertig.
waarmee: Een open boot, grijs met een geel dak.
= ZE
- Wij zoeken met de stroom mee.
^ Hij is er nog niet, en het water is koud. => ZE2 na60
< Het duurt zo lang. Zien jullie hem al?
1 Hij dreef achthonderd meter verderop en zong om warm te blijven.
2 Hij was zwaar onderkoeld en ligt in het ziekenhuis.
3 Hij is niet op tijd gevonden en is overleden.

# zeebrand opwater 1 v29 paniek vuur terrein=zee
> Er is brand in de motor! Wij kunnen nergens heen, er is overal water!
? Brand aan boord van motorjacht
gebeurd!: Een knal, en toen vlammen uit het luik.
aantal!: Zes. Er zijn twee kinderen bij.
vuur!: Achter, bij de motor. De blusser is leeg.
+afstand: Iedereen staat voorop, met een vest aan.
veilig: Nog wel. De rook gaat de andere kant op.
voertuig: Een motorjacht van twaalf meter.
waarmee: De rook zie je van ver.
= ZE
- Wij halen eerst de mensen eraf. Dan pas het vuur.
^ Het vuur staat bij de tank. Er zijn mensen overboord gesprongen. => ZE2
< Ze springen! Ze springen eraf!
1 Alle zes staan op de kant, in dekens. Het jacht ligt nog half boven water.
2 Twee mensen hebben brandwonden.
3 Een man heeft het niet overleefd.
`);
