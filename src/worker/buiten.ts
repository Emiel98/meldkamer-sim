import { afstandM, type Aard, type LL } from '../spel/gebied';
import type { Straat } from '../spel/korps';
import type { Plaats } from '../spel/nederland';

/** Echte namen en plekken van water, bos, sportterreinen en campings, uit de TOP10NL van het Kadaster (PDOK). Eén keer per plaats opgehaald, daarna een jaar bewaard. */
export interface BuitenEnv { OPSLAG: KVNamespace; /** andere adressen, alleen om te testen */ PDOK?: string; TOP10?: string }
export type Buitenplek = [aard: Aard, naam: string, lon: number, lat: number];
interface Vorm { properties?: Record<string, unknown>; geometry?: { type?: string; coordinates?: unknown } }
const NAAM = /^[\p{L}\d'’][\p{L}\p{M}\d .'’()-]{2,37}$/u, KOP = { 'user-agent': 'Meldkamer-sim/0.4 (+https://github.com/Emiel98/meldkamer-sim)' };
/** Hoeveel er per soort en per plaats bewaard blijft, en hoeveel er in een dienst zitten. */
const PER_PLAATS: Record<Aard, number> = { water: 4, natuur: 5, sport: 3, camping: 3 }, PER_DIENST: Record<Aard, number> = { water: 10, natuur: 10, sport: 8, camping: 6 };
/** Uit hoeveel plaatsen een dienst put, en hoeveel daarvan er per keer opgehaald mogen worden. */
const PLAATSEN = 14, PER_START = 6, VER = 5000;

export function soortGebied(type: string): Aard | null {
  const t = type.toLowerCase();
  if (/heuvel|streek|zenderpark|windturbine|zonnepark|militair|schietbaan/.test(t)) return null;
  if (/watergebied|haven|meer, plas/.test(t)) return 'water';
  if (/bos|heide|duin|natuur|nationaal park|landgoed/.test(t)) return 'natuur';
  if (/camping|kampeer|bungalow|caravan|recreatiegebied/.test(t)) return 'camping';
  return /sport|golf|tennis|zwembad|(^|[ ,])park($|[ ,])/.test(t) ? 'sport' : null;
}
const ringen = (g: Vorm['geometry']): LL[][] => { const c = g?.coordinates as unknown; return g?.type === 'Polygon' ? (c as LL[][]).slice(0, 1) : g?.type === 'MultiPolygon' ? (c as LL[][][]).map((x) => x[0]) : g?.type === 'Point' ? [[c as LL]] : []; };
/** Het punt van de rand dat het dichtst bij de plaats ligt. Daar komen hulpdiensten aan, en bij water is dat de kant. */
export function rand(g: Vorm['geometry'], midden: LL): { ll: LL; d: number; groot: number } | null {
  let ll: LL | null = null, d = Infinity, a = Infinity, b = Infinity, c = -Infinity, e = -Infinity;
  for (const r of ringen(g)) for (const p of r) { if (typeof p?.[0] !== 'number' || typeof p[1] !== 'number') continue; a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); e = Math.max(e, p[1]); const x = afstandM(p, midden); if (x < d) { d = x; ll = p; } }
  return ll ? { ll: [Math.round(ll[0] * 1e5) / 1e5, Math.round(ll[1] * 1e5) / 1e5], d, groot: afstandM([a, b], [c, e]) } : null;
}
const netjes = (v: unknown): string => { const n = String(v ?? '').split('|')[0].trim(); return NAAM.test(n) ? n : ''; };
/** Plekken met een naam, de dichtstbijzijnde eerst. */
export function keurGebieden(l: Vorm[], midden: LL): Buitenplek[] {
  const uit = l.flatMap((f) => { const q = f.properties ?? {}, naam = netjes(q.naamnl), aard = soortGebied(String(q.typegeografischgebied ?? q.typefunctioneelgebied ?? '')), r = naam && aard ? rand(f.geometry, midden) : null; return r && aard && r.d < VER ? [{ p: [aard, naam, r.ll[0], r.ll[1]] as Buitenplek, d: r.d }] : []; }).sort((a, b) => a.d - b.d);
  const n: Record<Aard, number> = { water: 0, natuur: 0, sport: 0, camping: 0 }, had = new Set<string>(); return uit.filter(({ p }) => { if (had.has(p[1]) || n[p[0]] >= PER_PLAATS[p[0]]) return false; had.add(p[1]); n[p[0]]++; return true; }).map(({ p }) => p);
}
/** Plassen, kanalen en rivieren. Smalle sloten en plukjes water vallen af; een zonder naam krijgt straks de naam van de straat ernaast. */
export function keurWater(l: Vorm[], midden: LL): { naam: string; ll: LL }[] {
  const kan = l.flatMap((f) => { const q = f.properties ?? {}, r = Number(q.hoogteniveau ?? 0) < 0 ? null : rand(f.geometry, midden), naam = netjes(q.naamnl), breed = /^(12|50|>|125)/.test(String(q.breedteklasse ?? '').trim()), plas = /meer|plas/.test(String(q.typewater ?? '')); return r && r.d < VER && (naam || breed || plas) && r.groot > (plas ? 60 : 100) ? [{ naam, ll: r.ll, d: r.d - (naam ? 1500 : 0) }] : []; }).sort((a, b) => a.d - b.d);
  const uit: typeof kan = []; for (const k of kan) if (uit.length < PER_PLAATS.water && !uit.some((x) => (k.naam && x.naam === k.naam) || afstandM(x.ll, k.ll) < 400)) uit.push(k); return uit.map(({ naam, ll }) => ({ naam, ll }));
}

async function lees(env: BuitenEnv, soort: string, p: Plaats, m: number, limit: number): Promise<Vorm[]> {
  const y = m / 111320, x = y / Math.cos((p.ll[1] * Math.PI) / 180), bbox = [p.ll[0] - x, p.ll[1] - y, p.ll[0] + x, p.ll[1] + y].map((v) => v.toFixed(5)).join();
  const r = await fetch(`${env.TOP10 ?? 'https://api.pdok.nl/kadaster/brt-top10nl/ogc/v1/collections'}/${soort}/items?f=json&bbox=${bbox}&limit=${limit}`, { signal: AbortSignal.timeout(12000), headers: KOP }); if (!r.ok) throw new Error(`TOP10NL ${r.status}`);
  return (await r.json<{ features?: Vorm[] }>()).features ?? [];
}
async function straatBij(env: BuitenEnv, ll: LL): Promise<string> {
  const r = await fetch(`${env.PDOK ?? 'https://api.pdok.nl/bzk/locatieserver/search/v3_1'}/reverse?lat=${ll[1]}&lon=${ll[0]}&type=weg&distance=500&rows=1&fl=straatnaam`, { signal: AbortSignal.timeout(8000), headers: KOP }); if (!r.ok) return '';
  return netjes((await r.json<{ response?: { docs?: { straatnaam?: string }[] } }>()).response?.docs?.[0]?.straatnaam);
}
async function haal(env: BuitenEnv, p: Plaats): Promise<Buitenplek[]> {
  const [g, f] = await Promise.allSettled([lees(env, 'geografisch_gebied_vlak', p, 3000, 100), lees(env, 'functioneel_gebied_vlak', p, 2500, 200)]); if (g.status === 'rejected' && f.status === 'rejected') throw g.reason;
  const uit = keurGebieden([...(g.status === 'fulfilled' ? g.value : []), ...(f.status === 'fulfilled' ? f.value : [])], p.ll), nat = uit.filter((x) => x[0] === 'water').length;
  if (nat < 2) for (const w of keurWater(await lees(env, 'waterdeel_vlak', p, 1400, 1000).catch((e: unknown): Vorm[] => { console.warn('Water', p.naam, String(e)); return []; }), p.ll).slice(0, PER_PLAATS.water - nat)) { const s = w.naam || await straatBij(env, w.ll).catch(() => ''); const naam = w.naam || (s ? `Water bij ${/^(?!(De|Den|Het|'t|Oude|Nieuwe|Lange|Korte) ).*(straat|weg|laan|kade|dijk|singel|steeg|gracht)$/.test(s) ? 'de ' : ''}${s}` : ''); if (naam && !uit.some((x) => x[1] === naam)) uit.push(['water', naam, w.ll[0], w.ll[1]]); }
  return uit;
}
const schud = <X>(l: X[], zaad: number): X[] => { let z = zaad >>> 0; return l.map((x) => { z = (Math.imul(z, 1664525) + 1013904223) >>> 0; return { x, z: Math.imul(z ^ (z >>> 15), 0x2c1b3c6d) >>> 0 }; }).sort((a, b) => a.z - b.z).map((q) => q.x); };
/** Een greep voor één dienst, om en om uit een aantal plaatsen. Wat nog niet is opgehaald en nu te veel is, komt bij een volgende dienst. */
export async function buitenVoor(env: BuitenEnv, l: Plaats[], zaad: number): Promise<Straat[]> {
  let ruimte = PER_START; const kies = schud(l, zaad).slice(0, PLAATSEN), sleutel = (p: Plaats): string => `buiten1:${p.naam}:${p.ll[0].toFixed(2)}:${p.ll[1].toFixed(2)}`, had = await Promise.all(kies.map((p) => env.OPSLAG.get<Buitenplek[]>(sleutel(p), 'json')));
  const per = await Promise.all(kies.map(async (p, i): Promise<Straat[]> => {
    let q = had[i]; if (!q) { if (ruimte-- <= 0) return []; try { q = await haal(env, p); await env.OPSLAG.put(sleutel(p), JSON.stringify(q), { expirationTtl: q.length ? 365 * 86400 : 7 * 86400 }); } catch (e) { console.warn('Buiten', p.naam, String(e)); return []; } }
    return schud(q, zaad + i).map(([aard, straat, lon, lat]) => ({ straat, plaats: p.naam, ll: [lon, lat], aard }));
  }));
  const uit: Straat[] = [], n: Record<Aard, number> = { water: 0, natuur: 0, sport: 0, camping: 0 }; for (let i = 0; i < 15; i++) for (const s of per) { const x = s[i]; if (!x?.aard || n[x.aard] >= PER_DIENST[x.aard] || uit.some((y) => y.straat === x.straat)) continue; n[x.aard]++; uit.push(x); } return uit;
}
