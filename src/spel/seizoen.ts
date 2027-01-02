import { munten } from './munten';
import { STANDAARDPLUS, type PlusRegels } from './plus';

/** Seizoensacties: elk jaar rond dezelfde dagen verzamel je iets met je meldingen, voor een ereteken dat er alleen dan is. */
export type SeizoenId =
  'nieuwjaar' | 'carnaval' | 'pasen' | 'koningsdag' | 'zomer' | 'halloween' | 'sinterklaas' | 'kerst';
export type Seizoenbeeld = SeizoenId | 'eigen';
/** Wat het beheer per seizoen kan instellen. Een dag is `MM-DD`; leeg betekent dat de dagen met Pasen meeschuiven. */
export interface Seizoenzet {
  aan: boolean;
  van: string;
  tot: string;
  doel: number;
  geld: number;
  /** credits als alles gevonden is */ munt?: number;
  /** dagen premium als alles gevonden is */ prem?: number;
}
export interface Seizoen extends Seizoenzet {
  id: string;
  naam: string;
  /** wat je verzamelt, in het meervoud */ ding: string;
  beeld: Seizoenbeeld;
}
export type EigenSeizoen = Omit<Seizoen, 'beeld' | 'aan'>;
const DAG = 86400_000;
/** Dagen na Pasen, voor wat elk jaar op een andere dag valt. */
const NAPASEN: Partial<Record<string, [number, number]>> = { carnaval: [-51, -47], pasen: [-7, 1] };
const V = (naam: string, ding: string, van: string, tot: string): { naam: string; ding: string; zet: Seizoenzet } => ({
  naam,
  ding,
  zet: { aan: true, van, tot, doel: 40, geld: 10000, munt: 10, prem: 0 },
});
/** De sleutels staan in opgeslagen korpsen; nooit wijzigen. */
export const SEIZOEN: Record<SeizoenId, ReturnType<typeof V>> = {
  nieuwjaar: V('Oud en nieuw', 'oliebollen', '12-29', '01-06'),
  carnaval: V('Carnaval', 'serpentines', '', ''),
  pasen: V('Pasen', 'paaseieren', '', ''),
  koningsdag: V('Koningsdag', 'oranje vlaggen', '04-23', '04-29'),
  zomer: V('Zomer', 'ijsjes', '07-18', '08-02'),
  halloween: V('Halloween', 'pompoenen', '10-24', '11-01'),
  sinterklaas: V('Sinterklaas', 'pepernoten', '11-25', '12-06'),
  kerst: V('Kerst', 'kerstballen', '12-18', '12-28'),
};
export const SEIZOENEN = Object.keys(SEIZOEN) as SeizoenId[];
export const STANDAARDSEIZOEN = Object.fromEntries(SEIZOENEN.map((k) => [k, SEIZOEN[k].zet])) as Record<
  SeizoenId,
  Seizoenzet
>;
export const MAXSEIZOENEIGEN = 10;
export interface Seizoenregels {
  seizoen?: Partial<Record<SeizoenId, Seizoenzet>>;
  seizoeneigen?: EigenSeizoen[];
  plus?: Partial<PlusRegels>;
}
export const schuift = (id: string): boolean => Object.hasOwn(NAPASEN, id);
export const seizoenen = (r: Seizoenregels): Seizoen[] => [
  ...SEIZOENEN.map((id) => ({
    id,
    naam: SEIZOEN[id].naam,
    ding: SEIZOEN[id].ding,
    beeld: id,
    ...SEIZOEN[id].zet,
    ...r.seizoen?.[id],
  })),
  ...(r.seizoeneigen ?? []).map((x) => ({ ...x, aan: true, beeld: 'eigen' as const })),
];

/** Eerste paasdag, met de rekenwijze van Meeus. */
export function paasdag(j: number): number {
  const a = j % 19,
    b = Math.floor(j / 100),
    c = j % 100,
    h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30,
    l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7,
    m = Math.floor((a + 11 * h + 22 * l) / 451),
    n = h + l - 7 * m + 114;
  return Date.UTC(j, Math.floor(n / 31) - 1, (n % 31) + 1);
}
const dag = (t: number): string => new Date(t).toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' }),
  utc = (j: number, md: string): number => Date.parse(`${j}-${md}T00:00:00Z`),
  /** 29 februari bestaat niet elk jaar */ isDag = (v: unknown): v is string =>
    typeof v === 'string' &&
    /^\d\d-\d\d$/.test(v) &&
    new Date(Date.parse(`2026-${v}T00:00:00Z`) || 0).toISOString().slice(5, 10) === v;
export interface Periode {
  s: Seizoen;
  jaar: number;
  /** sleutel in het korps: seizoen en jaar */ sleutel: string;
  /** middernacht UTC van de eerste en de laatste dag */ van: number;
  tot: number;
  /** loopt vandaag */ nu: boolean;
  /** hoeveel dagen hij nog duurt, vandaag meegeteld */ rest: number;
}
/** De keer die nu loopt, of anders de eerstvolgende. */
export function periode(s: Seizoen, nu: number): Periode {
  const vandaag = Date.parse(`${dag(nu)}T00:00:00Z`),
    j = Number(dag(nu).slice(0, 4)),
    l = [j - 1, j, j + 1].map((jaar) => {
      const p = NAPASEN[s.id],
        van = s.van && s.tot ? utc(jaar, s.van) : paasdag(jaar) + (p?.[0] ?? 0) * DAG,
        tot = s.van && s.tot ? utc(s.tot < s.van ? jaar + 1 : jaar, s.tot) : paasdag(jaar) + (p?.[1] ?? 0) * DAG;
      return { s, jaar, sleutel: `${s.id}-${jaar}`, van, tot };
    }),
    x = l.find((q) => q.tot >= vandaag)!;
  return { ...x, nu: x.van <= vandaag, rest: Math.round((x.tot - vandaag) / DAG) + 1 };
}
export const loopt = (r: Seizoenregels, nu: number): Periode[] =>
  seizoenen(r)
    .filter((s) => s.aan)
    .map((s) => periode(s, nu))
    .filter((p) => p.nu)
    .sort((a, b) => a.tot - b.tot);

/** Wat een korps verzamelde. Een ereteken onthoudt zijn eigen naam, zodat het blijft als het beheer de actie weghaalt. */
export interface Seizoenstand {
  n: Record<string, number>;
  ere: Record<
    string,
    {
      t: number;
      naam: string;
      beeld: Seizoenbeeld;
      /** wat erbij hoorde: euro, credits en dagen premium */ geld?: number;
      munt?: number;
      prem?: number;
    }
  >;
  /** wanneer een melding er voor het laatst een opleverde */ m?: number;
  /** de laatste vondst op de kaart, en hoeveel het er die dag waren */ kaart?: { t: number; dag: string; n: number };
}
type Metseizoen = { seizoen?: Seizoenstand };
/** Hoe je iets vindt, zoals het beheer het instelde. */
export const vindRegels = (r: Seizoenregels): PlusRegels => ({ ...STANDAARDPLUS, ...r.plus });
/** Wat er nu nog te verzamelen is. */
export const openActies = (k: Metseizoen, r: Seizoenregels, nu: number): Periode[] =>
  loopt(r, nu).filter((p) => !Object.hasOwn(k.seizoen?.ere ?? {}, p.sleutel));
/** Zet er bij elke open actie een aantal bij. Geeft de acties die daarmee klaar zijn. */
function vind(k: Metseizoen, aantal: number, r: Seizoenregels, nu: number): Periode[] {
  const oud = k.seizoen ?? { n: {}, ere: {} },
    n: Record<string, number> = {},
    ere = { ...oud.ere },
    klaar: Periode[] = [];
  for (const p of loopt(r, nu)) {
    // Alleen wat nu loopt, blijft staan: een oude telling heeft niemand nog nodig.
    n[p.sleutel] = Math.min(p.s.doel, (oud.n[p.sleutel] ?? 0) + aantal);
    if (n[p.sleutel] >= p.s.doel && !Object.hasOwn(ere, p.sleutel)) {
      ere[p.sleutel] = { t: nu, naam: `${p.s.naam} ${p.jaar}`, beeld: p.s.beeld };
      klaar.push(p);
    }
  }
  k.seizoen = { ...oud, n, ere };
  return klaar;
}
/** `€ 10.000, 10 credits en 7 dagen premium`, of leeg als er niets bij hoort. */
export function beloning(x: { geld?: number; munt?: number; prem?: number }): string {
  const l = [
    ...(x.geld ? [`€\u00a0${x.geld.toLocaleString('nl-NL')}`] : []),
    ...(x.munt ? [munten(x.munt)] : []),
    ...(x.prem ? [`${x.prem} ${x.prem === 1 ? 'dag' : 'dagen'} premium`] : []),
  ];
  return l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} en ${l[l.length - 1]}`;
}
const MIN = 60_000;
/** Telt één betaalde melding mee en geeft wat daarmee is gehaald. */
export function telSeizoen(k: Metseizoen, cijfer: number, r: Seizoenregels, nu: number): Periode[] {
  const p = vindRegels(r);
  if (!p.szMeld || cijfer < p.szCijfer || !openActies(k, r, nu).length) return [];
  if (nu - (k.seizoen?.m ?? 0) < p.szMeldMin * MIN) return [];
  const klaar = vind(k, p.szPer + (cijfer >= p.szTop ? p.szTopPer : 0), r, nu);
  k.seizoen!.m = nu;
  return klaar;
}
/** Vanaf wanneer er weer iets op de kaart ligt, of `null` als dat vandaag niet meer gebeurt. */
export function opKaartVanaf(k: Metseizoen, r: Seizoenregels, nu: number): number | null {
  const p = vindRegels(r),
    s = k.seizoen?.kaart;
  if (!p.szKaart || !openActies(k, r, nu).length || (s?.dag === dag(nu) && s.n >= p.szDag)) return null;
  return s ? s.t + p.szKaartMin * MIN : 0;
}
/** Wat er nu op de kaart ligt. */
export const opKaart = (k: Metseizoen, r: Seizoenregels, nu: number): Periode | null => {
  const t = opKaartVanaf(k, r, nu);
  return t !== null && t <= nu ? openActies(k, r, nu)[0] : null;
};
/** Raapt op wat er op de kaart ligt. `null` als er niets ligt: de server gelooft nooit alleen het scherm. */
export function raapOp(k: Metseizoen, r: Seizoenregels, nu: number): Periode[] | null {
  if (!opKaart(k, r, nu)) return null;
  const s = k.seizoen?.kaart,
    klaar = vind(k, vindRegels(r).szKaartPer, r, nu);
  k.seizoen!.kaart = { t: nu, dag: dag(nu), n: (s?.dag === dag(nu) ? s.n : 0) + 1 };
  return klaar;
}

const heel = (v: unknown, a: number, b: number): number | null => {
    const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() ? Number(v) : NaN;
    return Number.isFinite(n) && n >= a && n <= b ? Math.round(n) : null;
  },
  net = (v: unknown, max: number): string =>
    typeof v === 'string'
      ? v
          .normalize('NFC')
          .replace(/[\p{Cc}\p{Cf}<>]/gu, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, max)
      : '';
export function keurZet(ruw: unknown, schuif: boolean): Seizoenzet | { fout: string } {
  const z = ruw as Partial<Seizoenzet> | null,
    doel = heel(z?.doel, 1, 1000),
    geld = heel(z?.geld, 0, 1_000_000),
    munt = heel(z?.munt ?? 0, 0, 10_000),
    prem = heel(z?.prem ?? 0, 0, 365);
  if (!z || typeof z !== 'object') return { fout: 'Dit is geen seizoensactie.' };
  const leeg = z.van === '' && z.tot === '';
  if (!(leeg && schuif)) {
    if (!isDag(z.van) || !isDag(z.tot)) return { fout: 'Kies een eerste en een laatste dag.' };
    if ((utc(z.tot < z.van ? 2027 : 2026, z.tot) - utc(2026, z.van)) / DAG >= 62)
      return { fout: 'Een seizoensactie duurt hooguit twee maanden.' };
  }
  if (doel === null) return { fout: 'Het doel mag 1 tot 1000 zijn.' };
  if (geld === null) return { fout: 'De beloning mag 0 tot 1.000.000 euro zijn.' };
  if (munt === null) return { fout: 'De beloning mag 0 tot 10.000 credits zijn.' };
  if (prem === null) return { fout: 'De beloning mag 0 tot 365 dagen premium zijn.' };
  return { aan: z.aan === true, van: z.van!, tot: z.tot!, doel, geld, munt, prem };
}
export function keurEigenSeizoen(ruw: unknown, id: string): EigenSeizoen | { fout: string } {
  const e = ruw as Partial<EigenSeizoen> | null,
    naam = net(e?.naam, 30),
    ding = net(e?.ding, 30).replace(/^\p{Lu}(?=\p{Ll})/u, (c) => c.toLowerCase());
  if (naam.length < 3) return { fout: 'Geef de actie een naam.' };
  if (ding.length < 3) return { fout: 'Vul in wat spelers verzamelen.' };
  const z = keurZet({ ...e, aan: true }, false);
  if ('fout' in z) return z;
  const { aan: _, ...rest } = z;
  return { id: `z${id}`.slice(0, 24), naam, ding, ...rest };
}
const md = (t: number): string =>
  new Date(t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', timeZone: 'UTC' });
export const dagTekst = (v: string): string => (isDag(v) ? md(utc(2026, v)) : 'schuift mee met Pasen');
export const periodeTekst = (p: Periode): string => `${md(p.van)} tot en met ${md(p.tot)}`;
