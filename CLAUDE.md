# Meldkamer

- Teksten zijn Nederlands, kort en zonder emoji. Iconen staan in `src/ui/icons.ts`.
- Gebruik geen logo's van politie, brandweer of ambulance. Huisnummers en namen van bellers zijn verzonnen; gebruik geen bestaand huisnummer bij een incident in een woning.
- `src/spel` heeft geen browser en geen netwerk nodig. Elke melding moet met de juiste keuzes goed kunnen aflopen; dat controleert `test/sim.test.ts`.
- `/api/route` accepteert alleen vaste plaatsen en `/api/stem` alleen zinnen die de server zelf kent. Alles wat AI-tegoed kost, loopt langs `Teller`.
- `STEM` blijft `uit` tot de eigenaar tegoed heeft geladen en zegt dat de betaalde stem aan mag.
- Meekijken loopt langs `Zaal` (`src/worker/zaal.ts`). De speler ziet altijd dat de beheerder kijkt, en gesprekken worden niet bewaard. Zet nooit een beheercode in de repo.
- Draai `npm run ci:build` voor elke push. `main` gaat direct online.
