/** Instortingen en mensen die ergens onder liggen. Voor teams technische redding (STH) en zoek- en reddingsteams (USAR). */
import { lees } from './lees';

export const INSTORTREEKS = lees(`
# stsleuf bedolven 1 m44 bang verkeer uur=7-18
@ bij de bouwput
> De sleuf is ingestort! Mijn collega zit tot zijn borst in het zand!
? Man bedolven in ingestorte sleuf
gebeurd!: Wij legden een riool aan. De wand schoof er zo in.
aantal!: Eén man. Zijn hoofd is vrij, hij praat nog.
gas: Er loopt een gasleiding langs, maar ik ruik niets.
veilig!: Wij staan er bovenop. De kant scheurt verder.
+afstand: Oké, iedereen gaat van de rand af. Ook de kraan gaat uit.
waarmee: Achter de bouwhekken, naast de kraan.
= ST TS AMB
- De wand schuift nog. Wij stutten eerst en graven dan met de hand.
^ Het zand is verder gezakt. Hij krijgt geen lucht meer. => OVD AMB2
< Hij praat niet meer! Het zand komt tot zijn kin!
* Bedolven tot de borst/TRAUMA/SEH/2/30-60
1 Na drie kwartier graven stond hij zelf op.
2 Hij is eruit, met gebroken ribben.
3 Hij is overleden in het ziekenhuis.

# stbalkon bedolven 1 v31 paniek feest uur=16-24 maand=4-9
@ aan de achterkant
> Het balkon is naar beneden gekomen! Er stonden mensen op en er zaten mensen onder!
? Balkon afgebroken, mensen eronder
gebeurd!: We hadden een feestje. Er knapte iets en toen lag het in de tuin.
aantal!: Vier erop. En eronder zat zeker één iemand.
gebouw!: Het balkon erboven hangt nu ook scheef.
binnen: Bovenin wonen nog mensen.
veilig!: Ik sta in de tuin, er vlak naast.
+afstand: We gaan de tuin uit. Kom, iedereen naar de straat!
waarmee: Achterom, door de brandgang.
= ST TS AMB
- Eén persoon ligt eronder. Het tweede balkon moet eerst gestut.
~ Wij hebben meer handen nodig bij de gewonden. => AMB
* Klem onder beton/TRAUMA/TRAUMA/1/20-40
* Gebroken pols/TRAUMA/SEH/3/300-600/blijft
1 Alle vijf leven nog. Het tweede balkon is veilig neergehaald.
2 Eén vrouw houdt er een stijf been aan over.
3 De man onder het balkon heeft het niet gered.

# stgevel instorting 1 m58 gehaast straat uur=8-20
@ bij de steiger
> De hele voorgevel is van een oud pand gevallen! Er lopen hier altijd mensen langs!
? Gevel ingestort op straat
gebeurd!: Ze waren aan het verbouwen. Eerst viel er wat gruis en toen alles.
aantal!: Ik zie niemand, maar er staat een kinderwagen tegen het puin.
gebouw!: Je kijkt zo de kamers in. De vloer hangt door.
binnen!: Twee bouwvakkers zijn naar buiten gerend. Er waren er drie.
gas!: Ja, ik ruik gas. Het sist.
veilig!: Ik sta aan de overkant.
+buiten: Ik hou iedereen aan de overkant tegen.
waarmee: Halverwege de straat, bij de steiger.
= ST TS OVD AMB
- De gasleiding is geraakt. Niemand gaat naar binnen tot het gas dicht is.
~ Er ligt misschien nog iemand onder. Graag een zoek- en reddingsteam erbij, en politie voor de straat. => US PO
* Geraakt door stenen/TRAUMA/SEH/2/40-70
x net gemeente
1 De derde bouwvakker zat in de bouwkeet. De kinderwagen was leeg.
2 Eén bouwvakker is gewond. Het pand wordt gesloopt.
3 De derde bouwvakker is onder het puin gevonden. Hij leefde niet meer.

# stgasklap instorting 1 v63 paniek stil
@ op de hoek
> Een enorme klap! Het huis van de buren is weg! Er is alleen nog puin!
? Woning ingestort na ontploffing
gebeurd!: Een knal, en al mijn ramen vlogen eruit.
binnen!: Een ouder stel, en hun kleinzoon logeerde er!
aantal!: Drie dus. Ik hoor iemand roepen onder het puin!
vuur!: Er brandt iets achterin.
gas!: Ja, heel sterk.
gebouw: Bij de andere buren is de zijmuur gescheurd.
veilig!: Ik sta in mijn voortuin, op het glas.
+gas: Ik ga weg hier. Ik neem de andere buren mee.
waarmee: Het hoekhuis. Er is geen huis meer.
= US ST TS OVD AMB
- Een woning is volledig ingestort. Wij horen kloppen onder het puin.
~ Eén slachtoffer is er slecht aan toe. Graag extra zorg. => AMB2
^ Het vuur bereikt de plek waar wij graven. => TS3 HW
< Er komt nu overal rook uit het puin!
* Onder puin/TRAUMA/TRAUMA/1/20-40
* Beknelde benen/TRAUMA/TRAUMA/2/40-70
* Snijwonden/TRAUMA/SEH/3/300-600/blijft
x net gemeente
1 Alle drie zijn levend onder het puin vandaan gehaald.
2 De kleinzoon en zijn oma leven nog. Opa ligt op de intensive care.
3 De kleinzoon is na vier uur gevonden. Zijn grootouders hebben het niet overleefd.

# stdek instorting 1 m37 gehaast wind uur=6-23
@ bij de inrit
> Een verdieping van de parkeergarage is ingestort! De auto's liggen op elkaar!
? Parkeerdek ingestort, mogelijk mensen eronder
gebeurd!: Ze waren beton aan het storten. Toen klapte het hele dek naar beneden.
aantal!: Dat weet niemand. De slagboom telde elf auto's.
binnen!: Er gaat ergens een claxon, de hele tijd door.
gebouw!: Er zitten nog drie lagen boven.
rook: Geen rook, alleen stof. Heel veel stof.
veilig!: Ik sta onder de inrit.
+buiten: Ik ga eronderuit en houd de auto's tegen.
waarmee: Bij de slagboom aan de voorkant.
= US TS OVD AMB
- De vloeren liggen op elkaar. Wij zoeken met camera en geluid.
~ Boven ons kraakt het. Graag een team technische redding om te stutten. => ST
* Klem in auto/TRAUMA/TRAUMA/2/30-60
x net gemeente
1 Er zat één vrouw in haar auto. De claxon wees de weg.
2 Eén vrouw is na zes uur bevrijd. Verder was het dek leeg.
3 Eén vrouw is overleden. De garage komt niet terug.

# stsilo bedolven 1 v39 bang wind maand=7-11 uur=7-20
@ op het erf
> Mijn broer is in de graansilo gezakt! Ik zie alleen zijn arm nog!
? Man weggezakt in graansilo
gebeurd!: Hij wilde een klont losmaken. Het graan zakte onder hem weg.
aantal!: Alleen hij. Mijn vader wil er ook in!
binnen: Er staat een ladder tegen de silo.
gas!: Het is muf daar, en heel stoffig.
veilig!: Wij staan bovenaan bij het luik.
+binnen: Pa, blijf hier! Niemand gaat erin.
waarmee: De grote silo achter de stal.
= ST TS AMB
- Hij zit tot zijn schouders vast. Wij zetten een schot om hem heen.
^ Het graan schuift weer en hij is bijna weg. => OVD AMB2
< Zijn arm is weg! Ik zie niks meer!
* Bijna gestikt/ADEM/SEH/2/30-60
1 Met schotten en een stofzuiger kwam hij los. Hij wilde meteen douchen.
2 Hij heeft graan in zijn longen, maar hij knapt op.
3 De redding kwam te laat.
`);
