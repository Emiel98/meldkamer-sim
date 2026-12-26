/** Wie de patiënt is, volgt uit het verhaal van de melding. Zo zegt de ambulance nooit iets anders dan de beller. */
import type { Melding } from './meldingen';

const MAN = /(?<!\p{L})(hij|hem|mijn (man|vader|opa|zoon|zoontje|broer)|jongen|jongetje|meneer|man)(?!\p{L})/giu;
const VROUW = /(?<!\p{L})(ze|haar|mijn (vrouw|moeder|oma|dochter|zus)|meisje|mevrouw|vrouw)(?!\p{L})/giu;
const tel = (t: string, r: RegExp): number => t.match(r)?.length ?? 0;

/** Man of vrouw, naar wie het verhaal het vaakst noemt. Niets als het verhaal dat openlaat. */
export function sekseVan(m: Melding): 'm' | 'v' | undefined {
  const t = [m.opening, ...Object.values(m.antw), ...Object.values(m.feit), m.eerste, m.goed, m.matig, m.slecht].join(
      ' ',
    ),
    man = tel(t, MAN),
    vrouw = tel(t, VROUW);
  return man > vrouw ? 'm' : vrouw > man ? 'v' : undefined;
}

const EEN = ['nul', 'een', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien'].concat([
  'elf',
  'twaalf',
  'dertien',
  'veertien',
  'vijftien',
  'zestien',
  'zeventien',
  'achttien',
  'negentien',
]);
const TIEN = ['twintig', 'dertig', 'veertig', 'vijftig', 'zestig', 'zeventig', 'tachtig', 'negentig'];
const kaal = (t: string): string => t.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
/** Een uitgeschreven getal onder de honderd, zoals tweeëntachtig. */
export function getalwoord(w: string): number | undefined {
  const t = kaal(w),
    los = EEN.indexOf(t);
  if (los >= 0) return los;
  const j = TIEN.findIndex((x) => t.endsWith(x));
  if (j < 0) return undefined;
  const rest = t.slice(0, -TIEN[j].length),
    n = rest ? EEN.indexOf(rest.replace(/en$/, '')) : 0;
  return rest && (n < 1 || n > 9 || !rest.endsWith('en')) ? undefined : (j + 2) * 10 + n;
}

/** De leeftijd die de beller noemt, in hele jaren. Niets als hij het niet precies zegt. */
export function leeftijdVan(m: Melding): number | undefined {
  const feit = kaal(m.feit.leeftijd ?? ''),
    maanden = feit.match(/(\d+) maanden/),
    jaren = feit.match(/(\d+)(,\d)? jaar/);
  if (maanden) return Math.floor(Number(maanden[1]) / 12);
  if (jaren) return Number(jaren[1]);
  const zin = m.antw.leeftijd ?? '';
  if (/maand|weken/i.test(zin)) return undefined;
  if (/jaar of|rond|ongeveer|denk|zoiets|of zo|begin|eind|half|geen|ver in/i.test(zin)) return undefined;
  const l = zin
    .split(/[^\p{L}]+/u)
    .map(getalwoord)
    .filter((n) => n !== undefined && n > 1);
  return l.length === 1 ? l[0] : undefined;
}

/** Hoe je iemand noemt. Een kind van 1 is geen vrouw. */
export const wieIs = (p: { sekse: 'm' | 'v'; oud: number }): string =>
  p.oud < 18 ? (p.sekse === 'm' ? 'Jongen' : 'Meisje') : p.sekse === 'm' ? 'Man' : 'Vrouw';
