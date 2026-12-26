/** Brandweer: buiten, voertuigen, natuur, gevaarlijke stoffen, redding en dieren. */
import { lees } from './lees';

export const REDDINGREEKS = lees(`
# hooiwagen brandauto 1 m45 gehaast vuur maand=6-10
@ op de weg
> Mijn hooiwagen staat in brand! Ik rijd nog, ik wil weg bij de huizen!
? Hooiwagen achter trekker in brand
gebeurd: Er sloeg een vonk van de rem. Het hooi ging als een fakkel.
vuur!: De hele aanhanger! De wind blaast het naar voren!
gebouw!: Ik ben net het dorp uit. Links staat een schuur met rieten dak.
rijbaan!: Er valt brandend hooi op de weg achter mij!
aantal: Alleen ik.
+afstand: Ik koppel hem los en rijd de trekker weg!
waarmee: In de cabine van mijn trekker.
= TS PO
- Wij trekken het hooi uit elkaar op het weiland.
^ De berm en een rij bomen branden mee over honderd meter. => TS2
1 De trekker is gered. Het hooi niet.
2 Er ligt een zwarte streep van driehonderd meter langs de weg.
3 De schuur met het rieten dak is verloren.

# vrachtaccu brandauto 1 v40 gehaast verkeer
@ langs de weg
> Mijn vrachtwagen rookt en ik vervoer gevaarlijke spullen. Er staan oranje borden op.
? Vrachtwagen met gevaarlijke lading rookt
gebeurd: De remmen zijn vastgelopen. Er komt vuur bij de achterwielen.
gas!: Verf en verdunner. Vierhonderd vaten.
vuur!: Alleen de banden, nu nog.
gebouw!: Ik sta honderd meter van een tankstation.
rijbaan: Ik sta op de vluchtstrook.
binnen: Ik ben eruit, met mijn papieren.
aantal: Niemand gewond.
+afstand: Ik houd het verkeer tegen met mijn driehoek.
waarmee: Achter de vangrail.
= TS PO
x berger
- De banden zijn uit. De vaten zijn nog koel.
^ De vaten beginnen te ploffen. Er staat een vlam van twintig meter. => TS2 OVD NH2
1 De lading bleef heel. De weg was een uur dicht.
2 De wagen brandde uit en de weg moet opnieuw worden gemaakt.
3 De explosie sloeg de ramen van het tankstation eruit.

# pannenkoek brandauto 1 m33 bang vuur uur=10-22
@ op het evenemententerrein
> Een foodtruck staat in brand en er staat een hele rij mensen voor!
? Foodtruck in brand bij evenement
gebeurd: De frituur vloog in de fik en de kok sprong eruit!
gas!: Twee grote flessen aan de achterkant!
vuur!: Alles wat van binnen zit!
aantal!: De kok heeft zijn handen verbrand.
gebouw: Er staan aan twee kanten andere wagens.
binnen: Er staat niemand meer in.
+afstand: Iedereen achteruit! Laat je pannenkoek staan!
waarmee: Bij het podium.
= TS PO
- Truck uitgebrand. De flessen hebben wij gekoeld.
~ Graag een ambulance voor de kok. => AMB
^ De tent ernaast brandt en het plein staat nog vol. => TS2 NH3
* Handen verbrand/BRAND/SEH/2/25-45
1 De kok bakte een maand later alweer, in een nieuwe wagen.
2 Drie wagens zijn verloren.
3 Een gasfles ontplofte tussen het publiek.

# motorboot brandbuiten 2 v48 gehaast water uur=9-22 maand=4-10
@ bij de jachthaven
> Er brandt een sloep in de jachthaven en hij drijft los rond!
? Brandende sloep drijft rond in jachthaven
gebeurd: Hij was net getankt. Boem, en de touwen brandden door.
vuur!: De hele sloep! Hij draait nu richting steiger B!
binnen!: Er zat een man op, die is in het water gesprongen. Hij is op de kant.
gas!: Er zitten overal gasflessen en benzinetanks in die boten!
aantal: Die man heeft alleen natte kleren.
rook: Zwart.
+afstand: Iedereen van de steiger af!
waarmee: Bij het havenkantoor.
= TS
- De sloep ligt vast aan een ketting en wordt geblust.
^ Er branden drie jachten. De bewoners van de woonboten moeten eraf. => TS2 WO PO prio1
1 Eén sloep gezonken. De eigenaar is geholpen aan droge sokken.
2 Drie boten zijn verloren.
3 De hele steiger is afgebrand.

# heidevuur brandnatuur 1 m31 bang wind uur=9-22 maand=4-10 terrein=natuur
@ bij het bos
> We zijn aan het wandelen en er komt een rookwolk op ons af! We ruiken vuur!
? Bosbrand nadert wandelaars
gebeurd!: Het knettert en er rennen reeën voorbij!
vuur!: Over de hele breedte! De toppen van de bomen branden!
binnen!: Wij zijn met een groep van twaalf! Er zijn meer wandelaars!
gebouw: Er is een camping, een kilometer verderop!
aantal: Nog niemand gewond!
vlucht: We lopen terug naar de parkeerplaats!
+afstand: Ja, we gaan van de rook af!
waarmee: Op het pad met de blauwe paaltjes!
= TS2 OVD
- De wandelaars zijn eruit. Wij stoppen het vuur bij het brandpad.
^ Het vuur is over het brandpad. De camping moet leeg. => TS4 NH2
< De rook is overal! Wij weten niet meer waar het pad is!
1 Twee hectare verbrand. Alle wandelaars zijn thuis.
2 De camping is een nacht ontruimd geweest.
3 Het bos brandde drie dagen.

# duinzand brandnatuur 2 v36 kalm wind uur=9-23 maand=4-10
@ bij het natuurgebied
> Hallo, er brandt iets in het natuurgebied. Er hebben mensen gekampeerd, denk ik.
? Brand in natuurgebied bij kampeerplek
gebeurd: Er ligt een tentje en een kampvuur dat niet uit is.
vuur!: Een stuk zo groot als een tennisveld. Lage vlammen.
binnen!: Ik zie niemand bij het tentje. Ik heb geroepen.
gebouw: Nee, alleen bos en gras.
rook: Wit.
aantal: Ik zie geen gewonden.
+afstand: Ik loop niet verder.
waarmee: Bij het hek.
= TS
- Vuur omsingeld. Het tentje is leeg.
^ Het zand ligt vol droge wortels. Het vuur duikt overal weer op. => TS3 prio1
1 Er is een veldje zwart. De kampeerders kregen een boete.
2 Er is drie hectare verbrand.
3 Het vuur smeulde ondergronds en kwam de volgende dag terug.

# gaskachel co 1 v66 verward stil maand=10-3
> Mijn zus en ik zijn zo raar moe. En de kanarie ligt onderin zijn kooi.
? Twee vrouwen erg moe, dode kanarie
gebeurd: We hadden de oude kachel weer aangezet. Lekker warm.
gas!: Ik ruik niets. De vlammetjes zijn wel oranje.
binnen!: Mijn zus slaapt op de bank. Ik krijg haar niet goed wakker.
klachten!: Hoofdpijn. En ik zie dubbel.
ademt: Ja, ze snurkt.
aantal: Wij tweeën.
+buiten: In mijn nachtjapon? Goed, ik trek aan haar arm.
waarmee: In de stoel.
= TS AMB
- Heel veel koolmonoxide. Beide dames zijn buiten.
* Koolmonoxide, suf/INTOX/SEH/1/64-72
* Koolmonoxide, hoofdpijn/INTOX/SEH/3/64-70/blijft
1 Allebei gered. Er hangt nu een melder, en er is een nieuwe kanarie.
2 Haar zus lag twee dagen aan de zuurstof.
3 Haar zus werd niet meer wakker.

# vorkheftruck co 1 m29 bang straat uur=6-22
@ in het koelhuis
> Er vallen hier mensen om in de koelcel. Eerst één en nu nog twee.
? Drie collega's onwel in koelcel
gebeurd: We werken met een heftruck op gas en de deur is dicht vanwege de kou.
gas!: Dat gas ruik je niet, zegt mijn baas. Koolmonoxide.
binnen!: Er zijn er nog vier binnen. De deur staat nu open.
klachten!: Misselijk en hoofdpijn. Eentje geeft over.
aantal: Drie op de grond, vier duizelig.
ademt: Ja, allemaal.
+buiten: We slepen ze naar het laadplein!
+nietterug: Niemand meer naar binnen!
waarmee: Op het laadplein.
= TS AMB
- Alle deuren open. Wij meten nog steeds hoge waarden.
^ Er blijken nog twee man achter in de cel te liggen. => AMB2 TS2
* Koolmonoxide, buiten kennis/INTOX/SEH/1/22-50
* Koolmonoxide, misselijk/INTOX/SEH/3/20-55/blijft
1 Zeven mensen nagekeken, allemaal weer beter.
2 Drie collega's lagen een nacht in het ziekenhuis.
3 Twee mannen werden te laat uit de cel gehaald.

# putdeksel gas 1 v39 bang straat
@ op straat
> Er is een putdeksel de lucht in gevlogen! Het stinkt hier naar gas!
? Putdeksel weggeslagen, gaslucht op straat
gebeurd: Er was een knal en toen lag dat ding op een auto!
gas!: Ja, heel sterk! Het komt uit het riool!
vuur!: Ik zag een blauwe vlam, heel even!
binnen!: Er is een kinderopvang op de hoek! Er zitten kinderen binnen!
gebouw: Winkels aan twee kanten!
aantal: Een man heeft last van zijn oren.
+afstand: We gaan allemaal naar de overkant!
waarmee: Voor de bakker.
= TS PO
x net gemeente
- Wij meten in alle putten. De opvang gaat naar buiten.
^ Er ging een tweede deksel. Het gas loopt onder de hele straat. => TS2 OVD NH2
1 Een lekke leiding onder de weg. De kinderen vonden het een feest.
2 De straat was twee dagen dicht.
3 Er ontplofte een kelder.

# lpgtank gas 1 m43 gehaast straat
@ bij het tankstation
> Een auto is weggereden met de slang er nog in. Nu spuit er gas uit onze pomp!
? Gas spuit uit pomp bij tankstation
gebeurd: De slang brak af. Het is een witte wolk.
gas!: Autogas, uit de grote tank.
vuur!: Nog niet. Er staan zes auto's met een warme motor.
binnen!: Er zijn klanten in de winkel, een man of tien.
gebouw: Er staan flats aan de overkant.
aantal: Niemand gewond.
voertuig: Een groene auto, hij stopte honderd meter verder.
+afstand: Ik heb de noodknop ingedrukt en iedereen loopt weg.
waarmee: Bij de rotonde.
= TS PO
- De afsluiter is dicht. Wij wachten tot de wolk weg is.
^ De afsluiter hapert. De wolk gaat naar de flats. => TS2 OVD NH3
1 De bestuurder kreeg een rekening en een rood hoofd.
2 De flats zijn twee uur ontruimd geweest.
3 De wolk vatte vlam bij de weg.

# kwik stof 3 v50 bang stil uur=8-22
> Er is een oude barometer gevallen en nu rollen er overal zilveren bolletjes.
? Kwik op de vloer uit een oude barometer
gebeurd: Hij was van mijn opa. Hij viel zo van de spijker.
gas!: Het is kwik. Het zit tussen de planken.
binnen!: Mijn kleinzoon van drie heeft ermee gespeeld.
aantal!: Alleen hij heeft eraan gezeten. Hij is niet ziek.
klachten: Nee, hij vindt het prachtig.
gebouw: Een gewone woonkamer, met houten vloer.
+afstand: We zitten nu in de keuken met de deur dicht.
+buiten: We zetten de ramen open.
waarmee: In de keuken.
= TS
- Wij ruimen het op met een speciale zuiger.
1 Alles is weg. De kleinzoon mocht in de brandweerauto.
2 De vloer moest eruit.
3 De hele familie liep rond met kwik onder de schoenen.

# zwavel stof 1 m38 paniek straat uur=6-20
@ in de fabriek
> Er is iemand zuur over zich heen gekregen! Hij schreeuwt!
? Man onder het zuur in fabriek
gebeurd: Er sprong een leiding boven zijn hoofd!
gas!: Zwavelzuur! Het dampt nog steeds!
aantal!: Alleen hij! Een ander kreeg spetters op zijn schoen!
letsel!: Zijn nek en zijn schouders! Zijn trui valt uit elkaar!
aanspreekbaar: Ja, hij gilt!
leeftijd: Drieëndertig!
binnen: De hal is leeg, iedereen staat buiten!
+buiten: Hij staat onder de nooddouche!
+afstand: Niemand gaat meer die hal in!
waarmee: Bij de douche!
= TS OVD AMB PO
- Leiding afgesloten. Wij spoelen hem nog tien minuten.
* Brandwonden door zuur/BRAND/TRAUMA/1/31-35
1 Door de douche viel de schade mee. Hij houdt een litteken in zijn nek.
2 Hij ligt weken in het brandwondencentrum.
3 Er werd te kort gespoeld. Zijn wonden zijn heel diep.

# mestlucht stof 1 v49 paniek wind uur=6-21
@ op de boerderij
> Mijn man is onwel geworden in de mestkelder! Mijn zoon wilde hem halen en ligt er nu ook!
? Twee mannen onwel in mestkelder
gebeurd: Ze waren aan het mixen! Dat gas zie je niet!
gas!: Mestgas! Ik ruik rotte eieren!
aantal!: Twee! Allebei beneden!
aanspreekbaar!: Nee! Ze liggen stil!
ademt: Ik kan het niet zien!
binnen: Ze liggen onderaan de ladder!
leeftijd: Zesenvijftig en tweeëntwintig!
+afstand: Ik wil erin! Nee. Nee, ik blijf boven!
+opvang: De poort is open, de hond zit vast!
waarmee: Boven aan het luik!
= TS OVD AMB PO
- Met ademlucht naar beneden. Eerste slachtoffer is boven.
^ Allebei hebben zij geen hartslag. Wij reanimeren er twee. => AMB2 TS2 slechter:Reanimatie na mestgas
* Mestgas ingeademd/INTOX/IC/1/54-58
* Mestgas ingeademd/INTOX/SEH/2/21-24
1 Vader en zoon liggen naast elkaar op zaal. Ze maken alweer ruzie over de mixer.
2 De zoon is thuis, de vader ligt nog aan de beademing.
3 Er kon niemand meer worden gered.

# instorting beklemd 1 m40 paniek straat
@ in de binnenstad
> De voorgevel van een huis is naar beneden gekomen! Er lag een terras onder!
? Gevel ingestort op straat
gebeurd!: Ze waren het pand aan het strippen! Eerst wat gruis en toen alles!
aantal!: Ik zie twee mensen onder de stenen! Een vrouw roept!
bekneld!: Ja! Haar benen zitten eronder!
aanspreekbaar: Zij wel! Die andere hoor ik niet!
gas: Ik hoor iets sissen!
binnen: Er waren bouwvakkers boven!
+afstand: Weg daar! Er hangt nog een stuk los!
+opvang: We maken ruimte op straat!
waarmee: Aan de overkant!
= HV TS AMB PO
- Wij stutten eerst de rest. Er wordt met de hand gegraven.
^ Er komt nog een stuk muur naar beneden. Er zijn meer slachtoffers. => HW TS2 AMB3
* Benen bekneld geweest/TRAUMA/TRAUMA/1/25-55
* Hoofdwond en gebroken arm/TRAUMA/TRAUMA/2/20-60
1 Er zijn twee mensen levend onder het puin vandaan gehaald.
2 Eén slachtoffer is geopereerd en kan voorlopig niet lopen.
3 Eén van de gasten van het terras overleefde het niet.

# vloerzak beklemd 1 v35 bang stil uur=14-2
> De vloer is ingezakt tijdens het feestje! Er zijn mensen een verdieping naar beneden gevallen!
? Vloer ingestort tijdens feest
gebeurd: We waren met zijn allen aan het springen. Er klonk gekraak.
aantal!: Zes of zeven zijn gevallen! Twee zitten er vast onder de balken!
bekneld!: Ja, onder een balk en een koelkast!
aanspreekbaar: Ze praten allemaal!
letsel: Een been, een arm, veel schrammen.
gebouw!: Oud huis, de rest van de vloer hangt schuin.
gas: De keuken was hierboven. Ik ruik nog niets.
+afstand: We staan op de trap, niemand beweegt.
+buiten: We gaan één voor één naar buiten.
waarmee: Op de trap.
= HV TS AMB PO
- Vloer gestut. Wij tillen de balk nu op.
* Been gebroken/BOT/SEH/2/20-40
* Pols gebroken/BOT/SEH/3/20-40/blijft
1 Er is één gebroken been. Dansen doen ze voortaan in de kroeg.
2 Drie gasten zijn geopereerd.
3 De rest van de vloer kwam ook naar beneden.

# liftschacht lift 1 m44 gehaast straat uur=7-20
@ in het flatgebouw
> Een monteur is in de liftschacht gevallen. Hij hangt aan zijn lijn.
? Monteur hangt in liftschacht
gebeurd: Hij stapte mis. Zijn lijn heeft hem opgevangen.
aanspreekbaar!: Ja. Hij zegt dat zijn benen gevoelloos worden.
gebouw!: Tussen de negende en de achtste. De lift staat eronder.
letsel: Zijn schouder doet pijn.
leeftijd: Eenendertig.
bekneld!: De lijn snijdt in zijn benen, hij kan zich niet optrekken.
ademt: Ja.
+rustig: Ik praat met hem door het luik.
+opvang: De huismeester houdt de voordeur open.
waarmee: Bij het luik op de negende.
= TS
- Hij is binnen, via het luik op de negende.
~ Hij hing te lang in zijn gordel. Graag een ambulance. => AMB
* Te lang in gordel gehangen/TRAUMA/SEH/2/29-33
1 Hij had alleen een pijnlijke schouder en een goed verhaal.
2 Hij ligt een paar dagen in het ziekenhuis.
3 Hij raakte buiten kennis in zijn gordel.

# handschoen beklemd 2 v29 bang straat
@ in de sportschool
> Mijn vriend zit met zijn vinger vast in een apparaat. Hij wordt helemaal paars.
? Vinger vast in fitnessapparaat
gebeurd: Hij wilde het gewicht verzetten. Nu zit zijn ring klem.
bekneld!: Ja, tussen twee platen van tachtig kilo.
letsel!: Zijn vinger is paars en dik.
aanspreekbaar: Ja, hij is wit en stil.
leeftijd: Tweeëndertig.
ademt: Ja.
+rustig: Hij zit op de grond en ik houd zijn andere hand vast.
+nietbewegen: We trekken nergens meer aan.
waarmee: Bij de spiegels.
= HV TS AMB
- De platen zijn eraf. De ring knippen wij door.
* Vinger gekneusd, ring vast/WOND/SEH/3/30-34/blijft
1 De ring is stuk. Ze gaan samen een nieuwe uitzoeken.
2 Zijn vinger is gebroken.
3 Zijn vinger kreeg te lang geen bloed.

# ventilatie dier 3 v58 bang stil
> Er zit een eekhoorn in mijn ventilatiekanaal en hij kan niet voor- of achteruit.
? Eekhoorn vast in ventilatiekanaal
gebeurd: Ik hoor hem krabben. Hij piept zo zielig.
aantal!: Eentje. Ik zie zijn staart.
letsel: Volgens mij niet.
gebouw: Het rooster zit in de badkamer, vlak onder het plafond.
+afstand: Ik heb handschoenen aan, maar ik laat hem zitten.
waarmee: Op de rand van het bad.
= TS
x dier
- Het kanaal is los. Hij schoot er zo uit, langs ons heen.
1 De eekhoorn zit weer in de boom en mevrouw laat het rooster dichtmaken.
2 Hij zat eerst nog een uur achter de wasmachine.
3 Hij haalde het niet.

# eendjes dier 3 v31 kalm water uur=7-21 maand=4-7
@ op straat
> Hoi, er zijn acht eendjes in een straatput gevallen. De moeder loopt er kwakend omheen.
? Eendjes in straatput
gebeurd: Ze liepen er één voor één in, echt waar.
aantal!: Acht. Of zeven, ze blijven niet stil zitten.
rijbaan!: Het is midden op straat. Ik houd de auto's tegen.
letsel: Ze piepen allemaal nog.
+afstand: Ik til dat rooster niet op, dat is loodzwaar.
waarmee: Naast de put, met mijn fiets dwars.
= TS
- Rooster eraf. Wij vissen ze eruit met een schepnet.
1 Acht eendjes en een moeder die zonder dankjewel wegliep.
2 Zeven waren er snel uit. De achtste kwam drie putten verder boven.
3 De put liep vol voordat er iemand was.

# hertengewei dier 3 m55 kalm wind terrein=natuur
@ in het bos
> Goedemiddag, er zit een hert vast met zijn gewei in een schommel.
? Hert vast in touwen van schommel
gebeurd: Hij draait steeds rondjes en het touw wordt steeds korter.
aantal!: Eén. Een grote, met een enorm gewei.
letsel!: Zijn nek bloedt een beetje van het touw.
+afstand: Ik blijf achter een boom staan. Hij is niet blij.
dader: Nee, dit deed hij zelf.
waarmee: Bij de speelplek in het bos.
= TS
x dier
- De dierenarts geeft hem iets om te slapen. Wij knippen het touw door.
1 Het hert liep weg met een stukje schommel als ketting.
2 De halve speeltuin moest worden gesloopt.
3 Hij was te uitgeput om nog op te staan.

# slangkeuken dier 2 v42 paniek stil
> Er ligt een slang in mijn keuken! Hij is zo lang als mijn arm! Langer!
? Slang in de keuken
gebeurd: Ik trok de la open en hij keek mij aan!
aantal!: Eén! Is dat niet genoeg?
signalement!: Geel met wit! En hij steekt zijn tong uit!
binnen!: Mijn zoontje zit op de aanrecht!
letsel: Hij heeft niet gebeten!
+afstand: Ik sta op een stoel!
+rustig: Ik ben niet rustig!
waarmee: In de keuken, op een stoel!
= TS
x dier
- Het is een ongevaarlijke wurgslang. Hij zit in een kussensloop.
1 Hij bleek van de bovenbuurman. Die zocht hem al twee weken.
2 Hij kroop eerst nog achter de vaatwasser.
3 De slang verdween in de spouwmuur.

# bijenvolk dier 2 m61 gehaast straat uur=9-20 maand=5-8
@ bij het terras
> Er is een hele wolk bijen op een terras neergestreken! Mensen worden gestoken!
? Bijenzwerm op vol terras
gebeurd: Ze hangen aan een parasol, met duizenden tegelijk.
aantal!: Vier mensen gestoken. Eén vrouw is allergisch, zegt ze.
klachten!: Ze heeft haar spuit al gebruikt.
letsel: Haar arm is dik.
binnen: Iedereen zit nu in het café.
+afstand: Niemand slaat er meer naar.
waarmee: Achter het raam van het café.
= TS
x dier
- De imker schudt ze in een korf. Wij houden de mensen binnen.
~ De allergische vrouw voelt zich niet goed. Graag een ambulance. => AMB
* Allergisch voor bijen/ALLERG/SEH/2/30-50
1 De bijen hebben een nieuw huis. Het terras gaf een rondje.
2 Twee gasten moesten naar het ziekenhuis.
3 De vrouw kreeg te laat hulp.

# dakpaniek brandbuiten 3 v27 kalm stil uur=18-2
@ op straat
> Hoi, er staat een lantaarnpaal te roken en af en toe komt er een vlammetje uit.
? Lantaarnpaal rookt
gebeurd: Er heeft een auto tegenaan gereden, denk ik. Er zit een deuk in.
vuur!: Onderin, achter het klepje.
rijbaan: De auto's kunnen erlangs.
gebouw!: Hij staat naast een houten schuurtje.
gas: Nee.
aantal: Niemand gewond.
+afstand: Ik blijf er een eind vandaan.
waarmee: Aan de overkant, met mijn hond.
= TS
x net
- Stroom eraf en klepje dicht. De paal staat scheef.
1 De paal is vervangen voordat het weer donker werd.
2 De hele straat zat een avond zonder licht.
3 Het schuurtje is verbrand.

# waterbed wateroverlast 3 m30 verward stil
> Mijn waterbed is geknapt en ik woon op drie hoog. De buren staan al op de stoep.
? Waterbed gesprongen op derde verdieping
gebeurd: De kat. Het was de kat.
gebouw!: Drie hoog. Het loopt door het plafond van twee en één.
gas!: Er zit water in de lamp van de benedenbuurvrouw.
binnen: Iedereen is wakker. Zeker.
aantal: Niemand gewond. De kat zit op de kast.
+rustig: Ik ben kalm. Mijn buren niet.
+afstand: We raken de lampen niet aan.
waarmee: In de slaapkamer, op blote voeten.
= TS
- Negenhonderd liter. Wij zuigen het op en halen de stroom eraf.
1 De buren kregen taart. De kat kreeg niets.
2 Drie plafonds moeten worden vervangen.
3 Bij de buren kwam het plafond naar beneden.

# riool wateroverlast 2 v44 boos water weer
@ in de straat
> Het rioolwater komt door onze wc omhoog! Het staat in de hele gang!
? Rioolwater stroomt woningen in
gebeurd: Het regent al uren en de put op straat borrelt!
gebouw!: Benedenwoningen, een rij van tien. Iedereen heeft het!
binnen!: Bij nummer vier woont een vrouw op bed, die kan niet weg!
gas: Nee, het stinkt alleen naar, nou ja.
aantal: Niemand gewond.
+buiten: We staan op de trap van de bovenburen.
waarmee: Op de trap.
= TS
x gemeente
- Pomp loopt. De vrouw is naar boven gedragen.
^ Het water stijgt en er staat een schakelkast in. => TS2
1 De gang stinkt nog een week.
2 Tien woningen moeten worden schoongemaakt.
3 Het water stond tot de stopcontacten.

# dakloos storm 2 m48 gehaast wind weer=storm
@ in de winkelstraat
> Het uithangbord van de drogist hangt aan één schroef! Hij zwaait over de stoep!
? Zwaar uithangbord hangt los in de wind
gebeurd: Eén windvlaag en de helft was los.
rijbaan!: Er lopen hier de hele tijd mensen onderdoor!
gebouw!: Op de tweede verdieping, een meter of zes hoog.
aantal: Nog niemand geraakt.
+afstand: Ik zet mijn eigen fiets ervoor en roep iedereen weg.
waarmee: In de deuropening van de bakker.
= TS
- Bord is eraf. Wij lopen meteen de rest van de gevel na.
^ Er is een vrouw geraakt door een stuk van de gevel. => PO AMB prio1
1 Het bord ligt in de winkel, naast de aanbiedingen.
2 Een auto heeft een nieuw dak nodig.
3 Een voorbijganger raakte zwaargewond.

# trampolinedak storm 2 v33 bang wind weer=storm
> Er is een trampoline tegen onze ramen gewaaid! Hij hangt nu in de stroomdraden!
? Trampoline in de stroomdraden
gebeurd: Hij kwam over drie tuinen heen! Hij is niet eens van ons!
gas!: Er springen vonken af!
binnen!: Wij zitten achter, met twee kinderen. De voorruit is stuk.
rijbaan: Er ligt een draad over de stoep.
aantal: Niemand gewond. Alleen glas.
+afstand: We blijven uit de buurt van die draad.
+buiten: We gaan achterom.
waarmee: In de keuken.
= TS PO
x net
- Stroom eraf. Wij zagen hem in stukken.
1 De eigenaar kwam hem halen, in delen.
2 Tweehonderd huizen zaten een nacht zonder stroom.
3 Een voorbijganger raakte de draad aan.

# caisson water 1 v29 paniek water
@ bij de brug
> Er is iemand van de brug gevallen! Hij stond foto's te maken!
? Man van brug in het water gevallen
gebeurd!: Hij stapte achteruit en ging zo over de rand!
aantal!: Alleen hij!
aanspreekbaar!: Hij kwam één keer boven en hij hoestte!
signalement: Een blauwe rugzak! Die drijft daar nog!
vlucht: Hij gaat met de stroom mee, onder de brug door!
leeftijd: Een toerist, een jaar of veertig!
+afstand: Er staat een man zijn schoenen uit te trekken! Niet doen!
+opvang: We gooien een reddingsboei!
waarmee: Op de brug!
= WO TS AMB PO
- Hij heeft de boei vast. De boot is er bijna.
^ Hij is onder een woonboot geraakt. Duikers zoeken. => AMB2 WO2
* Onderkoeld, water ingeademd/WATER/SEH/2/36-44
1 Hij leeft en vroeg als eerste naar zijn camera.
2 Hij ligt op de intensive care.
3 Hij werd pas na een uur gevonden.

# sloepkind water 1 m37 paniek water uur=9-21
@ bij de vijver
> Mijn dochtertje is in de vijver gevallen! Ik heb haar eruit, maar ze doet niks!
? Kind uit vijver gehaald, reageert niet
gebeurd!: Ik was twee tellen binnen! Het hekje stond open!
ademt!: Nee! Ik voel niks!
aanspreekbaar: Nee! Lotte! Lotte!
leeftijd!: Twee!
letsel: Ze is blauw en koud!
aantal: Alleen zij!
+reanimeer: Ja! Ik druk! Eén, twee, drie!
+opvang: Mijn vrouw staat op straat!
waarmee: Op het gras!
= WO TS AMB PO
- Wij hebben een hartslag. Zij gaat met spoed mee.
^ Haar hart stopt opnieuw. Wij gaan door met reanimeren. => AMB2 slechter:Reanimatie na verdrinking
* Verdrinking, weer hartslag/REA/KIND/1/2-3
1 Ze huilde. Dat was het mooiste geluid van de dag.
2 Ze ligt in slaap op de kinder-IC.
3 Lotte heeft het niet gered.

# surfplas water 1 v23 bang water uur=10-20 maand=5-9 terrein=water
@ bij de plas
> Een jongen dook van de steiger en kwam met zijn nek verkeerd terecht. Hij drijft op zijn buik!
? Duikongeval in ondiep water
gebeurd: Het is daar maar een halve meter diep!
aanspreekbaar!: We hebben hem omgedraaid. Hij knippert met zijn ogen.
ademt!: Ja, maar heel oppervlakkig.
letsel!: Hij zegt dat hij zijn armen niet voelt.
leeftijd: Zeventien.
aantal: Alleen hij.
+nietbewegen: We houden hem drijvend, met zijn vieren.
+opvang: Iemand rent naar de parkeerplaats.
waarmee: In het water, bij de steiger.
= WO TS AMB PO
- Hij ligt op een plank met zijn nek vast.
* Nekletsel na duik/NEURO/TRAUMA/1/16-19
1 Zijn nek is gebroken, maar hij kan alles bewegen.
2 Hij revalideert en leert opnieuw lopen.
3 Hij is verlamd vanaf zijn nek.

# koeltoren oms 1 m40 kalm stil
@ in het bedrijf
> Met de bewaking. Het brandalarm gaat af bij de servers.
? Brandalarm in serverruimte
gebeurd: Het blussysteem is afgegaan. Alles is wit.
rook!: Dat is het blusgas. Of rook, dat kan ik niet zien.
binnen!: Er staat een jas over de stoel van de beheerder. Ik weet niet waar hij is.
vuur: Er knippert een lampje bij kast drie.
gebouw: Een kantoor van zes lagen. De servers staan in de kelder.
gas: Blusgas, je mag er niet zonder masker in.
+afstand: Ik houd de deur dicht.
waarmee: In de gang, voor de deur.
= TS
- Een doorgebrande voeding. De beheerder stond buiten te roken.
^ De noodaccu's branden. De rook gaat door het hele kantoor. => TS2 OVD
1 De website was een uur uit de lucht.
2 Drie dagen lang werkte niemand op kantoor.
3 De kelder brandde uit.

# frietketel oms 1 v34 gehaast vuur uur=10-23
@ in het restaurant
> Ons brandalarm gaat en het is echt! De keuken staat in brand!
? Echte brand in restaurant na alarm
gebeurd: Een pan met olie. De blusdeken was te klein!
vuur!: Het hele fornuis en de afzuiging!
binnen!: Vijftig gasten! Ze lopen nu naar buiten!
gebouw!: Er zitten appartementen boven!
rook: Zwart!
gas: Ik heb de knop omgedraaid!
aantal: De kok heeft een zere hand.
+buiten: Ja, iedereen! Ook het bruidspaar!
+nietterug: Laat de taart staan!
waarmee: Bij de uitgang!
= TS
- Keuken in brand. Alle gasten staan buiten.
^ De afzuiging brandt tot in de appartementen. => TS2 HW PO
1 Het bruidspaar kreeg een toost van de brandweer.
2 Het restaurant is drie maanden dicht.
3 De appartementen erboven zijn verloren.
`);
