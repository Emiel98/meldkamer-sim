import type { Rol, Nodigrol } from './eenheden';
import { plus } from './regels';
import { basisRollen, gewoonCel, isBlauw, isLos, isZiek, type Soortig, type Uitvoering } from './uitvoering';

/** Hoeveel patiënten en verdachten er in een voertuig mee kunnen, zoals het beheer het heeft ingesteld. */
const deel = (v: Soortig): { rol: Rol; type?: Uitvoering } => (typeof v === 'string' ? { rol: v } : v);

/** Zoveel patiënten kunnen er mee. De eerste ligt, de anderen zijn minder ernstig gewond. */
export function patPlek(v: Soortig): number {
  const { rol, type } = deel(v);
  if (rol === 'ZA') return 1;
  if (rol !== 'AMB') return 0;
  return type && isZiek(type) ? plus()[`${type}Pat`] : plus().patAMB;
}
/** Zoveel verdachten kunnen er mee. */
export function celPlek(v: Soortig): number {
  const { rol, type } = deel(v);
  if (type && isBlauw(type)) return plus()[`${type}Cel`];
  if (isLos(v)) return 0;
  return rol === 'NH' ? plus().celNH : rol === 'VK' ? plus().celVK : gewoonCel(v);
}
/** Alle taken van een voertuig. Een ambulance met plek voor vier telt voor vier ambulances. */
export const rollenVan = (v: Soortig): Nodigrol[] => [
  ...basisRollen(v),
  ...Array<Rol>(deel(v).rol === 'AMB' ? Math.max(0, patPlek(v) - 1) : 0).fill('AMB'),
];
/** Een arrestantenbus haalt alleen verdachten op. Voor een melding telt hij dus niet als politie. */
export const isBus = (v: Soortig): boolean => deel(v).type === 'AB';
/** De taken waarmee een voertuig een melding aankan. */
export const werkVan = (v: Soortig): Nodigrol[] => (isBus(v) ? [] : rollenVan(v));
/** Kort op het scherm: `4 patiënten` of `5 verdachten`. */
export function meeTekst(v: Soortig): string {
  const p = patPlek(v),
    c = celPlek(v),
    { rol } = deel(v);
  if (p) return p === 1 ? '1 patiënt' : `${p} patiënten`;
  if (c) return c === 1 ? '1 verdachte' : `${c} verdachten`;
  return rol === 'NH' || rol === 'VK' ? 'Geen verdachte' : '';
}
