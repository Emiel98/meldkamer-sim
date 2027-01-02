# P7 – Communicatie, realisme en beoordeling

Bijgewerkt op 28 december 2026. Alleen staging. Volledig afgerond betekent: gebouwd, automatisch getest en in de browser nagespeeld.

| Nummer | Omschrijving | Status | Bewijs |
|---|---|---|---|
| P7.1 | 112-gesprekken | In test | `test/realisme.test.ts`, `test/praat.test.ts` |
| P7.2 | Informatieherkenning en privacy | In test | `test/privacy.test.ts` in alle vier de schermen |
| P7.3 | Portofoon | In test | Dringend, herhalen en situatierapport in `test/realisme.test.ts` |
| P7.4 | Statusovergangen | In test | `test/duurproef.test.ts`: niemand blijft vastzitten |
| P7.5 | Aanrijtijden | In test | `test/rit.test.ts`, rijtijden in het rapport |
| P7.6 | Samenwerking | In test | Browser met twee accounts: beide nemen op, en de tweede neemt waar als de leider wegvalt |
| P7.7 | Geluid | Geïmplementeerd | Code nagelopen: los volume voor telefoon, portofoon en effecten. Niet beluisterd |
| P7.8 | Communicatiecentrum | In test | `test/logboek.test.ts`, `test/opslag.test.ts`, browser op 1440 in klassiek |
| P7.9 | Beoordeling | In test | `test/realisme.test.ts`, `test/bijzonder.test.ts`, rapport in de browser op alle breedtes |
| P7.10 | Realisme in het beheer | In test | `test/beheermenu.test.ts`, bewaren en terugzetten in de browser |
| P7.11 | Automatische kwaliteitscontrole | In test | Testcentrum in het beheer, duurproeven |
| P7.12 | Praktijktests | In test | Zie hieronder |

## P7.8 Communicatiecentrum
- Acceptatie: markeren, ongelezen, tellers, spoed, zoeken, filters, volgorde, direct openen, breedte en hoogte instellen, bewaren en terugzetten.
- Werk: logboek in een eigen bestand, inklapbare filters, regels met Nieuw en Spoed, grepen voor breedte en hoogte (muis en toetsen), dubbelklik of knop voor de standaard.
- Probleem: het logboek crashte bij openen, ongelezen stond altijd op 0 en de breedte kwam niet terug. Oorzaak: `lees()` maakte van een lijst of getal een los object. Opgelost in `src/ui/basis.ts`.

## P7.9 Beoordeling
- Werk: deelcijfers, uitleg per aftrek die precies optelt, tijdlijn en rijtijden. Bestanden: `src/spel/sim/cijfer.ts`, `rapport.ts`, `src/ui/oordeel.ts`.
- Gewijzigde verwachting: meteen staken zonder gevaar geeft 6,5 in plaats van 8, want dat was salaris zonder werk. Staken bij gevaar geeft 9.

## P7.10 Realisme
- Werk: tabblad Realisme in het deel Meldingen. Bestanden: `src/spel/realisme.ts`, `src/ui/beheer-realisme.ts`.

Commit van P7.9 en P7.10: `3420020`. GitHub Actions en de Cloudflare-build daarvan zijn geslaagd.

## P7.2 Privacy
- Lekken gedicht: het nummer stond al in beeld op het bedieningspaneel (twee plekken), de telefoon en de knop Melder. Het locatievenster toonde de straat voor de uitvraag. Terugbellen kon zonder dat het nummer bekend was.
- De cirkel op de kaart is een kilometer groot en ligt nooit precies om de beller.
- Beperking: wie samen speelt, krijgt de hele stand in zijn browser, want elke browser moet de dienst kunnen overnemen. Het scherm toont niets wat niet gevraagd is, maar iemand die de gegevens van zijn eigen browser uitpluist, kan ze vinden. Dat verandert pas als de server het spel zelf rekent.

## P7.12 Praktijktests
Nagespeeld in een echte browser op een lokale server: nieuw account, korps kiezen, alle tabbladen van het korps, dienst beginnen, opnemen, vragen, incident maken, alarmeren, afronden, rapport bekijken. Op 360, 390, 768, 1024, 1280, 1440, 1920 en 2560 breed. Niets viel buiten beeld.

Gevonden en opgelost:
- Op een telefoon was er geen knop Neem op: de lijst met oproepen kromp tot niets.
- Op de werkplek van 1440 bij 900 duwde het locatiekaartje de vragen uit beeld.
- De velden van een nieuw incident stonden op de werkplek uit elkaar getrokken.
- Wie snel typte en Enter gaf, koos geen soort.
- De pin viel half buiten het kaartje.
