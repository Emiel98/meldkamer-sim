import { type SoortId, SOORTEN } from './meldingen';

/** Soorten avonden: welke meldingen er boven op de standaardmeldingen bij komen. De speler kiest er een, het beheer bepaalt wat erin zit. */
export const VASTEAVOND = ['oudnieuw', 'uitgaan', 'voetbal', 'verkeer', 'brand', 'zorg'] as const;
export type AvondId = (typeof VASTEAVOND)[number];
export interface Avondzet {
  aan: boolean;
  naam: string;
  /** hiervan komen er extra */ soorten: SoortId[];
  /** procent van het standaardaantal dat er extra bij komt */ extra: number;
}
export interface Avond extends Avondzet {
  id: string;
}
/** Wat er in een dienst van geldt. Verandert het beheer iets, dan houdt een lopende dienst dit. */
export type AvondNu = Omit<Avond, 'aan'>;
export const MAXAVONDEIGEN = 8,
  MAXEXTRA = 300;
export const STANDAARDAVOND: Record<AvondId, Avondzet> = {
  // Oud en nieuw heeft ook eigen meldingen, over vuurwerk. Die horen er altijd bij.
  oudnieuw: { aan: true, naam: 'Oud en nieuw', soorten: [], extra: 0 },
  uitgaan: {
    aan: true,
    naam: 'Uitgaansavond',
    soorten: ['vechten', 'dronken', 'overlast', 'vernieling', 'groep', 'onwel', 'vergift'],
    extra: 50,
  },
  voetbal: {
    aan: true,
    naam: 'Voetbalavond',
    soorten: ['groep', 'rellen', 'vechten', 'vernieling', 'overlast', 'vuurwerk'],
    extra: 50,
  },
  verkeer: {
    aan: true,
    naam: 'Drukte op de weg',
    soorten: ['verkeer', 'bekneld', 'spook', 'pech', 'lading', 'wegdek', 'snelwegschade', 'verlaten'],
    extra: 50,
  },
  brand: {
    aan: true,
    naam: 'Drukte bij de brandweer',
    soorten: ['brandwoning', 'brandklein', 'schuur', 'brandgebouw', 'schoorsteen', 'brandauto', 'brandbuiten', 'oms'],
    extra: 50,
  },
  zorg: {
    aan: true,
    naam: 'Drukte bij de ambulance',
    soorten: ['reanimatie', 'hart', 'beroerte', 'benauwd', 'onwel', 'allergie', 'val', 'kind'],
    extra: 50,
  },
};
interface Avondregels {
  avond?: Partial<Record<AvondId, Avondzet>>;
  avondeigen?: Avond[];
}
export const isVast = (id: string): id is AvondId => (VASTEAVOND as readonly string[]).includes(id);
export const avonden = (r: Avondregels): Avond[] => [
  ...VASTEAVOND.map((id) => ({ id, ...STANDAARDAVOND[id], ...r.avond?.[id] })),
  ...(r.avondeigen ?? []),
];
/** De avond die een speler koos, als die er nog is en aanstaat. */
export function avondVoor(r: Avondregels, id: string): AvondNu | null {
  const a = avonden(r).find((x) => x.id === id && x.aan);
  return a ? { id: a.id, naam: a.naam, soorten: [...a.soorten], extra: a.extra } : null;
}
const isSoort = (v: unknown): v is SoortId => typeof v === 'string' && Object.hasOwn(SOORTEN, v),
  netNaam = (v: unknown): string =>
    typeof v === 'string'
      ? v
          .normalize('NFC')
          .replace(/[\p{Cc}\p{Cf}<>]/gu, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 30)
      : '';
const heel = (v: unknown): number | null =>
  (typeof v === 'number' || (typeof v === 'string' && /^\d+$/.test(v))) && Number.isInteger(Number(v))
    ? Number(v)
    : null;
/** `vuurwerk` is voor oud en nieuw: die avond mag ook zonder extra soorten, want hij heeft eigen meldingen. */
export function keurAvond(ruw: unknown, vuurwerk = false): Avondzet | { fout: string } {
  const a = ruw as Partial<Avondzet> | null,
    naam = netNaam(a?.naam),
    extra = heel(a?.extra);
  if (naam.length < 3) return { fout: 'Geef de avond een naam.' };
  if (!Array.isArray(a?.soorten) || !a.soorten.every(isSoort)) return { fout: 'Kies soorten meldingen uit de lijst.' };
  const soorten = [...new Set(a.soorten)],
    min = vuurwerk && !soorten.length ? 0 : 10;
  if (!soorten.length && !vuurwerk) return { fout: 'Kies minstens één soort melding.' };
  if (extra === null || extra < min || extra > MAXEXTRA)
    return { fout: `Er mag ${min} tot ${MAXEXTRA} procent bij komen.` };
  if (!soorten.length && extra) return { fout: 'Kies ook welke soorten meldingen erbij komen.' };
  return { aan: a.aan !== false, naam, soorten, extra };
}
export function keurAvondNu(x: unknown): AvondNu | null {
  const a = x as Partial<AvondNu> | null;
  if (!a || typeof a !== 'object' || typeof a.id !== 'string' || !/^[\w-]{1,24}$/.test(a.id)) return null;
  const naam = netNaam(a.naam);
  return naam &&
    typeof a.extra === 'number' &&
    a.extra >= 0 &&
    a.extra <= MAXEXTRA &&
    Array.isArray(a.soorten) &&
    a.soorten.length <= 200 &&
    a.soorten.every(isSoort)
    ? { id: a.id, naam, soorten: a.soorten, extra: a.extra }
    : null;
}
const klein = (s: SoortId): string => {
  const n = SOORTEN[s].naam;
  return /^\p{Lu}\p{Ll}/u.test(n) ? `${n[0].toLowerCase()}${n.slice(1)}` : n;
};
/** Welke soorten, in woorden. Meer dan `max` wordt een aantal. */
export function soortTekst(l: SoortId[], max = 3): string {
  const w = l.slice(0, max).map((s) => klein(s).replace(/, /g, ' '));
  if (l.length > max) return `${w.join(', ')} en nog ${l.length - max}`;
  return w.length < 2 ? w.join('') : `${w.slice(0, -1).join(', ')} en ${w[w.length - 1]}`;
}
