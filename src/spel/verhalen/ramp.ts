/** Klein begonnen, groot geworden: hier vraagt een eenheid zelf om een NL-Alert of GRIP als het erger wordt, zie `sim/breed.ts`. */
import { lees } from './lees';

export const RAMPREEKS = lees(`
# ramptank zwaarberg 1 m48 gehaast verkeer terrein=snelweg
> Er ligt een tankwagen op zijn kant! De chauffeur staat ernaast, maar ik zou hier niet blijven staan.
? Tankwagen met lpg gekanteld
gebeurd!: Hij moest uitwijken en ging om. Heel langzaam, het leek wel een film.
rijbaan!: Hij ligt over alle rijstroken. Er kan niemand langs.
paal!: Vierenveertig komma zes, rechts.
voertuig: Een witte tankwagen. Er staat een oranje bord op met cijfers.
gas!: Ik ruik nu nog niets. Er zit lpg in, zegt de chauffeur.
aantal: De chauffeur heeft een schram. Meer niet.
veilig!: Ik sta er vijftig meter vandaan.
+afstand: Goed, ik neem iedereen mee naar achteren. Motoren uit.
waarmee: Achter de file, bij een rode vrachtwagen.
= RW ZB VK
- De tank is nog heel. Wij zetten beide kanten van de weg dicht.
^ Er sist gas uit een klep. Niemand kan er nog bij. => TS2 OVD VK2 grip1
< Hij sist! Er komt een witte wolk onder vandaan!
^ De wolk drijft naar de huizen naast de snelweg. => TS3 AMB2 VK3 grip3 alert:weg
1 De brandweer hield de tank koel tot hij leeg was. Iedereen sliep weer thuis.
2 De snelweg was een dag dicht en driehonderd mensen sliepen in een sporthal.
3 De wolk vatte vlam. Er zijn doden gevallen.

# rampmist berging 1 v33 bang verkeer terrein=snelweg weer=mist
> Ik sta stil in de mist en ik hoor achter mij de ene klap na de andere!
? Auto met schade in dichte mist
gebeurd!: Ik raakte de auto voor mij. Niet hard. Maar ze zien ons niet staan!
rijbaan!: Ik sta op de linkerrijstrook. Meer zie ik niet.
paal!: Ik kan het bordje niet lezen. Ik ben net langs afrit zeven.
voertuig: Een blauwe Kia. De voorkant is kapot.
aantal!: Ik heb niets. Van de anderen weet ik het niet.
veilig!: Ik zit nog in de auto.
+afstand: Ik klim over de vangrail en ga de berm in.
waarmee: Links in de berm, ik houd mijn telefoon omhoog.
= RW BG
- Wij zien twee auto's. Verderop horen wij toeteren, maar het zicht is twintig meter.
^ Het zijn er veel meer. Wij tellen zeker vijftien auto's. => VK2 AMB2 TS grip1
< Er kwam er net weer een bij! Er roept iemand om hulp!
^ Er zitten mensen klem en er brandt een bestelbus. => AMB3 TS2 HV grip2
1 Iedereen kwam eruit. Eenendertig auto's gingen op een berger naar huis.
2 Acht mensen liggen in het ziekenhuis.
3 Twee mensen zijn overleden in hun auto.

# rampviaduct zwaarberg 1 v41 paniek verkeer uur=5-23 terrein=snelweg
> Er is een vrachtwagen met zijn laadbak omhoog onder het viaduct gereden! Er vallen brokken uit!
? Vrachtwagen vast onder viaduct
gebeurd!: Zijn bak stond nog omhoog! Hij merkte het pas toen het te laat was!
rijbaan!: Hij staat dwars onder het viaduct! Boven rijden ze gewoon door!
paal!: Negentien komma een!
voertuig: Een gele kiepwagen met zand!
aantal: De chauffeur zit te trillen, maar hij loopt!
veilig!: Ik ben gestopt voor het viaduct!
+afstand: Oké, ik ga niet kijken! Ik loop terug!
waarmee: Op de vluchtstrook, met een geel hesje aan!
= RW ZB VK
- Er zit een scheur in het viaduct. Wij laten er niemand meer onderdoor.
^ De scheur wordt langer. Ook de weg erboven moet dicht. => RW2 VK3 grip1
< Er viel weer een stuk naar beneden! Zo groot als een koelkast!
^ Een deel van het viaduct zakt. Er ligt een auto onder. => TS2 HV AMB2 OVD grip2
1 De auto was leeg. Er staan nu stempels onder het viaduct.
2 De bestuurder van de auto brak zijn been.
3 Het viaduct kwam naar beneden met drie auto's erop.

# rampaccu zwaarberg 1 m39 kalm verkeer terrein=snelweg
> U spreekt met de chauffeur. Ik vervoer twaalf ton accu's en er komt rook uit de trailer.
? Rook uit trailer met accu's
gebeurd!: Ik kreeg een piepje. Ik dacht aan een lampje, maar het is de lading.
rijbaan!: Ik sta op de vluchtstrook. De rook waait over de weg.
paal!: Zevenentachtig komma drie, links.
voertuig: Een zwarte trekker met een grijze trailer.
rook!: Wit, en het prikt in mijn keel.
aantal: Alleen ik.
veilig!: Ik heb de trekker losgekoppeld en ben weggereden.
+afstand: Ja, ik blijf uit de wind staan.
waarmee: Bij de trekker, honderd meter verderop.
= RW ZB VK
- De weg is dicht. De trailer wordt aan een kant erg heet.
^ De accu's branden. Dit gaat niet uit met water alleen. => TS2 OVD VK2 grip1
< Nu staat hij echt in brand. De deuren zijn eraf geblazen.
^ De rook is giftig en trekt over een woonwijk. => TS3 AMB VK3 grip2 alert:rook
1 De trailer ging in een bak met water. Hij staat daar nog steeds.
2 Twintig mensen hadden last van hun keel.
3 Een automobilist reed de rook in en is overleden.

# rampwater berging 2 v52 verward water terrein=snelweg weer=regen
> De weg gaat hier naar beneden, onder het kanaal door. En hij loopt vol.
? Auto's vast in ondergelopen tunnelbak
gebeurd!: Eerst was het een plas. Nu staat het bij de auto voor mij tot aan de deur.
rijbaan!: Alle twee de rijstroken staan blank.
paal!: Drieendertig komma vijf staat er.
voertuig: Ik zie vier auto's in het water.
aantal!: Volgens mij is iedereen eruit. Ze staan op het dak.
veilig!: Ik ben achteruit gereden, tegen het verkeer in. Sorry.
+afstand: Nee, ik ga er niet meer in.
waarmee: Bovenaan, bij de vangrail.
= RW BG
- De pompen doen het niet. Het water stijgt snel.
^ Er zitten nog mensen in de auto's. Zij krijgen de deur niet open. => TS2 WO AMB VK2 prio1 grip1
< Er zit iemand vast! Het water komt al bij zijn raam!
^ De wand langs het kanaal lekt. Alles loopt vol. => TS3 VK3 OVD grip2 alert:water
1 Iedereen is met een bootje van zijn dak gehaald. De pompen doen het weer.
2 Twee mensen waren erg onderkoeld.
3 De wand brak. Een vrouw kwam niet meer uit haar auto.

# rampsneeuw berging 2 m57 boos verkeer uur=5-23 terrein=snelweg weer=glad
> Er staat een vrachtwagen dwars en nu staan wij allemaal vast. Al drie uur!
? Vrachtwagen dwars, file staat vast in kou
gebeurd!: Hij gleed weg op de helling. En toen gleed de volgende ook.
rijbaan!: Alles dicht. Er kan geen strooiwagen meer langs.
paal!: Zestig komma nul. Dat bordje ken ik nu uit mijn hoofd.
voertuig: Een groene vrachtwagen met bloembollen.
aantal!: Niemand gewond. Maar het is ijskoud en mijn tank is bijna leeg.
veilig!: Ik zit in mijn auto met een deken om.
+afstand: Goed, ik blijf binnen zitten.
waarmee: In een witte Skoda, vijf auto's erachter.
= RW BG
- Er staan honderden auto's vast. Wij trekken eerst de groene vrachtwagen recht.
^ Mensen raken onderkoeld. Er is ook een baby bij. => AMB2 VK3 RW2 prio1 grip1
< Hiernaast zit een mevrouw die niet meer reageert!
^ De file staat er vannacht nog. Er moeten dekens, eten en bussen komen. => TS2 AMB3 grip3 alert:binnen
1 Iedereen kreeg soep. De bloembollen bleven goed.
2 Veertien mensen gingen met onderkoeling naar het ziekenhuis.
3 Een oudere man is in zijn auto overleden.

# rampboot strandhulp 1 v36 bang water uur=9-20 maand=4-10 terrein=strand
@ bij de strandopgang
> Er zit een boot met dagjesmensen vast op de zandbank. Hij hangt helemaal scheef.
? Rondvaartboot vast op zandbank
gebeurd!: Hij voer te dicht langs de kant. Mijn kinderen zitten erop!
aantal!: Er passen wel zestig mensen op.
afstand!: Vierhonderd meter, denk ik.
+afstand: Ik blijf op de kant. Ik zwaai naar ze.
veilig: Ja, ik sta droog.
signalement: Een witte boot met een blauwe streep.
waarmee: Bij de vlag, met een gele jas.
= RD
- Wij zijn aan boord. Iedereen krijgt een zwemvest.
^ Hij maakt water. Iedereen moet van boord. => RD2 PO2 AMB2 grip1
< Er springen mensen in het water!
^ Hij kantelt. Er liggen tientallen mensen in zee. => RD3 AMB3 TS PO2 grip2
1 Alle zestig zijn aan land. De kapitein ging als laatste.
2 Negen mensen waren onderkoeld.
3 Vier mensen zijn verdronken.

# rampvaten strandhulp 2 m44 kalm wind uur=7-21 terrein=strand
@ bij de reddingspaal
> Er zijn blauwe vaten aangespoeld. Bij eentje loopt er iets uit.
? Vaten met onbekende stof aangespoeld
gebeurd!: Ze lagen er vanmorgen opeens. Ik loop hier elke dag met de hond.
aantal!: Ik tel er zes. De hond heeft aan een ervan geroken.
signalement: Blauw, met een doodshoofd erop.
veilig!: Ik sta er twintig meter vandaan. De hond ook.
+afstand: Goed, wij gaan verder weg. Tegen de wind in.
afstand: Ze liggen net boven de waterlijn.
waarmee: Bij de paal, met een bruine hond.
= RD
- Er ligt een vat open. De damp prikt in onze ogen. Wij houden mensen weg.
^ Een groep kinderen heeft een vat opengemaakt. Zij hoesten. => TS OVD AMB2 PO2 prio1 grip1
< Er staan kinderen bij! Die gaan er met een stok in prikken!
^ Er drijven er nog tientallen op zee. De hele kust moet dicht. => TS2 PO3 RD2 grip3 alert:water
1 De kinderen mochten dezelfde dag naar huis. Er zijn achtenveertig vaten opgehaald.
2 Zes mensen kregen blaren op hun handen.
3 Een jongen is overleden aan wat hij inademde.

# rampstroom strandhulp 1 v29 paniek feest uur=11-19 maand=6-9 terrein=strand
@ bij de strandtent
> Ze drijven allemaal weg! Er is een stroming en iedereen drijft weg!
? Zwemmers meegetrokken door stroming
gebeurd!: Ze stonden tot hun middel in het water! En toen konden ze niet meer staan!
aantal!: Vijf of zes! Misschien meer!
afstand!: Al voorbij de gele boeien!
+afstand: Ik houd de anderen tegen! Niemand gaat er meer in!
veilig: Ik sta op het zand!
leeftijd: Het zijn vooral tieners!
waarmee: Bij de vlag van de strandtent!
= RD
- Wij hebben er twee. Er drijven er nog vier.
^ Mensen gaan zelf het water in om te helpen. Nu zijn er meer weg. => RD2 PO2 AMB2 grip1
< Er gaan nu allemaal vaders het water in!
^ Wij missen er acht. Het hele strand moet leeg. => RD3 AMB3 PO3 grip2 alert:water
1 De laatste werd een kilometer verderop opgepikt. Hij hield zich vast aan een boei.
2 Drie tieners liggen in het ziekenhuis.
3 Twee vaders en een meisje zijn verdronken.

# rampterras strandhulp 1 m31 gehaast feest uur=12-23 maand=4-10 terrein=strand
@ bij het paviljoen op palen
> Het terras zakt scheef! Er zitten nog mensen op!
? Terras op palen zakt weg
gebeurd!: Er brak een paal. Er is een bruiloft bezig, met tachtig gasten.
aantal!: Er is een ober gevallen. Hij wrijft over zijn knie.
afstand!: Het terras staat boven het water.
+afstand: Oké, ik haal ze eraf. Een voor een, langs de muur.
veilig: Ik sta binnen, bij de bar.
binnen: Binnen zijn er nog dertig.
waarmee: Bij de bar. Ik ben de bedrijfsleider.
= RD
- De meeste gasten zijn eraf. Wij vertrouwen de andere palen niet.
^ Het terras breekt af. Er liggen mensen in het water en onder het hout. => RD2 TS HV AMB2 grip1
< Hij ligt eraf! Het hele terras ligt in het water!
^ Ook het paviljoen zelf verschuift. Wij missen nog mensen. => AMB3 PO OVD grip2
1 De bruid had een nat pak aan, en iedereen leefde nog.
2 Elf gasten hebben iets gebroken.
3 De vader van de bruid is overleden.

# rampvloed strandhulp 1 v47 bang wind terrein=strand weer=storm
@ bij het laatste paviljoen
> Het water komt tot aan de deur! Wij kunnen niet meer weg!
? Paviljoen ingesloten door hoog water
gebeurd!: De storm duwt het water omhoog. De trap naar het duin is weg!
aantal!: Wij zijn met negen. Mijn kok is achtenzestig.
afstand!: Het is vijftig meter naar het duin.
+afstand: Nee, wij gaan er niet doorheen. Wij gaan naar boven.
binnen: Wij zijn allemaal binnen.
veilig!: Nu nog wel. Het gebouw schudt.
waarmee: Op de eerste verdieping, met een zaklamp.
= RD
- Wij komen er met de wagen bijna niet doorheen.
^ De voorgevel slaat eruit. Zij moeten er nu af. => RD2 TS AMB2 grip1
< De ramen zijn eruit! Het water staat binnen!
^ Het duin kalft af. Het water komt bij de eerste huizen. => TS2 PO2 RD3 OVD grip3 alert:water
1 De negen staan op het droge. De zee stopte bij de achtertuinen.
2 Twintig huizen kregen water binnen.
3 De kok en een ober zijn door het water meegenomen.

# rampsurf strandhulp 2 m26 verward stil uur=9-18 maand=4-10 terrein=strand
@ bij de surfschool
> Ik geef surfles en ik ben mijn klas kwijt. Door de mist.
? Surfklas kwijt in zeemist
gebeurd!: Het trok in een minuut dicht. Ik hoorde ze nog wel.
aantal!: Twaalf kinderen. Twee zijn er op de kant.
afstand!: Ze lagen op honderd meter. Nu weet ik het niet.
+afstand: Ik ga er niet in. Ik blijf op mijn fluit blazen.
leeftijd: Ze zijn elf en twaalf.
signalement: Ze hebben allemaal een oranje hesje aan.
veilig: Ik sta met mijn voeten in het water.
waarmee: Bij de rode container.
= RD
- Wij hebben er vier gevonden. Zij hielden elkaar vast.
^ Wij horen er geen een meer. Zij drijven af. => RD3 AMB2 PO2 prio1 grip1
< Ik hoor ze niet meer. Ik hoor niemand meer.
^ De ouders gaan zelf met bootjes het water op. => PO3 RD4 grip2 alert:water
1 De laatste zes zaten op een zandbank liedjes te zingen.
2 Vier kinderen waren zwaar onderkoeld.
3 Een meisje van elf is niet meer gevonden.

# rampbom explosief 1 m52 kalm verkeer uur=6-19 binnen=900
@ achter het bouwhek
> Wij hebben een bom gevonden. Een grote. En hij ligt naast het spoor.
? Zware vliegtuigbom gevonden naast spoor
gebeurd!: Onze graver raakte hem. Er kwam een vonk af.
wapens!: Hij is langer dan ik. Er zit een punt op die nog glimt.
gebouw!: Aan de ene kant het station, aan de andere kant een flat.
aantal: Wij zijn met acht. Iedereen is van de put af.
veilig!: Wij staan achter de keet.
+afstand: Goed, wij gaan nog verder weg. De graver laten wij aan staan.
waarmee: Bij het hek aan de straatkant.
= PO EO
- Dit is een zware. Wij houden de treinen tegen.
^ De ontsteker is beschadigd. Er is geen tijd om hem weg te brengen. => PO2 EO2 grip1
< Hij tikt! Kan dat, dat hij tikt?
^ Alles binnen een kilometer moet leeg. Ook het verpleeghuis. => PO3 TS2 AMB3 OVD grip3 alert:weg
1 Vierduizend mensen gingen hun huis uit. De bom werd om half vier onschadelijk gemaakt.
2 Een bewoner van het verpleeghuis brak onderweg een heup.
3 De bom ontplofte. Het station bestaat niet meer.

# rampmunitie explosief 1 v63 verward vuur
@ bij de oude schuur
> Mijn man verzamelt dingen van vroeger. En nu smeult het in de schuur.
? Smeulend vuur bij oude munitie
gebeurd!: Hij was aan het slijpen. Er sprong een vonk in het zaagsel.
wapens!: Er staan kisten met granaten. Hij zegt dat ze leeg zijn. Hij zegt zoveel.
rook!: Een beetje, uit het raampje.
aantal: Wij tweeën. Hij wil terug voor zijn helm.
veilig!: Ik houd hem vast.
+afstand: Kom Henk, wij gaan naar de overkant van de weg.
gebouw: Een houten schuur. De buren zitten er tien meter naast.
waarmee: Aan de overkant, bij de brievenbus.
= PO EO
- Er komt meer rook. Wij gaan er niet naar binnen.
^ De schuur staat in brand en er knalt iets. => TS2 OVD PO2 grip1
< Er ontploft iets! Er vliegen stukken over het dak!
^ De scherven raken de huizen. De hele straat moet weg. => PO3 AMB2 TS3 grip2 alert:weg
1 De schuur is weg. De helm lag nog in de tuin.
2 Een buurman kreeg een scherf in zijn arm.
3 Henk ging toch terug. Hij is overleden.

# ramppomp explosief 1 v24 fluister straat uur=20-24 binnen=900
@ bij de pompen
> Er is een pakketje aan de gastank van ons tankstation geplakt. Er zit een klokje op.
? Pakket met klok op gastank van tankstation
gebeurd!: Er kwam iemand op een scooter. Hij deed iets bij de tank en reed weg.
wapens!: Een zwart pakketje met tape. En een klokje dat telt.
signalement: Donkere jas, integraalhelm.
dader!: Hij is al weg.
aantal: Er staan drie auto's te tanken.
veilig!: Ik zit achter de toonbank.
+afstand: Ik druk alles uit en ga achterom weg met de klanten.
waarmee: Achter het tankstation, bij het gras.
= PO EO
- De klanten zijn weg. Het klokje loopt nog.
^ Er zit er nog een op de vulopening. De straat moet leeg. => PO2 EO2 TS2 grip1
< Het klokje piept nu! Het piept!
^ Ook bij een ander tankstation hangt er een. => PO3 AMB2 OVD grip3 alert:weg
1 Geen van de pakketjes ging af. De scooter stond in een schuurtje, twee straten verder.
2 Eén pakketje ging af. De pomp is verwoest.
3 De tank ontplofte. Er zijn vijf mensen overleden.

# rampkanaal duikbom 2 m46 gehaast water uur=6-20 binnen=1800
@ aan de kade
> Mijn schip ligt op iets. En volgens mijn matroos is het een bom.
? Schip ligt op vliegtuigbom
gebeurd!: Wij raakten de bodem. Hij keek met de camera en ziet vinnen.
wapens!: Een dikke meter, met vinnen. Hij ligt precies onder ons.
aantal!: Wij zijn met vier aan boord.
voertuig: Een binnenschip met tweeduizend ton benzine.
veilig!: Wij durven niet te bewegen.
+afstand: Motor uit. Wij gaan van boord, heel rustig.
waarmee: Op de kade, bij de bolder.
= ED
- Het klopt. Hij ligt klem onder de kiel.
^ Het schip zakt verder. De druk op de bom neemt toe. => ED2 PO2 TS prio1 grip1
< Hij kraakt! Het hele schip kraakt!
^ Er lekt benzine. Iedereen langs het kanaal moet weg. => TS2 PO3 AMB2 OVD grip3 alert:weg
1 Het schip is leeggepompt en opgetild. De bom ging mee in een kist.
2 Er liep benzine het kanaal in. De vissen hadden er het meeste last van.
3 De benzine vatte vlam. De halve kade is verbrand.

# rampsluis duikbom 1 v39 bang water uur=5-21 binnen=1800
@ bij de sluisdeuren
> Er drijft een mijn in de sluis. Met van die punten. En de deuren zijn dicht!
? Zeemijn drijft in sluis
gebeurd!: Hij kwam met een vissersboot mee naar binnen. Hij zat onder de netten.
wapens!: Rond, met wel tien punten. Zo groot als een kleine auto.
aantal!: Er liggen nog drie boten in de sluis. Met gezinnen.
gebouw: De brug naast de sluis gaat naar het centrum.
veilig!: Ik zit in het sluishuisje.
+afstand: Ik roep om dat iedereen van boord gaat en laat het water stilstaan.
waarmee: In het sluishuisje, bovenaan.
= ED
- Hij drijft vrij rond. Er mag geen golfje meer bij komen.
^ Hij drijft tegen de sluisdeur. De brug moet dicht. => PO2 ED2 TS grip1
< Hij komt naar de deur toe! Hij raakt hem bijna!
^ Als de deur breekt, loopt de lage wijk onder. Die moet leeg. => PO3 TS2 AMB2 OVD grip3 alert:weg
1 Hij is met een touw van twee kilometer naar zee gebracht.
2 De brug was twee dagen dicht.
3 De sluisdeur is weg. Het water stond in achthonderd huizen.

# ramppoeder explosief 2 m35 gehaast stil uur=7-18
@ in de postkamer
> Er zat een envelop met draadjes en poeder bij de post. Mijn collega heeft hem opengemaakt.
? Brief met draadjes en poeder
gebeurd!: Hij dacht dat het reclame was. Er stoof iets wits uit.
wapens!: Een dikke envelop met een batterij en draadjes.
aantal!: Eén collega. Hij heeft het op zijn handen.
binnen: Er werken hier tweehonderd mensen.
veilig!: Wij hebben de deur dichtgedaan.
+afstand: Niemand gaat er meer naar binnen. En mijn collega wast zich niet, hij blijft daar wachten.
klachten: Hij krijgt tranende ogen.
waarmee: Op de gang, bij de receptie.
= PO EO
- De postkamer is dicht. Wij raken niets aan.
^ Er zijn nu meer mensen met klachten. Het zit in de luchtkokers. => TS2 OVD AMB2 PO2 prio1 grip1
< Er vallen er nu meer om! Ook op de tweede verdieping!
^ Er komt ook lucht naar buiten, naar het plein. => TS3 AMB3 PO3 grip2 alert:rook
1 Het was schoonmaakpoeder. De batterij deed niets. Iedereen is gezond.
2 Zeven mensen kregen last van hun longen.
3 De collega die hem openmaakte, is overleden.

# rampwinkel schieten 1 v28 fluister stil uur=10-20
@ in het winkelcentrum
> Er werd geschoten. Ik zit in een paskamer. Ik durf niet harder te praten.
? Schoten gehoord in winkelcentrum
gebeurd!: Drie knallen. Iedereen begon te rennen.
wapens!: Een pistool, denk ik. Ik zag het heel even.
dader!: Hij liep naar de roltrap. Ik weet niet of hij nog binnen is.
signalement!: Grijze trui, zwarte pet.
aantal!: Er ligt iemand bij de fontein.
veilig!: De deur is dicht. Er zitten hier vier mensen.
+blijf: Ik leg de telefoon neer, maar ik hang niet op.
waarmee: In de kledingwinkel, achterin.
= PO2
- Mensen rennen naar buiten. Wij weten nog niet waar hij is.
^ Hij is nog binnen en heeft zich opgesloten met mensen. => PO3 AT OVDP AMB2 grip1
< Hij komt terug! Ik hoor hem praten!
^ Er is ook een knal bij de andere ingang. => PO4 AMB3 OVDG grip2 alert:binnen
1 Hij gaf zich over. De gewonde bij de fontein redt het.
2 Drie mensen liggen in het ziekenhuis.
3 Er zijn vier mensen overleden.

# ramprel rellen 1 m45 boos straat uur=19-24
@ op het plein
> Ze gooien met alles wat los zit! Mijn hele terras ligt op straat!
? Grote groep gooit met stoelen
gebeurd!: Het begon met zingen. En toen vloog de eerste stoel.
aantal!: Tweehonderd man, zeker. En er komen er steeds meer bij.
wapens!: Stoelen, flessen, zwaar vuurwerk.
dader: Ze staan er nog allemaal.
signalement: Donkere kleding, capuchons op.
veilig!: Ik heb het rolluik naar beneden.
+nietterug: Goed. Die stoelen haal ik morgen wel op.
waarmee: Achter het rolluik, in mijn café.
= PO3 ME OVDP
- Wij staan in een lijn. Er komt van twee kanten een groep aan.
^ Ze steken auto's in brand en houden de brandweer tegen. => PO4 TS2 OVD grip1
< Er staat een auto in brand voor mijn deur!
^ Er brandt een winkel met woningen erboven. Bewoners kunnen er niet uit. => TS3 HW AMB3 grip3 alert:binnen
1 De bewoners zijn via het dak gered. Om vier uur werd er al geveegd.
2 Zes agenten zijn gewond.
3 Op de tweede verdieping is iemand overleden door de rook.

# ramphitte meer 1 v34 gehaast feest uur=13-20 maand=6-8
@ op het festivalterrein
> Er vallen hier mensen om van de hitte. Onze ehbo kan het niet meer aan!
? Meerdere mensen onwel door hitte op festival
gebeurd!: Het waterpunt is kapot. En het is binnen in de tent nog veel warmer.
aantal!: Acht liggen er in de schaduw. Er komen er steeds meer.
aanspreekbaar!: De meeste wel. Twee niet goed.
ademt: Ja, allemaal.
leeftijd: Tussen de achttien en vijfentwintig.
veilig!: Het is druk, maar niemand doet vervelend.
+opvang: Er staat iemand met een vlag bij de poort.
waarmee: Bij de ehbo-tent.
= AMB2 OVDG TS PO
- Het zijn er al veertien. Wij leggen ze in de schaduw en koelen.
^ In de grote tent gaan ze in groepjes tegelijk onderuit. => AMB3 TS2 PO2 grip1
< Er ligt nu een hele rij voor het podium!
^ Er staan nog twintigduizend mensen op het terrein. Iedereen moet eruit. => AMB4 PO3 OVD grip2 alert:weg
1 De brandweer sproeide het publiek nat. De laatste band speelde voor niemand.
2 Dertig mensen gingen naar het ziekenhuis.
3 Een meisje van negentien is overleden.

# rampsoep vergift 1 m59 paniek stil uur=12-15
@ in het verzorgingshuis
> Na de soep werd er iemand ziek! En nu nog iemand!
? Bewoners ziek na eten in verzorgingshuis
gebeurd!: De hele zaal at hetzelfde! Een mevrouw werd bleek en zakte weg!
aantal!: Drie, nee vier! En er houdt er nog een zijn buik vast!
aanspreekbaar!: Twee geven geen antwoord meer!
ademt!: Ja, maar heel oppervlakkig!
klachten: Overgeven en blauwe lippen!
veilig!: Ik heb zelf geen soep gehad!
+opvang: Er staat iemand bij de schuifdeur!
waarmee: In de eetzaal!
= AMB
- Hier is meer aan de hand. Wij zien zeker zes zieke mensen.
^ Het zijn er nu elf. Ook het personeel wordt ziek. => AMB3 OVDG PO2 grip1
< Er vallen er nu ook aan de andere tafel om!
^ Dezelfde keuken kookte vandaag voor vijf andere huizen. => AMB4 PO3 OVD grip3 alert:binnen
1 Er zat een schoonmaakmiddel in de soep. Iedereen is weer thuis.
2 Vijf bewoners liggen op de intensive care.
3 Drie bewoners zijn overleden.

# rampgas gas 1 v37 gehaast straat uur=7-20
@ bij de kruising
> Ze hebben hier een grote gasleiding geraakt! Het klinkt als een straaljager!
? Grote gasleiding geraakt bij graafwerk
gebeurd!: Een graafmachine trok iets omhoog. De machinist is weggerend.
gas!: Je ruikt het de hele straat door.
gebouw!: Er zit een school op de hoek, en verder huizen.
aantal: Niemand gewond.
binnen!: De school is nog vol.
veilig!: Ik sta om de hoek.
+afstand: Ik steek niets aan en ga verder weg.
waarmee: Om de hoek, bij de bakker.
= TS PO
- Het gas spuit twee verdiepingen hoog. Wij zetten de straat af.
^ De school moet leeg en de afsluiter zit vast. => TS2 PO2 OVD grip1
< Het wordt harder! De kinderen staan op het plein!
^ Er hangt gas in het riool. De hele wijk moet weg. => TS3 PO3 AMB2 OVDG grip3 alert:weg
x net gemeente
1 Om vijf uur ging de afsluiter dicht. De hele school had de middag vrij.
2 Er ontplofte een put. Twee mensen raakten gewond.
3 Een huis is ontploft. Er zijn doden.

# rampijsbaan stof 1 m50 kalm stil uur=8-22
@ bij de ijsbaan
> Met de ijsmeester. Er lekt ammoniak in de machinekamer. Ik kreeg de deur nog net dicht.
? Ammoniaklek in ijsbaan
gebeurd!: Een oude koppeling. Ik zei het in september al.
binnen!: Er zijn nog tachtig kinderen op het ijs.
gas!: Ammoniak. Je ruikt het in de hal ook al.
rook: Je ziet een witte nevel onder de deur.
aantal!: Ik hoest een beetje. Verder niemand.
veilig!: Ik ben de machinekamer uit.
+buiten: Iedereen gaat naar buiten. Op schaatsen, desnoods.
waarmee: Bij de hoofdingang.
= TS OVD PO AMB
- De kinderen zijn buiten. Binnen kunnen wij alleen met een pak aan.
^ De leiding is helemaal kapot. Het komt nu ook uit het dak. => TS3 AMB2 PO2 grip1
< Het komt er nu ook van boven uit!
^ De wolk trekt naar het winkelcentrum. => TS3 AMB3 PO3 OVDG grip2 alert:rook
1 De baan is dicht, de ijsmeester kreeg gelijk en alle kinderen zijn gezond.
2 Zestien mensen hadden last van hun ogen en longen.
3 De ijsmeester ging terug en is overleden.

# rampdijk wateroverlast 2 v61 verward water
@ aan de dijk
> Er komt water uit de dijk. Aan de verkeerde kant.
? Water komt door dijk
gebeurd!: Het begon als een nat plekje. Nu loopt er een beekje door mijn moestuin.
gebouw!: Er staan hier veertig huizen, en allemaal lager dan het water.
aantal: Niemand gewond.
binnen: De buren zijn thuis.
veilig!: Ik heb laarzen aan.
+afstand: Goed, ik ga van de dijk af.
waarmee: Bij de groene brievenbus.
= TS
- Het water is bruin. Er spoelt zand mee. Dat is niet goed.
^ De dijk zakt in over een paar meter. De bewoners moeten eruit. => TS2 PO2 OVD prio1 grip2
< Er zakt een stuk weg! Mijn schuurtje is weg!
^ Hij gaat breken. Er wonen tweeduizend mensen achter. => TS3 PO3 AMB3 OVDG grip3 alert:weg
x gemeente
1 Met zandzakken en twee vrachtwagens klei hield hij het. De moestuin niet.
2 Veertig huizen kregen water in de kelder.
3 De dijk brak. Een echtpaar is niet op tijd weggekomen.
`);
