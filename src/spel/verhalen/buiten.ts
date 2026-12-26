/** Buiten: water, bos, sport en camping, en wat er bij uitgaan en het seizoen hoort. */
import { lees } from './lees';

export const BUITENREEKS = lees(`
# supper water 1 v31 bang water maand=5-9 uur=9-21 terrein=water
@ bij het strandje
> Er ligt een plank op het water, maar er zit niemand meer op!
? Lege plank op het water, persoon vermist
gebeurd!: Er stond een man op. Ik keek even weg.
aantal!: Eén man.
leeftijd: Een jaar of vijftig.
aanspreekbaar!: Ik zie hem niet.
ademt!: Ik weet het niet!
letsel: Geen idee.
+afstand: Ik blijf aan de kant.
+opvang: Mijn vriend loopt naar de weg.
waarmee: Op het strandje.
= WO TS AMB PO
- Wij zoeken rond de plank.
^ Hij is onder water gevonden. Wij reanimeren. => AMB2 MMT
* Bijna verdronken/WATER/IC/1/48-52
1 Hij zat in het riet zijn peddel te zoeken.
2 Hij ligt in slaap op de intensive care.
3 Hij werd te laat gevonden.

# waterfiets water 2 m24 kalm water maand=5-9 uur=10-21 terrein=water
@ bij de steiger
> Onze waterfiets zinkt. We zitten er met zijn vieren op en eigenlijk mag het maar met twee.
? Zinkende waterfiets met vier mensen
gebeurd: Er zit een gat in de zwaan. Het is een zwaan.
aantal!: Vier. Eén kan niet zwemmen.
leeftijd: Vierentwintig, allemaal.
aanspreekbaar!: Ja.
ademt: Ja.
letsel!: Nee, nog niet.
+rustig: We houden de nek vast.
waarmee: Midden op de plas, op een zwaan.
= WO TS AMB PO
- Vier man in de boot. De zwaan is niet meer te redden.
^ Er is er één onder de zwaan geraakt. => WO2 AMB2 MMT prio1
1 Ze kregen hun borg niet terug.
2 Eén van hen had veel water binnen.
3 Degene die niet kon zwemmen werd te laat gevonden.

# visser water 1 v57 bang water terrein=water
@ bij de vissteiger
> Er ligt een visser voorover in het water! Zijn hengel staat er nog!
? Visser voorover in het water
gebeurd!: Ik laat hier mijn hond uit. Hij zit hier elke dag!
aantal: Eén!
leeftijd: Zeventig!
aanspreekbaar!: Nee!
ademt!: Ik krijg hem niet omgedraaid! Ja! Nu wel! Nee, hij ademt niet!
letsel: Hij is blauw!
+reanimeer!: Hij ligt op de steiger! Ik begin!
waarmee: Op de steiger!
= WO TS AMB PO
- Wij nemen de reanimatie over.
~ Graag een tweede ambulance. => AMB2
* Hartstilstand/REA/HART/1/69-71
1 Hij vist weer. Met een zwemvest en een vriend.
2 Hij ligt op de intensive care.
3 Hij lag er al te lang.

# kano water 2 m45 bang water maand=4-10 uur=9-20 terrein=water
@ bij de stuw
> Een groepje kano's zit vast bij de stuw en er is er één omgeslagen!
? Kano omgeslagen bij stuw
gebeurd!: De stroming is veel sterker dan anders!
aantal!: Zes kano's. Twee mensen in het water!
leeftijd: Volwassenen, het is een bedrijfsuitje.
aanspreekbaar!: Ja, ze houden zich vast aan een tak!
ademt: Ja!
letsel!: Eén heeft haar hoofd gestoten!
+afstand: De anderen gaan naar de kant!
+rustig: De directeur roept dat het goed komt.
waarmee: Aan de kant.
= WO TS AMB PO
- Twee uit het water. Eén met een hoofdwond.
^ De tak is gebroken. Er is iemand de stuw in getrokken. => WO2 AMB2 MMT prio1
* Hoofdwond, onderkoeld/KOUD/SEH/2/30-50
1 Volgend jaar gaan ze bowlen.
2 Ze moest een nacht blijven.
3 De stuw gaf hem niet meer terug.

# kadeklem beklemd 2 v26 bang water terrein=water
@ bij de sluis
> Mijn vriend zit met zijn been vast tussen de boot en de kade!
? Man met been klem tussen boot en kade
gebeurd!: Hij wilde de boot afhouden met zijn voet!
bekneld!: Ja, tot zijn knie!
aanspreekbaar!: Ja, hij gilt!
ademt: Ja!
letsel!: Zijn been is plat!
leeftijd: Zevenentwintig!
aantal: Alleen hij!
+rustig: De schipper zet de motor in zijn achteruit!
waarmee: Op de kade!
= HV TS AMB PO
- Boot is weggeduwd. Zijn been is verbrijzeld.
~ Graag een arts erbij. => MMT
* Been verbrijzeld/TRAUMA/TRAUMA/1/26-28
1 Hij houdt zijn been. En hij gebruikt nu een stootkussen.
2 Zijn voet was niet te redden.
3 Hij verloor te veel bloed.

# botendief verdacht 3 m38 kalm water uur=20-6 terrein=water
@ bij de jachthaven
> Er klimt iemand van boot naar boot met een zaklamp in zijn mond.
? Man doorzoekt boten in jachthaven
gebeurd: Hij heeft al vier motoren bekeken.
dader!: Hij zit nu op die blauwe.
aantal: Eén, en er ligt een rubberboot.
wapens!: Een betonschaar.
signalement!: Een wetsuit.
vlucht: Met die rubberboot, denk ik.
veilig: Ja, ik lig in mijn kajuit.
+blijf: Ik fluister.
waarmee: In mijn kajuit, twee boten verder.
= PO
- Hij is het water in gesprongen.
~ Graag een boot van de brandweer om hem eruit te halen. => WO
v 1 Man van 37, diefstal van bootmotoren slecht=0
1 Hij zwom een rondje en kwam toen vanzelf naar ons toe.
2 Hij is weg, zijn rubberboot niet.
3 Hij nam drie motoren mee.

# adderbeet onwel 2 v42 bang wind maand=5-10 uur=9-20 terrein=natuur
@ bij de grote eik
> Mijn vriendin is in het bos door een adder gebeten! Haar voet wordt paars!
? Vrouw gebeten door adder
gebeurd!: Hij lag op het pad te zonnen!
aanspreekbaar!: Ja, ze is misselijk.
ademt: Ja.
letsel!: Twee puntjes boven haar enkel. Het wordt dik.
klachten!: Ze is duizelig en ze trilt.
leeftijd: Eenenveertig.
+nietbewegen: Ze zit stil, haar been laag.
+opvang: Ik heb een locatie gestuurd naar mijn man, hij staat bij de weg.
waarmee: Naast haar op een boomstronk.
= AMB
- Been zwelt door. Zij gaat mee voor tegengif.
^ Haar bloeddruk zakt en ze krijgt het benauwd. => AMB2 TS prio1 slechter:Zware reactie op slangengif
* Slangenbeet/INTOX/SEH/2/40-42
1 De slang lag er de volgende dag weer.
2 Haar been was twee weken zo dik als een boomstam.
3 Ze reageerde heel sterk op het gif.

# leegzadel val 2 m29 bang wind uur=8-19 terrein=natuur
@ op het ruiterpad
> Er staat een paard met een leeg zadel bij het pad. En ik hoor iemand roepen in het bos.
? Paard zonder ruiter, iemand roept in bos
gebeurd!: Het paard schrok van mijn hond, denk ik.
aanspreekbaar!: Ze roept dat ze haar been niet kan bewegen.
ademt: Ja.
letsel!: Haar bovenbeen is krom.
leeftijd: Achttien.
klachten: Ze heeft het koud.
aantal: Eén.
+nietbewegen: Ik ben nu bij haar. Ik geef haar mijn jas.
+opvang: Mijn vrouw staat bij de slagboom, met het paard.
waarmee: Bij haar in de bosjes.
= AMB
- Bovenbeen gebroken. Wij komen er niet met de wagen.
~ Graag de brandweer om te dragen. => TS
* Bovenbeen gebroken/TRAUMA/TRAUMA/2/17-19
1 Het paard kwam op bezoek bij het raam van het ziekenhuis.
2 Ze heeft een pen in haar been.
3 Ze verloor veel bloed in het been.

# dropping vermist 2 v37 bang wind uur=16-24 terrein=natuur
@ bij de parkeerplaats
> Met de scouting. Wij missen een groepje van vijf kinderen op dropping.
? Vijf kinderen kwijt tijdens dropping
gebeurd!: Ze moesten om tien uur terug zijn. Hun kaart ligt hier nog.
leeftijd!: Elf en twaalf.
aantal!: Vijf.
signalement!: Blauwe blouses en een rode das.
vlucht!: Voor het laatst gezien bij het ven.
klachten: Nee.
veilig: Ja.
+opvang: Alle leiding staat bij de auto's.
waarmee: Op de parkeerplaats.
= PO
- Wij beginnen bij het ven.
~ Graag een hond en meer mensen. => HG NH2
^ Een kind is in een kuil gevallen en heeft zijn been gebroken. => AMB TS NH2 prio1 na420
1 Ze hadden een hut gebouwd en waren boos dat het spel was afgelopen.
2 Ze zaten tot diep in de nacht onder een boom.
3 Ze werden de volgende ochtend gevonden, ijskoud.

# bosloper reanimatie 1 m49 paniek wind uur=7-18 terrein=natuur aed
@ bij het startpunt van de route
> Mijn loopmaatje is neergevallen in het bos! Hij ademt niet!
? Hardloper reanimatie in bos
gebeurd!: We waren aan het hardlopen! Hij zei nog dat hij zich topfit voelde!
aanspreekbaar!: Nee!
ademt!: Nee!
leeftijd: Vijftig!
klachten: Nee, nooit wat!
+reanimeer!: Ik druk al!
+opvang: Er komt een fietser aan, die stuur ik naar de weg!
waarmee: Vierhonderd meter het bos in!
= AMB2 PO
- Wij komen met de spullen aangerend. Reanimatie loopt.
~ Graag de brandweer voor extra handen en om te dragen. => TS
* Hartstilstand/REA/HART/1/49-51
1 Hij liep een jaar later de halve marathon. Als toeschouwer.
2 Hij ligt nog in slaap.
3 Ze konden de plek niet vinden.

# crossbaan zwaar 1 v39 paniek verkeer uur=9-19 terrein=natuur
@ op het zandpad
> Mijn zoon is met zijn crossmotor tegen een draad gereden! Er was een draad gespannen!
? Motorcrosser tegen gespannen draad
gebeurd!: Tussen twee bomen! Dat heeft iemand gedaan!
aanspreekbaar!: Hij knippert met zijn ogen!
ademt!: Het gorgelt!
letsel!: Zijn borst en zijn hals!
leeftijd!: Zestien!
aantal: Alleen hij!
bekneld: Nee!
+nietbewegen: Ik houd zijn helm stil!
+opvang: Mijn man rijdt naar de weg!
waarmee: Naast hem!
= AMB PO
- Halsletsel. Wij beveiligen zijn luchtweg.
~ Hier is een draad gespannen. Graag een hond en meer politie voor het spoor. => HG NH2
^ Hij kan niet meer zelf ademen. => MMT AMB2 slechter:Luchtpijp beschadigd
* Halsletsel/TRAUMA/TRAUMA/1/15-17
1 Zijn stem kwam terug, een beetje lager.
2 De dader is nooit gevonden. Hij praat fluisterend.
3 Hij overleed op het zandpad.

# houtstapel brandnatuur 1 m31 gehaast vuur maand=4-9 terrein=natuur
@ bij de parkeerplaats in het bos
> Er brandt een houtstapel in het bos! De bomen ernaast beginnen ook!
? Brandende houtstapel in bos
gebeurd: Er stonden net nog jongens met een aansteker.
rook!: Wit en grijs. Het is kurkdroog.
binnen!: Er zijn hier wandelaars.
aantal: Niemand gewond.
gebouw!: Er staat een vakantiehuisje, tweehonderd meter verder.
veilig: Ik sta bij mijn auto.
+buiten: Ik toeter zodat iedereen het hoort.
waarmee: Op de parkeerplaats.
= TS2 OVD PO
- Het vuur loopt de kruinen in.
^ Het is over het pad gesprongen, richting de huisjes. => TS4 PO2
1 Het bleef bij een halve hectare. De jongens planten nu bomen.
2 Twee huisjes zijn verloren gegaan.
3 Een wandelaar raakte ingesloten.

# hoogspringer val 2 v33 bang stil uur=9-21 terrein=sport
@ op de atletiekbaan
> Een polsstokhoogspringer is naast de mat geland!
? Polsstokhoogspringer naast de mat gevallen
gebeurd!: Zijn stok brak in de lucht!
aanspreekbaar!: Ja, hij is heel stil.
ademt!: Ja, met pijn.
letsel!: Zijn rug en zijn hiel.
klachten!: Zijn benen tintelen.
leeftijd: Twintig.
aantal: Alleen hij.
+nietbewegen: Zijn trainer houdt zijn hoofd vast.
waarmee: Naast de mat.
= AMB
- Mogelijk rugletsel.
^ Hij verliest het gevoel in zijn benen. => MMT TS prio1 slechter:Rugletsel met uitval
* Rug en hiel/TRAUMA/TRAUMA/2/19-21
1 Hij springt weer. De mat is nu groter.
2 Hij moet een jaar revalideren.
3 Hij werd opgetild naar de kleedkamer.

# speerwerper zwaar 1 m52 paniek stil uur=9-20 terrein=sport
@ op de atletiekbaan
> Er is iemand geraakt door een speer! Hij staat rechtop in zijn been!
? Man geraakt door speer op sportveld
gebeurd!: Hij liep het veld op om te meten! Hij had niet gekeken!
aanspreekbaar!: Ja, hij kijkt ernaar!
ademt: Ja!
letsel!: Dwars door zijn bovenbeen!
leeftijd: Zestig!
aantal: Eén!
bekneld: Hij zit wel vast aan het gras!
+nietbewegen!: Niemand trekt eraan!
+rustig: Hij vraagt hoe ver de worp was!
waarmee: Naast hem!
= AMB PO
- De speer blijft erin. Zo past hij niet in de wagen.
~ Graag de brandweer om hem in te korten. => TS
* Speer door bovenbeen/TRAUMA/TRAUMA/1/59-61
1 Achtenzestig meter twintig. De worp werd goedgekeurd.
2 Hij loopt mank.
3 Iemand trok de speer eruit.

# clubhuisbrand brandgebouw 1 v46 gehaast vuur uur=18-8 terrein=sport
@ bij het clubhuis
> Ons clubhuis staat in brand! We hebben het net verbouwd!
? Brand in clubhuis van sportvereniging
gebeurd: De frituur stond nog aan, denk ik.
binnen!: Er slaapt een trainer in het kamertje boven!
gebouw!: Hout, met een rieten dak op het terras!
rook!: Zwart, uit de keuken!
aantal: Dat weet ik niet!
gas!: Er staan flessen achter de bar!
veilig: Ja!
+buiten: Hij komt naar buiten! In zijn onderbroek!
waarmee: Op de middenlijn!
= TS2 HW OVD PO AMB
- Trainer is buiten. De keuken is niet te redden.
^ Het rieten dak vat vlam. De kleedkamers gaan ook. => TS4 HW2
1 De bekers zijn gered. Het was er één.
2 Het clubhuis is weg, het veld ligt er nog.
3 De trainer ging terug voor zijn fluit.

# scheidsrechter vechten 2 m36 boos straat uur=9-18 terrein=sport
@ op het sportpark
> Ze zitten achter de scheidsrechter aan! Hij heeft zich opgesloten in het ballenhok!
? Scheidsrechter bedreigd, zit in ballenhok
gebeurd: Hij gaf een rode kaart. En toen nog één. En toen nog vier.
aantal!: Het hele elftal. En de keeper het hardst.
wapens!: Een cornervlag.
letsel!: Hij heeft een dik oog.
dader!: Ze staan voor de deur te schoppen.
signalement: Groene shirts.
veilig: Ja, ik ben de grensrechter. Ik houd de vlag voor me.
+afstand: Ik ga de kantine in.
waarmee: In de kantine.
= PO2
- Hij is eruit. Hij heeft nog een kaart gegeven.
^ De supporters lopen het veld op. => NH4
v 2 Man van 27, mishandeling van een scheidsrechter slecht=0
1 De club speelt een jaar geen thuiswedstrijden.
2 Hij fluit nooit meer.
3 Hij werd geschopt toen de deur openging.

# voetbaldoel kind 2 v35 bang stil uur=9-17 terrein=sport
@ op het voetbalveld
> Een jongetje van zes heeft een doel op zich gekregen! Het is omgevallen!
? Voetbaldoel op kind gevallen
gebeurd!: Hij hing aan de lat!
aanspreekbaar!: Hij huilt heel zacht.
ademt!: Ja, met korte stukjes.
letsel!: De paal kwam op zijn borst.
klachten!: Hij is wit en hij wil liggen.
leeftijd: Zes.
aantal: Alleen hij.
+nietbewegen: Zijn moeder houdt hem vast.
+opvang: De trainer staat bij het hek.
waarmee: Op de doellijn.
= AMB
- Gekneusde borst. Wij luisteren naar zijn longen.
^ Eén long doet niet meer mee. => MMT AMB2 prio1 slechter:Klaplong
* Borstletsel/KIND/KIND/2/5-7
1 Hij is nu keeper. Naast het doel, niet eraan.
2 Hij bleef vier dagen in het ziekenhuis.
3 Zijn long klapte dicht op het veld.

# tentboom beklemd 1 m58 paniek wind weer=storm terrein=camping
@ op het tentenveld
> Er is een boom op een tent gevallen! Er slapen mensen in!
? Boom op tent, mensen eronder
gebeurd!: Een windvlaag en toen gekraak!
bekneld!: Er zit een vrouw onder de stam!
aantal!: Een vrouw en een kind! Het kind is eruit!
aanspreekbaar!: Ze roept om haar zoontje!
ademt: Ja!
letsel!: Haar bekken, denk ik!
leeftijd: Vijfendertig!
+afstand: Er kraakt nog een boom!
+rustig: Ik zeg dat haar zoontje bij mijn vrouw is!
waarmee: Bij de tent!
= HV TS AMB PO
- Wij tillen de stam op met kussens.
^ Er vallen meer bomen op het veld. Iedereen moet weg. => TS3 OVD NH3 AMB2
* Bekken gebroken/TRAUMA/TRAUMA/1/34-36
* Geschrokken, blauwe plekken/KIND/KIND/3/4-6/blijft
1 Ze liep met kerst weer, met een stok en een zoontje.
2 Ze moet drie keer geopereerd worden.
3 De tweede boom viel op dezelfde plek.

# tentbrand brandbuiten 1 v22 paniek vuur maand=4-10 terrein=camping
@ op het tentenveld
> Er staat een tent in brand en de tent ernaast is van dezelfde stof!
? Tentbrand op camping
gebeurd!: Ze kookten binnen! Het was één grote vlam!
binnen!: Ze zijn eruit! Eén met zijn haar in brand!
rook!: Zwart!
gebouw!: Overal tenten, alles staat tegen elkaar!
aantal!: Eén jongen! Zijn handen en zijn hoofd!
gas!: Er liggen gasflesjes in!
+afstand: We trekken de haringen van de andere tenten eruit!
+opvang: Iemand rent naar de slagboom!
waarmee: Bij het waslokaal!
= TS
- Tent is uit. Een jongen heeft brandwonden.
~ Graag een ambulance. => AMB
^ De hele rij brandt en er ontploffen flesjes. => TS3 OVD PO AMB2
* Handen en gezicht verbrand/BRAND/TRAUMA/2/18-22
1 Hij at de rest van de week koude knakworst.
2 Vijf tenten zijn weg.
3 In de derde tent lag nog iemand te slapen.

# wasbeer dierlos 3 m41 kalm stil terrein=camping uur=20-7
@ bij de receptie
> Er zit een wasbeer in ons toiletgebouw. Hij wast zijn handen.
? Wasbeer in toiletgebouw
gebeurd: Hij kan de kraan opendoen. Niet dicht.
aantal: Eén.
rijbaan: Hij is binnen.
letsel!: Een mevrouw is gekrabd. Hij wilde haar tandpasta.
signalement!: Een masker en een gestreepte staart. Hij lijkt overal schuldig aan.
veilig: Ja, ik houd de deur dicht.
+afstand: Goed, ik ga er niet in.
waarmee: Voor de deur van het toiletgebouw.
= PO
x dier
- Hij zit nu op de spiegel. Wij wachten op een vangkooi.
1 Hij was ontsnapt uit een opvang. Hij ging mee voor een zak pinda's.
2 De camping had een dag geen water.
3 Hij beet een kind.

# nachtduik verdacht 3 v47 boos stil uur=22-5 terrein=camping
@ bij het zwembad van de camping
> Er zitten vijftien mensen in ons zwembad. Het is dicht. En ze hebben niets aan.
? Groep in gesloten zwembad van camping
gebeurd: Ze zijn over het hek geklommen. Hun kleren hangen eraan.
dader!: Ze zijn er nog. Ze doen een polonaise.
aantal!: Vijftien.
wapens!: Waar zouden ze die moeten laten?
signalement!: Dat doe ik liever niet.
letsel: Eén heeft zijn teen gestoten.
veilig: Ja.
waarmee: Bij het hek, met hun kleren.
= PO
- Ze komen eruit. Wij kijken even de andere kant op.
1 Ze kregen hun kleren terug in ruil voor hun namen.
2 Eén viel van het hek.
3 Eén van hen kon niet zwemmen.

# campingbijl bedreiging 1 v29 fluister stil uur=22-6 terrein=camping
@ bij de achterste plekken
> Er loopt een man met een bijl langs de tenten. Hij roept een naam.
? Man met bijl op camping
gebeurd!: Hij zoekt zijn vriendin. Ze is vanavond weggelopen.
wapens!: Een bijl. Zo'n grote.
dader!: Hij is nu bij de caravans.
aantal!: Eén. En overal slapen mensen.
letsel: Nog niet.
signalement!: Een bloot bovenlijf en een hoofdlamp.
veilig!: We liggen plat in onze tent.
vlucht: Hij gaat richting het meer.
+blijf: Ja.
waarmee: In de tent.
= PO2
- Bijl ligt op de grond. Hij huilt.
^ Hij heeft de caravan gevonden en slaat de deur in. => NH4 HG AMB
v 1 Man van 34, bedreiging met een bijl slecht=0
1 Zij was allang bij de receptie. Ze is die nacht naar huis gebracht.
2 Hij is het bos in gerend.
3 De deur van de caravan hield het niet.

# pepperspray benauwd 1 v23 paniek feest uur=23-5
@ bij de club
> Iemand heeft pepperspray gespoten in de club! Iedereen hoest en rent!
? Pepperspray in volle club
gebeurd!: Het was bij de toiletten! Nu is het overal!
aanspreekbaar!: Mijn vriendin wel, maar ze heeft astma!
ademt!: Het fluit! Ze is blauw!
klachten!: Ze ziet niets meer!
leeftijd: Tweeëntwintig!
letsel: Haar knie, ze is gevallen!
+rustig: We zitten buiten op de stoep!
+opvang: De portier zwaait!
waarmee: Op de stoep!
= AMB
- Zware benauwdheid. Er zitten hier nog tien mensen met rode ogen.
~ Graag politie en een tweede ambulance. => PO AMB2
^ Er zijn mensen onder de voet gelopen bij de uitgang. => AMB3 OVDG TS NH3
* Benauwd door pepperspray/LONG/SEH/2/21-23
1 De dader stond er zelf ook te huilen.
2 Ze moest twee dagen aan de zuurstof.
3 Bij de uitgang viel een dode.

# kebabruzie vechten 2 m33 gehaast straat uur=0-5
@ bij de snackbar
> Er vechten vijf man om de laatste kapsalon! Eén staat op de toonbank!
? Vechtpartij in snackbar
gebeurd: Ik zei dat er nog één was. Dat had ik niet moeten zeggen.
aantal!: Vijf. En de kapsalon ligt op de vloer.
wapens!: Eén heeft de sausfles.
letsel!: Iemand heeft knoflooksaus in zijn ogen.
dader!: Ze zijn er allemaal nog.
signalement: Vol saus.
veilig: Ik sta in de koelcel.
+afstand: Ik kom er niet uit.
waarmee: In de koelcel.
= PO2
- Rust is terug. Onze jassen moeten wel in de was.
v 1 Man van 24, vechtpartij in een snackbar slecht=0
1 Ze maakten samen schoon en deelden een zak friet.
2 De ruit van de vitrine is kapot.
3 Er viel er één met zijn hoofd in het glas.

# stapbus meer 1 v30 paniek verkeer uur=0-6
@ op de weg
> Een partybus is van de weg geraakt! Er zaten dertig mensen in en niemand had een gordel om!
? Partybus van de weg geraakt
gebeurd!: Ze stonden te dansen! En toen was er een bocht!
aantal!: Zeker tien gewonden!
letsel!: Een meisje heeft de discobal op haar hoofd gehad!
bekneld!: Er zit een jongen vast onder de bar!
aanspreekbaar!: De meeste wel, maar iedereen is dronken!
ademt: Ja!
rijbaan: Hij ligt half op de weg!
+afstand: Ik houd ze van de weg! Ze willen gaan lopen!
+rustig: De muziek staat nog aan!
waarmee: In de berm!
= AMB2 OVDG TS PO
- Tien gewonden, de rest loopt rond. Letterlijk.
^ Er mist er één. Hij ligt mogelijk onder de bus. => HV AMB4 MMT
* Hoofdletsel/NEURO/TRAUMA/1/20-24
* Been bekneld/TRAUMA/TRAUMA/2/20-25
* Schrammen/WOND/SEH/3/19-26/blijft
1 De vermiste stond in de rij bij een tankstation.
2 Het meisje ligt nog in het ziekenhuis.
3 Hij lag inderdaad onder de bus.

# karaoke hart 1 v34 bang feest uur=20-3
@ in de karaokebar
> Mijn baas zong het hoogste stukje en nu grijpt hij naar zijn borst!
? Man met pijn op de borst in karaokebar
gebeurd!: Hij haalde de noot. Toen zakte hij op het podium.
aanspreekbaar!: Ja, hij fluistert in de microfoon.
ademt!: Kort.
klachten!: Pijn tussen zijn schouders. Hij zweet.
leeftijd: Negenenvijftig.
letsel: Nee.
+rustig: Hij zit tegen de speaker. De muziek is uit.
waarmee: Op het podium.
= AMB
- Hartinfarct. Applaus voor de omstanders.
^ Hij heeft geen hartslag meer. => AMB2 PO TS slechter:Hartstilstand
* Hartinfarct/HART/HART/1/58-60
1 Hij zingt nu een octaaf lager.
2 Hij werkt nog maar halve dagen.
3 Het werd zijn laatste nummer.

# dakdansers val 1 m21 paniek feest uur=23-5
@ bij het studentenhuis
> Hij is van het dak gevallen! We zaten naar de sterren te kijken!
? Student van dak gevallen
gebeurd!: Drie hoog! Hij ging staan om iets aan te wijzen!
aanspreekbaar!: Hij mompelt!
ademt!: Ja!
letsel!: Zijn been steekt uit! En hij bloedt uit zijn neus!
klachten!: Hij heeft gedronken!
leeftijd: Eenentwintig!
bekneld: Nee, hij ligt op een auto!
aantal: Alleen hij!
+nietbewegen: We houden zijn hoofd stil!
+afstand: De rest komt van het dak af!
waarmee: Bij de auto!
= AMB
- Val van drie hoog. Hij is zwaargewond.
~ Graag een arts en de brandweer. => MMT TS
* Meerdere breuken/TRAUMA/TRAUMA/1/20-22
1 De auto brak zijn val. Hij studeerde een jaar later af, in sterrenkunde.
2 Hij leert opnieuw lopen.
3 Hij overleed op de motorkap.

# escaperoom lift 3 v27 kalm stil uur=12-24
@ in de escaperoom
> Wij zitten vast in de escaperoom. Echt vast. De mevrouw van de balie is naar huis.
? Groep opgesloten in escaperoom
gebeurd: We hadden alle puzzels opgelost. De deur weet dat niet.
aantal!: Zes. Eén moet heel nodig plassen.
klachten!: Eén krijgt het benauwd van de kist.
aanspreekbaar: Ja.
binnen: Het hele pand is donker.
letsel: Nee.
+rustig: We hebben nog een hint tegoed, zegt Kevin.
waarmee: In het graf van de farao.
= TS
- De deur is open. Hij had een noodknop.
1 Het is nog steeds het snelheidsrecord niet.
2 Kevin moest naar buiten worden gedragen.
3 Ze zaten er tot de volgende ochtend.

# kerstman lift 2 m44 kalm stil maand=12-12
> Er zit een kerstman vast in onze schoorsteen. Dit is geen grap. Hij heet Ron.
? Man in kerstpak vast in schoorsteen
gebeurd: Hij wilde de kinderen verrassen. Dat is gelukt.
aantal!: Eén. Met een zak.
klachten!: Hij krijgt weinig lucht, en hij heeft roet in zijn mond.
aanspreekbaar!: Ja, hij roept zachtjes.
letsel: Zijn schouder zit klem.
binnen: Mijn vrouw, drie kinderen en mijn schoonouders.
+rustig: De kinderen zingen voor hem.
waarmee: Bij de haard. Die is uit!
= TS
- Wij horen hem, maar wij zien alleen zijn laarzen.
~ Hij zit erg klem. Graag een hulpverleningswagen en een ambulance. => HV AMB
^ Hij reageert niet meer. Wij breken de muur open. => HV TS2 AMB2 MMT prio1
1 De kinderen geloven er nu nog meer in.
2 De muur is weg en Ron had gekneusde ribben.
3 Hij kreeg te lang te weinig lucht.

# gourmet val 2 v52 gehaast stil maand=12-12 uur=16-23
> De gourmet is ontploft! De spiritus vloog over de tafel!
? Brandwonden door gourmetbrander
gebeurd: Mijn man vulde hem bij toen hij nog brandde!
aanspreekbaar!: Mijn schoonzus gilt!
ademt: Ja!
letsel!: Haar armen en haar hals!
klachten!: De blaren komen al!
leeftijd: Vijfenveertig!
+rustig: We houden haar onder de lauwe kraan!
+opvang: Mijn zoon staat buiten, met zijn servet om!
waarmee: In de badkamer!
= AMB
- Tweedegraads op armen en hals.
^ Het tafelkleed heeft het gordijn aangestoken. Wij zijn er zo uit. => TS2 HW OVD prio1
* Armen en hals verbrand/BRAND/TRAUMA/2/44-46
1 Volgend jaar eten ze stamppot.
2 Ze moest een stukje huid krijgen.
3 De brand ging sneller dan de familie.

# schaatsbaan val 2 m39 kalm feest maand=11-2 uur=10-22
@ op de ijsbaan
> Hallo, met de ijsbaan op het plein. Een slinger van tien man is de kerststal in gegleden.
? Groep schaatsers in kerststal gegleden
gebeurd: De laatste liet los. Zo werkt een slinger.
aanspreekbaar!: Ja. Er ligt iemand in de kribbe.
ademt: Ja.
letsel!: Een pols, een knie, en een meneer met een schaats in zijn kuit.
klachten!: Die kuit bloedt behoorlijk.
leeftijd: Van alles, tussen vijftien en vijftig.
aantal!: Drie gewonden. De os en de ezel ook.
+druk: We hebben een sjaal om zijn kuit.
waarmee: In de kerststal.
= AMB
- Diepe snee en een gebroken pols.
~ Graag een tweede ambulance. => AMB2
* Snee in de kuit/WOND/SEH/2/40-50
* Pols gebroken/BOT/SEH/3/15-25
1 De kerststal staat er weer. De os heeft een verbandje.
2 De ijsbaan was twee dagen dicht.
3 De snee bleek een slagader.

# carnavalwagen beklemd 1 v36 paniek feest maand=2-3 uur=11-19
@ in de optocht
> Er is iemand onder een praalwagen gekomen! In de optocht! Niemand hoort me door de muziek!
? Persoon onder praalwagen in optocht
gebeurd!: Hij gooide snoep en gleed uit!
bekneld!: Zijn been zit onder het wiel!
aanspreekbaar!: Ja! Hij is verkleed als kreeft!
ademt: Ja!
letsel!: Dat been is heel plat!
leeftijd: Achttien!
aantal: Alleen hij!
+afstand: De mensen moeten naar achteren!
+rustig: Ik houd zijn schaar vast!
waarmee: Naast de wagen!
= HV TS AMB PO
- Wagen wordt opgetild. Wij komen haast niet door het publiek.
~ Graag meer politie voor ruimte, en een arts. => NH3 MMT
* Been verbrijzeld/TRAUMA/TRAUMA/1/17-19
1 Hij liep volgend jaar mee, als kreeft met één stijf been.
2 Zijn voet is niet meer goed gekomen.
3 De wagen reed eerst nog een stukje door.

# koningsdag onwel 2 m26 kalm feest maand=4-4 uur=10-20
@ op de vrijmarkt
> Een meneer verkoopt zelfgemaakte advocaat en nu liggen er vier mensen.
? Mensen onwel op vrijmarkt
gebeurd: De eieren stonden al een week in de zon.
aanspreekbaar!: Ja, met een hand voor hun mond.
ademt: Ja.
klachten!: Krampen en spugen.
leeftijd: Tussen dertig en zeventig.
letsel: Nee.
aantal!: Vier. De verkoper is nummer vijf.
+rustig: Ik heb de fles dichtgedaan.
waarmee: Bij een kleedje met puzzels.
= AMB
- Eén is flink uitgedroogd.
~ Er komen er steeds meer bij. Graag een tweede ambulance. => AMB2
* Voedselvergiftiging/INTERN/SEH/2/65-70
* Voedselvergiftiging/INTERN/SEH/3/30-50/blijft
1 De puzzels waren wel compleet.
2 Drie mensen moesten blijven slapen.
3 Een oudere man droogde te ver uit.

# sinterklaas dier 2 v40 gehaast feest maand=11-12 uur=9-18
@ bij de haven
> Het paard van Sinterklaas is van de loopplank gegleden! Hij staat tot zijn nek in het water!
? Paard in water bij intocht
gebeurd: Er stonden vijfhonderd kinderen te zingen. Nu huilen er vijfhonderd.
aantal!: Eén paard. De ruiter staat nog droog.
gebouw: Een kade van twee meter hoog.
letsel!: Zijn been bloedt.
veilig: Ja.
+afstand: Wij houden de kinderen bij de rand weg!
waarmee: Op de kade, tussen de kinderen.
= TS
- Een paard uit het water halen lukt niet met de hand.
~ Graag een hulpverleningswagen met kraan en politie voor het publiek. => HV PO
x dier
1 Hij werd er met een kraan uitgetild. Het applaus duurde langer dan het lied.
2 Hij moest naar de paardenkliniek.
3 Hij was te moe om boven te blijven.

# lampion brandbuiten 3 v29 bang wind maand=11-11 uur=17-20
@ in de straat
> Er staat een heg in brand! Een kind kwam met een lampion langs!
? Heg in brand door lampion
gebeurd: Er zat een echt kaarsje in. Hij zong heel mooi, dat wel.
binnen: Nee.
rook!: Wit, met vonken.
gebouw!: De heg loopt tot aan de carport. Daar is het dak van plastic.
aantal!: Het kind is in orde. Hij wil nog steeds een snoepje.
+afstand: We staan op de stoep.
waarmee: Op de stoep.
= TS
- Tien meter heg. Uit.
^ De carport brandt en de auto eronder ook. => TS2 PO prio1
1 Hij kreeg de hele zak snoep en een lampje op batterijen.
2 De heg en de carport zijn weg.
3 Het vuur sloeg de voordeur in.

# paasvuur brandbuiten 2 m62 gehaast vuur maand=3-4 uur=18-24
@ op het weiland
> Ons paasvuur waait de verkeerde kant op! Er staan tweeduizend mensen!
? Paasvuur loopt uit de hand
gebeurd: De wind draaide. De vonken vliegen nu over het publiek.
binnen!: Er staan mensen aan alle kanten.
rook!: Dik, het gaat over de tribune.
gebouw!: Er staat een rieten boerderij, driehonderd meter verder.
aantal!: Een paar mensen hebben gaatjes in hun jas.
gas: De oliebollenkraam heeft flessen.
+afstand: Ik roep via de speakers dat iedereen naar links moet.
waarmee: Bij de geluidswagen.
= TS
- De stapel is te hoog. Wij houden de boerderij nat.
^ Er liggen vonken in het riet van de boerderij. => TS4 HW OVD PO2 AMB prio1
1 De boerderij is gered. Volgend jaar is de stapel de helft.
2 Zes mensen hebben brandwondjes.
3 De boerderij brandde tot de grond toe af.

# parasolpaal zwaar 1 v41 paniek wind maand=5-9 uur=9-21
@ op het terras
> Er is een parasol gaan vliegen en hij heeft een man geraakt! De paal zit in zijn buik!
? Man geraakt door vliegende parasol
gebeurd!: Een windhoos! Alle stoelen vlogen mee!
aanspreekbaar!: Ja! Hij zegt dat hij het koud heeft!
ademt!: Heel snel!
letsel!: Een stok, zo dik als een pols, in zijn buik!
leeftijd: Vijftig!
aantal!: Hij is het ergst! Er zijn er nog drie met glas!
bekneld: Nee!
+nietbewegen!: We laten hem zitten zoals hij zit!
+druk: Ik druk eromheen, met servetten!
waarmee: Bij het terras!
= AMB PO
- De paal blijft zitten. Hij moet meteen worden geopereerd.
~ Er zijn meer gewonden. Graag extra ambulances en de brandweer. => AMB2 TS
* Buikletsel door paal/TRAUMA/TRAUMA/1/49-51
* Snijwonden door glas/WOND/SEH/3/25-60
1 De ober kreeg een kaart uit het ziekenhuis, met een fooi.
2 Hij ligt nog aan de beademing.
3 Hij bloedde te snel leeg.

# modderloop onwel 1 m32 gehaast wind uur=9-17 maand=4-10 terrein=sport
@ bij de finish
> Een deelnemer aan de modderloop is ingestort! Hij is veertig graden en hij praat onzin!
? Deelnemer oververhit bij hindernisloop
gebeurd!: Vlak voor de finish. Hij kroop nog tien meter de verkeerde kant op.
aanspreekbaar!: Hij zegt dat hij de bus moet halen.
ademt!: Heel snel.
klachten!: Hij zweet niet meer. Hij is gloeiend.
letsel: Schaafplekken.
leeftijd: Zesendertig.
+rustig: We leggen hem in de schaduw en gooien er water over.
+opvang: Er staat iemand bij de ingang.
waarmee: Bij de EHBO-tent.
= AMB
- Hitteberoerte. Wij koelen hem met alles wat er is.
^ Hij krijgt een aanval en raakt buiten kennis. => AMB2 MMT slechter:Zware hitteberoerte
* Hitteberoerte/INTERN/IC/1/35-37
1 Hij kreeg de medaille in het ziekenhuis. Er zat nog modder aan.
2 Zijn nieren herstellen langzaam.
3 Ze lieten hem eerst nog een halfuur uitrusten.

# paddenfoto vermist 2 v54 bang wind uur=15-22 terrein=natuur
@ bij de uitkijktoren
> Mijn man ging paddenstoelen fotograferen en hij is al vier uur weg. Hij neemt niet op.
? Man vermist in bos
gebeurd!: Hij zou een halfuurtje gaan. Dat zegt hij altijd, maar dan is het een uur.
leeftijd!: Eenenzestig.
signalement!: Een groene jas. In het bos. Ik weet het.
aantal: Eén.
vlucht!: Hij ging het pad met de gele paaltjes op.
klachten!: Hij heeft een zwakke knie.
veilig: Ja, ik zit in de auto.
+opvang: Ik blijf bij de toren staan.
waarmee: Bij de uitkijktoren.
= PO
- Wij lopen het gele pad. Graag een hond.
~ Het wordt donker. Graag een hond en meer mensen. => HG NH2
^ Hij is gevonden in een greppel, onderkoeld en met een gebroken been. => AMB TS NH2 prio1 na420
1 Hij lag op zijn buik voor een heel zeldzame. De foto werd prachtig.
2 Hij had zijn knie verdraaid en zat vier uur op een stronk.
3 Hij werd de volgende dag gevonden.

# kampwinkel inbraak 2 m56 fluister stil uur=22-5 terrein=camping
@ bij de receptie
> Ik ben de campingbaas. Ze zijn mijn kampwinkel aan het leeghalen.
? Inbraak in campingwinkel
gebeurd: Ze gooien alles in een kruiwagen. Ook de knakworsten.
binnen!: Er is niemand in de winkel, behalve zij.
dader!: Drie. Ze zijn nog bezig.
signalement!: Eén heeft een zwemband om. Van mij.
wapens!: Een koevoet.
aantal: Drie.
voertuig: Een golfkarretje. Ook van mij.
veilig!: Ik zit in mijn caravan ertegenover.
+blijf: Ik fluister.
waarmee: In mijn caravan.
= PO2
- Het golfkarretje ging niet zo hard als zij hoopten.
^ Zij rijden met het karretje de weg op, tegen het verkeer in. => VK NH3 prio1
v 3 Jongen van 18, inbraak in een campingwinkel matig=1 slecht=0
1 Alles is terug, op één pot knakworst na.
2 Eén van de drie is weg, met zwemband.
3 Het karretje lag onder een auto.

# kindbos zoekbos 1 v33 paniek wind uur=9-22 terrein=natuur
@ bij de speelplek in het bos
> Mijn zoontje is weg in het bos! We deden verstoppertje!
? Kind kwijt in bos tijdens verstoppertje
gebeurd!: Ik telde tot vijftig! Dat was te lang!
leeftijd!: Vijf!
signalement!: Een bruine jas en een groene muts! Ik had hem nog zo gewaarschuwd!
aantal: Alleen hij!
vlucht!: Hij rende richting het ven!
klachten: Nee!
veilig: Ja!
+opvang: Mijn man blijft bij de slagboom!
waarmee: Bij het klimtouw!
= HG PO
- De hond heeft een spoor.
~ Hij gaat richting het ven. Graag de brandweer met een boot. => WO TS
1 Hij zat in een holle boom en was heel trots.
2 Hij werd in het donker gevonden, rillend.
3 Hij lag in het ven.

# jagerkwijt zoekbos 2 m61 bang wind uur=15-24 maand=10-1 terrein=natuur
@ bij de hoogzit
> Mijn jachtmaat is niet teruggekomen. Zijn auto staat er nog en ik hoorde een schot.
? Jager vermist na schot
gebeurd!: We zouden om vier uur koffie drinken. Hij is nooit te laat voor koffie.
leeftijd!: Zeventig.
signalement!: Een groene hoed met een veer.
aantal: Eén.
vlucht: Hij zat bij het achterste veld.
klachten!: Hij heeft een pompje voor zijn suiker.
veilig!: Ja. Er lopen hier geen anderen met een geweer.
waarmee: Bij onze auto's.
= HG PO
- Wij lopen het veld op en roepen.
^ Hij is gevonden met een schotwond in zijn voet. Hij verliest veel bloed. => AMB2 TS MMT prio1 na420
1 Hij zat in de hoogzit en zijn ladder was omgevallen.
2 Hij mist twee tenen.
3 Hij was al uren dood toen de hond hem vond.

# klimbos bosongeval 1 m27 gehaast wind uur=7-19 terrein=natuur
@ in het klimbos
> Er hangt een vrouw in het klimbos, twaalf meter hoog! Ze is flauwgevallen in haar tuigje!
? Vrouw buiten kennis in klimbos
gebeurd!: Ze gleed van het plankje en bleef hangen. Nu reageert ze niet meer!
aanspreekbaar!: Nee!
ademt!: Ik zie haar borst bewegen!
letsel: Dat kan ik van hier niet zien.
leeftijd: Vijfendertig!
aantal: Eén!
klachten: Ze had het warm, zei ze.
+opvang: Er staat iemand bij de ingang!
waarmee: Eronder, ik ben instructeur!
= AMB TS PO
- Zij moet nu naar beneden, hangen is gevaarlijk.
~ Graag een hoogteteam met een ladder. => HW HV
^ Eenmaal op de grond stopt haar hart. => AMB2 MMT slechter:Hartstilstand na te lang hangen
* Buiten kennis door hangen/INTERN/SEH/1/34-36
1 Ze kwam bij op de grond en vroeg of ze het parcours nu had gehaald.
2 Ze bleef drie dagen in het ziekenhuis.
3 Ze hing er te lang.

# zaagbeen bosongeval 1 v44 paniek wind uur=8-18 terrein=natuur
@ bij de houtopslag
> Mijn man heeft met een kettingzaag in zijn eigen been gezaagd!
? Man met zaagwond in been in bos
gebeurd!: Hij sprong terug! Hij had zijn veiligheidsbroek thuis gelaten!
aanspreekbaar!: Ja, maar hij wordt grijs!
ademt!: Ja, snel!
letsel!: Zijn dijbeen! Ik zie het bot!
leeftijd: Vijftig!
aantal: Alleen hij!
klachten: Nee!
+druk!: Ik zit er met mijn knie op!
+opvang: Onze dochter staat op de weg!
waarmee: Bij hem!
= AMB TS PO
- Knevel zit erop. Hij heeft veel bloed verloren.
^ Hij raakt in shock. Hij heeft nu bloed nodig. => MMT AMB2 slechter:Zwaar bloedverlies
* Diepe zaagwond/TRAUMA/TRAUMA/1/49-51
1 Het been bleef eraan. De zaag is verkocht.
2 Hij loopt met een stok.
3 De hulp kon de plek niet vinden.

# sterretje vuurwerk 2 v36 bang stil maand=12-1
> Mijn nichtje had een sterretje in haar hand en haar mouw vloog in brand!
? Kind met brandwond door sterretje
gebeurd!: Haar trui was van dat pluizige spul!
aanspreekbaar!: Ze huilt heel hard!
ademt: Ja!
letsel!: Haar hele onderarm is rood met blaren!
klachten: Alleen pijn!
leeftijd!: Zes!
aantal: Alleen zij!
+rustig: Haar arm ligt onder de lauwe kraan!
+opvang: Opa staat buiten!
waarmee: In de keuken!
= AMB
- Tweedegraads. Zij krijgt iets tegen de pijn.
* Arm verbrand/KIND/TRAUMA/2/5-7
1 Ze kreeg een glitterverband. Dat vond ze mooier dan het sterretje.
2 Er blijft een litteken.
3 De trui bleef aan en brandde door.

# hekwild snelwegschade 2 m50 kalm verkeer terrein=snelweg
> Hallo, het hek langs de snelweg ligt plat. Aan de andere kant staan paarden te kijken.
? Kapot hek langs snelweg, paarden erachter
gebeurd: Er is iemand doorheen gereden, zo te zien. Die is al weg.
rijbaan!: Alles rijdt nog door.
paal!: Honderdtwaalf komma acht, rechts.
aantal!: Zes paarden. Eén staat al met zijn hoef op het hek.
letsel: Nee.
veilig: Ik rijd door, mijn zoon kijkt.
+afstand: We stoppen niet.
waarmee: In de auto.
! rws
1 Er stond binnen een uur een nieuw hek. De paarden vonden het jammer.
2 Eén paard moest van de vluchtstrook worden gehaald.
3 Het verkeer moest hard remmen voor zes paarden.

# achteruit spook 1 m28 gehaast verkeer uur=22-6 terrein=snelweg
> Er rijdt een bestelbusje achteruit over de snelweg! Hij heeft zijn afslag gemist!
? Busje rijdt achteruit op snelweg
gebeurd!: Hij rijdt gewoon achteruit! Vierhonderd meter al!
voertuig!: Een witte bus met een ladder erop!
rijbaan!: Op de rechterrijstrook! Ik moest eromheen!
vlucht!: Terug naar de vorige afslag!
paal!: Tweeëndertig, geloof ik!
signalement: Hij hangt uit het raam!
aantal: Eén man!
letsel: Nee!
+afstand: Ik ben hem al voorbij!
waarmee: In mijn auto!
= VK PO
x rws
- Hij staat op de vluchtstrook. Hij zei dat zijn navigatie dat wilde.
^ Er is een auto achterop geknald. => AMB2 TS HV NH2
1 Zijn rijbewijs bleef bij ons. Zijn navigatie mocht hij houden.
2 Een motorrijder kon net uitwijken en viel.
3 De tweede auto zag hem niet.
`);
