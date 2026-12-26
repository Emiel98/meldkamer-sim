/** Politie: inbraak, diefstal, overval en verdachte situaties. */
import { lees } from './lees';

export const DIEVENREEKS = lees(`
# balkonklimmer inbraak 1 v31 fluister stil uur=21-6
@ in de flat
> Er klimt iemand op ons balkon. We wonen op de tweede.
? Man klimt op balkon tweede verdieping
gebeurd: Hij trekt zich op aan de regenpijp. Ik zie zijn handschoenen.
dader!: Ja, hij staat nu voor de schuifdeur.
signalement!: Zwarte muts, dun, een litteken op zijn wang.
wapens!: Hij heeft een schroevendraaier in zijn mond.
aantal: Hij is alleen.
vlucht: Hij kan alleen terug langs de pijp.
veilig: We zitten in de badkamer.
+blijf: Ja. Ik fluister.
waarmee: In de badkamer, met mijn dochter.
= NH2
- Hij zat nog op het balkon. Aangehouden.
^ Hij is binnen en staat voor de badkamerdeur. => NH3
< Hij is binnen! Hij rammelt aan de deur!
v 1 Man van 26, inbraak via een balkon slecht=0
1 Hij kon niet meer naar beneden en was blij met de ladder.
2 Hij is gepakt, met de laptop onder zijn jas.
3 Hij was weg, met alle sieraden.

# nepagent inbraak 1 v79 verward stil uur=9-21
> Er zijn twee agenten in mijn huis, maar ze doen zo raar. Ze zoeken in mijn laden.
? Nepagenten in huis bij oudere vrouw
gebeurd: Ze zeiden dat er een inbreker in de buurt was en dat ze mijn goud moesten bewaren.
dader!: Ja, ze zijn boven. Allebei.
signalement!: Eén heeft een pet op die te groot is. Hun schoenen kloppen niet.
wapens: Ze hebben een zaklamp.
voertuig!: Een gewone blauwe auto.
aantal: Twee.
veilig: Ik sta bij de buurvrouw in de gang. Ik zei dat ik koffie ging halen.
+afstand: Ik ga niet terug, nee.
+rustig: Mijn hart klopt in mijn keel.
waarmee: Bij de buurvrouw.
= NH2
- Echte agenten nu. Twee man aangehouden op de trap.
v 2 Man van 23, deed zich voor als agent matig=1 slecht=0
1 Al het goud lag nog in een sloop. Ze dronk koffie met de echte agenten.
2 Eén is gepakt, de ander heeft de ketting van haar man.
3 De blauwe auto was al weg.

# bakkerijinbraak inbraak 1 m42 gehaast stil uur=1-6
@ in de bakkerij
> Ik kom net binnen om te bakken en er staat iemand bij mijn kluis!
? Inbreker bij kluis in bakkerij
gebeurd: De achterdeur is geforceerd. Hij heeft mij niet gehoord.
dader!: Ja, in het kantoortje.
signalement!: Een grote man met een rode jas. Hij heeft meel op zijn schoenen.
wapens!: Hij heeft een slijptol bij zich.
aantal: Ik zie er één.
voertuig: Er staat een fiets met fietstassen.
vlucht: Alleen de achterdeur, de steeg in.
veilig: Ik sta buiten achter de container.
+afstand: Ik wilde hem met de deegroller, maar goed.
waarmee: In de steeg.
= NH2
- Hij liep zo in onze armen, met de kluis op de fiets.
v 1 Man van 45, inbraak in een bakkerij slecht=0
1 Je kon zijn voetstappen volgen door het meel. Het brood was op tijd.
2 Hij is gepakt, maar de kluis ligt in het water.
3 De omzet van een week is weg, en hij ook.

# sportclubkluis inbraak 1 v50 bang stil uur=22-6
@ bij het clubhuis
> Het alarm van ons clubhuis gaat af en ik zie op de app dat er drie man in de kantine staan.
? Drie inbrekers in clubhuis
gebeurd: Ze slopen de gokkast en de koelkast is al leeg.
dader!: Ja, ze zijn nog bezig.
signalement!: Allemaal een masker van een clown. Eng gewoon.
wapens: Een breekijzer en een moker.
voertuig!: Een bestelbus van een verhuurbedrijf, met de deuren open.
aantal!: Drie binnen. In de bus zit er nog één.
vlucht: Er is één uitgang, bij de slagboom.
veilig: Ik zit thuis naar mijn telefoon te kijken.
+afstand: Ik ga er niet heen, nee.
+blijf: Ja, ik vertel wat ik zie.
waarmee: Thuis, op de bank.
= NH2
- De slagboom is dicht. Twee clowns aangehouden.
^ Ze rijden in op de slagboom. Ze willen er dwars doorheen. => NH3 HG
v 2 Man van 30, inbraak met clownsmasker matig=1 slecht=0
1 Vier clowns in vier cellen. De gokkast doet het nog.
2 Eén is er gepakt, de rest rende het veld over.
3 De bus reed door de slagboom en is niet meer gezien.

# serre inbraakna 3 v48 boos stil
> We komen terug van een weekend weg en ons hele huis ligt overhoop!
? Inbraak ontdekt na weekend weg
gebeurd: Ze zijn door de serre gekomen. Alle laden liggen op bed.
dader!: Nee, het is hier koud. Ze zijn allang weg.
aantal: Wij met ons vieren.
signalement: Niemand heeft iets gezien, natuurlijk.
binnen!: We hebben alleen de woonkamer bekeken. Boven niet.
veilig: Ja, we staan in de hal.
vlucht: Er liggen voetstappen naar het bospad.
+afstand: We raken niets meer aan.
waarmee: In de hal, met de koffers.
= PO
x forensisch
- Er is niemand meer binnen. Wij wachten op het sporenteam.
1 Een vingerafdruk op een appel leidde naar de dader.
2 De sieraden doken op bij een opkoper.
3 Alle sporen waren weggeveegd.

# schoolcomputers inbraakna 3 m56 kalm stil uur=6-10
@ op school
> Goedemorgen, met de conciërge. Er zijn vannacht zestig tablets gestolen.
? Zestig tablets gestolen uit school
gebeurd: De kar is leeg en er ligt een ruit in de aula.
dader!: Niemand meer. Ik heb met een bezem alle lokalen gecheckt.
signalement: De camera hangt al een jaar stil.
aantal: Alleen spullen weg.
binnen!: De eerste leerlingen komen over een halfuur.
veilig: Ja hoor.
vlucht: Er ligt een tablet bij het fietsenhok.
+afstand: Ik zet er stoelen voor.
waarmee: In de aula, bij het glas.
= PO
x forensisch
- Bloed aan het glas. Daar kunnen wij wat mee.
1 De dader bleek een oud-leerling. Hij wist waar de sleutel lag.
2 De helft van de tablets is teruggevonden.
3 Alle tablets waren dezelfde dag al verkocht.

# goudwinkel overval 1 v26 paniek straat uur=10-18
@ in de winkelstraat
> Ze slaan de vitrines kapot met hamers! Bij de juwelier! Met zijn drieën!
? Overval op juwelier met hamers
gebeurd: Ze reden op scooters zo de stoep op en renden naar binnen!
dader!: Ja! Ze scheppen alles in tassen!
wapens!: Hamers! Eentje heeft een pistool!
signalement!: Zwarte helmen, zwarte pakken, witte sneakers!
voertuig!: Twee scooters, die staan met de motor aan!
aantal: Drie. De eigenaar ligt op de grond!
vlucht: Ze kunnen alleen richting de markt!
veilig: Wij zitten in de winkel ernaast, het luik is dicht!
+afstand: Iedereen weg bij het raam!
waarmee: Achter de paskamers!
= NH2
x forensisch
- De scooters zijn weg. Wij rijden erachteraan.
^ Ze schieten op ons. Wij willen meer mensen. => NH4 AMB
v 2 Man van 21, overval op een juwelier matig=1 slecht=0
1 Drie man aangehouden bij de brug, met tassen vol horloges.
2 Eén is gevallen met zijn scooter. De andere twee zijn weg.
3 De daders zijn weg. De eigenaar ligt in het ziekenhuis.

# geldtransport overval 1 m44 gehaast verkeer uur=7-20
@ langs de weg
> Er wordt een geldwagen klemgereden! Ze hebben zware wapens! Ik lig in mijn auto!
? Overval op geldwagen
gebeurd!: Twee auto's sneden hem af en toen hoorde ik schoten!
dader!: Vijf man, ze plakken iets op de achterdeur!
wapens!: Lange geweren!
voertuig!: Twee zwarte stationwagens, Franse kentekens!
signalement: Allemaal in overall met een bivakmuts!
aantal: De chauffeurs zitten er nog in!
rijbaan: Alles staat stil, ik kan niet weg!
veilig: Nee!
+afstand: Ik blijf laag, ik kom niet overeind!
+blijf: Ja, blijf praten, alsjeblieft!
waarmee: Op de vloer van mijn auto!
= NH2 HG
x forensisch
- Wij houden afstand en sluiten alle wegen af.
^ Er is een explosie geweest. De daders rijden weg en strooien spijkers. => NH4 AMB
v 2 Man van 38, overval op een geldwagen matig=0 slecht=0
1 Twee daders zijn gepakt bij de grens. De chauffeurs zijn ongedeerd.
2 De auto's zijn uitgebrand gevonden. De daders zijn weg.
3 Ze ontkwamen met alles. Er is een chauffeur gewond.

# bloemenman overval 1 m61 bang straat uur=9-20
@ in het winkelstraatje
> Er is een jongen mijn bloemenzaak binnengekomen met een pistool. Hij trilde harder dan ik.
? Overval op bloemenwinkel
gebeurd: Hij wilde de kassa. Er zat vijfenveertig euro in.
dader!: Net weg, een minuut geleden.
wapens!: Een pistool. Het kan nep zijn, ik weet het niet.
signalement!: Een jaar of zeventien, rood haar onder een capuchon.
voertuig: Te voet.
vlucht!: Richting het park. Hij liet een tulp vallen.
aantal: Ik was alleen.
letsel: Nee.
veilig: De deur is op slot.
+rustig: Ik zit op een emmer. Het gaat wel.
waarmee: Achter in de zaak.
= NH2
- Hij zat huilend op een bankje in het park. Het pistool is van plastic.
v 1 Jongen van 17, overval met een nepwapen slecht=0
1 Hij krijgt hulp met zijn schulden. De bloemenman stuurde een kaart.
2 Hij is gepakt, het geld was al op.
3 Hij overviel een uur later nog een winkel.

# straatroofketting overval 1 v68 bang straat uur=8-22 tip
@ op straat
> Een man heeft mijn ketting van mijn nek getrokken. Hij omhelsde me eerst.
? Ketting geroofd met babbeltruc
gebeurd: Hij vroeg de weg en gaf me een knuffel. Toen was hij weg, met mijn ketting.
dader!: Hij stapte in een auto. Er zat een vrouw achter het stuur.
voertuig!: Een grijze auto, het kenteken begon met een K.
signalement!: Een nette man in een beige pak, veel aftershave.
vlucht: Naar de rotonde.
wapens: Nee.
letsel: Een streep in mijn hals.
aantal: Alleen ik.
+rustig: Het was van mijn moeder.
waarmee: Voor de apotheek, op een stoel.
= NH2
- Auto staande gehouden. Er lagen veertien kettingen onder de mat.
v 2 Man van 36, sieraden gestolen met een babbeltruc matig=0 slecht=0
1 Ze heeft haar ketting terug, en dertien anderen ook.
2 De auto is gevonden, zonder de ketting.
3 Ze zijn de grens over.

# fietsendief diefstal 2 v23 kalm straat
@ bij het station
> Hoi, iemand slijpt hier gewoon met een slijptol fietsen los. Het vonkt alle kanten op.
? Man slijpt fietsen los
gebeurd: Hij doet alsof het normaal is. Hij heeft een geel hesje aan.
dader!: Ja, hij is met zijn derde bezig.
signalement!: Geel hesje, bouwhelm, een grijs busje.
wapens: Alleen die slijptol.
voertuig!: Een busje, er liggen al twintig fietsen in.
aantal: Alleen. Of er zit nog iemand in het busje.
veilig: Ja, ik sta bij de koffietent.
+afstand: Ik houd hem in de gaten.
waarmee: Bij de koffietent.
= PO
- Hij wilde ons een factuur laten zien. Aangehouden.
v 1 Man van 48, stal fietsen met een slijptol slecht=0
1 Drieëntwintig fietsen terug bij hun eigenaar.
2 Hij is gepakt, het busje is weg.
3 Het hele rek was leeg.

# katalysator diefstal 2 m63 fluister stil uur=0-6
> Er ligt iemand onder de auto van mijn vrouw. Hij zaagt.
? Man zaagt katalysator onder auto uit
gebeurd: Ze zagen de uitlaat eruit, dat is kostbaar spul.
dader!: Ja, hij ligt er nog. Eentje staat op de uitkijk.
signalement!: Die op de uitkijk heeft een trainingspak met witte strepen.
voertuig!: Een donkere auto met een ladder op het dak.
wapens: Die zaag.
aantal: Twee.
vlucht: De straat loopt dood. Ze moeten langs mij.
veilig: Ik sta achter het gordijn.
+afstand: Ik wilde mijn auto ervoor zetten. Nee, goed.
waarmee: Op de bovenverdieping.
= PO
- Eén onder de auto vandaan getrokken, één gepakt bij de hoek.
^ Ze rijden op onze auto in. => NH2 prio1
v 1 Man van 32, diefstal van een katalysator slecht=0
1 De auto maakt nog gewoon weinig lawaai.
2 Eén is gepakt. De auto klinkt als een tank.
3 Vier auto's in de straat klinken nu als een tank.

# benzinedief diefstal 3 v37 boos straat
@ bij het tankstation
> Er is er weer eentje weggereden zonder te betalen! De vierde deze week!
? Doorgereden zonder te betalen
gebeurd: Honderdtien euro! Hij zwaaide nog ook!
dader!: Nee, hij is al weg.
voertuig!: Een zwarte bus, ik heb het kenteken op beeld.
signalement: Een man met een pet en een hondje op schoot.
vlucht: Richting de snelweg.
aantal: Hij en dat hondje.
veilig: Ja.
+rustig: Ik word hier zo moe van.
waarmee: Achter de kassa.
= PO
- Kenteken is bekend. Wij gaan even bij hem langs.
1 Hij was het echt vergeten. Hij betaalde en bood excuses aan.
2 Het kenteken bleek vals.
3 Hij tankte een uur later weer gratis, een dorp verder.

# collecte verdacht 3 m69 kalm stil uur=10-21
> Goedemiddag, er gaat een jongeman langs de deuren met een collectebus, maar die bus is van een beschuitbus gemaakt.
? Nepcollectant aan de deur
gebeurd: Hij zegt dat het voor zieke dieren is. Hij wist niet welke.
dader!: Ja, hij staat nu bij nummer twaalf.
signalement!: Blauwe trui, een papieren kaartje om zijn nek.
aantal: Alleen.
wapens: Nee.
vlucht: Hij werkt de even kant af.
veilig: Jazeker.
waarmee: Voor het raam.
= PO
- Zijn kaartje is getekend met viltstift. Wij praten met hem.
1 Het geld ging naar een echte dierenopvang.
2 Hij was al door, maar de buurt is gewaarschuwd.
3 Hij haalde de hele wijk leeg.

# aanbellers verdacht 2 v74 bang stil uur=9-21
> Er staat een man van de gasmaatschappij voor de deur, zegt hij. Maar ik heb geen gas.
? Man met babbeltruc aan de deur
gebeurd: Hij wil per se binnenkomen om te meten. Hij heeft zijn voet tussen de deur.
dader!: Ja! Hij praat maar door!
signalement!: Een oranje jas zonder letters en een klembord.
aantal!: Er staat er nog eentje bij de achterdeur, die zie ik in de spiegel!
wapens: Ik zie niets.
voertuig: Een witte auto.
veilig: De ketting zit erop.
+blijf: Ja, blijf bij me.
+rustig: Ik zeg dat mijn zoon boven is.
waarmee: In de gang.
= PO
- Beide mannen aangehouden in de tuin.
^ Ze hebben de deur open geduwd en zijn binnen. => NH2 prio1
< Ze zijn binnen! Ze zijn al boven!
v 1 Man van 29, babbeltruc bij een oudere vrouw slecht=0
1 Er zijn elf andere slachtoffers gevonden. Zij kreeg een bloemetje.
2 Eén is gepakt. De ander had haar portemonnee al.
3 Haar spaargeld is weg.

# kofferbak verdacht 1 v34 bang verkeer
@ langs de weg
> Ik rijd achter een auto en er klopt iemand in de kofferbak! Er steekt een hand uit het achterlicht!
? Mogelijk iemand opgesloten in kofferbak
gebeurd!: Ik dacht dat ik gek werd! Die hand zwaait!
voertuig!: Een blauwe sedan met een deuk links achter!
signalement!: Eén man achter het stuur, kaal!
vlucht!: Hij gaat nu richting het industrieterrein!
dader: Hij rijdt heel rustig!
wapens: Dat zie ik niet!
aantal: Een persoon in die bak, denk ik!
+afstand: Ik blijf er twee auto's achter!
+blijf: Ja! Ik zeg elke afslag!
waarmee: In mijn auto!
= PO
- Auto staat stil. De kofferbak gaat open.
~ Er lag een man vastgebonden in. Graag een ambulance. => AMB
^ De bestuurder rent weg over het terrein. => NH2 HG
v 1 Man van 40, ontvoering slecht=0
* Vastgebonden, uitgedroogd/WOND/SEH/3/25-45/blijft
1 Het slachtoffer is vrij. De bestuurder zit nu zelf achter een slot.
2 Het slachtoffer leeft, de bestuurder is weg.
3 De auto reed een loods in en de deur ging dicht.

# afgebladderd verdacht 2 m54 fluister stil uur=22-5
@ op het industrieterrein
> Ik ben beveiliger. Er staan drie auto's met gedoofde lichten en er worden dozen overgeladen.
? Verdachte overslag op industrieterrein
gebeurd: Ze praten niet en ze kijken steeds om. Dit is geen verhuizing.
dader!: Zes man.
signalement: Donkere kleren, één rookt.
voertuig!: Twee bussen en een koelwagen. Ik heb twee kentekens.
wapens!: Eén heeft iets in zijn broeksband.
aantal: Zes.
vlucht: Eén weg erin en eruit.
veilig: Ik zit in mijn auto achter een heg.
+afstand: Ik doe niets. Ik word per uur betaald.
waarmee: In mijn auto, lichten uit.
= PO
- Dit is een grote partij. Wij wachten op versterking.
^ Ze hebben ons gezien en rennen alle kanten op. => NH3 HG prio1
v 1 Man van 34, betrapt bij het overladen van drugs slecht=0
1 Driehonderd kilo in beslag genomen, zes man vast.
2 Eén aangehouden, de koelwagen is weg.
3 Het terrein was leeg, op een sigarettenpeuk na.

# rookpluim verdacht 3 v45 boos stil
> Er komt al weken een chemische lucht uit de loods naast ons. Vannacht dampte het dak.
? Mogelijk drugslab in loods
gebeurd: Je krijgt er hoofdpijn van. En ze komen alleen in het donker.
gas!: Het ruikt naar nagellak en zwembad.
dader: Er staat nu niemand. Er brandt wel licht.
voertuig: Een bus zonder ramen, elke dinsdag.
binnen!: Ik hoor een pomp lopen.
aantal: Meestal twee man.
wapens: Er hangt een camera bij de deur.
veilig: Wij houden de ramen dicht.
+afstand: We gaan er niet kijken.
waarmee: Thuis.
= PO
- Wij ruiken het van hier. Dit is een lab.
~ Hier staan vaten met chemicaliën. Graag de brandweer. => TS OVD
1 Het lab is ontmanteld. De hoofdpijn is over.
2 Het lab was net leeggehaald.
3 Het ontplofte een week later.

# hamsterkooi verdacht 3 v27 verward stil
> Er staat iemand in mijn tuin die door mijn vuilnisbak graaft. Hij heeft een snorkel op.
? Man met snorkel graaft in vuilnisbak
gebeurd: Ik dacht eerst dat het een grap was. Hij zwaaide naar me.
dader!: Ja, hij zit er half in.
signalement!: Snorkel, zwembroek, laarzen.
wapens!: Nee. Een schepje.
aantal: Alleen.
aanspreekbaar: Hij zegt dat hij een kreeft zoekt.
veilig: De deur is dicht.
+afstand: Ik zwaai alleen terug.
+rustig: Ik weet eigenlijk niet wat ik voel.
waarmee: In de keuken.
= PO
- Hij komt van een feestje verderop. Er is echt een kreeft kwijt.
1 De kreeft zat in de vijver van de buren. De man kreeg een jas.
2 De tuin ligt vol afval.
3 Hij viel in slaap in de container en werd bijna geleegd.

# lichtjes verdacht 3 m77 kalm stil uur=21-5
> Goedenavond. Ik zie al een uur een rood lichtje heen en weer gaan in het lege huis hiernaast.
? Licht in leegstaand huis
gebeurd: Daar woont al twee jaar niemand. Ik let er een beetje op.
dader!: Ik zie niemand, alleen dat lichtje.
signalement: Een lichtje.
aantal: Eén lichtje.
binnen!: Het zit op de eerste verdieping.
wapens: Dat kan ik niet zeggen.
voertuig: Er staat niets.
vlucht: De achterdeur hangt al maanden open.
waarmee: Voor mijn raam, met een verrekijker.
= PO
- Er slaapt hier iemand. Hij las een boek met een hoofdlampje.
1 De man heeft nu een plek in de opvang. Het boek mocht mee.
2 Hij schrok en verstuikte zijn enkel op de trap.
3 Er brak brand uit door een kaars.

# deurklink verdacht 2 v29 fluister stil uur=23-6
> Er rammelt iemand aan mijn voordeur. Hij probeert steeds een sleutel.
? Iemand probeert voordeur te openen
gebeurd: Hij doet het al tien minuten. Hij zucht er ook bij.
dader!: Ja, ik zie zijn schaduw.
signalement!: Een man in een lange jas. Hij leunt met zijn hoofd tegen de deur.
wapens: Dat zie ik niet.
aantal: Hij is alleen.
binnen: Alleen ik.
veilig: De deur zit op slot, met een stoel ervoor.
+blijf: Ja, graag.
waarmee: In de gang, op mijn sokken.
= PO
- Hij woont één verdieping hoger. Hij had iets te veel op.
1 De buurman bracht de volgende dag taart.
2 Hij viel in slaap op de mat.
3 Hij trapte de deur in, want hij dacht dat hij was buitengesloten.

# museumstuk inbraak 1 m39 gehaast stil uur=22-6
@ in het museum
> Bewaking van het museum. Er is een raam op het dak ingeslagen. Er lopen twee man in zaal vier.
? Inbraak in museum via het dak
gebeurd: Ze kwamen naar beneden aan een touw. Net een film.
dader!: Ja, ze staan bij de zilverkast.
signalement!: Zwarte pakken en hoofdlampen.
wapens!: Een bijl en een accuslijper.
aantal: Twee binnen. Het touw beweegt, dus boven staat er nog één.
vlucht!: Via het dak, naar de steiger aan de achterkant.
voertuig: Er staat een motor bij de steiger.
veilig: Ik zit in de controlekamer.
+afstand: Ik doe de tussendeuren dicht.
+blijf: Ik geef door waar ze lopen.
waarmee: In de controlekamer.
= NH2
x forensisch
- Zij zitten opgesloten in zaal vier. De derde zoeken wij op het dak.
^ Ze slijpen zich door de deur heen. => NH3 HG
v 2 Man van 35, inbraak in een museum matig=1 slecht=0
1 Het zilver staat er nog. Het touw hangt nu in een vitrine.
2 Eén dief ontkwam met een zilveren kan.
3 De hele zilverkast is leeg.

# pinautomaat inbraak 1 v53 paniek stil uur=1-6
@ bij de geldautomaat
> Ze zijn de geldautomaat aan het opblazen! Er wonen mensen boven!
? Plofkraak op geldautomaat
gebeurd!: Ik werd wakker van geboor! Er lopen draden uit de muur!
dader!: Drie man, met helmen op!
wapens!: Ik zag een lang ding onder een jas!
voertuig!: Een zware auto met de achterklep open, de motor loopt!
binnen!: Er zijn zes woningen boven! Wij slapen erboven!
vlucht: De weg naar de snelweg is honderd meter verderop!
aantal: Drie.
veilig: Nee!
+buiten: Achterom! We gaan achterom!
+afstand: We maken de buren wakker!
waarmee: In het trappenhuis!
= NH2
x forensisch
- Er is een klap geweest. De daders zijn net weg.
~ De gevel is weg en er zijn bewoners binnen. Graag de brandweer. => TS HW
v 2 Man van 27, plofkraak matig=0 slecht=0
1 Klemgereden op de oprit. Alle bewoners zijn ongedeerd.
2 De daders zijn weg. Zes gezinnen slapen in een hotel.
3 De explosie was zo zwaar dat de vloer instortte.

# wespentaille diefstal 2 m24 kalm straat uur=9-21
@ in de kledingwinkel
> Hoi, we hebben iemand die negen spijkerbroeken over elkaar aan heeft. Hij kan niet meer zitten.
? Winkeldief met negen broeken over elkaar
gebeurd: Hij ging als een lucifer de paskamer in en kwam er als een tonnetje uit.
dader!: Ja, hij staat hier. Hij moet wel.
wapens!: Nee.
signalement: Dun gezicht, heel dikke benen.
aantal: Alleen.
aanspreekbaar: Hij heeft het heel warm.
+rustig: Iedereen moet lachen. Hij ook.
waarmee: Bij de kassa.
= PO
- Negen broeken geteld, plus zijn eigen. Hij gaat mee.
v 1 Man van 22, stal negen spijkerbroeken
1 Hij kreeg een boete. De broeken gingen terug op de hanger.
2 Hij scheurde drie broeken bij het uittrekken.
3 Hij viel flauw van de warmte.

# parfum diefstal 2 v41 gehaast straat uur=9-21
@ in het winkelcentrum
> Er zijn vier vrouwen die mijn hele schap parfum in hun tassen vegen! Ik ben hier alleen!
? Groep steelt parfum, medewerkster is alleen
gebeurd: Ze lachen me gewoon uit! De tassen zijn van aluminiumfolie!
dader!: Ja, ze staan er nog!
signalement!: Alle vier lang haar en een lange rok!
wapens: Nee, maar eentje duwde me opzij!
aantal!: Vier. En een man bij de deur.
voertuig: Er staat een busje bij de ingang.
vlucht: Naar de parkeergarage!
+afstand: Ik ga achter de balie staan.
+rustig: Ik sta te trillen.
waarmee: Achter de balie.
= PO
- Twee aangehouden bij de lift.
^ De man bij de deur heeft een mes getrokken. => NH3 prio1
v 1 Vrouw van 34, stal voor duizenden euro's parfum slecht=0
1 Er lag voor negenduizend euro in het busje. Alles is terug.
2 Twee zijn er gepakt, de rest rook je nog tot bij de uitgang.
3 Het busje was weg.
`);
