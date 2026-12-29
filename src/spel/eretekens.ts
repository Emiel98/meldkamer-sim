import { type Dienst, nodigDienst } from './eenheden';
import { SOORTEN, vindMelding, type Melding, type SoortId } from './meldingen';

/** Eretekens: wat een korps heeft bereikt. De server telt mee bij elke betaalde melding; het scherm laat alleen zien wat er staat. */
export type Tel =
  | 'alles'
  | 'po'
  | 'br'
  | 'am'
  | 'brand'
  | 'reanimatie'
  | 'bevalling'
  | 'kwijt'
  | 'water'
  | 'dier'
  | 'groot'
  | 'jacht'
  | 'nacht'
  | 'top'
  | 'reeks';
export interface Ereteken {
  id: string;
  naam: string;
  uitleg: string;
  tel: Tel;
  n: number;
}
const E = (tel: Tel, n: number, naam: string, uitleg: string): Ereteken => ({ id: `${tel}${n}`, tel, n, naam, uitleg });
export const ERETEKENS: Ereteken[] = [
  E('alles', 1, 'Eerste melding', 'Rond je eerste betaalde melding af'),
  E('alles', 50, 'Ingewerkt', 'Rond 50 betaalde meldingen af'),
  E('alles', 250, 'Vaste kracht', 'Rond 250 betaalde meldingen af'),
  E('alles', 1000, 'Duizend meldingen', 'Rond 1000 betaalde meldingen af'),
  E('alles', 2500, 'Steunpilaar', 'Rond 2500 betaalde meldingen af'),
  E('alles', 5000, 'Icoon van de meldkamer', 'Rond 5000 betaalde meldingen af'),
  E('reanimatie', 1, 'Eerste reanimatie', 'Rond een reanimatie goed af'),
  E('reanimatie', 25, 'Levensredder', 'Rond 25 reanimaties goed af'),
  E('reanimatie', 100, 'Honderd harten', 'Rond 100 reanimaties goed af'),
  E('bevalling', 1, 'Nieuw leven', 'Help bij een bevalling'),
  E('brand', 10, 'Tien branden', 'Rond 10 branden goed af'),
  E('brand', 100, 'Honderd branden', 'Rond 100 branden goed af'),
  E('po', 50, 'Blauw op straat', 'Rond 50 meldingen voor de politie goed af'),
  E('br', 50, 'Uitgerukt', 'Rond 50 meldingen voor de brandweer goed af'),
  E('am', 50, 'Zorg onderweg', 'Rond 50 meldingen voor de ambulance goed af'),
  E('kwijt', 5, 'Speurder', 'Rond 5 vermissingen goed af'),
  E('water', 5, 'Uit het water', 'Rond 5 meldingen op of in het water goed af'),
  E('dier', 5, 'Dierenvriend', 'Help 5 keer een dier'),
  E('jacht', 5, 'Volhouder', 'Rond 5 achtervolgingen goed af'),
  E('groot', 1, 'Eerste grote incident', 'Rond een groot incident goed af'),
  E('groot', 10, 'Crisisleider', 'Rond 10 grote incidenten goed af'),
  E('groot', 50, 'Altijd kalm', 'Rond 50 grote incidenten goed af'),
  E('nacht', 50, 'Nachtdienst', 'Rond 50 meldingen goed af tussen middernacht en zes uur'),
  E('top', 10, 'Bijna foutloos', 'Haal 10 keer een 9,5 of hoger'),
  E('top', 100, 'Perfectionist', 'Haal 100 keer een 9,5 of hoger'),
  E('top', 500, 'Meesterwerk', 'Haal 500 keer een 9,5 of hoger'),
  E('reeks', 10, 'Tien op rij', 'Haal 10 keer achter elkaar een 8 of hoger'),
  E('reeks', 50, 'Vijftig op rij', 'Haal 50 keer achter elkaar een 8 of hoger'),
];
export type Tellen = Partial<Record<Tel, number>>;
const GOED = 5.5,
  BRAND = /^(brand|schuur|schoorsteen|vreugdevuur)/;
const DIER: SoortId[] = ['dier', 'gewonddier', 'dierlos'],
  KWIJT: SoortId[] = ['vermist', 'kindkwijt', 'zoekbos'];
const uur = new Intl.DateTimeFormat('nl-NL', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Europe/Amsterdam' });
const vind = vindMelding;
/** De diensten die er echt voor nodig waren. */
const dienstenVan = (m: Melding): Dienst[] => [
  ...new Set([SOORTEN[m.soort[0]].dienst, ...m.nodig.map((x) => nodigDienst(x.rol[0]))]),
];
/** Waar een melding over ging, los van het cijfer. */
export function kenmerken(mid: string, nu: number): Tel[] {
  const m = vind(mid),
    uit: Tel[] = [];
  if (Number(uur.format(nu)) < 6) uit.push('nacht');
  if (mid === 'achtervolging' || m?.jacht) uit.push('jacht');
  // Een geplande inzet is geen melding van een bepaalde soort.
  if (!m || mid === 'gepland') return uit;
  const s = m.soort[0];
  uit.push(...dienstenVan(m));
  if (BRAND.test(s)) uit.push('brand');
  if (s === 'reanimatie') uit.push('reanimatie');
  if (s === 'bevalling') uit.push('bevalling');
  if (KWIJT.includes(s)) uit.push('kwijt');
  if (s === 'water' || s === 'boot' || m.terrein === 'water') uit.push('water');
  if (DIER.includes(s)) uit.push('dier');
  if (m.groot) uit.push('groot');
  return uit;
}
/** Telt één betaalde melding mee. `missies` is het nieuwe totaal van het korps. Geeft terug welke eretekens er nu bij komen. */
export function telMee(
  t: Tellen,
  had: Record<string, number>,
  x: { m: string; c: number },
  missies: number,
  nu: number,
): string[] {
  const erbij = (k: Tel): void => {
    t[k] = (t[k] ?? 0) + 1;
  };
  t.alles = missies;
  if (x.c >= 8) erbij('reeks');
  else delete t.reeks;
  if (x.c >= 9.5) erbij('top');
  if (x.c >= GOED) for (const k of kenmerken(x.m, nu)) erbij(k);
  const nieuw = ERETEKENS.filter((e) => !(e.id in had) && (t[e.tel] ?? 0) >= e.n).map((e) => e.id);
  for (const id of nieuw) had[id] = nu;
  return nieuw;
}
export interface Stand {
  e: Ereteken;
  /** wanneer je hem kreeg */ op?: number;
  nu: number;
}
/** Alles op een rij: wat je hebt, het nieuwste eerst, en daarna wat het dichtstbij is. */
export function eretekens(k: { ere?: Record<string, number>; tel?: Tellen; missies: number }): {
  heb: Stand[];
  nog: Stand[];
} {
  const l = ERETEKENS.map((e): Stand => ({
    e,
    op: k.ere?.[e.id],
    nu: Math.min(e.n, e.tel === 'alles' ? k.missies : (k.tel?.[e.tel] ?? 0)),
  }));
  return {
    heb: l.filter((x) => x.op !== undefined).sort((a, b) => b.op! - a.op!),
    nog: l.filter((x) => x.op === undefined).sort((a, b) => b.nu / b.e.n - a.nu / a.e.n || a.e.n - b.e.n),
  };
}
