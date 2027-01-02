/** Straten zoeken in de bestanden met alle adressen van een plaats, ook als ze niet bij de adressen van deze dienst zitten. */
import { afstandM, isNr, type LL, type Plek } from './gebied';
import type { Kamer } from './kamer';
import type { Plaats } from './nederland';
import { fouten, vlak } from './zoek';

export interface Gevondenstraat {
  straat: string;
  plaats: string;
}
/** Een straat met de plaats van het bestand waar hij in staat. */
export interface Regelstraat extends Gevondenstraat {
  regel: string;
}
/** Hoeveel straten er in één dienst bij kunnen. */
export const MEERSTRATEN = 60;
/** Alleen een meldkamer die bij één dienst hoort, krijgt er straten bij. Een zelfgemaakte blijft zoals de maker hem maakte. */
export const kanMeer = (kamer: string | undefined): kamer is string => !!kamer && /^korps_[\w-]{4,34}$/.test(kamer);
/** De plaatsen waar deze meldkamer over gaat. */
export function plaatsenBij(k: Kamer, l: Plaats[]): Plaats[] {
  const adr = k.plekken.filter((p) => p.soort === 'adres' && !p.aard),
    namen = new Set(adr.map((p) => p.plaats));
  return l.filter((p) => namen.has(p.naam) && adr.some((q) => q.plaats === p.naam && afstandM(q.ll, p.ll) < 12_000));
}
/** Haalt de plaats en het huisnummer uit wat iemand typt. */
export function ontleed(tekst: string, l: Plaats[]): { straat: string; nr?: string; in: Plaats[] } {
  const ruw = vlak(tekst).split(' ').filter(Boolean),
    nr = ruw.length > 1 ? ruw.find((w, i) => i > 0 && isNr(w)) : undefined,
    heel = ruw.filter((w) => w !== nr).join(' ');
  const raak = l
    .map((p) => ({ p, n: vlak(p.naam) }))
    .filter((x) => heel !== x.n && (heel.endsWith(` ${x.n}`) || heel.startsWith(`${x.n} `)))
    .sort((a, b) => b.n.length - a.n.length);
  if (!raak.length) return { straat: heel, ...(nr ? { nr } : {}), in: l };
  const n = raak[0].n,
    straat = heel.endsWith(` ${n}`) ? heel.slice(0, -n.length - 1) : heel.slice(n.length + 1);
  return { straat, ...(nr ? { nr } : {}), in: raak.filter((x) => x.n === n).map((x) => x.p) };
}
/** Beste straten eerst: precies zo, dan hetzelfde begin, dan ergens in de naam, dan met een tikfout. */
export function zoekRegels(bestanden: { p: Plaats; tekst: string }[], straat: string, hoogst = 7): Regelstraat[] {
  const t = straat.replace(/ /g, '');
  if (t.length < 3) return [];
  const uit: (Regelstraat & { s: number })[] = [],
    mag = t.length < 5 ? 0 : t.length < 8 ? 1 : 2;
  for (const { p, tekst } of bestanden)
    for (const regel of tekst.split('\n')) {
      const [naam, w] = regel.split('\t', 2);
      if (!naam) continue;
      const n = vlak(naam).replace(/ /g, '');
      let s = n === t ? 0 : n.startsWith(t) ? 1 : n.includes(t) ? 2 : 9;
      if (s === 9 && mag && Math.abs(n.length - t.length) <= mag) {
        const f = fouten(t, n, mag);
        if (f <= mag) s = 2 + f;
      }
      if (s < 9) uit.push({ straat: naam, plaats: w || p.naam, regel, s });
    }
  return uit
    .sort((a, b) => a.s - b.s || a.straat.localeCompare(b.straat) || a.plaats.localeCompare(b.plaats))
    .slice(0, hoogst)
    .map(({ s: _s, ...x }) => x);
}
/** De plek van een huisnummer in een regel uit het bestand. Bestaat het nummer niet, dan het midden van de straat. */
export function plekVan(x: Regelstraat, nr?: string): Plek | null {
  const [, , begin, nrs] = x.regel.split('\t');
  if (!nrs) return null;
  let [a, b] = begin.split(',').map(Number),
    n = 0;
  const l = nrs.split(';').map((v): { nr: string; ll: LL } => {
      const [d, dx, dy] = v.split(',').map((q) => parseInt(q, 36));
      n += d;
      a += dx;
      b += dy;
      return { nr: String(n), ll: [a / 1e5, b / 1e5] };
    }),
    y = l.find((q) => q.nr === nr) ?? l[l.length >> 1];
  if (!y || !y.ll.every(Number.isFinite)) return null;
  return {
    id: `x${Math.round(y.ll[0] * 1e5).toString(36)}-${Math.round(y.ll[1] * 1e5).toString(36)}`,
    straat: x.straat,
    plaats: x.plaats,
    ll: y.ll,
    soort: 'adres',
    nrs: [y.nr],
    bij: true,
  };
}
/** Een plek van een ander toestel. Alleen wat klopt, komt in de dienst. */
export function keurExtra(v: unknown): Plek | null {
  const p = v as Partial<Plek> | null,
    tekst = (t: unknown): t is string => typeof t === 'string' && t.length > 0 && t.length < 90;
  if (!p || typeof p !== 'object' || typeof p.id !== 'string' || !/^x[\w]+-[\w]+$/.test(p.id) || p.id.length > 20)
    return null;
  if (!tekst(p.straat) || !tekst(p.plaats) || !Array.isArray(p.ll)) return null;
  const [x, y] = p.ll;
  if (!(x >= 3 && x <= 7.5 && y >= 50.5 && y <= 54)) return null;
  return {
    id: p.id,
    straat: p.straat,
    plaats: p.plaats,
    ll: [x, y],
    soort: 'adres',
    nrs: (Array.isArray(p.nrs) ? p.nrs : []).filter(isNr).slice(0, 1),
    bij: true,
  };
}
