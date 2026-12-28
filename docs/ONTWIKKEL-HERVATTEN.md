# Verder werken

1. Branch `staging`, nooit `main`. Lees eerst `CLAUDE.md` en `P0-P10-VOORTGANG.md`.
2. `npm ci`, daarna `npm run ci:build`.
3. Lokaal spelen: `npm run build`, dan `npx wrangler dev --env staging --port 8787`. Herbouw `dist` nooit terwijl die server draait, want dan stopt hij.
4. Voor elke commit `npm run vorm`, voor elke push `npm run ci:build`. Een push naar `staging` zet Cloudflare vanzelf online op de testsite.

## Hierna
- P7.2: nagaan dat een medespeler geen nummer of precieze plek krijgt die nog niet is gevraagd.
- P7.9 en P7.10 naspelen in de browser, daarna de rest van P7, P8 en P9.
- Branch `makkelijk-bedienen` heeft één commit (`5317f67`) die niet in `staging` zit. Beoordelen en overnemen wat nog nuttig is.
