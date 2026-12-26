/** Ambulance: vallen, sport, werk en ongelukken thuis. */
import { lees } from './lees';

export const GEWONDREEKS = lees(`
# ladderval val 1 v55 paniek stil uur=8-20
> Mijn man is van de ladder gevallen! Drie meter! Hij ligt op de tegels!
? Man drie meter gevallen van ladder
gebeurd: Hij was de goot aan het leegmaken en de ladder schoof weg!
aanspreekbaar!: Hij praat, maar hij weet niet welke dag het is!
ademt: Ja, het doet hem pijn!
letsel!: Zijn hoofd bloedt en hij kan zijn been niet bewegen!
leeftijd: Achtenvijftig!
klachten: Zijn rug doet pijn!
+nietbewegen: Hij wil opstaan! Blijf liggen, Kees!
+opvang: Het tuinhek is open!
waarmee: Naast hem op de grond!
= AMB
- Wij leggen hem op een plank. Zijn heup ligt niet goed.
^ Zijn bloeddruk zakt. Het bekken is gebroken. => AMB2 TS slechter:Bekken gebroken, veel bloedverlies
< Hij zegt niks meer! Hij is helemaal grijs!
* Val van hoogte, heup en hoofd/TRAUMA/TRAUMA/1/56-60
1 Na twee operaties loopt hij weer. De goot laat hij nu doen.
2 Hij revalideert nog maanden.
3 Hij bloedde inwendig en dat werd te laat gezien.

# badkamer val 2 v81 bang stil
> Ik ben gevallen in de badkamer en ik kan niet meer overeind. Ik lig hier al uren.
? Oudere vrouw gevallen, ligt al uren
gebeurd: Ik gleed uit over het matje. Ik kon net bij mijn telefoon.
aanspreekbaar: Ja kind, ik praat toch.
ademt: Ja.
letsel!: Mijn heup. En mijn ene been is korter dan het andere.
leeftijd!: Eenentachtig.
klachten!: Ik heb het zo koud. En ik heb dorst.
binnen: Ik woon alleen. De sleutel ligt onder de pot met geraniums.
+nietbewegen: Ik kan niet eens bewegen.
+rustig: Ik ben blij dat ik iemand hoor.
waarmee: Op de badkamervloer.
= AMB
- Mevrouw is koud tot op het bot. Haar heup is gebroken.
* Heup gebroken, onderkoeld/BOT/SEH/2/79-84
1 Ze heeft een nieuwe heup en een knop om haar hals.
2 Ze kan voorlopig niet terug naar huis.
3 Ze lag er te lang.

# skateboard val 2 m16 kalm straat uur=10-22
@ op de skatebaan
> Yo, mijn maat heeft zijn pols gebroken. Zijn hand staat er haaks op.
? Pols gebroken op skatebaan
gebeurd: Hij probeerde een trucje van drie traptreden hoog.
aanspreekbaar!: Ja, hij filmt het zelf.
ademt: Ja man.
letsel!: Zijn pols is een soort trap geworden.
leeftijd: Zeventien.
klachten: Hij wordt een beetje wit.
+nietbewegen: Hij houdt hem vast met zijn andere hand.
+rustig: Hij is chill.
waarmee: Boven op de baan.
= AMB
- De pols is gezet onder verdoving. Hij gaat mee voor een foto.
* Pols gebroken/BOT/SEH/3/16-18
1 Het filmpje werd tweehonderdduizend keer bekeken.
2 Hij kreeg een plaatje en tien schroeven.
3 De zenuw zat klem. Zijn duim blijft doof.

# hockeybal val 2 v19 gehaast straat uur=10-22 terrein=sport
@ op het hockeyveld
> Een speelster heeft een bal vol op haar gezicht gekregen. Haar oog zwelt helemaal dicht.
? Hockeybal tegen het gezicht
gebeurd: Een strafcorner. Ze stond op de lijn zonder masker.
aanspreekbaar!: Ja, ze huilt.
ademt: Door haar mond.
letsel!: Haar wang is ingedeukt. Echt ingedeukt.
leeftijd: Twintig.
klachten!: Ze ziet dubbel.
+druk: We houden er ijs tegen, heel zacht.
+rustig: Haar team staat om haar heen.
waarmee: In de dug-out.
= AMB
- De jukbeen is gebroken. Haar oog moet worden nagekeken.
* Jukbeen gebroken/TRAUMA/SEH/2/19-22
1 Haar gezicht is weer rond. Ze draagt nu altijd een masker.
2 Er zit een plaatje onder haar wang.
3 Ze verloor het zicht in dat oog.

# rugbyman val 1 m33 bang straat uur=10-20 terrein=sport
@ op het rugbyveld
> Een speler kreeg een kaakslag in de scrum en hij voelt zijn benen niet!
? Nekletsel bij rugby
gebeurd: De hele scrum zakte in, met acht man boven op hem.
aanspreekbaar!: Ja, hij is helemaal helder. Dat maakt het erger.
ademt!: Ja, alleen met zijn buik.
letsel!: Hij voelt niets onder zijn borst.
leeftijd: Vierentwintig.
klachten: Tintelingen in zijn handen.
+nietbewegen: Niemand komt aan hem. Ik houd zijn hoofd vast.
+opvang: Iemand rijdt het hek open.
waarmee: Midden op het veld.
= AMB
- Wij leggen hem met zes man op de plank.
* Nekletsel, geen gevoel in de benen/NEURO/TRAUMA/1/23-26
1 Het gevoel kwam dezelfde avond terug. Hij werd scheidsrechter.
2 Hij leert opnieuw lopen.
3 Hij is verlamd.

# schaats val 2 v45 kalm wind uur=9-22 maand=11-2
@ op de ijsbaan
> Er is iemand over de vingers van een meisje geschaatst.
? Vingers geraakt door schaats
gebeurd: Ze viel en de volgende kon niet meer stoppen.
aanspreekbaar: Ja, ze is flink.
ademt: Ja.
letsel!: Twee vingers, tot op het bot. Eentje hangt er een beetje bij.
leeftijd!: Twaalf.
klachten: Ze heeft het koud.
+druk: Er zit een sjaal omheen en we houden haar hand omhoog.
+opvang: De ijsmeester staat bij de ingang.
waarmee: Bij de warme chocolademelk.
= AMB
- De vingers zijn verbonden. Zij gaat naar de handchirurg.
* Diepe snee in twee vingers/WOND/KIND/2/11-13
1 Ze kan alles weer bewegen. De chocolademelk was gratis.
2 Eén vinger blijft een beetje krom.
3 Het topje van een vinger was niet meer te redden.

# yogales val 3 v36 kalm stil uur=8-22
> Hallo, ik zit vast in een yogahouding. Ik krijg mijn rug niet meer recht.
? Rug zit vast bij yoga
gebeurd: Het heet de duif. Ik ben nu dus een duif.
aanspreekbaar: Ja, heel erg.
ademt: Ja, dat hebben we geoefend.
letsel!: Nee, geen letsel. Het schoot erin.
leeftijd: Zesendertig.
klachten!: Geen tintelingen. Ik kan mijn tenen bewegen en gewoon plassen.
huisarts: Goed, die bel ik. Mijn vriend moet de telefoon wel vasthouden.
waarmee: Op een matje in de woonkamer.
! huisarts
1 Met een warme kruik was ze na een uur weer mens.
2 Het gesprek duurde langer dan de yogales.
3 Er reed een ambulance voor een duif.

# mountainrots zwaar 1 m26 paniek wind terrein=natuur uur=8-21
@ in het bos
> Mijn vriend is met zijn fiets in een kuil geknald! Zijn stuur zit in zijn buik!
? Mountainbiker met stuur in de buik
gebeurd: Hij nam een sprong en landde op zijn stuur!
aanspreekbaar!: Ja, hij kreunt!
ademt: Heel snel!
letsel!: Er zit een gat in zijn buik! Het bloedt niet eens veel!
leeftijd: Zevenentwintig!
klachten: Hij heeft het koud!
+druk: Ik druk eromheen met mijn shirt!
+nietbewegen: Hij ligt op zijn rug!
+opvang: Een andere fietser rijdt terug naar de parkeerplaats!
waarmee: Bij paaltje twaalf!
= AMB PO
- Er is iets geraakt vanbinnen. Wij moeten snel het bos uit.
^ Hij is in shock. Dit redden wij niet over het bospad. => MMT TS slechter:Inwendige bloeding, shock
* Buikletsel/TRAUMA/TRAUMA/1/25-29
1 Zijn milt is eruit, zijn fiets hangt aan de muur.
2 Hij lag drie weken in het ziekenhuis.
3 Hij bloedde dood op het bospad.

# paardentrap zwaar 1 v21 paniek wind uur=7-22
@ op de manege
> Een meisje heeft een trap van een paard gekregen! Vol op haar borst!
? Trap van paard tegen de borst
gebeurd: Ze liep achter hem langs en hij schrok!
aanspreekbaar!: Ze kijkt, maar ze kan niet praten!
ademt!: Ze hapt naar lucht!
letsel!: Je ziet een hoef op haar bodywarmer!
leeftijd: Vijftien!
klachten: Ze wordt blauw!
+nietbewegen: Ze ligt in het zand, niemand raakt haar aan!
+opvang: Het hek van de bak is open!
waarmee: In de binnenbak!
= AMB PO
- Gebroken ribben en een ingeklapte long.
^ De druk in haar borst loopt op. Wij willen de helikopter. => MMT TS slechter:Long ingeklapt, onder druk
* Borstletsel door trap/TRAUMA/TRAUMA/1/14-16
1 Ze ademt weer vrij. Het paard kreeg een standje.
2 Ze lag een week op de intensive care.
3 Haar hart was geraakt.

# cirkelzaag werk 1 m52 bang straat uur=7-20
@ in de werkplaats
> Ik heb mijn duim eraf gezaagd. Hij ligt hier voor me op de werkbank.
? Duim afgezaagd
gebeurd: Ik keek even op. Meer niet.
aanspreekbaar: Ja, ik ben er nog. Ik zit.
ademt: Ja.
letsel!: Mijn linkerduim. Helemaal.
leeftijd: Tweeënvijftig.
klachten!: Ik word een beetje licht in mijn hoofd.
+druk: Ik knijp er een schone theedoek omheen.
+nietbewegen: Ik ga op de grond zitten. Goed.
+opvang: De roldeur staat open.
waarmee: Op de vloer, tegen de werkbank.
= AMB
- De duim gaat mee, droog verpakt en gekoeld.
* Duim afgezaagd/TRAUMA/SEH/2/50-54
1 De duim zit er weer aan. Hij steekt hem op als je ernaar vraagt.
2 De duim zit eraan, maar buigt niet meer.
3 Er kon niets meer aan worden gezet.

# spijkerpistool werk 2 m24 kalm straat uur=7-18
@ op de bouwplaats
> Mijn collega heeft een spijker door zijn voet geschoten. Hij zit vast aan de vloer.
? Spijker door voet, vast aan de vloer
gebeurd: Het spijkerpistool ging af toen hij hem neerzette.
aanspreekbaar: Ja, hij lacht erom. Een beetje raar wel.
ademt: Ja.
letsel!: Dwars door zijn schoen. Negen centimeter.
bekneld!: Ja, hij zit vast aan een plank.
leeftijd: Drieëntwintig.
klachten: Hij wordt wit.
+nietbewegen: We trekken er niet aan.
+opvang: De voorman staat bij het hek.
waarmee: Op de eerste verdieping, bij de trap.
= AMB
- Wij zagen de plank om zijn voet heen los. Die gaat mee.
* Spijker door de voet/WOND/SEH/3/21-26
1 De spijker miste alle botten. Hij draagt hem aan een ketting.
2 De wond raakte ontstoken.
3 Ze trokken hem er zelf uit en toen begon het pas echt te bloeden.

# betonmolen werk 1 v31 paniek straat uur=7-18
@ op de bouwplaats
> Zijn arm zit in de betonmolen! De molen staat stil, maar zijn arm zit klem!
? Arm vast in betonmolen
gebeurd: Zijn mouw werd gegrepen!
aanspreekbaar!: Ja! Hij schreeuwt!
ademt: Ja!
letsel!: Zijn hele arm! Ik durf niet te kijken!
bekneld!: Ja, tot zijn schouder!
leeftijd: Negenendertig!
veilig: De stekker is eruit!
+nietbewegen: Niemand draait aan die molen!
+rustig: Blijf bij me, Marek!
waarmee: Naast de molen!
= AMB
- De arm is op drie plekken gebroken. Hij krijgt pijnstilling.
~ Wij krijgen hem niet los. Graag de brandweer. => HV
* Arm verbrijzeld/TRAUMA/TRAUMA/1/37-41
1 Zijn arm is gered met twee platen en veel schroeven.
2 Zijn hand doet het nog maar half.
3 De arm moest eraf.

# keukenmes val 2 m29 gehaast straat uur=11-23
@ in het restaurant
> Onze kok heeft in zijn hand gesneden. We krijgen het niet dicht.
? Diepe snee in hand van kok
gebeurd: Hij was oesters aan het openen en schoot uit.
aanspreekbaar: Ja, hij wil doorwerken.
ademt: Ja.
letsel!: Dwars door zijn handpalm. Je kunt erin kijken.
leeftijd: Vierendertig.
klachten!: Hij kan zijn pink niet buigen.
+druk: Met vier theedoeken en de souschef.
+rustig: Ga nou zitten, chef.
waarmee: In de keuken.
= AMB
- Een pees is door. Hij moet naar de handchirurg.
* Pees doorgesneden in de hand/WOND/SEH/2/32-36
1 Na zes weken stond hij weer achter het fornuis.
2 Zijn pink blijft recht. Chique, zegt hij.
3 De wond raakte ontstoken en hij verloor kracht in zijn hand.

# glasdeur val 1 v39 paniek stil
> Mijn zoon is dwars door de glazen deur gerend! Er zit glas in zijn been!
? Jongen door glazen deur gerend
gebeurd: Hij zag niet dat hij dicht was!
aanspreekbaar: Ja, hij gilt!
ademt: Ja!
letsel!: Een groot stuk in zijn bovenbeen! Het bloedt heel hard!
leeftijd!: Negen!
klachten!: Hij is zo wit!
+druk: Ik druk eromheen, niet op het glas!
+nietbewegen: Hij ligt op de vloer!
+opvang: Zijn vader veegt de gang schoon!
waarmee: In de gang, tussen het glas!
= AMB
- Het glas blijft zitten. Er zit een knelverband om zijn been.
^ De slagader is geraakt. Hij verliest te veel bloed. => AMB2 PO slechter:Slagader in been geraakt
< Er komt steeds meer bloed! Het stopt niet!
* Glas in het bovenbeen/TRAUMA/KIND/1/8-10
1 Vijfentwintig hechtingen en een sticker op elke deur.
2 Hij moest twee keer worden geopereerd.
3 Hij verloor te veel bloed.

# wipplank val 3 m35 kalm straat uur=9-20
@ in het park
> Goedemiddag, mijn dochter heeft een tand door haar lip. Het ziet er erger uit dan het is, geloof ik.
? Tand door de lip
gebeurd: De wip kwam sneller omhoog dan zij dacht.
aanspreekbaar!: Ja, ze eet alweer een koekje.
ademt: Ja.
letsel!: Een gaatje in haar onderlip. Het bloeden is gestopt.
leeftijd: Zes.
klachten: Nee, ze wil weer op de wip.
huisarts: Ja, natuurlijk. De huisartsenpost. Dank u wel.
waarmee: Op een bankje in het park.
! huisarts
1 Eén hechting en een ijsje.
2 Het gesprek duurde langer dan nodig.
3 Er reed een ambulance voor een gaatje.

# hondenbeet val 2 v27 bang straat
@ in het park
> Een hond heeft in mijn gezicht gebeten. Mijn wang hangt open.
? Hondenbeet in het gezicht
gebeurd: Ik wilde hem aaien. De eigenaar zei dat het mocht.
aanspreekbaar: Ja, maar ik tril.
ademt: Ja.
letsel!: Mijn wang en mijn lip. Ik proef bloed.
leeftijd: Zevenentwintig.
dader!: De hond zit aan de lijn. Die man zegt steeds sorry.
klachten: Ik ben misselijk.
+druk: Met mijn sjaal, ja.
+rustig: Er zit een mevrouw naast me.
waarmee: Op een bankje bij de vijver.
= AMB
- Zij moet naar de plastisch chirurg. Wij bedekken de wond.
~ De eigenaar wil weglopen. Graag de politie. => PO
* Bijtwond in het gezicht/WOND/SEH/2/25-29
1 Er is bijna niets van te zien. De hond draagt nu een muilkorf.
2 Ze houdt een litteken.
3 De wond raakte ernstig ontstoken.

# champagne val 2 v52 gehaast feest uur=17-3
> Mijn zwager kreeg een champagnekurk in zijn oog! Hij ziet niks meer!
? Champagnekurk in het oog
gebeurd: Hij boog er zelf overheen! Om te kijken of hij al loskwam!
aanspreekbaar: Ja, hij jammert!
ademt: Ja.
letsel!: Zijn oog is rood en er zit bloed in!
leeftijd: Vijfenveertig.
klachten!: Hij ziet alleen licht en donker.
+nietbewegen: Hij zit rechtop met zijn hoofd stil.
+rustig: Iedereen is stil, de muziek is uit.
afstand: We komen er niet aan.
waarmee: Bij hem, op de keukenstoel.
= AMB
- Een bloeding in het oog. Hij moet plat en stil mee.
* Bloeding in het oog/OOG/SEH/2/43-47
1 Hij ziet weer alles. Hij opent alleen nog wijn met een schroefdop.
2 Hij draagt nu een bril.
3 Hij raakte het zicht in zijn oog kwijt.

# barbecuevlam zwaar 1 m43 paniek vuur uur=15-22 maand=4-9
> Mijn broer gooide spiritus op de barbecue en nu heeft hij in brand gestaan!
? Man heeft in brand gestaan door spiritus
gebeurd: Er kwam een steekvlam langs de fles omhoog! Hij was één grote fakkel!
aanspreekbaar!: Ja, hij zegt dat het niet eens pijn doet!
ademt!: Hij is hees! Zijn neusharen zijn weg!
letsel!: Zijn gezicht, zijn borst en zijn armen!
leeftijd: Vierenveertig!
vuur: Het is uit! We hebben hem in het zwembadje gelegd!
aantal: Alleen hij!
+rustig: Hij wil steeds in de spiegel kijken!
+opvang: Mijn dochter staat bij de oprit!
waarmee: In de tuin!
= AMB PO
- Dertig procent verbrand. Zijn luchtweg is ook geraakt.
^ Zijn keel zwelt dicht. Wij moeten hem nu in slaap brengen. => MMT AMB2 slechter:Brandwonden, luchtweg zwelt dicht
* Brandwonden, hees/BRAND/TRAUMA/1/42-46
1 Hij lag vijf weken in het brandwondencentrum en is weer thuis.
2 Hij moet nog jaren behandeld worden.
3 Zijn keel zwol dicht voordat er hulp was.

# trapauto val 1 v44 bang stil
> Mijn man heeft de auto op zijn been laten zakken. De krik schoot weg.
? Man met been onder de auto
gebeurd: Hij lag eronder om olie te verversen!
aanspreekbaar!: Ja, hij praat nog rustig.
ademt: Ja, ja.
letsel!: Zijn been ligt onder het wiel. Zijn voet is koud.
bekneld!: Ja! We krijgen hem niet opgetild!
leeftijd: Negenenveertig.
klachten: Hij voelt zijn tenen niet.
+nietbewegen: Hij blijft liggen. Hij kan niet anders.
+opvang: Ik zet de garagedeur open.
waarmee: In de garage, naast de auto.
= AMB
- Er zit nog bloed in zijn been. Wij geven alvast vocht.
~ Hij zit klem onder de auto. Graag de brandweer. => HV TS
* Been bekneld geweest/TRAUMA/TRAUMA/2/47-51
1 Het been bleef gespaard. De auto gaat nu naar de garage.
2 Hij kan weer lopen met een brace.
3 Zijn been kreeg te lang geen bloed.

# hoogslaper val 2 v34 bang stil uur=20-8
> Onze zoon is uit zijn hoogslaper gevallen. Hij heeft pijn in zijn nek.
? Kind uit hoogslaper gevallen, pijn in de nek
gebeurd: We hoorden een klap. Hij lag op de vloer naast zijn robot.
aanspreekbaar!: Ja, hij huilt zachtjes.
ademt: Ja.
letsel!: Zijn nek doet zeer en hij houdt zijn hoofd scheef.
leeftijd: Acht.
klachten!: Hij kan alles bewegen. Zijn vingers tintelen een beetje.
+nietbewegen: Hij ligt stil. Ik houd zijn hoofd vast.
+rustig: Zijn robot ligt in zijn arm.
waarmee: Op zijn kamer.
= AMB
- Kraag om, plank eronder, en de robot mag mee.
* Nek gekneusd/BOT/KIND/3/7-9
1 De nek was alleen gekneusd. Het bed is een halve meter lager.
2 Er zat een scheurtje in een wervel. Hij draagt zes weken een kraag.
3 De wervel verschoof toen hij werd opgetild.

# grasveldblik zwaar 1 m59 gehaast wind uur=8-20 maand=4-10
> Mijn buurman is met zijn zitmaaier omgekiept, de sloot in! Het ding ligt boven op hem!
? Man onder zitmaaier in de sloot
gebeurd: De kant zakte weg! Hij ging zo achterover!
aanspreekbaar!: Zijn hoofd is boven water! Hij roept!
ademt: Moeilijk, dat ding ligt op zijn borst!
letsel!: Zijn been zit onder het mes! De motor is afgeslagen!
bekneld!: Ja, hij kan geen kant op!
leeftijd: Tweeënzeventig!
klachten: Het water is ijskoud!
+nietbewegen: Ik houd zijn hoofd omhoog!
+opvang: Mijn vrouw staat aan de weg!
waarmee: Tot mijn middel in de sloot!
= AMB PO
- Wij houden zijn hoofd boven water. Hij is erg koud.
~ Wij krijgen die maaier niet weg. Graag de brandweer. => HV TS
* Been en borst bekneld/TRAUMA/TRAUMA/1/70-74
1 Hij leeft nog. Zijn gras wordt nu gemaaid door schapen.
2 Hij verloor een voet.
3 De kant zakte verder weg en het water steeg.

# tractorval zwaar 1 v48 bang wind uur=6-22
@ op de boerderij
> Mijn vader is onder zijn eigen trekker gekomen. Hij stond niet op de handrem.
? Man overreden door eigen trekker
gebeurd: Hij stapte af om het hek te openen en toen rolde hij door.
aanspreekbaar!: Hij kreunt. Hij zegt mijn naam.
ademt!: Het gaat raar, zijn borst beweegt scheef.
letsel!: Over zijn borst en zijn arm.
leeftijd: Achtenzestig.
klachten: Hij spuugt bloed.
+nietbewegen: Hij ligt in de modder, ik zit naast hem.
+opvang: Mijn broer rijdt met zijn auto naar de weg.
waarmee: Bij het hek van het achterste land.
= AMB PO
- Meerdere ribben gebroken. Hij krijgt te weinig lucht.
^ Hij kan zelf niet meer ademen. => MMT TS slechter:Borstkas ingedrukt
* Borstkas ingedrukt/TRAUMA/TRAUMA/1/66-70
1 Hij kwam er na een maand bovenop. De handrem is vervangen.
2 Hij lag weken aan de beademing.
3 Hij overleed op zijn eigen land.

# kettingbotsfiets meer 1 v30 paniek straat uur=8-20
@ op het fietspad
> Er zijn wel tien wielrenners over elkaar gevallen! Ze liggen op een hoop!
? Valpartij met wielrenners
gebeurd: De voorste raakte een paaltje en de rest kon niet meer remmen!
aantal!: Tien of twaalf! Vier staan niet op!
aanspreekbaar!: Eentje niet! Hij ligt met zijn gezicht op de grond!
letsel!: Gebroken sleutelbeenderen, een bebloed gezicht!
ademt: Die ene ademt, ik hoor hem snurken!
rijbaan: Het fietspad is dicht, ze liggen ook op de weg!
+afstand: Er staat een auto dwars voor ons!
+nietbewegen: Ik houd het hoofd van die ene vast!
waarmee: Bij het paaltje!
= AMB2 PO
- Vier gewonden, één ernstig. De rest is geschaafd.
^ De ernstige gewonde gaat achteruit. Wij komen handen tekort. => AMB3 MMT TS
* Hersenletsel/NEURO/TRAUMA/1/30-55
* Sleutelbeen gebroken/BOT/SEH/3/28-60
* Schaafwonden/WOND/SEH/3/25-60/blijft
1 Iedereen herstelt. Het paaltje is weggehaald.
2 Eén renner ligt nog in slaap.
3 Eén renner overleefde de val niet.

# tribuneplank meer 1 m47 gehaast feest uur=13-23
@ in de sporthal
> De uitschuiftribune is ingezakt! Er zaten allemaal ouders op!
? Tribune ingezakt in sporthal
gebeurd: Bij het laatste punt sprong iedereen op en toen klapte hij in!
aantal!: Vijfentwintig mensen zaten erop! Zes kunnen er niet opstaan!
letsel!: Vooral benen! Een vrouw heeft haar enkel achterstevoren!
bekneld!: Een jongetje zit met zijn voet tussen de planken!
aanspreekbaar: Ja, allemaal!
ademt: Ja!
+rustig: Ik heb een microfoon, ik praat met iedereen!
+opvang: De nooddeur naar de parkeerplaats is open!
waarmee: In de hal, bij de jurytafel!
= AMB2 OVDG TS
- Zes gewonden. Wij zagen de voet van de jongen vrij.
* Enkel gebroken en verdraaid/BOT/SEH/2/30-55
* Voet bekneld geweest/KIND/KIND/2/6-9
* Kneuzingen/WOND/SEH/3/25-65/blijft
1 De finale werd uitgespeeld in een andere hal.
2 Drie ouders zijn geopereerd.
3 Het duurde te lang voor de jongen vrij was.

# springkussen meer 1 v32 paniek wind uur=10-20 maand=4-10
@ op het buurtfeest
> Het springkussen is de lucht in gewaaid! Er zaten kinderen in!
? Springkussen weggewaaid met kinderen erin
gebeurd: Eén windvlaag! Hij ging over de auto's heen!
aantal!: Vijf kinderen! Twee zijn eruit gevallen!
aanspreekbaar!: Eentje huilt, de andere is heel stil!
ademt: Ja, allebei!
letsel!: Die stille heeft een bult en zijn been ligt raar!
leeftijd: Tussen de vier en de zeven!
bekneld: Er hangen er nog drie in, tegen een schutting!
+nietbewegen: Niemand tilt hem op!
+rustig: Alle ouders staan te schreeuwen!
waarmee: Bij de limonadekraam!
= AMB2 TS PO
- Vijf kinderen gevonden. Twee gaan mee.
^ De stille jongen wordt niet meer wakker. => AMB3 MMT
* Hoofdletsel en gebroken been/KIND/KIND/1/4-7
* Arm gebroken/KIND/KIND/3/4-7
* Geschrokken/KIND/KIND/3/4-7/blijft
1 Twee kinderen in het gips, vijf knuffels. Het kussen lag in een andere wijk.
2 De jongen lag een week op de kinder-IC.
3 Hulp kwam te laat voor de jongen.

# tuinslang val 2 m66 kalm stil
> Goedemorgen. Mijn vrouw is over de tuinslang gestruikeld. Haar arm hangt er gek bij.
? Schouder uit de kom na val
gebeurd: Ik had hem laten liggen. Dat hoor ik nog jaren.
aanspreekbaar: Ja. Ze geeft mij de schuld.
ademt: Ja.
letsel!: Haar schouder is hoekig. Ze houdt haar arm vast.
leeftijd: Vierenzestig.
klachten!: Haar hand tintelt.
+nietbewegen: Ze zit op een tuinstoel, met een kussen onder haar arm.
+rustig: Ik zeg maar even niets.
waarmee: Op het terras.
= AMB
- Schouder uit de kom. Zij krijgt eerst iets tegen de pijn.
* Schouder uit de kom/BOT/SEH/3/62-66
1 De schouder schoot terug. Hij rolt nu elke avond de slang op.
2 Er was ook een botje gebroken.
3 Een zenuw bleef klem zitten. Haar hand blijft slap.

# ringvinger val 3 v24 bang stil
> Mijn ring zit vast en mijn vinger wordt steeds dikker. Hij is al een beetje paars.
? Ring zit vast om dikke vinger
gebeurd: Ik paste de ring van mijn oma. Die had dunne vingers.
aanspreekbaar: Ja.
ademt: Ja.
letsel!: Mijn vinger is dik, maar hij is nog warm.
leeftijd: Vierentwintig.
klachten!: Het klopt. Ik voel nog alles.
huisarts: Oké, ik wist niet dat zij dat ook konden.
waarmee: Bij de kraan, met een fles zeep.
! huisarts
1 De huisarts kreeg hem eraf met een touwtje. Oma's ring is nog heel.
2 Het gesprek duurde lang en de vinger werd dikker.
3 Er kwam een ambulance voor een ring.

# elektrischhek werk 2 m50 kalm wind uur=6-21
@ op de boerderij
> Een van mijn mannen heeft een klap gehad van de krachtstroom. Hij zegt dat het gaat, maar hij rilt.
? Man kreeg klap van krachtstroom
gebeurd: Hij stak een natte stekker in het stopcontact.
aanspreekbaar!: Ja, hij praat.
ademt: Ja.
letsel!: Een zwart plekje op zijn duim en één op zijn elleboog.
leeftijd: Achtentwintig.
klachten!: Zijn hart bonkt en slaat af en toe over, zegt hij.
veilig: De stroom is eraf.
+nietbewegen: Hij zit op een baal stro.
+opvang: De hond zit binnen.
waarmee: In de stal.
= AMB
- Zijn hartslag is onregelmatig. Hij moet aan de bewaking.
^ Zijn hart slaat op hol. Wij geven een schok. => AMB2 prio1 slechter:Hartritmestoornis door stroom
* Stroomstoot, onregelmatig hart/HART/HART/2/26-30
1 Na een nacht aan de monitor mocht hij weer melken.
2 Hij heeft een brandwond die dieper was dan gedacht.
3 Zijn hart stopte een uur later alsnog.

# zeilboom zwaar 1 m38 paniek water uur=9-21 maand=4-10 terrein=water
@ bij de jachthaven
> Mijn broer heeft de giek tegen zijn hoofd gekregen! Hij is overboord geslagen, maar ik heb hem weer aan boord!
? Man met hoofdletsel op zeilboot
gebeurd: De wind draaide en die balk kwam met een rotvaart over!
aanspreekbaar!: Nee! Hij snurkt!
ademt!: Ja, maar met lange pauzes!
letsel!: Er loopt bloed uit zijn oor!
leeftijd: Veertig!
klachten: Hij heeft ook water binnengekregen!
+nietbewegen: Ik houd zijn hoofd tussen mijn knieën!
+opvang: Ik vaar nu naar de steiger bij de vlaggen!
waarmee: Op het water, vijf minuten van de steiger!
= AMB PO
- Ernstig hoofdletsel. Wij willen een arts erbij.
^ Hij ademt niet meer zelf. => MMT TS slechter:Schedelbreuk, ademt niet zelf
* Schedelbreuk/NEURO/TRAUMA/1/38-42
1 Hij is geopereerd en herstelt. De boot heet nu Dikke Bult.
2 Hij moet opnieuw leren praten.
3 Hij overleed in de haven.
`);
