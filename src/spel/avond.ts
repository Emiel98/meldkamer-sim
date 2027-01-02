import { type SoortId, SOORTEN } from './meldingen';

/** Soorten avonden: welke meldingen er boven op de standaardmeldingen bij komen. Het beheer kiest er een of twee, voor iedereen of voor één speler. */
export const VASTEAVOND = ['oudnieuw', 'uitgaan', 'voetbal', 'verkeer', 'brand', 'zorg'] as const;
export type AvondId = (typeof VASTEAVOND)[number];
export interface Avondzet {
  /** alleen bij oud en nieuw: begint op 31 december vanzelf */ aan: boolean;
  naam: string;
  /** hiervan komen er extra */ soorten: SoortId[];
  /** procent van het standaardaantal dat er extra bij komt */ extra: number;
}
export interface Avond extends Avondzet {
  id: string;
}
/** Wat er in een dienst van geldt. Bij twee avonden tegelijk staat in `delen` hoeveel er van elk bij komt. */
export type AvondNu = Omit<Avond, 'aan'> & { delen?: { soorten: SoortId[]; extra: number }[] };
/** Zoveel soorten avond kunnen er tegelijk gelden. */
export const MAXKEUS = 2;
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
  avondkeus?: string[];
}
export const isVast = (id: string): id is AvondId => (VASTEAVOND as readonly string[]).includes(id);
export const avonden = (r: Avondregels): Avond[] => [
  ...VASTEAVOND.map((id) => ({ id, ...STANDAARDAVOND[id], ...r.avond?.[id] })),
  ...(r.avondeigen ?? []),
];
/** Twee avonden samen zijn er in de dienst één. Nooit meer dan `MAXEXTRA` procent erbij, want de server telt mee. */
export function samenAvond(l: Avond[]): AvondNu | null {
  if (!l.length) return null;
  const som = l.reduce((n, a) => n + a.extra, 0),
    deel = som > MAXEXTRA ? MAXEXTRA / som : 1,
    delen = l.map((a) => ({ soorten: [...a.soorten], extra: Math.floor(a.extra * deel) }));
  return {
    id: l.map((a) => a.id).join('+'),
    naam: l.map((a, i) => (i ? klein1(a.naam) : a.naam)).join(' en '),
    soorten: [...new Set(delen.flatMap((x) => x.soorten))],
    extra: delen.reduce((n, x) => n + x.extra, 0),
    ...(l.length > 1 ? { delen } : {}),
  };
}
const klein1 = (t: string): string => `${t[0].toLowerCase()}${t.slice(1)}`;
export const delenVan = (a: AvondNu): { soorten: SoortId[]; extra: number }[] => a.delen ?? [a];
/** Hoort oud en nieuw erbij? Dan komen ook de meldingen over vuurwerk. */
export const metOudNieuw = (a: { id: string } | null | undefined): boolean => !!a?.id.split('+').includes('oudnieuw');
/** Welke avond een speler krijgt: zijn eigen keuze van het beheer, of anders die voor iedereen. Op 31 december komt oud en nieuw er vanzelf bij. */
export function avondVan(
  r: Avondregels,
  eigen: string[] | null | undefined,
  oudnieuw: boolean,
  doet: (a: Avond) => boolean = () => true,
): AvondNu | null {
  const alle = avonden(r),
    gekozen = (eigen ?? r.avondkeus ?? []).slice(0, MAXKEUS),
    vanzelf = oudnieuw && alle.some((a) => a.id === 'oudnieuw' && a.aan) && !gekozen.includes('oudnieuw');
  return samenAvond(
    [...(vanzelf ? ['oudnieuw'] : []), ...gekozen].flatMap((id) => alle.filter((a) => a.id === id)).filter(doet),
  );
}
/** Een lijst avonden van het beheer. Leeg betekent standaard. */
export function keurKeus(r: Avondregels, v: unknown): string[] | { fout: string } {
  if (!Array.isArray(v)) return { fout: 'Kies een soort avond uit de lijst.' };
  const l = [...new Set(v)],
    alle = avonden(r);
  if (l.length > MAXKEUS) return { fout: `Kies hooguit ${MAXKEUS} soorten avond tegelijk.` };
  return l.every((id): id is string => alle.some((a) => a.id === id)) ? l : { fout: 'Deze avond is al weg.' };
}
export const keusTekst = (r: Avondregels, l: string[]): string =>
  l
    .map((id) => avonden(r).find((a) => a.id === id)?.naam ?? '')
    .filter(Boolean)
    .join(' en ') || 'Standaard';
/** Een avond op naam, als die er nog is en aanstaat. */
export function avondVoor(r: Avondregels, id: string): AvondNu | null {
  const a = avonden(r).find((x) => x.id === id && x.aan);
  return a ? { id: a.id, naam: a.naam, soorten: [...a.soorten], extra: a.extra } : null;
}
const isSoort = (v: unknown): v is SoortId => typeof v === 'string' && Object.hasOwn(SOORTEN, v),
  netNaam = (v: unknown, max = 30): string =>
    typeof v === 'string'
      ? v
          .normalize('NFC')
          .replace(/[\p{Cc}\p{Cf}<>]/gu, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, max)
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
  if (!a || typeof a !== 'object' || typeof a.id !== 'string' || !/^[\w+-]{1,90}$/.test(a.id)) return null;
  const naam = netNaam(a.naam, 100),
    goedDeel = (x: Partial<Avondzet> | null): boolean =>
      !!x &&
      typeof x.extra === 'number' &&
      x.extra >= 0 &&
      x.extra <= MAXEXTRA &&
      Array.isArray(x.soorten) &&
      x.soorten.length <= 200 &&
      x.soorten.every(isSoort);
  if (a.delen !== undefined && !(Array.isArray(a.delen) && a.delen.length < 5 && a.delen.every(goedDeel))) return null;
  return naam && goedDeel(a)
    ? {
        id: a.id,
        naam,
        soorten: a.soorten!,
        extra: a.extra!,
        ...(a.delen ? { delen: a.delen.map((x) => ({ soorten: x.soorten, extra: x.extra })) } : {}),
      }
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
