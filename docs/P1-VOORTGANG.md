# P1: personeel, werving en opleidingen

Bijgewerkt op 28 december 2026.

| Punt | Status | Controle |
|---|---|---|
| Zonder eigen opleidingscentrum geen opleiding | In test | Server weigert (`les` in `src/spel/korps.ts`), `test/korps.test.ts` |
| Opleidingsscherm toont zonder centrum geen knop met een prijs meer, alleen wat het per persoon kost | In test | Browser |
| Te weinig plaatsen staat er nu bij, met hoeveel er vrij zijn | Geïmplementeerd | Nog niet in de browser nagespeeld |
| Teksten over externe scholen aangepast | Geïmplementeerd | Nog niet in de browser nagespeeld |
| Basispersoneel altijd aan te nemen, specialisten wisselen | In test | `test/korps.test.ts` |
| Kopen, opleiden en overplaatsen in de browser | Niet gestart | |

## Nagespeeld op 28 december
- Aannemen met een dubbelklik kost maar één keer geld.
- Opleidingscentrum van € 500.000 kopen, daarna een medewerker op opleiding sturen: bedrag, plaats en resterende tijd kloppen.
- Drie aankopen op hetzelfde moment: één slaagt, twee krijgen uitleg.
- `test/korpsproef.test.ts`: 1500 willekeurige keuzes per korps. Het geld klopt met de boekingen, niemand rijdt op twee voertuigen en wie leert, rijdt niet.
