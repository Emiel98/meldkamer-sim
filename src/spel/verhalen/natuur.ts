/** Brand in bos, heide, veen en riet. */
import { lees } from './lees';

export const NATUURREEKS = lees(`
# stuifzand brandnatuur 1 v47 gehaast wind maand=3-10 uur=9-22 terrein=natuur groot=2/1/alert
@ bij de schaapskooi
> De heide brandt! De herder is met zijn schapen onderweg en het vuur loopt achter hem aan!
? Heidebrand, herder met kudde ingesloten
gebeurd: Er was een droge bliksem. Een minuut later stond het in brand.
vuur!: Een lange streep, wel tweehonderd meter breed.
rook!: Bruin en heel dicht. Ik zie de zandverstuiving niet meer.
binnen!: De herder, en ruim driehonderd schapen. Hij neemt zijn telefoon op.
gebouw: De schaapskooi heeft een dak van riet.
aantal: Niemand gewond, voor zover ik weet.
veilig!: Ik sta op het kale zand.
+buiten: Ik zeg dat hij naar het zand moet lopen, met de wind in de rug.
waarmee: Bij de schaapskooi, aan het fietspad.
= TS2 OVD
- Het vuur springt over het fietspad. Dit wordt groter.
1 De herder telde driehonderdtwaalf schapen. Het klopte.
2 Zes hectare heide is zwart. De kudde is veilig.
3 De schaapskooi is verloren gegaan.

# dennenkruin brandnatuur 1 m52 bang vuur maand=3-10 uur=8-23 terrein=natuur groot=2/1/alert
@ bij de uitkijktoren
> Het vuur zit boven in de bomen! Het gaat van top naar top, sneller dan wij kunnen lopen!
? Vuur in boomtoppen, breidt snel uit
gebeurd: Eerst was het een struik. Toen klom het langs een dode den omhoog.
vuur!: Vlammen zo hoog als een flat. Het maakt lawaai als een trein.
rook!: Zwart onderaan en wit erboven.
binnen!: Er staan mensen op de uitkijktoren. Die durven niet naar beneden!
aantal: Eén vrouw hoest heel erg.
gebouw!: Alleen de toren. Verderop ligt een vakantiepark.
veilig!: Wij staan op de zandweg, er is hier geen gras.
+buiten: Ik roep dat ze nu naar beneden moeten komen.
waarmee: Op de zandweg naar de toren.
= TS2 OVD
- De toren is leeg. Het vuur gaat richting het vakantiepark.
~ Een vrouw heeft rook ingeademd. Graag een ambulance. => AMB
* Rook ingeademd/BRAND/SEH/2/30-60
1 De brandgang hield het tegen, veertig meter voor het vakantiepark.
2 Het vakantiepark stond een nacht leeg.
3 Vier huisjes zijn afgebrand.

# hooimachine brandnatuur 2 m34 gehaast vuur maand=5-9 uur=8-21 terrein=natuur
@ op het hooiland
> Mijn balenpers staat in brand en het gras eromheen nu ook!
? Balenpers en hooiland in brand
gebeurd: Er liep een lager warm. Ik zag vonken in mijn spiegel.
vuur!: De pers brandt helemaal. Het gras brandt in een cirkel eromheen.
binnen!: Nee, ik ben eruit gesprongen. Verder is hier niemand.
gebouw: Geen gebouwen. Wel een bosrand, honderd meter verderop.
rook: Grijs en laag.
aantal: Ik heb niets.
+afstand: Ik loop naar de sloot.
waarmee: Bij het hek aan de dijk.
= TS
- De pers is uit. In het gras zitten nog veel vuurhaarden.
^ Het vuur is in de bosrand gekomen. => TS3 OVD prio1
< Nu brandt de bosrand! Het gaat zo snel!
1 Alleen de pers en een halve hectare gras zijn verloren.
2 Een strook bos van dertig meter is verbrand.
3 Het vuur brandde door tot in de avond.

# bermvuur brandnatuur 2 v29 kalm wind maand=4-10 uur=8-22 terrein=natuur
@ bij het fietspad
> Hallo, er branden drie plekken langs het fietspad. Alsof iemand ze net heeft aangestoken.
? Drie brandhaarden langs fietspad
gebeurd: Ik fietste terug en toen waren het er drie. Op de heenweg was er niets.
vuur!: Kniehoog. Ze zijn elk zo groot als een kleed.
binnen!: Ik zag een jongen op een crossfiets wegrijden.
signalement: Rode helm, zwarte fiets. Hij ging naar het dorp.
gebouw: Nee, alleen bos.
rook: Een beetje, wit.
aantal: Niemand gewond.
+afstand: Ik wacht verderop bij de bank.
waarmee: Bij het bankje.
= TS
- Drie brandhaarden, allemaal apart. Hier heeft iemand gestookt.
~ Er is hier een jongen op een crossfiets gezien. Graag politie. => PO
^ Verderop ontstaat een vierde brand, en die is groter. => TS3 prio1
1 De brandjes waren snel uit. De jongen is gevonden door zijn rode helm.
2 Een halve hectare bos is verbrand. De dader is onbekend.
3 Het werd die avond nog zes keer brand.

# turfgat brandnatuur 2 m66 kalm stil maand=4-10 terrein=natuur
@ bij de vlonder
> Er komt rook uit de grond. Geen vlam te zien, maar mijn schoenzolen worden warm.
? Rook uit de grond in veengebied
gebeurd: Vorige week was hier brand. Die was uit, zeiden ze.
vuur!: Nee, alleen gloeiend spul als ik met mijn stok prik.
rook!: Dunne sliertjes, over een flink stuk.
binnen!: Er is hier niemand. Ik tel alleen vogels.
gebouw: Alleen de vlonder, die is van hout.
aantal: Ik ben helemaal in orde.
+afstand: Ik ga terug over de vlonder.
waarmee: Aan het begin van de vlonder.
= TS
- Het smeult ondergronds. Wij moeten graven en veel water geven.
~ Dit stuk is te groot voor ons alleen. => TS
1 De grond is omgespit en nat. De vogelteller telde verder.
2 De vlonder is een maand dicht.
3 Het veen brandde ondergronds nog weken door.
`);
