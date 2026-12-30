/** Explosieven, op het land en onder water. Voor Defensie, zie `diensten.ts`. */
import { lees } from './lees';

export const EXPLOSIEF = lees(`
# eodbouwput explosief 2 m48 kalm verkeer uur=7-17
@ achter het bouwhek
> Wij zijn aan het graven en er zit iets groots van ijzer in de grond. Het heeft vinnen.
? Vliegtuigbom in een bouwput
gebeurd!: Mijn machinist tikte er met de bak tegenaan. Hij is nu even gaan zitten.
wapens!: Anderhalve meter lang, denk ik. Helemaal verroest.
aantal: Wij zijn met twaalf man.
gebouw: Ernaast staat een flat.
veilig!: Het ligt stil. Wij ook.
+afstand: Iedereen achter het hek. De kraan laat ik staan.
waarmee: Bij de gele keet.
= PO EO
- De put is afgezet. Wij wachten op de explosievenopruiming.
^ De ontsteker is beschadigd. De buurt moet verder weg. => PO3
< Er komt een sissend geluid uit! Is dat normaal?
1 Het was een Britse bom van 250 kilo. Hij is op de hei ontploft, precies zoals bedoeld.
2 De buurt sliep een nacht in een sporthal.
3 De bom ging af. Drie mensen zijn overleden.

# eodzolder explosief 3 v41 verward stil uur=9-21
> Ik ruim de zolder van mijn opa op en er ligt een handgranaat tussen de kerstballen.
? Handgranaat gevonden op zolder
gebeurd!: Ik tilde een doos op en daar rolde hij uit.
wapens!: Zo een met blokjes. De ring zit er nog aan.
aantal: Ik en mijn broer. Hij wilde er een foto mee maken.
binnen: Ja, op zolder.
veilig!: Hij ligt nu op een kussen.
+afstand: Goed, wij gaan naar buiten en laten alles liggen.
leeftijd: Mijn opa is tweeënnegentig. Hij zegt dat hij het vergeten was.
waarmee: De voordeur staat open.
= PO EO
- Iedereen is buiten. Ook de buren.
1 Er zat niets meer in. Opa kreeg hem terug als presse-papier.
2 De granaat was nog scherp. De straat was drie uur dicht.
3 De broer pakte hem toch op. Hij is zijn hand kwijt.

# eodtas explosief 1 v36 gehaast verkeer uur=6-23
@ bij de ingang
> Er staat al een uur een koffer voor de deur en er komt een draadje uit!
? Verlaten koffer met draad
gebeurd!: Niemand weet van wie hij is. Hij staat er sinds vanmorgen.
signalement!: Zwart, op wieltjes. Uit de zijkant komt een rood draadje.
aantal: Binnen zijn wel zestig mensen.
buiten: Er lopen mensen vlak langs.
veilig!: Ik sta er tien meter vandaan.
+afstand: Oké, iedereen gaat aan de achterkant naar buiten.
dader: Ik heb niemand gezien.
waarmee: Links van de schuifdeur.
= PO EO
- Wij zetten af en maken de straat leeg.
^ Er staat nog een tweede koffer, aan de achterkant. => PO3 EO2
< Er staat er nog een! Precies zo een!
1 Een lader voor een telefoon, en vijf overhemden.
2 Er zat een brief met dreigementen in. De politie zoekt de schrijver.
3 De koffer ging af. Er zijn gewonden gevallen.

# eoddeur explosief 1 m33 bang stil uur=0-7
> Er hangt iets aan mijn voordeur! Met tape, en er zit een lont aan!
? Explosief aan voordeur
gebeurd!: Ik hoorde een scooter en toen ging mijn camera af.
wapens!: Een pakje zo groot als een baksteen, met zilveren tape.
aantal!: Vier. Mijn vrouw en twee kinderen boven.
vuur!: De lont is uit. Hij is half op.
dader: Een jongen met een helm. Hij is weg.
vlucht: Naar de grote weg.
+afstand: Wij gaan aan de achterkant naar buiten.
binnen: Wij zijn allemaal nog binnen.
= PO EO
- Het gezin is eruit. Wij blijven zelf ook uit de buurt van die deur.
^ De buren hebben er ook een hangen. => PO3 EO2
< Mijn buurman belt. Bij hem hangt er ook een!
1 Het pakket is weggehaald. Een jongen van zestien is aangehouden.
2 De deur ging eruit, maar er was niemand meer binnen.
3 Het pakket ging af terwijl er nog iemand in de gang stond.

# eodmagneet duikbom 3 m16 bang water uur=9-21
@ op de kade
> Wij waren aan het magneetvissen en er hangt nu iets aan dat op een bom lijkt.
? Mogelijk explosief onder water
gebeurd!: Het was zo zwaar dat het touw knapte. Hij ligt weer op de bodem.
wapens!: Lang en rond, met een punt.
aantal: Ik en mijn neef.
veilig!: Wij staan op de kade.
+afstand: Ja, wij gaan weg bij het water. De fiets laten we liggen.
leeftijd: Zestien. Mijn neef is veertien.
waarmee: Waar onze emmer staat.
= ED
- De duikers zijn te water. Het zicht is een halve meter.
^ Er liggen er veel meer. Het is een hele stapel. => ED2
< Mijn neef zegt dat hij er vorige week ook al een zag!
1 Een granaat van tachtig jaar oud. De jongens vissen nu op snoek.
2 De brug bleef een dag dicht.
3 Bij het bergen ging het mis. Een duiker is overleden.

# eodbagger duikbom 2 m52 kalm water uur=7-18
@ bij de sluis
> Onze baggerboot heeft iets naar boven gehaald en meteen weer laten zakken.
? Bom geraakt bij baggeren
gebeurd!: De kraan had hem vast. De schipper keek, en liet los.
wapens!: Net een gasfles met een staart.
aantal: Vier man aan boord.
veilig!: De boot ligt er nog boven.
+afstand: Motor uit, en de bemanning gaat van boord.
voertuig: Een baggerschuit van dertig meter.
waarmee: Vlak voor de sluisdeur.
= ED
- Wij hebben hem gevonden. Hij ligt tegen de sluisdeur.
1 De bom is in een net naar open water gesleept.
2 De scheepvaart lag twee dagen stil.
3 De sluisdeur is vernield en de kelders in de buurt staan onder water.

# eodvijver duikbom 3 v57 verward water uur=8-20
@ in het park
> De vijver staat bijna droog en er steken drie van die mortierdingen uit de modder.
? Munitie in parkvijver
gebeurd!: Door de droogte is het water gezakt. Vorige week zag je ze nog niet.
wapens!: Drie stuks, met vinnetjes. Net kleine raketten.
aantal: Er staan wat mensen te kijken.
veilig!: Een man staat er met een stok in te prikken.
+afstand: Meneer, laat dat! Zo, hij komt eruit.
buiten: Er spelen kinderen op het gras.
waarmee: Bij het bankje onder de wilg.
= ED
~ Er staan te veel mensen omheen. Graag politie om af te zetten. => PO
- Wij zoeken de hele bodem af. Er liggen er meer.
1 Achttien stuks opgeruimd. De eenden zijn terug.
2 Het park bleef een week dicht.
3 De man met de stok ging toch terug. Hij is overleden.
`);
