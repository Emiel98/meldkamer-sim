import { afstandM, isNr, type LL, type Plek } from '../spel/gebied';
import type { Straat } from '../spel/korps';
import type { Plaats } from '../spel/nederland';

/** Echte straten per plaats, uit de Locatieserver van het Kadaster (PDOK). Eén keer opgehaald, daarna bewaard voor iedereen. */
export interface StratenEnv {
  OPSLAG: KVNamespace;
  /** ander adres, alleen om te testen */ PDOK?: string;
}
export interface Doc {
  huis_nlt?: string;
  straatnaam?: string;
  woonplaatsnaam?: string;
  centroide_ll?: string;
}
const ANDERS: Record<string, string> = { 'Den Haag': "'s-Gravenhage", 'Den Bosch': "'s-Hertogenbosch" },
  NETJES = /^\p{L}[\p{L}\p{M} .'’-]{3,38}$/u,
  NIET = / - |^strand |(pad|fietspad|voetpad|parkeerplaats|oprit|afrit|tunnel|viaduct|spoor)$/i;
type Kort = [string, number, number];
/** Bruikbare straten uit een antwoord. PDOK zoekt op losse woorden, dus bij Bergen komen ook Bergen op Zoom en Bergen aan Zee mee; die vallen hier af. */
export function keurStraten(docs: Doc[], naam: string, midden: LL, buurt: boolean): Kort[] {
  const uit = new Map<string, Kort>();
  for (const d of docs) {
    const m = /POINT\(([\d.]+) ([\d.]+)\)/.exec(d.centroide_ll ?? ''),
      s = d.straatnaam ?? '',
      w = d.woonplaatsnaam ?? '';
    if (!m || !NETJES.test(s) || NIET.test(s)) continue;
    if (
      !buurt &&
      w !== naam &&
      !(w.startsWith(`${naam} `) && /^\(?[A-Z][A-Za-z]{0,3}\)?$/.test(w.slice(naam.length + 1)))
    )
      continue;
    const ll: LL = [Math.round(Number(m[1]) * 1e5) / 1e5, Math.round(Number(m[2]) * 1e5) / 1e5];
    if (afstandM(ll, midden) < 8000 && !uit.has(s)) uit.set(s, [s, ll[0], ll[1]]);
  }
  return [...uit.values()];
}
async function haal(env: StratenEnv, p: Plaats): Promise<Kort[]> {
  const basis = env.PDOK ?? 'https://api.pdok.nl/bzk/locatieserver/search/v3_1',
    fl = 'fl=straatnaam,woonplaatsnaam,centroide_ll',
    naam = ANDERS[p.naam] ?? p.naam,
    uit = new Map<string, Kort>();
  const vraag = async (pad: string): Promise<Doc[]> => {
    const r = await fetch(`${basis}/${pad}&${fl}`, {
      signal: AbortSignal.timeout(12000),
      headers: { 'user-agent': 'Meldkamer-sim/0.3 (+https://github.com/Emiel98/meldkamer-sim)' },
    });
    if (!r.ok) throw new Error(`Straten ${r.status}`);
    return (await r.json<{ response: { docs: Doc[] } }>()).response.docs;
  };
  // Straten van de hele plaats, en de straten rond het midden. Dat laatste werkt ook voor buurten die geen eigen woonplaats zijn.
  const [heel, midden] = await Promise.allSettled([
    vraag(
      `free?q=${encodeURIComponent(naam)}&fq=type:weg&fq=woonplaatsnaam:${encodeURIComponent(`"${naam}"`)}&rows=100`,
    ),
    vraag(`reverse?lat=${p.ll[1]}&lon=${p.ll[0]}&type=weg&distance=2500&rows=60`),
  ]);
  if (heel.status === 'rejected' && midden.status === 'rejected') throw heel.reason;
  for (const [r, buurt] of [
    [heel, false],
    [midden, true],
  ] as const)
    if (r.status === 'fulfilled')
      for (const k of keurStraten(r.value, naam, p.ll, buurt)) if (!uit.has(k[0])) uit.set(k[0], k);
  return [...uit.values()];
}
const veel = (p: Plaats): number => Math.max(3, Math.min(40, Math.round(Math.sqrt(p.inwoners) / 6)));
/** Hoeveel adressen een dienst heeft, en uit hoeveel plaatsen hij hooguit put. */
export const ADRESSEN = 160;
const PLAATSEN = 40;
/** Het bestand met alle straten en huisnummers van een plaats, gemaakt door `scripts/adressen/bouw.py`. */
export const adresbestand = (p: Pick<Plaats, 'naam' | 'll'>): string =>
  `/adres/v1/${p.naam
    .normalize('NFKD')
    .replace(/[^\0-\x7f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}_${Math.floor(p.ll[0] * 100 + 0.5)}_${Math.floor(p.ll[1] * 100 + 0.5)}.txt`;
const ggd = (a: number, b: number): number => (b ? ggd(b, a % b) : a),
  husselen = (a: number, b: number): number => {
    let h = Math.imul(a ^ Math.imul(b + 1, 0x9e3779b1), 0x85ebca6b);
    h ^= h >>> 13;
    return (Math.imul(h, 0xc2b2ae35) ^ (h >>> 16)) >>> 0;
  };
/** Stap van een ronde door `n` straten die ze allemaal precies één keer aandoet. */
const stap = (n: number, vanaf: number): number => {
  let s = Math.max(1, vanaf);
  while (ggd(s, n) !== 1) s++;
  return s;
};
/** Leest één straat uit een bestand en kiest er een huisnummer bij. Zie het script voor de vorm. */
export function leesStraat(regel: string, plaats: string, kies: number): Straat | null {
  const [straat, w, begin, nrs] = regel.split('\t');
  if (!nrs) return null;
  const l = nrs.split(';'),
    tot = kies % l.length;
  let [x, y] = begin.split(',').map(Number),
    nr = 0;
  for (let i = 0; i <= tot; i++) {
    const [n, dx, dy] = l[i].split(',').map((v) => parseInt(v, 36));
    nr += n;
    x += dx;
    y += dy;
  }
  return { straat, plaats: w || plaats, ll: [x / 1e5, y / 1e5], nr: String(nr) };
}
/** Een greep uit alle straten van een plaats. Volgende diensten gaan verder waar deze ophoudt, dus na een ronde is elke straat geweest. */
export function greep(tekst: string, p: Plaats, zaad: number): Straat[] {
  const l = tekst.split('\n'),
    n = l.length,
    t = Math.min(n, veel(p)),
    begin = ((zaad % n) * stap(n, t)) % n,
    sprong = stap(n, Math.floor(n * 0.618));
  return Array.from({ length: t }, (_, i) =>
    leesStraat(l[(((begin + i) % n) * sprong) % n], p.naam, husselen(zaad, i)),
  ).filter((x): x is Straat => !!x);
}
/** Echte adressen in je gebied, elke dienst andere. Alle straten en huisnummers van Nederland staan klaar in bestanden bij het spel. */
export async function adressenVoor(
  lees: (pad: string) => Promise<string | null>,
  l: Plaats[],
  zaad: number,
): Promise<Straat[]> {
  const kies = [
      ...schud(
        l.filter((p) => p.inwoners > 15_000),
        zaad,
      ),
      ...schud(
        l.filter((p) => p.inwoners <= 15_000),
        zaad,
      ),
    ].slice(0, PLAATSEN),
    per = await Promise.all(
      kies.map(async (p) => {
        try {
          const t = await lees(adresbestand(p));
          return t ? greep(t, p, zaad) : [];
        } catch (e) {
          console.warn('Adressen', p.naam, String(e));
          return [];
        }
      }),
    );
  const uit: Straat[] = [],
    had = new Set<string>();
  for (let i = 0; i < 40 && uit.length < ADRESSEN; i++)
    for (const s of per) {
      const x = s[i],
        k = x && `${x.straat}|${x.plaats}`;
      if (!x || uit.length >= ADRESSEN || had.has(k)) continue;
      had.add(k);
      uit.push(x);
    }
  return uit;
}
const schud = <X>(l: X[], zaad: number): X[] => {
  let z = zaad >>> 0;
  return l
    .map((x) => {
      z = (Math.imul(z, 1664525) + 1013904223) >>> 0;
      return { x, z: Math.imul(z ^ (z >>> 15), 0x2c1b3c6d) >>> 0 };
    })
    .sort((a, b) => a.z - b.z)
    .map((q) => q.x);
};
const KOP = { 'user-agent': 'Meldkamer-sim/0.4 (+https://github.com/Emiel98/meldkamer-sim)' },
  GEWOON =
    'fq=type:adres&fq=-huisletter:[*%20TO%20*]&fq=-huisnummertoevoeging:[*%20TO%20*]&fl=straatnaam,woonplaatsnaam,huis_nlt,centroide_ll';
async function zoekAdres(env: StratenEnv, pad: string): Promise<Doc[]> {
  const r = await fetch(
    `${env.PDOK ?? 'https://api.pdok.nl/bzk/locatieserver/search/v3_1'}/free?q=*&${GEWOON}&${pad}`,
    { signal: AbortSignal.timeout(12000), headers: KOP },
  );
  if (!r.ok) throw new Error(`Adressen ${r.status}`);
  return (await r.json<{ response: { docs: Doc[] } }>()).response.docs;
}
/** Zoekt echte huisnummers bij de straten van een zelfgemaakte meldkamer, het dichtst bij de gekozen plek. Wat niet lukt, blijft zoals het was. */
export async function zoekNummers(env: StratenEnv, l: Plek[]): Promise<Plek[]> {
  const mist = l
    .filter((p) => p.soort === 'adres' && !p.aard && !p.nrs?.length && !/^[AN]\d/.test(p.straat))
    .slice(0, 40);
  if (!mist.length) return l;
  const nrs = new Map<string, string[]>();
  await Promise.allSettled(
    mist.map(async (p) => {
      const d = await zoekAdres(
          env,
          `fq=woonplaatsnaam:${encodeURIComponent(`"${ANDERS[p.plaats] ?? p.plaats}"`)}&fq=straatnaam:${encodeURIComponent(`"${p.straat}"`)}&lat=${p.ll[1]}&lon=${p.ll[0]}&rows=12`,
        ),
        n = [...new Set(d.filter((x) => x.straatnaam === p.straat && isNr(x.huis_nlt)).map((x) => x.huis_nlt!))].slice(
          0,
          8,
        );
      if (n.length) nrs.set(p.id, n);
    }),
  );
  return nrs.size ? l.map((p) => (nrs.has(p.id) ? { ...p, nrs: nrs.get(p.id)! } : p)) : l;
}
const aantal = (p: Plaats): number => Math.max(3, Math.min(14, Math.round(Math.sqrt(p.inwoners) / 12)));
/** Een vaste greep uit de straten van je gebied. `zaad` wisselt de greep af en toe, niet elke dienst, zodat routes bewaard blijven. */
export async function stratenVoor(
  env: StratenEnv,
  l: Plaats[],
  zaad: number,
  mag: () => Promise<boolean>,
): Promise<Straat[]> {
  const per = await Promise.all(
    l.map(async (p) => {
      const k = `straten2:${p.naam}:${p.ll[0].toFixed(2)}:${p.ll[1].toFixed(2)}`;
      let s = await env.OPSLAG.get<Kort[]>(k, 'json');
      if (!s) {
        if (!(await mag())) return [];
        try {
          s = await haal(env, p);
        } catch (e) {
          console.warn('Straten', p.naam, String(e));
          return [];
        }
        await env.OPSLAG.put(k, JSON.stringify(s), { expirationTtl: s.length ? 365 * 86400 : 86400 });
      }
      let z = (zaad ^ Math.round(p.ll[0] * 1e4)) >>> 0;
      return [...s]
        .map((x) => {
          z = (Math.imul(z, 1664525) + 1013904223) >>> 0;
          return { x, z };
        })
        .sort((a, b) => a.z - b.z)
        .slice(0, aantal(p))
        .map(({ x }): Straat => ({ straat: x[0], plaats: p.naam, ll: [x[1], x[2]] }));
    }),
  );
  // Om en om, zodat elke plaats meedoet als het er te veel worden.
  const uit: Straat[] = [];
  for (let i = 0; i < 14 && uit.length < 80; i++) for (const s of per) if (s[i] && uit.length < 80) uit.push(s[i]);
  return uit;
}
