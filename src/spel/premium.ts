/** Regels voor premium die scherm, server en beheer delen. Zolang het uit staat, heeft iedereen alles. Betalen zit hier niet in: het beheer geeft premium met de hand. */
export type Premiumdeel = 'tempo' | 'drone' | 'heli' | 'onderhoud' | 'paneel' | 'sluiten' | 'kazerne';
export const PREMIUMDEEL: Record<
  Premiumdeel,
  { naam: string; uitleg: string; /** zoals het in een zin staat */ zin: string }
> = {
  tempo: { naam: 'Meer meldingen', uitleg: 'Sneller dan de gewone snelheid, tot 8x', zin: 'meldingen tot 8x zo snel' },
  drone: {
    naam: 'Meekijken met de drone',
    uitleg: 'Zonder premium komt er geen drone, en duurt het werk ook niet langer',
    zin: 'meekijken met de drone',
  },
  heli: {
    naam: 'Meekijken met de politiehelikopter',
    uitleg: 'Zonder premium helpt de helikopter wel, maar zonder beeld',
    zin: 'meekijken met de politiehelikopter',
  },
  onderhoud: {
    naam: 'Onderhoud vanzelf',
    uitleg: 'Zonder premium stuur je voertuigen zelf naar de garage',
    zin: 'onderhoud dat vanzelf gaat',
  },
  sluiten: {
    naam: 'Incident vroegtijdig sluiten',
    uitleg: 'Lopende incidenten afsluiten voordat ze afgehandeld zijn',
    zin: 'incidenten vroegtijdig sluiten',
  },
  kazerne: {
    naam: 'Marechausseekazerne openen',
    uitleg: 'Wie zijn premium verliest, houdt de kazernes die er al zijn',
    zin: 'een marechausseekazerne openen',
  },
  paneel: {
    naam: 'Telefoon als bedieningspaneel',
    uitleg: 'Een telefoon of tablet koppelen met een QR-code, met knoppen naast de pc',
    zin: 'je telefoon als bedieningspaneel',
  },
};
export const PREMIUMDELEN = Object.keys(PREMIUMDEEL) as Premiumdeel[],
  TEMPI = [1, 2, 4],
  HOOGSTE = 8;
export interface PremiumRegels {
  /** het verschil geldt nu */ aan: boolean;
  /** wat alleen voor premium is */ deel: Record<Exclude<Premiumdeel, 'sluiten' | 'kazerne' | 'heli'>, boolean> & {
    sluiten?: boolean;
    kazerne?: boolean;
    /** ontbreekt het, dan kijkt iedereen mee */ heli?: boolean;
  };
  /** hoogste snelheid zonder premium */ max: number;
}
export const STANDAARDPREMIUM: PremiumRegels = {
  aan: false,
  deel: { tempo: true, drone: true, heli: false, onderhoud: true, paneel: true, sluiten: true, kazerne: true },
  max: 2,
};
/** Regels van voordat een onderdeel bestond, missen het. Iets nieuws hoort dan bij premium, behalve de helikopter: die was al van iedereen. */
export const volledig = (r: PremiumRegels | undefined): PremiumRegels => ({
  ...STANDAARDPREMIUM,
  ...r,
  deel: { ...STANDAARDPREMIUM.deel, ...r?.deel },
});
/** `tot` is 0 als er geen einddatum is. */
export interface Premium {
  sinds: number;
  tot: number;
}
export const heeftPremium = (p: Premium | null | undefined, nu: number): p is Premium =>
  !!p && (p.tot === 0 || p.tot > nu);
/** Hoeveel dagen het nog loopt, vandaag meegeteld. */
export const dagenOver = (tot: number, nu: number): string => {
  const n = Math.max(1, Math.ceil((tot - nu) / 86_400_000));
  return `nog ${n} ${n === 1 ? 'dag' : 'dagen'}`;
};
/** Mag iemand dit onderdeel gebruiken? */
export const premiumMag = (
  r: PremiumRegels | undefined,
  d: Premiumdeel,
  p: Premium | null | undefined,
  nu: number,
): boolean => !r?.aan || !(r.deel[d] ?? STANDAARDPREMIUM.deel[d]) || heeftPremium(p, nu);
export const hoogsteTempo = (r: PremiumRegels | undefined, p: Premium | null | undefined, nu: number): number =>
  premiumMag(r, 'tempo', p, nu) ? HOOGSTE : r!.max;
/** Een einddatum die het beheer mag kiezen: 0 is zonder einde, anders in de toekomst en hooguit tien jaar ver. */
export const keurTot = (v: unknown, nu: number): number | null =>
  v === 0
    ? 0
    : typeof v === 'number' && Number.isFinite(v) && v > nu && v < nu + 3660 * 86_400_000
      ? Math.round(v)
      : null;

/** Wat in een dienst niet kan, omdat wie hem begon geen premium heeft. Ontbreekt het, dan kan alles. */
export interface Grens {
  max?: number;
  geenDrone?: true;
  geenHeli?: true;
  nietVroegSluiten?: true;
}
export function grensVan(r: PremiumRegels | undefined, p: Premium | null | undefined, nu: number): Grens | null {
  const max = hoogsteTempo(r, p, nu),
    g: Grens = {
      ...(premiumMag(r, 'sluiten', p, nu) ? {} : { nietVroegSluiten: true as const }),
      ...(max < HOOGSTE ? { max } : {}),
      ...(premiumMag(r, 'drone', p, nu) ? {} : { geenDrone: true as const }),
      ...(premiumMag(r, 'heli', p, nu) ? {} : { geenHeli: true as const }),
    };
  return g.max || g.geenDrone || g.geenHeli || g.nietVroegSluiten ? g : null;
}
export function keurGrens(v: unknown): Grens | null {
  const o = v as Grens | null;
  if (!o || typeof o !== 'object') return null;
  const g: Grens = {
    ...(TEMPI.includes(o.max as number) ? { max: o.max } : {}),
    ...(o.nietVroegSluiten === true ? { nietVroegSluiten: true as const } : {}),
    ...(o.geenDrone === true ? { geenDrone: true as const } : {}),
    ...(o.geenHeli === true ? { geenHeli: true as const } : {}),
  };
  return g.max || g.geenDrone || g.geenHeli || g.nietVroegSluiten ? g : null;
}
