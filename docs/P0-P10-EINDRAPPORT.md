# Eindrapport P0 tot en met P10

28 december 2026. Alles staat op `staging`. `main` (`5a55967`) en productie zijn niet gewijzigd.

**Het project is nog niet volledig afgerond.** Alle delen zijn gebouwd en getest, maar de punten onder Wat nog openstaat zijn niet gedaan of niet nagespeeld.

## Per deel
| Deel | Wat er nieuw is of hersteld |
|---|---|
| P0 | Alle 53 paden van de server getest op misbruik. `/api/kamer` gaf een serverfout bij een leeg verzoek |
| P1 | Zonder eigen opleidingscentrum geen misleidende knop of prijs meer |
| P2 en P3 | Weken willekeurig kopen en verkopen nagespeeld: het geld klopt altijd met de boekingen |
| P4 | Eenheden melden dat het meevalt en wie er terug kan |
| P5 | Zelf een incident maken, elke echte straat kiezen, alle incidenten terugzien |
| P6 | De vluchtauto volgt altijd een echte weg |
| P7 | Beoordelingsrapport, instellingen voor realisme, logboek met zoeken en filters, gegevens van bellers afgeschermd |
| P8 | Foutenlijst, versie, testcentrum, een speler overal uitloggen |
| P9 | Eigen werkplek per rol en scherm, klassieke layout met grepen |
| P10 | Onleesbare knoppen hersteld, ongebruikte code weg, snelheid en geheugen gemeten |

Details en bewijs staan in `P0-VOORTGANG.md` tot en met `P10-VOORTGANG.md`. De publicaties staan in `P0-P10-VOORTGANG.md`.

## Tests
- 2024 automatische tests, allemaal geslaagd, ook op GitHub bij `4cedc82`.
- 671 meldingen nagespeeld met goede keuzes: allemaal een 8 of hoger. Dat was voor de laatste wijziging aan P4.
- In de browser: hele meldingen op 360, 390, 768, 1280 en 1920, samen spelen met twee accounts en vijf losse vensters.
- Op de stagingsite zelf: account, dienst, straat zoeken, incident, alarmeren, rijden over de weg en herladen.

## Gegevens
Er is niets veranderd aan bestaande opslag en er is niets verwijderd. Nieuwe velden zijn optioneel, zodat oude diensten blijven werken. Reservekopieën van korpsen maakt het spel zelf.

Op staging staat nog een eigen proefaccount, met een naam die begint met `proef`.

## Wat nog openstaat
- Een voertuig verkopen, iemand ontslaan en overplaatsen: automatisch getest, niet in de browser.
- Een achtervolging op de stagingsite, met echte wegen: niet nagespeeld.
- Een groot incident met opschalen in de browser: niet tot het eind gespeeld.
- Geluid en stemmen: de code is nagelopen, maar niemand heeft geluisterd.
- Een eigen werkplek voor een andere rol dan Alles: alleen automatisch getest.
- Twee losse incidenten achteraf samenvoegen kan niet. Een tweede beller koppelen kan wel.
- Bij samen spelen krijgt elke browser de hele stand van de dienst. Het scherm verbergt wat nog niet gevraagd is, maar iemand met technische kennis kan het vinden.
- Productie is niet bijgewerkt. Dat was de afspraak.
