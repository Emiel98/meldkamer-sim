/** Verkeer: ongevallen, beknelling, dronken rijders en alles wat op de weg hoort of juist niet. */
import { lees } from './lees';

export const VERKEERREEKS = lees(`
# bakfiets verkeer 1 v36 paniek verkeer uur=7-20
@ op de kruising
> Een moeder met een bakfiets is aangereden! Er zaten drie kinderen in!
? Bakfiets met kinderen aangereden
gebeurd: De auto reed door rood en raakte de bak!
aantal!: Vier! De moeder en drie kleintjes!
aanspreekbaar!: De moeder wel! Eén kindje zegt niets!
ademt: Ja, hij ademt! Hij kijkt voor zich uit!
letsel!: De moeder haar been ligt open! Dat kindje heeft een bult!
rijbaan!: Alles ligt op de weg! Ook de boodschappen!
voertuig: Een witte auto, de bestuurder staat erbij!
bekneld: Nee!
+nietbewegen: We houden ze allemaal stil!
+afstand: Een vrachtwagen staat dwars voor ons!
waarmee: Bij de kinderen!
= PO AMB
- Eén kind heeft hoofdletsel, de moeder een open beenwond.
^ Het kind wordt suf. Wij hebben meer ambulances nodig. => AMB3 MMT
* Hoofdletsel/KIND/KIND/1/2-6
* Been open/TRAUMA/SEH/2/30-40
1 Alle vier weer thuis. De helmpjes hebben hun werk gedaan.
2 Het kind bleef een week in het ziekenhuis.
3 Voor één kind kwam de hulp te laat.

# trekkerfiets verkeer 1 m17 bang wind uur=7-20
@ op de landweg
> Mijn klasgenoot is van de weg gereden door een trekker. Hij ligt in de sloot.
? Fietser door trekker van de weg gereden
gebeurd: Die trekker had een brede kar erachter. Hij heeft het niet gemerkt.
aanspreekbaar!: Hij rilt en hij zegt dat hij het koud heeft.
ademt: Ja.
letsel!: Zijn arm zit in een knik. Zijn hoofd bloedt.
leeftijd: Zestien.
voertuig: Een groene trekker, die is doorgereden.
rijbaan: Zijn fiets ligt op de weg.
bekneld: Nee, hij ligt tegen de kant.
+nietbewegen: Ik sta in het water en houd hem vast.
veilig: Er komt hier bijna niemand.
waarmee: Bij hem in de sloot.
= PO AMB
- Hij is uit het water. Arm gebroken en onderkoeld.
* Arm gebroken, onderkoeld/TRAUMA/SEH/2/15-17
1 Hij kreeg gips en een nieuwe fiets van de boer, die zich dezelfde avond meldde.
2 Hij lag vier dagen in het ziekenhuis.
3 Hij lag te lang in het koude water.

# scootmobiel verkeer 2 m44 kalm verkeer uur=8-20
@ op het zebrapad
> Goedemiddag, een mevrouw is met haar scootmobiel van de stoep gekukeld. Hij ligt boven op haar.
? Vrouw onder omgevallen scootmobiel
gebeurd: Ze wilde uitwijken voor een duif.
aanspreekbaar!: Ja, ze moppert op die duif.
ademt: Ja.
letsel!: Haar enkel zit eronder. En haar pols is dik.
leeftijd: Drieëntachtig.
bekneld!: Ja, een beetje. Hij is te zwaar voor mij alleen.
rijbaan: Ze ligt half op de weg.
klachten: Ze slikt bloedverdunners.
+nietbewegen: Ik heb een jas onder haar hoofd gelegd.
+rustig: Ze wil een sigaret.
waarmee: Naast haar.
= PO AMB
- Scootmobiel eraf. Haar pols is gebroken.
^ Ze heeft ook haar hoofd geraakt en wordt slaperig. => TS AMB2 prio1 slechter:Bloeding in het hoofd
* Pols en enkel gebroken/BOT/SEH/2/81-85
1 Ze rijdt alweer, met gips en een toeter. Voor de duiven.
2 Ze moet zes weken naar een zorghotel.
3 De bloeding in haar hoofd werd te laat gezien.

# hertauto verkeer 1 v41 bang wind uur=17-8
@ op de weg door het bos
> Er is een hert door onze voorruit gekomen! Mijn man zit onder het bloed!
? Hert door voorruit van auto
gebeurd: Hij sprong zo uit het donker! Hij ligt nu op de achterbank!
aanspreekbaar!: Mijn man zegt mijn naam steeds!
ademt: Ja!
letsel!: Zijn gezicht zit vol glas! Hij kan zijn ogen niet opendoen!
leeftijd: Vijfenveertig!
bekneld!: Nee, maar dat dier schopt!
rijbaan: We staan midden op de weg, zonder licht!
aantal: Alleen hij! Ik heb niks!
+afstand: We zijn eruit gekropen!
+rustig: Ik houd zijn hand vast!
waarmee: In de berm!
= PO AMB
x dier
- Hij heeft diepe snijwonden. Het hert is overleden.
* Snijwonden in het gezicht/TRAUMA/SEH/2/43-47
1 Zijn ogen zijn gered. Hij rijdt niet meer door het bos.
2 Hij kreeg zestig hechtingen.
3 Een andere auto zag hen te laat op de weg.

# overstekend verkeer 1 m26 paniek verkeer uur=20-5
@ op de weg
> Ik heb iemand aangereden! Hij stak ineens over! Hij had zwarte kleren aan!
? Voetganger aangereden in het donker
gebeurd!: Ik zag hem pas toen hij op mijn motorkap lag!
aanspreekbaar!: Nee! Hij kreunt alleen!
ademt!: Ja, het klinkt nat!
letsel!: Zijn been staat de verkeerde kant op en zijn hoofd bloedt!
leeftijd: Een jaar of dertig!
rijbaan!: Hij ligt op de weg! Ik heb mijn auto dwars gezet!
bekneld: Nee, hij ligt ervoor!
aantal: Alleen hij!
+nietbewegen: Ik durf hem niet aan te raken!
+rustig: Ik reed niet te hard! Echt niet!
waarmee: Naast hem, op mijn knieën!
= PO AMB
- Ernstig gewond. Wij maken hem klaar voor vervoer.
^ Hij ademt slecht en zijn hoofdletsel is ernstig. => AMB2 MMT slechter:Ernstig hoofdletsel
* Hoofd en been/TRAUMA/TRAUMA/1/27-34
1 Hij overleefde het na drie operaties. De bestuurder bezocht hem elke week.
2 Hij ligt nog in slaap.
3 Hij overleed op de weg.

# speedpedelec verkeer 1 v52 gehaast verkeer uur=6-21
@ op het fietspad
> Twee fietsers zijn frontaal op elkaar geknald! Zo'n snelle elektrische en een man van tachtig!
? Frontale botsing tussen twee fietsers
gebeurd: In de bocht bij het tunneltje. Geen van beiden remde.
aantal!: Twee gewonden.
aanspreekbaar!: De jonge wel. De oude meneer ligt heel stil.
ademt!: Ja, maar hij snurkt.
letsel!: Hij bloedt uit zijn oor. Zij heeft haar schouder uit de kom, denk ik.
rijbaan: Het fietspad is dicht.
leeftijd: Hij is tachtig, zegt ze. Zij is dertig.
bekneld: Nee.
+nietbewegen: Ik zit bij meneer.
+opvang: Mijn man staat aan de weg.
waarmee: Bij het tunneltje.
= PO AMB
- Twee gewonden, de man is er slecht aan toe.
~ Wij kunnen er maar één meenemen. Graag een tweede ambulance. => AMB2
* Schedelletsel/NEURO/TRAUMA/1/78-82
* Schouder uit de kom/BOT/SEH/3/28-32
1 De oude heer herstelt. Er staat nu een spiegel in de bocht.
2 Hij woont voortaan in een verpleeghuis.
3 Meneer overleed dezelfde avond.

# kanaalbrug bekneld 1 m48 paniek verkeer
@ bij de brug
> Er zit een vrachtwagen klem onder het viaduct! De cabine is helemaal plat!
? Vrachtwagen vastgereden onder viaduct
gebeurd: Hij was te hoog! Er staat een bord van drie meter zestig!
bekneld!: Ja! De chauffeur zit vast tussen het stuur en het dak!
aanspreekbaar!: Hij praat, in het Pools of zoiets!
letsel!: Ik zie alleen zijn arm! Die bloedt!
aantal: Alleen hij, denk ik!
rijbaan!: De weg is helemaal dicht!
gas!: Er loopt diesel over straat!
ademt: Ja!
+afstand: We gaan onder het viaduct vandaan!
+rustig: Er is een vrouw die met hem kan praten!
waarmee: Naast de cabine!
= HV TS AMB VK
x rws berger
- Wij knippen het dak open. Hij is wakker.
^ Er vallen stukken beton uit het viaduct. Alles moet weg. => HW NH2 MMT
* Bovenlijf bekneld/TRAUMA/TRAUMA/1/35-55
1 Hij kwam eruit met een gebroken arm en een plat dak.
2 Het viaduct is een maand dicht. De chauffeur revalideert.
3 Hij zat te lang klem.

# boomauto bekneld 1 v23 paniek stil uur=20-6
@ op de landweg
> Er staat een auto tegen een boom! Er zitten vier jongens in! Eén hangt half uit het raam!
? Auto tegen boom, vier inzittenden
gebeurd!: Ik hoorde de klap in mijn bed!
aantal!: Vier!
bekneld!: De bestuurder zit muurvast! Zijn benen zijn weg onder het dashboard!
aanspreekbaar!: Twee wel, twee niet!
letsel: Overal bloed! Ik heb alleen een EHBO-doosje!
ademt: Die uit het raam hangt ademt heel zacht!
gas!: Het ruikt naar benzine!
rijbaan: Er komt hier niemand!
+afstand: Mijn vader houdt een brandblusser klaar!
+nietbewegen: We laten ze zitten!
waarmee: Bij het achterportier!
= HV TS AMB VK
- Vier zwaargewonden. Dit is te veel voor één ambulance.
^ Er moet een groter team komen. Twee zijn er buiten kennis. => AMB4 MMT OVDG
* Ernstig hoofdletsel/TRAUMA/TRAUMA/1/18-21
* Benen bekneld/TRAUMA/TRAUMA/1/18-22
* Borstletsel/TRAUMA/TRAUMA/2/18-22
1 Alle vier leven nog. De hele school stuurde kaarten.
2 Eén jongen ligt nog in coma.
3 Twee van de vier haalden het niet.

# betonwagen bekneld 1 m40 gehaast verkeer uur=6-19
@ op de rotonde
> Een betonwagen is omgevallen, boven op een personenauto! Ik hoor iemand toeteren!
? Betonwagen op personenauto gevallen
gebeurd: Hij nam de rotonde veel te hard en toen ging hij om!
bekneld!: Ja! Het dak is ingedrukt tot het stuur!
aantal!: In de auto zit een vrouw. De chauffeur van de betonwagen is eruit!
aanspreekbaar!: Ze toetert als ik roep! Dus ja!
letsel: Ik kan er niet bij!
ademt: Ze leeft!
rijbaan!: Alles staat vast. Het beton loopt over de weg!
gas: Ik ruik niets.
+afstand: Die trommel draait nog! We gaan weg!
+rustig: Ik roep dat er hulp komt!
waarmee: Naast het wrak!
= HV TS AMB VK
x berger
- Eerst stutten. Ik heb oogcontact met mevrouw.
~ Wij hebben een kraan nodig en een arts erbij. => MMT
* Hoofd en nek/TRAUMA/TRAUMA/1/30-55
1 Ze lag in een holte van een halve meter. Ze belde zelf haar man.
2 Ze zat drie uur vast en verloor een been.
3 Het beton werd hard voordat ze eruit was.

# caravanslinger bekneld 1 v50 paniek verkeer maand=5-9 terrein=snelweg
> Een auto met caravan is geslipt en over de kop geslagen! De caravan ligt in stukken!
? Auto met caravan over de kop
gebeurd!: Hij begon te slingeren en toen hield het niet meer op!
aantal!: Een gezin! Twee volwassenen en twee kinderen!
bekneld!: De vader zit klem! De kinderen zijn eruit!
aanspreekbaar: De kinderen huilen! De vader ook, geloof ik!
letsel!: Zijn arm zit onder het portier!
rijbaan!: Twee rijstroken dicht! Er ligt een fornuis op de weg!
ademt: Ja!
paal: Er staat iets op een groen bordje, wacht!
+afstand: We staan allemaal achter de vangrail!
+rustig: Ik heb de kinderen bij me!
waarmee: Achter de vangrail!
= HV TS AMB VK
x rws berger
- De vader is bijna los. De rest heeft schrammen.
^ Er rijdt een auto in op de file erachter. Daar zijn ook gewonden. => AMB3 NH2 TS2
* Arm verbrijzeld/TRAUMA/TRAUMA/2/36-46
* Geschrokken, schrammen/KIND/SEH/3/5-11/blijft
1 De vakantie ging niet door, maar iedereen is thuis.
2 De vader mist een hand.
3 Bij de tweede botsing viel een dode.

# mistbank meer 1 m39 bang verkeer weer=mist terrein=snelweg
> Je ziet hier geen hand voor ogen en ze rijden allemaal op elkaar! Ik hoor alleen maar klappen!
? Kettingbotsing in dichte mist
gebeurd!: Ik stond al stil en toen kreeg ik er van achteren drie op!
aantal!: Ik zie tien auto's, maar ik hoor er veel meer!
letsel!: Een vrouw heeft een open been! Een man zit met zijn hoofd op de toeter!
bekneld!: Er zitten mensen vast, ja!
aanspreekbaar: Sommige wel!
rijbaan!: Alles is dicht! En ze blijven komen!
ademt: Dat weet ik niet van allemaal!
paal: Ik kan het bordje niet lezen, het is te mistig!
+afstand: We klimmen over de vangrail!
waarmee: Achter de vangrail, in het gras!
= AMB2 OVDG TS PO
x rws
- Wij tellen achttien voertuigen. Er zijn zeker zes gewonden.
^ Er brandt een vrachtwagen middenin. Er zitten nog mensen vast. => TS3 HV AMB4
* Open beenbreuk/TRAUMA/TRAUMA/2/25-60
* Hoofdletsel/TRAUMA/TRAUMA/1/30-60
* Nekpijn/WOND/SEH/3/20-65/blijft
1 Achttien auto's kapot, iedereen leeft nog.
2 De snelweg was een dag dicht. Negen mensen liggen in het ziekenhuis.
3 Hulp kon er niet op tijd bij.

# touringcar meer 1 v44 paniek verkeer uur=7-23
@ op de weg
> Een touringcar ligt op zijn kant! Vol met kinderen! Ze klimmen door het dakluik naar buiten!
? Touringcar met schoolkinderen gekanteld
gebeurd!: Hij moest uitwijken en zakte weg in de berm!
aantal!: Vijftig kinderen en vier leraren! Ik weet niet hoeveel er gewond zijn!
letsel!: Gebroken armen, overal glas! Een jongen heeft iets in zijn buik!
bekneld!: Een lerares zit vast onder een stoel!
aanspreekbaar: De meeste huilen! Dat is goed, toch?
ademt: Ja!
rijbaan: De weg is dicht!
gas: Het ruikt naar diesel!
+afstand: We zetten ze in het weiland, per klas!
+rustig: Ze zingen! Ze zijn begonnen met zingen!
waarmee: In het weiland, tussen de kinderen!
= AMB2 OVDG TS PO
x berger gemeente
- Wij verdelen de kinderen in rood, geel en groen. Er zijn er drie rood.
^ Er zijn meer zwaargewonden dan gedacht. => AMB5 MMT HV
* Buikletsel door glas/TRAUMA/KIND/1/9-12
* Arm gebroken/KIND/KIND/2/9-12
* Schrammen/KIND/SEH/3/9-12/blijft
1 Na een nacht waren ze allemaal weer thuis. Eén klas, vijftien gipsen armen.
2 Twee kinderen liggen nog in het ziekenhuis.
3 Eén leerling overleefde het niet.

# tramauto meer 1 m31 gehaast verkeer uur=6-24
@ bij de tramhalte
> Een tram is ontspoord en in een winkel gereden! Er zitten mensen in en er stonden mensen voor!
? Tram ontspoord en winkel in gereden
gebeurd!: Hij kwam zo door de bocht en ging rechtdoor!
aantal!: Zeker vijftien gewonden! Er ligt iemand onder de voorkant!
bekneld!: Ja, onder de tram!
letsel!: Glas, botten, alles!
aanspreekbaar!: Degene eronder praat nog!
gas: Er vonkt een kabel op straat!
binnen: In de winkel waren ook klanten!
rijbaan: Alles ligt stil!
+afstand: Weg van die kabel! Weg!
+opvang: We maken de stoep vrij!
waarmee: Voor de winkel!
= AMB2 OVDG TS PO
x net
- De stroom is eraf. Wij tillen de tram met luchtkussens.
^ De gevel van de winkel kan instorten. Er zitten nog klanten in. => HV TS2 AMB4
* Bekken en benen bekneld/TRAUMA/TRAUMA/1/25-60
* Snijwonden/WOND/SEH/2/20-70
* Schrammen/WOND/SEH/3/16-70/blijft
1 De man onder de tram loopt weer. De winkel heet nu De Halte.
2 Vier mensen zijn geopereerd.
3 De gevel kwam naar beneden terwijl er nog iemand binnen was.

# slingeraar dronken 2 v29 gehaast verkeer uur=16-5
@ op de weg
> Er rijdt een busje voor me dat steeds de stoep raakt. Er zitten kinderstoeltjes in.
? Slingerend busje, mogelijk kinderen aan boord
gebeurd: Hij miste net een lantaarnpaal. Hij rijdt dertig en dan ineens tachtig.
voertuig!: Een blauw busje met een sticker van een voetbalclub.
vlucht!: We rijden nu langs het zwembad, richting het centrum.
dader: Een man, zijn hoofd zakt steeds naar voren.
signalement: Een grijze baard.
aantal!: Ik zie één klein hoofdje achterin.
rijbaan: Iedereen gaat voor hem opzij.
wapens: Nee.
+afstand: Ik blijf er ver achter, met mijn alarmlichten aan.
+blijf: Ja, mijn vriend houdt de telefoon vast.
waarmee: In de auto erachter.
= VK
- Busje staat aan de kant. Het kind is in orde, de vader is dronken.
^ Hij geeft gas en rijdt van ons weg. => NH2 prio1
v 1 Man van 41, dronken achter het stuur met een kind slecht=0
1 Het kind zit bij opa en oma. De sleutels zitten bij ons.
2 Hij raakte drie auto's voordat hij stopte.
3 Hij reed tegen een boom.

# grasmaaierrijder dronken 3 m62 kalm straat uur=12-24
@ op de weg
> Goedenavond, er rijdt een man op een zitmaaier over de provinciale weg. Hij heeft een krat bier achterop.
? Man op zitmaaier op de weg, mogelijk dronken
gebeurd: Hij ging naar de avondwinkel, zei hij. Zijn rijbewijs is hij kwijt.
voertuig!: Een oranje maaier. Het mes draait nog.
vlucht!: Naar het volgende dorp, met acht kilometer per uur.
signalement: Een strohoed en een sigaar.
aantal: Alleen hij.
rijbaan!: Er zit een rij van dertig auto's achter.
wapens: Nou, dat mes dus.
+afstand: Wij blijven erachter. Dat kan niet anders.
waarmee: In die rij.
= VK
- Meneer blies drie keer te veel. De berm is wel keurig.
v 1 Man van 59, dronken op een zitmaaier
1 Zijn vrouw haalde hem op, met een blik dat koeien doet omvallen.
2 De file was vijf kilometer lang.
3 Hij viel in slaap en reed een sloot in.

# spookfiets spook 1 m55 bang verkeer uur=19-6 terrein=snelweg
> Er rijdt een fatbike op de snelweg! Tegen het verkeer in! Zonder licht!
? Fatbike rijdt tegen het verkeer in op snelweg
gebeurd: Ik schrok me rot! Hij zat te bellen!
voertuig!: Een zwarte fatbike met twee jongens erop!
rijbaan!: Op de vluchtstrook, maar hij slingert!
vlucht!: Hij gaat richting het tankstation!
aantal: Twee.
paal!: Ik ben er alweer voorbij, een kilometer terug ongeveer.
signalement: Eén met een witte capuchon.
letsel: Nog niet!
+afstand: Ik stop bij het tankstation.
waarmee: In mijn auto.
= VK PO
x rws
- Er staan rode kruisen boven de weg. Wij hebben ze in beeld.
1 Ze volgden hun telefoon. Hun ouders volgden hun telefoon ook, en waren er eerder.
2 Een auto moest hard uitwijken en raakte de vangrail.
3 De tweede auto zag ze niet.

# opaspook spook 1 v33 paniek verkeer terrein=snelweg
> Er komt een auto recht op ons af! Met zijn alarmlichten aan! Hij denkt dat wij fout zitten!
? Spookrijder op snelweg
gebeurd!: Mijn vriend gooide het stuur om! Het scheelde een meter!
voertuig!: Een klein grijs autootje, heel netjes!
rijbaan!: Op de linkerbaan! Dat is voor hem de rechter!
vlucht!: Hij rijdt van de afslag weg, de verkeerde kant op!
signalement!: Een oude man met een hoed!
aantal: Er zat iemand naast hem, met een kaart!
paal: Vierendertig komma iets!
letsel: Nee! Nog niet!
+afstand: We staan op de vluchtstrook, achter de vangrail!
waarmee: Achter de vangrail!
= VK PO
x rws
- Wij rijden naast hem met zwaailicht. Hij zwaait terug.
^ Hij is op een andere auto gebotst. => AMB2 TS NH2
1 Hij draaide keurig om op de vluchtstrook en leverde zijn rijbewijs in.
2 Er vielen twee gewonden bij een uitwijkmanoeuvre.
3 Het werd een frontale botsing.

# matrasweg lading 1 m45 gehaast verkeer terrein=snelweg
> Er is een heel bankstel van een aanhanger gevallen! Het staat rechtop op de middelste baan!
? Bankstel op de snelweg
gebeurd: Twee stoelen, een bank en een lamp. Je zou er zo gaan zitten.
rijbaan!: De middelste baan. Iedereen schiet er links en rechts langs.
aantal!: Er staat al één auto tegen de vangrail. Die man stapt uit.
paal!: Bij eenentwintig en nog wat, rechts.
voertuig!: Een witte auto met een open aanhanger. Die rijdt gewoon door.
letsel: Hij wrijft over zijn nek.
veilig: Ik sta achter de vangrail.
+afstand: Ik wilde de lamp nog pakken. Nee.
waarmee: Achter de vangrail.
= VK
x rws
- Baan dicht. Wij tillen de woonkamer opzij.
^ Er is een motorrijder tegen de bank gereden. => NH2 AMB MMT
1 De eigenaar kwam terug voor de lamp. Hij kreeg de rekening erbij.
2 Vier auto's hebben schade.
3 De motorrijder overleefde het niet.

# kippenwagen lading 2 v38 verward verkeer
@ op de weg
> Er zijn duizenden kippen op de weg. Ze komen uit een vrachtwagen die open staat.
? Vrachtwagen verliest duizenden kippen
gebeurd: Er knapte iets en toen was alles wit. Het lijkt wel sneeuw, maar het kakelt.
rijbaan!: Beide kanten. Niemand durft meer te rijden.
aantal!: De chauffeur zegt vierduizend.
voertuig!: Een vrachtwagen met gele kratten.
letsel: Van de kippen of van de mensen?
paal: Er staat geen bordje hier.
veilig: Ja. Er zit er eentje bij mij op schoot.
+afstand: Ik blijf in de auto. Zij ook.
waarmee: In mijn auto, met een kip.
= VK
x dier berger
- Wij zijn aan het vangen. Dit gaat even duren.
1 Drieduizend negenhonderd zijn terug. De rest woont nu in de buurt.
2 De weg was vier uur dicht.
3 Een automobilist schrok en reed een sloot in.

# bijenkast lading 2 m50 gehaast verkeer uur=6-22 maand=4-9
@ op de weg
> Ik ben imker en ik ben zes kasten verloren op de weg. Twee miljoen bijen, en ze zijn boos.
? Bijenkasten van aanhanger gevallen
gebeurd: De spanband knapte. Ik schaam me dood.
rijbaan!: De kasten liggen over de hele breedte.
aantal!: Er zit een man in zijn auto die al vijf keer gestoken is.
letsel!: Zijn oor is zo groot als een schoteltje.
klachten: Hij is niet allergisch, zegt hij.
voertuig: Mijn aanhanger staat in de berm.
paal: Nee, dit is een gewone weg.
veilig: Ik heb een pak aan. Voor u heb ik er ook nog één.
+afstand: Iedereen moet zijn ramen dichthouden.
waarmee: Tussen de kasten.
= VK
- Wij zetten de weg ver af en laten hem zijn werk doen.
^ Een motorrijder reed erdoorheen en krijgt geen lucht. => AMB NH2 prio1
1 Met rook en geduld zat het hele volk er tegen de avond weer in.
2 De weg was tot het donker dicht.
3 Er werd iemand gestoken die wel allergisch was.

# lekkeband pech 3 v26 bang verkeer terrein=snelweg uur=18-6
> Hoi, ik heb een lekke band en ik sta op de vluchtstrook. Het is donker en ze rijden zo hard.
? Lekke band op vluchtstrook
gebeurd: Ik hoorde geklapper en nu sta ik scheef.
rijbaan!: Op de vluchtstrook, maar mijn spiegel steekt uit.
voertuig!: Een klein geel autootje.
paal!: Zestien komma vier, links.
aantal: Alleen ik.
veilig!: Ik zit nog in de auto. Is dat goed?
+afstand: Oké, ik klim over de vangrail.
+rustig: Ik sta nu in het gras. Dat voelt beter.
waarmee: Achter de vangrail.
! berger
1 De bergingswagen was er snel. Ze heeft nu een reservewiel en een deken in de auto.
2 Ze stond een uur in de kou.
3 Een vrachtwagen raakte haar autootje.

# verkeerdebrandstof pech 3 m34 boos verkeer uur=6-23
@ op de kruising
> Ik heb benzine in mijn diesel gegooid! En nu sta ik stil op de kruising!
? Auto stil op kruising na verkeerd tanken
gebeurd: Ik was aan het bellen bij de pomp. Stom, stom, stom!
rijbaan!: Midden op de kruising! Iedereen toetert!
voertuig!: Een grijze bestelbus vol met taarten!
aantal: Alleen ik en vierentwintig taarten.
paal: Nee, dit is in de stad.
veilig: Ik sta naast de bus te zwaaien.
+afstand: Ik ga op de stoep staan.
+rustig: Er is een bruiloft om drie uur!
waarmee: Op de stoep.
! berger
1 De berger bracht de taarten er ook meteen heen.
2 De kruising stond een halfuur vast.
3 Er reed iemand achter op de taarten.

# tegels snelwegschade 2 v48 kalm verkeer terrein=snelweg
> Goedemiddag, er is een geluidsscherm half losgewaaid. Het hangt over de vluchtstrook.
? Geluidsscherm hangt los langs snelweg
gebeurd: Het klappert met elke vrachtwagen die langskomt.
rijbaan!: Het hangt nu nog boven de vluchtstrook.
paal!: Zevenenveertig komma één, rechts.
aantal: Niemand geraakt.
letsel: Nee.
veilig: Ja, ik rijd alweer. Mijn man leest de bordjes.
+afstand: We zijn niet gestopt.
waarmee: Op de bijrijdersstoel.
! rws
1 Een uur later zat het weer vast, met twaalf bouten.
2 Eén rijstrook was de hele middag dicht.
3 Het scherm viel op een auto.

# matrixbord snelwegschade 3 m41 kalm verkeer terrein=snelweg
> Hallo, alle borden boven de snelweg geven honderdtachtig aan. Dat lijkt mij niet de bedoeling.
? Matrixborden geven verkeerde snelheid aan
gebeurd: Ik zag eerst een kruis, toen een pijl en nu dit.
rijbaan!: Iedereen gaat ineens gas geven. Ik niet hoor.
paal!: Tussen twaalf en veertien, links.
aantal: Geen ongelukken gezien.
veilig: Ja, ik rijd honderd.
letsel: Nee.
waarmee: In mijn auto, handsfree.
! rws
1 Een technicus had zijn koffie op de knoppen gezet.
2 Er waren die middag wel erg veel flitsfoto's.
3 Er kwam een kettingbotsing door de verwarring.

# zandweg wegdek 2 m47 gehaast verkeer uur=6-21
@ op de weg
> Er heeft een kiepwagen zijn hele lading modder verloren! Het is een glijbaan!
? Modder op de weg, spekglad
gebeurd: Zijn klep ging open. Hij heeft het nog niet eens door.
rijbaan!: Tweehonderd meter lang, over de hele breedte.
aantal!: Een scooter is onderuit gegaan, maar die staat alweer.
letsel: Schaafplekken, meer niet.
voertuig: Een gele kiepwagen, richting de zandafgraving.
veilig: Ja, ik sta in de berm.
+afstand: Ik zwaai met mijn hesje.
waarmee: In de berm.
! gemeente
1 De veegwagen was er snel. De chauffeur kwam met een schep terug.
2 Er zijn vier auto's in de berm beland.
3 Een motorrijder schoof onder een tegenligger.

# lantaarn wegdek 3 v61 kalm straat uur=20-6
@ in de straat
> Goedenavond, er ligt een lantaarnpaal over de stoep. Hij brandt nog.
? Omgevallen lantaarnpaal op stoep
gebeurd: Doorgeroest, denk ik. Hij ging heel langzaam.
rijbaan!: De auto's kunnen erlangs. Voetgangers niet.
aantal!: Niemand geraakt. Een fiets is wel plat.
gas: Nee, er zit wel een draadje los.
veilig: Ja, ik heb mijn hond binnen gezet.
+afstand: Ik blijf van dat draadje af.
waarmee: Voor mijn huis.
! gemeente
1 De paal was dezelfde avond weg. De fiets wordt vergoed.
2 De straat was drie dagen donker.
3 Een voorbijganger struikelde over de draad.

# waterspuit wegdek 2 v37 gehaast water uur=6-23
@ in de straat
> De straat zakt in! Er komt water onder de stenen vandaan en er staat een vrachtwagen op!
? Straat verzakt door lekke waterleiding
gebeurd: Eerst een plasje. Nu zit er een gat waar zijn achterwiel in hangt.
rijbaan!: Er kan niemand meer door.
aantal: De chauffeur is eruit gesprongen. Hij heeft niets.
gas!: Ik ruik geen gas. Er loopt hier wel een leiding.
gebouw: Het gat komt al bij de gevel van de kapper.
veilig: We staan een eind terug.
+afstand: Iedereen achter de bloembakken!
waarmee: Bij de bloembakken.
! gemeente
1 De waterleiding is dicht en de vrachtwagen is eruit getild.
2 De hele straat ligt een maand open.
3 De gevel van de kapper scheurde.

# ladderauto verlaten 2 v55 kalm wind uur=20-7
@ op de landweg
> Hallo, er ligt een auto op zijn dak in het weiland. De lichten branden nog, maar ik zie niemand.
? Auto op zijn kop in weiland, geen inzittenden
gebeurd: De koeien staan eromheen. Daardoor viel het me op.
binnen!: Ik heb geschenen met mijn telefoon. Er ligt een schoen.
voertuig!: Een rode sportwagen.
aantal!: Ik zie niemand. Er zijn wel sporen in het gras.
letsel: Er zit bloed op het raam.
rijbaan: Hij ligt helemaal van de weg af.
vlucht: De sporen gaan naar het bos.
veilig: Ja, de koeien zijn vriendelijk.
+afstand: Ik klim niet over het hek.
waarmee: Bij het hek.
= PO
- Motor is nog warm. Wij volgen het spoor.
~ Er loopt hier iemand gewond rond. Graag een hond. => HG
^ De bestuurder is gevonden, onderkoeld en met een hoofdwond. => AMB NH2 prio1
1 Hij zat op een boomstam met één schoen en veel spijt.
2 Hij was naar huis gelopen en deed alsof de auto gestolen was.
3 Hij werd de volgende ochtend gevonden, te laat.

# deurhek verlaten 2 m36 bang straat uur=6-24
@ op de parkeerplaats
> Er staat een auto met draaiende motor en een huilende baby erin. Er is niemand bij.
? Baby alleen in auto met draaiende motor
gebeurd: Ik sta hier al tien minuten. Er komt niemand.
binnen!: Een baby van een paar maanden, in een stoeltje.
voertuig!: Een groene auto, de deuren zitten op slot.
aantal: Alleen de baby.
aanspreekbaar: Hij huilt heel hard. Dat is goed, zegt mijn vrouw.
letsel: Nee, wel een rood hoofdje.
rijbaan: Hij staat netjes in een vak.
veilig: Ja.
+rustig: Mijn vrouw zingt door het raam.
waarmee: Naast de auto.
= PO
- De vader stond in de rij voor een cadeaupapiertje. Hij had de sleutel laten zitten.
^ De auto begint te rollen, hij staat niet op de handrem. => TS NH2 prio1
1 De ruit is kapot en de baby lacht alweer.
2 De baby was oververhit, maar herstelde snel.
3 De auto rolde door tot tegen een muur.

# aanrijhelikopter zwaar 1 v31 paniek verkeer uur=7-20
@ op het spoorviaduct
> Een wielrenner is van het viaduct gevallen! Hij werd geraakt door een spiegel van een bus!
? Wielrenner van viaduct gevallen
gebeurd!: Hij ging zo over de reling! Vijf meter naar beneden!
aanspreekbaar!: Nee! We staan nu bij hem!
ademt!: Ja, maar heel raar! Snel en dan niets!
letsel!: Zijn bekken is scheef! Zijn helm is in tweeën!
leeftijd: Hij heeft een pasje, negenendertig!
rijbaan: Hij ligt in het gras, naast het fietspad!
voertuig: De bus staat boven stil!
bekneld: Nee!
+nietbewegen: Niemand raakt hem aan!
+opvang: Mijn zus staat boven te zwaaien!
waarmee: Onder het viaduct!
= AMB PO
- Zwaargewond. Wij hebben meer handen nodig.
^ Hij ademt niet meer zelf. => MMT AMB2 TS slechter:Zwaar letsel na val, ademt niet zelf
* Val van vijf meter/TRAUMA/TRAUMA/1/37-41
1 Een jaar later fietste hij weer over datzelfde viaduct.
2 Hij revalideert nog. Zijn been wil niet.
3 Hij overleed onder het viaduct.

# overwegklap bekneld 1 m29 bang verkeer uur=5-22
@ op de spoorwegovergang
> Een trein heeft een auto geraakt! De auto ligt vijftig meter verder!
? Trein raakt auto op overweg
gebeurd!: Hij wilde nog snel onder de bomen door!
aantal!: Er zit een vrouw in de auto! En de trein is vol!
bekneld!: Ja, ze zit helemaal vast!
aanspreekbaar!: Ze fluistert iets! Ik versta haar niet!
ademt: Ja!
letsel!: Haar hele rechterkant!
rijbaan: De overweg is dicht!
gas: Er lekt iets uit de auto!
+afstand: De machinist zegt dat er geen treinen meer komen!
+rustig: Ik zeg dat er hulp komt!
waarmee: Bij de auto!
= HV TS AMB VK
- Zij is bij kennis. Wij knippen de zijkant weg.
~ In de trein zijn ook mensen gevallen. Graag nog een ambulance en een arts. => AMB2 MMT
* Zwaar letsel aan de rechterkant/TRAUMA/TRAUMA/1/28-50
1 Ze overleefde het. Ze wacht nu altijd, ook als de bomen open zijn.
2 Ze mist een arm.
3 Ze werd te laat uit de auto gehaald.
`);
