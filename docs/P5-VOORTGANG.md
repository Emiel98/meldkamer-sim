# P5: meldingsworkflow en incidentbeheer

Bijgewerkt op 28 december 2026.

| Punt | Status | Controle |
|---|---|---|
| Zelf een incident maken, zonder beller | In test | `test/zelf.test.ts`, browser op 360, 390, 1024 en 1440 |
| Later een gesprek aan dat incident koppelen | In test | `test/zelf.test.ts`; nog niet in de browser |
| Elke echte straat in je gebied kiezen, ook buiten de 160 adressen van de dienst | In test | `test/straatzoek.test.ts`, browser |
| Alle incidenten van een dienst terugzien, met tijdlijn, zoeken en filters | In test | `test/zelf.test.ts`, browser |
| Dubbele melding koppelen, notities, overdragen | In test (bestond al) | `test/sim.test.ts` |

Twee losse incidenten achteraf samenvoegen kan niet. Een tweede beller koppel je tijdens het gesprek.
