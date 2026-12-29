import { plus } from './regels';
import { isNat, type Soortig } from './uitvoering';

/** Wat er aan water in een voertuig zit. Alles is in te stellen bij Acties, Extra, Voertuigen. */
export type Bron = Soortig;
const deel = (b: Bron): Exclude<Bron, string> => (typeof b === 'string' ? { rol: b } : b);
/** Zoveel liter heeft dit voertuig bij zich. */
export function liters(b: Bron): number {
  const p = plus(),
    { rol, type } = deel(b);
  if (type) return isNat(type) ? p[`${type}Water`] : 0;
  switch (rol) {
    case 'TS':
      return p.waterTS;
    case 'WT':
      return p.waterWT;
    case 'HW':
      return p.waterHW;
    case 'HV':
      return p.waterHV;
    case 'WO':
      return p.waterWO;
    case 'OVD':
      return p.waterOVD;
    default:
      return 0;
  }
}
/** Zoveel procent meer water komt er op de plek door dit voertuig. */
export const meerWater = (b: Bron): number => {
  const { type, hang } = deel(b),
    p = plus();
  return (type && isNat(type) ? p[`${type}Meer`] : 0) + (hang ? p[`${hang}Extra`] : 0);
};
/** Al het water samen, met wat slangen en pompen erbij doen. */
export const literSom = (l: Bron[]): number =>
  Math.round(l.reduce((a, b) => a + liters(b), 0) * (1 + l.reduce((a, b) => a + meerWater(b), 0) / 100));
/** Kort op het scherm: `2.000 liter`, `15% meer water`, of niets. */
export const waterTekst = (b: Bron): string => {
  if (!plus().waterAan) return '';
  const l = liters(b),
    m = meerWater(b);
  return [l ? `${l.toLocaleString('nl-NL')} liter` : '', m ? `${m}% meer water` : ''].filter(Boolean).join(', ');
};
