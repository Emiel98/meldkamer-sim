/** Bergen en opruimen op de snelweg. Voor weginspecteurs en bergers, zie `diensten.ts`. */
import { lees } from './lees';

export const WEGREEKS = lees(`
# rwmidden berging 1 v26 bang verkeer terrein=snelweg
> Mijn auto valt uit en ik sta stil op de middelste rijstrook!
? Auto met pech op middelste rijstrook
gebeurd!: Alles ging uit. Ik kreeg hem niet meer aan de kant.
rijbaan!: Op de middelste. Ze rijden links en rechts langs mij.
paal!: Ik zie zesenveertig komma drie staan.
voertuig: Een grijze Renault Clio.
aantal: Alleen ik.
veilig!: Ik zit er nog in. Ik durf er niet uit.
+afstand: Alarmlichten aan. Oké, ik houd mijn riem om en blijf zitten.
waarmee: Midden op de weg, alarmlichten aan.
= RW BG
- De rijstrook is dicht. De berger kan erbij.
^ Een bestelbus ziet het kruis te laat en raakt de auto van achteren. => AMB VK
< Er is er een achterop gereden! Mijn nek doet zo'n pijn!
1 Na een half uur waren alle rijstroken weer open.
2 De file stond tot de volgende afrit.
3 De bestuurder is geraakt door een auto en ligt in het ziekenhuis.

# rwtunnelbak berging 2 m47 kalm verkeer uur=6-22 terrein=snelweg
> Er ligt een aanhanger op zijn kant. Van mij, helaas.
? Aanhanger op zijn kant op rijbaan
gebeurd!: Hij ging slingeren en brak los. Ik sta zelf op de vluchtstrook.
rijbaan!: Hij ligt op de rechterrijstrook, half op de streep.
paal!: Twaalf komma acht, links.
voertuig: Een open aanhanger met een oude keuken erop.
aantal: Ik ben alleen.
veilig!: Ik wil de kastjes van de weg halen.
+afstand: Nee, goed. Ik ga achter de vangrail en laat de kastjes liggen.
waarmee: Bij een blauwe Volvo, in de berm.
= RW BG
- Er ligt een halve keuken op de weg. Wij vegen eerst de rijstrook schoon.
~ Het verkeer rijdt te hard langs ons. => VK
1 De keuken ging de container in. Niemand reed er een lekke band.
2 Vier auto's kregen een lekke band.
3 Een motorrijder viel over een keukenkastje.

# rwuitlaat berging 2 v38 gehaast verkeer uur=6-22 terrein=snelweg
> Er ligt een enorme uitlaat midden op de weg. Iedereen gaat er op het laatst omheen!
? Groot stuk uitlaat op rijbaan
gebeurd!: Die komt van een vrachtwagen, denk ik. Hij is wel twee meter.
rijbaan!: Op de linkerrijstrook.
paal!: Het was vlak na eenentachtig komma vijf.
voertuig: Niemand gezien die hem kwijt is.
veilig: Ik ben doorgereden, ik bel met een oortje.
waarmee: Net na het viaduct.
= RW
- Wij rijden de rijstrook dicht en halen hem weg.
~ Er staat een auto met een kapotte bodem op de vluchtstrook. => BG
1 De uitlaat ligt achter in de auto. De weg is weer vrij.
2 Drie auto's hebben schade.
3 Een auto sloeg over de kop toen die uitweek.

# rwwater berging 2 m63 verward water terrein=snelweg weer=regen
> De weg staat hier blank. Mijn auto kreeg een golf en nu doet hij niets meer.
? Water op snelweg, auto gestrand
gebeurd!: Het leek een plas. Het was meer een vijver.
rijbaan!: Op de rechterrijstrook en de vluchtstrook.
paal!: Honderdvier komma één, rechts.
voertuig!: Een groene Skoda. Het water staat tot de deur.
aantal: Mijn vrouw is erbij.
veilig!: Wij zitten er nog in. Onze voeten zijn nat.
+afstand: Kom, wij gaan aan de kant van de berm eruit.
waarmee: Onder het viaduct, op het laagste punt.
= RW BG
- De put zit verstopt met blad. De rechterstrook is dicht.
^ Het water stijgt en er staan nog drie auto's in. => TS BG2
< Er rijden er steeds meer in! Het komt nu naar binnen!
1 De put is open en het water loopt weg.
2 Vier auto's waren niet meer te redden.
3 Een bestuurder raakte gewond bij een botsing in het water.

# rwgeschaard zwaarberg 1 m51 bang verkeer terrein=snelweg
> Ik ben geschaard met mijn vrachtwagen. Ik sta dwars over de hele weg!
? Vrachtwagen geschaard, weg versperd
gebeurd!: Iemand remde vol voor mij. Toen kwam de trailer om.
rijbaan!: Allemaal. Er kan niemand langs.
paal!: Drieëndertig komma zes.
voertuig!: Trekker met oplegger, geladen met karton.
aantal: Alleen ik in de cabine.
gas: Er lekt niets, denk ik.
veilig!: Ik sta ernaast op de weg.
+afstand: Ik loop naar de vangrail en ga erachter staan.
waarmee: Bij een rode trekker met witte oplegger.
= RW ZB VK
- Niemand gewond. Alle rijstroken zijn dicht, wij leiden het verkeer om.
^ Bij het rechttrekken scheurt de tank. Er loopt diesel over de weg. => TS RW2
< Er loopt iets onder mijn wagen uit. Het stinkt naar diesel!
1 Na twee uur kon het verkeer er weer langs.
2 Het duurde tot diep in de avond.
3 Achter in de file gebeurde een zwaar ongeval.

# rwkant zwaarberg 1 v44 gehaast verkeer terrein=snelweg
> Er ligt een vrachtwagen op zijn kant in de berm! De chauffeur klimt er net uit.
? Vrachtwagen gekanteld in berm
gebeurd!: Hij raakte de berm en toen ging hij heel langzaam om.
rijbaan!: Hij ligt in de berm, maar de achterkant steekt op de weg.
paal!: Zevenenvijftig komma vier, rechts.
voertuig!: Een koelwagen met bloemen erop.
aantal!: Alleen de chauffeur. Die heeft een bloedneus.
gas: Ik ruik niets.
veilig!: Ik sta op de vluchtstrook, vlak ervoor.
+afstand: Ik rijd door naar de volgende parkeerplaats, goed.
waarmee: Net voorbij de afrit, rechts.
= RW ZB VK
- De chauffeur loopt. De wagen moet eerst leeg voor hij overeind kan.
~ De chauffeur wordt toch duizelig. => AMB
* Hoofdwond/TRAUMA/SEH/3/300-600
1 De bloemen gingen over in een andere wagen. De chauffeur mocht naar huis.
2 De weg bleef de hele spits half dicht.
3 Er reed iemand achter op de file.

# rwbus zwaarberg 2 v55 kalm verkeer uur=7-23 terrein=snelweg
> Ik ben chauffeur van een touringcar. De motor is ermee gestopt, met veertig mensen aan boord.
? Touringcar gestrand met reizigers
gebeurd!: Een klap, rook en toen niets meer. De rook is al weg.
rook: Nu niet meer.
rijbaan!: Op de vluchtstrook, maar hij steekt een stukje uit.
paal!: Negentig komma nul, rechts.
voertuig!: Een witte touringcar, twaalf meter.
aantal!: Veertig, de meesten boven de zeventig.
veilig!: Iedereen zit nog.
+afstand: Dames en heren, wij gaan rustig aan de rechterkant naar buiten.
waarmee: Achter de vangrail staat straks een lange rij.
= RW ZB
- Alle reizigers staan achter de vangrail. De rechterstrook is dicht.
^ Een vrouw zakt in elkaar in de berm. => AMB VK
< Er is iemand flauwgevallen! Ze is heel bleek!
1 Een andere bus bracht iedereen thuis.
2 Ze stonden drie uur in de berm.
3 Een reiziger liep de weg op en is aangereden.

# rwkraan zwaarberg 1 m36 paniek verkeer uur=6-20 terrein=snelweg
> Ik zit klem met mijn vrachtwagen onder een viaduct! De kraan stond nog omhoog!
? Vrachtwagen klem onder viaduct
gebeurd!: Ik ben vergeten de kraan in te klappen. Echt heel dom.
rijbaan!: Op de rechterrijstrook. Er vallen stukken beton naar beneden!
paal!: Vijfentwintig komma negen.
voertuig!: Een vrachtwagen met een kraan achterop, met stenen.
aantal: Alleen ik. Ik ben niet gewond.
veilig!: Ik sta ernaast, onder het viaduct.
+afstand: Oké, ik loop er meteen onder vandaan.
waarmee: Onder het viaduct, aan de rechterkant.
= RW ZB VK
- Het viaduct is beschadigd. Er mag niemand overheen of onderdoor.
^ Er breekt een groter stuk beton af. Beide wegen moeten dicht. => RW2 VK2
< Er komt nog een stuk naar beneden!
1 Een inspecteur keurde het viaduct goed. 's Avonds was alles open.
2 Het viaduct is een week dicht.
3 Een stuk beton viel op een auto.

# rwbanden berging 2 m34 kalm verkeer terrein=snelweg
> Er liggen autobanden op de weg. Vijf stuks, en er rolt er nog een.
? Losse banden op rijbaan
gebeurd!: Ze vielen van een aanhanger. De bestuurder rijdt vrolijk door.
rijbaan!: Verspreid over twee rijstroken.
paal!: Zevenentwintig komma acht, rechts.
voertuig: Een witte bus met een open aanhanger.
aantal: Niemand geraakt, zover ik zie.
veilig!: Ik sta op de vluchtstrook. Ik kan er zo een paar pakken.
+afstand: Nee, dat is waar. Ik blijf achter de vangrail.
waarmee: Bij mijn rode Opel.
= RW
- Wij zetten beide rijstroken dicht en rapen ze op.
~ Een auto heeft er een onder zijn motorblok zitten. => BG
1 Zes banden, en geen enkele lekke.
2 Twee auto's hebben een kapotte bumper.
3 Een motorrijder reed op een band en ligt in het ziekenhuis.

# rwverf berging 2 v31 gehaast verkeer uur=6-20 terrein=snelweg binnen=2400
> De hele weg is wit! Er is een lading verf van een bus gevallen!
? Verf over rijbaan
gebeurd!: De achterdeuren gingen open. Er rolden zeker twintig emmers uit.
rijbaan!: Rechts en in het midden. Iedereen trekt witte sporen.
paal!: Negenenzestig komma vier.
voertuig!: Een bus van een schilder. Hij staat nu op de vluchtstrook.
aantal: De schilder is alleen. Hij heeft niets.
gas: Het ruikt naar verf.
veilig: Ik ben doorgereden, ik bel handsfree.
waarmee: Je kunt het niet missen.
= RW BG
- Het is muurverf. Dat spoelt weg, maar het duurt even.
^ Er glijden twee auto's tegen elkaar. => VK BG2
< Het is spekglad! Er botsen er twee!
1 De weg is weer grijs. De schilder kwam een muur tekort.
2 De weg bleef dicht tot na de spits.
3 Een bestuurder slipte en raakte zwaargewond.

# rwfiets berging 1 v49 bang verkeer uur=7-22 terrein=snelweg
> Er rijdt iemand op een fiets op de vluchtstrook! Met een lekke band, zo te zien!
? Fietser op de snelweg
gebeurd!: Zijn telefoon stuurde hem deze kant op, denk ik.
rijbaan!: Op de vluchtstrook. Hij gaat nu lopen.
paal!: Drieëndertig komma zes, rechts.
signalement: Een jongen met een vierkante tas van een bezorger.
aantal: Alleen hij.
veilig!: Ik rijd achter hem met mijn alarmlichten aan.
+afstand: Goed, ik rijd door. Ik zie hem nog in de spiegel.
waarmee: Een oranje tas, dat zie je van ver.
= RW
- Hij staat achter de vangrail. Wij brengen hem van de weg af.
~ Hij heeft geen papieren en wil niet mee. Graag politie. => PO
^ Hij steekt over naar de andere kant, met zijn fiets aan de hand. => VK2
< Hij loopt de weg op! Wat doet hij nou?
1 De pizza was koud, de bezorger heel.
2 De weg was een half uur dicht.
3 De fietser is aangereden en overleden.

# rwmatras berging 2 m58 boos verkeer uur=8-22 terrein=snelweg
> Er ligt een matras op de linkerbaan. Tweepersoons. Wie doet zoiets?
? Matras op rijbaan
gebeurd!: Die vloog van een dak. Vastgezet met een touwtje, natuurlijk.
rijbaan!: Helemaal links.
paal!: Vijfentachtig komma nul.
voertuig: Een kleine blauwe auto. Hij staat verderop.
aantal: Twee jongelui. Ze gaan verhuizen.
veilig!: Ze willen hem halen. Ik zie die jongen al rennen.
+afstand: Ik roep hem terug. Zo, hij blijft staan.
waarmee: Bij de praatpaal die er niet meer is.
= RW
- Wij hebben de linkerstrook dicht. Het matras gaat achterin.
^ Een auto rijdt eroverheen en sleept het mee. Er komt rook onder vandaan. => TS BG
< Er zit er een op vast en hij rookt!
1 Ze slapen vannacht op de bank.
2 Een auto is uitgebrand.
3 De jongen rende de weg op en is overleden.

# rwaccu berging 3 v62 kalm verkeer terrein=snelweg
> Ik sta stil met een lege accu. Volgens mijn man kon ik het nog wel halen.
? Elektrische auto leeg op vluchtstrook
gebeurd!: Hij stond op twee procent. Toen op nul.
rijbaan!: Netjes op de vluchtstrook.
paal!: Honderdzestien komma zeven, links.
voertuig!: Een blauwe elektrische Kia.
aantal: Mijn man zit naast mij. Hij zegt nu niets.
veilig!: Wij zitten er nog in.
+afstand: Wij gaan achter de vangrail staan. Ook hij.
waarmee: Alarmlichten doen het nog net.
= RW BG
- De auto gaat op de wagen. Slepen mag niet met deze.
1 Hij is afgezet bij een laadpaal. Haar man betaalde.
2 Ze stonden twee uur in de regen.
3 Een vrachtwagen raakte de auto. Een van hen is overleden.

# rwspook berging 1 m43 paniek verkeer terrein=snelweg
> Er staat een auto dwars op de weg en hij wijst de verkeerde kant op!
? Auto dwars op rijbaan
gebeurd!: Die reed zo de afrit op! Toen hij het zag, trok hij aan de handrem.
rijbaan!: Dwars over twee rijstroken.
paal!: Tweeënvijftig komma negen.
voertuig!: Een zilveren Peugeot. De motor slaat niet meer aan.
aantal!: Een oudere man, alleen.
leeftijd: Tachtig, schat ik.
veilig!: Hij zit er nog in. Hij kijkt om zich heen.
+afstand: Ik wenk hem naar de kant. Hij komt, heel langzaam.
waarmee: Iedereen staat al stil, met alarmlichten aan.
= RW BG
- De weg is dicht. De man zit bij ons in de auto.
~ Hij weet niet meer welke dag het is. => AMB VK
* Verward en geschrokken/TRAUMA/SEH/3/75-88
1 Zijn dochter haalde hem op. Zijn rijbewijs ligt nu bij haar in de la.
2 Drie auto's botsten in de file erachter.
3 Er kwam een frontale botsing. Twee mensen zijn overleden.

# rwgrind berging 2 v40 verward verkeer uur=6-19 terrein=snelweg
> Er ligt een spoor van steentjes. Kilometers lang. Mijn ruit is al kapot.
? Grind over rijbaan
gebeurd!: Een kiepwagen met de klep open, denk ik.
rijbaan!: Op de rechterstrook.
paal!: Van eenentwintig tot vierentwintig.
voertuig: Een groene kiepwagen. Hij is nergens meer te zien.
aantal: Alleen ik. Er zit glas op mijn schoot.
veilig!: Ik sta op een parkeerplaats.
waarmee: Een zwarte Seat met een ster in de ruit.
= RW
- Hier is een veegwagen nodig. Wij rijden zolang voor het verkeer uit.
~ Er staan drie auto's met een kapotte ruit. => BG
1 De chauffeur kwam met een lege bak aan en snapte er niets van.
2 Elf mensen hebben een nieuwe ruit nodig.
3 Een steen ging door een voorruit. De bestuurder is een oog kwijt.

# rwzwaan berging 2 v27 gehaast verkeer uur=6-21 terrein=snelweg
> Er loopt een zwaan op de snelweg en hij is boos!
? Zwaan op rijbaan
gebeurd!: Hij landde. Ik denk dat hij dacht dat het water was.
rijbaan!: Hij loopt op de vluchtstrook en gaat steeds de weg op.
paal!: Vierenveertig komma twee.
aantal: Eén zwaan. Verder niemand.
veilig!: Een man probeert hem te vangen met zijn jas.
+afstand: Ik roep dat hij weg moet. De man, bedoel ik.
waarmee: Er staan al zes auto's stil.
x dier
= RW
- De rijstrook is dicht. Hij blaast naar ons.
^ Een auto week uit en staat in de berm. => VK BG
< Er vliegt er een de berm in! Een auto, geen zwaan!
1 Hij is afgezet bij een vijver en zwom weg zonder om te kijken.
2 De zwaan brak een vleugel.
3 Een bestuurder week uit en raakte zwaargewond.

# rwpoort berging 1 v36 bang wind terrein=snelweg
> Dat grote bord boven de weg hangt los! Het klappert!
? Bord boven de weg hangt los
gebeurd!: Door de wind. Het zit nog aan een kant vast.
rijbaan!: Boven de middelste rijstrook.
paal!: Zeventig komma drie.
gebouw: Zo'n stalen poort met borden eraan.
aantal: Niemand gewond.
veilig!: Ik sta er een stuk voorbij.
waarmee: Het is het bord met de afrit erop.
= RW
- De weg gaat hier dicht. Dit bord weegt vierhonderd kilo.
^ Het bord valt en ligt op de weg. => BG VK
< Het valt! Het valt!
1 Het bord hangt weer vast. De afrit was al die tijd dezelfde.
2 Het verkeer moest de hele avond omrijden.
3 Het bord viel op een auto. De bestuurder is overleden.

# rwbootkar berging 2 m61 kalm verkeer uur=8-21 maand=4-10 terrein=snelweg
> Mijn boot ligt op de snelweg. De kar staat er nog wel achter.
? Boot van trailer op rijbaan
gebeurd!: Ik moest remmen. De boot niet.
rijbaan!: Op de rechterstrook, op zijn kiel.
paal!: Achtentwintig komma nul.
voertuig!: Een houten boot van zes meter.
aantal: Mijn zoon en ik.
veilig!: Wij staan ernaast.
+afstand: Achter de vangrail. Ja, wij gaan al.
gas: Er zit nog benzine in. Ik ruik niets.
waarmee: Hij heet Annemarie. Dat staat erop.
= RW BG
- Wij hebben ruimte. De berger tilt hem met een riem.
^ De tank lekt over de weg. => TS
< Er loopt nu toch iets uit!
1 Annemarie heeft een kras. Hij noemt het een litteken.
2 De boot is in stukken afgevoerd.
3 Een auto reed op de boot. Een inzittende is overleden.

# rwbreed zwaarberg 2 m50 kalm verkeer uur=0-6 terrein=snelweg
> Ik rijd met een half huis en ik zit klem onder een viaduct.
? Breed transport klem onder viaduct
gebeurd!: Op papier paste het. Er kwam asfalt bij, en toen niet meer.
rijbaan!: Ik sta op alle rijstroken.
paal!: Drieënnegentig komma vijf.
voertuig!: Een oplegger met een huis erop. De bovenste helft.
aantal: Ik en twee begeleiders.
gebouw!: Het viaduct heeft een schram. De dakgoot is eraf.
veilig: Wij staan aan de kant.
waarmee: Zwaailichten genoeg hier.
= RW ZB
- Wij laten eerst iemand naar het viaduct kijken. Dan pas trekken wij.
~ Er staat drie kilometer file. Graag iemand die het verkeer keert. => VK
1 De banden gingen half leeg en toen paste het.
2 Het viaduct was een week dicht.
3 Er brak beton af. Een begeleider is overleden.

# rwvarkens zwaarberg 1 v46 paniek verkeer terrein=snelweg
> Er ligt een veewagen op zijn kant en er lopen varkens over de weg!
? Veewagen gekanteld, dieren op rijbaan
gebeurd!: Hij nam de bocht te krap. Ik zag hem zo gaan.
rijbaan!: Op de verbindingsweg. De varkens lopen overal.
paal!: Vlak voor vijfenveertig.
voertuig!: Een vrachtwagen met drie lagen varkens.
aantal!: De chauffeur is eruit. Hij houdt zijn arm vast.
veilig!: Er rent er een op mij af!
+afstand: Ik zit weer in de auto. Hij kijkt naar binnen.
waarmee: Volg het geluid maar.
x dier
= RW ZB VK
- Beide wegen zijn dicht. Wij drijven ze de berm in.
~ De arm van de chauffeur is gebroken. => AMB
* Gebroken arm/TRAUMA/SEH/3/35-55
1 Op één na zijn ze gevonden. Die ene woont nu bij een kinderboerderij.
2 De weg was tot de ochtend dicht.
3 Een auto reed op een varken. De bestuurder is overleden.

# rwbier zwaarberg 2 m29 kalm verkeer uur=6-22 terrein=snelweg
> Er staat hier een vrachtwagen zonder lading. De lading ligt op de weg. Het is bier.
? Lading bierkratten op rijbaan
gebeurd!: Het zeil scheurde in de bocht. Het klonk best feestelijk.
rijbaan!: De hele oprit ligt vol glas.
paal!: Zes komma een.
voertuig!: Een oplegger met kratten.
aantal: Niemand gewond.
veilig!: Er zijn al mensen aan het rapen.
+afstand: Iedereen terug in de auto. Er wordt gemopperd.
waarmee: Je ruikt het al.
= RW ZB
- Alles ligt vol glas. De oprit blijft dicht tot het geveegd is.
^ Er lopen mensen de weg op met kratten in hun armen. => VK2 RW2
< Ze stappen nu uit de file om bier te halen!
1 De oprit is schoon. Er zijn zeven kratten zoek.
2 Tientallen auto's kregen een lekke band.
3 Iemand liep met een krat de weg op en is overleden.

# rwtankleeg zwaarberg 1 m55 gehaast verkeer terrein=snelweg
> Er hangt een tankwagen half over de vangrail! Ik zie van die oranje borden!
? Tankwagen hangt over vangrail
gebeurd!: Hij week uit voor een auto. Nu hangt de achterkant boven de sloot.
rijbaan!: De voorkant staat op de rechterstrook.
paal!: Zevenenvijftig komma acht.
voertuig!: Een tankwagen. Op het bord staat 33 en 1203.
aantal!: De chauffeur is eruit. Hij zegt dat het benzine is.
gas!: Ik ruik nog niets.
veilig!: Ik sta er vijftig meter vandaan.
+afstand: Ik ga verder weg. Tegen de wind in, begrepen.
waarmee: Aan de kant van de sloot.
= RW ZB
- De tank is heel. Eerst moet hij leeg, dan pas trekken wij hem recht.
~ Er zit nog veel benzine in. Dat pompen wij niet over zonder brandweer. => TS
^ Er lekt benzine uit een luik. Iedereen moet achteruit. => TS2 VK2
< Nu ruik ik het wel! Het stinkt naar benzine!
1 De benzine zit in een andere wagen. De sloot is schoon.
2 De weg was achttien uur dicht.
3 De benzine vatte vlam. Er zijn doden gevallen.

# rwcamper zwaarberg 2 v66 verward wind maand=3-10 terrein=snelweg
> Onze camper ligt op zijn kant. De koffie zit tegen het plafond.
? Camper omgewaaid
gebeurd!: Op de brug kwam er een windvlaag. Het ging heel langzaam.
rijbaan!: Over de rechterstrook en de vluchtstrook.
paal!: Net na zestien komma vier.
voertuig!: Een witte camper. Zeven meter.
aantal!: Mijn man en ik. Wij zijn eruit geklommen.
veilig!: Wij staan op de brug. Het waait hier hard.
+afstand: Wij lopen naar het eind van de brug, achter het hek.
leeftijd: Zesenzestig en zeventig.
waarmee: Er hangt een fiets aan. Nu eronder.
= RW ZB
- De brug is dicht voor hoge auto's. Wij wachten op de juiste wind.
~ Hij heeft pijn aan zijn ribben. => AMB
* Gekneusde ribben/TRAUMA/SEH/3/68-74
1 De camper staat weer op zijn wielen. De koffie krijgt niemand er meer af.
2 De camper is naar de sloop.
3 De camper waaide verder en raakte haar man. Hij is overleden.

# rwcontainer zwaarberg 2 m38 kalm verkeer uur=5-21 terrein=snelweg
> Er staat een zeecontainer op de rijbaan. Alleen de container.
? Zeecontainer op rijbaan
gebeurd!: De chauffeur is doorgereden. Die merkt het straks wel.
rijbaan!: Op de rechterstrook, keurig recht.
paal!: Honderdeen komma zes.
voertuig!: Een groene container van twaalf meter.
aantal: Ik zie niemand.
veilig: Ik sta op de vluchtstrook, ruim ervoor.
waarmee: Er staat een draak op de deur.
= RW ZB
- Wij zoeken op waar hij heen moet. De kraan is nodig.
~ Er klinkt geklop van binnen. Graag politie en een ambulance. => PO AMB
* Uitgedroogd/INTERN/SEH/2/20-40
1 De man in de container is gezond en krijgt opvang.
2 De weg was tot de middag dicht.
3 De hulp kwam te laat voor de man in de container.

# rwstrooi zwaarberg 1 m32 bang verkeer uur=0-9 maand=11-3 terrein=snelweg
> Er ligt een strooiwagen in de berm! Van de weg gegleden!
? Strooiwagen in berm
gebeurd!: Hij reed voor mij. Hier was het nog niet gestrooid, blijkbaar.
rijbaan!: Hij ligt in de berm. De ploeg steekt over de vluchtstrook.
paal!: Achtendertig komma drie.
voertuig!: Zo'n oranje. Er ligt een berg zout omheen.
aantal!: De bestuurder klimt er net uit.
veilig!: Ik sta voor hem, met mijn lichten aan.
+afstand: Wij gaan samen achter de vangrail staan.
waarmee: Zijn zwaailicht draait nog.
= RW ZB
- Het is hier spiegelglad. Eerst strooien wij met de hand.
^ Er glijden nog meer auto's van de weg. => VK2 BG2 RW2
< Er glijdt er nog een! En nog een!
1 De strooiwagen reed dezelfde nacht zijn ronde af.
2 Zes auto's staan met schade in de berm.
3 Een auto gleed tegen de ploeg. De bestuurder is overleden.
`);
