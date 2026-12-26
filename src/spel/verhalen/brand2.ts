/** Tweede reeks voor de brandweer: brand, stank, water, dieren en mensen die vastzitten. */
import { lees } from './lees';

export const BRANDREEKS2 = lees(`
# waskamer brandwoning 1 v33 bang stil
> De wasmachine brandt! Ik woon vier hoog en de slaapkamer van de baby is ernaast!
? Brand in washok, baby in huis
gebeurd: Hij begon te schudden en toen kwam er vuur onderuit!
binnen!: Ik en de baby! Ik heb haar vast!
gebouw!: Een flat, vier hoog!
rook!: Grijs, het hangt al in de gang!
gas: De ketel hangt ook in dat hok!
aantal: Wij zijn niet gewond.
+buiten: Ik ga nu met haar naar de trap!
+nietterug: De deur is dicht!
waarmee: In het trappenhuis!
= TS2 HW OVD PO AMB
- Het blijft bij het washok. Moeder en kind staan buiten.
^ De gasketel lekt nu ook. Er zit vuur boven het plafond. => TS3 AMB2
1 De baby sliep erdoorheen. De was niet.
2 De woning is een maand onbewoonbaar.
3 De buren boven kregen te veel rook binnen.

# knutselkaars brandwoning 1 m9 fluister stil uur=14-20
> Wij hebben brand gemaakt op zolder. Mijn broertje durft niet naar beneden.
? Kinderen alleen thuis, brand op zolder
gebeurd!: We hadden een hut met kaarsjes. Nu brandt de deken.
binnen!: Ik en mijn broertje. Papa is naar de winkel.
gebouw: Een gewoon huis.
rook!: Ja, het prikt in mijn ogen.
aantal: Niemand is stuk.
gas: Dat weet ik niet.
+buiten!: Ik pak hem bij zijn hand. We gaan de trap af!
+rustig: Hij huilt wel.
+opvang: Buurvrouw Ans staat al buiten!
waarmee: Eerst op de trap. Nu bij Ans.
= TS2 HW OVD PO AMB
- De kinderen staan bij de buurvrouw. Zolder brandt.
* Rook ingeademd/KIND/KIND/3/5-7/blijft
1 Vader kwam thuis met ijsjes en zag de brandweer. Iedereen at er één.
2 De zolder is weg, en alle kerstspullen ook.
3 Het broertje was toch weer naar boven gelopen.

# scootmobielhal brandwoning 1 m72 gehaast stil uur=20-8
@ in de hal van het wooncomplex
> Er staat een scootmobiel te branden in onze hal. Dat is de enige uitgang.
? Scootmobiel brandt in hal van seniorencomplex
gebeurd: Hij stond aan de lader. Van meneer Smit op één.
binnen!: Iedereen! Wij zijn met zijn veertigen en de helft loopt slecht!
gebouw!: Drie lagen, met een lift.
rook!: Zwart. Het gaat zo de trap op.
aantal: Meneer Smit hoest.
gas: Nee.
veilig: Ik sta op mijn balkon.
+nietterug: Ik bel iedereen: deur dicht, natte handdoek ervoor.
waarmee: Op mijn balkon, twee hoog.
= TS2 HW OVD PO AMB
- De hal staat vol rook. Wij halen mensen van de balkons.
^ Er zijn meer mensen met rook in hun longen dan gedacht. => AMB4 OVDG TS3
* Rook ingeademd/ROOK/SEH/2/75-90
1 Veertig bewoners, veertig dekens. Meneer Smit loopt voorlopig.
2 Vijf bewoners liggen in het ziekenhuis.
3 Twee bewoners openden hun deur naar de gang.

# airco brandklein 2 v40 gehaast stil maand=6-9
> Mijn mobiele airco vonkt en er komt een vlam uit de slang.
? Airco in brand
gebeurd: Hij stond al vijf dagen aan. Met een verlengsnoer op een verlengsnoer.
binnen!: Ik en de papegaai.
gebouw: Een bovenwoning.
rook!: Een beetje, het stinkt naar plastic.
aantal: Niemand gewond.
+buiten: Ik neem de papegaai mee.
waarmee: Op de galerij.
= TS PO
- Stekker eruit, brandje uit.
^ Het vuur zit in het gordijn en gaat langs het raam omhoog. => TS3 HW prio1
1 De papegaai doet nu het geluid van de sirene na.
2 De woonkamer is zwart.
3 De brand sloeg naar de buren over.

# broodrooster brandklein 3 m21 kalm stil
> Er zit een boterham vast in mijn broodrooster en hij brandt. Moet ik er water op gooien?
? Broodrooster in brand
gebeurd: Ik wilde hem extra knapperig.
binnen!: Alleen ik.
gebouw: Een studio van achttien vierkante meter.
rook!: Best veel voor één boterham.
aantal: Nee, alles goed.
gas: Nee.
+buiten: Goed, geen water. Ik trek de stekker eruit en ga de gang op.
waarmee: Op de gang.
= TS PO
- Vuur is uit. Wij luchten even.
1 Hij eet voortaan yoghurt.
2 De keukenkastjes zijn geblakerd.
3 Hij gooide er toch water op.

# vergeten brandklein 2 v78 verward stil
> Er is rook in mijn keuken, maar ik weet niet meer wat ik aan het koken was.
? Rook in keuken bij oudere vrouw
gebeurd: Ik zat naar een quiz te kijken. Toen ging het piepen.
binnen!: Ik ben alleen. Met Minoes.
gebouw: Een aanleunwoning, beneden.
rook!: Ja, ik zie de klok niet meer.
aantal: Ik hoest een beetje.
gas!: De knop staat op zes, geloof ik.
+buiten: Moet ik mijn jas aan?
+opvang: De buurman staat in de tuin.
waarmee: In de voortuin, met Minoes.
= TS PO
- Pan met eieren drooggekookt. Mevrouw heeft veel rook ingeademd.
~ Graag een ambulance om naar haar te kijken. => AMB
* Rook ingeademd/ROOK/SEH/3/76-80/blijft
1 Ze heeft nu een kookplaat die zichzelf uitzet.
2 Ze sliep twee nachten bij haar zoon.
3 Ze was teruggegaan om de quiz af te kijken.

# laadpaal brandauto 1 m35 gehaast verkeer
@ bij de laadpalen
> Een elektrische auto staat te sissen bij de laadpaal. Er komt witte rook onderuit.
? Elektrische auto rookt bij laadpaal
gebeurd: Hij laadt al een uur. Toen hoorde ik plopjes.
binnen!: Er zit niemand in.
rook!: Wit, en het ruikt zoet.
gebouw!: Hij staat naast een kinderdagverblijf.
aantal: Niemand gewond.
gas: Nee.
+afstand: Ik haal mijn eigen auto weg. O, dat mag niet. Goed.
waarmee: Aan de overkant.
= TS PO
- De accu kookt. Hij gaat zo in een bak met water.
^ De auto ernaast brandt nu ook, en de gevel wordt heet. => TS3 OVD HW
1 De auto lag drie dagen in bad. De kinderen kwamen kijken.
2 Vier auto's en twee laadpalen zijn weg.
3 De rook trok het dagverblijf in.

# oldtimer brandauto 2 m68 bang vuur uur=8-21
@ op de oprit
> Mijn kever staat in brand! Ik heb er zeven jaar aan gewerkt!
? Oude auto in brand op oprit
gebeurd: Ik startte hem voor het eerst! Hij deed het, tien tellen!
binnen!: Nee, ik ben eruit.
rook!: Zwart, uit de motor.
gebouw!: Hij staat tegen de garage aan.
aantal: Mijn wenkbrauwen zijn weg.
gas!: Er staat een jerrycan in de garage.
+afstand: Ik kan hem toch niet laten staan? Goed. Goed.
+nietterug: Nee, ik ga niet terug.
waarmee: Op straat. Ik kijk de andere kant op.
= TS PO
- Alleen de motor. De rest is te redden.
^ De garage heeft vlam gevat. => TS2 HW OVD prio1
1 Hij begon dezelfde week opnieuw. Nu met brandblusser.
2 De auto is weg. De radio doet het nog.
3 De jerrycan ontplofte.

# kermiswagen brandbuiten 2 v19 gehaast feest uur=12-24 maand=4-10
@ op de kermis
> De suikerspinkraam staat in brand! Alles wat roze was is nu zwart!
? Kermiskraam in brand
gebeurd: De machine draaide te heet. Gesmolten suiker brandt dus ook.
binnen!: Iedereen is eruit.
rook!: Zwart, en het ruikt naar karamel.
gebouw!: Hij staat tussen de botsauto's en de grijpmachines.
aantal: De baas heeft een blaar.
gas!: Er staat een gasfles achter.
+afstand: Wij houden de kinderen weg.
waarmee: Bij de botsauto's.
= TS
- Kraam brandt helemaal. Wij koelen de fles.
^ Het zeil van de botsauto's brandt ook. Het is hier te druk. => TS2 OVD PO2 prio1
1 De kermis ging een uur later verder. Zonder suikerspin.
2 Drie kramen zijn weg.
3 De gasfles ging eruit.

# speelhuisje brandbuiten 2 m31 boos vuur uur=18-5
@ in de speeltuin
> Ze hebben het houten kasteel in de speeltuin aangestoken! Dat heeft de buurt zelf gebouwd!
? Houten speeltoestel in brand
gebeurd: Drie jongens renden weg. Eén had een fles bij zich.
binnen!: Nee, er is niemand in.
rook!: Veel. Het hout was net gebeitst.
gebouw!: Er staat een schuur van de school vlak achter.
aantal: Niemand.
dader: Weg, richting het fietspad.
veilig: Ja.
waarmee: Bij het hek.
= TS
- Het kasteel is niet te redden. De schuur wel.
~ Dit is aangestoken. Graag politie voor de sporen. => PO
1 De buurt bouwde een nieuwe, met een draak erop.
2 De schuur is zwartgeblakerd.
3 De schuur vol sportspullen brandde mee.

# vuilstort brandbuiten 2 m55 kalm vuur uur=6-22
@ op de milieustraat
> Met de milieustraat. De container met grofvuil rookt aan alle kanten.
? Container met grofvuil in brand
gebeurd: Iemand gooide er een accu bij. Er stond een bord. Een groot bord.
binnen!: Alle klanten staan bij de poort.
rook!: Bruin, met blauwe vlammetjes.
gebouw: Alleen mijn keet.
aantal: Niemand.
gas!: Er zitten vast spuitbussen tussen.
+afstand: Ik heb het hek dichtgedaan.
waarmee: Bij de poort.
= TS
- Wij trekken hem uit elkaar. Dat duurt even.
1 De volgende dag stonden er twee borden.
2 De milieustraat was drie dagen dicht.
3 Er ontplofte een spuitbus naast een medewerker.

# compost brandbuiten 3 v61 kalm vuur
@ op de volkstuin
> Hallo, mijn composthoop rookt. Is dat normaal of brandt hij?
? Rokende composthoop
gebeurd: Hij is heel warm vanbinnen. Er lag nat gras op.
binnen!: In een composthoop?
rook!: Wit. Als ik erin prik, wordt het meer.
gebouw: Het schuurtje van Bertus staat er twee meter vandaan.
aantal: Nee.
gas: Nee.
+afstand: Goed, ik stop met prikken.
waarmee: Op mijn tuinstoel.
= TS
- Vanbinnen gloeit hij. Wij halen hem uit elkaar.
1 De tomaten hebben nog nooit zo goed gestaan.
2 Het schuurtje van Bertus is er niet meer.
3 Het halve tuinpark brandde mee.

# kalfjes schuur 1 v44 paniek vuur
@ op de boerderij
> De stal met de kalfjes brandt! Er staan er zestig in!
? Brand in stal met kalveren
gebeurd: De warmtelamp viel in het stro!
binnen!: Mijn man is naar binnen! Hij jaagt ze eruit!
gebouw!: Een lange stal met een rieten kap aan het eind!
rook!: Geel, het is dik!
aantal: Ik weet niet hoe het met hem is!
gas: Er staat een dieseltank tegen de muur!
+buiten: Kees! Kom eruit!
+nietterug: Hij is eruit! Hij hoest!
waarmee: Bij het woonhuis!
= TS2 OVD PO
- De meeste kalfjes lopen op het erf. De kap brandt.
~ De boer heeft veel rook binnen. Graag een ambulance. => AMB
^ Het woonhuis dreigt mee te branden. => TS4 HW
* Rook ingeademd/ROOK/SEH/2/45-55
1 Achtenvijftig kalfjes liepen los in het dorp. Ze zijn allemaal teruggebracht.
2 De stal is weg en twaalf kalfjes ook.
3 De boer ging nog één keer naar binnen.

# champignons schuur 1 m47 gehaast vuur
@ bij de kwekerij
> Er is brand in onze kwekerij! In die cellen zit isolatieschuim, dat gaat als een fakkel!
? Brand in champignonkwekerij
gebeurd: Er was kortsluiting in cel vier.
binnen!: De plukkers staan buiten. Ik mis er nog één.
gebouw!: Twaalf cellen op een rij, allemaal schuim.
rook!: Zwart en giftig!
aantal: Eén plukster is flauwgevallen.
gas: Nee, wel stoomketels.
+buiten: Iedereen naar het hek!
waarmee: Bij het hek.
= TS2 OVD PO
- Binnen is niets meer te zien. Wij zoeken één persoon.
~ Graag een ambulance voor een plukster. => AMB
^ Het dak komt naar beneden over de hele lengte. => TS4 HW AMB2
* Flauwgevallen door rook/ROOK/SEH/2/25-45
1 De vermiste zat in de bus te bellen.
2 De kwekerij is helemaal weg.
3 De vermiste was teruggegaan voor haar tas.

# frituurschoor schoorsteen 1 m39 gehaast vuur
> Er komen vlammen uit de schoorsteen van de buren en ze zijn op vakantie!
? Schoorsteenbrand, niemand thuis
gebeurd: Hun dochter paste op het huis. Die heeft de haard aangezet en is gaan sporten.
binnen!: Nee, alleen een konijn.
gebouw!: Een rijtjeshuis, wij zitten eraan vast.
rook!: Oranje vonken, ze landen op mijn dak!
aantal: Niemand.
+afstand: Wij zijn buiten.
waarmee: In mijn achtertuin.
= TS HW
- Wij vegen hem uit. Het konijn heeft er niets van gemerkt.
^ Het zit in de balken van beide huizen. => TS3 OVD
1 De buren kregen een foto van hun konijn op een brandweerwagen.
2 Twee daken moeten open.
3 Beide huizen brandden uit.

# barnsteen schoorsteen 2 v52 bang stil maand=10-4
> Mijn schoorsteen maakt een geluid als een straalmotor!
? Brullende schoorsteen
gebeurd: Ik had pallethout gestookt. En een beetje karton. En kerstpapier.
binnen!: Ik en mijn moeder van negentig.
gebouw: Een vrijstaand huis.
rook!: Buiten zie ik vonken.
aantal: Niemand gewond.
+buiten: Mijn moeder wil eerst haar tas.
+nietterug: We zijn eruit. Met de tas.
waarmee: In de auto, op de oprit.
= TS HW
- Hij is uit. De pijp is gescheurd.
1 De veger haalde er een halve emmer teer uit.
2 De muur op zolder is zwart.
3 De brand zat al in het dak toen de hulp kwam.

# rioolgas gas 2 m44 kalm stil
> Het ruikt in ons kantoor naar rotte eieren en twee collega's zijn misselijk.
? Gaslucht en misselijke mensen in kantoor
gebeurd: Sinds ze buiten aan het graven zijn.
binnen!: We zijn met dertig. We staan nu op de gang.
aantal!: Twee zijn misselijk, één heeft hoofdpijn.
gas!: Ja, heel sterk bij de wc's.
gebouw: Een kantoor van drie lagen.
rook: Nee.
+buiten: Goed, iedereen naar het parkeerterrein.
waarmee: Op het parkeerterrein.
= TS PO
- Wij meten rioolgas. Het pand is leeg.
~ Twee mensen voelen zich niet goed. Graag een ambulance. => AMB
x gemeente
1 Er zat een buis los. De vergadering werd buiten een stuk korter.
2 Het kantoor was drie dagen dicht.
3 Een schoonmaker zat nog in de kelder.

# barbecuefles gas 1 v29 bang wind maand=4-9
@ in de tuin
> Mijn gasfles sist en ik krijg de kraan niet dicht! Hij is helemaal wit bevroren!
? Lekkende gasfles in tuin
gebeurd: De slang schoot eraf toen ik hem wilde verplaatsen.
binnen!: Er staan achttien gasten in de tuin.
gas!: Ja! Het hangt laag over het gras!
gebouw!: Een tuin tussen vier huizen.
aantal: Mijn broer heeft een bevroren vinger.
rook: Nee, de kolen staan wel nog aan bij de buren!
+buiten: Iedereen de straat op! Ook oma!
+afstand: De buren doven hun kolen!
waarmee: Op straat, met oma.
= TS PO
- Fles is leeg. Wij blazen de tuin schoon.
^ Het gas is ontstoken. De schutting en twee schuren branden. => TS3 OVD AMB prio1
1 Ze haalden pizza. Oma vond het de beste barbecue ooit.
2 De tuin is zwart en de vinger ook.
3 Het gas liep de kelder van de buren in.

# labstudent stof 1 v22 gehaast stil uur=8-22
@ bij de universiteit
> Er is een fles gevallen in het lab en nu hoest iedereen. Er staat broom op.
? Giftige stof vrij in laboratorium
gebeurd: Hij gleed uit de handen van een eerstejaars.
binnen!: Er is niemand meer binnen. We waren met veertien.
aantal!: Vier hoesten heel erg. Eén heeft het op zijn hand.
klachten!: Tranende ogen, en zijn hand is bruin.
gas!: Er hangt een bruine damp.
gebouw: Drie hoog. De deur is dicht en de zuigkast staat aan.
+buiten: Wij zijn eruit. Het hele gebouw gaat leeg.
+opvang: We spoelen zijn hand onder de kraan.
waarmee: Op het grasveld.
= TS OVD PO AMB
- Wij gaan met gaspakken naar binnen.
^ De damp zit in de luchtkanalen. Er komen meer klachten. => TS2 AMB3 OVDG
* Hand verbrand door broom/BRAND/TRAUMA/2/18-20
* Benauwd/LONG/SEH/2/18-24
1 De hand herstelt. De eerstejaars studeert nu geschiedenis.
2 Het gebouw is een week dicht.
3 Twaalf studenten kregen te veel binnen.

# zwembadkelder stof 1 m50 bang water
@ bij het vakantiepark
> Onze badmeester ligt in de technische ruimte en er hangt een gele lucht!
? Man onwel in ruimte met chloor
gebeurd!: Hij ging een vat wisselen. Hij komt niet meer terug.
binnen!: Hij ligt er nog! Ik zie zijn schoenen!
aantal!: Alleen hij!
klachten!: Ik hoor hem piepen!
gas!: Geel, en het prikt al bij de deur!
gebouw: Een kelder met één trap.
+nietterug: Ik wil naar binnen! Goed, ik blijf staan!
+buiten: Het zwembad is leeg.
waarmee: Boven aan de trap.
= TS OVD PO AMB
- Hij is eruit. Heel benauwd.
~ Hij heeft een arts nodig. => MMT
* Longletsel door chloor/LONG/IC/1/35-50
1 Een week later zat hij weer op zijn hoge stoel.
2 Hij blijft kortademig.
3 Een collega ging naar binnen en kwam er ook niet uit.

# fabriekslift lift 2 m30 bang stil
@ in de fabriek
> Ik zit vast in een goederenlift en er loopt water in!
? Man vast in goederenlift, water stijgt
gebeurd: Hij stopte tussen de kelder en de begane grond. Er is een leiding gesprongen.
aantal!: Alleen ik.
klachten: Nee. Natte voeten.
aanspreekbaar: Ja!
binnen!: Hier wel, de rest van de fabriek is dicht.
letsel: Nee.
gebouw: Een oude fabriek.
+rustig: Het staat nu tot mijn enkels.
+blijf: Ik heb nog tien procent batterij.
waarmee: In de lift.
= TS
- Water is afgesloten. Wij draaien hem met de hand omhoog.
^ Het water stijgt sneller dan de lift. Het staat tot zijn borst. => TS2 WO AMB prio1
1 Hij neemt nu altijd de trap, met laarzen aan.
2 Hij had het erg koud en was heel bang.
3 De hulp kwam te laat bij de lift.

# museumlift lift 3 v67 kalm stil uur=9-18
@ in het museum
> Wij staan stil in de lift van het museum. Met een schilderij.
? Mensen en schilderij vast in lift
gebeurd: Hij schokte en toen ging het licht uit.
aantal!: Ik, twee verhuizers en een zeventiende-eeuwse mevrouw in een lijst.
klachten!: Een van de heren zweet nogal.
aanspreekbaar: Ja, we hebben het gezellig.
binnen: Er is een conservator buiten, die huilt.
letsel: Nee.
+rustig: Wij wel. Hij niet.
waarmee: In de lift, tussen één en twee.
= TS
- Deur is open. Het schilderij ging eerst.
1 De mevrouw in de lijst had geen krasje.
2 De verhuizer kreeg een lichte paniekaanval.
3 Ze zaten drie uur vast.

# dakgoot dier 3 m41 kalm stil maand=4-8
> Er zitten zes eendjes op ons dak, vier hoog. Moeder eend staat beneden te roepen.
? Jonge eendjes op hoog dak
gebeurd: Ze zijn daar uitgekomen. Nu moeten ze naar de sloot.
aantal!: Zes. Nee, vijf. Nee, toch zes.
gebouw!: Een plat dak met een rand. Ze kunnen er niet overheen.
letsel: Nog niet.
veilig: Ja, ik mag niet op het dak van mijn vrouw.
waarmee: Op de stoep, naast moeder eend.
= TS
- Zes in een emmer. Moeder loopt achter ons aan.
1 De stoet stak de straat over met een brandweerman voorop.
2 Vijf haalden de sloot.
3 Ze sprongen toen er niemand stond.

# hondkruipruimte dier 2 v36 bang stil
> Onze teckel is door het luik gevallen en zit nu ergens onder het huis van de buren!
? Hond vast in kruipruimte
gebeurd: Hij ging achter een rat aan. Eerst blafte hij, nu piept hij.
aantal!: Eén teckel, Worst.
gebouw!: Rijtjeshuizen, het loopt onder zes woningen door.
letsel: Dat weet ik niet.
gas!: Het ruikt hier wel een beetje naar gas, nu u het zegt.
+afstand: Ik kom weg bij het luik.
waarmee: In de gang.
= TS
- Wij meten eerst. Ja, er lekt een leiding.
~ Er is echt een gaslek onder het huis. Graag politie voor de afzetting. => PO
x net
1 Worst vond het lek. Hij kreeg een speld van de brandweer, en een worst.
2 Hij zat er zes uur.
3 Het gas werd te laat ontdekt.

# vosbal dier 3 m60 kalm wind
@ bij het voetbalveld
> Er hangt een vos in het doelnet. Hij draait steeds verder vast.
? Vos vast in doelnet
gebeurd: Hij is er vannacht in gelopen. Zijn poot zit er vijf keer omheen.
aantal!: Eén.
letsel!: Zijn poot is dik. Hij laat zijn tanden zien.
gebouw: Het is een open veld.
veilig: Ik ben de terreinknecht. Ik blijf op de middenstip.
+afstand: Ja, dat vindt hij ook.
waarmee: Op de middenstip.
= TS
- Net doorgeknipt. Hij rende zo het bos in.
1 Eén nul voor de vos. De club kocht een nieuw net.
2 Hij moest een week naar de opvang.
3 Hij was te lang vast blijven zitten.

# ijshond water 1 m52 paniek wind maand=12-2
@ bij de plas
> Mijn hond zakte door het ijs en nu is mijn dochter er ook ingegaan!
? Meisje en hond door het ijs
gebeurd!: Ze rende achter hem aan! Ik was te laat!
aantal!: Mijn dochter en de hond!
leeftijd!: Veertien!
aanspreekbaar!: Ze roept! Ze houdt zich vast aan de rand!
ademt: Ja!
letsel: Haar handen!
+afstand: Ik wil naar haar toe! Goed! Ik blijf aan de kant!
+rustig: Ik roep dat ze stil moet liggen!
+opvang: Er komt iemand met een ladder!
waarmee: Aan de kant, bij de steiger!
= WO TS AMB PO
- Ze is eruit. Ze heeft een kwartier in het water gelegen.
^ Zij is nu stil en ademt heel langzaam. => AMB2 MMT
* Onderkoeld/KOUD/KIND/1/13-15
1 Het meisje en de hond lagen samen onder één deken.
2 Ze lag vier dagen in het ziekenhuis.
3 De vader ging er toch achteraan.

# vlot water 1 v39 bang water maand=5-9 uur=10-21
@ bij de rivier
> Er drijven drie kinderen op een zelfgemaakt vlot de rivier af! Het valt uit elkaar!
? Kinderen op kapot vlot in rivier
gebeurd!: Pallets en lege flessen! Er komt een vrachtschip aan!
aantal!: Drie jongens!
leeftijd!: Tien, elf, zoiets!
aanspreekbaar!: Ja, ze gillen!
ademt: Ja!
letsel: Nog niet!
+blijf: Ik fiets mee over de dijk!
+rustig: Ik roep dat ze bij elkaar moeten blijven!
waarmee: Op de fiets, op de dijk!
= WO TS AMB PO
- Twee aan boord, één ligt in het water.
^ De derde is onder. Wij zoeken met duikers. => WO2 TS2 MMT
* Onderkoeld/KIND/KIND/2/10-11
1 Drie natte jongens en één hele boze moeder.
2 Eén jongen lag een nacht aan de beademing.
3 De derde werd pas na een uur gevonden.

# rolstoelkade water 1 m33 paniek water
@ op de kade
> Er is een mevrouw met rolstoel en al het water in gereden!
? Vrouw in rolstoel te water
gebeurd!: Haar rem stond niet op! Ze rolde zo weg!
aantal!: Eén! Er springt nu een man achteraan!
leeftijd: Oud, zeventig!
aanspreekbaar!: Ik zie haar niet meer! Alleen haar hoed!
ademt!: Dat weet ik niet!
letsel: Weet ik niet!
+afstand: Ik heb een reddingsboei!
+opvang: Mijn vriend zwaait op de brug!
waarmee: Op de kade!
= WO TS AMB PO
- Ze is boven water. Wij reanimeren.
~ Graag een tweede ambulance en een arts. => AMB2 MMT
* Bijna verdronken/WATER/IC/1/68-75
1 Ze leeft. De hoed hangt bij de redder aan de muur.
2 Ze ligt nog op de intensive care.
3 De riem hield haar vast onder water.

# afvoerkelder wateroverlast 2 m49 boos water weer=regen
> Het water komt de garage in en onze trafo staat daar! Een flat vol mensen!
? Water in kelder van flat bij stroomkast
gebeurd: De put kan het niet aan. Het stijgt elke tien minuten een trede.
binnen!: Zestig woningen boven. In de kelder is niemand.
gebouw!: Een flat van acht lagen.
gas!: Nee, wel stroom. Het zoemt.
aantal: Niemand gewond.
+afstand: Goed, niemand gaat naar beneden.
waarmee: In de hal.
= TS
x net
- Wij pompen. Het water staat vlak onder de kast.
^ De stroom is eruit gesprongen. Er zitten mensen in de lift. => TS3 OVD prio1
1 De pompen wonnen met drie centimeter verschil.
2 De flat zat een dag zonder stroom.
3 Er stond iemand in de kelder toen het vonkte.

# dakzwembad wateroverlast 2 v31 paniek water
> Het plafond bij ons hangt bol als een ballon! De bovenburen hebben een zwembad op zolder!
? Plafond bol door water van bovenburen
gebeurd: Een opblaasbad. Op zolder. Ik verzin dit niet.
binnen!: Ik en mijn kat. De buren zijn niet thuis.
gebouw!: Een bovenwoning uit 1920.
aantal: Niemand.
gas: Nee.
+buiten: Ik pak de kat en ga!
waarmee: In het portiek.
= TS
- Wij hevelen het bad leeg. Er zat duizend liter in.
^ De vloer is gezakt. Het pand kan instorten. => TS2 OVD PO HV prio1
1 De buren hebben nu een lidmaatschap van het zwembad.
2 Het plafond ligt op de bank.
3 De vloer kwam naar beneden.

# dakpannenschool storm 2 v44 gehaast wind weer=storm uur=8-16
@ bij de basisschool
> De dakpannen vliegen van onze school en over tien minuten gaat de bel!
? Dakpannen waaien van school
gebeurd: Er ligt er één in de zandbak, rechtop.
binnen!: Tweehonderd kinderen. Buiten staan de ouders al.
gebouw!: Een oude school met een steil dak.
aantal!: Er is nog niemand geraakt.
veilig: Wij blijven binnen.
+afstand: Ik stuur een bericht naar alle ouders: niet op het plein!
waarmee: Bij de voordeur, van binnen.
= TS PO
- Plein is afgezet. Kinderen gaan via de achterdeur.
^ De schoorsteen gaat ook. Hij hangt boven de uitgang. => HW OVD prio1
1 De hele school ging door de gymzaal naar huis.
2 Drie lokalen staan onder water.
3 Een vader werd geraakt.

# trampolinewind storm 3 m38 kalm wind weer=storm
@ op de weg
> Er waait een trampoline door de straat. Hij is nu voor de derde keer langsgekomen.
? Losse trampoline op straat
gebeurd: Hij kwam over het dak. Het was best mooi.
binnen!: Iedereen is binnen.
aantal!: Niemand geraakt. Eén auto wel.
gebouw: Hij ligt nu tegen een lantaarnpaal.
veilig: Ja.
+afstand: Ik ga hem niet pakken. Dat was wel mijn plan.
waarmee: Achter het raam.
= TS PO
- Trampoline ligt vast met een spanband.
1 Niemand in de straat gaf toe dat hij van hem was.
2 Vier auto's hebben een deuk.
3 Een fietser kreeg hem tegen zich aan.

# hooischud beklemd 1 v35 paniek wind maand=5-9
@ op het land
> Mijn vader zit met zijn arm in de balenpers! Hij hangt eraan!
? Man met arm in balenpers
gebeurd!: Er zat iets vast en hij greep erin! De motor is uit!
bekneld!: Ja, tot zijn schouder!
aanspreekbaar!: Ja! Hij zegt dat ik een zaag moet halen!
ademt: Ja!
letsel!: Er komt bloed uit de machine!
leeftijd: Eenenzestig!
aantal: Alleen hij!
+rustig: We halen geen zaag, papa!
+druk: Ik heb mijn riem om zijn arm!
+opvang: Mijn zoon staat aan de weg met de trekker!
waarmee: Naast de pers!
= HV TS AMB PO
- Wij halen de rollen uit elkaar. Dit duurt.
~ Graag een arts voor de pijn. => MMT
* Arm verbrijzeld/TRAUMA/TRAUMA/1/59-63
1 De arm zit er nog aan. Hij zwaait er weer mee, langzaam.
2 De arm was niet te redden.
3 Hij verloor te veel bloed.

# speelgrijper beklemd 3 v30 kalm feest uur=10-22
@ in de speelhal
> Mijn zoontje zit in de grijpautomaat. Hij is via het klepje naar binnen gekropen.
? Kind zit in grijpautomaat
gebeurd: Ik keek even op mijn telefoon. Nu zwaait hij vanaf de knuffels.
bekneld!: Hij kan er niet meer uit.
aanspreekbaar!: Ja, hij heeft de tijd van zijn leven.
ademt: Ja, er zitten gaatjes in.
letsel!: Nee.
leeftijd: Drie.
aantal: Eén kind en zestig knuffels.
+rustig: Ik wel, hij is al rustig.
waarmee: Voor de automaat.
= HV TS AMB PO
- De achterkant is open. Hij wil er niet uit.
1 Hij mocht één knuffel houden. Hij had er al drie in zijn trui.
2 Het duurde een uur, en toen moest hij plassen.
3 Hij kreeg het benauwd voordat de kast open was.

# trouwring beklemd 3 m45 bang stil
> Mijn vinger zit vast in het bestekmandje van de vaatwasser. En morgen ga ik trouwen.
? Vinger vast in vaatwasser
gebeurd: Ik wilde een vorkje pakken.
bekneld!: Ja, tot de knokkel.
aanspreekbaar!: Ja, helaas.
ademt: Ja.
letsel!: Hij is paars. Het is mijn ringvinger.
leeftijd: Vijfenveertig.
aantal: Alleen ik. Mijn verloofde lacht.
+rustig: Zeg dat tegen haar.
waarmee: Op de keukenvloer.
= HV TS AMB PO
- Met afwasmiddel en een zaagje is hij los.
* Vinger gekneusd/WOND/SEH/3/44-46/blijft
1 De ring paste, met een beetje duwen.
2 De ring hing op de bruiloft aan een kettinkje.
3 De vinger was te lang afgekneld.

# grindgat beklemd 1 m28 bang stil uur=6-18
@ op de bouwplaats
> Mijn collega staat tot zijn oksels in nat beton! Hij zakt nog!
? Man vast in nat beton
gebeurd!: Hij stapte achteruit, zo de put in!
bekneld!: Ja! Hij kan niets meer bewegen!
aanspreekbaar!: Ja, maar hij krijgt moeilijk adem!
ademt!: Kort! Het drukt op zijn borst!
letsel!: Zijn huid brandt, zegt hij!
leeftijd: Tweeëndertig!
aantal: Alleen hij!
+rustig: Ik houd zijn handen vast, plat op een plank!
+nietbewegen: Hij beweegt niet meer!
waarmee: Op mijn buik, op die plank!
= HV TS AMB PO
- Wij spuiten er water langs en trekken hem met banden.
^ Het wordt hard. Hij raakt buiten kennis. => HV2 MMT TS2
* Borst bekneld, huid verbrand/TRAUMA/TRAUMA/1/30-34
1 Zijn laarzen zitten er nog in. Er staat nu een gebouw op.
2 Zijn huid moest op drie plekken worden behandeld.
3 Het beton was sneller.

# schoolmelder oms 1 v41 kalm stil uur=8-16
@ bij de middelbare school
> Met de conciërge. Het brandalarm gaat en ik ruik echt iets op de tweede.
? Brandalarm op school, brandlucht
gebeurd: Lokaal 214. De techniekles had een soldeerbout.
binnen!: Achthonderd leerlingen. Ze lopen nu naar buiten.
rook!: Een beetje blauw, onder de deur door.
gebouw!: Vier lagen.
aantal: Niemand.
vuur: Achter de deur van 214, denk ik.
+buiten: De laatste klassen gaan nu.
+nietterug: Er wil er één terug voor zijn telefoon. Nee dus.
waarmee: Bij de fietsenstalling.
= TS
- Een kast smeult. Het wordt meer.
^ Het zit in het plafond van de hele gang. => TS2 HW OVD prio1
1 Achthonderd leerlingen hadden een lang vrij uur.
2 De tweede verdieping is een maand dicht.
3 Er zat nog een klas in het invalidentoilet te schuilen.

# moskeemelder oms 1 m55 gehaast stil uur=12-23
@ bij de moskee
> Ons brandalarm gaat, en er staan driehonderd mensen binnen voor het gebed.
? Brandalarm in volle moskee
gebeurd: Het kastje zegt: keuken. We koken daar voor vanavond.
binnen!: Driehonderd. De oudsten gaan eerst naar buiten.
rook!: Uit de keuken, ja. Het ruikt naar uien.
gebouw!: Twee zalen boven elkaar.
aantal: Niemand gewond.
vuur!: Er staat een grote pan. Ik zie een vlam.
+buiten: Rustig, iedereen pakt later zijn schoenen.
waarmee: Bij de ingang, tussen driehonderd paar schoenen.
= TS
- Pan is uit. De afzuiging rookt nog.
1 De brandweer bleef eten. Dat moest.
2 De keuken is zwart, de zaal ruikt naar rook.
3 De brand zat al in het kanaal.

# rokersmelder oms 1 v26 kalm stil uur=20-8
@ in het ziekenhuis
> Met de beveiliging van het ziekenhuis. Melder op afdeling 3. Een patiënt rookte op zijn kamer.
? Brandalarm ziekenhuis, patiënt rookte
gebeurd: Hij had zuurstof aan. Zijn kussen brandde even.
binnen!: Achttien patiënten op die gang, de helft kan niet lopen.
rook!: Er hangt rook in twee kamers.
gebouw!: Een ziekenhuis van zeven lagen.
aantal!: De patiënt heeft een verbrand gezicht. Onze arts is erbij.
vuur!: Uit, denken we. Met een blusdeken.
+buiten: De branddeuren zijn dicht. We schuiven de bedden naar de andere kant.
waarmee: Bij de lift op drie.
= TS
- Kussen is uit. Wij meten rook in het plafond.
^ Het smeult achter de wand, bij de zuurstofleiding. => TS3 HW OVD prio1
1 De patiënt is gestopt met roken. Eindelijk.
2 De afdeling is een week leeg.
3 De zuurstofleiding maakte er een steekvlam van.

# graafkabel kabel 1 m43 gehaast verkeer uur=7-18
@ op de weg
> Ik heb met mijn kraan een gasleiding geraakt! Het spuit tot boven de bomen!
? Gasleiding geraakt door graafmachine
gebeurd: Hij stond niet op de kaart! Ik zweer het!
gas!: Ja! Het blaast als een gek!
aantal!: Niemand gewond. Ik ben eruit gesprongen.
binnen!: Er staan twaalf huizen langs. Ik zie mensen voor het raam.
gebouw: Rijtjeshuizen.
rook: Nee, nog geen vuur.
+afstand: De motor draait nog! Moet ik terug? Nee? Goed!
+buiten: Mijn maat klopt aan bij de huizen.
waarmee: Honderd meter verder.
= TS
x net
- Het is een grote leiding. Wij halen de straat leeg.
^ Het gas is ontstoken door de motor. De kraan staat in brand. => TS4 OVD PO2 AMB
1 De kraan bleef heel, en de straat ook.
2 De hele wijk zat twee dagen zonder gas.
3 De gevels vatten vlam.

# waterstof kabel 2 v37 kalm verkeer uur=7-18
@ op de weg
> Wij hebben met boren een kabel geraakt. Er hangt nu een blauwe vonk boven de put.
? Stroomkabel geraakt bij boren
gebeurd: Er was een knal en de stoplichten zijn uit.
gas!: Nee, geen gas. Het ruikt naar onweer.
aantal!: Mijn collega heeft tintelende handen. Hij stond op rubber.
binnen: De winkels hebben geen licht meer.
gebouw: Een winkelstraat.
rook!: Een beetje, uit de put.
+afstand: Wij hebben linten gespannen.
waarmee: Bij onze bus.
= TS
x net
- Niemand mag bij de put.
~ Zijn hart moet worden nagekeken. Graag een ambulance. => AMB
* Stroom door het lichaam/HART/SEH/2/25-45
1 Zijn hart was in orde. De ijssalon deelde alles gratis uit.
2 De straat zat een dag zonder stroom.
3 Iemand stapte over het lint.

# geiser co 1 m24 verward stil
> Mijn vriendin is flauwgevallen onder de douche en ik voel me ook zo raar.
? Twee mensen onwel, mogelijk koolmonoxide
gebeurd: We wonen hier net. Er hangt zo'n oud geisertje.
aantal!: Zij en ik. En de hond slaapt ook wel heel diep.
klachten!: Hoofdpijn, misselijk. Mijn benen zijn van rubber.
aanspreekbaar!: Zij kreunt een beetje.
ademt!: Ja.
gas!: Ik ruik niks.
binnen: Beneden woont een oude man.
+buiten!: Ik trek haar aan haar armen mee. De deur is open.
waarmee: Op de galerij.
= TS AMB
- Heel hoge waarde. Ook bij de buurman.
^ De buurman ligt op de grond en reageert niet. => AMB3 TS2 MMT
* Koolmonoxide/INTOX/IC/1/22-26
* Koolmonoxide/INTOX/SEH/2/23-26
1 Alle drie leven ze nog. En de hond.
2 Zij heeft nog lang last van haar geheugen.
3 De buurman werd pas uren later gevonden.

# tentkachel co 1 v48 bang stil maand=10-4 uur=20-9
@ op het erf
> Mijn zoons slapen in een tent met een kacheltje. Ik krijg ze niet wakker!
? Kinderen niet wakker te krijgen in tent met kachel
gebeurd!: Ze wilden kamperen in de kou! In onze tuin!
aantal!: Twee!
klachten!: Ze zijn heel rood!
aanspreekbaar!: De oudste mompelt! De jongste niet!
ademt!: Ja, allebei!
gas: Een gaskacheltje!
+buiten!: Ik trek ze het gras op!
+opvang: Mijn man staat bij de weg!
waarmee: In de tuin!
= TS AMB
- Twee kinderen met koolmonoxide. De jongste is er slecht aan toe.
~ Wij hebben een tweede ambulance en een arts nodig. => AMB2 MMT
* Koolmonoxide/KIND/KIND/1/8-10
* Koolmonoxide/KIND/KIND/2/11-13
1 Ze waren na twee dagen weer thuis. De tent is verkocht.
2 De jongste moest drie keer in de druktank.
3 De jongste werd niet meer wakker.
`);
