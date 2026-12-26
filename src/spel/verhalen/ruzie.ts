/** Politie: ruzie, geweld, bedreiging en onrust thuis. */
import { lees } from './lees';

export const RUZIEREEKS = lees(`
# bruiloft vechten 1 v26 paniek feest uur=17-3
@ in de feestzaal
> Er wordt gevochten op mijn bruiloft! Mijn twee ooms! En nu iedereen!
? Vechtpartij op bruiloft
gebeurd: Oom Ton zei iets over de erfenis! Toen vloog de taart!
dader!: Ja, het zijn er nu wel vijftien!
wapens!: Een taartmes! En de dj zwaait met een microfoonstandaard!
aantal!: Mijn getuige heeft een gebroken neus, denk ik!
signalement: Iedereen draagt een pak!
binnen: Honderd gasten, met kinderen!
letsel: Bloed op zijn witte overhemd!
veilig: Ik sta in de keuken, in mijn jurk!
+afstand: Mijn man houdt mij tegen!
waarmee: In de keuken van de zaal!
= NH2
- De ooms staan elk aan een kant van de zaal. De rust is terug.
^ De families gaan buiten op de parkeerplaats verder. => NH4 AMB
v 1 Man van 58, mishandeling op een bruiloft
1 De taart is op. Het dansen ging door tot twee uur.
2 Beide ooms zaten de rest van de avond op het bureau.
3 Er zijn zes gewonden en één bruid in tranen.

# buurtbbq vechten 1 m41 gehaast straat uur=16-24 maand=5-9
@ op het buurtfeest
> Ze gaan elkaar te lijf met tuinstoelen! Het was zo'n gezellig feestje!
? Vechtpartij op buurtfeest
gebeurd: Het begon over een heg. Het gaat hier altijd over die heg.
dader!: Ja, zes man.
wapens!: Tuinstoelen, een parasol en een worstentang.
aantal!: De man van nummer tien ligt op de grond.
letsel!: Een snee in zijn hoofd van een stoelpoot.
signalement: Ze hebben bijna allemaal een korte broek aan.
veilig: Wij zitten met de kinderen in de schuur.
+afstand: Ja, ik laat ze.
waarmee: In de schuur.
= NH2
- De heren zitten nu elk op hun eigen stoep.
~ Graag een ambulance voor een hoofdwond. => AMB
* Hoofdwond/WOND/SEH/3/35-60/blijft
1 De wijkagent kijkt volgende week naar de heg.
2 Er zijn twee aangiftes en één kapotte barbecue.
3 Iemand raakte zwaargewond door een parasolvoet.

# schoolplein vechten 1 m46 gehaast straat uur=8-17
@ bij de school
> Er staan jongens van een andere school op ons plein en ze zijn aan het slaan. Er wordt gefilmd.
? Vechtpartij op schoolplein
gebeurd: Er was iets online gezegd. Nu staan er vijftig leerlingen omheen.
dader!: Ja, acht jongens van buiten.
wapens!: Eén heeft een boksbeugel. Een ander een fietsketting.
aantal!: Een leerling van ons ligt op de grond. Hij beweegt wel.
signalement!: Zwarte jassen, capuchons op.
vlucht: Hun scooters staan bij het hek.
letsel: Zijn lip en zijn ribben.
veilig: Ik heb de rest naar binnen gestuurd.
+afstand: Mijn collega's staan voor de deuren.
waarmee: In de conciërgeloge.
= NH2
- Vier jongens staan tegen de muur. De rest is weggereden.
^ Er is een mes getrokken en een leerling geraakt. => NH3 AMB
v 2 Jongen van 16, mishandeling op een schoolplein matig=1 slecht=0
1 De filmpjes waren handig bewijs.
2 Eén jongen ligt met een gebroken rib thuis.
3 De groep kwam de volgende dag terug.

# pontvecht vechten 1 v37 bang water uur=6-24
@ op de pont
> Er vechten twee mannen op de veerpont en we zijn midden op het water!
? Vechtpartij op veerpont
gebeurd: De één zat in de auto van de ander zijn plek. Zoiets.
dader!: Ja, ze rollen over het dek!
wapens!: Eén heeft een wielsleutel!
aantal: Alleen zij twee.
signalement!: Eén met een baard en één in een voetbalshirt.
letsel: Er zit bloed op het dek.
vlucht: Ze kunnen nergens heen. Wij ook niet.
veilig: We staan allemaal bij de andere klep.
+afstand: De schipper roept dat iedereen achteruit moet.
waarmee: Op de pont, over drie minuten zijn we aan de kant.
= NH2
- Wij wachten ze op aan de kade.
^ Eén van hen is overboord geslagen. => WO AMB
v 1 Man van 44, mishandeling op een veerpont
1 Ze werden allebei aan de kant opgevangen, elk aan een andere kant.
2 Eén had een gebroken jukbeen.
3 Eén man viel in het water en werd pas laat gevonden.

# flatgalerij ruzie 2 v63 boos stil
@ in de flat
> Mijn buurvrouw gooit eieren tegen mijn ramen! Het zijn er al twaalf!
? Burenruzie met eieren
gebeurd: Omdat mijn windgong klingelt! Die hangt er al tien jaar!
dader!: Ja, ze staat op de galerij met een doos eieren!
wapens!: Eieren! En nu pakt ze de windgong!
aantal: Niemand gewond.
signalement: Een roze ochtendjas.
binnen: Ik ben alleen met mijn poes.
veilig: De deur is dicht.
+rustig: Ik ben heel rustig! Ik gooi niks terug!
+afstand: Goed, ik blijf binnen.
waarmee: Achter het keukenraam. Ik zie niks meer.
= PO
- Beide dames zitten nu aan de koffie. Apart.
^ Mevrouw heeft de ruit ingeslagen met de windgong. => NH2 prio1
1 De windgong hangt nu binnen. De ramen zijn weer schoon.
2 Er is een ruit kapot en er komt een buurtbemiddelaar.
3 Het werd vechten op de galerij, met een gebroken heup.

# scheiding ruzie 2 m39 boos stil
> Mijn ex staat hier met een aanhanger en ze laadt mijn hele huis leeg!
? Ruzie over spullen na scheiding
gebeurd: Ze heeft de tv, de bank en nu trekt ze aan de hond!
dader!: Ja, met haar twee broers!
wapens!: Nee. Eén broer heeft wel een steekkar.
aantal: Drie tegen één.
signalement: Een rode auto met aanhanger.
binnen: Onze dochter zit boven te huilen.
veilig: Ja, maar ik ben woest.
+rustig: Ik probeer het. Voor mijn dochter.
+afstand: Ik ga in de keuken staan.
waarmee: In de keuken, zonder stoelen.
= PO
- Iedereen staat stil. De hond zit bij het meisje.
^ Eén van de broers heeft de man geslagen. => NH2 prio1
1 De rechter verdeelt de rest. De hond bleef.
2 De bank ligt op straat en iedereen is boos.
3 Het liep uit op een vechtpartij waar het kind bij was.

# caravanplek ruzie 3 v55 boos wind uur=8-23 maand=4-10 terrein=camping
@ op de camping
> De mensen naast ons hebben hun tent op onze plek gezet en ze willen niet weg!
? Ruzie over kampeerplek
gebeurd: Wij hebben plek veertig! Al tweeëntwintig jaar!
dader!: Ja, ze zitten er te eten! Van onze picknicktafel!
wapens!: Nee, alleen een rubberen hamer.
aantal: Niemand gewond.
signalement: Een gezin met een groene tent.
veilig: Ja.
+rustig: Mijn man is zijn haringen aan het tellen.
+afstand: We zitten in de auto.
waarmee: In de auto, met de caravan erachter.
= PO
- De beheerder had het bordje omgedraaid. Plek veertig is eenenveertig.
1 Ze staan nu naast elkaar en eten samen.
2 Eén gezin vertrok boos.
3 Er werd geslagen met een rubberen hamer.

# parkbankje ruzie 3 m72 boos straat uur=9-20
@ in het park
> Er zit iemand op het bankje van mijn vrouw. Haar naam staat erop. Hij wil niet opstaan.
? Ruzie om herdenkingsbankje
gebeurd: Ze is vorig jaar overleden. Ik zit er elke dag om twee uur.
dader!: Hij eet een broodje haring op haar naam.
wapens!: Nee. Mijn wandelstok, als dat telt.
aantal: Hij en ik.
signalement: Een man met een grote koptelefoon. Hij hoort me niet eens.
veilig: Ja.
+rustig: Het is gewoon een moeilijke dag.
+afstand: Goed.
waarmee: Naast het bankje.
= PO
- Meneer had niets gehoord. Hij is geschrokken en opgeschoven.
1 Ze zaten er met zijn tweeën tot drie uur.
2 De man liep weg zonder iets te zeggen.
3 Hij sloeg met zijn wandelstok en moest mee.

# festivaltent bedreiging 1 v28 bang feest uur=12-3
@ op het festival
> Er loopt een man met een honkbalknuppel tussen de tentjes. Hij zoekt iemand.
? Man met honkbalknuppel op festivalcamping
gebeurd: Hij roept steeds een naam. Hij slaat tegen de tentstokken.
dader!: Ja, hij staat drie tenten verderop!
wapens!: Een houten knuppel. Er zit iets donkers aan.
signalement!: Bloot bovenlijf, een groene broek, een tatoeage van een slang.
aantal: Alleen. Er liggen overal mensen te slapen.
veilig: We liggen plat in onze tent.
+blijf: Ja. Ik fluister.
+afstand: We bewegen niet.
waarmee: In een oranje tentje.
= NH2
- Hij heeft de knuppel laten vallen. Aangehouden.
^ Hij heeft iemand geraakt en rent het bos in. => NH3 HG AMB
v 1 Man van 31, bedreiging met een honkbalknuppel slecht=0
1 Hij zocht zijn slaapzak. Die lag in zijn eigen auto.
2 Eén kampeerder heeft een gebroken arm.
3 Hij sloeg een slapende jongen.

# tramcontrole bedreiging 1 m43 gehaast verkeer uur=6-24
@ bij de tramhalte
> Met de tramcontrole. Een reiziger zonder kaartje heeft een schaar getrokken.
? Reiziger bedreigt controleurs met schaar
gebeurd: Ik vroeg om zijn kaartje. Hij zei dat hij onzichtbaar was.
dader!: Hij staat bij de achterste deur.
wapens!: Een kappersschaar.
signalement!: Een man met zilverkleurige tape om zijn jas.
aantal: Alleen hij. De tram is bijna leeg.
binnen!: Er zit nog een vrouw met een kinderwagen vast achterin.
letsel: Mijn collega heeft een krasje.
veilig: Wij staan voorin.
+afstand: We houden vier banken afstand.
+rustig: Ik praat rustig met hem.
waarmee: Voorin de tram.
= NH2
- Hij gaf de schaar af in ruil voor een kaartje.
^ Hij houdt de vrouw met de kinderwagen tegen. => NH4
v 1 Man van 36, bedreiging met een schaar
1 Niemand gewond. Hij krijgt de hulp die hij nodig had.
2 De vrouw is erg geschrokken.
3 Een controleur werd in zijn arm gestoken.

# deurwaarder bedreiging 1 m51 bang stil uur=8-18
> Ik ben deurwaarder. Een bewoner heeft een kettingzaag gestart toen ik aanbelde.
? Bewoner bedreigt deurwaarder met kettingzaag
gebeurd: Ik zei alleen goedemorgen. Toen hoorde ik dat ding.
dader!: Hij staat in de deuropening. Hij zaagt mijn map doormidden.
wapens!: Een kettingzaag, en hij loopt!
signalement!: Een grote man in een onderbroek.
aantal: Hij is alleen, denk ik. Er blaft ook iets.
veilig: Ik sta achter mijn auto.
voertuig: Mijn auto staat op zijn oprit.
+afstand: Heel graag zelfs.
waarmee: Achter mijn auto.
= NH2
- De zaag is uit. Hij heeft een broek aangetrokken.
^ Hij is naar binnen en gooit nu benzine door de gang. => NH3 TS
v 1 Man van 49, bedreiging met een kettingzaag
1 Er is een regeling getroffen. De map wordt vergoed.
2 De auto van de deurwaarder mist een spiegel.
3 Hij stak zijn eigen huis in brand.

# ziekenhuisgang bedreiging 1 v33 fluister stil
@ in het ziekenhuis
> Er is een man op de afdeling die een verpleegkundige tegen de muur drukt. Hij wil zijn vader zien.
? Man bedreigt verpleegkundige
gebeurd: Zijn vader is vanmorgen overleden. Hij gelooft het niet.
dader!: Ja, hij staat in de gang.
wapens!: Hij heeft een infuuspaal vast.
signalement!: Een lange man in werkkleding.
aantal: Alleen. Zijn zus probeert hem te kalmeren.
binnen: Er liggen twaalf patiënten op deze gang.
letsel: Mijn collega heeft een zere pols.
veilig: Ik sta in de medicijnkamer.
+afstand: De deuren van de patiënten zijn dicht.
+rustig: We praten zacht.
waarmee: In de medicijnkamer.
= NH2
- Hij zit op de grond en huilt. Zijn zus is bij hem.
1 Hij nam samen met zijn zus afscheid. Er kwam geen aangifte.
2 De collega zit een week thuis.
3 Hij gooide de paal en raakte een patiënt.

# schuldeiser bedreiging 1 m27 fluister stil uur=18-2
> Er staan drie mannen voor de deur die geld van mij willen. Ze zeggen dat ze mijn vingers breken.
? Drie mannen bedreigen bewoner om geld
gebeurd: Ik heb iets geleend. Het werd steeds meer.
dader!: Ja, ze staan te bonken.
wapens!: Eén heeft een hamer. Een ander tikte tegen zijn jas.
signalement!: Alle drie breed, één met een gouden tand.
voertuig!: Een witte auto met een deuk in de deur.
aantal!: Drie voor de deur. Hier binnen ik en mijn vriendin.
veilig: De deur houdt het nog even.
+blijf: Ja, hang niet op.
+afstand: We zitten in de badkamer.
waarmee: In de badkamer.
= NH2
- Drie man aangehouden in de portiek.
^ De deur is eruit. Ze zijn binnen. => NH4 AMB
< Ze zijn binnen! Ze zijn binnen!
v 2 Man van 38, afpersing matig=1 slecht=0
1 De mannen zitten vast. Hij krijgt hulp met zijn schulden.
2 Eén is gepakt. Hij en zijn vriendin moeten verhuizen.
3 Hij ligt in het ziekenhuis en durft niets te zeggen.

# hoogoplopend huiselijk 1 m12 fluister stil
> Papa en mama maken heel erg ruzie. Ik ben in de kast gaan zitten met mijn zusje.
? Kind belt om ruzie van ouders
gebeurd: Er is iets kapotgevallen. Mama gilde en nu hoor ik haar niet meer.
dader!: Papa. Hij loopt beneden heen en weer.
wapens!: Dat weet ik niet. Er liggen scherven.
binnen!: Ik, mijn zusje van vier, papa en mama.
veilig: We zitten in de kast.
klachten: Papa heeft gedronken.
aantal: Ik weet niet of mama pijn heeft.
+blijf: Ja. Blijft u ook?
+rustig: Ik doe het licht van mijn telefoon aan voor mijn zusje.
waarmee: In de kast op mijn kamer. Boven.
= NH2
- De kinderen zijn bij ons. Wij praten apart met de ouders.
~ Moeder heeft een hoofdwond. Graag een ambulance. => AMB
v 1 Man van 39, mishandeling van zijn vrouw
* Hoofdwond/WOND/SEH/3/34-40/blijft
1 Hij was de held van de dag. Hij en zijn zusje logeren bij oma.
2 Moeder moest gehecht worden.
3 Hij hing op, en toen bleef het stil.

# pizzabel huiselijk 1 v34 kalm stil uur=17-1
> Hoi, ik wil graag een pizza bestellen. Een grote. Op mijn adres.
? Vrouw doet alsof ze pizza bestelt, kan niet vrij praten
gebeurd!: Ja, precies. Met alles erop. Zo snel mogelijk graag.
dader!: Ja, die is er nog. Hij wil ook wat.
wapens!: Nee, geen bestek nodig. O, wel een mesje misschien. Ja.
veilig: Nee, dat red ik niet.
binnen: Voor drie personen. Eén kinderpizza.
letsel: Een beetje. Aan de linkerkant.
aantal: Drie.
+blijf: Ik wacht wel even aan de lijn.
+onderweg: Een kwartier? Heel fijn.
naam: {naam}.
waarmee: In de woonkamer. Hij zit naast me.
= NH2
- Goed begrepen door de meldkamer. Man aangehouden, vrouw en kind zijn veilig.
v 1 Man van 37, bedreiging en mishandeling van zijn vrouw
1 Zij en haar dochter zijn op een geheim adres. Ze kregen echt pizza.
2 Ze is veilig, maar had een gebroken pols.
3 Hij kreeg het door en pakte haar telefoon af.

# puberdeur huiselijk 2 v49 bang stil
> Mijn dochter slaat haar hele kamer kort en klein en ze gooit alles door het raam.
? Meisje vernielt haar kamer
gebeurd: Ik heb haar telefoon afgepakt. Ze is veertien en zo sterk als een beer.
dader!: Mijn eigen kind, ja.
wapens!: Er vloog net een schaar langs.
binnen: Mijn zoontje zit onder de tafel.
letsel: Ik heb een snee in mijn arm, die is niet diep.
aantal: Alleen ik.
veilig: Ik sta op de overloop.
+afstand: Ik laat haar even.
+rustig: Zo ken ik haar niet.
waarmee: Op de overloop.
= NH2
x crisis
- Ze is moe en verdrietig. Wij zitten met haar op de trap.
1 Er komt hulp voor het hele gezin. De telefoon ligt in de la.
2 Er zijn drie ramen kapot en iemand op straat werd bijna geraakt.
3 Ze rende weg en was een nacht zoek.

# oudstel huiselijk 2 m80 verward stil
> Mijn vrouw slaat mij met haar wandelstok. Ze denkt dat ik een inbreker ben.
? Demente vrouw slaat haar man
gebeurd: Ze werd wakker en ze kent me niet meer. We zijn zestig jaar getrouwd.
dader!: Ze staat in de deur van de slaapkamer. Ze laat me er niet uit.
wapens!: Haar wandelstok. Ze raakt goed.
letsel: Mijn hand is dik.
aantal: Alleen ik.
binnen: Wij tweeën.
klachten: Ze heeft dementie.
veilig: Ik zit in de kast. Dat vindt ze raar.
+rustig: Ik zing ons liedje. Soms helpt dat.
+blijf: Ja, graag.
waarmee: In de linnenkast.
= NH2
x crisis
- Mevrouw drinkt thee met onze collega. Ze denkt dat wij de dansleraren zijn.
1 Toen hij het liedje zong, wist ze het weer. Er komt nu elke dag hulp.
2 Zijn pols was gebroken.
3 Hij viel achterover en brak zijn heup.

# zwembadruzie groep 1 v29 paniek water uur=10-20 maand=5-9
@ bij het zwembad
> Er zijn wel vijftig jongens aan het vechten bij het buitenbad! De badmeesters kunnen er niet tussen komen!
? Massale vechtpartij bij buitenbad
gebeurd: Het ging om een plekje bij de glijbaan! Nu gooien ze met ligbedden!
aantal!: Vijftig man! Een badmeester ligt op de grond!
wapens!: Ligbedden en flessen! Eén heeft een mes, riep iemand!
dader!: Ze staan bij de kiosk!
signalement: Allemaal zwembroeken, wat moet ik zeggen!
binnen: Er zijn achthonderd bezoekers, vooral gezinnen!
letsel: Zijn hoofd bloedt!
veilig: Wij zitten in de kleedkamers!
+afstand: Iedereen met kinderen is hier!
waarmee: In de kleedkamers!
= NH3
- Wij hebben een lijn gevormd. Het bad wordt gesloten.
~ Graag een ambulance voor de badmeester. => AMB
^ De groep trekt naar de uitgang en gooit met stenen. => NH4 HG
* Hoofdwond/WOND/SEH/3/24-40/blijft
v 2 Jongen van 18, openlijk geweld bij een zwembad
1 Het bad was een dag dicht. Er staan nu poortjes.
2 Vijf gewonden en een kiosk zonder ramen.
3 In de drukte raakte een kind onder de voet.

# derby groep 1 m38 gehaast straat uur=12-23
@ bij het station
> Er komt een trein aan met tweehonderd supporters en op het perron staat de andere club te wachten.
? Twee groepen supporters dreigen elkaar te treffen
gebeurd: Ze hebben elkaar uitgedaagd op internet. Het begint nu.
aantal!: Een man of zestig hier. In de trein tweehonderd.
wapens!: Fietskettingen, en stoeptegels uit het plein.
dader: Ze staan bij de trap.
signalement!: Allemaal in het zwart, met een sjaal voor hun mond.
binnen: Er zijn ook gewone reizigers.
vlucht: Ze kunnen de stad in.
veilig: Wij zitten in de post van de spoorbeveiliging.
+afstand: Wij halen de reizigers weg.
waarmee: In onze post op het station.
= NH3
- De trein rijdt door naar het volgende station. Hier drijven wij ze uiteen.
^ Ze gooien tegels naar ons. Er is een collega geraakt. => NH4 HG AMB
v 2 Man van 24, gooide stoeptegels naar de politie
1 De wedstrijd begon een halfuur later. Verder was het saai.
2 Het stationsplein ligt open.
3 De trein stopte toch, en toen was er geen houden aan.

# huurbaas ruzie 2 v25 bang stil uur=9-22
> Mijn huisbaas heeft de sloten vervangen terwijl ik er nog in zit. Hij wil me eruit hebben, nu.
? Huisbaas zet huurster zonder recht op straat
gebeurd: Hij haalt mijn spullen van de trap. Ik betaal altijd op tijd!
dader!: Ja, met een neef.
wapens!: Een breekijzer. Voor de deur, zegt hij.
aantal: Zij met zijn tweeën, ik alleen.
signalement: Een man met een hoed.
binnen: Mijn konijn zit nog boven!
veilig: Ik sta op de stoep.
+afstand: Ik blijf bij mijn dozen.
+rustig: Ik heb het contract op mijn telefoon.
waarmee: Op de stoep.
= PO
- Dit mag niet zonder rechter. De spullen gaan weer naar boven.
^ Hij heeft haar van de trap geduwd. => NH2 AMB prio1
1 Ze heeft een nieuwe sleutel en het konijn heeft wortels.
2 Ze slaapt bij een vriendin tot het is uitgezocht.
3 Alles wat ze had, lag in de container.

# rijschool ruzie 2 m49 gehaast verkeer uur=8-20
@ op de weg
> Ik ben rijinstructeur. Een automobilist heeft ons klemgereden en staat op mijn motorkap te slaan.
? Agressieve automobilist slaat op lesauto
gebeurd: Mijn leerling liet de auto afslaan bij groen. Dat mag, daar is het een les voor.
dader!: Hij staat voor de auto.
wapens!: Zijn vuisten. En nu een paraplu.
voertuig!: Een dikke zwarte auto, die staat dwars.
signalement!: Een man in een duur pak, knalrood hoofd.
aantal: Mijn leerling huilt. Ze is zeventien.
rijbaan: Er staat een hele rij achter ons.
veilig: De deuren zijn op slot.
+afstand: We blijven zitten.
+rustig: Ik leer haar nu ademhalen.
waarmee: In de lesauto.
= PO
- Meneer staat op de stoep. Zijn paraplu is kapot.
^ Hij heeft de voorruit ingeslagen. => NH2 prio1
1 Ze slaagde een maand later. Hij moest op cursus.
2 De lesauto heeft zes deuken.
3 Hij reed weg en raakte een fietser.

# marktgeschil ruzie 3 v46 boos straat uur=7-17
@ op de markt
> De kaasboer en de visboer staan elkaar met vis en kaas te bekogelen. Ik sta ertussen met mijn sokken.
? Ruzie tussen marktkooplui
gebeurd: Het gaat over een halve meter kraam. Er vloog net een makreel langs.
dader!: Ja, allebei.
wapens!: Een kaas van acht kilo. Dat is wel een wapen.
aantal: Niemand gewond. Er ligt wel een vrouw onder de haring.
signalement: Eén wit schort, één blauw schort.
veilig: Ik duik achter de sokken.
+afstand: Klanten staan te filmen.
waarmee: Achter mijn kraam.
= PO
- Beide heren staan nu aan een kant van de markt. Er zit een meeuw op de kaas.
1 De marktmeester trok een krijtstreep. De meeuwen hadden een topdag.
2 Twee kramen moesten dicht.
3 De kaas raakte een voorbijganger op haar hoofd.

# schietlawaai schieten 1 m55 bang stil uur=20-5
> Er is hiernaast geschoten. Drie knallen, en toen rende er iemand weg.
? Schoten in woning ernaast
gebeurd: Het was geen vuurwerk, ik ben in dienst geweest.
dader!: Eén man rende naar een fiets.
wapens!: Hij stopte iets in zijn jas.
signalement!: Grijze trui, witte pet.
vlucht!: Naar het tunneltje.
aantal!: Er woont daar een man alleen. Zijn deur staat open.
binnen: Ik hoor niets meer.
veilig: We liggen op de grond in de achterkamer.
+afstand: Ik ga er niet kijken.
+blijf: Ja.
waarmee: In mijn achterkamer.
= NH2
x forensisch
- Eén gewonde in de gang. Wij doorzoeken het huis.
~ Schotwond in zijn been. Graag een ambulance. => AMB
v 1 Man van 29, schietpartij in een woning matig=0 slecht=0
* Schotwond in het been/TRAUMA/TRAUMA/1/30-45
1 De bewoner leeft en de schutter is met zijn fiets en al gepakt.
2 De bewoner herstelt. De schutter is nog weg.
3 De bewoner bloedde dood in de gang.

# flatkogel schieten 1 v40 paniek stil
@ in de flat
> Er zit een gat in mijn raam en een kogel in de muur! Ik zat er net nog!
? Kogel door raam van flat
gebeurd: Ik stond op voor thee en toen hoorde ik tik!
dader!: Ik zag niemand! Het kwam van beneden, van de parkeerplaats!
wapens!: Het is een kogel! Hij zit in het fotolijstje van mijn moeder!
aantal: Niemand geraakt!
signalement: Er reed een motor weg, meer weet ik niet!
vlucht!: De motor ging richting de ring!
binnen: Mijn zoon slaapt!
veilig: Ik zit op de vloer in de gang!
+afstand: Ik ga niet meer bij het raam!
+blijf: Ja!
waarmee: In de gang!
= NH2
x forensisch
- Drie hulzen op de parkeerplaats. Wij praten met de buren.
v 1 Man van 25, schoot op een flat matig=0 slecht=0
1 De schutter is gevonden via de hulzen. Hij had de verkeerde flat.
2 De motor is uitgebrand teruggevonden.
3 De schutter kwam de volgende avond terug.

# messteek steek 1 m36 paniek straat uur=12-4
@ bij de snackbar
> Mijn vriend is gestoken! In zijn been! Er spuit bloed uit!
? Man gestoken in bovenbeen
gebeurd: Er kwam een jongen aan en die zei niks! Hij stak gewoon!
letsel!: Aan de binnenkant van zijn been! Het spuit!
dader!: Weg! Op een fatbike!
wapens!: Een klapmes, volgens mij!
signalement!: Een jongen met een zwarte bodywarmer!
vlucht!: Langs het kanaal!
aanspreekbaar: Ja, maar hij wordt moe!
ademt: Ja!
leeftijd: Vijfendertig!
+druk: Ik zit er met mijn knie op!
waarmee: Voor de snackbar!
= NH2 AMB
x forensisch
- Knelverband zit erom. Een collega fietst letterlijk achter de dader aan.
^ De slagader is door. Wij krijgen het niet dicht. => MMT NH3 slechter:Slagaderlijke bloeding
v 1 Jongen van 17, steekpartij bij een snackbar matig=0 slecht=0
* Steekwond in het been/TRAUMA/TRAUMA/1/33-37
1 Door die knie leeft hij nog.
2 Hij leeft, maar de dader is spoorloos.
3 Hij bloedde dood voor de snackbar.

# keukenruzie steek 1 v44 bang stil
@ in het restaurant
> Onze afwasser en onze kok hebben ruzie en nu zit er een mes in zijn schouder.
? Steekpartij in restaurantkeuken
gebeurd: Het ging over een gebakje. Echt waar, over een gebakje.
letsel!: Het mes zit er nog in. Links boven.
dader!: De kok zit op een krat en zegt niets.
wapens!: Dat mes. Er hangen er nog twintig aan de muur.
signalement: Een kok. Met een muts.
aanspreekbaar: Ja, de afwasser vloekt.
ademt: Ja.
leeftijd: Drieëntwintig.
+nietbewegen: We laten het mes zitten.
+druk: Met theedoeken eromheen.
+afstand: De rest staat buiten bij de container.
waarmee: In de spoelkeuken.
= NH2 AMB
- De kok gaat rustig mee. Het mes blijft zitten tot het ziekenhuis.
v 1 Man van 47, stak een collega
* Mes in de schouder/TRAUMA/TRAUMA/2/21-25
1 Het mes miste alles wat belangrijk is. Gebak staat niet meer op de kaart.
2 Zijn arm blijft zwak.
3 Iemand trok het mes eruit en toen ging het mis.
`);
