/** Getallen van de extra onderdelen. Ze staan bij elkaar, zodat scherm, server en beheer dezelfde naam en grens gebruiken. Aan te passen in het beheer bij Extra. */
export type Eenheidsoort = 'aan' | 'stuks' | 'min' | '%' | 'euro';
export interface Plusveld {
  naam: string;
  uitleg: string;
  eenheid: Eenheidsoort;
  gewoon: number;
  min: number;
  max: number;
}
export type Plusgroep = 'plan' | 'cellen';
export const PLUSGROEP: Record<Plusgroep, { naam: string; uitleg: string }> = {
  plan: {
    naam: 'Geplande inzetten',
    uitleg: 'Een wedstrijd, markt of concert waar de speler vooraf eenheden voor klaarzet.',
  },
  cellen: {
    naam: 'Cellen op het bureau',
    uitleg: 'Een bureau kan vol zitten. Dan rijdt de politie door naar een bureau waar nog plek is.',
  },
};
const aan = (naam: string, uitleg: string): Plusveld => ({ naam, uitleg, eenheid: 'aan', gewoon: 1, min: 0, max: 1 }),
  getal = (
    naam: string,
    uitleg: string,
    eenheid: Eenheidsoort,
    gewoon: number,
    min: number,
    max: number,
  ): Plusveld => ({ naam, uitleg, eenheid, gewoon, min, max });
export const PLUSVELD = {
  plan: {
    planAan: aan('Geplande inzetten', 'Staat dit uit, dan komen er geen nieuwe bij.'),
    planTussen: getal('Tijd tussen twee inzetten', 'Ongeveer, het verschilt per keer.', 'min', 60, 10, 720),
    planVooraf: getal('Zo lang vooraf bekend', 'Zo lang heeft de speler om eenheden in te delen.', 'min', 20, 5, 120),
    planDuur: getal('Hoe lang hij duurt', 'Zo lang moeten de eenheden blijven staan.', 'min', 30, 5, 240),
    planLoon: getal(
      'Salaris bij een 7,5',
      'Staat er de hele tijd genoeg hulp, dan is het anderhalf keer zoveel.',
      'euro',
      2500,
      0,
      100000,
    ),
  },
  cellen: {
    celAan: aan('Cellen kunnen vol raken', 'Staat dit uit, dan is er altijd plek.'),
    celAantal: getal('Cellen per bureau', 'Elk bureau heeft er evenveel.', 'stuks', 4, 1, 30),
    celVol: getal(
      'Al bezet door anderen',
      'Zoveel van de cellen is gemiddeld bezet door andere zaken.',
      '%',
      50,
      0,
      95,
    ),
    celDuur: getal('Hoe lang iemand blijft', 'Daarna komt de cel weer vrij.', 'min', 90, 10, 720),
    celWacht: getal('Wachten bij een vol bureau', 'Zo lang staat de politie daar extra voor de deur.', 'min', 8, 0, 60),
  },
} satisfies Record<Plusgroep, Record<string, Plusveld>>;
type Sleutels<T> = T extends unknown ? keyof T : never;
export type Pluskey = Sleutels<(typeof PLUSVELD)[Plusgroep]>;
export type PlusRegels = Record<Pluskey, number>;
export const PLUSVELDEN = Object.assign({}, ...Object.values(PLUSVELD)) as Record<Pluskey, Plusveld>;
export const PLUSKEYS = Object.keys(PLUSVELDEN) as Pluskey[];
export const STANDAARDPLUS = Object.fromEntries(PLUSKEYS.map((k) => [k, PLUSVELDEN[k].gewoon])) as PlusRegels;
export const PLUSEENHEID: Record<Eenheidsoort, string> = {
  aan: '',
  stuks: ' stuks',
  min: ' minuten',
  '%': '%',
  euro: ' euro',
};

/** Keurt wat het beheer instuurt. Bewaart alleen wat afwijkt, zodat iets nieuws later zijn gewone waarde krijgt. */
export function keurPlus(ruw: unknown): Partial<PlusRegels> | { fout: string } {
  if (!ruw || typeof ruw !== 'object') return { fout: 'Deze instellingen kloppen niet.' };
  const uit: Partial<PlusRegels> = {};
  for (const [k, v] of Object.entries(ruw)) {
    if (!Object.hasOwn(PLUSVELDEN, k)) continue;
    const q = PLUSVELDEN[k as Pluskey],
      n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() ? Number(v) : NaN;
    if (!Number.isFinite(n) || n < q.min || n > q.max) return { fout: `${q.naam}: kies ${q.min} tot ${q.max}.` };
    if (Math.round(n) !== q.gewoon) uit[k as Pluskey] = Math.round(n);
  }
  return uit;
}
/** Wat er veranderde, voor het logboek van het beheer. */
export const plusVerschil = (oud: Partial<PlusRegels>, nu: Partial<PlusRegels>): string[] =>
  PLUSKEYS.flatMap((k) => {
    const q = PLUSVELDEN[k],
      w = nu[k] ?? q.gewoon;
    return (oud[k] ?? q.gewoon) === w
      ? []
      : [`${q.naam.toLowerCase()} ${q.eenheid === 'aan' ? (w ? 'aan' : 'uit') : `${w}${PLUSEENHEID[q.eenheid]}`}`];
  });
