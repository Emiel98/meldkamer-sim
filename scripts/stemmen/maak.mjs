/**
 * Neemt de zinnen uit proef.json één keer op met Gemini en bewaart ze als mp3. Het spel zelf vraagt nooit iets aan Google.
 * De sleutel komt uit GEMINI_API_KEY en komt nergens in een bestand of verslag. Wat er al is, wordt niet opnieuw gemaakt.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const SITE = 'https://generativelanguage.googleapis.com/v1beta/',
  SLEUTEL = (process.env.GEMINI_API_KEY ?? '').trim(),
  HIER = new URL('.', import.meta.url),
  UIT = new URL('proef/', HIER),
  POGINGEN = 5,
  PAUZE = 7000,
  proef = JSON.parse(readFileSync(new URL('proef.json', HIER), 'utf8')),
  verslag = [];
const wacht = (ms) => new Promise((r) => setTimeout(r, ms));
const schoon = (t) => (SLEUTEL ? String(t).split(SLEUTEL).join('***') : String(t));
const meld = (t) => {
  verslag.push(schoon(t));
  console.log(schoon(t));
};

class Weigert extends Error {}

/** Vraagt iets aan Google. Is het te druk, dan nog een keer; bij een echte weigering meteen stoppen. */
async function vraag(pad, body) {
  for (let i = 1; ; i++) {
    const r = await fetch(SITE + pad, {
      method: body ? 'POST' : 'GET',
      headers: { 'x-goog-api-key': SLEUTEL, 'content-type': 'application/json' },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(120000),
    });
    if (r.ok) return r.json();
    const fout = `${r.status} ${(await r.text()).slice(0, 700)}`;
    const druk = r.status === 429 || r.status >= 500;
    if (!druk || i >= POGINGEN) throw new Weigert(fout);
    await wacht(20000 * i);
  }
}

/** Zoekt de stem op naam in de bibliotheek. Staat hij er niet, dan is het een vaste stem en werkt de naam zelf. */
async function stemId(naam) {
  const l = (await vraag(`voices?page_size=100&search=${encodeURIComponent(naam)}`)).voices ?? [],
    v = l.find((x) => x.display_name?.toLowerCase() === naam.toLowerCase());
  meld(`Stem ${naam}: ${v ? `${v.id} (${v.gender ?? '?'}, ${v.language_code ?? '?'})` : 'niet in de bibliotheek'}`);
  return v?.id ?? naam;
}

/** Haalt het geluid uit het antwoord. */
function geluidUit(antwoord) {
  for (const stap of antwoord.steps ?? [])
    if (stap.type === 'model_output')
      for (const deel of stap.content ?? [])
        if (deel.type === 'audio' && deel.data) return Buffer.from(deel.data, 'base64');
  throw new Weigert(`Geen geluid in het antwoord: ${JSON.stringify(antwoord).slice(0, 400)}`);
}

async function neemOp(beller, zin, stem, naar) {
  const antwoord = await vraag('interactions', {
      model: proef.model,
      input: [
        {
          type: 'user_input',
          content: [
            {
              type: 'text',
              text: zin,
              annotations: [{ type: 'speech_metadata', style: `${proef.basis} ${beller.stijl}` }],
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: { speech_config: [{ voice: stem }] },
    }),
    wav = new URL('tijdelijk.wav', UIT);
  writeFileSync(wav, geluidUit(antwoord));
  try {
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wav.pathname, '-ac', '1', '-b:a', '64k', naar.pathname]);
  } finally {
    rmSync(wav, { force: true });
  }
}

async function alles() {
  if (!SLEUTEL) throw new Weigert('GEMINI_API_KEY is leeg of staat er niet in.');
  const stem = { m: await stemId(proef.stem.m), v: await stemId(proef.stem.v) };
  for (const b of proef.bellers)
    for (const [vraagId, zin] of Object.entries(b.zinnen)) {
      const naam = `${b.id}-${vraagId}.mp3`,
        naar = new URL(naam, UIT);
      if (existsSync(naar)) continue;
      await neemOp(b, zin, stem[b.stem], naar);
      meld(`Klaar: ${naam}`);
      await wacht(PAUZE);
    }
}

mkdirSync(UIT, { recursive: true });
try {
  await alles();
  meld('Alles is opgenomen.');
} catch (x) {
  meld(`Gestopt: ${x.message}`);
  process.exitCode = 1;
}
writeFileSync(new URL('verslag.txt', UIT), `${verslag.join('\n')}\n`);
