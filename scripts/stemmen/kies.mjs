/**
 * Hulp bij het kiezen van stemmen, volgens `kies.json`. Schrijft de lijst met stemmen naar `kies/stemmen.json` en maakt
 * van elke stem in `kies.json` één proefzin. Wat er al is, wordt niet opnieuw gemaakt.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { neemOp, vraag } from './neem-op.mjs';

const UIT = 'scripts/stemmen/kies',
  keus = JSON.parse(readFileSync('scripts/stemmen/kies.json', 'utf8')),
  verslag = [];
mkdirSync(UIT, { recursive: true });
try {
  const alle = [];
  for (let teken = ''; ;) {
    const l = await vraag(`voices?page_size=1000&type=prebuilt${teken && `&page_token=${encodeURIComponent(teken)}`}`);
    alle.push(...(l.voices ?? []));
    teken = l.next_page_token ?? '';
    if (!teken) break;
  }
  writeFileSync(`${UIT}/stemmen.json`, `${JSON.stringify(alle, null, 1)}\n`);
  verslag.push(`${alle.length} stemmen gevonden`);
  for (const x of keus.stemmen) {
    const pad = `${UIT}/${x.naam}.mp3`;
    if (existsSync(pad)) continue;
    const r = await neemOp({
      pak: { spreker: x.spreker, gemoed: x.gemoed },
      tekst: x.tekst,
      eerste: true,
      stemnaam: x.naam,
    });
    writeFileSync(pad, r.mp3);
    verslag.push(`Klaar: ${x.naam}`);
  }
} catch (e) {
  verslag.push(
    `Gestopt: ${String(e.message)
      .split(process.env.GEMINI_API_KEY || '\0')
      .join('***')}`,
  );
}
writeFileSync(`${UIT}/verslag.txt`, `${verslag.join('\n')}\n`);
console.log(verslag.join('\n'));
process.exit();
