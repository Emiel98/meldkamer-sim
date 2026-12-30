import { HANG, HANGERS, type Hang } from './aanhanger';
import { ROL, ROLLEN, ROLVRAAG, type Rol } from './eenheden';
import { PLUSGROEP, PLUSVELDEN, type Plusgroep } from './plus';
import { isUitvoering, UITVOERING, UITVOERINGEN, type Uitvoering } from './uitvoering';

/** Namen en plaatjes van voertuigen die het beheer zelf koos. De sleutels staan in opgeslagen regels; nooit wijzigen. */
export type Naamsleutel = Rol | Uitvoering | `hang${Hang}`;
export type Namen = Partial<Record<Naamsleutel, string>>;
export const NAAMSLEUTELS: Naamsleutel[] = [...ROLLEN, ...UITVOERINGEN, ...HANGERS.map((h): Naamsleutel => `hang${h}`)];
export const isNaamsleutel = (v: unknown): v is Naamsleutel => NAAMSLEUTELS.includes(v as Naamsleutel);
const hangVan = (k: Naamsleutel): Hang | undefined => HANGERS.find((h) => `hang${h}` === k);
export const naamVan = (k: Naamsleutel): string => {
  const h = hangVan(k);
  return h ? HANG[h].naam : isUitvoering(k) ? UITVOERING[k].naam : ROL[k as Rol];
};
/** Zoals een voertuig heet als het beheer niets koos. Eén keer gelezen, voordat iets een eigen naam krijgt. */
export const VASTENAAM = Object.fromEntries(NAAMSLEUTELS.map((k) => [k, naamVan(k)])) as Record<Naamsleutel, string>;
const VASTEVRAAG = { ...ROLVRAAG },
  /** velden in het beheer die met de naam van het voertuig beginnen */ VELDEN = Object.values(PLUSVELDEN).flatMap(
    (q) => {
      const k = NAAMSLEUTELS.find(
        (x) => q.naam.startsWith(`${VASTENAAM[x]}: `) || q.naam === `${VASTENAAM[x]} te koop`,
      );
      return k ? [{ q, k, rest: q.naam.slice(VASTENAAM[k].length) }] : [];
    },
  );
export const NAAMMIN = 2,
  NAAMMAX = 32;

/** Een lang woord mag op een smal scherm vóór het laatste deel afbreken. Alleen om te tonen. */
export const breekbaar = (naam: string): string =>
  naam
    .replace(/(\p{L}{8,})(voertuig|wagen|ambulance)/giu, '$1\u00ad$2')
    .replace(/(\p{L}{4,})(bescherming)/giu, '$1\u00ad$2')
    .replace(/(\p{L}{4,})(ongevallen)(analyse)/giu, '$1\u00ad$2\u00ad$3');
/** Midden in een zin: met kleine letters, maar een afkorting als SIV en de naam Defensie blijven staan. */
export const klein = (naam: string): string =>
  naam.replace(/\p{L}+/gu, (w) => ((w.length > 1 && w === w.toUpperCase()) || w === 'Defensie' ? w : w.toLowerCase()));

let nu: Namen = {},
  stand = 0;
/** Gaat omhoog als er een naam verandert, voor wie een lijst met namen bewaart. */
export const namenStand = (): number => stand;
/** Heeft dit voertuig een eigen naam gekregen? */
export const eigenNaam = (k: Naamsleutel): boolean => !!nu[k];
/** Past de namen ter plekke aan, zodat elk scherm en elke zin meteen klopt. `zetRegels()` roept dit aan. */
export function pasNamen(namen: Namen = {}): void {
  if (NAAMSLEUTELS.every((k) => (namen[k] ?? '') === (nu[k] ?? ''))) return;
  nu = { ...namen };
  stand++;
  for (const k of NAAMSLEUTELS) {
    const naam = namen[k] ?? VASTENAAM[k],
      h = hangVan(k);
    if (h) HANG[h].naam = naam;
    else if (isUitvoering(k)) UITVOERING[k].naam = naam;
    else {
      ROL[k as Rol] = naam;
      ROLVRAAG[k as Rol] = namen[k] ? `een ${klein(naam)}` : VASTEVRAAG[k as Rol];
    }
    const g = (h ? k : `soort${k}`) as Plusgroep;
    if (Object.hasOwn(PLUSGROEP, g)) PLUSGROEP[g].naam = naam;
  }
  for (const { q, k, rest } of VELDEN) q.naam = (namen[k] ?? VASTENAAM[k]) + rest;
}

const vergelijk = (t: string): string => t.normalize('NFC').toLowerCase();
/** Voegt samen wat er al stond en wat er nu is ingevuld. Een lege naam of de standaardnaam telt als niets gekozen. */
export function keurNamen(oud: Namen, ruw: unknown): { namen: Namen } | { fout: string } {
  if (!ruw || typeof ruw !== 'object') return { fout: 'Deze namen kloppen niet.' };
  const namen: Namen = { ...oud };
  for (const [k, v] of Object.entries(ruw)) {
    if (!isNaamsleutel(k) || typeof v !== 'string') return { fout: 'Deze namen kloppen niet.' };
    const t = v.normalize('NFC').replace(/\s+/g, ' ').trim();
    if (!t || t === VASTENAAM[k]) {
      delete namen[k];
      continue;
    }
    if (t.length < NAAMMIN || t.length > NAAMMAX)
      return { fout: `${VASTENAAM[k]}: een naam heeft ${NAAMMIN} tot ${NAAMMAX} tekens.` };
    if (!/^[\p{L}\d]/u.test(t) || !/\p{L}/u.test(t) || /[^\p{L}\p{M}\d '’().,&/+-]/u.test(t))
      return {
        fout: `${VASTENAAM[k]}: gebruik letters, cijfers en gewone leestekens, en begin met een letter of cijfer.`,
      };
    namen[k] = t;
  }
  const al = new Map<string, Naamsleutel>();
  for (const k of NAAMSLEUTELS) {
    const t = vergelijk(namen[k] ?? VASTENAAM[k]),
      ander = al.get(t);
    if (ander) return { fout: `Twee voertuigen heten nu ${namen[k] ?? VASTENAAM[k]}. Geef elk een eigen naam.` };
    al.set(t, k);
  }
  return { namen };
}
/** Een plaatje heet naar zijn inhoud. */
export const isFotoId = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f]{24}$/.test(v);
export const MAXFOTO = 250_000;
/** Kijkt naar de eerste bytes: alleen png, webp en jpeg. Een svg kan een script bevatten en mag dus nooit. */
export function fotoSoort(b: Uint8Array): string {
  const is = (van: number, ...l: number[]): boolean => l.every((x, i) => b[van + i] === x);
  if (is(0, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return 'image/png';
  if (is(0, 0xff, 0xd8, 0xff)) return 'image/jpeg';
  if (is(0, 0x52, 0x49, 0x46, 0x46) && is(8, 0x57, 0x45, 0x42, 0x50)) return 'image/webp';
  return '';
}
