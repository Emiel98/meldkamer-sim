# P4: meldingen en scenario's

Bijgewerkt op 28 december 2026.

| Punt | Status | Controle |
|---|---|---|
| 751 meldingen in 69 soorten, voor alle drie de diensten | In test (bestond al) | `test/sim.test.ts` speelt ze na |
| Elke melding loopt met goede keuzes goed af | In test | 671 nagespeeld met `proefId()`: allemaal een 8 of hoger |
| 244 meldingen kunnen erger worden, 38 zijn een groot incident | In test (bestond al) | `test/erger.test.ts`, `test/bijzonder.test.ts` |
| Het valt mee: een eenheid ter plaatse zegt wie er terug kan, met een knop Stuur terug | In test | `test/meevaller.test.ts`: het cijfer is nooit lager als je iemand terugstuurt. Browser op 360, 1280 en 1920 |
| Tijd van de dag, maand, weer, drukte en vrije eenheden | In test (bestond al) | `test/tijd.test.ts`, `test/ruimte.test.ts` |
| Loos alarm, vage en tegenstrijdige bellers | In test (bestond al) | `test/lastig.test.ts` |
| Meer bellers over hetzelfde | In test (bestond al) | `test/sim.test.ts` |
| In de browser gespeeld: woningbrand, reanimatie, ongeval, vermissing, verward persoon | In test | Browser op 360, 390, 768, 1280 en 1920 |

De overige meldingen (gepland vervoer, brandmelders, doorverwijzen en lastige bellers) hebben een eigen verloop en worden door `test/sim.test.ts` en `test/lastig.test.ts` gespeeld.
