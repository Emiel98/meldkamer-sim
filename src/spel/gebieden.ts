/**
 * Een meldkamer erbij kopen. Een korps begint in één meldkamer en kan er later gebieden bij krijgen.
 * Alles wat het beheer hierover kan instellen, staat in `GebiedRegels`. Het korps zelf rekent ermee in `korps.ts`.
 */
import type { Dienst } from './eenheden';
import { duurder } from './groei';

/** De meldkamers van Nederland, in de volgorde van `nederland.json`. Een test vergelijkt ze. */
export const MKNAAM = [
  'Noord-Nederland',
  'Oost-Nederland',
  'Midden-Nederland',
  'Noord-Holland',
  'Amsterdam',
  'Den Haag',
  'Rotterdam',
  'Zeeland-West-Brabant',
  'Oost-Brabant',
  'Limburg',
];
export const AANTALMK = MKNAAM.length;
/** Alle meldkamers van een korps samen in één dienst. */
export const SAMEN = -1;
export interface GebiedRegels {
  aan: boolean;
  /** de eerste meldkamer erbij, in euro */ prijs: number;
  /** zoveel procent van die prijs komt erbij, per meldkamer die je al bijkocht */ stijgt: number;
  /** een zelfgekozen prijs voor de zoveelste meldkamer erbij, vanaf 0; ontbreekt die, dan telt de stijging */ stap?: Record<
    string,
    number
  >;
  /** een eigen beginprijs voor een meldkamer; ontbreekt die, dan geldt `prijs` */ los: Record<string, number>;
  /** nummers van meldkamers die niet te koop zijn */ dicht: number[];
  /** pas na zoveel betaalde meldingen */ na: number;
  /** hooguit zoveel meldkamers erbij */ max: number;
  /** posten die je er gratis bij krijgt, per dienst */ posten: Record<Dienst, number>;
  /** voertuigen die je er gratis bij mag kiezen */ wagens: number;
  /** mensen die je er gratis bij mag aannemen, per dienst */ mensen: Record<Dienst, number>;
  /** zoveel posten en voertuigen mag je korps erbij hebben, boven op je trede */ plekposten: number;
  plekwagens: number;
  /** spelers mogen kiezen om alle gebieden in één dienst te doen */ samen: boolean;
}
export const STANDAARDGEBIED: GebiedRegels = {
  aan: true,
  prijs: 250_000,
  stijgt: 50,
  stap: {},
  los: {},
  dicht: [],
  na: 200,
  max: AANTALMK - 1,
  posten: { po: 1, br: 1, am: 1 },
  wagens: 0,
  mensen: { po: 0, br: 0, am: 0 },
  plekposten: 3,
  plekwagens: 6,
  samen: false,
};
/** Het deel van de regels dat de prijs bepaalt. */
export type PrijsRegels = Pick<GebiedRegels, 'prijs' | 'stijgt' | 'stap' | 'los' | 'max'>;
/** Wat deze meldkamer kost voor wie er al `al` bijkocht. Een eigen prijs van de meldkamer gaat voor, en stijgt met het percentage. */
export const gebiedPrijs = (g: PrijsRegels, mk: number, al: number): number =>
  g.los[mk] !== undefined ? duurder(g.los[mk], al, g.stijgt) : (g.stap?.[al] ?? duurder(g.prijs, al, g.stijgt));
/** Wat deze meldkamer kost als eerste erbij, als tweede, en zo door tot het hoogste aantal. */
export const gebiedPrijzen = (g: PrijsRegels, mk: number): number[] =>
  Array.from({ length: Math.min(AANTALMK - 1, Math.max(1, g.max)) }, (_, al) => gebiedPrijs(g, mk, al));
const DIENSTEN: Dienst[] = ['po', 'br', 'am'],
  DIENSTNAAM: Record<Dienst, string> = { po: 'politie', br: 'brandweer', am: 'ambulance' };

const heel = (v: unknown, a: number, b: number): number | null => {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() ? Number(v) : NaN;
  return Number.isInteger(n) && n >= a && n <= b ? n : null;
};
const TOPPRIJS = 100_000_000;
/** Controleert wat het beheer invult. */
export function keurGebied(v: unknown): GebiedRegels | { fout: string } {
  if (!v || typeof v !== 'object') return { fout: 'Dit klopt niet.' };
  const o = v as Record<string, unknown>;
  type Getal = 'prijs' | 'stijgt' | 'na' | 'max' | 'wagens' | 'plekposten' | 'plekwagens';
  const grens: [Getal, string, number, number][] = [
      ['prijs', 'De prijs', 0, TOPPRIJS],
      ['stijgt', 'De stijging in procenten', 0, 500],
      ['na', 'Het aantal betaalde meldingen', 0, 1_000_000],
      ['max', 'Het aantal meldkamers erbij', 1, AANTALMK - 1],
      ['wagens', 'Het aantal gratis voertuigen', 0, 20],
      ['plekposten', 'De extra plek voor posten', 0, 20],
      ['plekwagens', 'De extra plek voor voertuigen', 0, 40],
    ],
    getal = {} as Record<Getal, number>;
  for (const [k, naam, a, b] of grens) {
    const n = heel(o[k], a, b);
    if (n === null) return { fout: `${naam} mag ${a} tot ${b.toLocaleString('nl-NL')} zijn.` };
    getal[k] = n;
  }
  const perDienst = (x: unknown, wat: string, top: number): Record<Dienst, number> | string => {
    const uit = { po: 0, br: 0, am: 0 };
    for (const d of DIENSTEN) {
      const n = heel((x as Record<string, unknown> | null)?.[d], 0, top);
      if (n === null) return `Gratis ${wat} bij ${DIENSTNAAM[d]} mag 0 tot ${top} zijn.`;
      uit[d] = n;
    }
    return uit;
  };
  const posten = perDienst(o.posten, 'posten', 5),
    mensen = perDienst(o.mensen, 'mensen', 30);
  if (typeof posten === 'string') return { fout: posten };
  if (typeof mensen === 'string') return { fout: mensen };
  const los: Record<string, number> = {};
  for (const [k, x] of Object.entries((o.los as Record<string, unknown> | null) ?? {})) {
    const nr = heel(k, 0, AANTALMK - 1),
      n = heel(x, 0, TOPPRIJS);
    if (nr === null || n === null)
      return { fout: `Een eigen prijs mag 0 tot ${TOPPRIJS.toLocaleString('nl-NL')} zijn.` };
    los[nr] = n;
  }
  const stap: Record<string, number> = {};
  for (const [k, x] of Object.entries((o.stap as Record<string, unknown> | null) ?? {})) {
    const nr = heel(k, 0, AANTALMK - 2),
      n = heel(x, 0, TOPPRIJS);
    if (nr === null || n === null)
      return { fout: `Een prijs per stap mag 0 tot ${TOPPRIJS.toLocaleString('nl-NL')} zijn.` };
    stap[nr] = n;
  }
  const dicht = [...new Set(Array.isArray(o.dicht) ? o.dicht : [])]
    .map((x) => heel(x, 0, AANTALMK - 1))
    .filter((x): x is number => x !== null)
    .sort((a, b) => a - b);
  return { aan: o.aan === true, ...getal, posten, mensen, stap, los, dicht, samen: o.samen === true };
}
/** Wat er tussen twee standen veranderde, voor het logboek. */
export function gebiedVerschil(oud: GebiedRegels, nu: GebiedRegels, naam: (mk: number) => string): string[] {
  const e = (n: number): string => `€ ${n.toLocaleString('nl-NL')}`,
    anders = (a: unknown, b: unknown): boolean => JSON.stringify(a) !== JSON.stringify(b),
    perDienst = (x: Record<Dienst, number>): string => DIENSTEN.map((d) => `${x[d]} ${DIENSTNAAM[d]}`).join(', ');
  const stappen = Array.from({ length: AANTALMK - 1 }, (_, i) => i).filter((i) => nu.stap?.[i] !== oud.stap?.[i]);
  const prijzen = Array.from({ length: AANTALMK }, (_, i) => i).filter((i) => nu.los[i] !== oud.los[i]);
  return [
    nu.aan !== oud.aan ? (nu.aan ? 'aan' : 'uit') : '',
    nu.prijs !== oud.prijs ? `prijs ${e(nu.prijs)}` : '',
    nu.stijgt !== oud.stijgt ? `elke volgende ${nu.stijgt}% duurder` : '',
    ...stappen.map((i) => `${i + 1}e erbij ${nu.stap?.[i] === undefined ? 'weer gewone prijs' : e(nu.stap[i])}`),
    ...prijzen.map((i) => `${naam(i)} ${nu.los[i] === undefined ? 'weer gewone prijs' : e(nu.los[i])}`),
    anders(nu.dicht, oud.dicht)
      ? nu.dicht.length
        ? `niet te koop: ${nu.dicht.map(naam).join(', ')}`
        : 'alles te koop'
      : '',
    nu.na !== oud.na ? `vanaf ${nu.na} betaalde meldingen` : '',
    nu.max !== oud.max ? `hooguit ${nu.max} erbij` : '',
    anders(nu.posten, oud.posten) ? `gratis posten: ${perDienst(nu.posten)}` : '',
    nu.wagens !== oud.wagens ? `${nu.wagens} gratis voertuigen` : '',
    anders(nu.mensen, oud.mensen) ? `gratis mensen: ${perDienst(nu.mensen)}` : '',
    nu.plekposten !== oud.plekposten ? `plek voor ${nu.plekposten} posten erbij` : '',
    nu.plekwagens !== oud.plekwagens ? `plek voor ${nu.plekwagens} voertuigen erbij` : '',
    nu.samen !== oud.samen ? (nu.samen ? 'alles in één dienst mag' : 'één meldkamer per dienst') : '',
  ].filter(Boolean);
}
