import { type Vast, vliegt } from './eenheden';
import { uitrukVast } from './bouw';
import { plek, type Plek } from './gebied';
import type { Melding } from './meldingen';
import { plus } from './regels';
import { vaart } from './uitvoering';

/** Waar een post zich op toelegt. De sleutels staan in opgeslagen korpsen en diensten; nooit wijzigen. */
export type Vak = 'water' | 'natuur' | 'snelweg';
type Terrein = NonNullable<Melding['terrein']>;
export const VAK: Record<Vak, { naam: string; waar: string; terrein: readonly Terrein[] }> = {
  water: {
    naam: 'Waterpost',
    waar: 'bij meren en rivieren, op het strand en op zee',
    terrein: ['water', 'strand', 'zee'],
  },
  natuur: { naam: 'Natuurpost', waar: 'in de natuur en op campings', terrein: ['natuur', 'camping'] },
  snelweg: { naam: 'Snelwegpost', waar: 'op snelwegen en grote wegen', terrein: ['snelweg'] },
};
export const VAKKEN = Object.keys(VAK) as Vak[];
export const isVak = (v: unknown): v is Vak => typeof v === 'string' && Object.hasOwn(VAK, v);

const terreinVan = (p: Pick<Plek, 'aard' | 'straat'>): Terrein | undefined =>
  p.aard ?? (/^[AN]\d/.test(p.straat) ? 'snelweg' : undefined);
/** Hoort dit adres bij dit vak? Kijkt alleen naar het adres dat de meldkamer kent, en verklapt dus niets over de melding. */
export const vakPast = (v: Vak | undefined, p: Pick<Plek, 'aard' | 'straat'>): boolean => {
  const t = terreinVan(p);
  return !!v && !!t && VAK[v].terrein.includes(t);
};
/** Seconden van alarm tot wegrijden, voor een rit naar deze plek. */
export const uitrukNaar = (v: Vast, naar: string): number =>
  v.vak && plus().vakAan && vakPast(v.vak, plek(naar))
    ? Math.max(5, Math.round(uitrukVast(v) * (1 - plus().vakSnel / 100)))
    : uitrukVast(v);
/** Verdient een post met dit vak meer aan deze melding? */
export const vakLoont = (v: Vak | undefined, m: Pick<Melding, 'terrein'> | undefined): boolean =>
  !!v && !!plus().vakAan && !!m?.terrein && VAK[v].terrein.includes(m.terrein);
/** Is er een voertuig van een post die hier thuis is, dan gaat het werk ter plaatse sneller. Meer van die voertuigen scheelt niet nog meer. */
export const vakMaal = (m: Pick<Melding, 'terrein'> | undefined, l: Pick<Vast, 'vak'>[]): number =>
  l.some((v) => vakLoont(v.vak, m)) ? 1 - plus().vakWerk / 100 : 1;
/** Kan dit voertuig daar komen? Op open water alleen een boot of een helikopter, en een boot blijft bij het water. */
export const kanHeen = (v: Vast, naar: string): boolean => {
  const { aard } = plek(naar);
  return vaart(v) ? aard === 'zee' || aard === 'strand' || naar === v.thuis : aard !== 'zee' || vliegt(v);
};
