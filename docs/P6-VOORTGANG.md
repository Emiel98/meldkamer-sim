# P6: achtervolgingen

Bijgewerkt op 28 december 2026.

| Punt | Status | Controle |
|---|---|---|
| De vluchtauto volgt altijd een echte weg | In test | `test/bijzonder.test.ts` |
| Hij rijdt door en keert niet steeds om | In test | `test/bijzonder.test.ts` |
| Kaart met kenteken, snelheid en richting | In test (bestond al) | Browser |
| Stoppen bij gevaar telt als goede keuze | In test | `test/bijzonder.test.ts` |
| Na sluiten of staken is iedereen vrij | In test | `test/bijzonder.test.ts`, `test/duurproef.test.ts` |

## Nagespeeld met de echte wegen van staging
28 december, op `d40256e`. Op gewone snelheid 40 seconden gevolgd: de auto rijdt over de weg, 3 tot 17 meter per seconde, zonder sprongen of stilstaan. Na staken was iedereen vrij. Versnel je de tijd terwijl de weg nog wordt opgehaald, dan springt hij één keer vooruit; in het spel zelf kan dat niet, want de klok loopt gelijk met de echte tijd.

De beheerder kon een achtervolging wel zoeken, maar niet sturen: hij stond niet in de lijst. Dat is hersteld en nagespeeld.

Oorzaak van de rechte lijnen: de weg werd pas opgevraagd als de auto hem al op reed. Tot het antwoord kwam, tekende het spel een rechte lijn.
