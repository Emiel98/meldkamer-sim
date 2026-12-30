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
* Pijn in de nek/TRAUMA/SEH/3/300-600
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
* Flauwgevallen, bleek/INT/SEH/3/300-600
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
`);
