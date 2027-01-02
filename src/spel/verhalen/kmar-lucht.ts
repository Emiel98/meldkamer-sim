/** Marechaussee op de luchthaven. */
import { lees } from './lees';

export const KMLUCHTREEKS = lees(`
# kmkofferhal kmbagage 1 v41 bang straat terrein=luchthaven
@ in de vertrekhal
> Er staat hier al een half uur een koffer en er hoort niemand bij!
? Onbeheerde koffer in de vertrekhal
gebeurd!: Een zwarte koffer, midden in de hal. We hebben drie keer omgeroepen.
aantal: Er is niemand gewond.
signalement!: Een man met een pet zette hem neer. Hij liep door.
binnen!: Er staan honderden mensen in de hal.
+afstand: Ik stuur iedereen naar de andere kant.
waarmee: Bij de incheckbalie.
= KM
- Wij zetten af en kijken wie erbij hoort.
^ Er steekt een draad uit de koffer. De hele hal moet leeg. => PO3 TS OVDP
1 Er zaten kaas en een eierwekker in. De eigenaar stond in de rij voor koffie.
2 De hal was twee uur dicht en zes vluchten vertrokken te laat.
3 Mensen renden in paniek naar buiten en er raakten er drie gewond.

# kmpilootdronk kmlucht 1 v36 fluister stil terrein=luchthaven
@ bij de gate
> Ik ben stewardess. Onze piloot ruikt naar drank en hij wil zo vertrekken.
? Piloot mogelijk dronken voor vertrek
gebeurd!: Hij praat raar en liet zijn koffie vallen.
dader!: Hij zit al in de cockpit.
aantal!: Er zitten 140 mensen aan boord.
hoelaat: Over een kwartier.
signalement: Grijs haar, zijn uniform hangt scheef.
+blijf: Ik blijf in het gangetje staan.
waarmee: Voor in het vliegtuig.
= KM
- Wij halen hem uit de cockpit voor een blaastest.
^ Hij heeft de cockpit op slot gedaan en start de motoren. => PO3 TS OVDP
v 1 Man van 52, wilde vliegen met drank op
1 Hij blies ruim te veel. Een andere piloot nam de vlucht over.
2 Het toestel was al van de gate weg. Een tankwagen moest de weg blokkeren.
3 Hij taxiede tegen een ander toestel aan. Acht mensen raakten gewond.

# kmbomgrap kmlucht 2 m29 kalm straat terrein=luchthaven
@ bij de veiligheidscontrole
> Een reiziger zegt dat er een bom in zijn tas zit. Volgens hem is het een grap.
? Reiziger maakt bomgrap bij de controle
gebeurd!: We vroegen of er vloeistof in zat. Toen zei hij: alleen een bom.
dader!: Hij staat hier nog. Hij lacht niet meer.
wapens!: Niets gezien. We raken de tas niet aan.
signalement: Een man met een roze zwemband om zijn nek.
+afstand: De rij gaat naar een andere poort.
waarmee: Bij poort vier.
= KM
- De man staat apart. Wij bekijken de tas.
^ Zijn vrienden beginnen te duwen en de rij wordt boos. => KM2 PO2 prio1
v 1 Man van 27, valse bommelding
1 Er zat zonnebrand in de tas. Zijn vrienden gingen zonder hem.
2 De controle lag een uur stil. Honderd mensen misten hun vlucht.
3 Er brak een duwpartij uit en een beveiliger liep een hersenschudding op.

# kmvechtgate kmlucht 1 v33 gehaast straat terrein=luchthaven
@ bij de gate
> Ze vechten bij de gate! Een hele groep mannen!
? Vechtpartij tussen reizigers bij de gate
gebeurd!: Het begon om een plek in de rij.
aantal!: Zes of zeven. Eén heeft een bloedneus.
wapens!: Iemand zwaait met een rolkoffer.
letsel: Een bloedneus en een blauw oog.
+afstand: Ik sta achter de balie.
waarmee: Achter de balie.
= KM
- Wij halen de groep uit elkaar.
^ Een tweede groep mengt zich erin. Ze gooien met paaltjes. => PO3 AMB
v 2 Man van 31, vechtpartij bij de gate matig=1
1 Iedereen vloog alsnog, met zes rijen ertussen.
2 Twee mannen bleven achter en de vlucht had drie uur vertraging.
3 Een man kreeg een paaltje tegen zijn hoofd en ligt in het ziekenhuis.

# kmdronkenboord kmlucht 2 v27 boos straat terrein=luchthaven
@ bij de slurf
> Er zit een dronken man in ons vliegtuig en hij wil er niet uit.
? Dronken passagier weigert uit te stappen
gebeurd!: Hij heeft iemand uitgescholden en zijn drankje over haar heen gegooid.
dader!: Rij veertien, aan het raam. Zijn gordel zit vast.
aantal: Alleen een vrouw met een natte trui.
wapens: Een plastic vorkje.
signalement: Een man van vijftig met een oranje hoed.
+rustig: Ik haal even adem.
waarmee: Voor in het toestel.
= KM
- Wij gaan aan boord en praten met hem.
^ Hij heeft een blikje opengescheurd en houdt het voor zich. => PO3 AMB prio1
v 1 Man van 50, weigerde het vliegtuig te verlaten
1 Hij liep mee toen bleek dat er in de hal nog een bar was. Die was dicht.
2 Het toestel vertrok een uur te laat.
3 Een steward heeft een diepe snee in zijn hand.

# kmslikker kmsmokkel 1 m44 gehaast stil terrein=luchthaven
@ in de aankomsthal
> Er is een reiziger in elkaar gezakt. Hij zegt dat hij bolletjes heeft geslikt!
? Reiziger onwel, heeft drugs geslikt
gebeurd!: Hij liep heel krom en toen viel hij.
aanspreekbaar!: Ja, maar hij zweet enorm.
ademt!: Snel.
leeftijd: Een jaar of dertig.
klachten!: Pijn in zijn buik.
+blijf: Ik blijf bij hem zitten.
waarmee: Naast hem, bij de bagageband.
= KM
- Hij zegt dat het er tachtig zijn. Dit is niet goed.
~ Graag een ambulance. => AMB
^ Er is er een opengegaan. Hij krijgt een aanval. => AMB2 MMT slechter:Vergiftigd door drugs in de buik
* Drugs in de buik/INTOX/IC/1/28-34
1 De artsen haalden alles eruit. Hij vertelde wie erachter zat.
2 Hij ligt op de intensive care. Van zijn baas weten we niets.
3 Hij overleefde het niet.

# kmgeldband kmsmokkel 3 v38 kalm stil terrein=luchthaven
@ bij de douane
> Wij hebben een man met heel veel contant geld in zijn onderbroek.
? Reiziger met verborgen contant geld
gebeurd!: Hij ritselde. We telden veertigduizend euro.
dader!: Hij zit in het kamertje.
signalement: Een ruime broek, nu wat minder ruim.
waarheen: Hij wilde naar Dubai.
wapens!: Nee.
waarmee: Naast het kamertje.
= KM
- Wij nemen de man en het geld over.
^ Zijn maat staat in de hal en probeert hem mee te nemen. => KM2 PO2 prio1
v 1 Man van 45, witwassen
1 Het geld kwam uit een hele reeks inbraken. Er zijn drie mensen opgepakt.
2 Zijn maat is ontkomen met een tweede koffer. De verdachte is aangehouden.
3 Het geld is terug bij de verkeerde.

# kmdronebaan kmlucht 1 m47 gehaast wind terrein=luchthaven
@ in de verkeerstoren
> Er vliegt een drone vlak bij de baan! Wij hebben alle vluchten stilgelegd!
? Drone bij de landingsbaan
gebeurd!: Hij hangt op vijftig meter hoogte, bij de kop van de baan.
aantal!: Er wachten vijf vliegtuigen in de lucht.
vlucht!: Hij zakt steeds achter de bosjes bij het hek.
signalement: Een grijze drone met een rood lampje.
waarmee: In de toren, ik zie alles.
= KM
- Wij rijden langs het hek op zoek naar de bestuurder.
^ Hij vliegt nu recht op een landend toestel af. => PO3 HEP TS
v 1 Jongen van 19, vloog met een drone bij de baan slecht=0
1 De jongen wilde een mooie foto. Die heeft hij, plus een boete.
2 Vijf vluchten zijn uitgeweken naar een ander vliegveld.
3 De drone raakte een motor. Het toestel haalde de baan maar net.

# kmhekklim kmlucht 1 v52 bang wind terrein=luchthaven
@ langs het buitenhek
> Er klimt iemand over het hek van het vliegveld!
? Persoon klimt over het hek van de luchthaven
gebeurd!: Hij gooide een jas over het prikkeldraad en nu is hij erover.
dader!: Hij rent richting de vliegtuigen.
signalement!: Een blauwe trui en geen jas meer.
wapens!: Hij heeft iets langs in zijn hand.
aantal: Eén man.
waarmee: Op het fietspad.
= KM
- Wij zijn op het platform en zoeken hem.
^ Hij zit onder een vliegtuig dat op het punt staat te vertrekken. => PO3 TS AMB
v 1 Man van 34, op verboden terrein slecht=0
1 Hij wilde zijn vriendin tegenhouden. Zij zat in een ander vliegtuig.
2 De baan was een uur dicht.
3 Hij kwam tegen een draaiende motor aan. Dat overleefde hij niet.

# kmlaser kmlucht 1 m55 kalm wind uur=20-6 terrein=luchthaven
@ in de verkeerstoren
> Een piloot meldt dat er iemand met een laser in zijn ogen schijnt.
? Laser gericht op landend vliegtuig
gebeurd!: Een groene straal, vanaf een parkeerplaats bij de baan.
aantal!: Al twee toestellen. De tweede piloot ziet vlekken.
vlucht: Hij staat er nog.
voertuig!: Er staat een witte auto met de deuren open.
waarmee: In de toren.
= KM
- Wij rijden met gedoofde lichten naar de parkeerplaats.
^ De piloot ziet niets meer en moet nu landen. => TS3 AMB2 OVD
v 1 Man van 22, scheen met een laser in een cockpit slecht=0
1 Hij wilde weten hoe ver zijn laser kwam. Tot aan het bureau dus.
2 De piloot kan een week niet vliegen.
3 Het toestel schoot van de baan. Er zijn elf gewonden.

# kmverstoptwiel kmmensen 1 m31 gehaast wind terrein=luchthaven
@ op het platform
> Er zit iemand bij het wiel van een vliegtuig dat net is geland!
? Verstekeling gevonden bij het landingsgestel
gebeurd!: Wij zetten blokken voor de wielen en zagen een schoen bewegen.
aantal!: Ik zie er één.
aanspreekbaar!: Een beetje. Hij is ijskoud.
ademt: Ja.
+nietbewegen: We hebben een jas over hem heen gelegd.
waarmee: Onder het toestel.
= KM2
- Hij leeft. Wij proberen met hem te praten.
~ Graag een ambulance. => AMB
^ Er ligt er nog een, bewusteloos. => AMB2 MMT TS
* Zwaar onderkoeld/KOUD/IC/1/18-22
1 Hij had elf uur bij min vijftig gezeten. Hij komt er helemaal bovenop.
2 Hij ligt in het ziekenhuis en mist een paar tenen.
3 De tweede is te laat gevonden.

# kmkindmee kmlucht 1 v35 paniek straat terrein=luchthaven
@ bij de paspoortcontrole
> Mijn ex staat hier met onze dochter en hij wil met haar het land uit!
? Vader wil kind zonder toestemming meenemen
gebeurd!: Ik zag de tickets op de computer. Ze gaan zo weg.
dader!: Hij staat in de rij voor de controle.
aantal: Mijn dochter. Ze is zes.
signalement!: Een groene jas. Zij heeft een rugzak met een eenhoorn.
hoelaat!: Over veertig minuten.
+rustig: Ik probeer het.
waarmee: Achter een pilaar.
= KM
- Wij zien de vader en het meisje.
^ Hij heeft ons gezien en rent met haar de hal in. => PO3 HG
v 1 Man van 39, onttrok een kind aan het gezag slecht=0
1 Het meisje is bij haar moeder. De eenhoorn ook.
2 Het duurde een uur voor ze gevonden was, op een toilet.
3 Hij is met haar ontkomen in een taxi.

# kmtaxiruzie kmlucht 3 m46 boos verkeer terrein=luchthaven
@ bij de taxistandplaats
> Er staan hier nepchauffeurs die onze klanten wegkapen!
? Illegale taxi's bij de aankomsthal
gebeurd!: Ze vragen honderd euro voor een ritje van tien.
dader!: Drie man, bij de draaideur.
voertuig!: Een zwarte bus zonder blauwe platen.
wapens: Nee, alleen een grote mond.
signalement: Zonnebrillen, binnen.
waarmee: Naast mijn taxi.
= KM
- Wij spreken de chauffeurs aan.
^ De echte chauffeurs hebben de bus klemgezet. Er wordt geslagen. => PO3 AMB prio1
1 De bus is meegenomen. De klant kreeg zijn honderd euro terug.
2 Twee nepchauffeurs reden weg met een klant achterin.
3 Een chauffeur is aangereden bij de vechtpartij.

# kmbrandpas kmlucht 2 v44 kalm stil terrein=luchthaven
@ bij de personeelsingang
> Er is iemand binnen met de pas van een collega. Maar die collega ligt ziek thuis.
? Onbekende met gestolen pas in beveiligd gebied
gebeurd!: Ik belde haar op. Haar pas is vorige week gestolen.
dader!: Hij is door de tweede deur gegaan.
signalement!: Een geel hesje en een pet.
wapens!: Hij had een gereedschapskist bij zich.
waarmee: Achter de camera's.
= KM
- Wij zoeken hem in de bagagekelder.
^ De kist staat open bij de band en hij is weg. => PO3 HG prio1
v 1 Man van 36, met gestolen pas in beveiligd gebied slecht=0
1 Hij stal parfum uit koffers. Zijn hesje rook erg lekker.
2 Alle passen moesten opnieuw worden gemaakt.
3 Hij is ontkomen. Wat hij kwam doen, weet niemand.

# kmkofferdief kmlucht 3 m63 boos straat terrein=luchthaven
@ bij bagageband drie
> Iemand liep zojuist met mijn koffer weg! Ik zag het gebeuren!
? Koffer gestolen van de bagageband
gebeurd!: Hij pakte hem en keek niet eens naar het labeltje.
signalement!: Een man met een beige jas.
vlucht!: Naar de uitgang, de trappen af.
aantal: Niemand gewond.
wapens: Nee.
waarmee: Bij de band.
= KM
- Wij kijken de camera's terug.
^ Hij heeft er vijf gestolen en duwt een vrouw opzij. => PO3 AMB prio1
v 1 Man van 41, stal koffers van de band slecht=0
1 De koffer is terug. De man had precies dezelfde thuis staan, vol andermans spullen.
2 De koffer lag leeg in een prullenbak.
3 Hij is ontkomen en de vrouw brak haar heup.

# kmpaniekgate kmlucht 2 v24 bang stil terrein=luchthaven
@ bij de gate
> Een man bij ons aan boord zegt dat hij het vliegtuig kapot gaat maken.
? Verwarde reiziger dreigt aan boord
gebeurd!: Hij hoort stemmen in de luchtroosters.
dader!: Hij loopt door het gangpad.
aantal!: Zestig mensen zitten er al in.
wapens!: Hij heeft een riem om zijn hand.
signalement: Een trainingspak en blote voeten.
+afstand: Wij blijven voorin.
waarmee: Voorin, bij de keuken.
= KM
- Wij laten eerst iedereen uitstappen.
^ Hij probeert de nooddeur open te krijgen. => PO3 AMB TS prio1
1 Hij is rustig meegegaan. Zijn zus haalt hem op.
2 De glijbaan ging open. Het toestel vliegt vandaag niet.
3 Hij viel uit de nooddeur en brak zijn rug.

# kmstoelriem kmlucht 3 v30 kalm straat terrein=luchthaven
@ bij de gate
> Een passagier slaat om zich heen omdat zijn tas niet mee mag.
? Boze reiziger om handbagage
gebeurd!: De tas is te groot. Hij heeft de meetbak omgegooid.
dader!: Hij staat in zijn onderhemd. Hij trekt alle kleren uit de tas over elkaar aan.
letsel: Mijn collega heeft de bak op haar voet.
wapens: Nee.
signalement!: Vier truien.
waarmee: Bij de balie.
= KM
- Wij praten met meneer. Hij heeft het warm.
^ Hij heeft mijn collega een duw gegeven en rent naar het toestel. => KM2 PO2 prio1
1 De tas ging mee, de man een dag later.
2 De vlucht vertrok een uur te laat.
3 Een medewerkster ligt met een gebroken voet in het ziekenhuis.

# kmpoederbrief kmbagage 1 m39 bang stil terrein=luchthaven
@ in de postkamer
> Er is een pakketje opengegaan en er kwam wit poeder uit!
? Wit poeder uit pakket in de postkamer
gebeurd!: Het viel van de band. Mijn collega kreeg het op zijn handen.
aantal!: Vier mensen in de kamer.
klachten!: Hij zegt dat zijn handen branden.
ademt: Ja.
+buiten: Wij gaan naar buiten en doen de deur dicht.
waarmee: Op de gang.
= KM
- Wij houden iedereen apart en zetten af.
~ Graag de brandweer en een ambulance. => TS AMB
^ Er zijn er nu drie onwel. => TS2 AMB2 OVD
1 Het was schuurmiddel voor een zwembad.
2 De postkamer blijft een week dicht.
3 Twee mannen hebben schade aan hun longen.

# kmpassterug kmgrens 3 v37 kalm stil terrein=luchthaven
@ bij de paspoortcontrole
> Er staat hier iemand die het land niet in mag. Hij wil niet terug.
? Reiziger geweigerd aan de grens
gebeurd!: Zijn visum is twee jaar oud.
dader!: Hij zit op de grond en houdt een paal vast.
aantal: Eén man.
wapens!: Nee.
signalement: Een net pak.
waarmee: Bij de balie.
= KM
- Wij gaan bij hem op de grond zitten en leggen het uit.
^ Hij bonst met zijn hoofd tegen de paal. => KM2 AMB prio1
1 Zijn neef in Zwolle had het verkeerd uitgelegd. Hij vliegt morgen terug.
2 Hij zit vast tot er een plek is op een vlucht.
3 Hij ligt met een zware hersenschudding in het ziekenhuis.

# kmtweepas kmpapier 3 v32 kalm stil terrein=luchthaven
@ bij de paspoortcontrole
> Ik heb een meneer met een paspoort waar een andere meneer op staat.
? Reiziger met paspoort van een ander
gebeurd!: Op de foto heeft hij een moedervlek. In het echt niet.
dader!: Hij staat voor me. Hij zegt dat hij hem heeft laten weghalen.
signalement: Een snor die er vers uitziet.
wapens!: Nee.
waarheen: Naar Canada.
waarmee: In het hokje.
= KM
- Wij nemen hem mee voor een controle.
^ De snor blijft liggen, de man rent de hal in. => PO3 HG prio1
v 1 Man van 29, reisde op het paspoort van een ander slecht=0
1 Het paspoort was gestolen in Lissabon. De snor was van lijm.
2 Hij gaf een derde naam op. Wie hij is, weten we nog niet.
3 Hij is ontkomen. De snor ligt bij het bewijs.

# kmheliaan kmlucht 1 m50 paniek wind terrein=luchthaven
@ op het platform
> Er is een trap tegen een vliegtuig gewaaid en er zaten mensen op!
? Vliegtuigtrap omgewaaid met mensen erop
gebeurd!: Door de wind. Hij ging zo om.
aantal!: Drie mensen lagen op de grond. Eén staat niet op.
aanspreekbaar!: Ja, ze praat.
ademt!: Ja.
letsel!: Haar been ligt raar.
leeftijd: Een jaar of zestig.
+nietbewegen: We laten haar liggen.
waarmee: Naast haar.
= KM
- Wij houden iedereen weg bij het toestel.
~ Graag een ambulance. => AMB
^ De trap schuift verder en er ligt iemand onder. => TS HV AMB3
* Been gebroken/TRAUMA/TRAUMA/2/58-63
1 Ze ging een maand later alsnog, met krukken en voorrang.
2 Ze is geopereerd en de vakantie is voorbij.
3 De tweede gewonde lag te lang onder de trap.

# kmtankauto kmlucht 1 m42 gehaast wind terrein=luchthaven
@ op het platform
> Er is een karretje tegen een vliegtuig gereden en er stroomt brandstof uit!
? Bagagewagen tegen vliegtuig, brandstof lekt
gebeurd!: De remmen deden het niet.
aantal!: De chauffeur heeft een buil. Er zitten nog mensen in het toestel.
binnen!: Zeker tachtig.
gas!: Het ruikt heel sterk.
+afstand: Wij gaan achteruit.
+buiten: Ze komen er aan de andere kant uit.
waarmee: Bij het bagageluik.
= KM
- Wij zetten het platform af en helpen met uitstappen.
~ Graag de brandweer. => TS
^ De brandstof vat vlam. => TS3 AMB2 OVD
1 Iedereen stond veilig in het gras. Het was alleen koud.
2 Het toestel is zwaar beschadigd.
3 Drie passagiers hebben brandwonden.

# kmvipfan kmlucht 2 v23 gehaast feest terrein=luchthaven
@ in de aankomsthal
> Er staan hier wel vijfhonderd gillende fans en die zanger komt er zo aan!
? Honderden fans in aankomsthal
gebeurd!: Iemand heeft zijn vluchtnummer op internet gezet.
aantal!: Vijfhonderd, en er komen er steeds meer bij.
binnen!: De hekjes liggen al om.
wapens: Alleen spandoeken en glitters.
+afstand: Ik sta op de roltrap.
waarmee: Op de roltrap.
= KM
- Wij maken een pad naar de zijdeur.
^ De voorsten worden platgedrukt tegen het glas. => PO3 AMB2 ME prio1
1 Hij zwaaide vanaf een balkon en ging weg via de keuken.
2 Zes meisjes vielen flauw.
3 Het glas brak. Er zijn twaalf gewonden.

# kmhondvrij kmlucht 2 m34 gehaast wind terrein=luchthaven
@ bij de vrachthal
> Er loopt een losgebroken hond op de landingsbaan!
? Losgebroken hond bij de landingsbaan
gebeurd!: Zijn kist ging open bij het uitladen.
aantal: Alleen de hond.
signalement!: Heel groot en heel snel.
vlucht!: Hij rent naar de kop van de baan.
veilig: Ja, ik zit in een karretje.
waarmee: In een karretje.
= KM
- Wij rijden er langzaam naartoe met een stuk worst.
^ Er zakt een toestel naar de baan en de hond staat stil. => KM2 PO2 TS prio1
1 De worst werkte. Hij heet Rex en hij is al in Madrid.
2 Drie toestellen moesten een extra rondje maken.
3 Een toestel moest hard remmen en raakte van de baan.

# kmbloempot kmsmokkel 2 v45 kalm stil terrein=luchthaven
@ in de vrachthal
> Er zit iets in deze lading bloemen wat geen bloem is.
? Verdachte pakketten in lading bloemen
gebeurd!: Onderin de dozen liggen blokken, met tape eromheen.
aantal!: We hebben er veertig geteld. Er zijn nog tachtig dozen.
dader!: De chauffeur die ze komt halen staat al buiten.
voertuig!: Een witte bestelbus.
wapens: Niet gezien.
waarmee: In het kantoor.
= KM
- Wij houden de chauffeur aan het praten.
^ Er rijden twee auto's het terrein op. Ze komen voor de lading. => PO3 HG AT prio1
v 1 Man van 33, haalde drugs op uit een lading bloemen slecht=0
1 Honderdtwintig kilo, en de rozen gingen naar een verzorgingshuis.
2 De chauffeur wist van niets. Dat zei hij acht keer.
3 De lading is meegenomen en een medewerker is geslagen.

# kmschildpad kmsmokkel 3 v51 kalm stil terrein=luchthaven
@ bij de bagagecontrole
> De scanner laat een koffer zien en de koffer beweegt.
? Levende dieren in koffer
gebeurd!: Er zitten sokken in, en in elke sok een schildpad.
aantal!: Zestig sokken.
dader!: Hij zegt dat hij de koffer voor een vriend draagt.
signalement: Zijn voeten zijn bloot.
wapens: Nee.
waarmee: Achter de scanner.
= KM
- De schildpadden leven. Wij praten met de eigenaar.
^ Een tweede man probeert zijn koffer terug te pakken. Hij wordt agressief. => KM2 PO2 prio1
v 1 Man van 48, smokkelde beschermde dieren
1 Alle zestig zitten in een opvang. Ze hebben nummers gekregen.
2 De tweede koffer is niet meer gevonden.
3 De helft van de dieren overleefde het niet.

# kmspuugles kmlucht 2 v40 kalm stil terrein=luchthaven
@ bij de gate
> Wij hebben een passagier die iemand heeft aangerand tijdens de vlucht.
? Aanranding aan boord van vliegtuig
gebeurd!: Een vrouw werd wakker van zijn hand. Een steward heeft hem apart gezet.
dader!: Hij zit achterin, met een steward ernaast.
aantal!: Eén vrouw. Ze zit bij mij.
letsel: Niets te zien. Ze trilt.
signalement: Een man van vijftig in een net hemd.
+rustig: Ik zeg dat ze hier veilig is.
waarmee: Voorin, naast haar.
= KM
- Wij halen eerst haar eruit en dan hem.
^ Haar broer heeft hem gevonden en slaat erop los. => KM2 PO3 AMB prio1
v 1 Man van 50, aanranding aan boord
1 Twee getuigen zagen alles. Zij krijgt hulp.
2 Er waren geen getuigen, maar wel een aangifte.
3 Er is zo gevochten dat er twee mensen in het ziekenhuis liggen.

# kmgebarsten kmlucht 1 m37 paniek straat terrein=luchthaven
@ in de vertrekhal
> Er rijdt een auto de vertrekhal in! Dwars door het glas!
? Auto door de gevel van de vertrekhal
gebeurd!: Hij kwam zo van de parkeerstrook af.
aantal!: Ik zie twee mensen liggen.
dader!: De bestuurder zit er nog in.
wapens!: Dat zie ik niet, zijn ruit zit vol barsten.
letsel: Er is veel glas.
+afstand: Wij rennen naar achteren.
waarmee: Achter de incheckbalies.
= KM
- Wij gaan op de auto af. De bestuurder beweegt.
~ Graag ambulances en de brandweer. => AMB2 TS
^ Er staan gasflessen op de achterbank. => PO3 AT TS2 OVDP
v 1 Man van 58, reed de vertrekhal in
1 Hij had een hartaanval gehad. Beide voetgangers mochten naar huis.
2 Er zijn vier gewonden en de hal is een week dicht.
3 Een van de reizigers is overleden.

# kmoudekogel kmbagage 2 v28 kalm stil terrein=luchthaven
@ bij de veiligheidscontrole
> Er zit een granaat in deze handbagage. Hij is oud, maar toch.
? Oude granaat in handbagage
gebeurd!: Hij zit in een sok, tussen de chocola.
dader!: Een meneer van zeventig. Hij heeft hem op een rommelmarkt gekocht.
aantal!: Er staan veertig mensen in de rij.
wapens: Alleen dit.
+afstand: Wij zijn allemaal achteruit gegaan.
waarmee: Achter een pilaar.
= KM
- Wij maken de controle leeg en laten hem liggen.
^ De pin blijkt eruit te zitten. => PO3 TS AMB OVDP prio1
1 Hij was leeg. De meneer mag hem niet terug.
2 De halve luchthaven was drie uur dicht.
3 In de drukte bij de uitgang raakten zeven mensen gewond.

# kmnepagent kmlucht 3 v66 verward straat terrein=luchthaven
@ in de aankomsthal
> Een agent heeft mijn geld meegenomen om te controleren of het echt is.
? Nepagent neemt geld van reiziger
gebeurd!: Hij had een pasje. Hij zou zo terugkomen.
aantal: Alleen ik.
signalement!: Een blauw overhemd en witte gympen.
vlucht!: De roltrap op.
wapens: Een zaklamp.
+rustig: Ja. Ik voel me zo dom.
waarmee: Op een bankje.
= KM
- Wij zoeken een man met witte gympen.
^ Hij is met een tweede slachtoffer bezig en trekt een mes. => PO3 AMB HG prio1
v 1 Man van 35, deed zich voor als agent slecht=0
1 Mevrouw kreeg alles terug, van een echte dit keer.
2 Het geld is op. De man zit vast.
3 Hij is ontkomen en een toerist is gestoken.

# kmspringnet kmlucht 1 v26 paniek straat terrein=luchthaven
@ bij de parkeergarage
> Er staat een vrouw op de rand van de parkeergarage, bovenop!
? Vrouw op dakrand van de parkeergarage
gebeurd!: Ze heeft haar schoenen uitgedaan. Ze kijkt alleen naar beneden.
aantal!: Eén vrouw.
aanspreekbaar!: Ze zegt niks terug.
leeftijd: Veertig, denk ik.
signalement: Een uniform van een luchtvaartmaatschappij.
+afstand: Ik blijf bij de trap en praat zachtjes.
waarmee: Bij de trap.
= KM
- Een van ons praat met haar. De rest houdt afstand.
^ Ze is over het hekje gestapt en houdt zich met één hand vast. => PO3 HW TS AMB
1 Ze pakte een hand. Ze krijgt hulp.
2 Ze viel op het net van de brandweer en heeft haar pols gebroken.
3 Ze is gevallen en overleden.

# kmbusplat kmlucht 1 m45 gehaast wind terrein=luchthaven
@ op het platform
> Er is een passagiersbus tegen een pilaar gereden en de deuren gaan niet open!
? Passagiersbus tegen pilaar op platform
gebeurd!: De chauffeur werd niet goed.
aantal!: Vijftig mensen binnen. De chauffeur hangt over het stuur.
aanspreekbaar!: De chauffeur niet.
ademt!: Ja, dat zie ik.
bekneld: Nee, maar ze kunnen er niet uit.
leeftijd: Hij is zestig.
+rustig: Ik roep dat er hulp komt.
waarmee: Buiten, voor de deur.
= KM
- Wij breken de achterdeur open.
~ Graag een ambulance voor de chauffeur. => AMB
^ Er komt rook uit de motor en de deur zit klem. => TS2 HV AMB2
* Beroerte/CVA/STROKE/1/59-61
1 De chauffeur was op tijd in het ziekenhuis. Hij praat alweer.
2 De chauffeur houdt een slappe arm.
3 Acht mensen ademden rook in.

# kmloverboy kmmensen 1 v29 fluister stil terrein=luchthaven
@ bij de vertrekhal
> Er zit hier een meisje op het toilet. Ze zegt dat ze niet mee wil met die man.
? Meisje vlucht voor begeleider, mogelijk mensenhandel
gebeurd!: Ze schreef het op een stuk papier. Hij heeft haar paspoort.
dader!: Hij staat voor de deur te wachten.
leeftijd!: Zestien. Ze zegt achttien, maar ze huilt als een kind.
signalement!: Een grote man met een leren jas.
wapens!: Dat weet ze niet.
+blijf: We zitten samen op slot.
waarmee: In het toilet.
= KM2
- Eén team spreekt de man aan, het andere haalt haar op.
^ Er is een tweede man. Ze trappen de deur van het toilet in. => PO3 HG AMB
v 1 Man van 37, mensenhandel slecht=0
1 Ze is veilig. In zijn telefoon stonden nog vier namen, en die zijn nu ook veilig.
2 Ze is veilig, maar durft niets te vertellen.
3 Hij is ontkomen met haar paspoort en haar telefoon.

# kmkistje kmmensen 1 m52 gehaast stil terrein=luchthaven
@ in de vrachthal
> Er wordt geklopt in een krat! Er zit iemand in!
? Geklop uit krat in de vrachthal
gebeurd!: Er staat keukenapparatuur op. Maar een oven klopt niet terug.
aantal!: Ik hoor er minstens twee.
aanspreekbaar!: Ze roepen iets.
ademt!: Er zitten heel kleine gaatjes in.
+rustig: Ik klop terug.
waarmee: Naast het krat.
= KM2
- Wij breken het krat open.
~ Graag een ambulance. => AMB
^ Er staan nog drie kratten en daar is het stil. => TS2 AMB3 MMT
1 Zes mensen, en ze leven alle zes.
2 Twee van hen liggen in het ziekenhuis.
3 In het laatste krat leefde niemand meer.

# kmhuisje kmlucht 2 v48 bang wind terrein=luchthaven
@ bij de spottersplek
> Er staan twee mannen het vliegveld te filmen. Ze schrijven alles op.
? Mannen filmen de beveiliging van het vliegveld
gebeurd!: Niet de vliegtuigen. Ze filmen het hek en de poort.
dader!: Ze staan bij een grijze auto.
signalement!: Twee mannen met rugzakken.
voertuig!: Grijs, met een buitenlands kenteken.
wapens!: Eén heeft een tang.
waarmee: Op een bankje, ik doe of ik foto's maak.
= KM
- Wij controleren de auto.
^ De auto rijdt weg en gaat dwars door de slagboom. => PO3 HEP HG prio1
v 2 Man van 30, bereidde een inbraak voor matig=1 slecht=0
1 In de auto lag een plattegrond van de vrachthal.
2 Een van de twee is ontkomen. De ander is aangehouden.
3 Ze zijn ontkomen. Een week later is de vrachthal leeggehaald.

# kmkraakgoud kmlucht 1 m43 paniek stil terrein=luchthaven
@ bij de vrachthal
> Er zijn mannen met een nepbusje van de politie! Ze laden kisten in!
? Overval op vrachthal met nagemaakt busje
gebeurd!: We zagen het aan de banden. Jullie hebben andere banden.
aantal!: Vier man. Ze hebben mijn collega vastgebonden.
wapens!: Eén heeft een geweer!
signalement!: Zwarte pakken met de verkeerde letters.
vlucht: Ze zijn nog aan het laden.
veilig!: Ik zit achter een pallet.
waarmee: Achter een pallet.
= KM
- Wij houden de uitgang in het oog en wachten op meer mensen.
^ Ze rijden door het hek en schieten naar achteren. => PO3 AT HEP AMB
v 4 Man van 40, gewapende overval op de vrachthal matig=2 slecht=0
1 Het busje zat vast in de modder, met het goud er nog in.
2 Twee overvallers zijn ontkomen, met één kist. De andere twee zijn aangehouden.
3 Ze zijn alle vier ontkomen en een beveiliger is neergeschoten.

# kmroltrap kmlucht 2 v55 gehaast straat terrein=luchthaven
@ bij de roltrap
> Er zijn mensen over elkaar gevallen op de roltrap! Er zit een tas klem!
? Mensen gevallen op de roltrap
gebeurd!: Een koffer kwam los en iedereen ging als domino's.
aantal!: Een man of acht. De meesten staan weer.
aanspreekbaar: Ja, ze klagen.
letsel!: Een mevrouw heeft een flinke snee in haar scheen.
leeftijd: Zeventig, zegt ze.
+druk: Ik druk er een sjaal op.
waarmee: Onderaan.
= KM
- De trap staat stil. Wij ruimen de koffers op.
~ Graag een ambulance. => AMB
^ Een kind zit met zijn jas in de trap. => TS HV AMB2 prio1
* Snee in scheenbeen/WOND/SEH/3/69-72
1 Acht hechtingen, en ze haalde haar vlucht.
2 De mevrouw bleef een nacht in het ziekenhuis.
3 Het kind is ernstig gewond aan zijn arm.

# kmgaslek kmlucht 1 v34 gehaast stil terrein=luchthaven
@ in de terminal
> Iedereen begint te hoesten! Er hangt iets in de lucht bij de winkels!
? Reizigers hoesten door onbekende stof
gebeurd!: Het prikt. Eerst twee mensen, en nu iedereen.
aantal!: Dertig, zeker.
klachten!: Tranende ogen en benauwd.
rook!: Je ziet niets.
+buiten: We lopen naar de deuren.
waarmee: Bij de uitgang.
= KM
- Wij ontruimen de terminal.
~ Graag de brandweer en een ambulance. => TS AMB
^ Er liggen mensen op de grond. Wij krijgen het ook benauwd. => TS3 AMB3 OVD
1 Een busje pepperspray in een handtas. De eigenares hoestte het hardst.
2 De terminal was vier uur dicht.
3 Vijf mensen met astma liggen in het ziekenhuis.

# kmvluchtveel kmlucht 2 m38 boos straat terrein=luchthaven
@ bij de servicebalie
> Onze vlucht is voor de derde keer geschrapt en nu klimmen ze over de balie!
? Boze menigte bij servicebalie
gebeurd!: We zitten hier al negentien uur. Er is alleen nog kauwgom.
aantal!: Een paar honderd mensen.
dader!: Niemand in het bijzonder. Iedereen is boos.
wapens: Ze gooien met koffiebekers.
letsel: Het meisje van de balie huilt.
veilig!: Ik ben zelf ook boos, maar ik gooi niet.
waarmee: Midden in de rij.
= KM
- Wij staan voor de balie en laten water halen.
^ Ze breken door naar het platform. => PO3 ME OVDP prio1
1 Er kwamen bedden, soep en een vliegtuig. In die volgorde.
2 De balie is vernield en drie mensen zijn aangehouden.
3 Mensen liepen op de baan. Er is iemand aangereden.

# kmtrouwpas kmpapier 3 m41 kalm stil terrein=luchthaven
@ bij de paspoortcontrole
> Een hele voetbalploeg reist op splinternieuwe paspoorten. Alleen kan er niemand voetballen.
? Groep met verdachte paspoorten
gebeurd!: Alle foto's zijn op dezelfde dag gemaakt, met dezelfde stropdas.
aantal!: Elf man en een trainer.
dader!: De trainer heeft alle paspoorten in zijn tas.
signalement: Trainingspakken met het prijsje eraan.
waarheen: Naar een toernooi dat niet bestaat.
waarmee: Achter de balie.
= KM
- Wij zetten de groep in een aparte ruimte.
^ De trainer is weg en de helft van het team ook. => PO3 HG prio1
v 1 Man van 44, regelde valse paspoorten slecht=0
1 De trainer verdiende tienduizend euro per speler.
2 Vier spelers zijn niet meer gevonden.
3 De trainer is ontkomen en de jongens zijn hun spaargeld kwijt.

# kmscooter kmlucht 2 m21 gehaast verkeer uur=18-4 terrein=luchthaven
@ in de tunnel
> Er rijden scooters door de tunnel van het vliegveld, tegen het verkeer in!
? Scooters rijden gevaarlijk in de tunnel
gebeurd!: Ze doen een wedstrijd. De bussen moeten uitwijken.
aantal!: Zes scooters.
signalement!: Zwarte helmen. Eén op een roze scooter.
voertuig!: Geen kentekens.
vlucht: Heen en weer.
waarmee: In de bus.
= KM
- Wij zetten de tunnel aan één kant af.
^ Een scooter is onder een bus gekomen. => PO3 AMB2 TS prio1
1 De roze scooter was van zijn oma. Zij kwam hem zelf ophalen.
2 Vijf zijn ontkomen, één niet.
3 Een jongen van zeventien is overleden.

# kmflesje kmlucht 3 v47 boos stil terrein=luchthaven
@ bij de belastingvrije winkel
> Er is een groep vrouwen die alle parfum uitprobeert en nu missen er dozen.
? Winkeldiefstal in de vertrekhal
gebeurd!: Ze houden mij bezig en achter mijn rug gaan de dozen weg.
aantal!: Vier. Er zijn dertig dozen weg.
dader!: Twee staan er nog. Ze ruiken nu naar alles.
signalement!: Eén heeft een kinderwagen zonder kind.
vlucht: Richting gate twaalf.
waarmee: Bij de kassa.
= KM
- Wij lopen naar gate twaalf.
^ Ze gooien flessen stuk en slaan de beveiliger. => KM2 PO2 AMB prio1
v 2 Vrouw van 26, winkeldiefstal in een groep matig=1 slecht=0
1 In de kinderwagen lagen dertig dozen parfum, netjes toegedekt.
2 Eén vrouw is ontkomen met de helft. De ander is aangehouden.
3 Ze zijn ontkomen en de beveiliger heeft glas in zijn oog.

# kmdiplotas kmsmokkel 3 m49 kalm stil terrein=luchthaven
@ bij de douane
> Deze meneer zegt dat hij diplomaat is en dat wij niet in zijn tas mogen kijken.
? Reiziger beroept zich op status als diplomaat
gebeurd!: Zijn land bestaat niet meer. Sinds 1992.
dader!: Hij wacht op zijn chauffeur. Hij heeft geen chauffeur.
signalement: Een sjerp.
wapens!: Hij heeft een sabel. Volgens hem hoort die erbij.
waarmee: Aan de balie.
= KM
- Wij bekijken eerst de sabel en dan de papieren.
^ Hij trekt de sabel en gaat achter de balie staan. => PO3 AMB prio1
v 1 Man van 61, valse papieren en een wapen
1 In de tas zaten twaalf horloges en een zelfgemaakte vlag.
2 Een douanier heeft een snee in zijn hand.
3 Een reiziger is geraakt en ligt in het ziekenhuis.

# kmdrukgolf kmlucht 1 m36 paniek wind terrein=luchthaven
@ op het platform
> Er is een band ontploft onder een vliegtuig! Er liggen twee monteurs!
? Vliegtuigband ontploft, monteurs gewond
gebeurd!: We verwisselden een wiel en het klapte uit elkaar!
aantal!: Twee man.
aanspreekbaar!: Eén wel. De ander kreunt alleen.
ademt!: Ja, allebei.
letsel!: Overal scherven, en zijn arm bloedt heel erg.
leeftijd: Dertig.
+druk!: Ik druk er een doek op!
waarmee: Ernaast.
= KM
- Wij drukken de wond af en houden het platform vrij.
~ Graag een ambulance. => AMB
^ Het toestel zakt naar één kant. Er ligt iemand vast. => HV TS2 AMB2 MMT slechter:Arm bekneld, veel bloedverlies
* Diepe wond aan arm/WOND/TRAUMA/1/29-31
1 Zijn arm is gered. Zijn collega bakt taart voor de afdeling.
2 Hij is twee keer geopereerd.
3 Hij is zijn arm kwijt.

# kmwarmtas kmbagage 1 m33 fluister stil terrein=luchthaven
@ bij de gate
> Er tikt iets in de tas onder mijn stoel en het is niet mijn tas.
? Tikkende tas onder stoel bij gate
gebeurd!: Een grijze sporttas. Hij tikt echt.
aantal!: Er zitten hier honderd mensen.
signalement!: Hier zat net een vrouw. Ze ging bellen en kwam niet terug.
wapens: Dat hoop ik niet.
+afstand: Ik loop heel langzaam weg.
waarmee: Tien meter verderop, achter een plant.
= KM
- Wij maken de gate leeg.
^ De tas begint te piepen, steeds sneller. => PO3 TS2 AMB OVDP
1 Een metronoom. De pianiste kwam terug met een broodje.
2 De gate was drie uur dicht en het concert ging niet door.
3 In het gedrang viel een man van de trap. Hij is zwaargewond.
`);
