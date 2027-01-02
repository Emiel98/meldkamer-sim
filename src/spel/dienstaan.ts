import { type Eigen, EIGEN, EIGENEN } from './diensten';
import { DIENST, DIENSTEN, type Dienst, type Extra, isExtra, type Nodigrol, ROLDIENST } from './eenheden';
import { isBijztaak, isKm, isKmsoort, type Melding, soort, type SoortId } from './meldingen';
import { plus } from './regels';
import { eigenVan, type Soortig } from './uitvoering';

/** Het beheer zet elke dienst aan of uit, met zijn meldingen erbij. Wat een speler van een dienst heeft, blijft altijd bewaard. */
export type Elke = Dienst | Eigen;
/** In de volgorde van het scherm. */
export const ELKE: Elke[] = [...DIENSTEN, ...EIGENEN];
export const ELKENAAM = {
  ...DIENST,
  ...Object.fromEntries(EIGENEN.map((e) => [e, EIGEN[e].naam])),
} as Record<Elke, string>;
const VELD = {
  po: 'dienstPo',
  br: 'dienstBr',
  am: 'dienstAm',
  km: 'dienstKm',
  rw: 'dienstRw',
  rd: 'dienstRd',
  df: 'dienstDf',
} as const satisfies Record<Elke, string>;
export const dienstAan = (x: Elke): boolean => !!plus()[VELD[x]];
/** Politie, brandweer en ambulance, voor zover ze meedoen. Het beheer laat er altijd minstens één aan. */
export const dienstenAan = (): Dienst[] => DIENSTEN.filter(dienstAan);
export const eigenenAan = (): Eigen[] => EIGENEN.filter(dienstAan);
/** Bij welke dienst een voertuig hoort. */
export const dienstBij = (v: Extract<Soortig, object>): Elke => eigenVan(v) ?? ROLDIENST[v.rol];
/** Welke dienst een taak doet. */
const TAAK: Record<Extra, Elke> = {
  KM: 'km',
  ST: 'br',
  US: 'br',
  RW: 'rw',
  BG: 'rw',
  ZB: 'rw',
  RD: 'rd',
  ZE: 'rd',
  EO: 'df',
  ED: 'df',
};
export const taakDienst = (r: Nodigrol): Elke => (isExtra(r) ? TAAK[r] : ROLDIENST[r]);
/** Waar een melding in de lijsten van het beheer onder staat. */
export function meldingDienst(m: Melding): Elke {
  if (isKm(m) || isKmsoort(m.soort[0])) return 'km';
  for (const x of m.nodig)
    for (const r of x.rol) if (isBijztaak(r) && TAAK[r as Extra] in EIGEN) return TAAK[r as Extra];
  return soort(m.soort[0]).dienst;
}
/** Mag deze melding komen? Zijn eigen dienst doet mee, en alles wat er meteen nodig is ook. */
export const meldingAan = (m: Melding): boolean =>
  dienstAan(meldingDienst(m)) && m.nodig.every((x) => x.rol.some((r) => dienstAan(taakDienst(r))));
/** Een soort avond waar alleen uitgezette diensten bij horen, heeft geen zin. */
export const avondDoet = (a: { soorten: SoortId[] }): boolean =>
  !a.soorten.length || a.soorten.some((s) => dienstAan(soort(s).dienst));
/** Leeg als deze dienst meedoet, anders de uitleg voor een speler. */
export const doetNiet = (x: Elke): string => (dienstAan(x) ? '' : `${ELKENAAM[x]} doet nu niet mee in het spel.`);
