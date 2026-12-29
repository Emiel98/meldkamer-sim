/** Vervolg op dezelfde plek. Deze komen alleen een tijd na een incident van de soort achter `na=`, op hetzelfde adres. */
import { lees } from './lees';

export const DAARNAREEKS = lees(`
# nabrand brandklein 2 v53 gehaast vuur na=brandwoning,brandgebouw,schuur,schoorsteen
> De brandweer was hier net al, maar het rookt weer! Het komt uit het dak!
? Rook uit dak na eerdere brand
gebeurd: Ze waren weg en alles leek uit. Nu zie ik weer rook bij de nok.
vuur!: Ik zie geen vlammen, alleen een rode gloed tussen de pannen.
rook!: Grijs, en het wordt steeds meer.
binnen!: Er is niemand meer binnen. Het is afgesloten.
gebouw: Hetzelfde als net. Het dak is al half open.
+nietterug: Nee, ik blijf buiten.
+afstand: Ik ga aan de overkant staan.
waarmee: Voor de deur, bij het lint.
= TS
- Er zit nog vuur tussen het dak. Wij halen de pannen eraf.
~ Wij kunnen er zo niet goed bij. Graag een hoogwerker. => HW
1 De laatste resten zijn geblust. Het blijft nu echt uit.
2 Een deel van het dak moest er alsnog af.
3 Het dak brandde alsnog helemaal af.

# ramptoerist verdacht 2 m61 boos stil na=brandwoning,brandgebouw,schuur
> Er lopen mensen in dat uitgebrande pand! Ze zijn gewoon over het lint gestapt!
? Mensen in uitgebrand pand
gebeurd: Ze hebben zaklampen bij zich en ze halen dozen naar buiten.
aantal: Ik zie er twee.
binnen!: Ze zijn nu op de eerste verdieping. Die vloer is helemaal zwart!
signalement!: Een lange met een groene pet en een kleine met een rugzak.
voertuig!: Er staat een witte bus met de deuren open.
wapens: Nee, alleen zaklampen.
vlucht: Ze zijn er nog.
+afstand: Ik kijk vanuit mijn keuken.
waarmee: Bij mij thuis, aan de overkant.
= PO
- Er zijn hier twee mannen binnen. Ze zeggen dat het hun spullen zijn.
~ De vloer kraakt onder ons. Kan de brandweer kijken of het veilig is? => TS
v 2 Twee mannen van rond de 30, met spullen uit het pand matig=1 slecht=0
1 De spullen zijn terug en het pand is dichtgetimmerd.
2 Eén man is aangehouden. Een deel van de spullen is kwijt.
3 Iemand zakte door de vloer.

# terugvoorbuit inbraak 1 v47 fluistert stil na=inbraak,inbraakna
> De politie is net weg en ze zijn terug! Ik hoor weer glas!
? Inbrekers komen terug
gebeurd: Er is hier net ingebroken. Volgens mij komen ze halen wat ze lieten staan.
aantal: Ik hoor twee stemmen.
binnen!: Ze zijn achter, bij de schuifpui.
signalement: Ik durf niet te kijken.
dader!: Ja, ze zijn er nu!
wapens: Dat weet ik niet.
voertuig: Er staat een scooter voor die ik niet ken.
+rustig: Ik zit in de badkamer met de deur op slot.
+blijf: Ja.
waarmee: Boven, in de badkamer.
= PO2
- Wij horen iemand in de tuin. Wij gaan er van twee kanten heen.
~ Eentje is over de schutting. Een hond kan hem vinden. => HG
v 2 Twee jongens van 19 en 20 jaar, inbraak matig=1 slecht=0
1 Ze zijn allebei gepakt, met de eerste buit nog in de tas.
2 Eén is gepakt. De eerste buit is niet meer gevonden.
3 Ze zijn weg en nu is ook de kluis leeg.

# tweederonde vechten 1 m24 gehaast straat na=vechten
> Die gasten van net zijn terug! En nu met z'n achten!
? Vechtpartij begint opnieuw, grotere groep
gebeurd: Jullie stuurden ze weg en nu komen ze verhaal halen.
aantal!: Acht tegen vier!
wapens!: Eentje heeft een fietsketting!
letsel: Mijn vriend heeft een dikke lip.
signalement!: Ze hebben bijna allemaal een zwarte jas aan. Eentje heeft een wit shirt met bloed erop.
dader: Ze staan hier!
+afstand: We gaan naar binnen!
waarmee: Bij de deur.
= PO2
- Er staan twee groepen tegenover elkaar. Wij gaan ertussen.
~ Er ligt iemand met een hoofdwond. Graag een ambulance. => AMB
v 2 Twee mannen van 22 en 26 jaar matig=1 slecht=0
* Hoofdwond/WOND/SEH/2/20-30
1 De groepen zijn uit elkaar en iedereen gaat naar huis.
2 Er is toch nog geslagen, maar het liep goed af.
3 Iemand ligt met een schedelbreuk in het ziekenhuis.

# weerburen ruzie 2 v66 bang stil na=ruzie,overlast
> De buren zijn weer bezig. Nu staan ze met een schep in de tuin.
? Burenruzie begint opnieuw
gebeurd: Jullie waren hier net. Zodra de politie weg was, begon het weer.
aantal: De buurman en zijn zwager, en aan de andere kant de man van hiernaast.
wapens!: Een schep. Hij slaat ermee op de schutting.
letsel: Nog niemand.
dader!: Ja, ze staan er nog.
signalement: Een man met een grijze staart, in een overhemd.
+rustig: Ik ben binnen en ik doe de gordijnen dicht.
waarmee: In de woonkamer.
= PO
- De schutting ligt om. Wij praten met allebei apart.
v 1 Man van 58 met een schep matig=0 slecht=0
1 De schep is afgepakt en morgen komt de wijkagent.
2 Het is stil, maar de schutting is kapot.
3 De buurman kreeg de schep tegen zijn arm.

# gladdeplek verkeer 1 m39 gehaast verkeer na=verkeer,bekneld,lading
> Er is weer een ongeluk, op precies dezelfde plek als net!
? Tweede ongeluk op dezelfde plek
gebeurd: Er ligt nog olie van de vorige keer. Een motor ging onderuit.
aantal!: Eén, de man van de motor.
aanspreekbaar!: Ja, hij vloekt.
letsel!: Zijn been staat raar.
bekneld: Nee, hij ligt los van de motor.
rijbaan!: Nee, de motor ligt dwars. Auto's glijden ook!
ademt: Ja.
+nietbewegen: Hij blijft liggen, ik heb mijn jas over hem heen gelegd.
+afstand: Ik ga achter de vangrail staan.
waarmee: Langs de kant, met mijn lichten aan.
= PO AMB
- De weg is spekglad. Wij zetten hem helemaal af.
~ Er ligt veel olie. Kan de brandweer die weghalen? => TS
* Gebroken onderbeen/BOT/SEH/2/30-55
1 De man is geholpen en de weg is schoon.
2 De weg bleef uren dicht.
3 Er gleden nog twee auto's op elkaar.

# weergas gas 2 v34 bang stil na=gas,co
> Ik ruik weer gas. De monteur is net een halfuur weg.
? Opnieuw gaslucht na reparatie
gebeurd: Alles was afgesloten en nu ruik ik het in de meterkast.
gas!: Ja, heel duidelijk. Rotte eieren.
binnen!: Mijn twee kinderen slapen boven.
letsel: Ik heb een beetje hoofdpijn.
vuur: Nee, alles is uit.
gebouw: Een gewoon huis.
+buiten: Ik haal de kinderen uit bed en we gaan naar buiten.
waarmee: In de gang.
= TS
- Wij meten gas in de meterkast. Het huis is leeg.
x net
1 De leiding is nu echt gemaakt. Ze slapen vannacht thuis.
2 Het gas is afgesloten. Het gezin slaapt bij opa en oma.
3 Er volgde een kleine ontploffing in de meterkast.

# omgewaaid storm 2 m57 gehaast wind na=storm
> Die boom van net, de andere helft komt nu ook naar beneden!
? Rest van boom dreigt te vallen
gebeurd: Jullie haalden de ene kant weg. Nu scheurt de stam verder.
gebouw!: Hij hangt boven twee huizen!
binnen!: Aan de linkerkant zijn ze thuis.
letsel: Nee.
rijbaan: De stoep ligt vol takken.
+afstand: Ik houd de mensen tegen.
waarmee: Op de hoek.
= TS
- De stam scheurt door. Wij halen de bewoners naar buiten.
~ Wij moeten van boven zagen. Graag een hoogwerker. => HW
1 De boom is in stukken weggehaald en de huizen zijn heel.
2 Een dakgoot is kapot, verder ging het goed.
3 De boom viel op een slaapkamer.
`);
