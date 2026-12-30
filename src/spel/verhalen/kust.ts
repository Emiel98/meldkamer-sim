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

# zeeplank strandhulp 2 v29 bang wind uur=9-20 maand=4-10 terrein=strand
@ bij het blauwe strandhuisje
> Mijn zus staat op zo'n plank en ze wordt steeds kleiner!
? Vrouw op supplank drijft af
gebeurd!: De wind komt van het land. Ze peddelt, maar het helpt niet.
aantal: Alleen zij.
afstand!: Vierhonderd meter, en het wordt meer.
signalement: Een geel badpak. De plank is roze.
veilig: Ik sta op het strand.
+afstand: Nee, ik pak niet ook een plank.
waarmee: Ik zwaai met een handdoek.
= RD
- Ze is moe, maar ze zit nog op de plank.
~ Ze is op de kant, maar ze is erg koud. => AMB
^ Ze is van de plank gewaaid. => RD2
< Ik zie die plank nog. Mijn zus zie ik niet meer!
* Uitgeput en koud/HART/SEH/3/25-35
1 Ze is op de kant. De plank ligt inmiddels in Engeland.
2 Ze lag twee dagen in het ziekenhuis.
3 Ze is verdronken.

# zeewalvis strandhulp 3 v53 verward water uur=7-21 terrein=strand
@ voorbij het laatste strandhuisje
> Er ligt een dolfijn op het strand en hij ademt nog.
? Dier aangespoeld, leeft nog
gebeurd!: Hij lag er al toen ik de hond uitliet.
aantal: Er staan wel dertig mensen omheen.
signalement: Grijs, anderhalve meter. Hij kijkt mij aan.
veilig!: Iemand wil hem terugduwen.
+afstand: Ik houd iedereen op afstand en de hond aan de lijn.
waarmee: Bij die kring mensen.
x dier
= RD
- Het is een bruinvis. Wij houden hem nat tot de dierenarts er is.
1 Na een maand in de opvang zwom hij weg.
2 De bruinvis haalde het niet.
3 Een man liep met de bruinvis de zee in en is verdronken.

# zeekuil strandhulp 1 m35 paniek feest uur=10-20 maand=5-9 terrein=strand
@ bij het volleybalnet
> Er zit een kind onder het zand! De kuil is ingestort!
? Kind bedolven in kuil op strand
gebeurd!: Ze groeven een tunnel. Ineens was hij dicht.
aantal!: Eén jongen. Zijn broer staat ernaast.
leeftijd!: Negen.
veilig!: Wij graven met onze handen.
+afstand: Oké, niemand meer op de rand. Alleen wij tweeën graven.
waarmee: Iedereen gilt hier.
= RD
- Wij hebben zijn gezicht vrij. Hij ademt.
~ Hij ademt, maar hij is erg suf. => AMB
^ Het zand schuift opnieuw. Wij krijgen hem er niet uit. => TS HV
< Het zakt weer in! Wij zijn hem kwijt!
* Bedolven, zuurstoftekort/HART/IC/1/9-9
1 Hij zat een uur later aan een ijsje. Kuilen graaft hij nooit meer.
2 Hij lag een week in het ziekenhuis.
3 De jongen is overleden.

# zeekwal strandhulp 3 v24 kalm feest uur=10-20 maand=6-9 terrein=strand
@ bij de strandtent
> Mijn vriend is geprikt door iets in het zand. Zijn voet is twee keer zo groot.
? Man gestoken door vis
gebeurd!: Hij liep in het ondiepe en ging gillen. Hoog ook.
aantal: Alleen hij.
leeftijd: Vijfentwintig.
veilig: Ja, hij ligt op een bedje.
signalement: Hij heeft een voet in een emmer.
waarmee: Bij de emmer.
= RD
- Een pieterman. Heet water helpt daar het best tegen.
~ Hij krijgt het benauwd. Graag een ambulance. => AMB
* Allergische reactie/HART/SEH/2/25-25
1 Na een half uur heet water liep hij weer. Op slippers.
2 Hij moest een nacht blijven.
3 De hulp kwam te laat voor de allergische reactie.

# zeemist strandhulp 2 m52 bang stil terrein=strand
@ bij de strandopgang
> Het is dichte mist en mijn vrouw is nog op de plaat. Ik hoor haar wel roepen.
? Vrouw verdwaald in de mist op zandplaat
gebeurd!: Wij zochten schelpen. Ik liep vooruit, en toen was ze weg.
aantal: Alleen zij.
afstand!: Ver. Haar stem komt van links. Of van rechts.
signalement: Een rode regenjas.
veilig!: Ik wil haar tegemoet lopen.
+afstand: Goed, ik blijf staan en roep elke minuut.
waarmee: Ik doe de lichten van de auto aan.
= RD
- Wij zoeken met kompas en een hoorn. Ze moet blijven staan.
^ Het water komt op en ze antwoordt niet meer. => RD2
< Ik hoor haar niet meer. Al vijf minuten niet!
1 Ze is terug, met een emmer vol schelpen.
2 Ze was onderkoeld en bleef twee nachten in het ziekenhuis.
3 Ze is de volgende ochtend overleden gevonden.

# zeepaard strandhulp 2 v19 paniek water uur=7-21 terrein=strand
@ bij de paardenopgang
> Mijn paard zit tot zijn buik in het drijfzand!
? Paard vast in slikzand
gebeurd!: Het zag eruit als gewoon zand. Hij zakte er zo in.
aantal: Alleen hij. Ik ben eraf gegleden.
signalement: Een bruin paard, hij heet Storm.
veilig!: Ik sta ernaast en houd zijn hoofd vast.
+afstand: Ik ga op het harde stuk staan. Hij hinnikt naar mij.
waarmee: Bij de waterlijn, voorbij de palen.
= RD
- Wij spuiten water langs zijn benen. Zo komt het zand los.
~ Hij is te zwaar voor ons. Er is een kraan nodig. => HV
1 Storm staat op stal, met een deken en twee wortels.
2 Het paard moest dagen bijkomen in een kliniek.
3 Een golf nam het paard mee, en bijna ook de ruiter.

# zeebal strandhulp 1 m27 gehaast wind uur=10-20 maand=5-9 terrein=strand
@ bij paal twaalf
> Twee kinderen op een opblaaskrokodil, die gaan zo de zee op!
? Kinderen drijven af op luchtbed
gebeurd!: Er kwam wind onder. Hij gaat als een speer.
aantal!: Twee. Een jongen en een meisje.
leeftijd!: Een jaar of tien.
afstand!: Tweehonderd meter. Nee, meer.
veilig!: Er zwemt een man achteraan. Die haalt het nooit.
+afstand: Ik fluit hem terug. Hij draait om.
waarmee: Een groene krokodil. Je ziet hem goed.
= RD
- Wij varen eropaf. Ze zitten er allebei nog op.
^ De krokodil loopt leeg. => RD2
< Hij wordt plat! Ze hangen er nu aan!
1 De kinderen zijn op de kant. De krokodil krijgt een zeemansgraf.
2 De jongen kreeg zeewater in zijn longen.
3 Een van de kinderen is verdronken.

# zeefuik strandhulp 1 v48 bang water uur=8-20 terrein=strand
@ bij de lange pier
> Mijn man ligt in het water bij de pier! Hij was aan het vissen!
? Visser van pier gevallen
gebeurd!: Een golf sloeg over de stenen. Zijn stoel ligt er ook in.
aantal: Alleen hij.
leeftijd: Negenenvijftig.
afstand!: Vlak bij de stenen. De golven slaan hem ertegenaan.
veilig!: Ik kan er net niet bij.
+afstand: Ik ga een stuk naar achteren. Ik gooi hem de koelbox toe.
waarmee: Aan het eind van de pier.
= RD
- Hij houdt de koelbox vast. Wij komen er van de zeekant bij.
~ Hij heeft pijn in zijn been en is door en door koud. => AMB
^ Hij is tussen de stenen geslagen en beweegt niet meer. => RD2
< Hij heeft de koelbox losgelaten!
* Botbreuken en onderkoeld/TRAUMA/SEH/1/59-59
1 Hij heeft een gebroken pols en geen vis.
2 Hij moet lang revalideren.
3 Hij is overleden.

# zeeparachute strandhulp 2 m41 verward wind uur=10-19 terrein=strand
@ bij de duinovergang
> Er kwam iemand aan een parachute naar beneden. In zee.
? Parachutist in zee geland
gebeurd!: Er was een vliegtuigje. Vier landden er op het strand. Eén niet.
aantal: Eén. De andere vier staan te wijzen.
afstand!: Honderdvijftig meter.
signalement: Een blauwe parachute. Die ligt nu op het water.
veilig: Wij staan allemaal op de kant.
waarmee: Bij die mensen in overall.
= RD
- Hij zit verward in zijn lijnen. Wij snijden hem los.
~ Hij is los, maar hij heeft veel water binnengekregen. => AMB
^ De parachute trekt hem mee onder water. => RD2
< Hij gaat onder! Dat doek trekt hem mee!
* Bijna verdronken/HART/SEH/1/30-45
1 Hij kreeg een droge overall en veel commentaar van de anderen.
2 Hij had water in zijn longen.
3 Hij is verdronken in zijn lijnen.

# zeeanker opwater 3 v34 kalm water terrein=zee
> Ons anker zit vast en wij krijgen het niet los. Wij willen graag naar huis.
? Zeilboot zit vast aan anker
gebeurd!: Er zit iets aan. Mijn broer zegt een kabel. Mijn broer zegt zoveel.
voertuig!: Een zeilboot van negen meter, de Tweeling.
aantal: Wij zijn met drie.
veilig!: Ja, het is rustig water.
waarmee: Wij hebben de zeilen omlaag.
= ZE
- Er zit een oude ketting aan. Wij maken hun anker los.
1 Het was geen kabel. Dat hoorde haar broer nog de hele terugweg.
2 Ze lagen de nacht in de golven en zijn doodziek.
3 De boot trok zich lek en een van hen is overleden.

# zeeblinde opwater 2 m68 verward stil terrein=zee
> Mijn motor loopt, maar ik zie door de mist niets meer. Ik hoor wel een grote toeter.
? Motorboot in mist, bij vaargeul
gebeurd!: Mijn kaart staat op de telefoon. Die is bijna leeg.
voertuig!: Een wit motorbootje, de Rust.
aantal: Alleen ik en de hond.
veilig!: Die toeter komt dichterbij.
+afstand: Ik vaar langzaam de andere kant op.
waarmee: Ik luid mijn bel.
= ZE
- Wij hebben hem op de radar. Er komt een vrachtschip aan.
^ Hij wordt geraakt door de golf van het schip en slaat om. => ZE2
< Er komt een muur uit de mist! Een hele muur!
1 Hij voer achter ons aan naar de haven. De hond stond voorop.
2 De boot is gezonken, de man en de hond zijn gered.
3 Hij is overvaren en overleden.

# zeezware opwater 1 v45 bang wind terrein=zee
> Mijn man heeft de giek tegen zijn hoofd gekregen! Er is zoveel bloed!
? Man gewond op zeilboot
gebeurd!: De wind draaide en dat ding zwaaide om.
aantal: Mijn man. Ik ben de enige andere.
leeftijd: Achtenveertig.
voertuig!: Een blauwe zeilboot, de Morgenster.
veilig!: Ik kan niet zeilen! Hij doet dat altijd!
+afstand: Ik laat de zeilen los en druk een doek op zijn hoofd.
waarmee: Ik heb een vuurpijl. Mag die?
= ZE
- Hij is bij kennis. Wij nemen hem over en varen naar de haven.
^ Hij zakt weg en wordt niet meer wakker. => ZE2
< Hij zegt niets meer! Hij zegt niets meer!
1 Hij herstelt. Zij heeft zich opgegeven voor zeilles.
2 Hij is maanden thuis met hoofdpijn.
3 Hij is overleden.

# zeevracht opwater 1 m47 gehaast wind terrein=zee
> Wij maken water in het ruim. Een pomp doet het, de andere niet.
? Vrachtschip maakt water
gebeurd!: Een luik sloeg open in de golven.
voertuig!: Een kustvaarder van tachtig meter, de Geertruida.
aantal!: Zes man.
veilig!: Nu nog wel. Hij hangt al een beetje scheef.
+afstand: Iedereen in zwemvest aan dek. Begrepen.
gas: Nee, wij hebben graan.
waarmee: Alle dekverlichting is aan.
= ZE
- Wij zetten een extra pomp aan boord.
^ De lading schuift. De bemanning gaat van boord. => ZE2
< Het graan schuift! Wij gaan eraf!
1 Het luik is dicht en het schip haalde de haven. Het graan is nu pap.
2 Het schip is gezonken, iedereen is gered.
3 Twee man zijn verdronken.

# zeekajak opwater 1 v30 bang wind uur=8-20 terrein=zee
> Wij zijn met acht kajaks weggegaan en ik tel er maar zes!
? Twee kajakkers vermist op open water
gebeurd!: Er kwam een bui over. Daarna waren ze weg.
aantal!: Twee. Een man en een vrouw.
signalement!: Een oranje en een gele kajak.
veilig!: Wij liggen tegen elkaar aan.
+afstand: Wij blijven bij elkaar en gaan niet zoeken.
leeftijd: Dertig en tweeëndertig.
waarmee: Wij hebben een vlaggetje omhoog.
= ZE
- De zes liggen bij ons langszij. Wij zoeken met de wind mee.
^ Wij hebben een lege kajak gevonden. => ZE2
< Ik zie iets geels drijven. Er zit niemand in!
1 Ze lagen samen achter een boei te wachten. Ze zijn nu een stel.
2 Een van de twee was zwaar onderkoeld.
3 Een van de twee is niet meer gevonden.

# zeenet opwater 2 m37 boos water uur=3-20 terrein=zee
> Mijn net zit in mijn schroef. Ik kan geen kant op en er staat een beste stroom.
? Viskotter stuurloos door net in schroef
gebeurd!: Ik voer achteruit. Zeg maar niks.
voertuig!: Een kotter, de Volharding.
aantal: Drie man.
afstand: Een halve mijl van de zandbank.
veilig!: Nog wel, maar wij drijven naar die bank.
waarmee: Zoek de meeuwen maar.
= ZE
- Wij hebben een sleeplijn vast en trekken hem van de bank weg.
^ De lijn breekt en de kotter loopt op de bank. => ZE2
< Wij raken de bodem! Ik hoor hem kraken!
1 De kotter ligt in de haven. Niemand begint over dat achteruit varen.
2 De kotter moet maanden op de werf.
3 De kotter brak in tweeën. Een visser is verdronken.

# zeemeter opwater 2 v28 gehaast wind terrein=zee
> Er staat een monteur in een windmolen op zee en hij kan er niet meer af!
? Gewonde monteur op windmolen
gebeurd!: Hij viel van een ladder. Zijn been staat raar.
aantal: Hij, en zijn collega is bij hem.
leeftijd: Eenendertig.
veilig!: Ze staan op het onderste bordes. De golven worden hoger.
waarmee: Molen nummer veertien.
= ZE
- Wij krijgen hem met de brancard aan boord. Het schommelt flink.
^ Een golf slaat over het bordes. De collega ligt in het water. => ZE2
< Er sloeg er net een overheen! Ik zie zijn collega niet meer!
1 Hij is aan land. De molen draait alweer, hij voorlopig niet.
2 Zijn been is twee keer geopereerd.
3 Hij viel bij het overstappen in zee en is overleden.
`);
