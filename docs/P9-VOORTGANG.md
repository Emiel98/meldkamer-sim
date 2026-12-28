# P9 – Aanpasbare werkplekken

Bijgewerkt op 28 december 2026. Alleen staging.

| Onderdeel | Status | Bewijs |
|---|---|---|
| Verplaatsen, breedte en hoogte | In test | `test/werkplekindeling.test.ts` (ook 3000 willekeurige stappen), browser op 1440, 1920 en 2560 |
| Tonen en verbergen | In test | Idem |
| Per rol en per schermmaat bewaren | In test | Bewaren na herladen nagespeeld als Alles. Een andere rol is alleen automatisch getest, want wie alleen speelt, heeft altijd alles |
| Herstel standaard | In test | Browser op 1440, 1920 en 2560 |
| Klassieke layout | In test | Grepen slepen, dubbelklik en herstel in de browser op 1280 |
| Meerdere monitoren | In test | Vijf losse vensters tegelijk, een nieuw incident komt meteen in het andere venster |
| Telefoon en tablet (360, 390, 768, 1024, 1280) | In test | Hele melding nagespeeld, zie P7.12 |

## Problemen en oplossingen
- Verplaatsen veranderde de maat. Nu ruilen panelen van plek.
- Groter maken kon niet als de wand vol was. Nu schuift de scheiding en geven de buren ruimte.
- Een bewaarde indeling kwam niet terug, door dezelfde fout in `lees()` als bij P7.8.
