# P5: meldingsworkflow en incidentbeheer

Bijgewerkt op 28 december 2026.

| Punt | Status | Controle |
|---|---|---|
| Zelf een incident maken, zonder beller | In test | `test/zelf.test.ts`, browser op 360, 390, 1024 en 1440 |
| Later een gesprek aan dat incident koppelen | In test | `test/zelf.test.ts`, browser op 1920 |
| Elke echte straat in je gebied kiezen, ook buiten de 160 adressen van de dienst | In test | `test/straatzoek.test.ts`, browser |
| Alle incidenten van een dienst terugzien, met tijdlijn, zoeken en filters | In test | `test/zelf.test.ts`, browser |
| Dubbele melding koppelen, notities, overdragen | In test (bestond al) | `test/sim.test.ts` |
| Twee losse incidenten achteraf samenvoegen | In test | `test/samenvoegen.test.ts`, `test/schermen.test.ts` op zes schermen, browser op 390, 1280 en 1920 |

## Samenvoegen
Bij Gegevens van een open incident staat een keuzelijst zodra er binnen 500 meter nog een incident openstaat. Eenheden, alarmen, kladblok, bijzonderheden en bellers gaan mee. Stond het andere incident op een verkeerd adres, dan rijden die eenheden door. Gaat het volgens de bellers om iets anders, dan blijven het er twee. Vervoer, arrestanten en achtervolgingen doen niet mee.
