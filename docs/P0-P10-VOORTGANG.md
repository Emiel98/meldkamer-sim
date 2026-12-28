# Voortgang P0 tot en met P10

Bijgewerkt op 28 december 2026. Alles gaat alleen naar `staging`. `main` (`5a55967`) en productie zijn niet gewijzigd.

| Deel | Onderwerp | Status |
|---|---|---|
| P0 | Architectuur, beveiliging, betrouwbaarheid | Niet gestart |
| P1 | Personeel, werving, opleidingen | In uitvoering, zie `P1-VOORTGANG.md` |
| P2 | Voertuigen, gebouwen, standplaatsen | Niet gestart |
| P3 | Economie | In uitvoering (eerder werk) |
| P4 | Meldingen en scenario's | Niet gestart |
| P5 | Meldingsworkflow en incidentbeheer | In uitvoering, zie `P5-VOORTGANG.md` |
| P6 | Achtervolgingen | In uitvoering |
| P7 | Communicatie, realisme, beoordeling | In uitvoering, zie `P7-VOORTGANG.md` |
| P8 | Beheer | Niet gestart |
| P9 | Werkplekken | In uitvoering, zie `P9-VOORTGANG.md` |
| P10 | Eindcontrole | Niet gestart |

Niet gestart betekent hier: in deze ronde nog niet nagelopen. Het spel heeft op die punten al veel. `ONTWIKKELPLAN-P0-P10.md` blijft staan als eerdere administratie.

## Publicaties op staging
| Commit | Inhoud | Actions | Cloudflare |
|---|---|---|---|
| `3420020` | Beoordelingsrapport, Realisme, staken | Geslaagd | Geslaagd, 28 december 15:13 UTC |
| `09cb444` | Communicatiecentrum, werkplek, bewaren op het toestel | Geslaagd | Geslaagd |
| `27f6753`, `fbec415` | Afscherming van gegevens van bellers, `makkelijk-bedienen` | Geslaagd | Geslaagd |
| `98f308a` | Neem op en vragen weer in beeld | Geslaagd | Geslaagd |

## Overgenomen
`5317f67` van `makkelijk-bedienen` (typen, zoeken, kladblok en teksten) zit nu ook in `staging`.

## Bekende beperking
De stagingsite zelf is vanuit de ontwikkelomgeving nog niet te openen: het netwerk laat dat adres niet toe. De browsertests draaien op dezelfde code met een lokale server.
