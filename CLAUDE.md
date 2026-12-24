# Meldkamer

- Teksten zijn Nederlands, kort en zonder emoji. Iconen staan in `src/ui/icons.ts`.
- Gebruik geen logo's van politie, brandweer of ambulance. Huisnummers, namen van bellers en aantallen ziekenhuisplekken zijn verzonnen; gebruik geen bestaand huisnummer bij een incident in een woning.
- De functies volgen SIM Dispatcher, de vormgeving en alle teksten zijn van onszelf. Neem geen teksten, beelden of geluiden van daar over. Politie hoort er bij ons bij.
- `src/spel` heeft geen browser en geen netwerk nodig. Elke melding moet met de juiste keuzes goed kunnen aflopen; dat controleert `test/sim.test.ts`. Een nieuwe functie krijgt daar een test.
- Plaatsen, eenheden en inzet komen uit de meldkamer waarin je speelt (`gebruik()` in `src/spel/kamer.ts`). Gebruik `plek()`, `vast()` en `soort()`, nooit de vaste lijsten.
- `/api/route` rekent alleen tussen plaatsen van het spel of van een bewaarde meldkamer, en `/api/stem` alleen met zinnen die de server zelf kent. Alles wat AI-tegoed of een openbare dienst belast, loopt langs `Teller`.
- `STEM` blijft `uit` tot de eigenaar tegoed heeft geladen en zegt dat de betaalde stem aan mag.
- Meekijken loopt langs `Zaal`, samen spelen langs `Sessie`. De speler ziet altijd dat de beheerder kijkt, en gesprekken en chats worden niet bewaard. Zet nooit een beheercode in de repo.
- Accounts lopen langs `Speler` in `src/worker/account.ts`. Een wachtwoord gaat nooit naar de server, alleen de sleutel die de browser ervan maakt. Verander het zout en het aantal rondes in `src/ui/account.ts` niet, anders kan niemand meer inloggen. Een account is verplicht: zonder login komt er alleen het inlogscherm. Wat iemand eerder als gast bewaarde, kan mee naar het nieuwe account.
- Gegevens op het toestel lees en schrijf je met `lees()` en `schrijf()`, zodat die van een gast en van een account apart blijven.
- Het korps (`src/spel/korps.ts`) rekent de server uit in `Speler`; het scherm stuurt alleen een `KorpsActie`. Nieuwe posten zijn altijd leeg. Verander nooit de id's van posten in `nederland.json`, want korpsen verwijzen ernaar. Elke melding betaalt één keer, op nummer van de dienst.
- Prijzen, salaris, acties en extra posten van de beheerder staan in `Regels` (`src/spel/regels.ts`), bewaard in `Zaal`. Vraag een prijs altijd via `wagenPrijs()`, `postPrijs()`, `lesPrijs()` of `mensPrijs()`, nooit rechtstreeks uit de tabel. Op de server zet `metRegels()` ze klaar, vlak voor de berekening en zonder `await` ertussen.
- Wat het beheer aan een korps verandert, loopt via `doeBeheer()`: de speler krijgt bericht en het komt in het logboek.
- De schermen van het beheer staan in `src/ui/beheer-delen.ts` en laden apart, zodat een speler ze niet ophaalt.
- `src/spel/nederland.json` komt uit `scripts/nederland`. Pas het script aan, niet het bestand. De vermelding van OpenStreetMap op de kaart is verplicht.
- Van Meldkamerspel is alleen het idee gebruikt. Neem daar geen teksten of beelden van over.
- Tekst van spelers komt nooit als opmaak op het scherm: lit doet dat vanzelf, op de kaart via `esc()`.
- Draai `npm run ci:build` voor elke push. `main` gaat direct online.
