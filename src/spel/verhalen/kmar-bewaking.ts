/** Marechaussee bij defensie, bij bewaakte gebouwen en als hulp voor de politie. */
import { lees } from './lees';

export const KMBEWAKINGREEKS = lees(`
# kmhekgat kmdefensie 1 m24 gehaast wind terrein=defensie
@ bij de hoofdpoort
> Er is een gat in ons hek geknipt en er loopt iemand op het terrein!
? Indringer op defensieterrein
gebeurd!: De patrouille vond het. Het gras is nog plat.
aantal!: Sporen van twee mensen.
dader!: Ergens bij de loodsen.
wapens!: Dat weten wij niet. In die loodsen liggen ze wel.
signalement: Eén schoen, maat 45, in de modder.
waarmee: Bij de poort.
= KM
- Wij lopen het hek langs. Er staat er één op één schoen.
^ De deur van de wapenkamer is open. => PO3 AT HG AMB
v 2 Man van 33, inbraak op defensieterrein matig=1 slecht=0
1 De schoen paste.
2 Eén man is ontkomen, op zijn sok. De ander is aangehouden.
3 Ze zijn ontkomen met vier geweren.

# kmgranaatjes kmdefensie 1 v47 bang wind terrein=defensie
@ op het oefenterrein
> Mijn zoontje heeft een granaat gevonden en hij heeft hem in zijn hand!
? Kind met granaat op oefenterrein
gebeurd!: We gingen bramen plukken. Hij dacht dat het een vogelei was.
leeftijd!: Zes.
aantal!: Alleen wij tweeën.
aanspreekbaar: Ja, hij is heel trots.
wapens: Dat ei dus.
+rustig!: Leg hem maar zachtjes neer, schat.
waarmee: Tien meter bij hem vandaan. Dat houd ik niet lang vol.
= KM
- Het jongetje is bij ons. De granaat ligt in het gras.
^ Er liggen er veel meer, langs het hele pad. => PO3 TS AMB OVDP
1 Hij was nog scherp. Hij is veilig opgeblazen en het jongetje mocht op de knop drukken.
2 Het bos is een maand dicht.
3 De granaat ging af. Een wandelaar is zwaargewond.

# kmrekruut kmdefensie 2 m31 gehaast wind terrein=defensie
@ bij het oefenbos
> Wij missen een rekruut. Hij is niet teruggekomen van de nachtmars.
? Rekruut vermist na oefening
gebeurd!: Bij het laatste punt was hij er nog.
aantal!: Eén man. Hij heeft geen kaart, alleen een appel.
leeftijd!: Negentien.
signalement!: Groen. Daar hebben we niets aan, ik weet het.
klachten: Hij had al blaren.
waarmee: Op het verzamelpunt.
= KM
- Wij rijden de brandgangen af.
^ Zijn helm ligt bij het ven. => PO3 HG WO AMB HEP prio1
1 Hij zat bij een boer aan de pannenkoeken. Hij dacht dat dat het laatste punt was.
2 Hij lag met een verzwikte enkel in een greppel.
3 Hij is te laat gevonden. Hij was onderkoeld.

# kmschietbaan kmdefensie 1 v29 paniek wind terrein=defensie
@ bij de schietbaan
> Er is iemand geraakt op de schietbaan! Het was een ongeluk!
? Militair geraakt op de schietbaan
gebeurd!: Zijn wapen ging af bij het schoonmaken.
aantal!: Eén. In zijn been.
aanspreekbaar!: Ja, hij vloekt.
ademt!: Ja.
letsel!: Het bloedt erg. We hebben een riem eromheen.
leeftijd: Vijfentwintig.
+druk!: Ik druk er een verband op.
waarmee: Naast hem.
= KM
- De wapens liggen veilig. Wij helpen met de wond.
~ Graag een ambulance. => AMB
^ Het bloeden stopt niet en hij wordt grauw. => AMB2 MMT PO2 slechter:Slagader in bovenbeen geraakt
* Schotwond in been/WOND/TRAUMA/1/24-26
1 Hij loopt weer. Zijn wapen maakt hij voortaan buiten schoon.
2 Hij is lang aan het herstellen.
3 Hij is aan zijn wond overleden.

# kmtankoppad kmdefensie 1 m57 paniek verkeer terrein=defensie
@ bij de kruising
> Er rijdt een legervoertuig door mijn straat en er zit een jongen in zijn onderbroek achter het stuur!
? Gestolen legervoertuig op de openbare weg
gebeurd!: Hij heeft al drie auto's platgereden.
dader!: Eén jongen. Hij zwaait.
voertuig!: Groen en heel groot. Met rupsbanden.
vlucht!: Naar het centrum.
aantal!: Ik zag niemand liggen.
wapens!: Er zit een kanon op.
waarmee: Op zolder.
= KM
- Wij rijden ervoor en ontruimen de straat.
^ Hij rijdt recht op de markt af. => PO3 OVDP AMB2 HEP TS
v 1 Man van 21, stal een legervoertuig slecht=1
1 De brandstof was op. Hij was bijna thuis.
2 Vijftien auto's en een bushokje zijn plat.
3 Hij reed de markt op. Er zijn veel gewonden.

# kmbrandhek kmdefensie 2 v38 boos feest terrein=defensie
@ bij de poort
> Er zitten mensen vastgeketend aan ons hek en er kan niemand meer in of uit.
? Actievoerders vastgeketend aan kazernepoort
gebeurd!: Ze zingen. Al vier uur hetzelfde liedje.
aantal!: Dertig.
dader: Ze zijn vriendelijk, maar ze zitten vast.
wapens!: Alleen gitaren.
rijbaan!: De weg is dicht.
waarmee: Achter de poort.
= KM
- Wij luisteren en overleggen.
^ Een vrachtwagen wil toch de poort in. Er zit iemand onder de wielen vast. => PO3 TS HV AMB prio1
1 De brandweer knipte ze los. Het liedje zit nog in ieders hoofd.
2 Acht mensen zijn aangehouden.
3 Een vrouw heeft beide benen gebroken.

# kmkantine kmdefensie 1 v26 paniek stil terrein=defensie
@ in de kantine
> Een soldaat heeft zich opgesloten met zijn dienstwapen! Hij zegt dat hij er klaar mee is!
? Militair opgesloten met vuurwapen, mogelijk suïcidaal
gebeurd!: Hij kreeg een brief en toen ging de deur op slot.
aantal: Hij is alleen in de voorraadkamer.
aanspreekbaar!: Hij praat door de deur.
wapens!: Zijn pistool. Geladen.
leeftijd: Drieëntwintig.
+afstand: We zitten achter de bar.
+rustig: Ik blijf met hem praten.
waarmee: In de kantine, achter de bar.
= KM
- Een van ons neemt het gesprek over.
^ Er is een schot gevallen. Hij antwoordt niet. => PO3 AT AMB2 MMT
1 Hij schoof het wapen onder de deur door. Hij krijgt hulp.
2 Hij is gewond aan zijn schouder.
3 Hij is overleden.

# kmmunitie kmdefensie 1 m44 gehaast verkeer terrein=defensie
@ bij de zijpoort
> Er is een vrachtwagen met munitie van de weg geraakt! De lading ligt in de sloot!
? Munitietransport van de weg geraakt
gebeurd!: Een reebok stak over.
aantal!: De chauffeur zit nog in de cabine.
aanspreekbaar!: Ja, hij steekt zijn duim op.
bekneld!: Zijn voet zit vast.
gas!: Ik ruik diesel.
+afstand: We houden iedereen op driehonderd meter.
waarmee: Bij de zijpoort.
= KM
- Wij zetten ruim af en praten met de chauffeur.
~ Graag de brandweer en een ambulance. => TS AMB
^ Er brandt iets onder de cabine. => TS2 PO3 AMB2
1 De voet is los en alles is geteld. Er miste één kist, die lag onder de reebok.
2 De weg is twee dagen dicht.
3 De lading is ontploft. De chauffeur overleefde het niet.

# kmnepgeneraal kmdefensie 3 v33 kalm stil terrein=defensie
@ in het wachthuisje
> Er staat hier een generaal die niet weet hoe de minister heet.
? Man doet zich voor als generaal
gebeurd!: Zijn medailles zijn van chocola. Eén is gesmolten.
dader!: Hij eist een rondleiding.
aantal: Hij heeft een chauffeur bij zich. In een taxi.
wapens!: Een sabel van plastic.
signalement: Een uniform van drie landen door elkaar.
waarmee: In het wachthuisje.
= KM
- Wij groeten hem netjes.
^ Hij rijdt met de taxi door de slagboom. => PO3 AMB prio1
v 1 Man van 59, deed zich voor als militair slecht=1
1 Hij kreeg zijn rondleiding, langs de cel.
2 De slagboom is kapot en de taxi ook.
3 Een wachtpost is aangereden.

# kmbajes kmdefensie 2 m36 boos feest uur=19-5 terrein=defensie
@ in de barakken
> Twee pelotons zijn aan het vechten om wie er het eerst mocht douchen!
? Vechtpartij tussen militairen
gebeurd!: Er was voor tien minuten warm water.
aantal!: Zestig man. De helft in een handdoek.
wapens!: Badborstels.
letsel!: Er ligt er één met zijn hoofd tegen de wastafel.
dader: Allemaal.
waarmee: In de gang, droog.
= KM
- Wij draaien het koude water open. Dat helpt.
~ Graag een ambulance. => AMB
^ Iemand heeft een wapen uit de kast gehaald. => PO3 AT AMB2 prio1
* Hoofdwond en hersenschudding/TRAUMA/SEH/2/20-24
1 Iedereen doucht nu koud. Een maand lang.
2 Vijf soldaten zijn geschorst.
3 Er is geschoten. Twee soldaten zijn zwaargewond.

# kmluchtballon kmdefensie 3 v52 gehaast wind maand=4-10 uur=6-22 terrein=defensie
@ midden op het terrein
> Wij zijn geland met een luchtballon en er staan nu tien mensen met geweren om ons heen.
? Luchtballon geland op defensieterrein
gebeurd!: De wind draaide. We zijn met een personeelsuitje van de kaaswinkel.
aantal!: Acht mensen in een mandje.
wapens!: Wij? Een kaasmes!
letsel: Mijn collega heeft een stijve nek.
dader: Onze piloot biedt iedereen kaas aan.
waarmee: In het mandje. We mogen er niet uit.
= KM
- Wij praten met beide kanten.
^ De ballon vliegt weer op. Er hangt een soldaat aan een touw. => PO3 TS HW AMB prio1
1 De soldaten kozen voor oude kaas.
2 De ballon is in beslag genomen, met alle foto's.
3 De soldaat viel van twaalf meter.

# kmspion kmdefensie 2 m48 kalm wind terrein=defensie
@ bij het hek aan de achterkant
> Er staat al drie dagen een busje bij ons hek met een schotel op het dak.
? Mogelijke spionage bij kazerne
gebeurd!: Volgens hen kijken ze voetbal. Er was geen voetbal.
dader!: Twee mannen. Ze eten soep uit een thermoskan.
voertuig!: Een bruin busje met een nieuw kenteken.
signalement: Koptelefoons.
wapens!: Niet gezien.
waarmee: Achter de struiken.
= KM
- Wij kloppen op de achterdeur.
^ Ze gooien hun apparatuur in brand en rijden op ons in. => PO3 TS HG AMB prio1
v 2 Man van 43, verdacht van spionage matig=1 slecht=0
1 In het busje lagen foto's van iedereen, ook van de kok.
2 Eén man is ontkomen. De opnames zijn verbrand. De ander is aangehouden.
3 Ze zijn ontkomen, met alles wat ze hadden opgenomen.

# kmvliegdek kmdefensie 1 v35 paniek wind terrein=defensie
@ bij de loods
> Er hangt een parachutist aan het dak van de loods! Hij beweegt niet!
? Parachutist hangt vast aan loods
gebeurd!: Er kwam een windvlaag. Hij zat zo tegen de gevel.
aantal!: Eén. De anderen staan op het veld.
aanspreekbaar!: Nee, hij reageert niet.
ademt!: Dat kan ik niet zien.
leeftijd: Achtentwintig.
letsel!: Zijn helm is gebarsten.
+afstand: Er vallen dakplaten.
waarmee: Onder hem.
= KM
- Wij houden het plein vrij voor de brandweer.
~ Graag een hoogwerker en een ambulance. => HW AMB
^ De parachute scheurt. Hij zakt naar beneden. => TS2 HW AMB2 MMT slechter:Zwaar hoofdletsel, valt weg
* Hoofdletsel na botsing/TRAUMA/TRAUMA/1/27-29
1 Hij kwam bij op de hoogwerker en vroeg waar zijn sokken waren.
2 Hij moet lang herstellen.
3 Hij is aan zijn val overleden.

# kmhondloos kmdefensie 3 m55 bang wind terrein=defensie
@ langs het hek
> Er is een bewakingshond ontsnapt bij jullie en hij zit nu in mijn woonkamer.
? Ontsnapte bewakingshond in woning
gebeurd!: De achterdeur stond open. Hij ligt op de bank.
aantal!: Mijn vrouw zit op de tafel.
letsel: Nog niet. Hij gromt als ik de afstandsbediening pak.
signalement!: Een heel grote herder.
dader: Hij heeft mijn gehaktbal op.
+afstand: Ik sta stil. Al een half uur.
waarmee: In de woonkamer, naast de bank.
= KM
- De begeleider is mee. Hij roept de hond.
^ De hond heeft een buurman gebeten en rent de straat op. => PO3 HG AMB prio1
1 De hond heette Snoepje. Hij wilde niet mee zonder de tweede gehaktbal.
2 De bank moet weg.
3 De buurman is zijn hand kwijt.

# kmlegerdump kmdefensie 2 v44 fluister stil uur=20-6 terrein=defensie
@ bij het magazijn
> Een collega laadt 's nachts kisten uit ons magazijn in zijn eigen auto.
? Diefstal door personeel op kazerne
gebeurd!: Hij zei dat het sokken waren. Sokken zijn niet zo zwaar.
dader!: Hij is nu bezig. Hij is alleen.
aantal!: Zes kisten.
voertuig!: Een rode gezinsauto, helemaal door de veren.
wapens!: Dat zit erin, ben ik bang.
waarmee: Achter het raam, zonder licht.
= KM
- Wij blokkeren de uitgang.
^ Er staan kopers buiten het hek. Ze zijn gewapend. => PO3 AT AMB OVDP prio1
v 1 Man van 38, verkocht wapens van defensie slecht=0
1 Zes kisten met nachtkijkers. Hij zag ons niet aankomen.
2 De kopers zijn ontkomen. De verdachte is aangehouden.
3 Hij is ontkomen en de kisten zijn weg.

# kmmarinekade kmdefensie 1 m39 gehaast water terrein=defensie
@ aan de kade
> Er zwemt iemand naar ons schip! Hij heeft iets op zijn rug!
? Zwemmer nadert marineschip
gebeurd!: Het zoeklicht viel op hem. Hij dook onder.
aantal!: Eén. Ik zie nu alleen bellen.
wapens!: Hij heeft een pakket op zijn rug.
signalement!: Een zwart duikpak.
vlucht: Hij zit nu tussen het schip en de kade.
+afstand: We houden iedereen binnen.
waarmee: Op de brug van het schip.
= KM
- Wij staan op de kade met lampen.
^ Er zit iets vast aan de romp van het schip. => PO3 WO RB TS AMB
v 1 Man van 36, zwom naar een marineschip slecht=0
1 Het pakket was een spandoek met een walvis. Het hing scheef.
2 De haven was een dag dicht voor onderzoek.
3 Hij is ontkomen en er zit een gat in de romp.

# kmopendag kmdefensie 1 v41 paniek feest uur=9-18 terrein=defensie
@ bij de klimtoren
> De klimtoren op de open dag is omgevallen! Er zaten kinderen op!
? Klimtoren omgevallen op open dag
gebeurd!: Er knapte een kabel!
aantal!: Vijf kinderen, denk ik!
aanspreekbaar!: Ze huilen. Eén niet.
ademt!: Ik geloof van wel!
letsel!: Zijn arm staat raar.
bekneld!: Er ligt een voetje onder een balk.
leeftijd: Acht, negen jaar.
+rustig: Ik houd zijn hand vast.
waarmee: Bij mijn zoon.
= KM
- Wij tillen de balk op met zes soldaten.
~ Graag ambulances en de brandweer. => AMB2 TS
^ Er ligt nog een kind onder het zeil. => HV AMB3 MMT OVDG
* Gebroken arm en hoofdwond/TRAUMA/KIND/2/8-9
1 Alle kinderen zijn weer thuis. De soldaten tekenden op het gips.
2 Twee kinderen moesten worden geopereerd.
3 Eén kind werd te laat gevonden.

# kmvuurtje kmdefensie 1 m42 gehaast wind maand=4-9 terrein=defensie
@ op het oefenterrein
> Een oefengranaat heeft de hei in brand gezet en er ligt nog munitie!
? Heidebrand op oefenterrein met munitie
gebeurd!: Het ging heel snel, met deze wind.
aantal!: Er missen nog acht man van de oefening.
vuur!: Achter de heuvel, richting het dorp.
rook!: Heel veel, wit.
gas: Nee, maar er knalt van alles.
+afstand: We gaan naar de zandweg.
waarmee: Op de zandweg.
= KM
- Wij sluiten de wegen af en tellen de mensen.
~ Graag de brandweer. => TS
^ Het vuur is over de weg. Het dorp moet leeg. => TS3 WT PO3 OVD
1 De acht liepen zingend uit de rook. Ze hadden niets gemerkt.
2 Er is veertig hectare hei verbrand.
3 Twee soldaten zijn niet meer uit het vuur gekomen.

# kmpostwacht kmdefensie 1 m20 paniek stil uur=20-6 terrein=defensie
@ bij de hoofdpoort
> Ik sta op wacht en er rijdt een auto keihard op de poort af!
? Auto rijdt in op kazernepoort
gebeurd!: Hij mindert niet! Hij is er nu doorheen!
voertuig!: Een witte bestelbus.
aantal!: Eén man, dacht ik.
wapens!: Ik zag een jerrycan.
vlucht!: Naar het hoofdgebouw!
letsel: Ik ben opzij gesprongen.
+afstand: Ik zit achter het beton.
waarmee: Achter het beton.
= KM
- De bus staat tegen een boom. Wij lopen er van twee kanten naartoe.
^ Hij giet benzine over de bus en zichzelf. => PO3 TS2 AMB AT
v 1 Man van 46, ramde de poort van een kazerne slecht=0
1 Hij was afgekeurd in 1998. Hij wilde het nog eens bespreken.
2 De poort en het hoofdgebouw zijn beschadigd.
3 De bus vloog in brand. Hij overleefde het niet.

# kmgasmasker kmdefensie 1 v31 gehaast stil terrein=defensie
@ in het oefengebouw
> De traangasoefening ging mis! De deur zit klem en er zitten er nog tien binnen!
? Militairen opgesloten in ruimte met traangas
gebeurd!: De klink brak af. Van binnen!
aantal!: Tien man. Hun maskers zijn bijna op.
klachten!: Ze hoesten en één geeft over.
aanspreekbaar!: Ze bonken.
ademt!: Slecht.
+rustig: Ik roep dat ze laag moeten blijven.
waarmee: Voor de deur.
= KM
- Wij slaan de deur in met een paal.
~ Graag de brandweer en een ambulance. => TS AMB
^ Twee liggen er bewusteloos achter in de ruimte. => TS2 AMB3 MMT
1 Alle tien huilden ze, maar dat hoort erbij.
2 Drie soldaten liggen in het ziekenhuis.
3 Eén van hen kreeg te lang geen lucht.

# kmoudmijn kmdefensie 2 m66 kalm wind uur=7-21 terrein=defensie
@ achter de akker
> Ik heb met mijn ploeg iets omhoog gehaald. Er staat 500 op.
? Vliegtuigbom gevonden naast defensieterrein
gebeurd!: Ik dacht eerst een melkbus.
aantal: Alleen ik en de trekker.
signalement!: Een meter lang en verroest.
wapens: Dit telt wel, denk ik.
gebouw!: De boerderij staat er vlak naast.
+afstand: De trekker staat er nog. Ik niet.
waarmee: In de keuken van de buren.
= KM
- Wij zetten af. Het is geen melkbus.
^ De bom begint te tikken. => PO3 TS2 OVDP AMB prio1
1 Hij is onschadelijk gemaakt. De boer heeft hem als bloembak teruggevraagd.
2 Tweehonderd mensen sliepen in de sporthal.
3 Hij ging af. De boerderij is weg.

# kmdeserteur kmdefensie 3 v50 bang stil terrein=defensie
> Mijn zoon had gisteren terug moeten zijn op de kazerne. Hij zit op zolder.
? Militair niet teruggekeerd van verlof
gebeurd!: Hij zegt niets. Hij slaapt niet.
leeftijd!: Tweeëntwintig.
aanspreekbaar!: Een beetje.
wapens!: Hij heeft een mes van zijn werk.
aantal: Alleen hij.
+rustig: Ik zeg dat er iemand komt om te praten.
waarmee: Onderaan de zoldertrap.
= KM
- Wij gaan met één man naar boven, zonder pet.
^ Hij is via het dakraam naar buiten geklommen. => PO3 TS HW AMB prio1
1 Hij praatte twee uur. Hij krijgt hulp en hoeft voorlopig niet terug.
2 Hij is opgenomen in het ziekenhuis.
3 Hij is van het dak gevallen.

# kmkeuken kmdefensie 2 m53 gehaast stil uur=10-20 terrein=defensie
@ in de grote keuken
> Heel de compagnie is ziek! Het was de kip!
? Veel zieke militairen na maaltijd
gebeurd!: Eerst twee, toen twintig. Nu staan ze in de rij voor vier wc's.
aantal!: Zestig.
klachten!: Overgeven en kramp.
aanspreekbaar!: De meesten wel. Eén niet zo goed.
ademt: Ja.
dader: De kok is ook ziek.
waarmee: Bij de afwas.
= KM
- Wij zetten de keuken dicht en delen emmers uit.
~ Graag ambulances. => AMB2
^ Er is er één ingestort en hij is spierwit. => AMB3 MMT OVDG prio1
1 De kip komt nooit meer op het menu.
2 Elf soldaten liggen aan het infuus.
3 Eén soldaat is overleden aan uitdroging.

# kmtruckrij kmdefensie 1 v46 paniek verkeer uur=6-22 terrein=defensie
@ bij de uitrit
> Een legertruck heeft een fietser geschept! Hij kwam zo de poort uit!
? Fietser aangereden door legertruck
gebeurd!: Hij draaide en zag haar niet.
aantal!: Eén meisje.
aanspreekbaar!: Ze kijkt me aan. Ze zegt niets.
ademt!: Ja, kort.
letsel!: Haar been, en haar buik doet pijn.
leeftijd: Een jaar of vijftien.
rijbaan!: De truck staat er dwars op.
+nietbewegen: Ik houd haar hoofd vast.
waarmee: Naast haar op het asfalt.
= KM
- Wij zetten de weg af en leggen dekens over haar heen.
~ Graag een ambulance. => AMB
^ Haar bloeddruk zakt weg. => AMB2 MMT PO2 slechter:Bloeding in de buik
* Been gebroken, buikletsel/TRAUMA/TRAUMA/1/15-16
1 Ze wordt weer beter. De chauffeur komt elke week langs met bloemen.
2 Ze is drie keer geopereerd.
3 Ze is in het ziekenhuis overleden.

# kmverloren kmdefensie 3 m43 verward verkeer terrein=defensie
@ bij de bushalte
> Er ligt een groene tas in de bus en er zitten allemaal kaarten in met GEHEIM erop.
? Tas met geheime stukken in lijnbus
gebeurd!: Hij stond bij de achterdeur. Ik ben de chauffeur.
aantal: De bus is leeg.
dader!: Er stapte net een officier uit. Hij floot.
signalement!: Een hoge pet en een croissant.
wapens: Nee, alleen papieren.
+blijf: Ik heb niets gelezen. Bijna niets.
waarmee: In de bus.
= KM
- Wij nemen de tas mee en zoeken iemand met een croissant.
^ Een man in een regenjas pakt de tas en rent weg. => PO3 HG prio1
v 1 Man van 40, stal geheime stukken slecht=0
1 De officier fluit nu niet meer.
2 De tas is terug, maar er missen drie bladzijden.
3 Hij is ontkomen, met de hele tas.

# kmsirene kmdefensie 2 v63 boos wind uur=22-6 terrein=defensie
@ naast de kazerne
> Er gaat al twee uur een alarm af op de kazerne en niemand doet er iets aan!
? Alarm gaat urenlang af op kazerne
gebeurd!: Het loeit. Mijn hond loeit mee.
aantal: Dat weet ik niet. Er brandt geen licht.
dader!: Er zou een wacht moeten zijn. Ik zie hem niet.
binnen!: De deur van het hokje staat open.
wapens: Dat weet ik niet.
waarmee: In bed. Met een kussen op mijn hoofd.
= KM
- Wij gaan kijken in het wachthuisje.
^ De wacht ligt vastgebonden onder het bureau. => PO3 AT HG AMB prio1
v 3 Man van 34, overval op een kazerne matig=1 slecht=0
1 De dieven stonden nog vast in de lift.
2 Twee van hen zijn ontkomen. De ander is aangehouden.
3 Ze zijn ontkomen met een vrachtwagen vol wapens.

# kmonderzeeer kmdefensie 1 m49 gehaast water terrein=defensie
@ in het droogdok
> Er zit een lasser vast in een tank en er komt rook uit!
? Lasser vast in rokende tank op marineterrein
gebeurd!: Er lag nog olie in. Het begon te smeulen.
aantal!: Eén man.
aanspreekbaar!: Hij klopt nog.
ademt!: Er is daar nauwelijks lucht.
rook!: Zwart, uit het luik.
leeftijd: Eenenveertig.
+rustig: Ik schijn met mijn lamp naar binnen.
waarmee: Bij het luik.
= KM
- Wij zetten het dok af en zoeken een tweede luik.
~ Graag de brandweer en een ambulance. => TS AMB
^ Het kloppen is gestopt. => TS3 HV AMB2 MMT slechter:Rookvergiftiging, buiten bewustzijn
* Rook ingeademd/INTOX/IC/1/40-42
1 Hij kwam er zelf uit gekropen, zwart als een schoorsteenveger.
2 Hij ligt een week in het ziekenhuis.
3 Hij is gestikt.

# kmkampvuur kmdefensie 3 v36 kalm wind maand=5-9 terrein=defensie
@ aan de bosrand
> Er kamperen mensen op het schietterrein. Ze hebben een picknicktafel neergezet.
? Kampeerders op militair schietterrein
gebeurd!: Ze vonden het zo lekker rustig. Over een uur is er een oefening.
aantal!: Een gezin met drie kinderen en een konijn.
dader: Ze bieden ons pasta aan.
wapens: Een kurkentrekker.
hoelaat!: Om vier uur gaan ze schieten.
waarmee: Bij het bord met VERBODEN TOEGANG. Daar hangt nu hun was aan.
= KM
- Wij helpen met inpakken.
^ Eén kind is het schietterrein op gelopen, achter het konijn aan. => PO3 HG AMB prio1
1 Ze staan nu op een echte camping. Ze vinden het er lawaaiig.
2 De oefening ging niet door. Tweehonderd soldaten gingen naar huis.
3 Het kind stapte op oude munitie.

# kmverkenner kmdefensie 2 m28 kalm wind terrein=defensie
@ bij de radartoren
> Er is iemand in onze radartoren geklommen. Hij zit bovenin met een laptop.
? Persoon in radartoren van defensie
gebeurd!: Het beeld viel weg. Toen keken we omhoog.
dader!: Hij zit op veertig meter hoogte.
aantal: Eén.
wapens!: Een laptop en een nijptang.
signalement: Een geel regenpak.
waarmee: Onderaan de toren.
= KM
- Wij roepen omhoog. Hij roept iets terug over vogels.
^ Hij hangt aan één hand en de toren trilt. => TS HW AMB PO3 prio1
v 1 Man van 31, klom in een radartoren slecht=0
1 Hij telde ooievaars. Het waren er vier.
2 De radar was een dag uit.
3 Hij is gevallen en overleden.

# kmpaleisraam kmbewaking 1 v45 gehaast straat uur=20-7 terrein=bewaking
@ bij de achterdeur
> Er staat een raam open op de eerste verdieping en er hangt een touw uit!
? Inbraak in bewaakt gebouw
gebeurd!: Er ligt een bloempot kapot op de stoep.
aantal!: Dat weten wij niet. Het alarm is uitgezet.
dader!: Ik zie een lampje bewegen.
wapens!: Geen idee.
signalement: Alleen een schaduw.
waarmee: Bij de achterdeur.
= KM
- Wij gaan naar binnen, stap voor stap.
^ Ze hebben een schoonmaker gegijzeld. => PO3 AT HG AMB
v 2 Man van 29, inbraak in een bewaakt gebouw matig=1 slecht=0
1 Ze zaten in een kast met kroonluchters. Die rinkelden.
2 Eén is ontkomen met een zilveren suikerpot. De ander is aangehouden.
3 Ze zijn ontkomen en de schoonmaker ligt in het ziekenhuis.

# kmverfbom kmbewaking 2 m37 boos straat uur=7-22 terrein=bewaking
@ bij de voordeur
> Er gooien mensen verf tegen de gevel! Oranje!
? Actievoerders gooien verf tegen gebouw
gebeurd!: Ze kwamen met emmers, verstopt in een kinderwagen.
aantal!: Zes.
dader!: Twee hebben zich vastgelijmd aan de trap.
signalement: Witte pakken. Nu met stippen.
wapens!: Emmers.
waarmee: Op de trap. Ik ben zelf ook oranje.
= KM
- Wij halen de lijm los met warm water.
^ Voorbijgangers beginnen de actievoerders te schoppen. => PO3 AMB prio1
v 2 Vrouw van 24, vernieling van een gevel matig=1
1 De gevel is schoon. Het beeld ernaast mocht oranje blijven.
2 De verf bleek niet afwasbaar.
3 Eén van hen ligt met zwaar letsel in het ziekenhuis.

# kmambassade kmbewaking 1 v39 bang straat terrein=bewaking
@ bij de ingang
> Er staat een man met een jerrycan voor het gebouw. Hij giet hem leeg over zichzelf!
? Man met jerrycan voor bewaakt gebouw
gebeurd!: Hij heeft een bord om zijn nek. Ik kan het niet lezen.
aantal!: Alleen hij. Er staan mensen te filmen.
aanspreekbaar!: Hij roept iets over zijn broer.
wapens!: Hij heeft een aansteker!
gas!: Het ruikt naar benzine.
+afstand: Ik houd iedereen tegen.
waarmee: Achter het glas van de receptie.
= KM
- Een van ons praat, de ander heeft een blusdeken.
~ Graag de brandweer en een ambulance. => TS AMB
^ Er staat nu ook een tweede man, met zijn kind. => PO3 AMB2 MMT TS2
1 Hij gaf zijn aansteker. Zijn broer blijkt gewoon in Assen te wonen.
2 Hij heeft brandwonden aan zijn handen.
3 Hij overleefde het niet.

# kmpakketje kmbewaking 1 m41 bang stil uur=7-19 terrein=bewaking
@ in de postkamer
> Er is een pakje bezorgd voor de minister en het zoemt!
? Zoemend pakket in bewaakt gebouw
gebeurd!: Er staat geen afzender op. Alleen een hartje.
aantal!: Er werken hier tweehonderd mensen.
binnen!: Iedereen zit nog op zijn plek.
signalement!: Een fietskoerier met een groene helm bracht het.
+buiten: Ik stuur iedereen naar buiten.
waarmee: Bij de deur van de postkamer.
= KM
- Wij ontruimen de vleugel.
^ Er komt damp uit de doos. => TS2 PO3 AMB2
1 Een elektrische tandenborstel. De minister had er zelf een besteld.
2 De vergadering ging niet door. De wereld draaide door.
3 Vier medewerkers liggen in het ziekenhuis.

# kmvolger kmbewaking 2 v34 kalm verkeer uur=7-22 terrein=bewaking
@ op het parkeerterrein
> Er staat al de hele week dezelfde auto tegenover ons, en vandaag zit er iemand met een verrekijker in.
? Auto houdt bewaakt gebouw in de gaten
gebeurd!: Hij schrijft op wie er in en uit gaat.
dader!: Eén man achter het stuur.
voertuig!: Een donkere auto met modder op het kenteken.
wapens!: Er ligt een lange koffer op de achterbank.
signalement: Een zonnebril. Het regent.
waarmee: Achter de luxaflex.
= KM
- Wij lopen er als wandelaars langs.
^ De koffer is open en hij stapt uit. => PO3 AT AMB OVDP prio1
v 1 Man van 47, bereidde een aanslag voor slecht=0
1 Hij had een lijst met drie namen. Alle drie zijn veilig.
2 De auto stond op naam van iemand anders. Die zoeken we nog.
3 Hij is ontkomen en een beveiliger is geraakt.

# kmtoerist kmbewaking 3 v23 kalm straat uur=9-19 terrein=bewaking
@ op het plein
> Een toerist is over de ketting gestapt en zit nu op de troon.
? Toerist in afgesloten zaal
gebeurd!: Hij wilde één foto. Nu wil hij er nog een met de kroon.
dader!: Hij zwaait naar iedereen.
aantal!: Zijn hele reisgroep staat te klappen.
signalement!: Een korte broek en sandalen met sokken.
wapens: Een selfiestick.
waarmee: Achter de ketting.
= KM
- Wij vragen de koning van vandaag om op te staan.
^ De kroon is weg en de reisgroep ook. => PO3 HG prio1
v 1 Man van 44, stal een kroon slecht=0
1 De kroon was van plastic. De echte ligt ergens anders.
2 De troon heeft een kras.
3 Hij is ontkomen. In de bus zit iemand met een kroon.

# kmdakloper kmbewaking 1 m30 gehaast wind terrein=bewaking
@ aan de voorkant
> Er loopt iemand op het dak van het gebouw! Hij heeft een grote tas bij zich!
? Persoon met tas op dak van bewaakt gebouw
gebeurd!: Hij kwam uit het dakraam van het gebouw ernaast.
dader!: Hij zit nu achter de schoorsteen.
aantal: Eén man.
wapens!: Er steekt iets uit die tas.
signalement!: Een zwarte muts.
+afstand: Ik houd het plein leeg.
waarmee: Op het plein.
= KM
- Wij gaan van binnen naar het dak.
^ Hij staat op de rand boven een vol plein. => PO3 HW AT AMB
v 1 Man van 26, op het dak van een bewaakt gebouw slecht=0
1 In de tas zat een spandoek met een huwelijksaanzoek. Ze zei ja.
2 Het plein was de hele middag dicht.
3 Hij is ontkomen. Er zit een gat in het dak.

# kmdemo kmbewaking 2 v51 bang feest uur=10-22 terrein=bewaking
@ op het plein
> De demonstratie loopt uit de hand. Ze klimmen over de hekken!
? Demonstranten klimmen over hekken bij bewaakt gebouw
gebeurd!: Het begon heel rustig, met pannenkoeken.
aantal!: Duizend mensen. Er zijn er twintig over het hek.
dader: De voorste groep heeft gezichten bedekt.
wapens!: Stokken van de borden.
letsel: Nog niet.
+afstand: Ik ga achter de fontein staan.
waarmee: Achter de fontein.
= KM
- Wij vormen een lijn voor de deur.
^ Ze gooien de ruiten in en gaan naar binnen. => PO3 ME OVDP AMB2 prio1
1 De organisator haalde iedereen terug. Er waren nog pannenkoeken.
2 Dertig mensen zijn aangehouden.
3 Er zijn vijftien gewonden en het gebouw brandde.

# kmgeldtransport kmbewaking 1 m46 paniek verkeer uur=7-20 terrein=bewaking
@ bij de zijingang
> Er staat een graafmachine voor onze geldwagen! We kunnen niet weg!
? Geldtransport klemgezet met graafmachine
gebeurd!: Hij kwam zo uit de zijstraat en duwt ons tegen de muur!
aantal!: Vier man. Wij zijn met zijn drieën.
wapens!: Automatische wapens!
signalement!: Overalls van de gemeente.
voertuig: Er staan twee snelle auto's klaar.
veilig!: We zitten in de cabine op slot.
waarmee: In de cabine.
= KM
- Wij zien ze. Wij wachten op meer mensen.
^ Ze trekken het dak van de geldwagen open. => PO3 AT HEP AMB2
v 4 Man van 39, overval op een geldtransport matig=2 slecht=0
1 De graafmachine zat zelf ook klem.
2 Twee overvallers zijn ontkomen met een zak munten. De andere twee zijn aangehouden.
3 Ze zijn ontkomen en een bewaker is neergeschoten.

# kmvalsalarm kmbewaking 3 v29 kalm stil uur=22-6 terrein=bewaking
@ in de meldkamer van het gebouw
> Ik zie op de camera iemand door de gang lopen. Hij stofzuigt. We hebben geen nachtschoonmaker.
? Onbekende stofzuigt 's nachts in bewaakt gebouw
gebeurd!: Hij heeft al drie kamers gedaan. Heel grondig.
dader!: Hij is nu bij het kantoor van de directeur.
aantal: Eén man.
signalement!: Een blauwe schort en een grote stofzuiger.
wapens!: Die stofzuiger is wel erg groot.
waarmee: Achter de schermen.
= KM
- Wij lopen naar het kantoor van de directeur.
^ In de stofzuiger zitten documenten en hij zet het op een lopen. => PO3 HG prio1
v 1 Man van 45, stal documenten met een stofzuiger slecht=0
1 De stofzuigerzak zat vol geheimen. En stof.
2 Hij was er al een week. De gangen waren nog nooit zo schoon.
3 Hij is ontkomen, met stofzuiger.

# kmrechter kmbewaking 1 v55 fluister stil terrein=bewaking
@ bij de zijdeur
> Ik word bewaakt. Er staat iemand bij mijn auto en mijn beveiliger neemt niet op.
? Bedreigde persoon in gevaar bij bewaakt gebouw
gebeurd!: Hij is net naar beneden gegaan. Hij is al tien minuten weg.
dader!: Eén man. Hij kijkt onder mijn auto.
aantal!: Ik ben alleen boven.
wapens!: Dat kan ik niet zien.
signalement!: Een lange grijze jas.
+blijf: Ik zit onder mijn bureau.
waarmee: Op de derde verdieping.
= KM
- Eén gaat naar boven, de ander naar de auto.
^ De beveiliger ligt gewond in de garage. => PO3 AT AMB2 HG
v 1 Man van 37, bereidde een aanslag voor slecht=0
1 Mevrouw is veilig. Haar beveiliger zat vast in de lift.
2 De beveiliger heeft een hoofdwond. Zij is verhuisd naar een geheim adres.
3 Hij is ontkomen en de beveiliger overleefde het niet.

# kmkoets kmbewaking 1 m33 paniek feest uur=9-18 terrein=bewaking
@ op het plein
> De paarden van de koets zijn op hol geslagen! Ze gaan het publiek in!
? Paarden met koets op hol bij evenement
gebeurd!: Iemand liet een confettikanon afgaan.
aantal!: Er staan wel duizend mensen!
letsel!: Er liggen er zeker drie.
aanspreekbaar!: Eén roept. De anderen weet ik niet.
ademt: Ik kan er niet bij!
+afstand: Iedereen achter de bomen!
waarmee: Bij de hekken.
x dier
= KM
- Wij maken ruimte en houden mensen achter de hekken.
~ Graag ambulances. => AMB2
^ De koets is gekanteld en er zitten mensen onder. => TS2 HV AMB3 PO3
1 De paarden aten gewoon gras achter het paleis.
2 Zeven mensen zijn gewond.
3 Een man kwam onder de wielen en overleefde het niet.

# kmzaaldreig kmbewaking 1 v42 gehaast straat uur=8-22 terrein=bewaking
@ bij de receptie
> Er belt net iemand dat er over een half uur een bom afgaat in ons gebouw!
? Bommelding in bewaakt gebouw
gebeurd!: Een zware stem. Hij zei: tik tak.
aantal!: Driehonderd mensen en een schoolklas.
binnen!: Iedereen is nog binnen.
dader: Op de achtergrond hoorde ik een tram.
hoelaat!: Om drie uur precies.
+buiten: Ik zet het alarm aan.
waarmee: Achter de balie.
= KM
- Wij brengen iedereen naar het plein.
^ Er is een koffer gevonden onder de trap. => PO3 TS2 AMB OVDP
1 Om drie uur gebeurde er niets. De beller zat in de tram, in lijn vijf.
2 Het gebouw was een dag dicht.
3 Op de trap ontstond paniek. Er zijn elf gewonden.

# kmzwaan kmbewaking 3 m60 boos water uur=8-20 terrein=bewaking
@ bij de vijver
> Er zit een man in de vijver van het paleis en hij is aan het vissen.
? Man vist in vijver van bewaakt gebouw
gebeurd!: Hij heeft een vergunning, zegt hij. Voor een andere vijver.
dader!: Hij heeft een stoeltje, een parasol en al drie karpers.
aantal: Alleen hij.
wapens: Een hengel.
signalement: Lieslaarzen.
waarmee: Op het grindpad.
= KM
- Wij gaan aan de kant staan en zeggen iets over de karpers.
^ Hij is uitgegleden en komt niet meer boven. => WO TS AMB prio1
1 De karpers zijn terug. Eentje heet Willem.
2 Hij was onderkoeld en boos.
3 Zijn laarzen liepen vol. Hij is verdronken.

# kmlift kmbewaking 2 v48 gehaast stil uur=7-21 terrein=bewaking
@ in de hal
> Een hoge gast zit vast in de lift en zijn beveiligers willen de deur openschieten!
? Hoge gast vast in lift, beveiligers dreigend
gebeurd!: Tussen de tweede en de derde.
aantal!: Vier mensen in de lift. Zes beveiligers ervoor.
wapens!: Allemaal. Ze hebben ze al in hun hand.
aanspreekbaar: Hij klopt op de deur.
klachten!: Hij heeft het benauwd.
+rustig: Ik bied ze koffie aan.
waarmee: Voor de liftdeur.
= KM
- Wij praten met de beveiligers. De wapens gaan weg.
~ Graag de brandweer. => TS
^ Er is een schot gevallen in de hal. => PO3 AT AMB2 TS2 prio1
1 De gast vond het heerlijk, eindelijk een kwartier niemand.
2 De gast is flauwgevallen.
3 Twee mensen zijn geraakt door kogels.

# kmmuseumroof kmbewaking 1 m64 gehaast stil uur=19-8 terrein=bewaking
@ bij de zijdeur
> Er is een schilderij van de muur en de haken zwaaien nog!
? Kunstdiefstal op heterdaad
gebeurd!: Ik was naar het toilet. Twee minuten!
dader!: Ze zijn nog in het gebouw, de deuren zijn op slot.
aantal!: Ik hoorde twee stemmen.
signalement!: Een lichte jas.
wapens!: Ik hoop alleen een schroevendraaier.
waarmee: Op de trap.
= KM
- Wij gaan zaal voor zaal.
^ Ze hebben een ruit ingeslagen en springen naar buiten. => PO3 HG HEP AMB
v 2 Man van 41, diefstal van een schilderij matig=1 slecht=0
1 Ze hadden de kopie. Het echte hangt al jaren in de kelder.
2 Eén is ontkomen, het schilderij is terug met een scheur. De ander is aangehouden.
3 Ze zijn ontkomen. De lijst lag nog in de struiken.

# kmtaart kmbewaking 2 v32 gehaast straat uur=9-20 terrein=bewaking
@ bij de ingang
> Iemand gooide een taart in het gezicht van de burgemeester en nu ligt er iemand op de grond!
? Taart gegooid naar burgemeester, beveiliger gevallen
gebeurd!: De beveiliger sprong ervoor en gleed uit over de slagroom.
aantal!: Eén man op de grond. En een taart.
aanspreekbaar!: Ja. Hij is boos.
ademt: Ja.
letsel!: Hij houdt zijn schouder vast.
leeftijd: Een jaar of veertig.
dader!: Een vrouw. Ze staat er nog, met een tweede taart.
waarmee: Naast de burgemeester.
= KM
- De tweede taart is in beslag genomen.
~ Graag een ambulance. => AMB
^ In de tweede taart zit iets hards. => PO3 TS OVDP prio1
* Schouder uit de kom/BOT/SEH/2/39-42
v 1 Vrouw van 56, belediging en vernieling
1 Aardbei. De burgemeester vond hem best lekker.
2 De beveiliger zit zes weken thuis.
3 In de taart zat vuurwerk. Drie mensen zijn gewond.

# kmkelder kmbewaking 1 m51 gehaast stil terrein=bewaking
@ in de kelder
> Er staat rook in de kelder met alle servers en de deuren zijn vanzelf op slot gegaan!
? Rook in beveiligde kelder, monteurs opgesloten
gebeurd!: Het blussysteem ging aan en toen vielen de deuren dicht.
aantal!: Twee monteurs binnen.
aanspreekbaar!: Eén bonkt op de deur.
ademt!: Dat gas haalt de lucht weg!
rook!: Wit.
+rustig: Ik roep dat ze laag moeten blijven.
waarmee: Voor de deur.
= KM
- Wij zoeken de noodsleutel.
~ Graag de brandweer en een ambulance. => TS AMB
^ Het bonken is opgehouden. => TS3 HV AMB2 MMT
1 De noodsleutel hing achter een kalender. Beide mannen kwamen met hoofdpijn naar buiten.
2 Beide mannen liggen in het ziekenhuis.
3 Een van de monteurs kreeg te lang geen lucht.

# kmdronepaleis kmbewaking 2 v27 kalm wind terrein=bewaking
@ in de tuin
> Er hangt een drone voor het raam van de slaapkamer. Hij knippert.
? Drone bij bewaakt gebouw
gebeurd!: Hij gaat van raam naar raam.
dader!: Er staat een man in het park met een kastje.
signalement!: Een lange man met een vissershoed.
aantal: Eén drone, voor zover ik zie.
wapens!: Er hangt iets onder.
waarmee: Achter het gordijn.
= KM
- Wij lopen het park in.
^ Er is iets uit de drone gevallen, op het dak. => PO3 TS HG OVDP prio1
v 1 Man van 50, vloog met een drone bij een bewaakt gebouw slecht=0
1 Er hing een zakje drop onder. Hij is journalist, zegt hij.
2 De foto's staan al op internet.
3 Hij is ontkomen en op het dak is brand geweest.

# kmgijzelbus kmbewaking 1 v37 paniek straat uur=8-20 terrein=bewaking
@ voor het gebouw
> Er is een man een bus met schoolkinderen in gestapt en de deuren zijn dicht!
? Schoolbus gegijzeld voor bewaakt gebouw
gebeurd!: Ze kwamen voor een rondleiding. Hij stapte gewoon mee in!
aantal!: Achttien kinderen en de juf!
dader!: Eén man. Hij staat voorin.
wapens!: Hij houdt iets omhoog, met een knopje!
signalement: Een dikke jas.
+afstand: De andere klas is al binnen.
waarmee: Achter een pilaar.
= KM
- Wij staan uit het zicht en houden de straat leeg.
^ De bus start en rijdt weg. => PO3 AT HEP AMB3
v 1 Man van 43, gijzeling van een schoolklas
1 Het knopje was van een garagedeur. De juf had hem al bijna omgepraat.
2 Alle kinderen zijn vrij, maar ze slapen slecht.
3 Er is geschoten. Drie kinderen zijn gewond.

# kmpoortpas kmbewaking 3 m35 kalm stil uur=7-20 terrein=bewaking
@ bij de draaideur
> Onze draaideur telt dat er 312 mensen in zijn. Er zijn er 311 aangemeld.
? Onbekende persoon in bewaakt gebouw
gebeurd!: We hebben drie keer geteld. Het is er één te veel.
aantal!: Eén.
dader!: Hij kan overal zijn.
signalement!: Op de camera zien we alleen een ficus voorbijlopen.
wapens: Dat weten we niet.
waarmee: Bij de draaideur.
= KM
- Wij zoeken een ficus.
^ De ficus staat in de vergaderzaal van de ministers. => PO3 AT prio1
v 1 Man van 33, drong een bewaakt gebouw binnen slecht=0
1 Een zanger die zijn eigen lied wilde laten horen. Het was vals.
2 Hij had al twee vergaderingen meegemaakt.
3 Hij is ontkomen, met de notulen.

# kmsneeuwbal kmbewaking 3 v26 kalm straat maand=12-2 uur=8-20 terrein=bewaking
@ op het plein
> Er is een sneeuwballengevecht begonnen en ze gooien nu op de wacht.
? Groep bekogelt wachters met sneeuwballen
gebeurd!: De wacht mag niet bewegen. Dat vinden ze grappig.
aantal!: Vijftig studenten.
dader: Allemaal.
wapens!: In sommige ballen zitten stenen.
letsel!: Eén wacht bloedt bij zijn oog. Hij staat nog steeds stil.
waarmee: Naast de wacht.
= KM
- Wij gaan voor de wacht staan.
~ Graag een ambulance. => AMB
^ Ze omsingelen ons. Er wordt met flessen gegooid. => PO3 ME AMB2 prio1
1 De wacht bewoog pas na zijn dienst. Hij gooide raak.
2 De wacht heeft vier hechtingen.
3 De wacht is blind aan één oog.

# kmstroomuit kmbewaking 2 m57 bang stil uur=18-7 terrein=bewaking
@ in het wachthok
> Alle camera's zijn tegelijk uitgevallen en het hek gaat vanzelf open.
? Beveiliging van bewaakt gebouw valt uit
gebeurd!: Eerst het licht, toen de camera's en nu het hek.
aantal!: Er slapen acht mensen in het gebouw.
dader!: Ik hoor voetstappen op het grind.
wapens: Dat weet ik niet.
signalement: Het is hier pikdonker.
+blijf: Ja, laat me niet alleen.
waarmee: In het wachthok, op de grond.
= KM
- Wij komen met de lampen uit.
^ Er lopen twee mannen met geweren door de tuin. => PO3 AT HEP AMB OVDP prio1
v 2 Man van 36, gewapende inbraak matig=1 slecht=0
1 Twee dieven en een egel. De egel is vrijgelaten.
2 Eén man is ontkomen. De ander is aangehouden.
3 Ze zijn ontkomen en een bewoner is gewond.

# kmbloemen kmbewaking 3 v69 kalm straat uur=9-19 terrein=bewaking
@ bij de poort
> Ik breng elke week bloemen voor de koning en vandaag ligt er een brief tussen die niet van mij is.
? Dreigbrief gevonden bij bloemen
gebeurd!: Er staat in dat hij moet uitkijken. Dat is geen aardige brief.
aantal: Alleen ik. En de tulpen.
dader!: Er stond net een jongen bij de poort.
signalement!: Een capuchon en een skateboard.
wapens!: Er zit een kogel in de envelop.
waarmee: Bij de poort.
= KM
- Wij nemen de brief mee. De tulpen mogen blijven.
^ De jongen staat er weer en trekt iets uit zijn jas. => PO3 AT AMB prio1
v 1 Man van 20, bedreiging slecht=0
1 De jongen zit vast. Mevrouw kreeg een kaartje terug van het paleis.
2 De jongen is gevonden via zijn skateboard, drie weken later.
3 Hij is ontkomen en mevrouw is geraakt.

# kmposthelp kmbijstand 2 v44 gehaast straat uur=18-4
> Wij komen hier handen tekort. Er staan driehonderd jongeren voor één kebabzaak.
? Politie vraagt hulp bij grote groep jongeren
gebeurd!: Er was een oproep op internet. Gratis broodjes.
aantal!: Driehonderd, voor veertig broodjes.
dader: De eigenaar heeft het rolluik dicht.
wapens!: Eentje heeft een satéprikker.
letsel: Nog niet.
waarmee: In de zaak, onder het rolluik.
= KM2
- Wij maken een rij. Een heel lange rij.
^ Ze trekken het rolluik eraf. => PO3 ME AMB prio1
1 De eigenaar bakte tot vier uur door.
2 De zaak is geplunderd. Alleen de sla ligt er nog.
3 De eigenaar is onder de voet gelopen.

# kmevacuatie kmbijstand 1 m52 gehaast stil
> Er ligt een bom uit de oorlog in de bouwput en er moeten tweeduizend mensen uit hun huis!
? Ontruiming van een wijk na vondst van een bom
gebeurd!: De kraan stootte ertegenaan. Hij ligt nu scheef.
aantal!: Tweeduizend mensen en een verzorgingshuis.
binnen!: De meesten zitten nog aan tafel.
gas!: Er loopt een gasleiding langs.
+afstand: De bouwvakkers zijn weg.
waarmee: Bij het hek van de bouw.
= KM2
- Wij beginnen aan deze kant en bellen overal aan.
^ De gasleiding is gescheurd. => TS2 PO3 AMB2
1 Iedereen at samen erwtensoep in de sporthal.
2 Acht mensen wilden niet weg en moesten worden gedragen.
3 De bom ging af. Vier huizen zijn weg.

# kmvoetbal kmbijstand 2 v36 boos feest uur=12-23
@ bij het stadion
> Er zijn dubbel zoveel supporters als kaartjes en de agenten hier redden het niet.
? Te veel supporters bij het stadion
gebeurd!: Iemand heeft de kaartjes gekopieerd.
aantal!: Vierduizend te veel.
dader: Ze duwen allemaal naar poort drie.
wapens: Fakkels.
letsel!: Mensen worden tegen het hek gedrukt.
waarmee: Op het dak van de kaartverkoop.
= KM2
- Wij openen poort vier en vijf.
^ Het hek bezwijkt. Er liggen mensen onder. => PO3 AMB3 TS ME prio1
1 Het werd 0-0. Niemand had iets gemist.
2 Twintig mensen zijn licht gewond.
3 Er zijn drie mensen overleden in het gedrang.

# kmspeurbos kmbijstand 1 m39 paniek wind uur=16-7
@ aan de bosrand
> Mijn dochtertje is weg en de agenten kunnen dit bos niet alleen doorzoeken!
? Grote zoekactie naar vermist kind
gebeurd!: We speelden verstoppertje. Ik telde tot vijftig.
leeftijd!: Vijf.
signalement!: Een rood regenjasje.
aantal!: Eén agent en ik. En dit bos is enorm.
klachten!: Ze is bang in het donker.
+rustig: Ik roep haar naam.
waarmee: Bij de boom waar ik telde.
= KM2
- Wij lopen in een rij het bos in.
^ Haar jasje ligt bij de beek. => PO3 HG WO HEP AMB
1 Ze zat in een holle boom. Ze had gewonnen.
2 Ze is onderkoeld gevonden en slaapt in het ziekenhuis.
3 Ze is te laat gevonden.

# kmkrakers kmbijstand 2 v57 boos straat uur=7-20
> Het gebouw moet vandaag leeg, maar de krakers hebben een kanon gebouwd.
? Ontruiming van kraakpand met verzet
gebeurd!: Een kanon van regenpijp. Er komt yoghurt uit.
aantal!: Vijfentwintig mensen binnen.
dader!: Ze zitten achter de ramen op de tweede.
wapens!: Yoghurt. En vuurwerk.
letsel: Een deurwaarder onder de aardbeien.
waarmee: Achter de politiebus.
= KM2
- Wij zetten onze helm op en wachten tot de yoghurt op is.
^ Ze hebben de trap in brand gestoken. => TS3 HW ME AMB2 prio1
v 3 Man van 28, openlijk geweld matig=1
1 Om vijf uur was de yoghurt op.
2 Het pand is leeg en de straat glad.
3 Er zijn twee krakers omgekomen in de brand.

# kmwegblok kmbijstand 1 m43 gehaast verkeer
> Er rijdt een gestolen shovel door de wijk en er is maar één politieauto!
? Gestolen shovel rijdt door woonwijk
gebeurd!: Hij heeft onze geldautomaat in de bak.
dader!: Eén man in de shovel en een auto erachter.
voertuig!: Een gele shovel. Je kunt hem niet missen.
vlucht!: Richting de rotonde.
wapens!: De man in de auto heeft een geweer.
aantal: Er zijn nog geen gewonden.
waarmee: Op mijn balkon.
= KM2
- Wij zetten de rotonde dicht.
^ Hij duwt onze auto opzij en rijdt een plein op. => PO3 AT HEP AMB2
v 2 Man van 37, stal een geldautomaat matig=1 slecht=0
1 De shovel reed tien kilometer per uur. Wij konden ernaast lopen.
2 Eén man is ontkomen. De geldautomaat bleef achter. De ander is aangehouden.
3 Ze zijn ontkomen en op het plein is iemand overreden.

# kmhoogwater kmbijstand 2 v62 bang water
@ op de dijk
> Het water komt over de dijk en de agenten krijgen niet iedereen weg!
? Ontruiming door hoog water
gebeurd!: Het ging ineens heel snel. De straat staat blank.
aantal!: Dertig huizen. Veel oudere mensen.
binnen!: Mijn buurman wil niet weg zonder zijn duiven.
klachten: Hij heeft een zwak hart.
+opvang: Ik zwaai met een zaklamp.
waarmee: Op de dijk, in mijn ochtendjas.
= KM2
- Wij gaan deur voor deur. Wij nemen de duiven mee.
^ De dijk schuift weg bij de laatste huizen. => TS2 RB AMB2 PO3 prio1
1 Dertig huizen leeg, en vierenzestig duiven op het gemeentehuis.
2 Vijf mensen zijn met een boot van hun dak gehaald.
3 De buurman ging terug voor zijn duiven. Hij is verdronken.

# kmfestival kmbijstand 2 m27 gehaast feest maand=4-10 uur=14-4
@ op het festivalterrein
> Er komt onweer aan en ik moet vijftienduizend mensen van dit veld krijgen!
? Ontruiming van festival voor onweer
gebeurd!: Nog een kwartier, zegt de buienradar.
aantal!: Vijftienduizend, en er is één uitgang.
dader: De dj wil niet stoppen.
letsel: Nog niet.
wapens: Nee.
+rustig: Ik adem.
waarmee: Achter het podium.
= KM2
- Wij knippen het hek open voor een tweede uitgang.
^ De bliksem is ingeslagen bij het podium. => AMB3 TS2 PO3 OVDG prio1
1 Het veld was leeg toen de eerste druppel viel. De dj was nat.
2 Dertig mensen raakten gewond in het gedrang.
3 Het podium is ingestort. Twee mensen zijn overleden.

# kmazc kmbijstand 2 v40 gehaast straat
@ bij de opvang
> Er staan mensen met fakkels voor de deur van onze opvang. Binnen zitten gezinnen.
? Dreigende groep bij opvanglocatie
gebeurd!: Eerst stonden ze te roepen. Nu gooien ze met eieren.
aantal!: Zestig buiten. Tachtig binnen, met veel kinderen.
wapens!: Fakkels en eieren.
dader!: Er staat er één op een auto te schreeuwen.
binnen!: We zitten allemaal aan de achterkant.
+rustig: We zingen met de kinderen.
waarmee: Achter in het gebouw.
= KM2
- Wij gaan voor de deur staan.
^ Er vliegt een fakkel door het raam. => TS2 PO3 ME AMB prio1
v 3 Man van 35, openlijk geweld en brandstichting matig=1 slecht=0
1 Uit de buurt kwamen honderd mensen met soep. Toen ging de rest naar huis.
2 De ruiten zijn kapot en de gezinnen zijn verhuisd.
3 De daders zijn ontkomen. Er zijn zes gewonden door de brand.

# kmgevtransport kmbijstand 1 m48 gehaast verkeer uur=7-20
> Er is een gevangenenbusje klemgereden! Ze proberen iemand te bevrijden!
? Bevrijdingspoging bij gevangenentransport
gebeurd!: Twee auto's ervoor en twee erachter.
aantal!: Zes mannen buiten. Drie van ons in het busje.
wapens!: Geweren en een slijptol!
voertuig!: Allemaal zwart, zonder kentekens.
veilig!: Het glas houdt het nog.
+blijf: Ja! Ik blijf!
waarmee: Achter het stuur van het busje.
= KM2
- Wij zien het busje. Er komen vonken af.
^ De achterdeur is open en ze rennen weg. => PO3 AT HEP HG
v 3 Man van 34, poging tot bevrijding van een gevangene matig=1 slecht=0
1 De slijptol had een lege accu.
2 De gevangene zit nog vast. Eén helper is aangehouden, de anderen zijn ontkomen.
3 Ze zijn allemaal ontkomen, ook de gevangene.

# kmstaking kmbijstand 3 v53 boos verkeer uur=6-20
> De vuilnismannen staken en ze hebben alles voor de deur van het stadhuis gelegd. Alles.
? Afvalblokkade bij stadhuis
gebeurd!: Een berg van drie meter. Hij leeft.
aantal: Tachtig stakers.
dader: Ze staan er trots naast.
rijbaan!: Er kan geen auto meer langs.
wapens: Een oude fiets. Een bankstel.
letsel!: Een wethouder is erin gevallen.
waarmee: Aan de andere kant van de berg.
= KM2
- Wij graven de wethouder uit.
~ Graag een ambulance. => AMB
^ De berg staat in brand. => TS3 PO3 AMB2 prio1
1 Ze kregen hun loon. De berg was in een uur weg.
2 De ratten zijn gebleven.
3 De rook trok het stadhuis in. Vier mensen liggen in het ziekenhuis.

# kmwijkstroom kmbijstand 2 m46 bang stil uur=18-7
> De hele wijk zit zonder stroom en nu slaan ze de winkels leeg.
? Plundering tijdens stroomstoring
gebeurd!: Het licht ging uit en vijf minuten later hoorde ik glas.
aantal!: Een groep van twintig, denk ik.
dader!: Ze zijn nu bij de slijter.
signalement!: Lampjes op hun hoofd.
wapens!: Een moker.
veilig!: Ik zit met mijn zoon achter de toonbank.
waarmee: In mijn winkel, twee deuren verder.
= KM2
- Wij gaan aan beide kanten van de straat staan.
^ De slijter vliegt in brand. => TS2 PO3 AMB HG prio1
v 3 Man van 21, plundering matig=1 slecht=0
1 Het licht ging aan en ze stonden allemaal te knipperen.
2 Zes winkels zijn leeg.
3 De daders zijn ontkomen en een winkelier ligt in het ziekenhuis.

# kmrave kmbijstand 2 v35 boos feest uur=22-10
@ in de oude fabriek
> Er is een illegaal feest in de fabriek en de politie staat er met twee man.
? Illegaal feest in vervallen fabriek
gebeurd!: De grond trilt. Mijn servies ook.
aantal!: Zeker zeshonderd auto's.
binnen!: Het dak is al jaren rot.
dader: De organisator zit in een camper.
klachten: Er loopt er één rond die denkt dat hij een lama is.
waarmee: Thuis, aan de overkant.
= KM2
- Wij zoeken de stekker.
^ Een stuk van het dak is naar beneden gekomen. => TS2 HV AMB2 prio1
1 De stekker zat achter een hooibaal.
2 Er zijn dertig mensen onwel geworden.
3 Onder het dak zijn twee mensen overleden.

# kmtweewijken kmbijstand 2 m58 boos straat uur=14-1
> Twee straten vechten om de hoogste kerstboom. Het is nu echt oorlog!
? Ruzie tussen buurten loopt uit de hand
gebeurd!: Ze stelen elkaars bomen. De agenten staan ertussen.
aantal!: Honderd man, en oma's.
wapens!: Zagen.
letsel: Een agent heeft een piek op zijn hoofd.
dader: De overkant is begonnen!
waarmee: Bij onze boom.
= KM2
- Wij gaan tussen de bomen staan.
^ De boom is omgezaagd en valt op een huis. => TS2 HV AMB2 PO3 prio1
1 Er komt één boom, precies in het midden.
2 Vijftien mensen brengen de nacht op het bureau door.
3 Onder de boom lag een jongen van negentien.

# kmcellengang kmbijstand 1 v43 fluister stil
@ in het arrestantencomplex
> De arrestanten zijn uit hun cel! Ik heb me opgesloten in het kantoortje!
? Opstand onder arrestanten
gebeurd!: Iemand had de sleutels. Ze hebben mijn collega.
aantal!: Twaalf man los.
wapens!: Ze hebben een stoelpoot en pepperspray.
dader: Ze staan nu voor mijn raam.
aanspreekbaar: Mijn collega roept nog iets.
+blijf: Alsjeblieft.
waarmee: In het kantoortje, onder het bureau.
= KM2
- Wij sluiten alle uitgangen af.
^ Ze steken matrassen aan. => PO3 ME TS2 AMB2
v 4 Man van 32, opstand en gijzeling slecht=2
1 De sleutels lagen in het keukentje, naast de taart.
2 De collega heeft gebroken ribben.
3 De rook was te dik. Twee mensen zijn overleden.

# kmtopkoks kmbijstand 2 v31 gehaast straat uur=8-22
@ bij het congrescentrum
> De route voor de presidenten is dicht door een omgevallen friteskraam. Ze komen er zo aan!
? Route van hoge gasten geblokkeerd
gebeurd!: Er ligt tweehonderd liter vet op de weg.
aantal!: Zestien auto's met vlaggetjes, over tien minuten.
rijbaan!: Het is een ijsbaan.
letsel: De frietboer heeft een brandblaar.
dader: De meeuwen zijn er ook al.
waarmee: Naast het vet.
= KM2
- Wij leggen de route om door het winkelcentrum.
^ De eerste motoren zijn in het vet gegleden. => PO3 AMB2 TS prio1
1 De presidenten vroegen of ze ook friet mochten.
2 De top begon twee uur te laat.
3 Een motoragent is zwaargewond.

# kmbrugopen kmbijstand 2 m50 boos water uur=6-22
@ bij de brug
> Er zitten honderd klimaatactivisten op de brug en ik moet er met een schip doorheen!
? Actievoerders bezetten beweegbare brug
gebeurd!: De brug kan niet open. Mijn schip kan niet stoppen. Nou ja, wel. Maar niet graag.
aantal!: Honderd, en een muziekgroep.
rijbaan!: Aan twee kanten kilometers file.
wapens: Een trommel.
dader: De brugwachter doet nu ook mee.
waarmee: In de stuurhut.
= KM2
- Wij dragen ze één voor één van de brug.
^ De brug gaat omhoog met mensen erop. => TS2 HW RB AMB3 prio1
1 Het laatste nummer duurde elf minuten. Toen gingen ze.
2 Twintig mensen zijn weggedragen.
3 Er zijn drie mensen in het water gevallen. Eén leeft niet meer.

# kmkermis kmbijstand 2 v48 bang feest maand=4-10 uur=16-1
@ op de kermis
> Een bende jongens bedreigt alle kermisbazen. De agenten zijn omsingeld bij de botsauto's!
? Agenten ingesloten op de kermis
gebeurd!: Ze willen geld zien. Mijn kraam ligt al om.
aantal!: Vijfentwintig jongens. Twee agenten.
wapens!: Boksbeugels. Eén heeft een mes.
dader!: Ze staan om de botsauto's.
signalement: Allemaal hetzelfde trainingspak.
+afstand: Ik zit in het spookhuis.
waarmee: In het spookhuis.
= KM2
- Wij komen van twee kanten het terrein op.
^ Een agent is gestoken. => PO3 AMB2 ME HG prio1
v 3 Man van 19, afpersing en geweld tegen agenten matig=1 slecht=0
1 Eén van hen verstopte zich in het spookhuis. Hij kwam er zelf gillend uit.
2 De halve groep is ontkomen. De rest is aangehouden.
3 De daders zijn ontkomen en de agent ligt op de intensive care.

# kmuitvaart kmbijstand 3 m61 kalm verkeer uur=9-17
> Morgen is de begrafenis van een bendeleider en er rijden nu al tweehonderd motoren door het dorp.
? Groot aantal motorrijders bij uitvaart
gebeurd!: Het is de proefrit, zeggen ze.
aantal!: Tweehonderd motoren en een zijspan met een kist.
dader: Ze zijn beleefd. Dat maakt me zenuwachtig.
wapens!: Dat denk ik wel.
rijbaan!: Alles staat vast.
waarmee: Voor het gemeentehuis. Ik ben de burgemeester.
= KM2
- Wij rijden voorop, dan blijft het rustig.
^ De andere club staat bij de rotonde. => PO3 ME AT AMB2 prio1
1 Iedereen gaf bij de kerk zijn helm af. Dat duurde lang.
2 Er zijn acht wapens gevonden.
3 Op de rotonde is geschoten. Drie mensen zijn overleden.

# kmgrotebrand kmbijstand 1 v49 gehaast vuur
@ op het industrieterrein
> De fabriek brandt en de rook trekt over de camping! De politie krijgt hem niet leeg!
? Ontruiming van camping door rook
gebeurd!: Ze slapen daar allemaal. Ze horen het alarm niet.
aantal!: Driehonderd tenten.
rook!: Geel. En het stinkt naar rotte eieren.
klachten!: Mensen hoesten.
+buiten: Ik ga tent voor tent.
waarmee: Bij het toiletgebouw.
= KM2
- Wij gaan met de megafoon over de paden.
^ De wind draait en de rook wordt dikker. => TS2 AMB3 PO3
1 Driehonderd mensen in pyjama aten ontbijt in de sporthal.
2 Twaalf mensen liggen in het ziekenhuis.
3 In één tent hoorde niemand ons. Dat gezin overleefde het niet.

# kmverhoor kmbijstand 3 v38 kalm stil uur=8-20
@ in het ziekenhuis
> Wij verplegen een zware crimineel en zijn bewaking is naar huis. Er is niemand om over te nemen.
? Bewaking van arrestant in ziekenhuis valt weg
gebeurd!: Hun dienst zat erop. Hij ligt nu alleen met mij en een infuus.
dader!: Hij heeft een gebroken been en heel goede oren.
aantal!: Er staan twee mannen op de gang met een grote bos bloemen.
wapens!: Er zitten geen bloemen in die bos, denk ik.
signalement: Zonnebrillen.
waarmee: Naast zijn bed.
= KM2
- Eén staat bij de deur, de ander ruikt aan de bloemen.
^ De mannen hebben hem in een rolstoel gezet en rennen. => PO3 AT HG prio1
v 2 Man van 36, poging tot bevrijding matig=1 slecht=0
1 De rolstoel stond op de rem.
2 Eén van de mannen is ontkomen. De ander is aangehouden, en de patiënt ligt weer in bed.
3 Ze zijn ontkomen, met rolstoel en infuus.

# kmtunneldicht kmbijstand 1 m34 paniek verkeer
@ in de tunnel
> Er is een gevecht in de tunnel tussen twee groepen auto's en niemand kan weg!
? Massale vechtpartij in verkeerstunnel
gebeurd!: Een bruiloft kwam een andere bruiloft tegen.
aantal!: Vijftig man. Eén bruid slaat het hardst.
wapens!: Krikken en hakken.
letsel!: Er ligt iemand met een gat in zijn hoofd.
rijbaan!: Alles is dicht.
aanspreekbaar: Ja, hij zoekt zijn strikje.
+afstand: Wij zitten in de auto op slot.
waarmee: In de tunnel, in mijn auto.
= KM2
- Wij lopen van twee kanten de tunnel in.
~ Graag een ambulance. => AMB
^ Er staat een auto in brand in de tunnel. => TS3 PO3 AMB3 OVD
1 De bruiden bleken op dezelfde school te hebben gezeten. Het feest is samengevoegd.
2 Elf mensen zijn gewond.
3 De rook vulde de tunnel. Twee mensen zijn overleden.

# kmmarkt kmbijstand 2 v55 boos straat uur=7-17
@ op de markt
> Er lopen vijf man zakkenrollers te pakken, maar de zakkenrollers zijn met zijn twintigen!
? Grote groep dieven op de markt
gebeurd!: Ze doen het onder je neus. Mijn kassa is ook weg.
aantal!: Twintig. Ze werken in ploegen.
dader!: Ze staan bij de viskraam.
signalement!: Allemaal een krant onder hun arm.
wapens!: Eén liet een mesje zien.
waarmee: Achter mijn kaas.
= KM2
- Wij sluiten de vier straten rond de markt af.
^ Ze gooien kramen om en lopen iedereen onder de voet. => PO3 AMB2 HG prio1
v 4 Man van 30, diefstal in een groep matig=2 slecht=0
1 Zevenenveertig portemonnees en één kassa. En heel veel kranten.
2 De helft is ontkomen in de drukte. De rest is aangehouden.
3 Ze zijn ontkomen en een oudere vrouw brak haar heup.

# kmkraanwagen kmdefensie 2 v39 boos wind uur=7-19 terrein=defensie
@ bij de opslag
> Er staat een kraanwagen op ons terrein en hij tilt net een oude tank op. Niemand heeft dat besteld.
? Diefstal van oude tank bij kazerne
gebeurd!: Hij had een bonnetje bij zich. Met viltstift geschreven.
dader!: Drie mannen in werkkleding.
voertuig!: Een blauwe kraan en een dieplader.
wapens: Alleen de tank.
signalement: Hun helmen zijn van een speelgoedwinkel.
waarmee: Bij de opslag.
= KM
- Wij gaan voor de dieplader staan.
^ De tank valt van de kraan, op een auto. => TS HV AMB PO3 prio1
v 3 Man van 41, diefstal van een tank matig=1 slecht=0
1 De tank staat er weer. Hij was toch te breed voor de poort.
2 Twee mannen zijn ontkomen, zonder tank. De ander is aangehouden.
3 Ze zijn ontkomen. In de auto onder de tank zat iemand.

# kmhuldiging kmbewaking 2 m29 gehaast feest uur=10-20 terrein=bewaking
@ onder het balkon
> Het hele elftal staat op het balkon en het balkon kraakt!
? Overvol balkon bij huldiging
gebeurd!: Er vallen stukjes steen naar beneden. En confetti.
aantal!: Dertig man boven en een volle straat eronder.
dader: De keeper springt nog steeds.
gebouw!: Er zit een scheur aan de linkerkant.
letsel: Iemand kreeg een stukje op zijn hoofd.
waarmee: Eronder. Nu niet meer.
= KM
- Wij halen ze één voor één naar binnen, de keeper eerst.
~ Graag de brandweer om te kijken. => TS
^ Het balkon breekt af. => HV TS2 AMB3 PO3 prio1
1 De beker viel wel. Er zit nu een deuk in, die blijft.
2 Zes mensen zijn gewond door vallend steen.
3 Onder het balkon zijn twee mensen overleden.

# kmsneeuwweg kmbijstand 2 v46 gehaast wind maand=12-2
@ op de snelweg
> Wij staan al zes uur vast in de sneeuw en de politie komt er niet doorheen!
? Honderden auto's ingesneeuwd op snelweg
gebeurd!: Er schaarde een vrachtwagen en toen sneeuwde alles dicht.
aantal!: Driehonderd auto's, denk ik.
klachten!: In de auto achter mij zit een man die insuline nodig heeft.
rijbaan!: Er is geen rijbaan meer. Alleen wit.
letsel: Koude voeten.
+rustig: We zitten met z'n vieren in één auto.
waarmee: In een groene auto. Onder de sneeuw.
= KM2
- Wij lopen langs de auto's met dekens en thee.
^ Er lopen mensen weg, het donker in. => PO3 HG AMB2 HEP prio1
1 Om vier uur reed de eerste auto weg. Er zijn drie stellen gevormd.
2 Negen mensen liggen onderkoeld in het ziekenhuis.
3 Een man is pas in de ochtend gevonden, in een weiland.

# kmschoolplein kmbijstand 1 v41 fluister stil uur=8-16
@ in de school
> Er loopt een man met een geweer door de school. Wij zitten met alle klassen op slot.
? Gewapende man in schoolgebouw
gebeurd!: De conciërge zag hem via het raam binnenkomen.
aantal!: Zeshonderd leerlingen. Wij zijn hier met dertig.
dader!: Eén man. Hij is op de eerste verdieping.
wapens!: Een lang geweer.
signalement!: Een zwarte jas en witte schoenen.
letsel: Ik heb geen schot gehoord.
+blijf: Ja. Ik fluister.
waarmee: In lokaal twaalf, onder de tafels.
= KM2
- Wij sluiten de school af en halen het plein leeg.
^ Er valt een schot op de eerste verdieping. => PO3 AT AMB3 OVDP
v 1 Man van 24, dreiging met een wapen op een school
1 Het geweer was nep, de schrik niet. Alle leerlingen zijn veilig thuis.
2 Een docent is gewond aan zijn arm.
3 Twee mensen zijn doodgeschoten.
`);
