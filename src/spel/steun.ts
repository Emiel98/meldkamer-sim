/** Voertuigen die een inzet sneller laten gaan: ademlucht, extra mensen, leiding, een analyse van het ongeval, extra zorg. */
import { LEIDING, type Vast } from './eenheden';
import { type Melding, soort } from './meldingen';
import { plus } from './regels';
import { helptAlleen, isSteun, type Steun, type Steunbij, UITVOERING } from './uitvoering';
import { VUUR } from './water';

type Wie = Pick<Vast, 'rol' | 'type' | 'dienst'>;
const steunVan = (v: Wie): Steun | undefined => (v.type && isSteun(v.type) ? v.type : undefined);
const doet = (v: Wie): boolean => !helptAlleen(v) && !LEIDING.includes(v.rol);
type Soortsleutel = Melding['soort'][0];
interface Werk {
  /** hierbij hoort het zeker */ soorten: (s: Soortsleutel) => boolean;
  /** deze voertuigen doen het werk zelf */ telt: (v: Wie) => boolean;
  /** hoort ook bij ander politiewerk, als er al zo'n team is */ volgt?: true;
}
const br = (v: Wie): boolean => v.dienst === 'br' && doet(v);
const WERK: Record<Steunbij, Werk> = {
  br: { soorten: (s) => soort(s).dienst === 'br', telt: br },
  vuur: { soorten: (s) => VUUR.includes(s) || s === 'stof', telt: br },
  me: { soorten: (s) => s === 'rellen' || s === 'groep', telt: (v) => v.rol === 'ME' && doet(v), volgt: true },
  at: { soorten: (s) => s === 'gewapend', telt: (v) => v.rol === 'AT' && doet(v), volgt: true },
  weg: {
    soorten: (s) => ['verkeer', 'bekneld', 'zwaar', 'meer', 'berging', 'zwaarberg'].includes(s),
    telt: (v) => v.dienst === 'po' && doet(v),
  },
  zoek: {
    soorten: (s) => ['vermist', 'kindkwijt', 'zoekbos'].includes(s),
    telt: (v) => v.dienst === 'po' && doet(v) && !steunVan(v),
  },
  gewond: {
    soorten: (s) =>
      ['meer', 'zwaar', 'bekneld', 'beklemd', 'brandgebouw', 'co', 'stof', 'vergift', 'water', 'boot'].includes(s),
    telt: (v) => v.rol === 'AMB' && doet(v),
  },
  natuur: { soorten: (s) => s === 'brandnatuur', telt: br },
  // Alleen wie zelf opruimt of duikt telt, en niet de politie die afzet.
  bom: {
    soorten: (s) => s === 'explosief' || s === 'duikbom',
    telt: (v) => !!v.type && !!UITVOERING[v.type].taak?.some((t) => t === 'EO' || t === 'ED'),
  },
  puin: { soorten: (s) => s === 'instorting' || s === 'bedolven', telt: br },
};
/** Heeft dit voertuig hier iets te doen? Hangt alleen af van de soort en van wie erheen gaat, zodat het niets verklapt. */
const past = (t: Steun, m: Melding, mee: Wie[]): boolean => {
  const w = WERK[UITVOERING[t].steun!.bij],
    s = m.soort[0];
  return w.soorten(s) || (!!w.volgt && soort(s).dienst === 'po' && mee.some(w.telt));
};
/** Een bak doet hetzelfde als het hele voertuig, dus samen tellen ze één keer. */
const GELIJK: Partial<Record<Steun, Steun>> = { BA: 'AD', BC: 'CO', BN: 'NV', BK: 'VZ' };
const werk = (t: Steun): Steun => GELIJK[t] ?? t;
/** Is dit voertuig hier op zijn plaats? Van elke soort helpt er één. `mee` is iedereen die bij de melding hoort. */
export const steunt = (m: Melding, al: Wie[], ik: Wie, mee = al): boolean => {
  const t = steunVan(ik);
  return !!t && past(t, m, mee) && !al.some((x) => steunVan(x) && werk(steunVan(x)!) === werk(t));
};
/** Zoveel blijft er over. Het telt pas als er genoeg anderen aan het werk zijn. */
function maal(m: Melding, l: Wie[], bij: (b: Steunbij) => boolean): number {
  const telt = new Map<Steun, number>();
  for (const v of l) {
    const t = steunVan(v);
    if (
      !t ||
      !bij(UITVOERING[t].steun!.bij) ||
      !past(t, m, l) ||
      l.filter(WERK[UITVOERING[t].steun!.bij].telt).length < plus()[`${t}Vanaf`]
    )
      continue;
    telt.set(werk(t), Math.max(telt.get(werk(t)) ?? 0, plus()[`${t}Snel`]));
  }
  return [...telt.values()].reduce((a, x) => a * (1 - x / 100), 1);
}
/** Voor het werk zelf. */
export const steunMaal = (m: Melding, l: Wie[]): number => maal(m, l, (b) => b !== 'gewond');
/** Voor het helpen van elke patiënt. */
export const gewondMaal = (m: Melding, l: Wie[]): number => maal(m, l, (b) => b === 'gewond');
