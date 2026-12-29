import { DIENST, DIENSTEN, nodigDienst, type Dienst, type Nodigrol, type Vast } from './eenheden';
import { isKm, isKmsoort, soort, type Melding } from './meldingen';
import type { Spel } from './sim';
import { isKmar, type Soortig } from './uitvoering';

/** Hoe voertuigen en meldingen op het scherm bij elkaar staan: per dienst, met de marechaussee apart. Voor het geld en het personeel telt die mee als politie. */
export type Groep = Dienst | 'km';
export const GROEP: Record<Groep, string> = { ...DIENST, km: 'Marechaussee' },
  GROEPEN: Groep[] = ['po', 'km', 'br', 'am'];
export const groepVan = (v: Soortig & Pick<Vast, 'dienst'>): Groep => (isKmar(v) ? 'km' : v.dienst);
/** De dienst waar deze groep bij hoort. */
export const dienstVan = (g: Groep): Dienst => (g === 'km' ? 'po' : g);
/** De groep van wat een melding nodig heeft. */
export const nodigGroep = (r: Nodigrol): Groep => (r === 'KM' ? 'km' : nodigDienst(r));
/** De groepen in deze dienst. De marechaussee staat er alleen als die er voertuigen heeft. */
export const groepenHier = (s: Pick<Spel, 'kamer'> | null | undefined): Groep[] =>
  s?.kamer?.eenheden.some((v) => !v.weg && isKmar(v)) ? GROEPEN : DIENSTEN;
export const groepBij = (m: Melding): Groep => (isKm(m) || isKmsoort(m.soort[0]) ? 'km' : soort(m.soort[0]).dienst);
