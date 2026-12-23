# Meldkamer

Een browserspel over een Nederlandse 112-meldkamer. Je neemt op, praat met de beller, maakt een incident en stuurt politie, brandweer en ambulance aan. Speelbaar op één scherm, op je telefoon, of op drie monitoren.

## Zo zit het in elkaar

- `src/spel`: de regels van het spel, zonder scherm. `sim.ts` rekent de wereld door, `meldingen.ts` bevat de bellers, `gebied.ts` de plaatsen en `eenheden.ts` de voertuigen.
- `src/ui`: de drie schermen. Het hoofdvenster rekent, losse vensters (`/?scherm=2` en `/?scherm=3`) kijken mee via een BroadcastChannel.
- `src/worker`: de server op Cloudflare. Routes over echte wegen, de AI die de beller speelt, spraak naar tekst en de betaalde stem.

## Draaien

```
npm install
npm run dev        # spel op je computer
npm run ci:build   # controle, tests en bouwen
```

Elke push naar `main` gaat direct online.

## De stem van de bellers

De bellers spreken pas echt als `STEM` in `wrangler.jsonc` op `aan` staat en er AI Gateway-tegoed op het Cloudflare-account staat. Vaste zinnen worden bewaard en kosten één keer geld. In `src/worker/index.ts` staat een grens per dag.

## Bronnen

Kaarten: Kadaster via PDOK, CC BY 4.0. Straten en liggingen: PDOK Locatieserver. Routes: Valhalla met gegevens van OpenStreetMap. De huisnummers en namen in het spel zijn verzonnen.
