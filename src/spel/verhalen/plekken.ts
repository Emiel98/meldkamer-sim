/** Bijzondere plekken: vliegveld, spoor, haven, kust, stadion, gevangenis en windmolen. */
import { lees } from './lees';

export const PLEKKENREEKS = lees(`
# sportvliegtuig zwaar 1 m52 gehaast wind uur=8-20
@ op het vliegveldje
> Er is een klein vliegtuigje naast de baan terechtgekomen! De neus zit in de grond!
? Sportvliegtuig naast de baan
gebeurd!: Hij kwam te laag aan en raakte het hek.
aantal!: Alleen de piloot. Hij hangt in zijn gordel.
aanspreekbaar!: Ja, hij zwaait met één arm.
ademt: Ja.
letsel: Zijn gezicht bloedt en zijn been zit raar.
gas: Er lekt benzine uit de vleugel. Het stinkt.
+afstand: We houden iedereen op vijftig meter.
+nietbewegen: Ik roep dat hij moet blijven zitten.
waarmee: Bij de hangaar.
= AMB PO
- De piloot is bij kennis. Wij halen hem voorzichtig uit de gordel.
^ De benzine heeft vlamgevat. Het toestel brandt. => TS prio1
* Been gebroken, hoofdwond/TRAUMA/TRAUMA/2/48-60
1 De piloot loopt met krukken en wil alweer vliegen.
2 De piloot is geopereerd aan zijn rug.
3 De piloot zat te lang vast in het toestel.

# landingsgestel brandgebouw 1 v44 kalm wind uur=7-22
@ op het vliegveld
> Met de verkeerstoren. Er komt een zakenvliegtuig aan met een wiel dat niet uitklapt.
? Vliegtuig landt met kapot landingsgestel
gebeurd!: Hij draait rondjes om brandstof kwijt te raken. Over tien minuten landt hij.
binnen!: Zes mensen aan boord, met de twee piloten erbij.
gas!: Nog vierhonderd liter kerosine.
gebouw: De terminal staat vlak naast de baan.
vuur: Nog niet. Er komen straks wel vonken.
+afstand: Het platform wordt nu leeggemaakt.
waarmee: In de toren.
= TS2 HW OVD AMB
- Wij staan klaar langs de baan. Hij komt nu binnen.
^ De vleugel raakte de grond en brandt. Er zitten nog mensen in. => TS3 AMB2 PO
1 Hij landde op zijn buik en iedereen liep zelf naar buiten.
2 Het toestel is uitgebrand, maar iedereen was er op tijd uit.
3 Twee passagiers zijn gewond geraakt door het vuur.

# bagageband beklemd 1 m31 paniek straat uur=5-23
@ op het vliegveld
> Een collega zit met zijn arm in de bagageband! Hij komt er niet uit!
? Medewerker met arm vast in bagageband
gebeurd!: Hij wilde een koffer lostrekken en toen greep de rol hem!
bekneld!: Ja, tot zijn elleboog!
aanspreekbaar: Ja, hij schreeuwt!
ademt: Ja!
letsel!: Zijn mouw is helemaal rood!
leeftijd: Zesentwintig!
veilig: Iemand heeft op de noodstop geslagen!
+nietbewegen: Niet trekken, nee! We houden hem vast!
+opvang: De beveiliging wacht bij poort vier!
waarmee: In de bagagekelder!
= HV TS AMB
- De band is stroomloos. Wij draaien de rol terug.
* Onderarm verbrijzeld/TRAUMA/TRAUMA/2/24-28
1 Zijn arm is gered. Hij werkt nu achter een balie.
2 Hij moest drie keer worden geopereerd.
3 Zijn arm kon niet meer worden gered.

# passagier hart 1 v29 kalm straat uur=6-23
@ op het vliegveld, bij de incheckbalie
> Een reiziger is niet goed geworden in de rij. Hij grijpt naar zijn borst.
? Reiziger met pijn op de borst
gebeurd: Hij stond een uur te wachten en moest toen ineens zitten.
aanspreekbaar!: Ja. Hij vraagt of hij zijn vlucht nog haalt.
ademt: Een beetje kort.
leeftijd!: Vierenzestig.
klachten!: Druk op zijn borst, en het trekt naar zijn kaak.
letsel: Hij zweet en hij is grauw.
+nietbewegen: Hij zit op een karretje, dat blijft zo.
+opvang: Een collega loopt mee vanaf de taxistrook.
waarmee: Naast hem, bij balie negen.
= AMB
- Dit is zijn hart. Hij gaat vandaag niet vliegen.
^ Hij is weggevallen. Wij reanimeren in de vertrekhal. => AMB2 PO slechter:Hartstilstand
< Hij is van het karretje gegleden! Hij doet niks meer!
* Hartinfarct/HART/HART/1/62-67
1 Hij werd dezelfde middag gedotterd. De vakantie is verzet.
2 Zijn hart is beschadigd, maar hij mag naar huis.
3 Hij overleed voordat er hulp was.

# drone verdacht 2 m46 gehaast wind uur=8-23
@ bij het vliegveld
> Met de verkeersleiding. Er vliegt een drone vlak naast onze baan. Het vliegverkeer ligt stil.
? Drone bij landingsbaan, vliegverkeer ligt stil
gebeurd: Een piloot zag hem op tweehonderd meter hoogte.
dader!: Wij denken dat hij vanaf de parkeerplaats wordt bestuurd.
signalement!: Iemand in een gele regenjas, met een kastje om zijn nek.
voertuig: Een busje met een ladder erop.
aantal: Eén drone, voor zover wij zien.
vlucht: Als hij weggaat, moet hij langs de rotonde.
waarmee: In de verkeerstoren.
= PO
- Bestuurder gevonden naast zijn busje. De drone staat aan de grond.
^ Er zijn er twee bij, en ze gaan er in een auto vandoor. => NH2 prio1
v 1 Man van 41, vloog met een drone bij een vliegveld slecht=0
1 Na een kwartier konden de vliegtuigen weer landen.
2 Drie vluchten moesten uitwijken naar een ander vliegveld.
3 De drone verdween, en het vliegveld lag twee uur stil.

# treinrook brandgebouw 1 v38 bang vuur uur=5-24
@ op het station
> De trein staat stil op het perron en er komt rook onder een wagon vandaan!
? Rook onder een volle trein
gebeurd!: Hij remde heel raar en toen begon het te stinken.
binnen!: De trein zit vol, het is spits. De deuren gaan nu open.
vuur!: Onder de derde wagon, bij de wielen. Ik zie nu ook vlammetjes.
rook: Bruin, en heel scherp.
gebouw: Het is een overdekt station.
aantal: Een paar mensen hoesten.
+afstand: Iedereen loopt naar de trap.
+buiten: Ja, we gaan het station uit.
waarmee: Op perron twee.
= TS2 OVD PO
- De trein is leeg en de stroom is eraf. Wij blussen onder de wagon.
^ De vloer van de wagon brandt door. Het station vult zich met rook. => TS3 HW AMB2
< Je ziet het perron niet meer! Er staan nog mensen boven aan de trap!
1 Alleen een remblok was verbrand. Na een uur reden de treinen weer.
2 Eén wagon is uitgebrand en het station bleef een dag dicht.
3 Er raakten tientallen mensen bevangen door de rook.

# treinpassagiers beklemd 2 v26 bang stil uur=6-24
@ bij het spoor
> Onze trein staat al twee uur stil en het is bloedheet. Er worden mensen niet goed.
? Trein gestrand, reizigers onwel door de hitte
gebeurd!: De bovenleiding is kapot. De airco doet niets meer.
binnen!: Zeker tweehonderd mensen. De ramen kunnen niet open.
aantal!: Bij mij liggen er twee op de grond.
klachten: Duizelig en misselijk. Er is een zwangere vrouw bij.
leeftijd: Van alles, ook baby's.
+rustig: Ik geef mijn water door.
nietterug: Er wilde iemand het spoor op. De conducteur houdt hem tegen.
waarmee: In het derde rijtuig.
= HV TS AMB PO
- Het spoor is veilig. Wij halen ze er met ladders uit.
* Bevangen door de hitte/INTERN/SEH/2/24-60
* Duizelig van de warmte/INTERN/SEH/3/20-70/blijft
1 Iedereen stond binnen een uur op het gras, met een flesje water.
2 Vijf reizigers moesten naar het ziekenhuis.
3 Mensen braken zelf een raam en liepen over het spoor.

# spoorloper verdacht 1 m58 gehaast verkeer
@ bij het spoor
> Met de machinist. Er lopen drie kinderen op de rails. Ik sta stil, maar er komt een trein van de andere kant.
? Kinderen op het spoor
gebeurd: Ze leggen stenen op de rails. Ik kon net op tijd remmen.
aantal!: Drie. Een jaar of elf, twaalf.
signalement!: Eén met een rode pet en twee met een fiets aan de hand.
vlucht!: Ze gaan richting het viaduct.
rijbaan: De verkeersleiding zet nu alles stil.
letsel: Nee, gelukkig niet.
+afstand: Ik blijf in mijn cabine, dat moet van de regels.
waarmee: In de cabine, bij kilometer veertien.
= PO
- Wij hebben ze bij het viaduct. Ze zijn erg geschrokken.
1 De ouders kwamen ze halen. De treinen reden na twintig minuten weer.
2 Het treinverkeer lag een uur stil.
3 Er waren meer kinderen. Er moest een tweede trein hard remmen.

# containerschip stof 1 m49 gehaast water
@ in de haven
> Er lekt een container op de kade. Er staat een oranje bord op en het sist.
? Container met gevaarlijke stof lekt in de haven
gebeurd!: De kraan liet hem een halve meter te vroeg los.
gas!: Er staat een vlam op het bord en het nummer negentienhonderdtweeënveertig. Kunstmest, zegt de computer.
aantal!: Twee collega's hebben last van hun ogen.
rook: Een witte damp, laag boven de grond.
gebouw!: Naast het kantoor. Verderop liggen woonboten.
vuur: Nog niet. Er staat wel een heftruck te draaien.
+afstand: Iedereen naar poort één!
waarmee: Bij poort één.
= TS OVD PO AMB
- Wij verkennen in gaspak. De heftruck is uitgezet.
^ De inhoud begint te smeulen. Wij willen de woonboten ontruimen. => TS2 NH2
* Damp in de ogen/INTOX/SEH/3/30-55/blijft
1 De container is afgedekt en in een lekbak gezet.
2 De haven bleef een dag dicht. Iedereen is nagekeken.
3 De damp trok over het water en maakte bewoners ziek.

# binnenschipper werk 1 v45 paniek water
@ in de haven
> Mijn man zit met zijn hand tussen de tros en de bolder! Zijn vingers zijn eraf!
? Schipper met hand tussen touw en bolder
gebeurd: Er kwam een ander schip langs en toen trok alles strak!
aanspreekbaar!: Ja, hij zit op het dek en hij rilt!
ademt: Ja!
letsel!: Drie vingers! Ik heb ze gevonden!
leeftijd: Achtenveertig!
bekneld: Nee, hij is los!
+druk: Ja, ik knijp er een handdoek omheen!
+nietbewegen: Hij blijft zitten!
+opvang: Onze zoon staat op de kade met een zaklamp!
waarmee: Op ons schip, aan steiger zes!
= AMB
- De bloeding is gestopt. De vingers gaan mee in een zak met ijs eromheen.
* Drie vingers afgerukt/TRAUMA/SEH/2/46-50
1 Twee van de drie vingers konden weer worden aangezet.
2 Hij mist drie vingers, maar vaart alweer.
3 Hij verloor te veel bloed op het dek.

# scheepsbrand brandgebouw 1 m55 paniek vuur
@ aan de kade
> Onze machinekamer staat in brand! We liggen midden tussen de andere schepen!
? Brand in machinekamer van binnenvaartschip
gebeurd: Er sprong een olieleiding en die spoot zo op de motor!
vuur!: Onder in het schip! De vlammen komen door het luik!
binnen!: Mijn matroos was beneden! Ik heb hem nog niet gezien!
gas!: Achttienduizend liter diesel! En er ligt een tankschip naast ons!
rook: Zwart, het hele achterschip zit dicht!
gebouw: Een schip van honderd meter!
+nietterug: Ik wil naar beneden! Goed, goed, ik blijf boven!
+buiten: We gaan van boord!
waarmee: Op de kade!
= TS2 OVD PO AMB
- De matroos zat voorin en is van boord. Wij zetten schuim in de machinekamer.
^ De buitenkant wordt gloeiend heet. Het tankschip ernaast moet weg. => TS3 HW NH2
1 Het schip bleef drijven en de lading is gered.
2 Het achterschip is uitgebrand. De haven lag een dag stil.
3 Het vuur sloeg over naar twee andere schepen.

# kitesurfer water 1 v33 paniek wind uur=9-21 maand=4-10
@ aan het strand
> Er wordt een kitesurfer de zee op getrokken! Hij krijgt zijn vlieger niet los!
? Kitesurfer in problemen op het water
gebeurd!: De wind draaide ineens! Hij sloeg eerst nog tegen een paal!
aantal!: Alleen hij!
aanspreekbaar: Ik zie dat hij zwaait!
ademt: Ja, hij beweegt nog!
signalement!: Een gele vlieger en een zwart pak!
vlucht: Hij drijft langs de strekdam!
+afstand: Mijn vriend wil erin springen! Nee, blijf hier!
+opvang: We rennen naar de opgang!
waarmee: Op het strand, bij de opgang!
= WO TS AMB
- De boot is bij hem. Hij hangt aan zijn plank.
* Onderkoeld, ribben gekneusd/WATER/SEH/2/24-34
1 Hij is uit het water met een paar gekneusde ribben.
2 Hij lag twee dagen in het ziekenhuis met water in zijn longen.
3 Hij werd pas na een uur gevonden.

# muistroom water 1 m41 paniek water uur=9-20 maand=5-9
@ aan het strand
> Er drijven vier kinderen af op zee! Ze zitten op een luchtbed!
? Luchtbed met kinderen drijft af
gebeurd!: Het ging heel hard! Eerst stonden ze nog en nu zijn het stipjes!
aantal!: Vier! Twee van mij en twee vriendjes!
leeftijd: Tussen de zes en de tien!
signalement!: Een roze luchtbed! Een flamingo!
vlucht: Recht van de kust af!
aanspreekbaar: Ze schreeuwen! Ik hoor ze niet meer!
+afstand: Mijn zwager is erachteraan gezwommen! Hij komt terug nu!
+rustig: Hoe dan!
waarmee: Bij de vloedlijn!
= WO TS AMB PO
- De boot heeft ze in zicht. Ze houden elkaar vast.
^ Eén kind is van het luchtbed gevallen. Er moeten meer mensen zoeken. => AMB2 WO2
< Ik tel er nog maar drie! Er is er eentje af!
* Onderkoeld en geschrokken/KOUD/KIND/3/6-10
1 Ze zijn alle vier terug. De flamingo is naar Engeland.
2 Drie waren er snel bij. De vierde ligt op de kinderafdeling.
3 Voor één kind kwam de boot te laat.

# strandwandelaar vermist 2 v61 bang wind uur=10-23
@ aan het strand
> Mijn broer zou een rondje lopen en het wordt vloed. Hij is er nog niet.
? Man niet terug van strandwandeling, het wordt vloed
gebeurd: Hij ging naar de zandplaat. Dat is drie uur geleden.
leeftijd!: Zeventig.
signalement!: Een groene muts en een verrekijker. Hij loopt met een stok.
klachten: Hij heeft een nieuwe heup.
vlucht!: Richting de vuurtoren.
aantal: Alleen hij.
+rustig: Ik zit bij de strandtent, met zijn thee.
waarmee: Bij de strandtent.
= PO
- Wij rijden over het strand. Er staat iemand op de zandplaat.
~ Hij staat aan alle kanten in het water. Graag een boot. => WO
1 Hij werd droog opgehaald en had zeehonden gezien.
2 Hij stond tot zijn middel in het water en was door en door koud.
3 Hij werd pas in de ochtend gevonden.

# turbine beklemd 1 m36 gehaast wind uur=7-19
@ bij de windmolen
> Mijn maat is onwel geworden in een windmolen. We zitten tachtig meter hoog.
? Monteur onwel boven in een windmolen
gebeurd!: We vervingen een lager en ineens zakte hij in elkaar.
aanspreekbaar!: Hij kreunt. Hij weet niet waar hij is.
ademt!: Ja, snel.
klachten: Hij had al de hele dag hoofdpijn.
leeftijd: Vijfendertig.
gebouw: Er is alleen een ladder. De lift is kapot.
letsel: Hij viel met zijn hoofd tegen de kast.
+nietbewegen: Ik heb hem vastgezet aan mijn eigen lijn.
+opvang: Er staat een collega beneden met een sleutel.
waarmee: Naast hem, in de kop van de molen.
= HV TS AMB
- Ons hoogteteam klimt nu omhoog. Hij komt aan de buitenkant naar beneden.
* Hersenschudding, onwel/NEURO/TRAUMA/2/33-37
1 Hij hing tien minuten aan een touw en weet er niets meer van.
2 Het duurde twee uur, maar hij is beneden.
3 De tocht naar beneden duurde te lang.

# molenbrand brandbuiten 2 v52 bang vuur
@ bij de windmolen
> De windmolen staat in brand! Er vallen brandende stukken naar beneden!
? Windmolen in brand
gebeurd: De bliksem sloeg in, denk ik. Of er is iets doorgebrand.
vuur!: Helemaal boven! Eén wiek brandt ook!
binnen!: Er stond gisteren een busje van een monteur. Nu niet.
gebouw!: Er staat een boerderij, een paar honderd meter verderop.
rook: Zwart, het waait over de snelweg.
+afstand: We gaan naar binnen, bij ons is het ver genoeg.
waarmee: Voor ons huis, aan de overkant van het veld.
= TS
- Daar kunnen wij niet bij. Wij houden de omgeving vrij en blussen wat naar beneden valt.
^ Een brandend stuk wiek ligt op het dak van de boerderij. => TS2 HW prio1
< Er is een stuk op de boerderij gevallen! Daar brandt het nu ook!
1 De molen brandde vanzelf uit. Verder is er niets beschadigd.
2 Er is een schuur verloren gegaan.
3 De boerderij is afgebrand.

# tribune meer 1 m35 paniek feest uur=14-23
@ bij het stadion
> Er is een hek omgevallen op de tribune! Er liggen allemaal mensen over elkaar!
? Hek omgevallen op volle tribune
gebeurd!: Na de goal rende iedereen naar voren en toen brak het hek af!
aantal!: Vijftien, misschien twintig! Ze liggen op een hoop!
letsel!: Iemand heeft een bot dat uitsteekt! Er bloeden mensen!
aanspreekbaar: De meesten wel! Eentje onderop niet!
bekneld: Er liggen mensen onder het hek!
ademt: Hij onderop ademt heel licht!
+afstand: We trekken de mensen van achteren weg!
+opvang: De beveiliging doet de zuidpoort open!
waarmee: Vak G, onderaan!
= AMB2 OVDG TS PO
- Wij tellen veertien gewonden. Eén is er slecht aan toe.
^ De menigte dringt aan de andere kant naar buiten. Daar vallen ook gewonden. => AMB3 NH3
* Borst samengedrukt/TRAUMA/TRAUMA/1/19-35
* Been gebroken/BOT/SEH/2/18-45
* Kneuzingen/WOND/SEH/3/16-50/blijft
1 Iedereen overleefde het. De wedstrijd is een week later uitgespeeld.
2 Vier supporters liggen nog in het ziekenhuis.
3 Er viel een dode in het gedrang.

# fakkels brandbuiten 2 v30 gehaast feest uur=14-23
@ bij het stadion
> Supporters gooien fakkels en nu brandt er een spandoek en een rij stoelen!
? Stoelen in brand op de tribune
gebeurd: Het hoorde bij een actie. Maar het doek vloog in brand.
vuur!: Rij twaalf tot vijftien, plastic stoelen!
binnen!: Er zitten achthonderd man in dit vak!
rook: Heel dik en zwart!
gas: Er rollen nog fakkels onder de stoelen.
aantal: Ik zie iemand met een verbrande arm.
+buiten: De hekken naar het veld gaan open!
+afstand: Ja, iedereen loopt weg van het vuur!
waarmee: Op het veld, bij de cornervlag!
= TS
- Het vak is leeg. Wij blussen de stoelen.
^ Het dak boven de tribune smeult. Wij moeten naar boven. => TS2 HW prio1
< Het dak vat vlam! Er druipt brandend plastic naar beneden!
1 Er is een rij stoelen weg. De wedstrijd ging later verder.
2 De halve tribune is dicht voor de rest van het seizoen.
3 Er raakten tientallen mensen gewond door de rook.

# celbrand brandgebouw 1 m43 gehaast vuur
@ bij de gevangenis
> Met de gevangenis. Een gedetineerde heeft zijn cel in brand gestoken.
? Brand in een cel
gebeurd!: Hij stak zijn matras aan. De deur kon eerst niet open door de hitte.
binnen!: Op deze gang zitten tweeëntwintig man. We brengen ze naar de luchtplaats.
vuur!: Cel veertien, op de eerste verdieping.
rook: De hele gang staat vol, je ziet geen hand.
gebouw: Beton met stalen deuren. Eén trappenhuis.
aantal: De man zelf, en een bewaker die rook binnenkreeg.
letsel: Hij heeft brandwonden aan zijn armen.
+buiten: Dat gaat per vier. We moeten ze ook bewaken.
+nietterug: Mijn mensen gaan er niet meer in.
waarmee: In de centrale post.
= TS2 HW AMB PO
- De cel is uit. Wij zuigen de rook van de gang.
* Brandwonden aan de armen/BRAND/SEH/2/25-45
* Rook ingeademd/ROOK/SEH/3/28-55/blijft
1 Iedereen zit weer achter slot en grendel, twee gangen verderop.
2 De vleugel is onbewoonbaar. De gedetineerden zijn verhuisd.
3 Niet iedereen kon op tijd van de gang worden gehaald.

# celopstand groep 1 v39 gehaast stil
@ bij de gevangenis
> Er is onrust op een afdeling. Dertig man weigert terug te gaan naar de cel.
? Gedetineerden weigeren terug te gaan naar hun cel
gebeurd!: Het begon over het eten. Nu gooien ze met stoelen en een biljart.
aantal!: Dertig gedetineerden. Vijf collega's staan achter een hek.
wapens!: Keuen en tafelpoten. Iemand heeft iets scherps gemaakt.
letsel: Eén collega heeft een klap op zijn hoofd gehad.
dader: Ze staan in de recreatiezaal.
binnen: Er zit nog een lerares in het lokaal ernaast. De deur is op slot.
+afstand: Wij gaan er niet meer in zonder jullie.
waarmee: In de meldkamer van de gevangenis.
= NH3
- Wij staan bij het hek. De directeur praat met ze.
^ Er is brand gesticht in de zaal. Wij halen de lerares eruit. => NH4 TS prio1
1 Na een uur praten liep iedereen terug naar zijn cel.
2 De zaal is gesloopt. Twee bewakers zitten thuis.
3 De opstand sloeg over naar een tweede afdeling.

# achtbaan beklemd 2 v27 bang feest uur=10-22 maand=3-11
@ in het pretpark
> De achtbaan staat stil, helemaal bovenaan. Er zitten mensen in, met hun hoofd naar beneden.
? Achtbaan gestopt op hoogte met mensen erin
gebeurd!: Hij ging omhoog en toen klonk er een knal.
aantal!: Zestien mensen. Ook kinderen.
gebouw!: Dertig meter hoog. Er is een smalle trap langs de baan.
klachten: Er roept iemand dat hij niet goed wordt.
bekneld: De beugels gaan niet open. Dat is maar goed ook.
aanspreekbaar: Ja, ze gillen.
+rustig: We praten met ze door de microfoon.
+opvang: De parkwacht rijdt voor jullie uit.
waarmee: In het bedieningshok.
= HV TS AMB
- Wij klimmen naar boven. De eerste vier zijn eruit.
^ Er is een vrouw buiten kennis geraakt. Zij moet er als eerste uit. => HW AMB2 prio1
* Bevangen, flauwgevallen/INTERN/SEH/2/20-45
1 Na een uur stond iedereen op de grond. Ze kregen een gratis kaartje.
2 Drie mensen zijn nagekeken in het ziekenhuis.
3 Een man werd onwel en kreeg te laat hulp.

# botsauto val 2 m29 kalm feest uur=12-24
@ op de kermis
> Een meisje heeft haar mond kapot gestoten in de botsauto's. Er liggen tanden op de vloer.
? Mond kapot in botsauto
gebeurd: Ze zat zonder gordel en kreeg een klap van achteren.
aanspreekbaar!: Ja, ze huilt en ze knikt.
ademt: Ja, door haar neus.
letsel!: Haar lip is open en ze mist twee voortanden.
leeftijd: Elf.
+druk: Ze bijt op een theedoek.
+opvang: Ik zet het muziekje uit en doe de lampen aan.
klachten: Ze is een beetje duizelig.
waarmee: Bij de kassa.
= AMB
- De tanden zitten in een bekertje melk. Wij nemen haar mee.
* Tanden uit de mond, lip open/WOND/KIND/3/10-12
1 De tandarts zette beide tanden terug.
2 Eén tand kon worden gered.
3 De tanden waren kwijt toen er hulp kwam.

# reuzenrad onwel 1 v54 bang feest uur=12-24
@ op de kermis
> Mijn moeder krijgt iets in het reuzenrad. Wij zitten bovenin en hij staat stil!
? Vrouw onwel in reuzenrad
gebeurd!: Haar hoofd viel opzij en ze praat niet meer.
aanspreekbaar!: Nee, ze kijkt dwars door mij heen.
ademt!: Ja, maar heel licht.
leeftijd: Negenenzeventig.
klachten: Ze heeft suikerziekte en ze heeft niet gegeten.
letsel: Nee.
gebouw: Bovenin, een meter of twintig hoog.
+rustig: Ik houd haar vast.
+opvang: Ik zwaai naar de man beneden. Hij snapt me!
waarmee: Naast haar in het bakje.
= AMB
- Het rad draait weer en zij is beneden. Haar suiker is veel te laag.
* Veel te lage bloedsuiker/INTERN/SEH/2/77-82
1 Na een infuus was ze er weer, en ze wilde nog een suikerspin.
2 Ze moest een nacht blijven.
3 Ze lag te lang zonder hulp boven in het rad.

# tunnelbrand brandauto 1 m47 paniek verkeer
@ in de tunnel
> Er staat een auto in brand in de tunnel! Iedereen staat vast!
? Auto in brand in een tunnel
gebeurd: Er kwam rook uit de motorkap en hij kon niet verder!
binnen!: De bestuurder is eruit! Maar er staan honderd auto's achter!
rook!: Het trekt onze kant op! Je ziet de lampen niet meer!
vuur: De hele voorkant!
gas: Het is een gewone auto, benzine!
rijbaan!: Alles staat stil, wij kunnen niet voor- of achteruit!
aantal: Er hoesten mensen!
+buiten: We lopen naar de groene deur!
+afstand: Iedereen loopt weg van het vuur!
waarmee: Bij de vluchtdeur!
= TS PO
- De ventilatoren blazen de rook weg. Wij blussen vanaf de goede kant.
^ Een tweede auto staat in brand. Er zijn nog mensen in de tunnel. => TS2 AMB2 OVD
< Er brandt nu nog een auto! Ik krijg bijna geen lucht!
1 Iedereen liep door de vluchtdeur naar buiten.
2 De tunnel is een week dicht. Zes mensen ademden rook in.
3 De rook haalde de mensen in de file in.

# hotelgang brandgebouw 1 v41 paniek vuur
@ in het hotel
> Er staat een hotelkamer in brand! Het alarm gaat, maar niet iedereen komt naar buiten!
? Brand in hotelkamer
gebeurd: Er was iemand aan het roken in bed, denk ik!
binnen!: Er zijn zestig kamers en ik mis er zeker tien!
vuur!: Kamer driehonderdacht! De deur staat open, dus het zit al op de gang!
rook: Grijs, tot in het trappenhuis!
gebouw!: Vijf verdiepingen! Oud pand met tapijt op de trap!
gas: De keuken is beneden, daar is het nog goed!
aantal: Een man is van de brandtrap gevallen!
letsel: Zijn enkel!
+buiten: Iedereen naar het plein!
+nietterug: Nee mevrouw, uw koffer blijft staan!
waarmee: Op straat, met de gastenlijst!
= TS2 HW OVD AMB PO
- Wij gaan kamer voor kamer. Er staan mensen op een balkon.
^ Het vuur zit in het trappenhuis. Er zitten twaalf gasten vast op de vijfde. => TS4 HW2 AMB2
< Er staan mensen voor het raam te zwaaien! De trap brandt!
* Rook ingeademd/ROOK/SEH/2/30-60
* Enkel gebroken/BOT/SEH/3/35-55
1 Alle gasten zijn eruit. Ze slapen in een hotel aan de overkant.
2 De bovenste verdiepingen zijn verloren. Vijf gasten liggen in het ziekenhuis.
3 Twee gasten werden niet op tijd gevonden.

# kerktoren brandgebouw 1 m64 paniek vuur
@ bij de kerk
> De kerk staat in brand! De toren! Er wordt aan het dak gewerkt!
? Kerktoren in brand tijdens dakwerk
gebeurd!: Er waren dakdekkers met een brander. Die zijn hard naar beneden gekomen.
vuur!: Onder de spits, tussen het oude hout!
binnen!: Het orgel werd gestemd. De organist is eruit, geloof ik.
rook: Geel, het komt door alle kieren!
gebouw: Driehonderd jaar oud, met huizen eromheen!
gas: Er staan nog gasflessen op de steiger!
aantal: Niemand gewond.
+afstand: We zetten het kerkplein leeg!
+nietterug: De koster wil het zilver halen. Nee, Gerrit!
waarmee: Voor het café, aan de overkant.
= TS2 HW OVD PO
- De gasflessen zijn van de steiger. Wij spuiten vanaf de hoogwerker.
^ De spits staat scheef. Wij zetten de straten eromheen leeg. => TS3 NH3
< De spits gaat om! Er wonen mensen onder!
1 De toren is beschadigd, de kerk staat er nog. De klok luidde om zes uur.
2 De spits is verloren. De rest is gered.
3 De toren viel op twee huizen.

# museumalarm oms 1 v36 kalm stil
@ in het museum
> Met de receptie van het museum. Ons brandalarm gaat af.
? Brandalarm in museum
gebeurd: Het paneel zegt depot twee, in de kelder. Ik ruik niets.
rook!: Ik zie niets op de camera, maar het beeld is wel wazig.
binnen!: Er zijn nog veertig bezoekers. Ze gaan nu naar buiten.
gebouw: Een oud pakhuis. In de kelder liggen schilderijen.
vuur: Nee, ik zie geen vuur.
+nietterug: Er gaat niemand meer naar beneden.
+buiten: We staan op de stoep.
waarmee: Bij de voordeur.
= TS
- Het is een ontvochtiger die doorbrandde. Wij halen de stekker eruit.
^ De kabelgoot boven de schilderijen brandt. Wij moeten alles naar buiten dragen. => TS2 OVD
1 Alles hangt er nog. Er is één ontvochtiger minder.
2 Vier schilderijen hebben roetschade.
3 Een deel van het depot is verloren.

# bibliotheek onwel 2 m62 kalm stil uur=10-20
@ in de bibliotheek
> Er zit een man in de leeshoek die niet wakker wordt. Hij zit er al sinds vanochtend.
? Man niet wakker te krijgen in bibliotheek
gebeurd: We gaan zo dicht. Ik tikte op zijn schouder, maar hij zakte opzij.
aanspreekbaar!: Hij mompelt iets en dan is hij weer weg.
ademt!: Ja, rustig. Hij ruikt naar appels, gek genoeg.
leeftijd: Rond de vijftig.
klachten!: Er zit een pompje op zijn buik.
letsel: Nee.
+nietbewegen: We hebben twee stoelen tegen elkaar geschoven.
+opvang: De voordeur blijft open.
waarmee: Bij de kranten.
= AMB
- Zijn suiker is torenhoog. Het pompje is leeg.
^ Hij wordt niet meer wakker en ademt heel diep. => AMB2 prio1 slechter:Coma door hoge bloedsuiker
* Veel te hoge bloedsuiker/INTERN/SEH/2/46-56
1 Hij is weer de oude. Zijn boek kreeg een week extra.
2 Hij lag drie dagen in het ziekenhuis.
3 Hij raakte in coma tussen de tijdschriften.

# supermarktdief diefstal 2 v32 kalm straat uur=8-22
@ bij de supermarkt
> Wij hebben iemand vast met een kinderwagen vol vlees. Er zit geen kind in.
? Winkeldief met kinderwagen vol vlees
gebeurd: Er lag een dekentje overheen. Mijn collega wilde naar de baby kijken.
dader!: Ja, ze zit in de kantine. Ze eet onze koekjes op.
wapens!: We vonden een tangetje om beveiliging mee los te knippen.
signalement: Een vrouw met een lange jas en een bril zonder glazen.
aantal: Alleen zij. Er stond een man buiten, die is weg.
vlucht: Hij ging naar de parkeerplaats.
+rustig: Ze is rustig. Ze wil alleen haar vlees terug.
waarmee: In de kantine.
= PO
- Negen kilo biefstuk. Mevrouw gaat mee.
v 1 Vrouw van 37, diefstal van vlees
1 Het vlees ging terug in de koeling. De kinderwagen was ook gestolen.
2 Het vlees moest worden weggegooid.
3 Ze liep weg toen de bewaker even niet keek.

# winkelcentrum stof 2 m27 bang straat uur=10-21
@ in het winkelcentrum
> Er hangt een vreemde lucht en iedereen begint te hoesten. Mijn ogen prikken.
? Mensen hoesten door onbekende lucht in winkelcentrum
gebeurd!: Twee jongens lachten heel hard en renden weg. Toen begon het.
gas!: Het prikt in mijn keel. Pepperspray, denk ik. Of iets ergers.
aantal!: Een man of twintig. Een oude vrouw is heel benauwd.
binnen: Het is hartstikke druk, het is koopavond.
signalement: Zwarte jassen en sneakers.
letsel: Tranende ogen en hoesten.
+buiten: We gaan naar buiten, door de grote deur.
+afstand: Ja, ik houd mijn sjaal voor mijn mond.
waarmee: Bij de fontein.
= TS PO AMB
- Het is pepperspray. Wij zetten alles open en spoelen ogen.
* Benauwd door pepperspray/LONG/SEH/2/68-80
* Tranende ogen/INTOX/SEH/3/16-50/blijft
1 Na een halfuur waren de winkels weer open. De jongens stonden op beeld.
2 Drie mensen moesten naar het ziekenhuis.
3 In de paniek werden mensen onder de voet gelopen.

# asielbrand brandgebouw 1 v35 gehaast vuur
@ bij de opvang
> Er is brand in een slaapgebouw van de opvang! Er wonen hier veel gezinnen!
? Brand in slaapgebouw met gezinnen
gebeurd: Er stond een kookplaatje op een kamer, dat mag niet eens!
binnen!: Honderdtwintig bewoners! We tellen ze per gang!
vuur!: Kamer elf, begane grond! Het raam is eruit!
rook: Het trekt naar de gang met de kinderkamers!
gebouw!: Houten units, aan elkaar vast!
gas: Nee, alles is hier elektrisch!
aantal: Een vader heeft zijn handen verbrand!
letsel: Blaren op allebei zijn handen!
+buiten: Ja, naar de eetzaal!
+nietterug: Er wil iemand terug voor papieren. Nee!
waarmee: Bij de slagboom!
= TS2 OVD AMB PO
- Alle gezinnen zijn eruit. Wij halen de units ertussen weg.
^ Het vuur loopt onder het dak door naar het volgende blok. => TS4 HW2
< Het blok ernaast begint nu ook te branden!
* Handen verbrand/BRAND/SEH/2/30-42
1 Eén blok is weg. Iedereen heeft een bed voor de nacht.
2 Twee blokken zijn afgebrand. De gezinnen zijn verspreid.
3 Er werd een kind gemist, en dat bleek te laat.

# dierentuin dierlos 1 m38 gehaast straat uur=9-19
@ in de dierentuin
> Er is een wolf uit zijn verblijf. Het park is vol met schoolklassen.
? Wolf ontsnapt in dierentuin
gebeurd!: Er is een boom op het hek gewaaid en toen liep hij eruit.
aantal!: Eén wolf, de rest is binnen.
vlucht!: Hij loopt bij de speeltuin. Hij is zelf ook bang.
signalement: Grijs, met een wit gezicht. Hij heet Boris.
binnen: Zevenhonderd bezoekers. We sturen ze de gebouwen in.
letsel: Nog niemand.
+afstand: Alleen onze verzorgers mogen in de buurt komen.
waarmee: Bij het apenhuis.
= PO
x dier
- Alle bezoekers zijn binnen. De dierenarts maakt een verdoving klaar.
^ Hij is over het buitenhek en loopt nu op straat. => NH3
1 Boris sliep twee uur en werd wakker in zijn eigen hok.
2 Hij werd een kilometer verderop gevangen, in een voortuin.
3 De wolf moest worden doodgeschoten.

# begraafplaats vernieling 3 v66 boos stil uur=7-22
@ op de begraafplaats
> Er zijn jongens grafstenen aan het omduwen! Het graf van mijn man is kapot!
? Jongeren vernielen grafstenen
gebeurd: Ik bracht bloemen en toen hoorde ik het vallen. Het is schandalig!
dader!: Ja, ze zijn nog bezig, achteraan!
signalement!: Vier jongens. Eén met een groene capuchon.
aantal: Vier. Er liggen al zes stenen om.
vlucht: Er zit een gat in de heg, daar kwamen ze ook binnen.
letsel: Nee, alleen verdriet.
+afstand: Ik wilde erop af met mijn gieter.
waarmee: Bij de ingang, op een bankje.
= PO
- Twee aangehouden bij de heg. Hun ouders worden gebeld.
v 1 Jongen van 15, vernieling op een begraafplaats slecht=0
1 De jongens zetten de stenen zelf weer rechtop, met de beheerder ernaast.
2 Twee zijn er gepakt. De schade is groot.
3 Ze waren door de heg verdwenen.
`);
