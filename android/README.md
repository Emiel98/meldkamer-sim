# De Android-app

Het hele spel zit in de app: schermen, tekeningen, geluiden en de natuurlijke stemmen. De app opent geen browser en haalt het spel niet van de site. Alleen wat onder `/api` valt, gaat naar de server: je account, korps, routes, weer en samen spelen. De kaart en luchtfoto's komen van PDOK.

Het beeld tekent Android System WebView. Dat is een onderdeel van Android zelf, geen browser.

## Bouwen

Nodig: JDK 17 of nieuwer, Gradle 8.11 of nieuwer, en de Android SDK met platform 35 (`ANDROID_HOME`).

```
npm ci
npm run build
cd android
gradle assembleRelease
```

De app staat daarna in `android/app/build/outputs/apk/release/app-release.apk`. Met `-Pserver=een.ander.adres` praat hij met een andere server.

## De sleutel

Android herkent een update aan de handtekening. Die zet je met een eigen sleutel, en die staat nooit in de repo.

Je hebt twee bestanden nodig, naast elkaar: `meldkamer.jks` en `sleutel.properties`. Zet ze in `android/`, of wijs met `MELDKAMER_SLEUTEL` naar `sleutel.properties`. Zonder sleutel bouwt Gradle een app zonder handtekening, en die kun je niet installeren.

Bewaar beide bestanden op twee veilige plekken. Ben je ze kwijt, dan kan niemand de app nog bijwerken: spelers moeten hem dan eerst verwijderen.

Vingerafdruk van het certificaat (SHA-256):

```
7fc79f34bab3a0b0a116be7e9b659663a0ac7f8ecc095620c545a66a9787301d
```

## Een nieuwe versie

De app werkt zichzelf niet bij. Verandert het spel op `main`, bouw dan ook een nieuwe app en deel die. Anders speelt de app met oude schermen tegen de nieuwe server.

## Berichten

Berichten komen ook binnen als de app dicht is. Google Play-services bezorgt ze, net als bij Chrome. Daar is geen Firebase en geen account bij Google voor nodig, en het kost niets: de server tekent met zijn eigen sleutel, dezelfde als voor de browser. De inhoud is versleuteld en alleen het toestel kan hem lezen. Op een toestel zonder Play-services werken berichten niet.

## Zo zit het in elkaar

- `Hoofd.java`: het enige scherm, met de brug naar het toestel.
- `Bestanden.java`: levert de bestanden uit de app, met dezelfde koppen als `public/_headers`.
- `Spraak.java`: verstaan en voorlezen met wat er op het toestel zit.
- `Berichten.java`: berichten aan- en uitzetten bij Play-services.
- `Ontvanger.java`: laat een bericht zien, ook als de app dicht is.
- `Geheim.java`: maakt een bericht leesbaar. `test/app.test.ts` vergelijkt het met de server.
- `src/ui/app.ts`: de andere kant van de brug, in het spel.
