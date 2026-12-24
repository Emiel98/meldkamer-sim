import { afstandM, type LL } from '../spel/gebied';
import type { Straat } from '../spel/korps';
import type { Plaats } from '../spel/nederland';

/** Echte straten per plaats, uit de Locatieserver van het Kadaster (PDOK). Eén keer opgehaald, daarna bewaard voor iedereen. */
export interface StratenEnv { OPSLAG: KVNamespace; /** ander adres, alleen om te testen */ PDOK?: string }
export interface Doc { straatnaam?: string; woonplaatsnaam?: string; centroide_ll?: string }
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
