# Meldkamer

- Teksten zijn Nederlands, kort en zonder emoji. Iconen staan in `src/ui/icons.ts`.
- Gebruik geen logo's van politie, brandweer of ambulance. Huisnummers, namen van bellers en aantallen ziekenhuisplekken zijn verzonnen; gebruik geen bestaand huisnummer bij een incident in een woning.
- De functies volgen SIM Dispatcher, de vormgeving en alle teksten zijn van onszelf. Neem geen teksten, beelden of geluiden van daar over. Politie hoort er bij ons bij.
- `src/spel` heeft geen browser en geen netwerk nodig. Elke melding moet met de juiste keuzes goed kunnen aflopen; dat controleert `test/sim.test.ts`. Een nieuwe functie krijgt daar een test.
- Plaatsen, eenheden en inzet komen uit de meldkamer waarin je speelt (`gebruik()` in `src/spel/kamer.ts`). Gebruik `plek()`, `vast()` en `soort()`, nooit de vaste lijsten.
- `/api/route` rekent alleen tussen plaatsen van het spel of van een bewaarde meldkamer, en `/api/stem` alleen met zinnen die de server zelf kent. Alles wat AI-tegoed of een openbare dienst belast, loopt langs `Teller`.
- `STEM` blijft `uit` tot de eigenaar tegoed heeft geladen en zegt dat de betaalde stem aan mag.
- Meekijken loopt langs `Zaal`, samen spelen langs `Sessie`. De speler ziet altijd dat de beheerder kijkt, en gesprekken en chats worden niet bewaard. Zet nooit een beheercode in de repo.
- Tekst van spelers komt nooit als opmaak op het scherm: lit doet dat vanzelf, op de kaart via `esc()`.
- Draai `npm run ci:build` voor elke push. `main` gaat direct online.
