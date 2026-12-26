/** Nog meer grote incidenten: hier moet de speler opschalen. */
import { lees } from './lees';

export const GROOTREEKS2 = lees(`
# veenbrand brandnatuur 1 m58 gehaast wind maand=4-9 terrein=natuur groot=2/1/alert
@ bij de slagboom
> Boswachter hier. Het veen brandt, ook onder de grond. De wind staat naar een camping.
? Veenbrand, wind richting camping
gebeurd: Ik zag vanmorgen rook. Nu is het een front van honderd meter.
rook!: Dik en laag. Het kruipt over het pad.
binnen!: Er loopt een schoolklas met een gids. Die heb ik aan de telefoon.
aantal: Er is niemand gewond.
gebouw: Eén houten uitkijktoren en verderop de camping.
veilig!: Ik sta op het zandpad, daar is niets te branden.
+buiten: De gids loopt met de klas naar de parkeerplaats.
waarmee: Bij de slagboom.
= TS2 OVD PO
- Het vuur zit in de grond. Wij hebben veel meer water nodig.
1 De camping hield een nacht de wacht met tuinslangen. Het was niet nodig.
2 Het smeulde nog drie weken door.
3 Twintig caravans zijn verloren gegaan.

# duinbrand brandnatuur 1 v36 bang wind maand=3-9 uur=9-22 terrein=natuur groot=2
@ bij de trap naar het strand
> Er is een duin in brand gevlogen! Iemand had een wegwerpbarbecue laten staan!
? Duinbrand door barbecue
gebeurd: Het helmgras ging als een lont!
rook!: Wit en heel veel. Het waait over het pad.
binnen!: Er zitten nog mensen in het dal erachter!
aantal: Een man heeft zijn wenkbrauwen niet meer.
gebouw!: Er staat een strandhuisje, vlakbij.
veilig!: Wij staan op het harde zand.
+buiten: We roepen dat ze omhoog moeten lopen!
waarmee: Bij de trap.
= TS2 OVD PO
- Het loopt de helling op. Dit houden wij zo niet.
1 De brand stopte bij het schelpenpad. De barbecue werd bewaard als bewijs.
2 Vier hectare duin is zwart.
3 Een wandelaar raakte ingesloten.

# recyclinghal brandgebouw 1 m41 gehaast vuur groot=3/1/alert
@ op het bedrijventerrein
> Onze hal met oud papier brandt! De sprinkler doet het, maar het gaat gewoon door!
? Brand in hal met oud papier
gebeurd: De shredder sloeg vonken. En papier brandt, dat hoef ik u niet te vertellen.
binnen!: Iedereen is eruit. Ik heb geteld. Twee keer.
gebouw!: Een hal van honderd meter. Ernaast zit een verffabriek.
rook!: Grijs, en er dwarrelen brandende vellen over de weg.
aantal: Niemand.
gas: Er staan vier heftrucks op gas binnen.
veilig!: We staan bij de weegbrug.
+buiten: Ik doe het hek open voor de brandweer.
waarmee: Bij de weegbrug.
= TS2 HW OVD PO AMB
- De voorste helft brandt. Wij houden de verffabriek nat.
1 De verffabriek is gered. Het papier had toch gerecycled moeten worden.
2 Een hele wijk zat onder de snippers.
3 De brand sloeg over naar de verf.

# jachthaven brandgebouw 1 v50 paniek water groot=2
@ in de jachthaven
> Er staat een loods met boten in brand! Er slapen mensen op de boten ernaast!
? Brand in botenloods bij jachthaven
gebeurd!: Iemand was aan het lassen! Polyester brandt als een gek!
binnen!: De lasser is eruit! Maar er liggen boten aan de steiger met mensen erop!
gebouw!: Een grote houten loods, veertig boten!
rook!: Zwart! Het rolt zo over het water!
gas!: Op elke boot staat een gasfles!
aantal: De lasser heeft zijn arm verbrand!
veilig!: Wij staan op de dijk!
+buiten: We bonken op de boten!
waarmee: Op de dijk!
= TS2 HW OVD PO AMB
- De loods is niet te redden. Wij duwen de boten van de steiger.
* Arm verbrand/BRAND/SEH/2/30-60
1 Alle slapers zijn van hun boot. De loods wordt herbouwd, zonder lashoek.
2 Twaalf boten zonken.
3 De gasflessen ontploften bij de steiger.

# theater brandgebouw 1 m34 gehaast stil uur=19-24 groot=1/1
@ bij het theater
> Met de toneelmeester. Het doek heeft vlam gevat en er zitten zeshonderd mensen in de zaal.
? Brand in volle theaterzaal
gebeurd: Een lamp viel. Het publiek klapte eerst, ze dachten dat het erbij hoorde.
binnen!: Zeshonderd in de zaal, dertig op het toneel. Het brandscherm is naar beneden.
gebouw!: Een oude schouwburg met drie balkons.
rook!: Achter het scherm heel veel. In de zaal nog bijna niets.
aantal: Een actrice heeft haar hand verbrand. Een meneer is gevallen op de trap.
gas: Nee.
veilig!: Ik sta bij de artiesteningang.
+buiten: Rij voor rij. De hoofdrolspeler doet het via de microfoon.
waarmee: Bij de artiesteningang.
= TS2 HW OVD PO AMB
- De zaal loopt leeg. Het toneelhuis brandt tot in de nok.
* Hand verbrand/BRAND/SEH/3/25-40
* Heup gebroken/BOT/SEH/2/65-85
1 Zeshonderd mensen stonden buiten. De voorstelling ging op straat verder.
2 Het theater is een jaar dicht.
3 Op het bovenste balkon hoorde niemand het.

# kerkdak brandgebouw 1 v63 bang wind groot=2
@ bij de kerk
> Het dak van onze kerk staat in brand! Er waren dakdekkers bezig!
? Brand in dak van kerk
gebeurd: Ze werkten met een brander. Toen kwam er rook tussen de leien door.
binnen!: De dakdekkers zijn beneden. De koster wil de boeken redden!
gebouw!: Honderden jaren oud. Alles is hout daarboven.
rook!: Geel en bruin, het komt uit de toren!
aantal: Niemand gewond.
gas: Hun gasflessen staan nog boven!
veilig!: We staan op het plein.
+buiten: De koster is eruit. Met het boek.
waarmee: Bij het standbeeld.
= TS2 HW OVD PO AMB
- Het vuur zit diep in het dak. De toren wordt instabiel.
1 Het dak is weg, de muren en het orgel staan er nog.
2 De toren kwam naar beneden op een leeg plein.
3 De koster ging nog één keer terug.

# datacentrum brandgebouw 1 m29 kalm stil groot=1/1
@ bij het datacentrum
> Goedemiddag, onze noodaccu's staan in brand. Er staan er duizend. Het blussysteem is leeg.
? Brand in accuruimte van datacentrum
gebeurd: Eén rek begon te sissen. Het volgende rek doet nu hetzelfde.
binnen!: Zes collega's, die lopen naar buiten. Ik kijk mee op de camera.
gebouw!: Beton, geen ramen. De accu's staan beneden.
rook!: Wit en giftig. Er komt al wat uit het rooster aan de straat.
gas!: Er komt een gas uit die accu's, ja.
aantal: Eén collega hoest.
veilig!: Ik zit in het kantoor aan de overkant.
+buiten: Iedereen is er nu uit.
waarmee: In het kantoor aan de overkant.
= TS2 HW OVD PO AMB
- Naar binnen gaan is te gevaarlijk. Wij koelen van buiten.
* Rook ingeademd/ROOK/SEH/3/25-45
1 De ruimte brandde uit, de rest bleef staan. Drie banken lagen er een dag uit.
2 De brand duurde twee dagen.
3 Een technicus ging kijken en viel flauw in de rook.

# marktbrand brandgebouw 1 v45 paniek vuur uur=8-19 groot=1
@ in de markthal
> De markthal brandt! Er is een frituur ontploft en alle kramen staan dicht op elkaar!
? Brand in overdekte markt
gebeurd!: Een steekvlam tot aan het dak! De slingers vlogen meteen in brand!
binnen!: Het was heel druk! Ze rennen allemaal naar dezelfde deur!
gebouw!: Een hal met vier deuren, maar twee zitten op slot!
rook!: Zwart, bij het dak!
aantal!: De bakker is verbrand! Er liggen mensen bij de deur, onder de voet gelopen!
gas!: Bij elke kraam staat een fles!
veilig!: Ik sta buiten! Ik houd de deur open!
+buiten: Iemand slaat het slot van de zijdeur kapot!
waarmee: Bij de zijdeur!
= TS2 HW OVD PO AMB
- Er zijn meer gewonden bij de uitgang.
* Gezicht en handen verbrand/BRAND/TRAUMA/1/40-55
* Ribben gekneusd/WOND/SEH/3/20-70/blijft
1 De zijdeur redde de dag. De markt staat nu tijdelijk buiten.
2 Negen gewonden, vooral bij de deur.
3 Er zat nog iemand op het toilet.

# parkeerdek beklemd 1 m39 paniek verkeer groot=0/1
@ bij de parkeergarage
> Het bovenste dek van de parkeergarage is ingestort! Er zijn auto's naar beneden gekomen!
? Parkeerdek ingestort
gebeurd!: Een knal en toen een wolk stof! Je kijkt zo naar buiten!
bekneld!: Er zit een man in zijn auto, onder het beton! Ik zie zijn hand!
aantal!: Die ene man. En een vrouw met een bloedend hoofd.
aanspreekbaar!: Hij klopt op het raam!
letsel!: Zijn benen zitten vast, roept hij!
ademt: Ja!
gas!: Ik ruik benzine!
veilig!: Ik ben buiten! Het kraakt nog!
+afstand: Iedereen moet van de helling af!
waarmee: Bij de slagboom!
= HV TS AMB PO
- Het dek ernaast hangt los. Wij moeten eerst stutten.
* Benen bekneld/TRAUMA/TRAUMA/1/35-60
* Hoofdwond/WOND/SEH/3/30-50
1 Hij kwam er na twee uur uit. Zijn boodschappen waren nog heel.
2 Hij mist een been.
3 Het tweede dek kwam naar beneden.

# gasontploffing beklemd,gas 1 v31 paniek straat groot=1/1
@ in de straat
> Er is een huis ontploft! Er staat niks meer! De halve straat heeft geen ramen!
? Huis ingestort na gasontploffing
gebeurd!: Ik zat te eten en toen lag ik op de grond! Alles is weg op nummer negen!
bekneld!: Er wonen daar twee mensen! Ik hoor iemand onder het puin!
aantal!: Twee binnen, en buiten een fietser die niet opstaat!
aanspreekbaar!: Die fietser wel! Onder het puin klopt iemand!
letsel!: De fietser heeft overal glas!
ademt: Ja!
gas!: Ja! Het stinkt en er brandt een vlammetje!
veilig!: Wij staan aan het eind van de straat!
+afstand: Ik stuur de buren weg!
waarmee: Op de hoek!
= HV TS AMB PO
x net gemeente
- Wij horen kloppen onder het puin. Alles moet stil zijn.
* Bedolven onder puin/TRAUMA/TRAUMA/1/60-75
* Glasscherven/WOND/SEH/2/25-45
1 Allebei gevonden. Zij hield zich aan de badkuip vast.
2 De vrouw leeft, haar man niet.
3 Het duurde te lang voordat het gas dicht was.

# bouwkraan beklemd 1 m27 paniek wind groot=0/1
@ op de bouwplaats
> Er is een bouwkraan omgevallen! Dwars over drie huizen heen!
? Bouwkraan op huizen gevallen
gebeurd!: Hij tilde een brugdeel en toen ging hij gewoon! Heel langzaam!
bekneld!: De kraanmachinist zit in zijn hokje! En het dak van nummer vier is weg!
aantal!: De machinist, en in nummer vier woont een oude mevrouw!
aanspreekbaar!: Hij zwaait! Van haar horen we niets!
letsel!: Hij houdt zijn arm vast!
ademt: Ja!
gas!: Er lekt olie, en ik ruik ook gas!
veilig!: We staan achter de keet!
+afstand: Iedereen is van de bouw af!
waarmee: Bij de keet!
= HV TS AMB PO
- De kraan ligt niet stabiel. Wij zoeken in nummer vier.
* Arm verbrijzeld/TRAUMA/TRAUMA/2/30-50
* Onder dakpannen bedolven/TRAUMA/TRAUMA/1/78-88
1 Mevrouw zat op de wc, de enige plek die nog heel was.
2 De machinist revalideert. Drie huizen zijn weg.
3 Mevrouw werd te laat gevonden.

# treinbotsing meer 1 v26 paniek verkeer groot=0/1
@ bij het station
> Onze trein is op een andere trein gebotst! Er liggen mensen over elkaar heen!
? Treinbotsing bij station
gebeurd!: We kwamen net het station binnen! Een klap en alles vloog naar voren!
aantal!: Tientallen! De trein was vol!
letsel!: Hoofdwonden, gebroken armen! Een meneer kan zijn benen niet voelen!
bekneld!: De voorste wagen is in elkaar gedrukt! Daar zit iemand vast!
aanspreekbaar!: De meeste wel!
ademt: Ja, ik geloof van iedereen!
gas: Nee, wel de geur van iets verbrands!
+afstand: De conducteur zegt dat we binnen moeten blijven tot de stroom eraf is!
+rustig: We helpen elkaar!
waarmee: In de derde wagen!
= AMB2 OVDG TS PO
x rws
- Wij tellen dertig gewonden. Dit is te groot voor ons.
* Rugletsel/TRAUMA/TRAUMA/1/40-60
* Hoofdwond/NEURO/SEH/2/20-60
* Pols gebroken/BOT/SEH/3/20-50
* Bekneld in voorste wagen/TRAUMA/TRAUMA/1/30-55
1 Dertig gewonden, geen doden. Het station maakte duizend broodjes.
2 Twee reizigers liggen nog op de intensive care.
3 In de voorste wagen kwam hulp te laat.

# veerpont meer 1 m47 gehaast water uur=6-24 groot=0/1
@ bij de aanlegsteiger
> De pont is vol op de kade gevaren! De mensen zijn over de auto's heen gevlogen!
? Veerpont op kade gevaren, veel gewonden
gebeurd!: Hij remde niet! De schipper zei dat de motor niet meer luisterde!
aantal!: Ik tel er al twaalf! Iedereen bloedt een beetje!
letsel!: Een vrouw heeft haar been tussen twee auto's! Een man zegt niets meer!
bekneld!: Ja, die vrouw!
aanspreekbaar!: Die man niet! De rest wel!
ademt!: Ja, hij ademt!
gas!: Het ruikt naar benzine!
+afstand: We houden iedereen van de rand weg!
+rustig: Ik heb hesjes uit de auto gehaald!
waarmee: Bij de klep van de pont!
= AMB2 OVDG TS PO
- Twee zwaargewonden, tien lopen er rond. Er liggen er misschien nog in het water.
* Been verbrijzeld/TRAUMA/TRAUMA/1/40-55
* Hoofdletsel/NEURO/TRAUMA/1/50-70
* Schaafwonden/WOND/SEH/3/12-70/blijft
1 Iedereen is geteld en gevonden. De pont ligt aan de ketting.
2 De vrouw moet nog drie keer geopereerd worden.
3 Er lag toch iemand in het water.

# podium meer 1 v28 paniek feest uur=15-24 maand=4-9 groot=0/1
@ op het festivalterrein
> Het dak van het podium is ingestort! Op de band en op het publiek vooraan!
? Podiumdak ingestort bij concert
gebeurd!: Er kwam een windvlaag en toen ging het hele ding naar voren!
aantal!: Zeker twintig! De drummer zit eronder!
letsel!: Een jongen heeft een buis op zijn borst gehad!
bekneld!: De drummer en twee meisjes!
aanspreekbaar!: De drummer tikt op zijn trommel!
ademt: Die jongen ademt heel hoog en snel!
gas: Er vonken kabels!
+afstand: De beveiliging maakt een kring!
+rustig: De zanger zingt door zonder microfoon!
waarmee: Links van het podium, bij de hekken!
= AMB2 OVDG TS PO
- Wij kunnen het dak zo niet tillen. Er liggen er drie onder.
* Klaplong door buis/LONG/TRAUMA/1/19-25
* Been bekneld/TRAUMA/TRAUMA/2/18-30
* Rug gekneusd/BOT/SEH/3/18-40
1 De drummer speelt weer. Met één extra been, zegt hij zelf.
2 De jongen ligt nog in het ziekenhuis.
3 Er vielen doden onder het podium.

# strandnoodweer meer 1 m22 paniek wind maand=5-9 uur=11-21 groot=0/1
@ op het strand
> De bliksem is ingeslagen op het strand! Er liggen acht mensen op de grond!
? Blikseminslag op druk strand
gebeurd!: Iedereen rende voor de regen en toen was er een witte knal!
aantal!: Acht! Ze lagen onder een grote parasol!
letsel!: Eén heeft strepen op zijn huid, als een boom! Eén doet niets meer!
aanspreekbaar!: Vijf wel! Drie niet!
ademt!: Eén niet! We zijn aan het drukken!
bekneld: Nee!
gas: Nee!
+afstand: Iedereen gaat de strandtent in!
+rustig: De strandwacht heeft een AED!
waarmee: Bij de strandtent!
= AMB2 OVDG TS PO
- Eén reanimatie, zeven gewonden. Het onweert nog.
* Hartstilstand na bliksem/REA/HART/1/20-30
* Brandwonden/BRAND/SEH/2/18-45
* Doof en verward/NEURO/SEH/2/18-50
1 Zijn hart begon weer op het strand. Acht mensen vieren nu elk jaar dezelfde dag.
2 Twee mensen zijn hun gehoor kwijt.
3 Hij haalde het niet.

# rellen groep 1 m40 gehaast straat uur=17-2 groot=0/1
@ op het plein
> Er staan driehonderd mensen op het plein en ze breken de stoep open!
? Rellen op plein, stenen gegooid
gebeurd: Het begon met een demonstratie. Die mensen zijn naar huis. Dit is iets anders.
aantal!: Driehonderd. De meesten hebben een sjaal voor.
wapens!: Stenen, vuurwerk en ik zag een hamer.
letsel!: Een fotograaf bloedt aan zijn hoofd.
dader: Een paar jongens geven steeds het teken.
signalement!: Zwart. Allemaal zwart.
vlucht: Ze staan er nog. Ze steken nu een container aan.
veilig!: Ik zit binnen, het rolluik is dicht.
+blijf: Ik kijk door de camera mee.
waarmee: In mijn winkel.
= PO3
- Wij worden bekogeld. Dit lukt niet met drie auto's.
v 3 Man van 24, gooit met stenen matig=1 slecht=0
1 Rond middernacht was het leeg. De buurt veegde samen de stoep.
2 Negentien ruiten en één winkel zijn kapot.
3 De winkel met de mensen erin werd in brand gestoken.

# gijzeling bedreiging 1 v39 fluister stil groot=0/1
@ bij het bankkantoor
> Er staat een man in ons kantoor met een geweer. Hij laat niemand weg.
? Man met geweer houdt mensen vast in kantoor
gebeurd!: Hij wil de directeur spreken. Hij is zijn huis kwijt, zegt hij.
wapens!: Een lang geweer. En een tas, daar kijkt hij steeds naar.
aantal!: Zeven collega's en twee klanten.
dader!: Een klant van ons. Ik ken zijn gezicht.
letsel: Nog niemand.
signalement!: Rond de zestig, een net pak, geen schoenen.
binnen!: Hij staat bij de balie. Ik zit onder mijn bureau.
veilig!: Hij weet niet dat ik er ben.
+blijf: Ik leg de telefoon neer. Luister maar mee.
waarmee: Onder mijn bureau, achterin.
= PO2
- Wij zetten alles af en zoeken contact met hem.
v 1 Man van 61, gijzelde negen mensen slecht=0
1 Na drie uur praten legde hij het geweer neer. Het was niet geladen.
2 Eén klant raakte gewond in de paniek.
3 Er werd geschoten voordat er iemand met hem kon praten.
`);
