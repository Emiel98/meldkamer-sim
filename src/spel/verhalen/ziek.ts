/** Ambulance: ziek, zwanger, vergiftigd. */
import { lees } from './lees';

export const ZIEKREEKS = lees(`
# tuinrea reanimatie 1 v62 paniek wind uur=8-21 aed
> Mijn man ligt in de tuin! Hij was aan het spitten en nu beweegt hij niet!
? Man in elkaar gezakt in de tuin
gebeurd: Ik zette koffie en toen ik keek, lag hij tussen de aardappels!
aanspreekbaar!: Nee! Ik heb zijn naam geroepen!
ademt!: Ik zie niks bewegen!
leeftijd: Zesenzestig!
klachten: Hij had het aan zijn hart, maar het ging zo goed!
letsel: Hij is grauw!
+reanimeer: Ja! Ik zit op mijn knieën! Ik tel hardop!
+opvang: De buurvrouw rent naar de weg!
waarmee: Bij hem, in de aarde!
= AMB2 PO
- Na twee schokken is er weer een hartslag.
* Hartstilstand/REA/HART/1/64-68
1 Hij leeft. De aardappels worden dit jaar door haar gerooid.
2 Hij ligt nog in slaap, maar zijn hart doet het.
3 Hij overleed in zijn eigen tuin.

# voetbalrea reanimatie 1 m24 paniek straat uur=10-22 aed terrein=sport
@ op het voetbalveld
> Onze keeper is neergevallen! Er was niemand bij hem in de buurt!
? Voetballer in elkaar gezakt op het veld
gebeurd: Hij stond gewoon in zijn doel en toen ging hij onderuit!
aanspreekbaar!: Nee! Zijn ogen staan open!
ademt!: Hij maakt een raar snurkend geluid! Heel af en toe!
leeftijd: Vijfentwintig!
klachten: Hij is nooit ziek! Hij rookt niet eens!
letsel: Niks! Geen bult, niks!
+reanimeer: De trainer drukt al! Iemand haalt de AED uit de kantine!
+opvang: We zetten het hek open!
waarmee: Op het veld, bij het doel!
= AMB2 PO
- De AED gaf een schok. Hij beweegt zijn hand.
* Hartstilstand/REA/HART/1/23-27
1 Hij zat een week later op de bank, met een kastje onder zijn huid.
2 Zijn hart klopt weer. Hoe hij wakker wordt, is afwachten.
3 De wedstrijd werd nooit uitgespeeld.

# mondkapje reanimatie 1 v35 gehaast stil uur=8-18 aed
@ bij de tandarts
> Met de tandartspraktijk. Een patiënt is weggevallen in de stoel. Wij reanimeren.
? Reanimatie bij de tandarts
gebeurd: Ze had net een verdoving gehad en toen zakte ze weg.
aanspreekbaar!: Nee, geen reactie.
ademt!: Nee. Wij beademen met een ballon.
leeftijd!: Drieënvijftig.
klachten: Ze slikt iets voor haar hart. Welk middel staat op de kaart.
letsel: Nee.
+reanimeer: Mijn assistente drukt, ik beadem.
+opvang: De deur staat open, eerste verdieping.
waarmee: In behandelkamer twee.
= AMB2 PO
- Goed gedaan hier. Wij nemen het over.
* Hartstilstand na verdoving/REA/HART/1/51-55
1 Ze was die avond weer wakker. De kies zit er nog.
2 Ze ligt op de intensive care en wordt langzaam beter.
3 Ze werd niet meer wakker.

# marktkoopman hart 1 v27 bang straat uur=8-17
@ op de markt
> De kaasboer staat te wankelen achter zijn kraam. Hij houdt zijn arm vast.
? Marktkoopman onwel, pijn in de arm
gebeurd: Hij was kaas aan het snijden en liet zijn mes vallen.
aanspreekbaar!: Ja, hij zegt dat het zo wel overgaat.
ademt: Kort.
leeftijd: Achtenvijftig.
klachten!: Een olifant op zijn borst, zegt hij. En zijn linkerarm tintelt.
letsel!: Hij is nat van het zweet.
+nietbewegen: We hebben hem op een krat gezet.
+opvang: Ik loop naar de slagboom.
waarmee: Achter de kraam.
= AMB
- Een groot infarct. Wij rijden meteen door.
^ Zijn hart stopte bij het instappen. => AMB2 PO slechter:Hartstilstand
< Hij is van zijn krat gevallen! Hij zegt niks meer!
* Hartinfarct/HART/HART/1/56-60
1 Hij is gedotterd. Zijn dochter verkoopt zolang de kaas.
2 Zijn hart pompt nog maar half.
3 Hij overleed naast zijn eigen kraam.

# kerkbank hart 2 m57 kalm stil
> Goedendag. Ik heb een kastje in mijn borst en dat heeft net drie keer een schok gegeven.
? Inwendige defibrillator gaf drie schokken
gebeurd: Alsof ik een trap van een paard kreeg. Drie keer.
aanspreekbaar!: Ja, ik ben het zelf. Ik ben wel geschrokken.
ademt: Ja, normaal.
leeftijd: Zevenenvijftig.
klachten!: Ik voelde mijn hart fladderen. Nu is het rustig.
letsel: Een beschuitje op de grond, verder niets.
+nietbewegen: Ik zit in mijn stoel en daar blijf ik.
+opvang: Mijn vrouw doet zo open.
waarmee: Thuis, in de woonkamer.
= AMB
- Het kastje heeft zijn werk gedaan. Hij gaat mee voor controle.
^ Zijn hart slaat weer op hol. Het kastje blijft schokken. => AMB2 prio1 slechter:Gevaarlijk hartritme
* Hartritmestoornis, kastje gaf schokken/HART/HART/2/55-60
1 Het kastje is opnieuw ingesteld. Hij noemt het zijn paard.
2 Hij moest een week in het ziekenhuis blijven.
3 Het kastje kon het niet meer bijhouden.

# biljart beroerte 1 m48 bang feest uur=14-24
@ in het café
> Mijn vader kan zijn keu niet meer vasthouden. En zijn gezicht staat scheef.
? Man met scheef gezicht, laat alles vallen
gebeurd: Hij stond aan stoot en ineens viel die keu zo uit zijn hand.
aanspreekbaar!: Hij lacht, maar met één kant.
ademt: Ja.
leeftijd: Vierenzeventig.
klachten!: Een kwartier geleden won hij nog van mij.
letsel: Hij stootte zijn heup aan de tafel.
+nietbewegen: Hij zit nu op de bank.
+opvang: De barman gaat buiten staan.
waarmee: In het café, bij het biljart.
= AMB
- Een beroerte, en wij zijn er vroeg bij.
* Beroerte, gezicht scheef/CVA/STROKE/1/72-76
1 De week erna won hij weer. Zegt hij.
2 Hij moet voortaan met links biljarten.
3 Hij kan niet meer lopen.

# kapper beroerte 1 v25 bang straat uur=9-20
@ in de kapsalon
> Een klant wordt niet goed onder de wasbak. Ze ziet ineens niets meer aan één kant.
? Klant ziet niets meer aan één kant
gebeurd: Ik spoelde haar haar uit en toen zei ze dat het licht uitging.
aanspreekbaar!: Ja, maar ze slist.
ademt: Ja.
leeftijd: Drieënzestig.
klachten!: Haar nek deed pijn. Het is vijf minuten geleden begonnen.
letsel: Nee.
+nietbewegen: Ze ligt nu op de vloer, met een kussen.
+rustig: Ze is heel lief. Ze vraagt of haar kleur goed is.
waarmee: Naast haar, in de zaak.
= AMB
- Mogelijk een scheurtje in een nekslagader. Wij gaan rijden.
* Beroerte door nekletsel/CVA/STROKE/1/61-65
1 Ze ziet weer alles. Haar kleur bleek prachtig.
2 Ze ziet nog een vlek, maar die wordt kleiner.
3 Ze is aan één kant blind gebleven.

# migraine beroerte 2 m30 bang stil
> Mijn vriendin heeft hoofdpijn en ze ziet zigzaglijnen. Ze praat ook een beetje raar.
? Hoofdpijn, ziet lijnen, praat vreemd
gebeurd: Het begon met een vlek voor haar ogen. Nu zoekt ze naar woorden.
aanspreekbaar!: Ja, ze wijst wat ze wil.
ademt: Ja.
leeftijd: Achtentwintig.
klachten!: Ze heeft vaker migraine, maar dan kan ze gewoon praten.
letsel!: Haar gezicht is recht. Ze kan allebei haar armen optillen.
+rustig: Het licht is uit en ze ligt op de bank.
+opvang: Ik zet de galerijlamp aan.
waarmee: Naast haar.
= AMB
- Waarschijnlijk zware migraine, maar dat willen wij zeker weten.
^ Haar arm valt nu ook uit. => AMB2 prio1 slechter:Beroerte op jonge leeftijd
* Zware migraine/NEURO/SEH/2/26-30
1 De scan was goed. Met rust was ze er na een dag weer.
2 Ze lag drie dagen in het donker.
3 Het was toch een beroerte, en die werd laat gezien.

# pindasaus allergie 1 m28 paniek feest uur=17-24
@ in het restaurant
> Mijn date krijgt geen lucht! Ze is allergisch voor pinda's en het zat in de saus!
? Allergische reactie op pinda
gebeurd: Eén hap! Ze zei nog dat ze het proefde!
aanspreekbaar!: Ja, maar ze praat heel schor!
ademt!: Ze piept bij elke ademhaling!
leeftijd: Dertig, zei ze!
klachten: Haar spuit ligt in haar andere tas!
letsel!: Haar gezicht is helemaal dik! Ze herkent zichzelf niet!
+rustig: Ze knijpt mijn hand fijn!
+opvang: De ober staat op straat met een servet!
waarmee: Aan tafel zes!
= AMB
- Adrenaline zit erin. Het piepen wordt al minder.
^ Haar bloeddruk zakt weg. Wij geven een tweede dosis en willen hulp. => AMB2 slechter:Allergische shock
< Ze is van haar stoel gegleden! Haar ogen draaien weg!
* Ernstige allergische reactie/ALLERG/SEH/1/28-32
1 Hij bleef de hele nacht naast haar bed. Er kwam een tweede date.
2 Ze lag een dag op de intensive care.
3 Haar keel zat dicht voor er hulp was.

# haarverf allergie 2 v19 bang stil
> Mijn hele hoofd is opgezwollen! Ik lijk wel een voetbal! Het komt door haarverf!
? Opgezwollen hoofd door haarverf
gebeurd: Ik heb gisteravond mijn haar geverfd. Vanmorgen kon ik mijn ogen niet open krijgen.
aanspreekbaar: Ja, u hoort me toch?
ademt!: Dat gaat. Mijn keel voelt wel een beetje strak.
leeftijd: Negentien.
klachten!: Het brandt en het jeukt. Mijn oren staan wijd.
letsel: Er zitten blaasjes op mijn hoofdhuid.
+rustig: Ik durf niet in de spiegel te kijken.
+opvang: Mijn vader staat bij de deur.
waarmee: In de badkamer.
= AMB
- Zwelling tot in de hals. Zij krijgt een infuus.
^ De zwelling zit nu in haar keel. => AMB2 prio1 slechter:Keel zwelt dicht
* Allergisch voor haarverf/ALLERG/SEH/2/18-21
1 Na drie dagen had ze haar eigen gezicht terug. En een bruine lok.
2 Ze moest een paar dagen blijven.
3 Haar keel zwol dicht in de badkamer.

# duivenmelker benauwd 2 m70 kalm stil
> Ik krijg de laatste uren steeds slechter lucht. Ik heb het aan mijn longen, van de duiven.
? Man met longziekte steeds benauwder
gebeurd: Ik heb het hok schoongemaakt. Dat had ik niet moeten doen.
aanspreekbaar: Ja hoor. In stukjes.
ademt!: Ik moet na elke zin even stoppen.
leeftijd: Zeventig.
klachten!: Duivenlong, noemt de dokter het. Ik heb zuurstof thuis, die staat op vier.
letsel: Mijn vingers zijn een beetje blauw.
+rustig: Ik zit rechtop, met mijn ellebogen op tafel.
+opvang: De achterdeur is los.
waarmee: Aan de keukentafel.
= AMB
- Zijn zuurstof is veel te laag. Wij nemen hem mee.
^ Hij raakt uitgeput en ademt nog maar oppervlakkig. => AMB2 prio1 slechter:Uitgeput door benauwdheid
< Het gaat niet meer. Ik. Krijg. Geen lucht.
* Benauwd, zieke longen/LONG/SEH/2/68-72
1 Hij is opgeknapt. De duiven wonen nu bij zijn broer.
2 Hij lag twee weken in het ziekenhuis.
3 Hij werd bewusteloos gevonden aan de keukentafel.

# rookmelder benauwd 1 v53 bang stil uur=22-7
> Mijn man schiet rechtop in bed en hij borrelt! Het lijkt wel of hij verdrinkt!
? Man ernstig benauwd, borrelende ademhaling
gebeurd: Hij sliep al een week met drie kussens. Nu schrok hij wakker.
aanspreekbaar!: Hij kan niets zeggen, hij wijst naar het raam!
ademt!: Het borrelt! Er komt roze schuim uit zijn mond!
leeftijd: Eenenzeventig.
klachten!: Een zwak hart. En zijn enkels zijn zo dik als mijn knieën.
letsel: Hij is klam en grijs.
+rustig: Hij zit op de rand van het bed, met zijn benen naar beneden.
+opvang: Alle lampen zijn aan.
waarmee: Naast hem.
= AMB
- Vocht achter de longen. Hij krijgt een masker en een pil onder de tong.
^ Hij wordt suf en houdt het masker niet meer vol. => AMB2 slechter:Longen vol vocht
* Vocht achter de longen/HART/HART/1/69-73
1 De volgende ochtend was hij zes liter vocht kwijt.
2 Hij lag een week op de hartbewaking.
3 Hij verdronk in zijn eigen vocht.

# klaplong benauwd 2 m21 bang stil
> Ik kreeg ineens een steek in mijn borst en nu kan ik niet goed doorademen.
? Steek in de borst, kan niet doorademen
gebeurd: Ik pakte een pak melk uit de koelkast. Dat is alles.
aanspreekbaar: Ja, ik ben het zelf.
ademt!: Als ik diep adem, steekt het. Links voelt gek.
leeftijd: Eenentwintig.
klachten!: Ik ben heel lang en dun. Mijn broer had een klaplong.
letsel: Nee, niet gevallen.
+rustig: Ik zit op de keukenvloer.
+opvang: Mijn huisgenoot loopt naar beneden.
waarmee: In de keuken, naast de melk.
= AMB
- Links horen wij niets. Dit is een klaplong.
^ De druk loopt op en zijn hart wordt weggedrukt. Wij prikken nu. => AMB2 prio1 slechter:Klaplong onder druk
* Klaplong/LONG/SEH/2/20-23
1 Hij kreeg een slangetje en mocht na drie dagen naar huis.
2 Hij moest worden geopereerd.
3 Zijn long drukte zijn hart weg.

# galsteen onwel 2 v39 bang stil
> Mijn man rolt over de vloer van de pijn. Hij heeft nog nooit gehuild en nu wel.
? Man met hevige pijn in de buik
gebeurd: Een uur na het eten begon het. Patat met alles erop.
aanspreekbaar: Ja, hij vloekt.
ademt: Ja, met horten en stoten.
leeftijd: Tweeënveertig.
klachten!: Rechtsboven in zijn buik, het trekt naar zijn schouder. Hij heeft overgegeven.
letsel!: Hij wordt een beetje geel, of ligt dat aan de lamp?
+rustig: Hij kan niet stil blijven liggen.
waarmee: Naast hem op het kleed.
= AMB
- Galstenen. Hij krijgt iets sterks tegen de pijn.
* Galsteenaanval/INTERN/SEH/2/40-44
1 De stenen zijn eruit. Hij kreeg ze mee in een potje.
2 Zijn galblaas was ontstoken en moest eruit.
3 De ontsteking zat al in zijn bloed.

# niersteen onwel 2 m33 paniek stil
> Ik ga dood! Er steekt iemand een mes in mijn zij! Maar er is hier niemand!
? Hevige steken in de zij
gebeurd: Ik zat op de bank en ineens kwam het! In golven!
aanspreekbaar: Ja! Helaas wel!
ademt: Ja!
leeftijd: Drieëndertig!
klachten!: Links in mijn zij, tot in mijn, nou ja, daar! En ik plas rood!
letsel: Nee!
+rustig: Ik loop rondjes om de tafel!
+opvang: De deur staat al open!
waarmee: Rond de tafel!
= AMB
- Een niersteen. Hij kan weer op een stoel zitten.
* Niersteen/INTERN/SEH/2/31-35/blijft
1 De steen was drie millimeter groot. Hij vertelt acht.
2 Hij moest alsnog naar het ziekenhuis voor een operatie.
3 Zijn nier raakte ontstoken.

# maagbloeding onwel 1 v47 bang stil
> Mijn broer geeft bloed over. Een hele emmer vol. Hij is heel zwak.
? Man geeft veel bloed over
gebeurd: Hij was al dagen misselijk. Nu komt er alleen nog bloed.
aanspreekbaar!: Ja, maar hij fluistert.
ademt: Snel.
leeftijd: Vijftig.
klachten!: Hij drinkt te veel, al jaren. En hij slikt pijnstillers.
letsel!: Hij is lijkbleek en zijn handen zijn ijskoud.
+nietbewegen: Hij ligt op zijn zij op de badkamervloer.
+opvang: Ik zet de voordeur op een kier.
waarmee: In de badkamer.
= AMB
- Hij is veel bloed kwijt. Twee infusen lopen.
^ Zijn bloeddruk valt weg. Wij hebben een tweede ploeg nodig. => AMB2 slechter:Shock door bloedverlies
< Hij zegt niets meer! Er komt nog steeds bloed!
* Maagbloeding/INTERN/IC/1/48-52
1 De bloeding is dichtgezet. Hij wil stoppen met drinken.
2 Hij kreeg twaalf zakken bloed.
3 Hij bloedde dood in de badkamer.

# zonnesteek onwel 2 m19 kalm straat uur=12-21 maand=5-9
@ op het evenemententerrein
> Hoi, een collega van me heeft de hele dag op een dak gewerkt en nu doet hij heel vreemd.
? Dakdekker verward na dag in de zon
gebeurd: Hij at niets en hij had geen pet op. Nu zegt hij dat het sneeuwt.
aanspreekbaar!: Ja, maar hij noemt me steeds Karin.
ademt: Ja, wel snel.
leeftijd: Vierendertig.
klachten!: Hoofdpijn, misselijk en hij gloeit.
letsel: Zijn nek is knalrood.
+nietbewegen: Hij zit in de schaduw met een natte handdoek.
+opvang: Ik parkeer mijn bus op de hoek.
waarmee: Naast de ladder.
= AMB
- Bevangen door de hitte. Wij koelen en geven vocht.
^ Hij krijgt een aanval en schokt over zijn hele lijf. => AMB2 prio1 slechter:Hitteberoerte
* Bevangen door de hitte/INTERN/SEH/2/32-36
1 Hij draagt nu altijd een pet. Met Karin erop.
2 Hij lag twee dagen aan het infuus.
3 Hij raakte in coma door de hitte.

# rolstoelbloed onwel 2 v34 kalm stil
@ in het verzorgingshuis
> Met de verzorging. Een bewoner heeft een bloedneus die al twee uur niet stopt.
? Bloedneus stopt niet, bewoner slikt bloedverdunners
gebeurd: Hij stootte zijn neus aan het bedhek.
aanspreekbaar!: Ja, hij moppert.
ademt: Door zijn mond.
leeftijd: Zevenentachtig.
klachten!: Hij slikt bloedverdunners. Hij wordt nu ook duizelig.
letsel!: Drie handdoeken vol.
+druk: We knijpen zijn neus dicht en hij zit voorover.
+rustig: Hij wil gewoon naar de bingo.
waarmee: Op zijn kamer, nummer veertig.
= AMB
- De neus is getamponneerd. Hij gaat mee voor bloedonderzoek.
* Neusbloeding door bloedverdunners/INTERN/SEH/3/85-89
1 Hij was op tijd terug voor de tweede ronde bingo.
2 Hij kreeg twee zakken bloed.
3 Hij viel flauw in de badkamer en brak zijn heup.

# insuline vergift 1 v30 bang stil
> Mijn oma heeft twee keer haar insuline gespoten. Ze was het vergeten.
? Dubbele hoeveelheid insuline gespoten
gebeurd: Om zes uur en om half zeven weer. Ik zie het nu pas in haar schriftje.
aanspreekbaar!: Ja, maar ze zweet en ze giechelt.
ademt: Ja.
leeftijd: Tweeëntachtig.
klachten!: Haar suiker is twee komma acht. Hij zakt.
letsel: Nee.
+rustig: Ik geef haar limonade met extra suiker.
+opvang: Ik zet de deur open.
waarmee: Bij haar op de bank.
= AMB
- Suiker is weer vijf. Zij gaat een nacht mee voor controle.
^ Ze reageert niet meer. Haar suiker is niet te meten. => AMB2 slechter:Coma door lage suiker
< Ze doet haar ogen niet meer open! De limonade loopt uit haar mond!
* Te veel insuline/INTERN/SEH/1/80-84
1 Er komt nu twee keer per dag iemand van de thuiszorg.
2 Ze lag drie dagen in het ziekenhuis.
3 Ze is niet meer wakker geworden.

# schoonmaak vergift 2 m42 gehaast stil
> Mijn vrouw heeft twee schoonmaakmiddelen door elkaar gegooid en nu hoest ze zich kapot!
? Vrouw hoest na mengen van schoonmaakmiddelen
gebeurd: Chloor en ontkalker! In een dichte badkamer!
aanspreekbaar: Ja, tussen het hoesten door!
ademt!: Ze piept en haar ogen tranen!
leeftijd: Veertig.
klachten!: Ze heeft een brandend gevoel in haar borst!
gas: Het ruikt naar zwembad.
letsel: Rode ogen.
+buiten: Ze staat op het balkon.
+rustig: Rustig ademen, schat.
waarmee: Op het balkon.
= AMB
- Zij krijgt vernevelde medicijnen. Longen klinken nog goed.
~ De badkamer staat nog vol gas. Graag de brandweer. => TS
* Chloorgas ingeademd/LONG/SEH/2/38-42
1 Ze poetst voortaan met groene zeep.
2 Ze bleef een nacht voor controle.
3 Haar longen zijn blijvend beschadigd.

# oleander vergift 1 v38 paniek stil uur=9-20 maand=4-10
> Mijn dochter heeft van een plant gegeten en op het bordje staat giftig!
? Kind at van giftige plant
gebeurd: Ze maakte soep in de tuin! Ze heeft geproefd!
aanspreekbaar!: Ja, maar ze is slap!
ademt: Ja!
leeftijd!: Vier!
klachten!: Ze heeft twee keer overgegeven! Haar hartje gaat zo langzaam!
letsel: Nee!
aantal: Haar vriendinnetje zegt dat zij niks heeft gehad!
+rustig: Ik heb haar op schoot!
+opvang: Mijn moeder staat bij het hek! Ik neem een takje mee!
waarmee: In de tuin!
= AMB
- Hartslag is traag. Wij bellen onderweg met het vergiftigingencentrum.
* Vergiftigd door plant/KIND/KIND/1/3-5
1 Het tegengif werkte. De plant ligt op de composthoop.
2 Ze lag drie dagen aan de hartbewaking.
3 Haar hart hield er te vroeg mee op.

# pijnpleister vergift 1 m51 bang stil
> Mijn vader heeft drie morfinepleisters tegelijk op zijn rug. Hij ademt bijna niet.
? Drie morfinepleisters tegelijk, ademt slecht
gebeurd: Hij vergat de oude eraf te halen. Hij heeft kanker, ziet u.
aanspreekbaar!: Alleen als ik hard roep.
ademt!: Heel langzaam. Ik tel er zes in een minuut.
leeftijd: Achtenzeventig.
klachten: Zijn pupillen zijn heel klein.
letsel: Zijn lippen worden blauw.
+blijf: Ja. Ik tel met hem mee.
+opvang: Mijn zus staat beneden.
waarmee: Naast zijn bed.
= AMB
- Pleisters eraf en tegengif gegeven. Hij kijkt ons weer aan.
* Te veel morfine/INTOX/SEH/1/76-80
1 Hij was blij dat hij zijn kleinkinderen nog zag die dag.
2 Hij bleef een nacht voor controle.
3 Hij stopte met ademen.

# weeenbus bevalling 1 v45 gehaast verkeer uur=6-24
@ bij de bushalte
> Ik ben buschauffeur en er bevalt een vrouw in mijn bus! Ik heb iedereen eruit gestuurd!
? Bevalling in de bus
gebeurd: Ze wilde uitstappen en toen braken haar vliezen op de trap!
aanspreekbaar!: Ja! Ze roept dat ze moet persen!
ademt: Ja, heel hard!
leeftijd: Achtentwintig.
klachten!: Het is haar derde! Dat gaat snel, zegt ze!
letsel: Er komt een hoofdje!
+rustig: Ik heb er zelf twee. Kom maar, meid!
+opvang: Mijn alarmlichten staan aan!
waarmee: Achterin mijn bus!
= AMB
- Het hoofdje staat er. Wij helpen mee.
^ Het kind is er, maar het huilt niet. Wij beademen. => AMB2 slechter:Bevalling, baby heeft hulp nodig
* Bevalling in de bus/VERLOS/VERLOS/1/26-30
1 Een jongen. Hij mag zijn hele leven gratis met de bus.
2 De baby ligt nog een paar dagen in de couveuse.
3 De baby kreeg te laat zuurstof.

# waterbevalling bevalling 1 m28 paniek stil
> De baby komt! We hebben een bad in de woonkamer, maar de verloskundige is er nog niet!
? Thuisbevalling zonder verloskundige
gebeurd: Het zou nog uren duren, zei ze! Maar het gaat nu heel hard!
aanspreekbaar!: Ja! Ze zit in het bad!
ademt: Ja, ze loeit als een koe! Dat moest, van de cursus!
leeftijd: Negenentwintig!
klachten!: Veertig weken! Alles was goed!
letsel: Het water wordt een beetje roze!
+rustig: Ik heb handdoeken! Heel veel handdoeken!
+opvang: De buurman vangt jullie op!
waarmee: Naast het bad!
= AMB
- Moeder is uit het bad. De baby komt nu.
* Bevalling thuis/VERLOS/VERLOS/2/28-31
1 Een dochter, geboren op vier handdoeken. Vader viel flauw.
2 Moeder verloor veel bloed, maar herstelt.
3 De navelstreng zat om haar nek.

# buitenbaar bevalling 1 m31 bang stil
> Mijn vriendin is tien weken zwanger en ze heeft ineens vreselijke pijn. Ze is flauwgevallen.
? Zwanger, plotselinge pijn en flauwgevallen
gebeurd: Ze stond onder de douche. Ik hoorde een klap.
aanspreekbaar!: Ja, ze is er weer. Ze is heel wit.
ademt: Snel.
leeftijd: Dertig.
klachten!: Tien weken. Pijn onderin haar buik, en in haar schouder.
letsel: Een beetje bloed. Een bult op haar hoofd.
+nietbewegen: Ze ligt op de badmat, met haar benen op de rand.
+opvang: Ik doe zo de deur van het slot.
waarmee: In de badkamer.
= AMB
- Een inwendige bloeding. Dit kan niet wachten.
^ Zij zakt weg, de bloeddruk is niet meer te meten. => AMB2 slechter:Shock door inwendige bloeding
* Inwendige bloeding bij zwangerschap/VERLOS/IC/1/28-32
1 Ze werd binnen een uur geopereerd en haalde het.
2 Ze verloor vier liter bloed, maar ze is er nog.
3 De operatie kwam te laat.

# huisartspost huisarts 1 v41 kalm stil uur=17-24
@ op de huisartsenpost
> Met de huisartsenpost. Ik heb hier een jongen met een blindedarm die is gesprongen.
? Gesprongen blindedarm, met spoed naar het ziekenhuis
gebeurd: Hij kwam lopend binnen. Zijn buik is nu zo hard als een plank.
aanspreekbaar: Ja, maar hij is erg ziek.
ademt: Snel.
leeftijd!: Zestien.
klachten!: Koorts van veertig en hij is grauw. Hij heeft een infuus.
letsel: Nee.
opvang: Onze assistent staat bij de ingang.
waarmee: In kamer drie.
= AMB
- Wij nemen hem over. De operatiekamer weet ervan.
* Gesprongen blindedarm/INTERN/KIND/1/15-17
1 Hij was op tijd. Hij toont het litteken aan iedereen.
2 Hij lag twee weken in het ziekenhuis.
3 De infectie zat al overal.

# huisartsbuik huisarts 1 m55 gehaast stil uur=8-18
@ in de huisartsenpraktijk
> U spreekt met de huisarts. Ik heb een vrouw met een vergrote buikslagader die nu pijn krijgt.
? Buikslagader dreigt te scheuren
gebeurd: Wij hielden hem al in de gaten. Nu heeft ze rugpijn en een lage druk.
aanspreekbaar: Ja, ze is helder.
ademt: Ja.
leeftijd!: Vierenzeventig.
klachten!: De slagader was al zes centimeter. Bloeddruk negentig.
letsel: Nee.
opvang: Achteringang, daar kan de brancard rijden.
waarmee: In mijn spreekkamer.
= AMB
- Mevrouw ligt op de brancard. Wij vliegen naar het ziekenhuis.
^ De slagader is gescheurd. Wij persen er vocht in. => AMB2 slechter:Gescheurde buikslagader
* Buikslagader dreigt te scheuren/VAAT/IC/1/72-76
1 Er zit een nieuw stukje slagader in. Ze stuurde de dokter een taart.
2 Ze overleefde een operatie van zes uur.
3 Ze overleed onderweg.

# hersenvlies huisarts 1 v37 gehaast stil
@ in de huisartsenpraktijk
> Met de huisarts. Ik heb een student met een stijve nek en vlekken die niet wegdrukken.
? Verdenking hersenvliesontsteking
gebeurd: Vanmorgen griep, en nu dit. Het gaat per kwartier slechter.
aanspreekbaar!: Hij wordt suf.
ademt: Snel.
leeftijd: Negentien.
klachten!: Koorts eenenveertig, stijve nek, paarse vlekken op zijn benen.
letsel: Alleen die vlekken.
aantal: Hij woont met zes anderen. Die moeten ook iets krijgen.
opvang: De assistente staat buiten.
waarmee: In de behandelkamer.
= AMB
- Hij heeft al antibiotica. Wij dragen mondkapjes en rijden door.
* Hersenvliesontsteking/INTERN/IC/1/18-21
1 Door de snelle prik hield hij er niets aan over.
2 Hij is aan één oor doof geworden.
3 Hij overleed dezelfde nacht.

# trombosevlucht onwel 1 v52 bang stil
> Mijn been is twee keer zo dik als het andere en helemaal blauw. En nu word ik duizelig.
? Dik en blauw been, wordt duizelig
gebeurd: We kwamen gisteren terug uit Australië. Twintig uur vliegen.
aanspreekbaar: Ja, ik ben het zelf.
ademt!: Ik hijg een beetje.
leeftijd: Tweeënvijftig.
klachten!: Het klopt in mijn been. En ik slik de pil nog.
letsel: Nee, nergens tegenaan gestoten.
+nietbewegen: Mijn been ligt op een kussen.
+opvang: Mijn man wacht beneden.
waarmee: Op de bank.
= AMB
- Trombose in het hele been. Wij zijn bang voor haar longen.
* Trombose in het been/VAAT/SEH/1/50-54
1 Met verdunners was ze er na een maand vanaf.
2 Een stukje schoot los naar haar long, maar ze herstelt.
3 Het stolsel was sneller dan de ambulance.

# dialysearm onwel 1 m60 paniek stil
> Mijn arm spuit bloed! Waar ze me altijd aansluiten voor mijn nieren!
? Bloeding uit dialyse-arm
gebeurd: Ik deed mijn trui uit en de korst ging mee!
aanspreekbaar: Ja! Maar niet lang meer als dit zo doorgaat!
ademt: Ja!
leeftijd: Zestig!
klachten!: Nierpatiënt! Mijn bloed is altijd dun!
letsel!: Het spuit tot tegen de muur!
+druk: Ja! Ik druk met mijn duim! Het wordt minder!
+nietbewegen: Ik zit op de wc-bril met mijn arm omhoog!
waarmee: In de badkamer, alles is rood!
= AMB
- De bloeding is gestopt met een drukverband.
* Slagaderlijke bloeding uit arm/VAAT/SEH/1/58-62
1 De shunt is gemaakt. De badkamer moest opnieuw worden geschilderd.
2 Hij kreeg vier zakken bloed.
3 Hij werd bewusteloos naast het bad gevonden.

# stembanden kind 1 m36 bang stil uur=20-6
> Onze zoon blaft als een zeehond en hij krijgt geen lucht. Hij wordt er bang van.
? Kind met blafhoest en benauwdheid
gebeurd: Hij was verkouden. Hij werd wakker met die hoest.
aanspreekbaar: Ja, hij huilt zonder geluid.
ademt!: Je hoort een piep als hij inademt!
leeftijd!: Twee.
klachten!: Geen koorts. Het wordt erger als hij huilt.
letsel: De huid bij zijn hals trekt naar binnen.
+rustig: We zitten op het balkon, in de koude lucht.
+opvang: Mijn man zwaait bij de lantaarn.
waarmee: Op het balkon, met een deken om ons heen.
= AMB
- Pseudokroep. Hij mag vernevelen op schoot.
^ Hij is te moe om nog te hoesten. => AMB2 slechter:Kroep, uitgeput
* Kroep/KIND/KIND/2/2-3
1 De koude lucht hielp al. Hij viel in slaap met het masker op.
2 Hij bleef twee nachten op de kinderafdeling.
3 Zijn keel ging helemaal dicht.

# koortsbaby kind 1 v26 bang stil
> Mijn baby is zes weken en ze heeft negenendertig graden. Ze drinkt niet meer.
? Baby van zes weken met koorts
gebeurd: Ze huilde de hele nacht en nu is ze juist heel stil.
aanspreekbaar!: Ze kijkt me niet aan.
ademt!: Heel snel, met een kreuntje.
leeftijd: Zes weken.
klachten!: Geen natte luier sinds gisteravond.
letsel: Haar huid is vlekkerig.
+rustig: Ik heb haar tegen me aan.
+opvang: De deur is los.
waarmee: Op de rand van mijn bed.
= AMB
- Een baby die zo stil is, is erg ziek. Wij rijden met spoed.
* Baby met ernstige infectie/KIND/KIND/1/0-1
1 Het was een blaasontsteking. Na een week drinkt ze weer als een beer.
2 Ze lag twee weken in het ziekenhuis.
3 De infectie was sterker dan zij.

# knikker kind 1 v33 paniek stil
> Mijn zoontje heeft een knikker ingeslikt en hij kan niet ademen!
? Kind stikt in een knikker
gebeurd: Hij had hem in zijn mond en toen lachte hij!
aanspreekbaar!: Hij kijkt me aan, maar hij maakt geen geluid!
ademt!: Nee! Er komt niks uit!
leeftijd: Drie!
letsel: Hij wordt paars!
klachten: Het is net gebeurd!
+rustig: Ik klop op zijn rug! Kom op, spuug het uit!
+blijf: Ja! Zeg wat ik moet doen!
waarmee: In de speelkamer!
= AMB
- De knikker schoot eruit toen zij op zijn rug sloeg. Wij kijken hem na.
^ Hij is buiten kennis. Wij halen de knikker eruit met een tang. => AMB2 PO slechter:Verstikking
< Hij is slap! Hij doet zijn ogen dicht!
* Bijna gestikt/KIND/KIND/2/3-4
1 De knikker ligt nu op de kast. Hoog op de kast.
2 Hij bleef een nacht voor controle.
3 Hij kreeg te lang geen lucht.

# wiegje kind 1 m32 paniek stil
> Onze baby ademt niet! Hij ligt gewoon in zijn bedje! Hij is blauw!
? Baby ademt niet, gevonden in wieg
gebeurd: Ik ging kijken en hij bewoog niet!
aanspreekbaar!: Nee!
ademt!: Nee! Doe iets!
leeftijd!: Vier maanden!
klachten: Hij was een beetje snotterig!
letsel: Nee!
+reanimeer: Twee vingers, ja! Ik druk! Eén, twee, drie!
+opvang: Mijn vrouw staat in de deuropening!
waarmee: Op de commode!
= AMB
- Wij nemen het over. Er is een zwak hartje.
^ Wij reanimeren door en willen extra handen. => AMB2 PO slechter:Reanimatie baby
* Baby stopte met ademen/REA/KIND/1/0-1
1 Hij ademt weer zelf. Er staat nu een alarm naast zijn wieg.
2 Hij ligt op de kinder-IC. Ze wijken niet van zijn zijde.
3 Hij is overleden. De ambulance bleef nog uren bij zijn ouders.

# theedoek kind 2 v29 bang stil
> Mijn dochter heeft een pan soep over haar been gekregen. Ze gilt alles bij elkaar.
? Kind met brandwond door hete soep
gebeurd: Ze trok aan het snoer van de kookplaat.
aanspreekbaar: Ja, dat hoort u.
ademt: Ja, tussen het gillen door.
leeftijd!: Vijf.
letsel!: Haar hele bovenbeen is rood, met blaren.
klachten: Haar maillot plakt vast.
+rustig: Ze staat onder de lauwe kraan, al vijf minuten.
+opvang: Mijn buurvrouw doet open.
nietbewegen: Die maillot laten we zitten, ja.
waarmee: In de badkamer.
= AMB
- Goed gekoeld. Zij krijgt iets tegen de pijn door haar neus.
* Brandwond aan het been/BRAND/KIND/2/4-6
1 Er blijft bijna niets van te zien. Ze kreeg een knuffel mee.
2 Ze moest drie keer terug naar het brandwondencentrum.
3 Er werd te kort gekoeld. Ze heeft een huidtransplantatie nodig.

# schommel kind 2 m41 bang straat uur=9-20
@ bij de speeltuin
> Mijn zoon is van de schommel gevlogen en hij geeft steeds over.
? Kind gevallen van schommel, geeft over
gebeurd: Hij sprong eraf op het hoogste punt.
aanspreekbaar!: Ja, maar hij wil slapen.
ademt: Ja.
leeftijd!: Zeven.
klachten!: Hij heeft drie keer overgegeven.
letsel!: Een bult op zijn achterhoofd, zo groot als een ei.
+rustig: We zitten op het bankje. Niet slapen, vriend.
+opvang: Zijn zusje staat bij het hek.
waarmee: Op het bankje.
= AMB
- Een flinke hersenschudding. Hij gaat mee voor een scan.
^ Eén pupil is groter dan de andere. Dit is een bloeding. => AMB2 prio1 slechter:Bloeding in het hoofd
< Hij wordt niet meer goed wakker! Hij is zo suf!
* Hersenschudding/NEURO/KIND/2/6-8
1 Een week geen scherm. Dat vond hij erger dan de bult.
2 Er zat een kleine bloeding, die vanzelf wegtrok.
3 De bloeding werd te laat gevonden.

# ruggenprik kind 2 v35 kalm stil uur=8-17
@ op school
> Ik ben juf van groep vijf. Een leerling heeft een epileptische aanval gehad. Hij is nog erg suf.
? Leerling suf na epileptische aanval
gebeurd: Midden in het rekenen. Het duurde vier minuten.
aanspreekbaar!: Hij kijkt me aan, maar zegt nog niets.
ademt!: Ja, rustig.
leeftijd: Acht.
klachten!: Het is zijn eerste keer. Zijn moeder is onderweg.
letsel: Hij heeft op zijn tong gebeten.
+nietbewegen: Hij ligt op zijn zij in de leeshoek.
+opvang: Twee kinderen uit groep acht staan bij de deur.
waarmee: Naast hem. De klas zit in de gymzaal.
= AMB
- Hij komt langzaam bij. Voor onderzoek gaat hij mee.
^ Hij krijgt een nieuwe aanval en die stopt niet. => AMB2 prio1 slechter:Epilepsie, stopt niet
* Eerste epileptische aanval/KIND/KIND/2/7-9
1 De klas maakte een kaart met achtentwintig namen.
2 Hij slikt nu elke dag een pil.
3 De tweede aanval duurde veel te lang.

# zandbak kind 3 v31 kalm straat uur=9-20
@ bij de speeltuin
> Hoi, mijn dochtertje heeft een kraal in haar neus. Heel diep. Ze vindt het zelf grappig.
? Kind met kraal in de neus
gebeurd: Ze wilde kijken of hij paste. Hij past.
aanspreekbaar: Ja, ze zingt.
ademt!: Ja, door het andere gat.
leeftijd: Drie.
klachten!: Geen pijn. Ze vindt het jammer dat hij niet meer terugkomt.
letsel: Nee.
huisarts: O, de huisartsenpost. Natuurlijk.
waarmee: Op de rand van de zandbak.
! huisarts
1 De dokter blies in haar mond en de kraal vloog door de kamer.
2 Het gesprek duurde langer dan de behandeling.
3 Er reed een ambulance voor een kraal.

# hikken onwel 3 m64 verward stil
> Goedenavond, ik heb al drie uur de hik. Hik. Ik heb alles geprobeerd.
? Al drie uur de hik
gebeurd: Na het eten. Hik. Ik heb zelfs op mijn hoofd gestaan.
aanspreekbaar: Ja. Hik.
ademt!: Ja, met onderbrekingen.
leeftijd: Vierenzestig.
klachten!: Geen pijn. Alleen heel moe van het hikken.
letsel: Nee.
huisarts: De huisarts? Goed. Hik. Dank u.
waarmee: In mijn stoel.
! huisarts
1 Hij schrok zo van de wachtmuziek dat het over was.
2 Het gesprek duurde lang, met al dat gehik.
3 Er kwam een ambulance voor de hik.

# pleister val 3 v22 bang stil
> Ik heb me gesneden aan een blikje. Het bloedt niet meer, maar moet het gehecht worden?
? Klein sneetje in de vinger
gebeurd: Een blikje tomaten. Dat dekseltje is levensgevaarlijk.
letsel!: Een sneetje van een centimeter in mijn vinger.
klachten!: Nee, alleen een kloppend gevoel. Ik kan alles bewegen.
aanspreekbaar: Ja.
ademt: Ja.
leeftijd: Tweeëntwintig.
huisarts: O gelukkig, dan bel ik die. Sorry hoor.
waarmee: In de keuken, met een theedoek.
! huisarts
1 Een pleister was genoeg. Ze at toch maar pasta zonder saus.
2 Het gesprek hield de lijn lang bezet.
3 Er reed een ambulance voor een pleister.
`);
