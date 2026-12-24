# Meldkamer

Een browserspel over een Nederlandse 112-meldkamer. Je neemt op, praat met de beller, maakt een incident en stuurt politie, brandweer en ambulance aan. Speelbaar op één scherm, op je telefoon, of op drie monitoren.

## Wat kan het

- **Bellen:** aparte lijnen voor 112, zorg en automatische brandmelders, meer bellers tegelijk, de melder terugbellen en zelf instanties bellen.
- **Porto:** eenheden doen een spraakaanvraag, jij roept ze op. Vaste vragen, eigen berichten, volgritten en voorposten.
- **Incidenten:** kladblok, bijzonderheden, genummerde alarmeringen die kunnen mislukken, een voorstel met uitleg dat je kunt printen.
- **Patiënten:** urgentie, patiëntcode, afdelingen met vrije plekken, aanmelden bij een ziekenhuis en gepland vervoer.
- **Eenheden:** politie, brandweer en ambulance, traumahelikopter, zorgambulances, diensttijden en een statusoverzicht.
- **Drukte en spelregels:** per soort instelbaar, ook tijdens een dienst.
- **Samen spelen:** met een code of openbaar, tot zes werkplekken, met chat. Valt de leider weg, dan neemt een ander het over.
- **Eigen meldkamers:** op `/meldkamers`, met echte straten, eigen eenheden, inzet, ziekenhuizen en drukte.
- **Account:** speel als gast, of maak een account met spelnaam en wachtwoord. Dan staan je dienst, cijfers, instellingen en eigen meldkamers op elk toestel gelijk.
- **Schermen:** vijf schermen, elk in een eigen venster te zetten, met een indeling die je kunt bewaren.

## Zo zit het in elkaar

- `src/spel`: de regels van het spel, zonder scherm. `sim.ts` rekent de wereld door, `meldingen.ts` bevat de bellers, `zorg.ts` de patiënten en instanties, `kamer.ts` een meldkamer met al zijn instellingen, `sync.ts` stuurt alleen verschillen door.
- `src/ui`: de schermen. `regie.ts` laat de klok lopen en praat met losse vensters, medespelers en beheer.
- `src/worker`: de server op Cloudflare. Routes over echte wegen, de AI die de beller speelt, spraak naar tekst, de betaalde stem, `zaal.ts` voor beheer en meldkamers, `sessie.ts` voor samen spelen, `account.ts` voor accounts (één object per speler).

## Draaien

```
npm install
npm run dev        # spel op je computer
npm run ci:build   # controle, tests en bouwen
```

Elke push naar `main` gaat direct online.

## Beheer

Op `/beheer` zie je wie er speelt en kijk je live mee op de drie schermen van een speler. Je kunt een bericht sturen, een melding laten binnenkomen en meldkamers van spelers verwijderen. De speler ziet altijd dat je meekijkt. Er wordt niets van een gesprek bewaard, alleen de cijfers van een afgeronde dienst.

Je logt in met een code die één keer werkt. Een nieuwe code maak je in het beheer zelf. Ben je alle toestellen kwijt, zet dan in KV `OPSLAG` de sleutel `beheercode:<sha256 van de code, base64url>` klaar, met een verlooptijd.

## De stem van de bellers

De bellers spreken pas echt als `STEM` in `wrangler.jsonc` op `aan` staat en er AI Gateway-tegoed op het Cloudflare-account staat. Vaste zinnen worden bewaard en kosten één keer geld. In `src/worker/index.ts` staat een grens per dag.

## Bronnen

Kaarten: Kadaster via PDOK, CC BY 4.0. Straten en liggingen: PDOK Locatieserver. Routes: Valhalla met gegevens van OpenStreetMap. De huisnummers en namen in het spel zijn verzonnen.
