/**
 * Hoe snel een korps groeit. Een korps gaat in treden omhoog, van dorp tot de hele meldkamer.
 * Tussen twee treden groeit de ruimte voor posten en voertuigen geleidelijk mee, zodat er steeds iets bij kan.
 * Daarnaast wordt elke volgende post duurder; voertuigen en mensen hebben vaste prijzen per type.
 */
export interface Groeitrede {
  /** na zoveel betaalde meldingen */ na: number;
  /** zoveel posten en voertuigen mag een korps dan hebben */ posten: number;
  wagens: number;
}
export interface GroeiRegels {
  aan: boolean;
  /** zoveel procent van de gewone prijs komt erbij, per stuk dat een korps al bijkocht */ post: number;
  /** Oude opgeslagen instellingen; niet meer gebruikt voor aankoopprijzen. */
  wagen: number;
  mens: number;
  /** gratis voertuigen bij een nieuwe trede */ cadeau: number;
  /** zoveel procent meer beloning voor weekopdrachten, per trede */ week: number;
  treden: Groeitrede[];
}
export const TREDENAAM = [
  'Dorp',
  'Groot dorp',
  'Kleine stad',
  'Stad',
  'Grote stad',
  'Streek',
  'Regio',
  'Hele meldkamer',
] as const;
export const MAXPOSTEN = 60,
  MAXWAGENS = 120;
const T = (na: number, posten: number, wagens: number): Groeitrede => ({ na, posten, wagens });
export const STANDAARDGROEI: GroeiRegels = {
  aan: true,
  post: 60,
  wagen: 0,
  mens: 0,
  cadeau: 1,
  week: 25,
  treden: [
    T(0, 5, 14),
    T(60, 7, 18),
    T(200, 10, 24),
    T(500, 14, 32),
    T(1200, 20, 45),
    T(3000, 30, 65),
    T(6000, 44, 90),
    T(10_000, MAXPOSTEN, MAXWAGENS),
  ],
};
/** De trede die bij dit aantal betaalde meldingen hoort, van 1 tot 8. */
export const tredeBij = (g: GroeiRegels, missies: number): number =>
  Math.max(1, g.treden.findLastIndex((t) => missies >= t.na) + 1);
/** De trede van een korps. Wie een trede heeft, houdt die, ook als het beheer de grenzen verhoogt. */
export const tredeVan = (g: GroeiRegels, k: { missies: number; trede?: number }): number =>
  Math.min(g.treden.length, Math.max(k.trede ?? 1, tredeBij(g, k.missies)));
/** De prijs van het volgende stuk, als er al `n` zijn bijgekocht. */
export const duurder = (prijs: number, n: number, procent: number): number =>
  Math.round((prijs * (100 + procent * Math.max(0, n))) / 1000) * 10;

export type Ruimtesoort = 'posten' | 'wagens';
/** Na hoeveel betaalde meldingen er plek is voor `n` posten of voertuigen. */
export function plekNa(g: GroeiRegels, soort: Ruimtesoort, n: number): number {
  const i = g.treden.findIndex((t) => t[soort] >= n);
  if (i < 0) return Infinity;
  if (!i) return 0;
  const van = g.treden[i - 1],
    tot = g.treden[i];
  return Math.ceil(van.na + ((tot.na - van.na) * (n - van[soort])) / (tot[soort] - van[soort]));
}

export interface Groeistand {
  /** 1 tot 8 */ nr: number;
  naam: string;
  /** zoveel mogen er nu zijn */ posten: number;
  wagens: number;
  /** de volgende trede, met hoeveel meldingen dat nog kost en hoe ver je bent (0 tot 1) */ hierna?: Groeitrede & {
    naam: string;
    nog: number;
    deel: number;
  };
}
export function groeistand(g: GroeiRegels, k: { missies: number; trede?: number }): Groeistand {
  const nr = tredeVan(g, k),
    t = g.treden[nr - 1],
    h = g.treden[nr];
  const ruimte = (soort: Ruimtesoort): number => {
    let n = t[soort];
    while (h && n < h[soort] && plekNa(g, soort, n + 1) <= k.missies) n++;
    return n;
  };
  return {
    nr,
    naam: TREDENAAM[nr - 1],
    posten: ruimte('posten'),
    wagens: ruimte('wagens'),
    ...(h
      ? {
          hierna: {
            ...h,
            naam: TREDENAAM[nr],
            nog: Math.max(1, h.na - k.missies),
            deel: Math.max(0, Math.min(1, (k.missies - t.na) / Math.max(1, h.na - t.na))),
          },
        }
      : {}),
  };
}

const heel = (v: unknown, a: number, b: number): number | null => {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() ? Number(v) : NaN;
  return Number.isFinite(n) && n >= a && n <= b ? Math.round(n) : null;
};
/** Keurt wat het beheer invult. De eerste trede begint altijd bij nul, en elke volgende geeft meer. */
export function keurGroei(ruw: unknown): GroeiRegels | { fout: string } {
  const o = (ruw ?? {}) as Partial<Record<keyof GroeiRegels, unknown>>,
    post = heel(o.post, 0, 500),
    wagen = heel(o.wagen, 0, 500),
    mens = heel(o.mens, 0, 500),
    cadeau = heel(o.cadeau, 0, 10),
    week = heel(o.week, 0, 500),
    l = Array.isArray(o.treden) ? (o.treden as Partial<Groeitrede>[]) : [];
  if (post === null || wagen === null || mens === null || week === null)
    return { fout: 'Een percentage mag 0 tot 500 zijn.' };
  if (cadeau === null) return { fout: 'Gratis voertuigen bij een nieuwe trede mogen 0 tot 10 zijn.' };
  if (l.length !== TREDENAAM.length) return { fout: 'Vul alle treden in.' };
  const treden: Groeitrede[] = [];
  for (const [i, x] of l.entries()) {
    const na = i ? heel(x?.na, 1, 1_000_000) : 0,
      p = heel(x?.posten, 3, MAXPOSTEN),
      w = heel(x?.wagens, 1, MAXWAGENS),
      was = treden[i - 1];
    if (na === null) return { fout: `${TREDENAAM[i]}: vul in na hoeveel meldingen.` };
    if (p === null) return { fout: `${TREDENAAM[i]}: posten mogen 3 tot ${MAXPOSTEN} zijn.` };
    if (w === null) return { fout: `${TREDENAAM[i]}: voertuigen mogen 1 tot ${MAXWAGENS} zijn.` };
    if (was && na <= was.na) return { fout: `${TREDENAAM[i]} moet na meer meldingen komen dan ${TREDENAAM[i - 1]}.` };
    if (was && (p < was.posten || w < was.wagens))
      return { fout: `${TREDENAAM[i]} mag niet minder ruimte geven dan ${TREDENAAM[i - 1]}.` };
    treden.push({ na, posten: p, wagens: w });
  }
  return { aan: o.aan !== false, post, wagen, mens, cadeau, week, treden };
}
