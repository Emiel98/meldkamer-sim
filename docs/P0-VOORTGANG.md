# P0: architectuur, beveiliging en betrouwbaarheid

Bijgewerkt op 28 december 2026.

| Punt | Status | Controle |
|---|---|---|
| Staging en productie gescheiden: eigen Worker, eigen opslag, `OMGEVING` alleen op staging | In test | `wrangler.jsonc`, `test/veilig.test.ts` |
| Elk pad van de server zonder login, als gewone speler, vanaf een andere site en met onzin | In test | 53 paden, 459 onzinverzoeken op de lokale server |
| Rechten van beheerders op de server | In test (bestond al) | `test/beheerders.test.ts` |
| Wachtwoorden, sessies, twee stappen, raden afremmen | In test (bestond al) | `test/veilig.test.ts`, `test/account.test.ts` |
| Dubbele verzoeken | In test | Drie aankopen tegelijk: één slaagt |
| Reservekopieën van een korps, vanzelf en voor elke wijziging | In test (bestond al) | `test/beheer.test.ts` |
| Fouten bij spelers en systeemstatus | In test | `test/fouten.test.ts`, browser |
| Verder na herladen of als de leider wegvalt | In test | Browser met twee accounts |
| Kwetsbare pakketten | In test | `npm audit`: geen |

## Gevonden en opgelost
- `/api/kamer` gaf bij een leeg verzoek een serverfout. Nu een gewone uitleg.

## Open zonder login, en dat is de bedoeling
`/api/regels` (spelregels), `/api/buiten` (hoe ver het ophalen is), `/api/paneel` (of dit toestel gekoppeld is) en routes die al bekend zijn. Er staan geen gegevens van spelers in.
