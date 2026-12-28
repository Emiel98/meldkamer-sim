# Eindrapport P0 tot en met P10

28 december 2026. Alles staat op `staging`. `main` (`5a55967`) en productie zijn niet gewijzigd.

**Het project is nog niet volledig afgerond.** Alle delen zijn gebouwd, getest en nagespeeld. Wat rest, staat onder Wat nog openstaat.

## Per deel
| Deel | Wat er nieuw is of hersteld |
|---|---|
| P0 | Alle 53 paden van de server getest op misbruik. `/api/kamer` gaf een serverfout bij een leeg verzoek |
| P1 | Zonder eigen opleidingscentrum geen misleidende knop of prijs meer |
| P2 en P3 | Weken willekeurig kopen en verkopen nagespeeld: het geld klopt altijd met de boekingen |
| P4 | Eenheden melden dat het meevalt en wie er terug kan |
| P5 | Zelf een incident maken, elke echte straat kiezen, alle incidenten terugzien, twee incidenten samenvoegen |
| P6 | De vluchtauto volgt altijd een echte weg, en de beheerder kan een achtervolging sturen |
| P7 | Beoordelingsrapport, instellingen voor realisme, logboek met zoeken en filters, gegevens van bellers afgeschermd. Medespelers krijgen niet meer wat nog moet gebeuren. Uitnodigingen komen altijd aan |
| P8 | Foutenlijst, versie, testcentrum, een speler overal uitloggen |
| P9 | Eigen werkplek per rol en scherm, klassieke layout met grepen |
| P10 | Onleesbare knoppen hersteld, ongebruikte code weg, snelheid en geheugen gemeten |

Details en bewijs staan in `P0-VOORTGANG.md` tot en met `P10-VOORTGANG.md`. De publicaties staan in `P0-P10-VOORTGANG.md`.

## Tests
- 2742 automatische tests, allemaal geslaagd.
- 671 meldingen nagespeeld met goede keuzes: het laagste cijfer is een 9,3.
- In de browser: hele meldingen op 360, 390, 768, 1280 en 1920, samen spelen met twee accounts en vijf losse vensters.
- In de browser op telefoon en computer: tweede post openen, voertuig en collega overplaatsen, voertuig verkopen, afscheid nemen. Een grote brand van opnemen tot rapport, met drie keer opschalen, NL-Alert en GRIP. Een eigen indeling voor Aanname naast die voor Alles.
- Met drie man: Aanname, Alle uitgiftes en een beheerder die steeds van speler wisselt, meekijkt (ongezien en met pin), meldingen en berichten stuurt en instellingen aanpast.
- Samen spelen: de leider valt weg, de ander neemt alles over, en de leider krijgt de dienst terug.
- Op de stagingsite zelf: uitnodigen en meedoen met twee accounts, een achtervolging over echte wegen, account, dienst, straat zoeken, incident, alarmeren, rijden over de weg en herladen.

## Gegevens
Er is niets veranderd aan bestaande opslag en er is niets verwijderd. Nieuwe velden zijn optioneel, zodat oude diensten blijven werken. Reservekopieën van korpsen maakt het spel zelf.

Op staging staan nog twee eigen proefaccounts, met een naam die begint met `proef`.

## Wat nog openstaat
- Geluid en stemmen: de code is nagelopen, maar niemand heeft geluisterd.
- Bij samen spelen weet de browser van een medespeler welke melding het is. Iemand met technische kennis kan daarmee opzoeken wat de beller nog gaat vertellen. Wat er straks nog komt, krijgt hij niet meer.
- Productie is niet bijgewerkt. Dat was de afspraak.
