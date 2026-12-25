import { DIENST, type Dienst } from './eenheden';
import type { Weertype } from './meldingen';

/** Een avond die het beheer plant voor iedereen: ander weer, meer meldingen en meer salaris, met een aankondiging vooraf. */
export interface Evenement {
  id: string;
  naam: string;
  /** wat spelers vooraf lezen */ tekst: string;
  van: number;
  tot: number;
  weer: Weertype | '';
  /** procent van het gewone aantal meldingen */ druk: number;
  /** alleen deze dienst krijgt het drukker */ dienst?: Dienst;
  /** procent van het gewone salaris */ loon: number;
  /** zoveel uur vooraf wordt het aangekondigd */ vooraf: number;
  /** ook een bericht op de telefoon */ push: boolean;
}
/** Wat er in een lopende dienst van geldt. */
export interface EventNu {
  id: string;
  naam: string;
  druk: number;
  dienst?: Dienst;
  weer: Weertype | '';
}
export const EVENTWEER: Record<Weertype | '', string> = {
  '': 'Het echte weer',
  storm: 'Storm',
  regen: 'Zware regen',
  mist: 'Mist',
  glad: 'Sneeuw en gladheid',
  droog: 'Warm en droog',
};
const isWeer = (v: unknown): v is Weertype | '' => typeof v === 'string' && Object.hasOwn(EVENTWEER, v),
  isDienst = (v: unknown): v is Dienst => typeof v === 'string' && Object.hasOwn(DIENST, v);
const net = (v: unknown, max: number): string =>
    typeof v === 'string'
      ? v
          .normalize('NFC')
          .replace(/[\p{Cc}\p{Cf}<>]/gu, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, max)
      : '',
  heel = (v: unknown, a: number, b: number): number | null => {
    const x = Number(v);
    return v !== '' && v !== null && v !== undefined && Number.isFinite(x) && x >= a && x <= b ? Math.round(x) : null;
  };
export function keurEventNu(x: unknown): EventNu | null {
  const e = x as Partial<EventNu> | null;
  if (!e || typeof e !== 'object') return null;
  const druk = heel(e.druk, 100, 400),
    naam = net(e.naam, 50);
  return typeof e.id === 'string' &&
    /^[\w-]{1,24}$/.test(e.id) &&
    naam &&
    druk !== null &&
    isWeer(e.weer) &&
    (e.dienst === undefined || isDienst(e.dienst))
    ? { id: e.id, naam, druk, weer: e.weer, ...(e.dienst ? { dienst: e.dienst } : {}) }
    : null;
}
export function keurEvent(ruw: unknown, id: string, nu: number): Evenement | { fout: string } {
  const e = ruw as Partial<Evenement> | null;
  if (!e || typeof e !== 'object') return { fout: 'Dit is geen evenement.' };
  const naam = net(e.naam, 50),
    tekst = net(e.tekst, 200),
    van = heel(e.van, nu - 86400_000, nu + 400 * 86400_000),
    tot = heel(e.tot, nu + 60_000, nu + 400 * 86400_000),
    druk = heel(e.druk, 100, 400),
    loon = heel(e.loon, 100, 500),
    vooraf = heel(e.vooraf, 0, 168);
  if (naam.length < 3) return { fout: 'Geef het evenement een naam.' };
  if (van === null || tot === null || tot <= van)
    return { fout: 'Het einde moet na het begin liggen, en nog niet voorbij zijn.' };
  if (tot - van > 7 * 86400_000) return { fout: 'Een evenement duurt hooguit een week.' };
  if (!isWeer(e.weer)) return { fout: 'Kies wat voor weer het is.' };
  if (druk === null) return { fout: 'De drukte mag 100 tot 400 procent zijn.' };
  if (loon === null) return { fout: 'Het salaris mag 100 tot 500 procent zijn.' };
  if (vooraf === null) return { fout: 'Kondig het 0 tot 168 uur vooraf aan.' };
  if (e.dienst && !isDienst(e.dienst)) return { fout: 'Kies een dienst.' };
  if (!e.weer && druk === 100 && loon === 100)
    return { fout: 'Kies ander weer, meer drukte of meer salaris. Anders gebeurt er niets.' };
  return {
    id,
    naam,
    tekst,
    van,
    tot,
    weer: e.weer,
    druk,
    loon,
    vooraf,
    push: e.push === true,
    ...(e.dienst ? { dienst: e.dienst } : {}),
  };
}
export const eventLoopt = (e: Evenement, nu: number): boolean => e.van <= nu && e.tot > nu,
  eventBekend = (e: Evenement, nu: number): boolean =>
    e.tot > nu && nu >= e.van - Math.max(e.vooraf * 3600_000, 600_000);
export const voorDienst = (e: Evenement): EventNu => ({
  id: e.id,
  naam: e.naam,
  druk: e.druk,
  weer: e.weer,
  ...(e.dienst ? { dienst: e.dienst } : {}),
});
/** Weer dat bij het evenement past, met een beetje verschil per plek. */
export function eventWeer(
  w: Weertype,
  waar = 0,
): { soort: Weertype; temp: number; wind: number; regen: number; tekst: string } {
  const v = Math.abs(Math.round(waar * 7)) % 5;
  return {
    soort: w,
    ...(
      {
        storm: { temp: 9, wind: 95 + v * 4, regen: 2, tekst: 'Storm' },
        regen: { temp: 11, wind: 40, regen: 8 + v, tekst: 'Zware regen' },
        mist: { temp: 5, wind: 6, regen: 0, tekst: 'Dichte mist' },
        glad: { temp: -2, wind: 18, regen: 1, tekst: 'Sneeuw en gladheid' },
        droog: { temp: 28 + v, wind: 22, regen: 0, tekst: 'Warm en droog' },
      } as const
    )[w],
  };
}
/** In woorden, voor spelers en beheer. */
export const eventTekst = (e: Evenement): string =>
  [
    e.weer ? EVENTWEER[e.weer] : '',
    e.druk > 100
      ? `${(e.druk / 100).toLocaleString('nl-NL')} keer zoveel meldingen${e.dienst ? ` voor de ${DIENST[e.dienst].toLowerCase()}` : ''}`
      : '',
    e.loon > 100 ? `${e.loon}% salaris` : '',
  ]
    .filter(Boolean)
    .join(', ');
