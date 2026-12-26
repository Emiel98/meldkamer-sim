/** Brand in en om het huis. */
import { lees } from './lees';

export const WONINGREEKS = lees(`
# kerstboom brandwoning 1 v43 paniek vuur maand=12-1
> De kerstboom staat in de fik! De gordijnen ook al!
? Kerstboom en gordijnen in brand
gebeurd: Er viel een kaarsje om! Het ging zo hard!
binnen!: Wij zijn eruit, alle vijf! De kat zit nog boven!
vuur!: In de woonkamer, het komt door het raam!
rook: Zwart!
gebouw!: Een hoekhuis, met buren aan één kant!
gas: Ja, we koken op gas!
+nietterug: Mijn dochter huilt om de kat! We gaan niet naar binnen!
+buiten: We staan op straat!
waarmee: Op de stoep, zonder schoenen!
= TS2 HW PO
- Woonkamer in brand. Wij gaan binnen zoeken naar de kat.
^ Het vuur zit in de muur van de buren. => TS3 AMB
< Het vuur zit nu ook bij de buren! Hun dak rookt!
1 De kat zat onder een bed en is boos op iedereen.
2 Het huis is uitgebrand, maar iedereen is er.
3 Twee huizen zijn verloren.

# kaarsje brandklein 1 v29 bang vuur uur=17-2
> Er is een kaars omgevallen en nu brandt de bank. Ik krijg hem niet uit.
? Bank in brand door een kaars
gebeurd: Ik was in slaap gevallen. Ik werd wakker van de hitte.
binnen!: Ik ben alleen. Ik sta in de gang.
vuur!: De bank, aan één kant. Het wordt snel groter.
rook!: Dik en geel, ik moet ervan hoesten.
gebouw: Een appartement op de tweede.
gas: Nee.
aantal: Alleen ik, en ik ben niet verbrand.
+buiten: Oké, ik trek de deur achter me dicht.
+nietterug: Nee, ik ga niet meer naar binnen.
waarmee: In het trappenhuis.
= TS PO
- De bank ligt op het balkon en is uit.
^ De hele kamer brandt en de ramen springen. => TS2 HW
< De ramen zijn gesprongen! De bovenburen hangen uit het raam!
1 Een bank en een muur, meer niet.
2 Het appartement moet worden leeggehaald.
3 Het vuur sloeg over naar de verdieping erboven.

# friet brandklein 1 m34 paniek vuur uur=16-22
> De frituurpan brandt! Ik heb er water op gegooid en toen ontplofte het!
? Frituurpan in brand, water erop gegooid
gebeurd: Een steekvlam tot aan het plafond!
binnen!: We staan allemaal in de tuin!
vuur!: Het aanrecht en de kastjes erboven!
aantal!: Ik heb mijn arm verbrand!
letsel: Rood en er komen blaren!
gebouw: Een rijtjeshuis!
gas: Het fornuis is op gas, ik kan er niet meer bij!
+nietterug: Nee, ik ga echt niet meer terug!
+afstand: We staan bij de schutting!
waarmee: In de achtertuin!
= TS
- Keuken in brand. De gaskraan is dicht.
~ Graag een ambulance voor een verbrande arm. => AMB
^ De vlammen zitten boven het plafond. => TS2 HW
* Arm verbrand/BRAND/SEH/3/32-36/blijft
1 De keuken is weg. Ze eten voorlopig brood.
2 De hele benedenverdieping is zwart.
3 Het huis is onbewoonbaar.

# strijkijzer brandklein 1 v51 bang vuur
> Ik kom net thuis en er komt rook uit het slaapkamerraam. Ik ben vergeten het strijkijzer uit te doen.
? Rook uit slaapkamer, strijkijzer vergeten
gebeurd: Ik was een halfuur weg, naar de winkel.
binnen!: Volgens mij niemand. Mijn zoon zou op school moeten zijn.
vuur!: Boven aan de voorkant. Ik zie oranje achter het gordijn.
rook: Grijs.
gebouw!: Een twee-onder-een-kap.
gas: Dat zit beneden, bij de voordeur.
zon: Ja, er liggen tien panelen.
+nietterug: Ik heb de sleutel in mijn hand. Goed, ik blijf buiten.
waarmee: In de voortuin met mijn boodschappen.
= TS PO
- De strijkplank en een kast branden. Er is niemand thuis.
^ Het vuur is door het dak en zit onder de zonnepanelen. => TS2 HW
< Er komen nu vlammen door de dakpannen!
1 Er was één kamer beschadigd. De zoon zat gewoon op school.
2 De bovenverdieping is verloren.
3 Ook het huis ernaast is afgebrand.

# wietzolder brandwoning 1 m56 gehaast vuur
> Er komt rook uit het dak van nummer zeven, maar daar woont volgens mij niemand.
? Rook uit het dak van een leeg huis
gebeurd: Het stinkt naar wiet, de hele straat. Het zoemt daar al maanden.
binnen!: Ik zie nooit iemand. Soms komt er 's nachts een busje.
vuur!: Op zolder, ik zie vlammen achter een afgeplakt raam.
gebouw!: Een tussenwoning. Ik woon er dus naast!
rook: Wit, heel veel.
gas: Dat weet ik niet. Er lopen wel rare kabels.
aantal: Niemand gewond.
+afstand: We gaan naar de overkant.
+buiten: Mijn vrouw en de hond zijn al buiten.
waarmee: Voor mijn eigen huis.
= TS2 HW PO
x net
- Volle kwekerij op zolder. De stroom staat er nog op.
^ Het dak stort in en het vuur gaat naar beide buren. => TS3 NH2
1 De kwekerij is weg en de buren konden dezelfde avond terug.
2 Ook de zolder van de buren is verbrand.
3 Drie huizen op rij zijn onbewoonbaar.

# rolstoelflat brandwoning 1 v72 bang vuur
@ in de flat
> Er is brand in mijn keuken. Ik zit in een rolstoel en ik kan niet naar buiten.
? Brand, bewoonster kan niet zelf naar buiten
gebeurd: De waterkoker vloog in brand. Nu brandt het kastje ook.
binnen!: Ik ben alleen. Ik zit op de slaapkamer.
vuur!: In de keuken, vlak naast de voordeur.
rook!: Het komt onder de deur door.
gebouw!: De zesde verdieping. De lift mag vast niet.
aantal: Alleen ik.
klachten: Ik heb het aan mijn longen.
+rustig: Ik doe mijn best, kind.
+blijf: Ja, blijf bij me. Ik heb natte handdoeken voor de deur gelegd.
waarmee: Op de slaapkamer, bij het raam.
= TS2 HW AMB PO
- Mevrouw is via het balkon opgehaald. De keuken is uit.
* Rook ingeademd/ROOK/SEH/2/70-74
1 Ze zwaaide vanuit de bak van de hoogwerker.
2 Ze ligt een week in het ziekenhuis met zere longen.
3 De rook was sneller dan de hulp.

# carport brandauto 1 m47 paniek vuur
> Onze auto staat in brand onder de carport! Hij hing aan de laadpaal!
? Elektrische auto in brand onder carport
gebeurd!: Ik hoorde gesis en toen een knal! Er spoten vlammen onder de auto uit!
vuur: De hele onderkant! De carport brandt al!
gebouw!: De carport zit tegen het huis!
binnen!: De kinderen liggen boven! Mijn vrouw haalt ze nu!
gas: Het is een elektrische! Er zit een grote accu in!
rook: Wit en grijs, het bijt!
aantal: Niemand gewond!
+afstand: We staan bij de overburen!
+buiten: Ze zijn eruit! Alle drie!
waarmee: Bij de overburen!
= TS PO
x berger
- Wij koelen de accu en houden het huis nat.
^ De voordeur en de dakgoot branden. => TS2 HW AMB
< Het huis brandt nu! De voordeur staat in brand!
1 De auto ligt in een bak met water. Het huis is alleen beroet.
2 De voorgevel is verbrand.
3 Het vuur kwam via de dakgoot op zolder.

# schuurtje brandbuiten 2 v36 gehaast vuur
> Het schuurtje achter in de tuin staat in brand. De heg begint ook al.
? Schuurtje en heg in brand
gebeurd: Er stonden accu's te laden van de fietsen.
vuur!: Het hele schuurtje. De heg vat steeds een stukje verder vlam.
gebouw!: De heg loopt langs vier tuinen, tot aan de huizen.
gas!: Er staat een gasfles van de barbecue in!
binnen: Nee, er is niemand in het schuurtje.
aantal: Niemand gewond.
+afstand: Goed, ik laat de tuinslang los.
waarmee: Op het terras.
= TS
- Schuurtje uitgebrand. De gasfles hebben wij gekoeld.
^ De heg brandt over de hele lengte en het vuur staat bij de serre. => TS2 PO prio1
< Het vuur is nu bij de serre van de buren!
1 Vier buren hebben nu uitzicht op elkaar.
2 Er zijn drie schuurtjes verbrand.
3 De serre en de keuken van de buren zijn verloren.

# caviahok brandklein 1 v38 paniek vuur
> De warmtelamp van de kuikentjes is gevallen! Het hok brandt, in de bijkeuken!
? Dierenhok in brand door warmtelamp
gebeurd: Het stro vatte meteen vlam!
binnen!: De kinderen zijn buiten! Mijn man staat te blussen met een pan!
vuur!: Het hok en de wasmanden!
gebouw: Een vrijstaand huis met een rieten kap!
rook: Veel, het hele huis stinkt!
gas: De ketel hangt er vlak boven!
aantal: Niemand!
+nietterug: Kom naar buiten, Mark! Hij komt!
+buiten: We staan bij de brievenbus!
waarmee: Op de oprit!
= TS PO
- Het hok is uit. Wij controleren de kap met een warmtecamera.
^ Er smeult iets onder het riet. Wij moeten de kap openmaken. => TS3 HW
< Er komt rook uit het riet! Het hele dak gaat er zo aan!
1 Alle kuikens leven nog. Ze zitten in de badkuip.
2 De bijkeuken is weg en de kap heeft een gat.
3 Het rieten dak brandde tot de grond toe af.

# bovenlicht brandwoning 1 m22 bang vuur uur=22-7
@ in het studentenhuis
> Er hangt overal rook en ik kan de trap niet af! Ik zit op zolder!
? Bewoner vast op zolder door rook
gebeurd: Ik werd wakker van gehoest. Ik zie de trap niet meer!
binnen!: Ik zit hier met mijn vriendin. Er wonen acht mensen in dit huis!
vuur!: Ergens beneden, bij de keuken!
rook!: Zwart, het komt langs de deur!
gebouw!: Drie verdiepingen, en wij zitten er nog boven! Er is een dakraam!
aantal: Wij hoesten allebei.
+rustig: Oké. Oké.
+blijf: Hang alsjeblieft niet op!
opvang: We schijnen met onze telefoon door het dakraam!
waarmee: Op zolder, met een T-shirt voor onze mond!
= TS2 HW OVD AMB PO
- Ladder staat bij het dakraam. De eerste twee zijn eruit.
^ Er blijken nog drie bewoners op de tweede te zitten. => TS3 AMB2
* Rook ingeademd/ROOK/SEH/2/20-24
* Rook ingeademd/ROOK/SEH/3/19-25/blijft
1 Alle acht staan buiten, in warme dekens.
2 Vier studenten liggen in het ziekenhuis. Het huis is weg.
3 Niet iedereen werd op tijd wakker.

# barbecuebalkon brandbuiten 2 v55 boos vuur uur=15-22 maand=4-9
@ bij de flat
> Mijn bovenbuurman heeft een barbecue op zijn balkon en nu brandt mijn zonnescherm!
? Zonnescherm in brand door vallende kooltjes
gebeurd: Er vallen gloeiende kolen naar beneden! Ik heb het zo vaak gezegd!
vuur!: Mijn zonnescherm en de stoelkussens!
gebouw!: Een flat van acht lagen. Ik zit op de vierde.
binnen!: Mijn moeder zit binnen, die is slecht ter been!
gas: Hij heeft zo'n gasbarbecue, boven!
aantal: Mijn haar is geschroeid.
+buiten: We gaan de gang op.
+afstand: Ja, de balkondeur is dicht.
waarmee: In de gang met mijn moeder.
= TS
- Zonnescherm uit. De barbecue boven hebben wij meegenomen.
^ Het vuur klimt langs de balkons omhoog. => TS2 HW prio1
< Het balkon boven mij brandt nu ook! En dat daarboven!
1 De buurman betaalt een nieuw scherm en mag niet meer barbecueën.
2 Drie balkons zijn verbrand.
3 Het vuur sloeg op de vijfde naar binnen.

# trapportaal brandwoning 1 v31 fluister vuur uur=22-6
@ in de portiekflat
> Iemand heeft de kinderwagens in het portiek aangestoken. Ik hoorde ze wegrennen.
? Brandstichting in het portiek
gebeurd: Ze lachten. Toen hoorde ik een aansteker en geknetter.
binnen!: Wij wonen op drie hoog, met een baby. We kunnen er niet uit.
vuur!: Onderaan de trap, bij de voordeur.
rook!: Het trekt als een schoorsteen omhoog!
gebouw!: Vier verdiepingen, acht gezinnen. Er is maar één trap.
aantal: Nog niemand, geloof ik.
signalement: Twee jongens met helmen op.
+rustig: De baby slaapt, daarom fluister ik.
+blijf: Ja. We staan op het balkon.
waarmee: Op het balkon, met een natte deken.
= TS2 HW PO
- Wij blussen de trap en halen mensen van de balkons.
^ Er staan mensen op vier hoog te springen om hulp. => HW2 AMB2 TS3
< Mijn buurvrouw hangt al over de rand! Schiet op!
1 Acht gezinnen, en niemand gewond. De trap is zwart.
2 Drie bewoners ademden te veel rook in.
3 Een bewoner sprong voordat de ladder er stond.

# kachelhout schoorsteen 1 m61 kalm vuur maand=10-3
> Het loeit in mijn schoorsteen, het lijkt wel een straaljager. De buurman ziet vonken.
? Schoorsteenbrand, vonken op het dak
gebeurd: Ik heb hem dit jaar niet laten vegen. Dom, ik weet het.
vuur!: In de pijp. De kachel zelf heb ik dichtgedaan.
gebouw!: Een oude boerderij, met een houten zolder.
binnen!: Mijn vrouw en ik. We staan al bij de deur.
rook: Op zolder ruik ik ook iets.
gas: Nee, wij hebben alleen hout.
aantal: Niemand gewond.
+buiten: We gaan naar de schuur.
+nietterug: Ik wilde nog zout in de kachel gooien. Goed, ik laat het.
waarmee: Bij de achterdeur.
= TS HW
- Wij vegen hem van boven leeg en controleren de muren.
^ Een balk op zolder brandt mee. => TS3
< Er komt rook tussen de dakpannen door!
1 De pijp is schoon. Hij beloofde elk jaar te vegen.
2 De zolder heeft waterschade.
3 De boerderij was niet meer te redden.

# meterkastbrand brandklein 1 v47 gehaast stil
> Er komen vonken uit de meterkast en het ruikt naar verbrand plastic!
? Vonken en rook uit de meterkast
gebeurd: Het licht flikkerde en toen hoorde ik geknetter.
vuur!: Ik zie een vlammetje achter het kastje!
gas!: De gasmeter hangt er vlak naast!
binnen!: Wij zijn met zijn drieën. We staan in de voortuin.
gebouw: Een appartement op de begane grond.
rook: Blauwig.
aantal: Niemand gewond.
+afstand: Ik raak niks aan.
+nietterug: Mijn man wilde de schakelaar omzetten. Nee dus.
waarmee: In de voortuin.
= TS PO
x net
- Hoofdzekering is eruit. De kast is verkoold.
^ Het vuur kruipt door de leidingkoker naar boven. => TS2 HW
1 Een nieuwe meterkast en één nacht zonder stroom.
2 De gang is uitgebrand.
3 Het vuur kwam twee verdiepingen hoger weer naar buiten.

# vuurkorf brandbuiten 2 m39 bang vuur uur=18-1 maand=5-10
> De vuurkorf is omgewaaid en nu brandt het kunstgras. Het smelt en het loopt maar door.
? Kunstgras in brand door vuurkorf
gebeurd: Ineens een windvlaag. Alles lag om.
vuur!: Vijf bij vijf meter. Het gaat naar de schutting.
gebouw!: De schutting staat tegen de garage van de buren.
aantal!: Mijn vriend heeft erop gestaan. Zijn schoenen plakken.
letsel: Zijn voet is rood.
gas: Nee.
binnen: Er zijn alleen mensen in de tuin.
+afstand: Iedereen het terras op!
waarmee: Bij de achterdeur.
= TS
- Het kunstgras is uit. Wij scheppen de resten weg.
^ De garage van de buren staat in brand en daar staat een auto in. => TS2 PO prio1
1 Een tuin om opnieuw in te richten.
2 De schutting en een garage zijn verbrand.
3 De garage brandde uit en het huis is beschadigd.

# matrasbrand brandwoning 1 v63 paniek vuur
> Mijn broer rookt in bed en nu komt er rook onder zijn deur vandaan! Hij doet niet open!
? Rook uit slaapkamer, man reageert niet
gebeurd: Hij is om negen uur gaan liggen. Ik ruik het tot in de keuken!
binnen!: Hij is binnen! De deur zit op slot!
vuur!: In zijn slaapkamer, achter in het huis!
rook!: Het komt onder de deur door, helemaal bruin!
gebouw: Een bungalow, alles gelijkvloers!
klachten: Hij slikt slaappillen!
leeftijd: Achtenzestig!
aantal: Alleen hij!
+nietterug: Ik wilde de deur intrappen! Goed, ik ga naar buiten!
+opvang: Ik zet het hek open!
waarmee: Voor het huis!
= TS2 AMB PO
- Meneer is via het raam naar buiten gehaald. Hij ademt.
^ Hij ademt niet meer. Wij reanimeren op het gras. => AMB2 slechter:Reanimatie na rookvergiftiging
< Het raam is zwart van binnen! Ik hoor hem niet meer!
* Veel rook ingeademd/ROOK/IC/1/66-70
1 Hij kwam bij en vroeg om een sigaret. Die kreeg hij niet.
2 Hij ligt aan de beademing, maar het gaat vooruit.
3 Hij werd te laat gevonden.

# afzuigkapje brandklein 1 m27 kalm vuur uur=16-22
> Hoi, onze afzuigkap brandt. Ik heb de stroom eraf gehaald, maar er zitten nog vlammen in.
? Afzuigkap in brand
gebeurd: We waren aan het flamberen. Dat ging niet zoals op het filmpje.
vuur!: In de kap, het gaat de pijp in.
binnen!: We zijn met zes man, iedereen staat op het balkon.
gebouw!: Een appartement op de derde, met nog twee lagen erboven.
rook: Vettig, bruin.
gas: Inductie, dus nee.
aantal: Alleen een wenkbrauw.
+buiten: Oké, we lopen naar beneden.
+nietterug: Nee, ik laat de biefstuk liggen.
waarmee: In de gang.
= TS PO
- De kap is van de muur en uit.
^ De brand zit in de schacht en komt op de vijfde naar buiten. => TS2 HW
1 Er is een kap minder en een verhaal meer.
2 Drie appartementen hebben rookschade.
3 Het vuur bereikte het dak.

# zolderlamp brandwoning 1 v49 gehaast vuur
> Onze zolder brandt! Er vallen gloeiende stukjes op straat!
? Zolderbrand in rijtjeshuis
gebeurd: Er hing een bouwlamp tegen het isolatiemateriaal. Mijn man was aan het verbouwen.
binnen!: Iedereen is eruit. Vier man en een schildpad.
vuur!: Over de hele zolder. De dakpannen springen kapot!
gebouw!: Een rij van acht. Wij zitten in het midden!
rook: Geel en dik.
gas: De ketel hangt op zolder!
aantal: Niemand gewond.
+afstand: De hele straat staat al buiten.
+nietterug: Mijn man wil zijn gereedschap. Nee.
waarmee: Bij de overburen.
= TS2 HW OVD PO
x net
- Zolder volledig in brand. Wij maken een stoplijn bij de buren.
^ Het vuur is over de muur heen. Nu branden er drie daken. => TS4 HW2
< Het dak van de buren begint nu ook!
1 Eén zolder is weg, zeven huizen zijn gered.
2 Drie zolders zijn verbrand.
3 De halve rij is onbewoonbaar.

# verhuisdoos brandklein 1 v33 bang vuur
> We zijn vandaag verhuisd en nu brandt er een stapel dozen op de kookplaat!
? Verhuisdozen in brand op kookplaat
gebeurd: Iemand stootte de knop aan. We zagen het pas toen het rookte.
vuur!: De dozen en het keukenkastje erboven.
binnen!: Alleen mijn vriend en ik. Hij slaat erop met een kleed!
gebouw: Een bovenwoning, alleen een smalle trap.
rook!: Het hele huis staat vol!
gas: Het is keramisch.
aantal: Hij hoest heel erg.
+buiten: Kom nou, Bram! We gaan!
+nietterug: Al onze spullen staan er. Oké.
waarmee: Op de trap.
= TS PO
- De dozen zijn uit. Er zat vooral serviesgoed in.
~ Graag een ambulance voor een man die rook heeft ingeademd. => AMB
^ Het vuur zit in de kap van de keuken en gaat het dak in. => TS2 HW
* Rook ingeademd/ROOK/SEH/3/30-36/blijft
1 Ze slapen bij haar ouders. De borden zijn nog heel.
2 De keuken en de helft van de spullen zijn weg.
3 Alles wat ze hadden, is verbrand.

# caravanstalling schuur 1 m53 gehaast vuur
@ in het buitengebied
> Er staat een loods in brand waar caravans in staan! Tientallen!
? Loods met caravans in brand
gebeurd: Het begon achterin. Je hoort de ene knal na de andere.
gas!: In elke caravan zit een gasfles! Of twee!
vuur!: Het komt al door het dak!
gebouw!: Een grote loods van golfplaat. Asbest, ben ik bang.
binnen!: Er is niemand. De eigenaar woont ernaast.
rook: Pikzwart, het gaat richting het dorp.
aantal: Geen gewonden.
+afstand: Ik sta honderd meter weg en ik voel de hitte.
waarmee: Op de weg, bij mijn trekker.
= TS2 OVD PO
x gemeente
- Wij blijven op afstand vanwege de gasflessen.
^ Er vliegen brandende stukken over de weg, tot op een rieten dak. => TS4 HW
1 Vijftig caravans zijn weg. Het dorp hield de ramen dicht.
2 Er lag asbest tot in de volgende straat.
3 Ook de woning ernaast is afgebrand.

# snoeiafval brandbuiten 3 m70 kalm wind
> Goedemiddag, mijn buurman staat een hele berg takken te verbranden. Mag dat zomaar?
? Man verbrandt snoeiafval in zijn tuin
gebeurd: Al sinds vanmorgen. Mijn was ruikt nu naar rookworst.
vuur!: Een berg van twee meter, op zijn eigen gras.
gebouw!: Er staat een schuur een meter of vijf ernaast.
rook: Wit en veel. Het hangt in de straat.
gas: Nee.
binnen: Nee, hij staat er zelf bij met een hark.
aantal: Niemand gewond.
+afstand: Ik kijk vanuit het raam.
waarmee: Thuis, achter het raam.
= TS
- Vuur gedoofd. Wij hebben uitgelegd dat dit niet mag.
^ De wind trekt aan en de schuur vat vlam. => TS2 PO prio1
1 De buurman brengt de rest naar de milieustraat.
2 De schuur is zwartgeblakerd.
3 De schuur brandde af, met zijn eigen auto erin.
`);
