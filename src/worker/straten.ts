import { afstandM, isNr, type LL, type Plek } from '../spel/gebied';
import type { Straat } from '../spel/korps';
import type { Plaats } from '../spel/nederland';

/** Echte straten per plaats, uit de Locatieserver van het Kadaster (PDOK). Eén keer opgehaald, daarna bewaard voor iedereen. */
export interface StratenEnv { OPSLAG: KVNamespace; /** ander adres, alleen om te testen */ PDOK?: string }
export interface Doc { huis_nlt?: string; straatnaam?: string; woonplaatsnaam?: string; centroide_ll?: string }
const ANDERS: Record<string, string> = { 'Den Haag': "'s-Gravenhage", 'Den Bosch': "'s-Hertogenbosch" }, NETJES = /^\p{L}[\p{L}\p{M} .'’-]{3,38}$/u, NIET = / - |^strand |(pad|fietspad|voetpad|parkeerplaats|oprit|afrit|tunnel|viaduct|spoor)$/i;
type Kort = [string, number, number];
/** Bruikbare straten uit een antwoord. PDOK zoekt op losse woorden, dus bij Bergen komen ook Bergen op Zoom en Bergen aan Zee mee; die vallen hier af. */
export function keurStraten(docs: Doc[], naam: string, midden: LL, buurt: boolean): Kort[] {
  const uit = new Map<string, Kort>(); for (const d of docs) {
    const m = /POINT\(([\d.]+) ([\d.]+)\)/.exec(d.centroide_ll ?? ''), s = d.straatnaam ?? '', w = d.woonplaatsnaam ?? ''; if (!m || !NETJES.test(s) || NIET.test(s)) continue; if (!buurt && w !== naam && !(w.startsWith(`${naam} `) && /^\(?[A-Z][A-Za-z]{0,3}\)?$/.test(w.slice(naam.length + 1)))) continue;
    const ll: LL = [Math.round(Number(m[1]) * 1e5) / 1e5, Math.round(Number(m[2]) * 1e5) / 1e5]; if (afstandM(ll, midden) < 8000 && !uit.has(s)) uit.set(s, [s, ll[0], ll[1]]);
  } return [...uit.values()];
}
async function haal(env: StratenEnv, p: Plaats): Promise<Kort[]> {
  const basis = env.PDOK ?? 'https://api.pdok.nl/bzk/locatieserver/search/v3_1', fl = 'fl=straatnaam,woonplaatsnaam,centroide_ll', naam = ANDERS[p.naam] ?? p.naam, uit = new Map<string, Kort>();
  const vraag = async (pad: string): Promise<Doc[]> => { const r = await fetch(`${basis}/${pad}&${fl}`, { signal: AbortSignal.timeout(12000), headers: { 'user-agent': 'Meldkamer-sim/0.3 (+https://github.com/Emiel98/meldkamer-sim)' } }); if (!r.ok) throw new Error(`Straten ${r.status}`); return (await r.json<{ response: { docs: Doc[] } }>()).response.docs; };
  // Straten van de hele plaats, en de straten rond het midden. Dat laatste werkt ook voor buurten die geen eigen woonplaats zijn.
  const [heel, midden] = await Promise.allSettled([vraag(`free?q=${encodeURIComponent(naam)}&fq=type:weg&fq=woonplaatsnaam:${encodeURIComponent(`"${naam}"`)}&rows=100`), vraag(`reverse?lat=${p.ll[1]}&lon=${p.ll[0]}&type=weg&distance=2500&rows=60`)]); if (heel.status === 'rejected' && midden.status === 'rejected') throw heel.reason;
  for (const [r, buurt] of [[heel, false], [midden, true]] as const) if (r.status === 'fulfilled') for (const k of keurStraten(r.value, naam, p.ll, buurt)) if (!uit.has(k[0])) uit.set(k[0], k); return [...uit.values()];
}
/** Echte adressen uit een antwoord: straat, huisnummer, plek en woonplaats. Alleen gewone nummers, zonder letter of toevoeging. */
const PROVINCIE = / \(?(NH|ZH|NB|LB|L|GLD|GE|UT|OV|DR|GR|GN|FR|FRL|ZE|ZLD|FL)\)?$/i;
export type Adres = [straat: string, nr: string, lon: number, lat: number, plaats: string];
export function keurAdressen(docs: Doc[], p: Pick<Plaats, 'naam' | 'll'>, ver = 8000): Adres[] {
  const naam = ANDERS[p.naam] ?? p.naam, uit = new Map<string, Adres>(); for (const d of docs) {
    const m = /POINT\(([\d.]+) ([\d.]+)\)/.exec(d.centroide_ll ?? ''), s = d.straatnaam ?? '', w = (d.woonplaatsnaam ?? '').replace(PROVINCIE, ''); if (!m || !w || !isNr(d.huis_nlt) || !NETJES.test(s) || / - |^strand /i.test(s)) continue;
    const ll: LL = [Math.round(Number(m[1]) * 1e5) / 1e5, Math.round(Number(m[2]) * 1e5) / 1e5]; if (afstandM(ll, p.ll) < ver) uit.set(`${s} ${d.huis_nlt} ${w}`, [s, d.huis_nlt, ll[0], ll[1], w === naam ? p.naam : w]);
  } return [...uit.values()];
}
/** Zoveel verschillende voorraden per plaats, meer in een grote stad. Elke voorraad ligt in een ander stuk van de plaats en heeft andere huisnummers, zodat elke straat een keer kan komen. */
const BASIS = 6;
export const voorraden = (p: Pick<Plaats, 'inwoners'>): number => Math.max(24, Math.min(600, Math.round(p.inwoners / 1200)));
const GEWOON = 'fq=type:adres&fq=-huisletter:[*%20TO%20*]&fq=-huisnummertoevoeging:[*%20TO%20*]&fl=straatnaam,woonplaatsnaam,huis_nlt,centroide_ll';
const KOP = { 'user-agent': 'Meldkamer-sim/0.4 (+https://github.com/Emiel98/meldkamer-sim)' };
async function zoekAdres(env: StratenEnv, pad: string): Promise<Doc[]> { const r = await fetch(`${env.PDOK ?? 'https://api.pdok.nl/bzk/locatieserver/search/v3_1'}/free?q=*&${GEWOON}&${pad}`, { signal: AbortSignal.timeout(12000), headers: KOP }); if (!r.ok) throw new Error(`Adressen ${r.status}`); return (await r.json<{ response: { docs: Doc[] } }>()).response.docs; }
/** Haalt een voorraad adressen op: rond twee punten in de plaats, met een mengsel van huisnummers. Elke voorraad heeft andere punten en andere nummers, dus na een tijdje kom je overal. */
async function haalAdressen(env: StratenEnv, p: Plaats, v: number): Promise<Adres[]> {
  const naam = encodeURIComponent(`"${ANDERS[p.naam] ?? p.naam}"`), straal = Math.min(10000, Math.sqrt(p.inwoners) * 11), aantal = voorraden(p), nummers = (k: number): string => `fq=huisnummer:(${[1 + (k % 30), 11 + ((2 * k) % 61), 24 + (k % 47), 37 + ((3 * k) % 101), 58 + ((2 * k) % 143)].join('%20OR%20')})`;
  const punt = (hoek: number, ver: number): string => { const h = (hoek * Math.PI) / 180; return `lat=${(p.ll[1] + (Math.sin(h) * ver) / 111320).toFixed(5)}&lon=${(p.ll[0] + (Math.cos(h) * ver) / (111320 * Math.cos((p.ll[1] * Math.PI) / 180))).toFixed(5)}`; };
  const [heel, rond] = await Promise.allSettled([zoekAdres(env, `fq=woonplaatsnaam:${naam}&${nummers(v)}&${punt(v * 137.5, Math.max(4000, straal) * Math.sqrt((v + 0.5) / aantal))}&rows=100`), zoekAdres(env, `${nummers(v + aantal)}&${punt(v * 137.5 + 180, straal * 0.9 * Math.sqrt((v + 0.5) / aantal))}&rows=100`)]); if (heel.status === 'rejected' && rond.status === 'rejected') throw heel.reason;
  // Zonder woonplaats in de vraag werkt het ook voor buurten. Wat dan van een ander dorp blijkt, houdt zijn eigen naam.
  return [...new Map([...(heel.status === 'fulfilled' ? keurAdressen(heel.value, p, Math.max(8000, straal * 1.6)) : []), ...(rond.status === 'fulfilled' ? keurAdressen(rond.value, p, straal * 0.9 + 2500) : [])].map((a) => [`${a[0]} ${a[1]} ${a[4]}`, a])).values()];
}
const schud = <X>(l: X[], zaad: number): X[] => { let z = zaad >>> 0; return l.map((x) => { z = (Math.imul(z, 1664525) + 1013904223) >>> 0; return { x, z: Math.imul(z ^ (z >>> 15), 0x2c1b3c6d) >>> 0 }; }).sort((a, b) => a.z - b.z).map((q) => q.x); };
const veel = (p: Plaats): number => Math.max(3, Math.min(40, Math.round(Math.sqrt(p.inwoners) / 6)));
/** Hoeveel adressen een dienst heeft. */
export const ADRESSEN = 160;
/** Zoveel voorraden haalt één start hooguit op, twee vragen per stuk. Wat er nog mist, komt bij een volgende dienst. */
const PER_START = 22;
/** Echte adressen in je gebied, elke dienst een andere greep. Lukt dat niet, dan vallen we terug op straten zonder nummer. */
export async function adressenVoor(env: StratenEnv, l: Plaats[], zaad: number, mag: () => Promise<boolean>): Promise<Straat[]> {
  const eigen = (p: Plaats): number => (zaad * 31 + Math.round(p.ll[0] * 1e4)) >>> 0, sleutel = (p: Plaats, v: number): string => `adres3:${p.naam}:${p.ll[0].toFixed(2)}:${p.ll[1].toFixed(2)}:${v}`;
  // Elke plaats één voorraad, een grotere plaats drie, zodat er meer wijken meedoen.
  const wil = [0, 1, 2].flatMap((k) => schud(l, zaad).filter((p) => !k || p.inwoners > 15_000).map((p) => ({ p, v: (eigen(p) + k * Math.ceil(voorraden(p) / 3)) % voorraden(p) }))), had2 = await Promise.all(wil.map(({ p, v }) => env.OPSLAG.get<Adres[]>(sleutel(p, v), 'json'))); let ruimte = PER_START;
  const vol = await Promise.all(wil.map(async ({ p, v }, i): Promise<Adres[]> => {
    if (had2[i]) return had2[i]; if (ruimte-- <= 0 || !(await mag())) return (await env.OPSLAG.get<Adres[]>(sleutel(p, v % BASIS), 'json')) ?? []; try { const s = await haalAdressen(env, p, v); await env.OPSLAG.put(sleutel(p, v), JSON.stringify(s), { expirationTtl: s.length ? 365 * 86400 : 86400 }).catch((e: unknown) => console.warn('Adressen bewaren', String(e))); return s; } catch (e) { console.warn('Adressen', p.naam, String(e)); return []; }
  }));
  // Elke straat hooguit één keer, anders weet je bij het invullen niet welke van de twee je moet kiezen.
  const per = l.map((p) => { const had = new Set<string>(); return schud(vol.filter((_, i) => wil[i].p === p).flat(), eigen(p)).filter(([straat, , , , w]) => { const q = `${straat}|${w}`; if (had.has(q)) return false; had.add(q); return true; }).slice(0, veel(p)); });
  const uit: Straat[] = [], had = new Set<string>(); for (let i = 0; i < 40 && uit.length < ADRESSEN; i++) for (const s of per) { const x = s[i]; if (!x || uit.length >= ADRESSEN || had.has(`${x[0]}|${x[4]}`)) continue; had.add(`${x[0]}|${x[4]}`); uit.push({ straat: x[0], plaats: x[4], ll: [x[2], x[3]], nr: x[1] }); }
  return uit.length >= 20 ? uit : [...uit, ...(await stratenVoor(env, l, zaad, mag)).filter((x) => !had.has(`${x.straat}|${x.plaats}`))];
}
/** Zoekt echte huisnummers bij de straten van een zelfgemaakte meldkamer, het dichtst bij de gekozen plek. Wat niet lukt, blijft zoals het was. */
export async function zoekNummers(env: StratenEnv, l: Plek[]): Promise<Plek[]> {
  const mist = l.filter((p) => p.soort === 'adres' && !p.aard && !p.nrs?.length && !/^[AN]\d/.test(p.straat)).slice(0, 40); if (!mist.length) return l;
  const nrs = new Map<string, string[]>(); await Promise.allSettled(mist.map(async (p) => { const d = await zoekAdres(env, `fq=woonplaatsnaam:${encodeURIComponent(`"${ANDERS[p.plaats] ?? p.plaats}"`)}&fq=straatnaam:${encodeURIComponent(`"${p.straat}"`)}&lat=${p.ll[1]}&lon=${p.ll[0]}&rows=12`), n = [...new Set(d.filter((x) => x.straatnaam === p.straat && isNr(x.huis_nlt)).map((x) => x.huis_nlt!))].slice(0, 8); if (n.length) nrs.set(p.id, n); }));
  return nrs.size ? l.map((p) => (nrs.has(p.id) ? { ...p, nrs: nrs.get(p.id)! } : p)) : l;
}
const aantal = (p: Plaats): number => Math.max(3, Math.min(14, Math.round(Math.sqrt(p.inwoners) / 12)));
/** Een vaste greep uit de straten van je gebied. `zaad` wisselt de greep af en toe, niet elke dienst, zodat routes bewaard blijven. */
export async function stratenVoor(env: StratenEnv, l: Plaats[], zaad: number, mag: () => Promise<boolean>): Promise<Straat[]> {
  const per = await Promise.all(l.map(async (p) => {
    const k = `straten2:${p.naam}:${p.ll[0].toFixed(2)}:${p.ll[1].toFixed(2)}`; let s = await env.OPSLAG.get<Kort[]>(k, 'json'); if (!s) { if (!(await mag())) return []; try { s = await haal(env, p); } catch (e) { console.warn('Straten', p.naam, String(e)); return []; } await env.OPSLAG.put(k, JSON.stringify(s), { expirationTtl: s.length ? 365 * 86400 : 86400 }); }
    let z = (zaad ^ Math.round(p.ll[0] * 1e4)) >>> 0; return [...s].map((x) => { z = (Math.imul(z, 1664525) + 1013904223) >>> 0; return { x, z }; }).sort((a, b) => a.z - b.z).slice(0, aantal(p)).map(({ x }): Straat => ({ straat: x[0], plaats: p.naam, ll: [x[1], x[2]] }));
  }));
  // Om en om, zodat elke plaats meedoet als het er te veel worden.
  const uit: Straat[] = []; for (let i = 0; i < 14 && uit.length < 80; i++) for (const s of per) if (s[i] && uit.length < 80) uit.push(s[i]); return uit;
}
