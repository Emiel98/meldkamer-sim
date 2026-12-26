/** Politie: overlast, vernieling, verwarde en vermiste mensen, dieren op de weg. */
import { lees } from './lees';

export const ONRUSTREEKS = lees(`
# hanggroep overlast 3 v57 boos straat uur=18-3
@ bij de speeltuin
> Er zit weer een groep in de speeltuin met harde muziek en lachgas. Elke avond!
? Groep veroorzaakt overlast in speeltuin
gebeurd: De hele zandbak ligt vol patronen. En morgen spelen daar kleuters!
dader!: Ja, een stuk of twaalf.
aantal!: Twaalf. En drie auto's met open deuren.
wapens: Nee.
signalement: Trainingspakken en een hele grote speaker.
vlucht: Als jullie komen, zitten ze zo in die auto's.
veilig: Ik kijk vanaf mijn balkon.
+afstand: Ik ga er niet meer heen, vorige keer kreeg ik een ei.
waarmee: Op mijn balkon.
= PO
- De speaker is uit en de zandbak wordt opgeruimd. Door henzelf.
^ Ze omsingelen onze auto. => NH2 prio1
1 Er hangt nu een camera, en de schommels zijn weer van de kleuters.
2 Ze zitten nu twee straten verder.
3 Er werd een bewoner in elkaar geslagen.

# trouwstoet overlast 2 m45 gehaast verkeer uur=11-20
@ op de weg
> Er rijdt een trouwstoet van twintig auto's en ze blokkeren de hele weg! Ze dansen op het asfalt!
? Trouwstoet blokkeert de weg
gebeurd: De voorste ging dwars staan. En nu schiet er iemand in de lucht!
dader!: Ja, ze staan allemaal stil.
aantal!: Twintig auto's, een man of zestig.
wapens!: Iemand schoot met iets! Misschien een alarmpistool!
rijbaan!: Niemand kan erlangs. Er staat een ambulance vast!
voertuig: Allemaal dure huurauto's met linten.
veilig: Ik zit in mijn auto.
+afstand: Ik blijf zitten.
waarmee: In mijn auto, tien auto's erachter.
= PO
- De weg is vrij. Het alarmpistool hebben wij.
^ Ze willen niet weg en gaan om ons heen staan. => NH3 prio1
1 De bruid stapte uit en zei sorry. Er waren achttien boetes.
2 De file was een uur lang. Vier rijbewijzen zijn ingenomen.
3 Een kogel kwam terug naar beneden.

# circusmuziek overlast 3 v66 boos feest uur=22-6
> Mijn onderbuurman speelt accordeon. Het is midden in de nacht. Hij speelt ook nog vals!
? Buurman speelt accordeon in de nacht
gebeurd: Al drie uur. Steeds hetzelfde nummer. Hij blijft hangen bij het refrein.
dader!: Ja, luister maar! Hoort u het?
aantal!: Eén accordeon. Er zingt ook een hond mee.
wapens: Alleen die accordeon.
letsel: Mijn oren.
veilig: Ja.
+afstand: Ik heb al met de bezem gestampt.
waarmee: In mijn bed.
= PO
- Meneer is net gescheiden. Hij stopt, en de hond ook.
1 Ze bracht hem soep. Hij speelt nu op zondagmiddag, voor de hele flat.
2 Hij speelde de volgende nacht weer, maar zachter.
3 Het liep uit op slaande ruzie op de trap.

# vuurwerktest overlast 3 m58 boos straat uur=17-2 maand=10-1
> Ze steken nu al vuurwerk af! De ramen trillen en mijn hond zit in de oven!
? Zwaar vuurwerk op straat
gebeurd: Van die dingen die de putdeksels laten klapperen.
dader!: Een groepje op de hoek.
aantal!: Vijf jongens, met een rugzak vol.
signalement!: Eén heeft een blauwe helm op. Slim.
wapens: Dat spul is erger dan een wapen.
gebouw: Ze gooien het onder een auto.
veilig: Ja, de hond ook. Hij komt er niet uit.
+afstand: Ik kijk vanachter het glas.
waarmee: In de keuken, bij de oven.
= PO
- Rugzak in beslag genomen. Er zat genoeg in voor een heel dorp.
^ Eén jongen heeft er een in zijn hand laten ontploffen. => AMB NH2 prio1
1 De hond is uit de oven. De oven was niet aan.
2 Er ligt een kapotte bushalte.
3 Een jongen verloor drie vingers.

# spiegels vernieling 3 m64 boos straat uur=21-6
> Er loopt iemand door de straat en hij schopt alle autospiegels eraf! De mijne ook!
? Man trapt autospiegels kapot
gebeurd: Hij doet het netjes op een rij. Links en rechts.
dader!: Ja, hij is nu bij nummer dertig.
signalement!: Een lange slungel met een lange sjaal.
aantal!: Hij is alleen. Ik tel al veertien spiegels.
wapens: Nee, zijn schoen.
vlucht!: Hij loopt zo naar het plein.
veilig: Ja, ik loop er op afstand achteraan.
+afstand: Goed, ik blijf aan de overkant.
waarmee: Op straat, in mijn pantoffels.
= PO
- Aangehouden bij spiegel negentien. Zijn voet doet pijn.
v 1 Man van 20, vernielde negentien autospiegels slecht=0
1 Hij werkt een halfjaar om alles te betalen.
2 Hij is gepakt na dertig spiegels.
3 De hele wijk rijdt zonder spiegels.

# bushokglas vernieling 2 v33 bang straat uur=20-4
@ bij de bushalte
> Een man slaat met een hamer alle ruiten in van de winkels. Hij komt deze kant op!
? Man slaat winkelruiten in met hamer
gebeurd: Hij zegt niks. Hij loopt gewoon en slaat. Rustig, dat is zo eng.
dader!: Ja! Hij is bij de opticien!
wapens!: Een sloophamer.
signalement!: Een regenjas en blote voeten. Zijn voeten bloeden.
aantal!: Alleen hij.
vlucht: Hij loopt de hele straat af.
letsel: Alleen hij zelf.
veilig: Ik sta in het bushokje. Dat is ook van glas!
+afstand: Ik ren naar de overkant!
waarmee: Achter een container!
= PO
- De hamer ligt neer. Hij vroeg of wij de muziek ook hoorden.
^ Hij kwam op ons af met de hamer. => NH3 prio1
v 1 Man van 42, sloeg zestien winkelruiten in slecht=0
1 Hij wordt nu geholpen. De straat zat vol houten platen.
2 Dertig ruiten, en zijn voeten moesten worden gehecht.
3 Hij raakte een voorbijganger.

# standbeeld vernieling 3 v21 kalm straat uur=22-6
@ op het plein
> Hoi, er staan jongens een standbeeld om te zagen. De burgemeester van vroeger. Hij wiebelt al.
? Jongens zagen standbeeld om
gebeurd: Het is een weddenschap, geloof ik. Ze zingen erbij.
dader!: Ja, vier.
signalement!: Allemaal in jacquet. Studenten, denk ik.
aantal: Vier jongens en één burgemeester.
wapens: Een ijzerzaag.
vlucht: Er staat een bakfiets klaar.
veilig: Ja hoor.
+afstand: Ik blijf bij de fontein, hij is van brons.
waarmee: Bij de fontein.
= PO
- Zijn linkervoet zit nog vast. De heren ook, bij ons.
v 1 Man van 21, probeerde een standbeeld te stelen slecht=0
1 De burgemeester staat weer rechtop, met een laslijntje bij zijn enkel.
2 Hij lag om en mist een neus.
3 De bakfiets was al weg, met de burgemeester erin.

# treinwagon vernieling 2 m40 gehaast verkeer uur=22-5
@ bij het spoor
> Spoorbeveiliging hier. Er staan zes man een trein vol te spuiten, en de stroom staat er nog op.
? Graffitispuiters bij trein, gevaarlijk
gebeurd: Ze lopen vlak onder de draad. Eén staat boven op de wagon.
dader!: Ja, zes.
signalement!: Zwart, met hoofdlampen en rugzakken.
wapens: Ladders en spuitbussen.
aantal: Zes. Die ene op het dak is levensgevaarlijk bezig.
vlucht!: Door het gat in het hek, naar het volkstuintje.
veilig: Ik zit in mijn auto.
+afstand: Ik wacht op jullie.
waarmee: Op de parallelweg.
= PO
- Drie gepakt bij de volkstuin, onder een rabarberblad.
^ De man op het dak heeft de draad geraakt. => AMB TS NH2 prio1
v 1 Man van 23, bekladde een trein slecht=0
1 De trein was voor de spits weer schoon.
2 Drie wagons konden een week niet rijden.
3 De jongen op het dak overleefde de stroom niet.

# rotonde verward 2 v30 kalm verkeer uur=6-24
@ op de rotonde
> Er staat een man in badjas op de rotonde en hij regelt het verkeer. Best goed eigenlijk.
? Man in badjas regelt het verkeer
gebeurd: Hij heeft een pollepel als stopbord. Iedereen luistert.
aanspreekbaar!: Ik vroeg wie hij was. De minister, zei hij.
signalement!: Een rode badjas en regenlaarzen.
wapens!: Die pollepel.
rijbaan!: Het rijdt nog, maar vrachtwagens zien hem laat.
aantal: Alleen hij.
letsel: Nee.
veilig: Ik sta in de berm.
+afstand: Ik zwaai naar hem.
+rustig: Hij is heel vriendelijk.
waarmee: In de berm.
= PO
x crisis
- De minister heeft het verkeer aan ons overgedragen.
1 Hij had zijn pillen niet genomen. Hij kreeg een bedankje voor zijn inzet.
2 Er was een kleine botsing met een pollepel.
3 Een vrachtwagen zag hem te laat.

# dakterras verward 2 m37 bang stil
@ in de flat
> Mijn buurvrouw heeft al haar meubels in de gang gezet en ze heeft de kraan laten lopen. Ze herkent niemand.
? Verwarde vrouw zet huis onder water
gebeurd: Ze zegt dat er mensen in de muren wonen en dat die dorst hebben.
aanspreekbaar!: Ze praat, maar niet tegen mij.
signalement: Een nachtjapon en een bouwhelm.
wapens!: Ze heeft een hamer, voor de muren.
aantal: Alleen zij.
gebouw: Het water loopt al naar de lift.
letsel: Ze heeft blauwe plekken.
veilig: Ik sta bij de trap.
+afstand: Ik houd mijn kinderen binnen.
+rustig: Ik zeg dat er hulp komt voor de mensen in de muur.
waarmee: In het trappenhuis.
= PO
x crisis
- Kraan is dicht. Zij vertelt ons rustig over de muurmensen.
1 Ze is opgenomen en rust uit. De buren dweilden samen de gang.
2 De lift is een week kapot.
3 Ze sloeg door een gasleiding.

# marktrede verward 3 v52 kalm straat uur=8-20
@ op het marktplein
> Er staat een man op een kratje te roepen dat de wereld om vier uur vergaat. Hij deelt zijn geld uit.
? Man geeft al zijn geld weg op straat
gebeurd: Echte briefjes van vijftig. Er staat een rij.
aanspreekbaar!: Ja, hij is heel blij. Hij heeft al dagen niet geslapen, zegt hij.
signalement!: Een net pak en geen schoenen.
wapens!: Nee.
aantal: Hij alleen, met zeker honderd mensen eromheen.
letsel: Nee.
veilig: Ja.
+rustig: Ik heb mijn briefje teruggegeven.
+afstand: Er wordt al een beetje geduwd.
waarmee: Bij de bloemenkraam.
= PO
x crisis
- Er was nog tweeduizend euro over. Wij bewaren het voor hem.
^ Er wordt gevochten om het geld. Hij is van zijn kratje getrokken. => NH2 prio1
1 De meeste mensen brachten het geld terug. Om vijf uur was de wereld er nog.
2 Zijn spaargeld is weg, maar hij is veilig.
3 Hij werd beroofd en geslagen.

# slaapwandel verward 2 v24 bang straat uur=0-6
@ op straat
> Er loopt een klein jongetje in zijn pyjama op straat. Hij doet zijn ogen niet goed open.
? Kind slaapwandelt op straat
gebeurd: Ik kom van mijn werk. Hij liep zo langs me heen.
aanspreekbaar!: Hij mompelt iets over een draak.
leeftijd: Een jaar of zes.
signalement!: Een pyjama met raketten. Blote voeten.
aantal: Alleen hij.
letsel: Nee, wel ijskoude voetjes.
rijbaan: Er rijden hier gelukkig bijna geen auto's.
veilig: Ja, ik loop met hem mee.
wapens: Nee, een knuffel.
+rustig: Ik maak hem niet wakker. Ik heb mijn jas om hem heen gedaan.
waarmee: Naast hem op de stoep.
= PO
- Er staat een voordeur open op nummer zes. De ouders sliepen nog.
1 Hij werd de volgende ochtend wakker en wist van niets. Er zit nu een ketting op de deur.
2 Het duurde een uur voor het juiste huis gevonden was.
3 Hij liep door naar de grote weg.

# opademo vermist 2 v47 bang stil
> Mijn vader is weggelopen uit het verzorgingshuis. Hij denkt dat hij naar de fabriek moet.
? Demente man weg uit verzorgingshuis
gebeurd: Hij heeft zijn broodtrommel meegenomen. De fabriek is dertig jaar dicht.
leeftijd!: Zesentachtig.
signalement!: Een blauwe overall over zijn pyjama. En een pet.
klachten: Hij is dement en hij heeft suikerziekte.
vlucht!: Hij neemt altijd de weg langs het kanaal.
aantal: Alleen hij.
dader: Nee, hij kende de code van de deur.
+rustig: Ik rijd nu zijn oude route af.
waarmee: In mijn auto.
= PO
- Gevonden bij het fabriekshek. Hij wachtte op de bel.
~ Hij is erg slap. Zijn suiker is laag. Graag een ambulance. => AMB
1 De bewaker had hem koffie gegeven. Hij had een fijne werkdag.
2 Hij was onderkoeld en lag drie dagen in het ziekenhuis.
3 Hij werd gevonden in het kanaal.

# rugzakje vermist 2 m52 bang wind uur=12-23 terrein=natuur
@ bij het bos
> Wij zijn op schoolkamp en we missen twee leerlingen. Ze zijn van de route afgegaan.
? Twee leerlingen kwijt tijdens schoolkamp
gebeurd: Ze wilden een stukje afsnijden. Dat is anderhalf uur geleden.
leeftijd!: Allebei dertien.
signalement!: Eén met een gele regenjas, één met een rode rugzak.
klachten: Eén heeft astma. Zijn pufje ligt hier.
vlucht!: Van paaltje negen naar het oosten, denken we.
aantal: Twee.
dader: Nee.
+rustig: De rest zit in de bus en zingt.
+blijf: Ja.
waarmee: Bij de bus, op de parkeerplaats.
= PO
- Ze zaten onder een boom en hadden een hut gebouwd.
^ Het wordt donker en er is nog geen spoor. => HG NH2 prio1
1 Ze waren niet verdwaald, zeiden ze. Alleen een beetje kwijt.
2 Ze waren doorweekt en zijn nagekeken door een arts.
3 Ze werden pas de volgende ochtend gevonden.

# afspraakje vermist 2 v39 bang stil uur=18-3
> Mijn zus had een afspraakje met iemand van internet en ze reageert niet meer. We hadden een code afgesproken.
? Vrouw niet bereikbaar na date
gebeurd: Ze zou elk uur een smiley sturen. De laatste is drie uur geleden.
leeftijd!: Vijfendertig.
signalement!: Rood haar, een groene jas en een spijkerjurk.
dader!: Hij noemt zich Rick. Zijn foto blijkt van een acteur te zijn.
voertuig!: Zij rijdt een geel autootje.
vlucht!: Ze zouden wandelen bij de plas.
aantal: Alleen zij.
klachten: Nee, ze is gezond.
+rustig: Ik zit met haar laptop op schoot.
waarmee: Bij haar thuis.
= PO
- Haar gele auto staat bij de plas. Wij zoeken met zaklampen.
^ Haar telefoon ligt in de struiken. Dit klopt niet. => HG NH2 prio1
1 Haar telefoon was in het water gevallen. Rick bleek saai, maar aardig.
2 Ze was weggerend en had zich urenlang verstopt.
3 Van Rick en het gele autootje is niets meer gezien.

# paraplu kindkwijt 1 m33 paniek straat uur=10-20
@ op de kermis
> Mijn dochter is weg! Ik betaalde de suikerspin en ze liet mijn hand los!
? Kind kwijt op de kermis
gebeurd: Het is hier zo druk! Ik heb alles afgelopen!
leeftijd!: Vier!
signalement!: Een roze jas en een glitterpet! Ze heet Fenna!
dader!: Ik heb niemand gezien!
vlucht: Ze wilde naar de eendjes!
aantal: Alleen zij!
+rustig: Ja, ja. Ik sta op een bankje, dan ziet ze me!
+blijf: Ja!
waarmee: Bij de suikerspin!
= NH2
- Ze zat in de draaimolen. Al vier rondjes.
1 Ze vroeg of papa ook verdwaald was.
2 Ze was met een aardige mevrouw meegelopen naar de EHBO.
3 Ze werd pas na twee uur gevonden, buiten het terrein.

# speelparadijs kindkwijt 1 v35 bang straat uur=10-19
@ in de ballenbak
> Mijn zoon zit niet meer in de ballenbak. De nooddeur staat open.
? Kind weg uit speelparadijs, nooddeur open
gebeurd: Ik keek even op mijn telefoon. Heel even maar.
leeftijd!: Vijf.
signalement!: Een groene trui met een krokodil, en op sokken.
dader!: Iemand zag een man met een kind op zijn arm.
vlucht!: Achter de deur ligt de parkeerplaats.
voertuig: Er reed net iets donkers weg.
aantal: Alleen hij.
+blijf: Ja, ik blijf hier.
+rustig: Ik kan niet meer staan.
waarmee: Bij de balie.
= NH2
- Alle uitgangen zijn dicht. Wij kijken de camera's na.
~ Er is een spoor over het veld. Graag een hond. => HG
1 De man was zijn eigen opa. Die had niets gezegd.
2 Hij was zelf naar buiten geglipt en zat in een struik.
3 Na een uur was er nog steeds geen spoor.

# zeehond dierlos 3 v43 kalm water
@ op straat
> U gelooft me vast niet, maar er ligt een zeehond op het fietspad.
? Zeehond op het fietspad
gebeurd: Hij kijkt me aan. Hij ruikt naar vis.
aantal!: Eén. Een dikke.
rijbaan!: Fietsers moeten door het gras.
letsel!: Hij heeft een schram op zijn flipper.
vlucht: Hij beweegt langzaam richting de supermarkt.
signalement: Grijs met vlekken.
veilig: Ja, hij gromt alleen als ik dichtbij kom.
+afstand: Ik sta tien meter verder.
waarmee: Bij het fietspad.
= PO
x dier
- Het klopt. Wij houden een deken klaar en genoeg afstand.
1 Hij was de rivier op gezwommen en is teruggebracht naar zee.
2 Hij haalde de supermarkt. De visafdeling moest dicht.
3 Een hond viel hem aan voordat de opvang er was.

# stier dierlos 1 m44 paniek wind
@ in de woonwijk
> Er loopt een stier door onze straat! Hij heeft net een auto ondersteboven gegooid!
? Losgebroken stier in woonwijk
gebeurd: Hij kwam van een veewagen! De chauffeur zit in een boom!
aantal!: Eén! Negenhonderd kilo, roept die man!
vlucht!: Hij gaat naar het schoolplein!
rijbaan: Overal deuken!
letsel!: Een man is geraakt! Hij zit tegen een muur!
signalement: Bruin! Met horens!
veilig: Ik sta op de container!
+afstand: Iedereen naar binnen!
waarmee: Boven op een container!
= PO
x dier
- De school heeft de hekken dicht. De veearts heeft een geweer met verdoving.
^ Hij is door het hek van de school. => NH3 AMB
1 Hij viel in slaap in het fietsenhok. De chauffeur kwam uit de boom.
2 Vier auto's en een schutting. De man heeft gebroken ribben.
3 Er was geen andere keus dan schieten.

# kangoeroe dierlos 3 m28 verward straat uur=18-6
@ op de weg
> Oké, luister. Ik heb niks gedronken. Er zit een kangoeroe op de rotonde.
? Kangoeroe op rotonde
gebeurd: Hij eet de bloemen op. Mijn vriendin ziet hem ook.
aantal!: Eentje. Hij heeft wel iets in zijn buidel.
rijbaan!: Hij springt af en toe de weg op.
signalement: Een kangoeroe. Bruin. Grote voeten.
letsel!: Nee, hij ziet er fit uit.
vlucht: Hij springt best hard.
veilig: We zitten in de auto met de lampen aan.
+afstand: Ik stap echt niet uit.
waarmee: In de auto, op de rotonde.
= PO
x dier
- Bevestigd. Het is een kangoeroe. Met een jong.
1 Ze waren uit een kinderboerderij gesprongen en hadden een leuke avond.
2 Ze zijn pas na een week gevangen, in een golfbaan.
3 Er reed iemand tegenaan die ook dacht dat hij het droomde.

# schapenviaduct dierlos 2 v50 gehaast verkeer
@ op de weg
> Er steken schapen de weg over. Honderden. Er komt geen einde aan.
? Kudde schapen steekt drukke weg over
gebeurd: Het hek ligt plat. De eerste ging en nu gaan ze allemaal.
aantal!: Tweehonderd, minstens.
rijbaan!: Alles staat stil, aan twee kanten. Er is al eentje geraakt.
vlucht!: Ze gaan naar het tuincentrum.
letsel: Dat ene schaap mankt.
signalement: Wit. En een zwarte.
veilig: Ja, ik sta met mijn alarmlichten aan.
+afstand: Ik toeter niet.
waarmee: In mijn auto, tussen de schapen.
= PO
x dier
- De herder is er met twee honden. Wij houden het verkeer tegen.
1 Na een halfuur lag er alleen nog wol. Het tuincentrum miste veel plantjes.
2 De weg was twee uur dicht.
3 Er reed een busje in op de kudde.

# vogelspin dierlos 3 v36 bang stil
> Er zit een heel grote spin in mijn auto. Hij is zo groot als mijn hand. Ik kan niet verder rijden.
? Vogelspin in de auto
gebeurd: Ik reed en hij kroop over het dashboard. Ik ben eruit gesprongen.
aantal!: Eén. Als er meer zijn, wil ik het niet weten.
rijbaan!: Mijn auto staat midden op straat met de deur open.
letsel!: Nee. Alleen mijn waardigheid.
signalement: Zwart, harig, rode knieën.
vlucht: Hij zit nu op het stuur.
veilig: Ik sta aan de overkant.
+afstand: Heel graag.
waarmee: Aan de overkant van de straat.
= PO
x dier
- De spin zit in een lunchtrommel. De auto kan weg.
1 Hij hoorde bij een jongen uit de straat. Hij heet Sjors.
2 De auto stond een uur in de weg.
3 Iemand reed op haar stilstaande auto in.
`);
