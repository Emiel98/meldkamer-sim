/** Mobiele Eenheid, arrestatieteam, politiehelikopter, watertankwagen en reddingsboot. */
import { lees } from './lees';

export const SPECIAALREEKS = lees(`
# strandrel rellen 1 m27 gehaast feest uur=16-3 maand=5-9 binnen=1200
@ bij het water
> Hier gaat het helemaal mis! Er zijn wel honderd jongeren en ze gooien met flessen!
? Honderd jongeren gooien met flessen bij het water
gebeurd: Er was een oproep op internet voor een feest. Nu slopen ze de strandtent!
aantal!: Zeker honderd, en er komen er steeds meer bij!
wapens!: Flessen en stoelen. Eentje heeft een ploertendoder!
dader: Je kunt niemand aanwijzen, het is één grote groep.
letsel: Een meisje heeft een snee in haar arm.
vlucht: Nee, ze blijven juist komen.
+rustig: Ik zit met het personeel achter de bar. De deur is op slot.
waarmee: In de strandtent.
= NH3 ME
- De groep keert zich tegen ons. Wij wachten op de Mobiele Eenheid.
^ Ze steken de parasols in brand. => TS ME prio1 na80
v 3 Drie mannen van rond de 20, gooiden met flessen matig=2 slecht=0
1 Het plein bij het water is leeg en de strandtent staat nog.
2 De tent is kapot, maar het is weer rustig.
3 Er vielen meerdere gewonden en de tent is uitgebrand.

# supporters rellen 1 v38 bang straat uur=12-23 binnen=1200
@ bij de ingang
> Er lopen twee groepen voetbalfans op elkaar af! Dit gaat fout!
? Twee groepen supporters zoeken elkaar op
gebeurd: Ze stappen uit bussen en trekken capuchons over hun hoofd.
aantal!: Dertig aan de ene kant, veertig aan de andere!
wapens!: Riemen, en ik zie een honkbalknuppel!
signalement: Allemaal in het zwart. Je kunt ze niet uit elkaar houden.
dader: Nee, geen gezichten.
veilig: Ik sta binnen achter het raam.
+afstand: Ik haal de mensen van het terras naar binnen.
waarmee: In het café op de hoek.
= NH3 ME
- Er staan nu zeventig man tegenover elkaar. Wij kunnen dit niet alleen.
~ Een van hen is gevallen en bloedt. Graag een ambulance. => AMB
v 2 Twee supporters, 24 en 31 jaar, vochten matig=1 slecht=0
* Hoofdwond/WOND/SEH/2/22-35
1 De groepen zijn uit elkaar gehouden en terug naar de bus gebracht.
2 Er is gevochten, maar het bleef bij blauwe plekken.
3 De straat ligt vol glas en er zijn zwaargewonden.

# krakers rellen 2 m52 boos straat uur=8-17 binnen=1200
@ bij de achteringang
> Er zitten krakers in mijn pand. Ze gooien verf naar iedereen die erin wil.
? Krakers weigeren pand te verlaten
gebeurd: De rechter zei dat ze eruit moeten. Ze hebben de deuren dichtgespijkerd.
aantal!: Een stuk of vijftien, en buiten staan er nog twintig te joelen.
wapens!: Verfbommen en dakpannen.
binnen: Ik kom er zelf niet meer in.
letsel: Nog niemand.
dader: Eentje met een megafoon op het dak.
+afstand: Goed, ik ga aan de overkant staan.
waarmee: Aan de overkant, bij mijn auto.
= NH2 ME
- Er vliegen dakpannen. Wij zetten de straat af.
~ De deur zit vast met balken. Graag zwaar gereedschap. => HV
v 2 Twee krakers van 25 en 29 jaar matig=1 slecht=0
1 Het pand is leeg. Alleen de straat is nu blauw en geel.
2 Het pand is leeg, maar een agent kreeg een dakpan op zijn schouder.
3 De krakers zitten er nog en de straat is urenlang dicht.

# wijkplein rellen 1 v29 paniek vuurwerk uur=19-4 binnen=1200
> Ze schieten vuurwerk op de huizen! Er staan auto's in de fik!
? Jongeren schieten vuurwerk op huizen
gebeurd: Het begon met een brandende container en nu is het oorlog op het plein!
aantal!: Vijftig, zestig! Allemaal met bivakmutsen!
vuur!: Twee auto's en een container!
wapens!: Zwaar vuurwerk! De ramen trillen ervan!
letsel: Bij mij is alles goed, mijn dochter huilt alleen.
binnen: Wij zijn boven. Beneden is het raam stuk.
+afstand: We gaan naar de achterkamer.
waarmee: Boven, op de slaapkamer.
= NH3 ME
- Ze gooien vuurwerk naar ons. Wij houden afstand.
~ Het plein is bijna leeg. De brandweer kan erbij om te blussen. => TS
^ De brand slaat over naar een schuurtje. => TS2
v 4 Vier jongeren tussen 17 en 22 jaar matig=2 slecht=0
1 Het plein is leeg en de branden zijn uit.
2 Het duurde lang. Vier auto's zijn verloren.
3 Een huis brandde uit en er zijn gewonden.

# schuurschutter gewapend 1 v44 bang stil binnen=1200
> Mijn ex zit in onze schuur met een geweer. Hij zegt dat hij schiet als er iemand komt.
? Man met jachtgeweer zit in schuur
gebeurd: Hij stond ineens in de tuin. Hij wil de kinderen zien.
wapens!: Een jachtgeweer. Hij heeft een doos patronen bij zich.
dader!: Mijn ex-man. Hij heeft gedronken.
signalement!: Een groene jas en een pet.
aantal: Hij is alleen.
letsel: Nee, nog niet.
binnen: De kinderen zijn bij de buren, gelukkig.
+rustig: Ik zit in de badkamer. De deur is op slot.
+blijf: Ja, maar ik praat zo zacht als ik kan.
waarmee: In de badkamer boven.
= NH2 AT
- Wij zien licht in de schuur. Wij houden afstand en zetten de straat af.
~ Graag een ambulance in de buurt, voor de zekerheid. => AMB
v 1 Man van 47 met een jachtgeweer matig=1 slecht=0
1 Het team praatte hem naar buiten. Er is geen schot gelost.
2 Hij schoot in de lucht, maar niemand raakte gewond.
3 Hij schoot zichzelf neer voordat het team er was.

# hotelkamer gewapend 1 m36 kalm stil binnen=1200
@ bij de receptie
> Ik ben de nachtportier. Een gast op kamer twaalf heeft een pistool. Ik zag het toen ik handdoeken bracht.
? Gast met pistool in hotelkamer
gebeurd: Hij deed open en het lag gewoon op bed, naast een tas vol geld.
wapens!: Een zwart pistool. Ik weet niet of het echt is.
dader!: Hij heet volgens zijn paspoort anders dan hij zegt.
signalement!: Een kale man met een baard. Hij draagt een trainingspak.
aantal!: Ze zijn met z'n tweeën.
voertuig: Een grijze huurauto op de parkeerplaats.
letsel: Er is niets gebeurd.
vlucht: Nee, ze zijn nog boven.
+blijf: Ik doe alsof ik een taxi bel.
waarmee: Achter de balie.
= NH2 AT
- De gang is leeg gemaakt. Wij wachten op het arrestatieteam.
v 2 Twee mannen van 33 en 41 jaar, met een vuurwapen matig=1 slecht=0
1 Ze zijn in hun slaap aangehouden. Het geld en het wapen zijn gevonden.
2 Eén man zit vast, de ander klom uit het raam.
3 Ze zijn vertrokken voordat iemand boven was.

# gijzelbank gewapend 1 v31 bang stil uur=9-17 binnen=1200
@ in de winkel
> Er is een man binnen met een wapen. Hij laat niemand naar buiten.
? Man met wapen houdt mensen vast in winkel
gebeurd: Hij kwam de juwelier overvallen en toen ging de deur in het slot.
aantal!: Vier klanten en mijn collega.
wapens!: Een pistool. Hij zwaait ermee.
dader!: Hij is zenuwachtig. Hij loopt steeds heen en weer.
signalement!: Donkere jas, en een sjaal voor zijn gezicht.
letsel: Mijn collega viel. Haar knie bloedt.
binnen: Ik zit in het magazijn. Hij weet niet dat ik hier ben.
+blijf: Ja, maar ik fluister.
+afstand: Ik zit achter de dozen.
waarmee: In het magazijn.
= NH2 AT
- De straat is leeg. Wij zien mensen op de grond zitten.
~ Hier is iemand nodig die de leiding neemt, en een ambulance voor straks. => OVDP AMB
v 1 Man van 28, hield mensen vast matig=1 slecht=0
* Knie geschaafd/WOND/SEH/3/24-40/blijft
1 Alle mensen zijn vrij en de man is aangehouden.
2 Iedereen leeft, maar het duurde uren.
3 Er vielen schoten en een klant raakte zwaargewond.

# heideduo zoekbos 1 v61 bang wind uur=15-23 terrein=natuur
@ bij de parkeerplaats
> Mijn zus en haar man zijn niet terug van de wandeling. Het wordt donker en hij heeft suikerziekte.
? Echtpaar niet terug van wandeling, man heeft suikerziekte
gebeurd: Ze zouden een rondje van een uur doen. Dat is vier uur geleden.
signalement!: Zij heeft een rode jas. Hij een blauwe, en een stok.
aantal!: Twee mensen.
leeftijd!: Allebei rond de zeventig.
klachten!: Hij heeft suikerziekte. Zijn spullen liggen in de auto.
vlucht!: Ze gingen het zandpad op, bij het hek.
+opvang: Ik blijf bij de auto staan met mijn lampen aan.
waarmee: Bij onze auto.
= NH
- Het gebied is groot en het wordt snel donker.
~ Van boven zien we veel meer. Kan de helikopter komen, en een ambulance voor straks? => HEP AMB
^ Wij vonden zijn stok. Hij kan niet ver zijn. => HG NH2 na80
* Onderkoeld en lage bloedsuiker/INTERN/SEH/2/68-74
1 De helikopter zag hun warmte onder een boom. Ze zijn koud, maar veilig.
2 Ze zijn gevonden, maar hij moet een paar dagen blijven.
3 Ze zijn pas de volgende ochtend gevonden.

# dakvlucht inbraak 1 m45 fluistert stil uur=21-5
> Er lopen mannen over het dak van de winkels. Ze komen net uit het gat bij de telefoonwinkel.
? Inbrekers op dak van winkels
gebeurd: Ze hebben een gat in het dak gezaagd. Ik hoorde het zagen.
aantal!: Drie, en ik denk dat er beneden nog een staat.
signalement!: Zwarte kleren. Eentje heeft een sporttas.
vlucht!: Ze kruipen over de daken naar links.
voertuig!: Er staat een busje met de motor aan.
wapens: Een slijptol, meer zie ik niet.
binnen: Volgens mij is iedereen nu op het dak.
+blijf: Ik sta in het donker voor mijn raam.
waarmee: Boven, tegenover de winkels.
= NH2
- Wij staan beneden, maar kunnen het dak niet zien.
~ Een helikopter kan ons zeggen waar ze zitten. => HEP
v 3 Drie mannen tussen 22 en 30 jaar, inbraak matig=1 slecht=0
1 De helikopter hield ze in het licht. Alle drie zijn aangehouden.
2 Eén is gepakt. De tas is terug.
3 Ze zijn weg, met veertig telefoons.

# rietpolder brandnatuur 1 m58 gehaast vuur maand=3-10 terrein=natuur
@ langs het fietspad
> Het riet staat in brand en het gaat hard! Er ligt een boerderij achter!
? Rietbrand, wind naar boerderij
gebeurd: Ik zag rook en ineens liep het vuur over de hele kant.
vuur!: Al honderd meter breed. De wind staat naar de boerderij!
gebouw!: Een boerderij met een rieten dak, driehonderd meter verder.
binnen: Er staan koeien in de stal.
aantal: Ik zie niemand in de buurt.
rijbaan!: Alleen een smal pad. Er is hier geen kraan.
+afstand: Ik fiets de andere kant op.
waarmee: Op het fietspad, bij het bankje.
= TS2
- Het vuur loopt snel. Er is hier nergens een brandkraan.
~ Onze tank is zo leeg. Graag een watertankwagen. => WT
^ Het vuur is bij de stal. => TS3 OVD na80
1 Het riet is zwart, de boerderij staat er nog.
2 De schuur is weg, de koeien zijn gered.
3 De boerderij is afgebrand.

# hooiopslag schuur 1 v50 paniek vuur
> Onze schuur met hooi brandt! Wij wonen helemaal achteraan, er is hier geen water!
? Schuur met hooi in brand, ver van water
gebeurd: Het hooi is gaan broeien. Mijn man zag rook en nu slaan de vlammen eruit!
vuur!: Het hele dak!
gebouw!: Het huis staat tien meter verder!
binnen!: Wij zijn eruit en de paarden ook. De kippen niet!
rijbaan: Een lang grindpad. De kraan is een kilometer terug!
gas: Er staat een tank diesel naast.
+buiten: We staan op het erf.
+afstand: Ja, we gaan achter de sloot staan.
waarmee: Op het erf, bij de brievenbus.
= TS2 NH
- Schuur in volle brand. Wij moeten zuinig zijn met water.
~ Wij komen water tekort. Graag een watertankwagen. => WT
^ De dieseltank wordt heet en het huis begint te roken. => TS3 OVD na80
1 Het huis is gered. Ook de meeste kippen.
2 De schuur en de keuken zijn verloren.
3 Het hele erf is afgebrand.

# zeilomslag boot 1 m49 gehaast water maand=4-10 uur=9-21 terrein=water
@ bij de steiger
> Er is een zeilboot omgeslagen midden op het water! Er zwemmen mensen omheen!
? Zeilboot omgeslagen, mensen in het water
gebeurd: Een windvlaag, en hij lag plat. Ze krijgen hem niet meer overeind.
aantal!: Ik tel er drie. Eentje houdt zich vast aan de mast!
aanspreekbaar!: Twee zwaaien en roepen. De derde gaat steeds kopje-onder!
leeftijd!: Twee grote mensen en een kind, met een oranje vest!
+rustig: Ik roep dat ze de boot vast moeten houden!
+blijf: Ja, en ik verlies ze niet uit het oog!
waarmee: Op het eind van de steiger.
= RB TS AMB
- Wij zien ze vanaf de kant. Zonder boot komen wij er niet bij.
^ Een van hen is onder water verdwenen. => WO AMB na80 slechter:Verdrinking
* Onderkoeld/KOUD/SEH/2/40-52
* Onderkoeld kind/KOUD/KIND/2/8-12
1 De boot haalde ze alle drie uit het water.
2 Ze leven, maar het kind ligt nog in het ziekenhuis.
3 Een van hen is verdronken.

# motorbootvuur boot 1 v35 paniek water uur=8-22 terrein=water
@ bij de aanlegplaats
> Er staat een boot in brand op het water en er zitten mensen op!
? Motorboot in brand, mensen aan boord
gebeurd: Er kwam een knal uit de motor en toen stond de achterkant in brand!
vuur!: Het komt al bij de hut!
aantal!: Vier mensen, ze staan helemaal voorop!
aanspreekbaar!: Ze gillen, maar ze durven niet te springen!
gas!: Er zit vast benzine in!
letsel: Een man houdt zijn arm vast.
+rustig: Ze doen hun vesten aan, ik zie het!
+afstand: Ik ga de steiger af!
waarmee: Op de aanlegplaats, ik zwaai.
= RB TS AMB
- De boot drijft af. Wij hebben de reddingsboot echt nodig.
^ Het vuur slaat over op twee boten aan de steiger. => TS2 na80
* Arm verbrand/BRAND/SEH/2/30-55
1 Alle vier zijn uit het water gehaald. De boot is gezonken.
2 Iedereen leeft, maar twee mensen hebben brandwonden.
3 Een man kwam niet meer boven.

# supduo boot 2 v26 bang wind maand=5-9 uur=10-21 terrein=water
@ bij het strandje
> Mijn vriendinnen zijn met hun plank afgedreven. Ze komen niet meer terug tegen de wind in.
? Twee vrouwen afgedreven op planken
gebeurd: Ze gingen even het water op. Nu zijn het twee stipjes.
aantal!: Twee vrouwen.
aanspreekbaar!: Net zwaaiden ze nog, achter de rode boei.
signalement: Ze dragen alleen een zwempak. Ze hebben geen vest.
klachten: Ze zullen het koud hebben.
+blijf: Ik blijf kijken en ik film met mijn telefoon.
waarmee: Op het strandje, bij de rode handdoek.
= RB
- Wij zien ze liggen op hun planken. Ze zijn erg moe.
~ Eén is door en door koud. Graag een ambulance. => AMB
* Onderkoeld/KOUD/SEH/3/24-28/blijft
1 Ze zijn terug op het strand, met een deken en thee.
2 Ze zijn gevonden aan de overkant, koud en geschrokken.
3 Een van hen raakte onderkoeld en viel in het water.
`);
