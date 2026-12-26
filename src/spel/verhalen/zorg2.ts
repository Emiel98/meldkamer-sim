/** Tweede reeks voor de ambulance. */
import { lees } from './lees';

export const ZORGREEKS2 = lees(`
# padelrea reanimatie 1 v43 paniek stil uur=9-23 aed
@ op de padelbaan
> Mijn man valt om op de padelbaan! Hij ligt met zijn ogen open!
? Man valt neer op padelbaan
gebeurd!: Hij sloeg een bal en toen zakte hij zo door zijn knieën!
aanspreekbaar!: Nee! Marco! Nee, niets!
ademt!: Een soort gesnurk! En nu niet meer!
leeftijd: Zevenenveertig!
klachten: Hij was gisteren al moe!
+reanimeer!: Iemand van de andere baan is begonnen!
+opvang: Mijn dochter staat bij de poort!
waarmee: Naast hem!
= AMB2 PO
- Wij nemen het over. Hij krijgt een schok.
* Hartstilstand/REA/HART/1/46-48
1 De bal was in, zei hij toen hij wakker werd.
2 Hij ligt nog in slaap op de intensive care.
3 Niemand wist waar de AED hing.

# bouwketrea reanimatie 1 m25 paniek stil uur=6-17 aed
@ in de bouwkeet
> Onze voorman ligt voorover op tafel! Hij is helemaal blauw!
? Man blauw en levenloos in bouwkeet
gebeurd!: We zaten te schaften! Hij klaagde over zijn maag!
aanspreekbaar!: Nee!
ademt!: Nee! Echt niet!
leeftijd: Tegen de zestig!
klachten: Hij rookt twee pakjes per dag!
+reanimeer!: We leggen hem op de grond! Ik druk al!
+opvang: Mo staat bij het hek!
waarmee: In de keet!
= AMB2 PO
- Wij reanimeren. Hij heeft een hartritme waar we wat mee kunnen.
* Hartstilstand/REA/HART/1/57-61
1 Hij kwam terug met taart en zonder sigaretten.
2 Hij leeft, maar werken gaat niet meer.
3 Hij overleed in de keet.

# oomverjaardag reanimatie 1 v30 paniek feest uur=14-24 aed
> Mijn opa is weggezakt op zijn eigen verjaardag! Iedereen staat te schreeuwen!
? Man zonder ademhaling op verjaardag
gebeurd!: Hij blies de kaarsjes uit en toen viel hij achterover!
aanspreekbaar!: Nee!
ademt!: Ik zie zijn borst niet bewegen!
leeftijd!: Tachtig, vandaag!
klachten: Hij heeft een kastje bij zijn hart!
+reanimeer!: Mijn oom kan het! Hij is begonnen!
+rustig: Ik stuur de kinderen naar boven!
+opvang: Mijn neef staat buiten met een ballon!
waarmee: In de woonkamer!
= AMB2 PO
- Reanimatie overgenomen. Het is hier erg vol.
~ Graag extra handen voor de familie. => PO2
* Hartstilstand/REA/HART/1/79-81
1 Hij werd eenentachtig. Met één kaarsje, dat vond hij genoeg.
2 Hij overleed twee dagen later, met iedereen erbij.
3 De reanimatie begon te laat.

# saunarea reanimatie 1 m38 gehaast stil uur=10-23 aed
@ in de sauna
> Er ligt een man in onze sauna. Hij is heel heet en ik voel geen hartslag.
? Man zonder hartslag in sauna
gebeurd!: Een andere gast vond hem. Hij zat er te lang in.
aanspreekbaar!: Nee.
ademt!: Nee. Ik houd een spiegeltje voor, niets.
leeftijd: Midden zestig.
klachten: Hij had wijn op, zegt zijn vrouw.
+reanimeer!: We hebben hem op de koele tegels gelegd. Ik ben begonnen.
+opvang: Mijn collega houdt de poort open.
waarmee: Bij de douches.
= AMB2 PO
- Wij gaan verder met drukken en koelen hem.
* Hartstilstand, oververhit/REA/IC/1/63-67
1 Hij kwam erdoor. Hij gaat nu alleen nog in het zwembad.
2 Hij ligt in slaap met een koelpak om.
3 Hij lag er al te lang.

# fietstest hart 1 v52 bang stil uur=8-20
@ in de sportschool
> Ik zat op de spinfiets en nu heb ik een band om mijn borst die steeds strakker gaat.
? Druk op de borst na sporten
gebeurd: Het begon bij de laatste klim. Ik dacht, even doorbijten.
aanspreekbaar!: Ja.
ademt!: Kort.
klachten!: Mijn linkerarm is zwaar. Ik zweet als een otter, maar dat deed ik al.
leeftijd: Tweeënvijftig.
letsel: Nee.
+rustig: Ik zit op de grond tegen de muur.
+opvang: De trainer loopt naar buiten.
waarmee: In de spinzaal.
= AMB
- Het filmpje laat een hartinfarct zien.
^ Zijn hart stopt. Wij reanimeren. => AMB2 PO TS slechter:Hartstilstand
* Hartinfarct/HART/HART/1/51-53
1 Ze kreeg een buisje in haar ader en een rustigere fiets.
2 Haar hart is voor een deel beschadigd.
3 Ze overleed voordat ze bij het ziekenhuis was.

# pacemaker hart 1 m77 bang stil
> Het kastje in mijn borst geeft steeds een klap. Dit is al de vierde.
? Inwendige defibrillator geeft schokken
gebeurd: Ik zat gewoon te puzzelen. Alsof een paard me trapt.
aanspreekbaar!: Ja. Au! Dat was de vijfde.
ademt!: Ja, ik hijg wel.
klachten!: Ik ben duizelig en mijn hart gaat alle kanten op.
leeftijd: Zevenenzeventig.
letsel: Nee.
+rustig: Ik doe mijn best.
+opvang: Mijn vrouw doet de deur open.
waarmee: Aan tafel.
= AMB
- Zijn hart gaat veel te snel. Het kastje werkt hard.
^ Hij is weggezakt en het kastje geeft niets meer. => AMB2 PO slechter:Hartstilstand
* Snel hartritme/HART/HART/1/76-78
1 Het kastje is bijgesteld. De puzzel is ook af.
2 Hij ligt een week aan de bewaking.
3 De accu was leeg en de hulp te laat.

# chauffeurhart hart 1 m56 kalm verkeer uur=5-23
@ op de parkeerplaats
> Ik ben chauffeur en ik heb mijn wagen net op tijd aan de kant kunnen zetten. Mijn borst doet zeer.
? Vrachtwagenchauffeur met pijn op de borst
gebeurd: Het begon een halfuur terug. Eerst dacht ik aan de gehaktbal.
aanspreekbaar!: Ja hoor.
ademt!: Het gaat.
klachten!: Pijn tot in mijn kaak. Ik ben klam.
leeftijd: Zesenvijftig.
letsel: Nee.
+rustig: Ik zit in mijn cabine, de deur is van het slot.
waarmee: In mijn cabine, een blauwe trekker.
= AMB
- Hartinfarct. Hij moet meteen mee.
~ Hij wil zijn lading niet alleen laten. Graag politie bij de wagen. => PO
* Hartinfarct/HART/HART/1/55-57
1 De tomaten kwamen ook aan, met een andere chauffeur.
2 Hij mag een half jaar niet rijden.
3 Hij werd pas gevonden toen de parkeerplaats leegliep.

# flauwtetrouw onwel 2 v29 kalm feest uur=10-22
@ in het stadhuis
> De bruidegom is flauwgevallen, precies toen hij ja moest zeggen.
? Bruidegom flauwgevallen
gebeurd: Hij werd wit, toen groen, en toen lag hij.
aanspreekbaar!: Hij is er weer. Hij zegt sorry.
ademt!: Ja.
letsel!: Hij heeft zijn kin geraakt aan het tafeltje. Het bloedt.
klachten!: Hij heeft vanmorgen niets gegeten.
leeftijd: Eenendertig.
+nietbewegen: Zijn benen liggen op het gastenboek.
+rustig: De bruid lacht en huilt.
waarmee: In de trouwzaal.
= AMB
- Hij is wakker. Kin moet worden gehecht.
* Wond aan de kin/WOND/SEH/3/30-32/blijft
1 Hij zei ja met een pleister op.
2 Het feest begon drie uur later, op de spoedeisende hulp.
3 Hij viel nog een keer, en harder.

# bloedprik onwel 3 m19 kalm stil uur=8-17
@ in de wachtkamer
> Mijn broer is flauwgevallen bij het bloedprikken en hij blijft duizelig.
? Man duizelig na bloedprikken
gebeurd: Hij zag de naald. Meer was er niet nodig.
aanspreekbaar!: Ja, hij vraagt of het al voorbij is.
ademt: Ja.
letsel!: Zijn hoofd raakte de verwarming.
klachten!: Misselijk, en hij ziet sterretjes.
leeftijd: Drieëntwintig.
+nietbewegen: Hij ligt op de grond, benen omhoog.
waarmee: In de wachtkamer.
= AMB
- Flinke bult, verder in orde.
* Bult op het hoofd/WOND/SEH/3/22-24/blijft
1 Hij kreeg een koekje en een sticker. Hij is drieëntwintig.
2 Hij had een lichte hersenschudding.
3 Een bloeding in zijn hoofd werd niet gezien.

# uitdroging onwel 2 v35 bang stil maand=6-9
> Mijn oma van negentig praat wartaal. Het is hier vijfendertig graden binnen.
? Oude vrouw verward in warm huis
gebeurd: Ik kwam langs en alle ramen waren dicht. Ze had haar winterjas aan.
aanspreekbaar!: Ze noemt mij Karel. Karel was haar broer.
ademt!: Ja, snel.
klachten!: Haar huid is droog en heet. Ze heeft niet gedronken.
leeftijd: Negentig.
letsel: Nee.
+rustig: Ik doe natte doeken op haar armen.
+opvang: De voordeur staat open.
waarmee: In haar slaapkamer.
= AMB
- Ze is uitgedroogd en oververhit.
^ Ze reageert niet meer en haar bloeddruk is te laag. => AMB2 prio1 slechter:Zwaar oververhit
* Uitgedroogd/INTERN/SEH/2/89-91
1 Twee dagen aan het infuus en ze noemde haar weer bij haar eigen naam.
2 Haar nieren hebben schade.
3 Ze overleed die avond.

# suikertent onwel 1 v24 gehaast feest uur=12-23 maand=4-10
@ op de camping
> Een jongen naast onze tent doet heel vreemd en hij heeft een armband om. Suikerziekte, staat erop.
? Jongen met suikerziekte reageert vreemd
gebeurd: Hij hing een vaatdoek op en toen begon hij te lachen en te trillen.
aanspreekbaar!: Een beetje. Hij zegt alleen maar 'banaan'.
ademt: Ja.
klachten!: Hij zweet en hij trilt.
leeftijd: Achttien of zo.
letsel: Nee.
+rustig: Ik geef hem limonade. Mag dat? Ja, hij kan slikken.
+opvang: Mijn vriend staat bij de slagboom.
waarmee: Voor zijn tent.
= AMB
- Suiker veel te laag. Hij krijgt een infuus.
^ Hij krijgt een aanval en wordt niet wakker. => AMB2 slechter:Insult door lage suiker
* Lage bloedsuiker/INTERN/SEH/2/17-19
1 Hij wilde echt een banaan. Hij kreeg er twee.
2 Hij lag een nacht in het ziekenhuis.
3 De aanval duurde te lang.

# griepopa onwel 2 m44 bang stil maand=11-3
> Mijn vader heeft al vijf dagen griep en nu weet hij niet meer welke dag het is.
? Oude man met griep raakt verward
gebeurd: Hij werd steeds slapper. Vanmorgen stond hij in de kast.
aanspreekbaar!: Hij antwoordt, maar op een andere vraag.
ademt!: Heel snel, met een rochel.
klachten!: Veertig graden koorts. Zijn lippen zijn blauwig.
leeftijd: Tweeëntachtig.
letsel: Nee.
+rustig: Ik zit bij hem.
+opvang: Mijn zus wacht buiten.
waarmee: Bij zijn bed.
= AMB
- Hij heeft een zware longontsteking.
^ Zijn bloeddruk zakt snel. => AMB2 prio1 slechter:Bloedvergiftiging
* Longontsteking/LONG/SEH/2/81-83
1 Na een week klaagde hij over het ziekenhuiseten. Een goed teken.
2 Hij woont nu bij zijn zoon.
3 De ontsteking zat al in zijn bloed.

# hoogtevrees onwel 3 m33 gehaast wind uur=9-20
@ op de uitkijktoren
> Mijn vrouw staat boven op een toren en ze durft niet meer naar beneden. Ze hyperventileert.
? Vrouw in paniek boven op uitkijktoren
gebeurd: We waren er bijna. Toen keek ze naar beneden.
aanspreekbaar!: Ja. Ze zegt steeds nee.
ademt!: Heel snel.
klachten!: Haar vingers staan krom en ze tintelen.
leeftijd: Dertig.
letsel: Nee.
+rustig: Kijk naar mij. Adem uit. Ja, goed zo.
waarmee: Naast haar, trede tweehonderdtwaalf.
= AMB
- Ze ademt weer rustig, maar ze durft geen stap.
~ Graag de brandweer om haar naar beneden te begeleiden. => TS
* Hyperventilatie/ALLERG/SEH/3/29-31/blijft
1 Achterstevoren naar beneden, tweehonderdtwaalf treden, hand in hand.
2 Het duurde twee uur.
3 Ze viel van de onderste trap.

# spinazie allergie 1 v37 gehaast stil
> Mijn collega heeft een hap van mijn lunch genomen en nu zwelt haar keel op!
? Vrouw met zwelling in keel na lunch
gebeurd: Er zat cashew in de saus! Ik wist het niet!
aanspreekbaar!: Ja, maar ze praat als een kikker!
ademt!: Het piept!
klachten!: Rode vlekken, dikke lippen!
leeftijd: Vijfendertig!
letsel: Nee.
+rustig: Ze heeft een prikpen in haar tas! Ik zoek! Ja!
+opvang: De receptie weet ervan!
waarmee: In de kantine!
= AMB
- Pen heeft geholpen. Ze krijgt nog een middel.
^ De zwelling komt terug, ze krijgt bijna geen lucht. => AMB2 MMT slechter:Keel zit dicht
* Allergische reactie/ALLERG/SEH/2/34-36
1 De collega neemt nu elke dag twee lunches mee, met etiket.
2 Ze lag een nacht aan de beademing.
3 De pen was al een jaar over de datum.

# latex allergie 2 m30 bang stil uur=8-18
@ bij de tandarts
> Met de tandarts. Een patiënt krijgt overal bulten van mijn handschoenen.
? Allergische reactie bij tandarts
gebeurd: Ik zat net met een vulling. Toen begon hij te krabben.
aanspreekbaar!: Ja, met een watje in zijn mond.
ademt!: Nog goed.
klachten!: Bulten tot in zijn nek. Zijn oog zit dicht.
leeftijd: Achtentwintig.
letsel: Nee, wel een halve kies.
+rustig: Hij steekt zijn duim op.
waarmee: Naast de stoel.
= AMB
- Hij krijgt medicijnen via een infuus.
* Allergische reactie/ALLERG/SEH/3/27-29/blijft
1 De vulling ging er een week later in, met andere handschoenen.
2 Hij moest een nacht blijven.
3 Zijn keel zwol op in de wachtkamer.

# hazelnoot allergie 1 m14 paniek stil uur=8-17
@ in de gymzaal
> Mijn vriend heeft een koek gegeten en hij krijgt geen lucht! Zijn hoofd is een ballon!
? Jongen met zwelling en benauwdheid
gebeurd: Er was een traktatie! Er zaten noten in!
aanspreekbaar!: Hij knikt!
ademt!: Heel hoog, zoals een hond met een piepspeeltje!
klachten!: Hij is rood en hij krabt!
leeftijd: Veertien!
letsel: Nee!
+rustig: De meester is er nu!
+opvang: Sem rent naar het hek!
waarmee: In de gymzaal!
= AMB
- Zware reactie. Hij krijgt adrenaline.
~ Hij reageert te weinig. Graag een arts erbij. => MMT
* Zware allergische reactie/KIND/KIND/1/13-15
1 Hij nam de volgende keer zelf mandarijntjes mee.
2 Hij lag twee nachten in het ziekenhuis.
3 Er was geen prikpen op school.

# rozentak val 3 v71 kalm stil uur=8-21
@ in de tuin
> Dag, ik ben in mijn eigen rozen gevallen en ik kan er niet uit.
? Oudere vrouw in rozenstruik gevallen
gebeurd: Ik wilde er één knippen voor mijn zus. Nu heeft ze er veertig.
aanspreekbaar!: Zeker.
ademt: Ja.
letsel!: Overal schrammen. En mijn heup voelt raar.
klachten!: Ik slik bloedverdunners.
leeftijd: Eenenzeventig.
bekneld: Alleen door de rozen.
+nietbewegen: Dat lukt heel goed.
+opvang: Het tuinhek is open.
waarmee: In de rozen.
= AMB
- Ze is eruit. Heup is gebroken.
* Heup gebroken/BOT/SEH/2/70-72
1 Nieuwe heup, zelfde rozen. Ze heeft wel een langere schaar.
2 Ze moet drie maanden oefenen met lopen.
3 Ze lag er al sinds de ochtend.

# danslerares val 3 v26 gehaast feest uur=16-23
@ in de dansschool
> Een leerling is gevallen bij een lift. En ik bedoel de danslift.
? Danseres gevallen bij lift
gebeurd: Haar partner niesde.
aanspreekbaar!: Ja.
ademt: Ja.
letsel!: Haar elleboog wijst naar achteren.
klachten!: Ze is misselijk van de pijn.
leeftijd: Tweeëntwintig.
+nietbewegen: Haar arm ligt op een stapel tutu's.
+rustig: Haar partner huilt harder dan zij.
waarmee: Voor de spiegel.
= AMB
- Elleboog uit de kom. Zij krijgt iets tegen de pijn.
* Elleboog uit de kom/BOT/SEH/2/21-23
1 Ze danst weer. Hij slikt nu iets tegen hooikoorts.
2 De arm moest onder narcose worden gezet.
3 Een zenuw raakte bekneld.

# glijbaan val 2 v32 bang stil uur=9-19
@ in het zwembad
> Een meneer kwam met zijn hoofd vooruit van de glijbaan en nu voelt hij zijn armen niet.
? Man voelt armen niet na glijbaan
gebeurd!: Hij wilde stoer doen voor zijn kleinzoon.
aanspreekbaar!: Ja, hij is heel bang.
ademt!: Ja.
letsel!: Zijn nek doet pijn. Hij kan zijn vingers niet bewegen.
klachten: Tintelingen in zijn benen.
leeftijd: Achtenvijftig.
+nietbewegen!: De badmeester houdt zijn hoofd stil in het water.
+opvang: De nooddeur staat open.
waarmee: Aan de rand van het bad.
= AMB
- Mogelijk nekletsel. Wij halen hem met de plank uit het water.
~ Dit moet heel voorzichtig. Graag een arts en extra handen. => MMT TS
* Nekletsel/TRAUMA/TRAUMA/1/57-59
1 Het gevoel kwam terug. Hij kijkt nu vanaf de kant.
2 Hij moet opnieuw leren schrijven.
3 Hij werd eruit getild voordat de ambulance er was.

# kratje val 3 m28 kalm feest uur=14-24
@ op het dorpsplein
> Hij is van een toren van bierkratjes gevallen. Hij had er dertig.
? Man van stapel kratten gevallen
gebeurd: Kratklimmen. Het touw hield, zijn enkel niet.
aanspreekbaar!: Ja, hij wil weten of het een record was.
ademt: Ja.
letsel!: Zijn voet staat opzij.
klachten: Een paar biertjes.
leeftijd: Vierentwintig.
+nietbewegen: Hij ligt op een luchtbed.
waarmee: Bij de kratten.
= AMB
- Enkel gebroken. En nee, het record staat op eenendertig.
* Enkel gebroken/BOT/SEH/3/23-25
1 Hij deed volgend jaar weer mee, als jury.
2 Hij heeft nu zes schroeven in zijn enkel.
3 De bloedvaten zaten te lang klem.

# rollator val 2 v63 bang stil
> Mijn moeder is met rollator en al de keldertrap af gegaan!
? Vrouw met rollator van keldertrap gevallen
gebeurd: Ze dacht dat het de wc was.
aanspreekbaar!: Ze kermt.
ademt!: Ja, met pijn.
letsel!: Haar hoofd bloedt, en haar been ligt dubbel.
klachten!: Ze heeft broze botten.
leeftijd: Achtentachtig.
bekneld: De rollator ligt boven op haar.
+nietbewegen: Ik zit op de trap bij haar.
+druk: Ik heb een theedoek tegen haar hoofd.
waarmee: Op de keldertrap.
= AMB
- Been en ribben gebroken. De trap is heel steil.
~ Wij krijgen haar niet omhoog. Graag de brandweer. => TS
^ Haar bloeddruk zakt. Ze bloedt vanbinnen. => AMB2 TS MMT prio1 slechter:Inwendige bloeding
* Been en ribben gebroken/BOT/SEH/2/87-89
1 Er zit nu een slot op de kelder en een lampje op de wc.
2 Ze gaat niet meer naar haar eigen huis terug.
3 De bloeding was niet te stoppen.

# matrashelling val 2 m16 bang stil maand=12-2 weer=sneeuw
@ op de dijk
> We gingen met een matras van de dijk af en Bram is tegen een paaltje geknald!
? Jongen tegen paal bij sleeën
gebeurd: Het ging veel te hard! Wij sprongen eraf, hij niet!
aanspreekbaar!: Ja, maar hij is heel wit.
ademt!: Kort. Het doet pijn.
letsel!: Zijn buik, links. Daar zat het paaltje.
klachten: Hij wil slapen.
leeftijd: Vijftien.
+nietbewegen: Hij ligt op het matras.
+rustig: We houden hem wakker!
waarmee: Onder aan de dijk.
= AMB
- Harde buik links. Dat vertrouwen wij niet.
^ Zijn milt bloedt. Hij raakt weg. => AMB2 MMT prio1 slechter:Bloeding in de buik
* Buikletsel/KIND/KIND/2/14-16
1 Hij mist zijn milt en de rest van de winter.
2 Hij lag twee weken op de intensive care.
3 De bloeding werd te laat gezien.

# luchtkussen val 3 v40 kalm feest uur=11-19
> Mijn man deed de limbo en nu staat hij niet meer recht.
? Man met rugpijn na limbo
gebeurd: De stok lag op tachtig centimeter. Dat was te laag.
aanspreekbaar!: Ja, hij scheldt.
ademt: Ja.
letsel!: Zijn onderrug zit op slot.
klachten!: Hij kan zijn benen bewegen, alleen niet vrolijk.
leeftijd: Vijftig.
+rustig: Hij hangt over een statafel.
waarmee: Naast hem.
= AMB
- Rug zit vast. Hij kan niet in een auto zitten.
* Spit/BOT/SEH/3/49-51/blijft
1 Er is een filmpje. Dat gaat nooit meer weg.
2 Hij lag een week plat.
3 Er was een zenuw bekneld die niet meer herstelde.

# beroertetelefoon beroerte 1 m36 bang stil uur=8-22
> Ik was aan het videobellen met mijn vader en zijn gezicht zakte ineens naar beneden!
? Gezicht zakt scheef tijdens videogesprek
gebeurd: Hij vertelde een mop en halverwege werd het pap.
aanspreekbaar!: Hij kijkt me aan, maar er komt niets goeds uit.
ademt: Ja, ik zie hem ademen.
letsel!: Zijn mond hangt links en hij laat de telefoon steeds vallen.
klachten!: Het begon vijf minuten geleden.
leeftijd: Negenenzestig.
+rustig: Ik houd hem in beeld.
+opvang: De buurvrouw heeft een sleutel, ik bel haar met de andere telefoon.
waarmee: Ik ben thuis, honderd kilometer verderop.
= AMB
- Herseninfarct. Hij kan nog op tijd zijn voor het medicijn.
* Herseninfarct/CVA/STROKE/1/68-70
1 De volgende dag maakte hij de mop af. Hij was niet goed.
2 Zijn linkerarm doet niet meer mee.
3 Het medicijn mocht niet meer, het was te laat.

# tuinhandschoen beroerte 1 v66 verward stil uur=8-20
@ in de tuin
> Mijn man doet steeds zijn handschoen aan zijn verkeerde hand en hij wordt er boos om.
? Man plotseling onhandig en verward
gebeurd: Hij stond te schoffelen. Ineens wist hij niet meer hoe.
aanspreekbaar!: Ja, maar hij zegt schep tegen mij. Ik heet Ria.
ademt: Ja.
letsel!: Zijn rechterhand hangt erbij.
klachten!: Een halfuur geleden was hij nog goed.
leeftijd: Achtenzestig.
+rustig: We zitten op het bankje.
+opvang: Het hek staat open.
waarmee: Op het bankje.
= AMB
- Uitval rechts. Wij gaan meteen rijden.
^ Hij wordt niet meer wakker en braakt. => AMB2 MMT slechter:Hersenbloeding
* Herseninfarct/CVA/STROKE/1/67-69
1 Hij noemt haar nu voor de grap nog steeds schep.
2 Praten gaat moeilijk, schoffelen gaat weer.
3 Het was een bloeding en die ging te snel.

# notenkraker beroerte 1 v44 gehaast stil maand=11-1
> Mijn schoonmoeder kan ineens haar boek niet meer lezen. De helft van de letters is weg, zegt ze.
? Vrouw ziet plotseling de helft niet
gebeurd: Van het ene op het andere moment. Ze liep net tegen de deurpost.
aanspreekbaar!: Ja, ze praat gewoon.
ademt: Ja.
letsel!: Haar gezicht is recht. Haar linkerbeen sleept een beetje.
klachten!: Hoge bloeddruk. Het begon om en nabij een kwartier geleden.
leeftijd: Eenenzeventig.
+rustig: Ze zit in haar stoel.
waarmee: Bij haar.
= AMB
- Halfzijdig blind. Dit is een beroerte.
* Herseninfarct/CVA/STROKE/1/70-72
1 Ze leest weer, met de tekst iets groter.
2 Autorijden mag niet meer.
3 Ze ging eerst een dutje doen. Dat duurde te lang.

# taxibaby bevalling 1 m51 gehaast verkeer
@ langs de weg
> Ik ben taxichauffeur en er wordt een kind geboren op mijn achterbank!
? Bevalling in taxi
gebeurd!: Ze zei: rijd maar rustig. Dat was een leugen.
aanspreekbaar!: Ze knijpt mijn hoofdsteun kapot!
klachten!: Ik zie haar! Haartjes!
ademt: Zij wel! Dat kind komt net kijken!
leeftijd: Dertig ongeveer!
aantal: Eén, hoop ik!
+rustig: Ik heb een schone handdoek, van het strand!
+opvang: Ik sta met mijn alarmlichten aan bij de bushalte!
waarmee: Naast de taxi!
= AMB
- Meisje geboren. Moeder en kind doen het goed.
* Bevallen/VERLOS/VERLOS/2/29-31
* Pasgeboren baby/KIND/VERLOS/3/0-1
1 Het meisje heeft als tweede naam die van de taxichauffeur. Hij heet Bert.
2 De baby was koud en moest een nacht warm liggen.
3 De navelstreng zat om haar hals.

# stuitbaby bevalling 1 v30 paniek stil
> Mijn zus bevalt thuis en ik zie voetjes in plaats van een hoofdje! De verloskundige staat in de file!
? Bevalling, baby komt met voeten eerst
gebeurd!: Het ging ineens heel snel!
aanspreekbaar!: Ja! Ze moet persen!
klachten!: Er komen twee voetjes uit!
ademt: Zij wel!
leeftijd: Zevenentwintig!
aantal: Eén baby!
+rustig: Ik trek nergens aan! Ik houd een doek eronder!
+opvang: Mijn zwager staat op straat!
waarmee: In de slaapkamer!
= AMB
- Stuitbevalling. Hoofdje moet nog komen.
~ Wij hebben een tweede ambulance en een arts nodig. => AMB2 MMT
* Stuitbevalling/VERLOS/VERLOS/1/26-28
* Pasgeboren baby/KIND/KIND/1/0-1
1 Een jongen. Hij is nu al eigenwijs.
2 De baby had even geen zuurstof en blijft onder controle.
3 Het hoofdje kwam te laat.

# tweeling bevalling 1 m33 paniek stil
> Mijn vrouw is bevallen van de eerste en nu wil de tweede ook!
? Bevalling van tweeling, eerste is er al
gebeurd!: We zouden morgen worden ingeleid!
aanspreekbaar!: Ja, ze schreeuwt dat ik moet ophouden met filmen!
klachten!: De eerste huilt! De tweede zit dwars, zegt ze!
ademt!: De eerste is roze en boos!
leeftijd: Tweeëndertig!
aantal!: Twee! We wisten het al!
+rustig: Ik heb de eerste op mijn borst, onder mijn trui!
+opvang: Opa staat buiten!
waarmee: Op de badkamervloer!
= AMB
- Eén kind geboren, de tweede ligt niet goed.
~ Drie patiënten, dat past niet in één wagen. => AMB2 MMT
* Bevalling tweede kind/VERLOS/VERLOS/1/31-33
* Pasgeboren baby/KIND/VERLOS/3/0-1
1 Twee meisjes, negen minuten verschil en nu al ruzie.
2 De tweede ligt nog in de couveuse.
3 De tweede haalde het niet.

# kinderstoel kind 1 v34 bang stil uur=7-20
> Mijn dochtertje is met stoel en al achterover gevallen! Ze braakt nu!
? Peuter achterover gevallen, braakt
gebeurd: Ze zette zich af tegen de tafel!
aanspreekbaar!: Ze huilt, maar ze wordt slaperig.
ademt!: Ja.
letsel!: Een zachte bult achter op haar hoofd!
klachten!: Ze heeft drie keer overgegeven!
leeftijd: Bijna twee!
+rustig: Ik praat tegen haar.
+opvang: Mijn moeder staat op straat.
waarmee: Op de keukenvloer.
= AMB
- Hersenschudding, misschien meer.
^ Eén pupil is groter. Ze moet nu geopereerd worden. => AMB2 MMT PO slechter:Bloeding in het hoofd
* Hoofdletsel/KIND/KIND/2/1-2
1 Twee dagen later zat ze weer in de stoel, nu met riempjes.
2 Ze bleef een week in het ziekenhuis.
3 De bloeding werd te laat ontdekt.

# batterijspel kind 1 m38 bang stil
> Mijn zoon heeft magneetjes ingeslikt. Zeker vijf. Hij ligt dubbel van de pijn.
? Kind slikt magneetjes in
gebeurd: Van die kleine bolletjes. Hij wilde weten of zijn buik aan de koelkast bleef plakken.
aanspreekbaar!: Ja.
ademt: Ja.
letsel!: Niks te zien.
klachten!: Zijn buik is hard en hij spuugt groen.
leeftijd: Zeven.
+rustig: Hij krijgt niets te eten of te drinken.
waarmee: Op de bank.
= AMB
- Die magneten trekken door zijn darm heen. Hij moet geopereerd worden.
* Magneten ingeslikt/KIND/KIND/1/6-8
1 Vijf bolletjes, één litteken en geen koelkast.
2 Er moest een stuk darm uit.
3 De darm was al gescheurd.

# droogshampoo kind 1 v41 bang stil uur=15-23
> Mijn zoon had een spuitbus tegen zijn mond en nu ligt hij te schokken!
? Jongen buiten kennis na inademen spuitbus
gebeurd!: Een uitdaging op internet, zegt zijn vriendje!
aanspreekbaar!: Nee!
ademt!: Heel onregelmatig!
letsel: Zijn lippen zijn bevroren!
klachten!: Zijn hart gaat als een gek!
leeftijd: Dertien!
+rustig: Ik heb hem op zijn zij gelegd!
+opvang: Zijn vriendje staat buiten!
waarmee: Op zijn kamer!
= AMB
- Zijn hartritme is niet goed. Wij houden hem stil.
^ Zijn hart stopt. Wij reanimeren. => AMB2 MMT PO slechter:Hartstilstand
* Vergiftigd door drijfgas/INTOX/IC/1/12-14
1 Hij vertelt het nu op andere scholen.
2 Hij heeft moeite met onthouden.
3 Het was zijn eerste keer.

# kinkhoest kind 2 v27 bang stil
> Mijn baby hoest tot ze blauw is en dan stopt ze even met ademen.
? Baby met zware hoestbuien
gebeurd: Al drie dagen. Maar vannacht werd het erger.
aanspreekbaar!: Ze kijkt me aan. Ze is zo moe.
ademt!: Nu wel. Net tien tellen niet.
klachten!: Na het hoesten maakt ze een gierend geluid.
leeftijd!: Zes weken.
letsel: Nee.
+rustig: Ik houd haar rechtop.
+opvang: Mijn man staat bij de deur.
waarmee: Op de bank.
= AMB
- Ze heeft steeds pauzes in haar ademhaling. Ze gaat met spoed mee.
^ De pauze duurt nu te lang. Wij beademen haar. => AMB2 MMT prio1 slechter:Ademt niet zelf
* Kinkhoest/KIND/KIND/2/0-1
1 Drie weken ziekenhuis, en nu is ze de dikste van de crèche.
2 Ze lag lang aan de beademing.
3 Ze stopte met ademen voordat er iemand was.

# schoolreisbus kind 2 m47 kalm verkeer uur=8-18
@ op de parkeerplaats
> Met de begeleider van groep zes. Eén kind heeft wagenziekte, en nu doen er negen mee.
? Groep kinderen misselijk in bus
gebeurd: De eerste spuugde en toen ging het als een dominospel.
aanspreekbaar!: Ja, allemaal.
ademt: Ja, met een vies gezicht.
klachten!: Buikpijn. Ze aten allemaal hetzelfde broodje ei.
leeftijd: Negen en tien.
aantal!: Negen. Nee, tien.
letsel: Nee.
+rustig: Ze zitten op het gras.
waarmee: Naast de bus. Niet in de bus.
= AMB
- Dit lijkt op voedselvergiftiging.
~ Drie kinderen drogen uit. Graag een tweede ambulance. => AMB2
* Voedselvergiftiging/KIND/KIND/2/9-10
* Voedselvergiftiging/KIND/KIND/3/9-10/blijft
1 De dierentuin gaf ze een nieuwe datum. Zonder broodje ei.
2 Twee kinderen lagen een nacht aan het infuus.
3 Eén kind raakte zwaar uitgedroogd.

# hijgje benauwd 1 v39 bang stil
> Mijn man heeft een visgraat in zijn keel en hij loopt paars aan!
? Man stikt in visgraat
gebeurd!: Hij praatte en at tegelijk! Dat zeg ik al twintig jaar!
aanspreekbaar!: Hij wijst naar zijn keel!
ademt!: Bijna niet!
klachten!: Hij kwijlt en hij kan niet hoesten!
leeftijd: Tweeënveertig!
letsel: Nee.
+rustig: Ik heb vijf keer geslagen! Er komt een beetje lucht!
+opvang: Mijn zoon staat buiten!
waarmee: Naast de eettafel!
= AMB
- Graat zit diep. Wij proberen hem eruit te halen.
^ Zijn luchtweg zit dicht. => AMB2 MMT PO slechter:Gestikt
* Graat in de keel/LONG/SEH/1/41-43
1 De graat zit in een potje. Hij praat niet meer aan tafel.
2 Hij heeft een litteken in zijn hals.
3 Hij stikte aan de eettafel.

# astmahooi benauwd 1 m20 gehaast stil maand=5-8
> Mijn huisgenoot heeft astma en haar pufjes zijn op. Ze zit krom op de trap.
? Vrouw met zware astma-aanval
gebeurd: De buurman maait. Ze kan daar niet tegen.
aanspreekbaar!: Eén woord per keer.
ademt!: Het fluit.
klachten!: Haar lippen zijn grijs.
leeftijd: Eenentwintig.
letsel: Nee.
+rustig: Ik adem met haar mee.
+opvang: De deur staat open.
waarmee: Op de trap.
= AMB
- Zware aanval. Ze krijgt medicijn door een kapje.
^ Het fluiten stopt, er gaat geen lucht meer in. => AMB2 MMT slechter:Ademt bijna niet
* Astma-aanval/LONG/SEH/1/20-22
1 Er ligt nu op elke kamer een pufje. En de buurman maait als zij weg is.
2 Ze lag drie dagen aan de zuurstof.
3 Ze was te moe om te blijven ademen.

# maaltijd vergift 2 v31 gehaast stil uur=17-24
@ in het restaurant
> Met het restaurant. Een tafel van zes is tegelijk ziek geworden. Ze hadden de mosselen.
? Zes gasten ziek na mosselen
gebeurd: Het nagerecht stond er net.
aantal!: Zes. Twee liggen er op de grond.
aanspreekbaar!: Ja.
ademt: Ja.
klachten!: Spugen, krampen, en één zegt dat zijn lippen tintelen.
leeftijd: Tussen dertig en zestig.
letsel: Nee.
+rustig: Er is niemand die nog mosselen krijgt.
waarmee: Bij tafel negen.
= AMB
- Er zijn er twee die mee moeten.
~ Graag een tweede ambulance. => AMB2
^ Bij één gast raken de spieren verlamd. Hij ademt slecht. => AMB3 MMT prio1
* Voedselvergiftiging/INTOX/SEH/2/30-60
* Voedselvergiftiging/INTOX/SEH/3/30-60/blijft
1 De mosselen waren fout, de kok was het niet. Iedereen kreeg een nieuw diner.
2 Twee gasten bleven drie dagen in het ziekenhuis.
3 Het gif verlamde zijn longen.

# muizengif vergift 1 v37 bang stil
> Mijn dochter zat met blauwe korrels in haar mond! Het is muizengif!
? Peuter at muizengif
gebeurd: Het lag achter de kast! Van de vorige bewoners!
aantal: Alleen zij!
aanspreekbaar!: Ja, ze lacht. Met blauwe tanden.
ademt: Ja.
klachten!: Nog niks!
leeftijd!: Anderhalf!
letsel: Nee.
+rustig: Ik heb haar mond schoongeveegd. Ik laat haar niet spugen.
waarmee: In de keuken, met het doosje.
= AMB
- Doosje gaat mee. Haar bloed moet worden nagekeken.
* Vergiftigd/KIND/KIND/2/1-2
1 Ze had er twee op. Ze moest wel een week blauw lachen.
2 Haar bloed stolde slecht. Ze kreeg een week medicijnen.
3 De bloeding begon pas dagen later.

# schilderkelder vergift 1 m42 verward stil
@ in de kelder
> Ik ben aan het schilderen en nu zie ik twee trappen. Mijn maat ligt te slapen.
? Schilders onwel door dampen
gebeurd!: We hebben de ramen dicht gedaan tegen het stof.
aantal!: Hij en ik.
aanspreekbaar!: Hij zegt niks.
ademt!: Hij snurkt.
klachten!: Ik heb hoofdpijn en ik moet lachen. Waarom moet ik lachen?
leeftijd: Hij is vijftig.
+buiten!: De trap. Ja. Welke? Ik ben boven.
+opvang: Ik lig op de stoep.
waarmee: Op de stoep.
= AMB
- Eén buiten, één nog in de kelder.
~ Wij kunnen zo niet naar binnen. Graag de brandweer. => TS
^ De man uit de kelder ademt niet meer. => AMB2 TS MMT slechter:Ademt niet
* Vergiftigd door dampen/INTOX/IC/1/49-51
* Vergiftigd door dampen/INTOX/SEH/3/41-43
1 Beiden hersteld. De kelder is half blauw en dat blijft zo.
2 Zijn maat houdt last van zijn geheugen.
3 Hij lag te lang in de damp.

# zagerij werk 1 m24 paniek stil uur=6-18
@ in de houtzagerij
> Er zit een plank in zijn schouder! Hij is erdoorheen geschoten!
? Man met plank door schouder
gebeurd!: De zaag pakte hem en schoot hem terug!
aanspreekbaar!: Ja! Hij wil hem eruit trekken!
ademt!: Ja, maar het doet pijn!
letsel!: Er steekt een meter hout uit!
leeftijd: Achtendertig!
aantal: Alleen hij!
klachten: Hij is duizelig!
+nietbewegen!: We laten de plank zitten! We houden hem vast!
waarmee: Naast hem!
= AMB
- Plank blijft zitten. Zo past hij niet in de wagen.
~ Graag de brandweer om de plank in te korten, en een arts. => TS MMT
* Plank door schouder/TRAUMA/TRAUMA/1/37-39
1 De plank hangt nu boven de koffieautomaat.
2 Zijn arm kan niet meer boven zijn hoofd.
3 Iemand trok hem er toch uit.

# daklekman werk 2 v33 bang wind uur=7-18
@ bij het kantoor
> Onze glazenwasser hangt ondersteboven aan zijn touw! Tegen mijn raam!
? Glazenwasser hangt ondersteboven aan touw
gebeurd: Zijn bakje kantelde. Ik keek op en daar was hij.
aanspreekbaar!: Hij zwaait. Hij wordt wel heel rood.
ademt!: Ja.
letsel!: Zijn voet zit vast in het touw.
leeftijd: Een jaar of dertig.
aantal: Eén.
klachten!: Hij knippert met zijn ogen.
+rustig: Ik houd een briefje voor het raam.
waarmee: Achter mijn bureau, vier hoog.
= AMB
- Wij kunnen er niet bij.
~ Graag een ladderwagen. => HW TS
^ Hij hangt er te lang en raakt buiten kennis. => AMB2 HW TS MMT prio1 slechter:Te lang ondersteboven
* Been gekneusd/BOT/SEH/3/29-31
1 Hij stond weer rechtop en maakte het raam af.
2 Hij had dagen hoofdpijn.
3 Het bloed zakte te lang naar zijn hoofd.

# magazijnstelling werk 1 m48 paniek stil
@ in het magazijn
> Een stelling is omgevallen! Er liggen drie collega's onder dozen!
? Magazijnstelling omgevallen, drie mensen eronder
gebeurd!: Een heftruck tikte hem aan en toen ging de hele rij!
aantal!: Drie! Ik hoor er twee!
aanspreekbaar!: Eén zegt niets!
ademt: Dat kan ik niet zien!
letsel!: Ik zie een arm!
bekneld!: Ja, alle drie!
leeftijd: Jonge jongens!
+afstand: De volgende stelling staat ook scheef! Iedereen eruit!
waarmee: Bij de laaddeur!
= AMB
- Wij horen er twee. Dit kunnen wij niet alleen.
~ Graag de brandweer met zwaar materieel en meer ambulances. => AMB3 HV TS
* Hoofdletsel/TRAUMA/TRAUMA/1/20-26
* Been gebroken/BOT/SEH/2/20-28
* Gekneusd/WOND/SEH/3/19-25/blijft
1 De dozen zaten vol wc-papier. Dat scheelde.
2 Eén van hen kan niet meer staand werken.
3 De tweede stelling viel tijdens het zoeken.

# schietstoel zwaar 1 v29 paniek feest uur=12-23 maand=4-10
@ op de kermis
> De schietstoel op de kermis is losgeschoten! Hij is tegen een vrachtwagen geslagen!
? Kermisattractie losgeschoten, twee zwaargewonden
gebeurd!: Eén elastiek knapte! Hij zwiepte zo opzij!
aantal!: Twee! Een vader en zijn zoon!
aanspreekbaar!: De zoon roept! De vader niet!
ademt!: Ja, hij gorgelt!
letsel!: Zijn gezicht! En zijn been is kapot!
leeftijd: Veertig en twaalf!
bekneld!: Ze zitten nog in die kooi!
+nietbewegen: Niemand maakt de riemen los!
+afstand: Het andere elastiek staat nog strak!
waarmee: Bij de vrachtwagen!
= AMB PO
- Vader is er slecht aan toe. De kooi staat onder spanning.
~ Graag de brandweer en een tweede ambulance. => TS HV AMB2
* Hoofd en been/TRAUMA/TRAUMA/1/39-41
* Pols gebroken/KIND/KIND/3/11-13
1 Vader en zoon gaan nu vissen.
2 De vader moet nog vaak geopereerd worden.
3 De vader overleed in de kooi.

# paragliding zwaar 1 m63 gehaast wind maand=4-10 uur=9-20
@ in het weiland
> Er is een man met een scherm uit de lucht gevallen, midden in mijn aardappels!
? Paraglider neergestort
gebeurd!: Het scherm klapte dicht. Tien meter hoog, denk ik.
aantal: Eén.
aanspreekbaar!: Hij vraagt waar hij is. In de aardappels, zeg ik.
ademt!: Ja, kort.
letsel!: Zijn rug. Hij voelt zijn voeten niet.
leeftijd: Vijfendertig.
bekneld: Nee, wel in de touwen.
+nietbewegen: Hij blijft liggen. De aardappels ook.
+opvang: Mijn vrouw staat met de trekker aan de weg.
waarmee: Naast hem op mijn knieën.
= AMB PO
- Mogelijk gebroken rug. De grond is te zacht voor onze wagen.
~ Graag de brandweer om hem naar de weg te dragen. => TS
* Rug gebroken/TRAUMA/TRAUMA/1/34-36
1 Hij loopt weer. De boer kreeg een zak patat.
2 Hij zit in een rolstoel.
3 Hij werd opgetild voordat iemand het wist.

# vliegerdraad zwaar 1 v45 paniek wind maand=4-10 uur=9-21
@ op het strand
> Een vliegertouw is om de hals van een ruiter gegaan! Het bloedt heel erg!
? Ruiter met diepe snee in hals door vliegertouw
gebeurd!: Ze reed er in galop doorheen!
aanspreekbaar!: Ja, maar ze kan niet praten!
ademt!: Ja, met bubbels!
letsel!: Een snee dwars over haar hals!
leeftijd: Twintig!
aantal: Alleen zij! Het paard is weg!
bekneld: Nee!
+druk!: Ik druk met mijn sjaal! Ik laat niet los!
+rustig: Ik zeg dat ze naar me moet kijken!
waarmee: Naast haar in het zand!
= AMB PO
- Slagader net gemist. Luchtweg is geraakt.
^ Ze krijgt geen lucht meer door het bloed. => AMB2 MMT TS slechter:Luchtweg zit dicht
* Snee in de hals/TRAUMA/TRAUMA/1/19-21
1 Ze praat weer, een beetje hees. Het paard stond al op stal.
2 Ze heeft een buisje in haar hals.
3 Ze bloedde te veel op het strand.

# spoedzwanger huisarts 1 v48 kalm stil uur=8-18
@ in de praktijk
> U spreekt met de huisarts. Ik heb een zwangere van zevenentwintig weken met een heel hoge bloeddruk.
? Huisarts: zwangere met zeer hoge bloeddruk
gebeurd: Ze kwam voor hoofdpijn. Ik meet honderdtachtig.
aanspreekbaar!: Ja, maar ze ziet lichtflitsen.
ademt: Ja.
klachten!: Pijn boven in haar buik, en haar handen zijn dik.
leeftijd: Eenendertig.
waarheen!: Een ziekenhuis met een couveuseafdeling, graag.
spoed!: Zo snel als het kan.
waarmee: In mijn praktijk, ze ligt op de bank.
= AMB
- Bloeddruk is gevaarlijk hoog. Wij rijden rustig en donker.
^ Ze krijgt een aanval. => AMB2 MMT slechter:Insult door zwangerschap
* Zwangerschapsvergiftiging/VERLOS/VERLOS/1/30-32
1 De baby bleef nog vier weken zitten. Beiden zijn gezond.
2 De baby kwam die nacht en ligt in de couveuse.
3 De baby haalde het niet.

# bonenhuisarts huisarts 1 m52 kalm stil uur=8-18
@ in de praktijk
> Met de huisarts. Ik heb een jongen met een buik als een plank. Dit is een gescheurde blindedarm.
? Huisarts: gescheurde blindedarm
gebeurd: Hij liep al drie dagen met buikpijn naar school.
aanspreekbaar!: Ja, hij is stil en bleek.
ademt: Snel.
klachten!: Veertig graden koorts, hij ligt helemaal opgerold.
leeftijd: Elf.
waarheen!: Het dichtstbijzijnde ziekenhuis met een kinderafdeling.
spoed!: Hij moet vandaag nog onder het mes.
waarmee: In mijn praktijk.
= AMB
- Infuus loopt. Wij gaan rijden.
* Blindedarm gescheurd/KIND/KIND/1/10-12
1 De blindedarm mocht mee naar de spreekbeurt.
2 Hij had een ontsteking in zijn hele buik.
3 De ontsteking zat al in zijn bloed.
`);
