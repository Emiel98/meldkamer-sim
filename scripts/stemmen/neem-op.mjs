/**
 * Neemt de zinnen van bellers en eenheden één keer op met Gemini en bewaart ze in `public/opname`. Het spel zelf vraagt
 * nooit iets aan Google. Welke zinnen dat zijn, staat in `src/spel/opname.ts`; stemmen en stijl in `stemmen.json`.
 *
 *   node scripts/stemmen/neem-op.mjs tel          alleen tellen en de kosten schatten
 *   node scripts/stemmen/neem-op.mjs neem 5       opnemen tot hooguit 5 dollar
 *
 * Wat er al is, blijft staan. De sleutel komt uit GEMINI_API_KEY en komt nergens in een bestand of verslag.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runnerImport } from 'vite';

const SITE = 'https://generativelanguage.googleapis.com/v1beta/',
  UIT = 'public/opname',
  VERSLAG = 'scripts/stemmen/verslag.txt',
  SLEUTEL = (process.env.GEMINI_API_KEY ?? '').trim(),
  TEGELIJK = Number(process.env.TEGELIJK ?? 6),
  /** dollar per miljoen: tekst erin en geluid eruit; geluid is 25 tokens per seconde */ PRIJS = { in: 1, uit: 18 },
  PER_SEC = 13.4,
  STIJLTOKENS = 60,
  stem = JSON.parse(readFileSync('scripts/stemmen/stemmen.json', 'utf8'));
const wacht = (ms) => new Promise((r) => setTimeout(r, ms)),
  schoon = (t) => (SLEUTEL ? String(t).split(SLEUTEL).join('***') : String(t)),
  verslag = [];
const meld = (t) => {
  verslag.push(schoon(t));
  console.log(schoon(t));
};
class Stop extends Error {}

/** De sleutel `#` in een pak zegt met welke stem het is gemaakt. Is dat nu een andere, dan telt het pak als leeg. */
export function leesPak(pad, stemnaam) {
  const l = new Map();
  if (!existsSync(pad)) return l;
  const b = readFileSync(pad),
    n = b.readUInt32LE(0),
    lijst = JSON.parse(b.subarray(4, 4 + n).toString('utf8'));
  if (stemnaam && lijst['#'] !== stemnaam) return l;
  delete lijst['#'];
  for (const [t, [van, lang]] of Object.entries(lijst)) l.set(t, b.subarray(4 + n + van, 4 + n + van + lang));
  return l;
}
export function schrijfPak(pad, l, stemnaam) {
  const lijst = stemnaam ? { '#': stemnaam } : {};
  let van = 0;
  for (const [t, b] of l) {
    lijst[t] = [van, b.length];
    van += b.length;
  }
  const kop = Buffer.from(JSON.stringify(lijst)),
    n = Buffer.alloc(4);
  n.writeUInt32LE(kop.length);
  writeFileSync(pad, Buffer.concat([n, kop, ...l.values()]));
}

export async function vraag(pad, body) {
  for (let i = 1; ; i++) {
    const r = await fetch(SITE + pad, {
      method: body ? 'POST' : 'GET',
      headers: { 'x-goog-api-key': SLEUTEL, 'content-type': 'application/json' },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(120000),
    }).catch((e) => ({ ok: false, status: 599, text: async () => String(e) }));
    if (r.ok) return r.json();
    const tekst = `${r.status} ${(await r.text()).slice(0, 500)}`;
    // Is de grens van vandaag bereikt of weigert Google echt, dan heeft doorgaan geen zin.
    if (/per day/i.test(tekst) || [401, 403].includes(r.status)) throw new Stop(tekst);
    if ((r.status !== 429 && r.status < 500) || i >= 6) throw new Error(tekst);
    await wacht(/per minute/i.test(tekst) ? 45000 : 8000 * i);
  }
}
const stemVan = (pak) => stem.stem[pak.spreker.slice(0, 2)][Number(pak.spreker[2])],
  gevonden = new Map();
function stemId(naam) {
  if (!gevonden.has(naam))
    gevonden.set(
      naam,
      vraag(`voices?page_size=100&search=${encodeURIComponent(naam)}`).then(
        (l) => l.voices?.find((x) => x.display_name?.toLowerCase() === naam.toLowerCase())?.id ?? naam,
      ),
    );
  return gevonden.get(naam);
}
const map = mkdtempSync(join(tmpdir(), 'stem-'));
let teller = 0;
/** Neemt één zin op. Geeft de mp3 en hoeveel seconden Google maakte. */
export async function neemOp({ pak, tekst, eerste, stemnaam }) {
  const soort = pak.spreker.slice(0, 2),
    antwoord = await vraag('interactions', {
      model: stem.model,
      input: [
        {
          type: 'user_input',
          content: [
            {
              type: 'text',
              text: eerste && pak.gemoed === 'paniek' ? `<gasp> ${tekst}` : tekst,
              annotations: [
                {
                  type: 'speech_metadata',
                  style: `${stem.basis} ${stem.gemoed[pak.gemoed]} ${pak.gemoed === 'porto' ? '' : stem.leeftijd[soort[1]]}`,
                },
              ],
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [{ voice: await stemId(stemnaam ?? stemVan(pak)) }],
      },
    }),
    data = antwoord.steps
      ?.filter((x) => x.type === 'model_output')
      .flatMap((x) => x.content ?? [])
      .find((x) => x.type === 'audio' && x.data)?.data;
  if (!data) throw new Error('Geen geluid in het antwoord');
  const wav = Buffer.from(data, 'base64'),
    van = join(map, `${++teller}.wav`),
    naar = join(map, `${teller}.mp3`);
  writeFileSync(van, wav);
  // Stilte aan het begin en eind eraf, en alles even hard.
  execFileSync('ffmpeg', [
    ...['-v', 'error', '-y', '-i', van, '-af'],
    `silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.12,areverse,loudnorm=I=${pak.gemoed === 'fluister' ? -26 : -18}:TP=-2`,
    ...[
      '-ac',
      '1',
      '-ar',
      '24000',
      '-b:a',
      '40k',
      '-map_metadata',
      '-1',
      '-write_xing',
      '0',
      '-id3v2_version',
      '0',
      naar,
    ],
  ]);
  return { mp3: readFileSync(naar), sec: (wav.length - 44) / 48000 };
}
const kost = (sec, tekens) => (sec * 25 * PRIJS.uit + (tekens / 3 + STIJLTOKENS) * PRIJS.in) / 1e6,
  schat = (t) => kost(t.length / PER_SEC, t.length);

async function alles(doen, dollar) {
  const { module } = await runnerImport('/src/spel/opname.ts', { configFile: false, logLevel: 'error' }),
    pakken = module.allePakken(),
    klaar = new Map(pakken.map((p) => [p.id, leesPak(`${UIT}/${p.id}.bin`, stemVan(p))])),
    /** openingszinnen eerst, dan de vaste reacties, dan de antwoorden en als laatste de porto */
    rang = (p, i) => (p.gemoed === 'porto' ? 3 : p.id.startsWith('r-') ? 1 : i ? 2 : 0),
    werk = pakken
      .flatMap((pak) => pak.regels.map((tekst, i) => ({ pak, tekst, eerste: !i, rang: rang(pak, i) })))
      .sort((a, b) => a.rang - b.rang),
    over = werk.filter((x) => !klaar.get(x.pak.id).has(x.tekst));
  ['Openingszinnen', 'Vaste reacties', 'Antwoorden', 'Porto'].forEach((naam, r) => {
    const l = werk.filter((x) => x.rang === r);
    meld(`${naam}: ${l.length} zinnen, ongeveer $${l.reduce((a, x) => a + schat(x.tekst), 0).toFixed(2)}`);
  });
  meld(
    `Samen ${werk.length}. Al klaar: ${werk.length - over.length}. Nog te doen: ongeveer $${over.reduce((a, x) => a + schat(x.tekst), 0).toFixed(2)}`,
  );
  if (!doen) return;
  if (!SLEUTEL) throw new Stop('GEMINI_API_KEY is leeg of staat er niet in.');
  if (!(dollar > 0)) throw new Stop('Geef een maximum in dollars op.');
  mkdirSync(UIT, { recursive: true });
  const eind = Date.now() + 5 * 3600_000;
  let uitgegeven = 0,
    gelukt = 0,
    mis = 0,
    stop = '';
  const bewaar = (pak) => schrijfPak(`${UIT}/${pak.id}.bin`, klaar.get(pak.id), stemVan(pak));
  async function hand() {
    for (let x = over.shift(); x && !stop; x = over.shift()) {
      // Ook wat nu nog bezig is telt mee, zodat het nooit over het maximum gaat.
      if (uitgegeven + schat(x.tekst) * TEGELIJK * 2 > dollar) stop = `het maximum van $${dollar} is bereikt`;
      else if (Date.now() > eind) stop = 'de tijd is op; start opnieuw om verder te gaan';
      if (stop) return;
      try {
        const r = await neemOp(x);
        uitgegeven += kost(r.sec, x.tekst.length);
        klaar.get(x.pak.id).set(x.tekst, r.mp3);
        bewaar(x.pak);
        gelukt++;
      } catch (e) {
        if (e instanceof Stop) stop ||= e.message;
        else if (++mis <= 20) meld(`Mislukt: ${x.pak.id} "${x.tekst}": ${e.message}`);
        if (mis > 200) stop ||= 'te veel mislukte opnames';
      }
    }
  }
  await Promise.all(Array.from({ length: TEGELIJK }, hand));
  meld(`Opgenomen: ${gelukt}, mislukt: ${mis}, kosten ongeveer $${uitgegeven.toFixed(2)}`);
  meld(stop ? `Gestopt: ${stop}` : 'Alles is opgenomen.');
}

if (process.argv[1]?.endsWith('neem-op.mjs')) {
  const doen = process.argv[2] === 'neem';
  try {
    await alles(doen, Number(process.argv[3]));
  } catch (e) {
    meld(`Gestopt: ${e.message}`);
    process.exitCode = 1;
  }
  if (doen) writeFileSync(VERSLAG, `${verslag.join('\n')}\n`);
  process.exit();
}
