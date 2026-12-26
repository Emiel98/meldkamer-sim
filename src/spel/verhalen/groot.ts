/** Grote incidenten: hier moet de speler opschalen, en vaak ook GRIP of een NL-Alert. */
import { lees } from './lees';

export const GROOTREEKS = lees(`
# bandenopslag brandgebouw 1 m46 gehaast vuur groot=3/1/alert
@ op het bedrijventerrein
> Er staat een berg autobanden in brand! De rook is zwart en hij gaat zo de wijk in!
? Grote brand in bandenopslag
gebeurd: Ik zag eerst een vlammetje bij het hek. Nu is het een muur!
binnen!: Er is niemand op het terrein. Er zit wel een hond in het hok!
aantal: Niemand gewond.
gebouw!: Een open terrein met een loods eraan vast. Ernaast zit een school.
rook!: Pikzwart! Je proeft het!
gas: Er staan ook vaten, wat erin zit weet ik niet.
veilig!: Ik sta aan de overkant van de weg.
+buiten: Ik stuur iedereen weg bij het hek!
waarmee: Aan de overkant, bij de bushalte.
= TS2 HW OVD PO AMB
- Een grote stapel banden brandt. De hond is eruit.
1 De brand was na een nacht uit. De school was de volgende dag gewoon open.
2 Drie dagen rook en een zwarte wijk.
3 De loods en de helft van de school zijn weg.

# kaarsenfabriek brandgebouw 1 v38 paniek vuur uur=6-23 groot=2/1
@ bij de fabriek
> Het vet staat in brand bij ons op het werk! Wij maken kaarsen! Alles hier brandt!
? Brand in kaarsenfabriek
gebeurd: Een ketel kookte over en toen liep het zo de vloer op!
binnen!: Er missen er twee van de avondploeg!
aantal: Eén man heeft zijn handen verbrand!
gebouw!: Een lange hal, met de voorraad erachter. Tonnen was!
rook!: Heel veel, en het druipt van het plafond!
gas: Er staat een grote gasketel!
veilig!: We staan op de parkeerplaats, we tellen elkaar!
+buiten: Niemand gaat terug!
waarmee: Bij de poort!
= TS2 HW OVD PO AMB
- Vloeibare was in brand. Wij zoeken twee mensen.
* Handen verbrand/BRAND/SEH/2/25-55
1 De twee stonden bij de snackbar. De hal is weg, iedereen leeft.
2 Twee mensen kwamen er met brandwonden uit.
3 Eén medewerker is niet meer thuisgekomen.

# vuurwerkloods brandgebouw 1 m53 paniek vuur maand=10-12 groot=2/1/alert
@ op het bedrijventerrein
> Er is brand bij de vuurwerkwinkel! De hele voorraad voor oud en nieuw ligt daar!
? Brand bij opslag van vuurwerk
gebeurd!: Het begon in de afvalbak ernaast! Het is nog buiten, maar het komt dichterbij!
binnen!: De eigenaar is er nog! Hij wil blussen!
gebouw!: Een lage winkel met een bunker erachter. Er wonen mensen boven!
rook!: Grijs, en ik hoor al geknetter!
gas: Vuurwerk! Kilo's!
aantal: Nog niemand gewond!
veilig!: Ik sta veel te dichtbij, geloof ik!
+buiten: Ik ga! Ik schreeuw de bovenburen eruit!
waarmee: Twee straten verder!
= TS2 HW OVD PO AMB
- Wij blijven op afstand en koelen de bunker.
1 De bunker hield het. De straat was met oud en nieuw gewoon thuis.
2 Alle ramen in de straat zijn eruit.
3 De bunker ging de lucht in.

# flatuitslaand brandgebouw 1 v27 paniek vuur groot=2/1
@ bij de flat
> De brand gaat van balkon naar balkon omhoog! Mensen staan te zwaaien met lakens!
? Uitslaande brand slaat over naar meer verdiepingen
gebeurd: Het begon op drie. Nu brandt het op vijf!
binnen!: Ik zie op zes een moeder met een kind! En op zeven een oude man!
gebouw!: Een flat van tien lagen, met platen tegen de gevel!
rook!: Het trappenhuis staat vol!
aantal: Er zijn mensen die hoesten!
gas: Er hangt een barbecue aan een balkon!
veilig!: Wij staan op het grasveld!
+buiten: Ik roep dat ze binnen moeten blijven met een natte handdoek!
+opvang: De voetbalclub opent de kantine!
waarmee: Op het grasveld!
= TS2 HW OVD PO AMB
- De gevel brandt mee. Wij halen mensen van de balkons.
* Rook ingeademd/ROOK/SEH/2/25-70
* Rook ingeademd/ROOK/SEH/3/20-60/blijft
1 Veertig mensen sliepen in de kantine. Er mist niemand.
2 Drie mensen liggen in het ziekenhuis, twintig woningen zijn weg.
3 De oude man op zeven werd te laat gevonden.

# hotelbrand brandgebouw 1 m24 gehaast vuur uur=22-7 groot=2/1
@ bij het hotel
> Met de nachtreceptie. De linnenkamer brandt en ik heb tachtig gasten boven!
? Brand in hotel met tachtig gasten
gebeurd: Er kwam rook uit de stortkoker. Het alarm gaat, maar sommigen draaien zich om.
binnen!: Tachtig gasten. Er zijn er nu dertig beneden.
gebouw!: Vijf lagen, oud, veel hout.
rook!: Op één en twee zie je niets meer.
aantal: Een vrouw is van de trap gegleden. Haar enkel.
gas: De keuken heb ik afgesloten.
veilig!: Ik sta bij de deur met de gastenlijst.
+buiten: Ik bel de kamers één voor één.
+opvang: Het restaurant hiernaast gaat open.
waarmee: Bij de voordeur, met de lijst.
= TS2 HW OVD PO AMB
- Wij gaan met de lijst de kamers langs.
* Enkel gebroken/BOT/SEH/3/40-60
1 Tachtig gasten, tachtig keer afgevinkt. Hij kreeg een week vrij.
2 Vier gasten hebben te veel rook binnen.
3 Kamer 212 stond niet op de lijst.

# vleesfabriek stof 1 v49 gehaast stil uur=5-22 groot=1/1/alert
@ bij de fabriek
> Er lekt ammoniak uit de koeling van onze slachterij. Er is een leiding afgebroken.
? Ammoniak lekt in slachterij
gebeurd: Een heftruck reed ertegenaan. Het spuit.
binnen!: De koelcel is leeg. Er was een schoonmaakploeg, die zijn eruit.
aantal!: Vier mensen kunnen hun ogen niet openhouden.
klachten!: Ze hoesten en één geeft over.
gas!: Je ruikt het tot op de weg. Het prikt in je neus.
veilig!: We staan boven de wind.
+buiten: Alles is leeg.
+opvang: We spoelen hun ogen met water.
waarmee: Bij de weegbrug.
= TS OVD PO AMB
- Er hangt een wolk. Wij gaan met pakken naar de kraan.
* Ogen en keel geprikkeld/ROOK/SEH/2/25-55
* Benauwd/LONG/SEH/2/25-55
1 De kraan ging dicht en de wolk trok weg over het weiland.
2 Het halve dorp zat een avond met de ramen dicht.
3 Een monteur ging terug voor zijn telefoon.

# zuurtank stof 1 m37 gehaast verkeer groot=1/1/alert
@ op de parkeerplaats voor vrachtwagens
> Ik sta naast een tankwagen en er druppelt iets uit dat gaten in het asfalt maakt!
? Tankwagen lekt bijtende stof
gebeurd: De chauffeur sliep. Ik heb hem wakker geklopt en nu is hij heel wit.
binnen!: Er staan nog twintig wagens. In de meeste ligt iemand te slapen.
aantal!: De chauffeur stapte erin. Zijn schoen is weg.
klachten!: Zijn voet brandt, zegt hij.
gas!: Er staat een oranje bord op met een 80. Het dampt.
veilig!: Ik sta er twintig meter vanaf.
+buiten: Goed, ik ga nog verder weg en klop op de cabines.
+opvang: Er is hier een kraan. We spoelen zijn voet.
waarmee: Bij de toiletten.
= TS OVD PO AMB
- Zuur. Wij vangen het op en zetten de boel af.
* Voet verbrand door zuur/BRAND/TRAUMA/2/35-60
1 Twintig chauffeurs kregen koffie en een nieuw plekje.
2 De voet is gered, het asfalt niet.
3 De wolk bereikte het tankstation.

# chloortrein stof 1 v42 kalm stil groot=1/1/alert
@ bij het spoor
> Met de treindienstleider. Een goederentrein heeft een lek in een ketelwagen. Er staan huizen naast.
? Lekkende ketelwagen op het spoor
gebeurd: Een machinist zag damp aan de derde wagen.
binnen!: In de trein zit alleen de machinist. Die loopt er al bij weg.
aantal!: Nog geen klachten bekend.
klachten: Nee.
gas!: Het is een giftig gas. Ik heb de papieren erbij.
veilig!: Ik zit in mijn post, dertig kilometer verder.
+buiten: Het treinverkeer ligt al stil.
waarmee: Op de post. De machinist wacht bij de overweg.
= TS OVD PO AMB
x rws
- Een klep lekt. Wij halen de eerste rij huizen leeg.
1 De klep zat na een uur dicht. Iedereen sliep in zijn eigen bed.
2 Tachtig huizen zaten een nacht in de sporthal.
3 Twaalf bewoners kregen te veel gas binnen.

# tankautobrand verkeer,brandgebouw 1 m33 paniek vuur terrein=snelweg
> Er staat een tankwagen in brand op de snelweg! De chauffeur rent met zijn jas in brand!
? Brandende tankwagen op snelweg
gebeurd!: Zijn remmen vlogen in de fik! Hij had nog net tijd om te stoppen!
aantal!: De chauffeur! Mensen rollen hem nu in een deken!
letsel!: Zijn rug en zijn armen!
aanspreekbaar!: Hij schreeuwt!
ademt: Ja!
rijbaan!: Alles staat stil, en we staan er veel te dicht op!
bekneld: Nee!
paal!: Drieënzestig, zoiets!
+afstand: We rennen allemaal terug! Laat de auto's staan!
+rustig: Ik tel mijn kinderen!
waarmee: Driehonderd meter terug!
= PO AMB
x rws
- De tank is heet. Hij mag niet dichterbij komen, en wij ook niet.
^ De wagen staat nu helemaal in brand. Er staan auto's omheen. => TS4 OVD AMB2 MMT
* Rug en armen verbrand/BRAND/TRAUMA/1/30-55
1 De tank bleef heel. De chauffeur is na drie maanden thuis.
2 Het wegdek smolt over honderd meter.
3 De tank scheurde open.

`);
