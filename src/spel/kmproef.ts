/** De vaste meldkamer met een kazerne van de marechaussee erbij. Alleen om meldingen voor de marechaussee na te spelen, in het testcentrum en in de tests. */
import { ROLDIENST, type Vast } from './eenheden';
import { AARD, KMAARD, type Plek } from './gebied';
import { STANDAARD, type Kamer } from './kamer';
import { isBijz, isKm, type Melding } from './meldingen';
import { UITVOERING, UITVOERINGEN } from './uitvoering';

const THUIS: Plek = {
  id: 'proef-km',
  straat: 'Reisenakker',
  plaats: 'Zevenaar',
  ll: [5.96, 51.93],
  soort: 'post',
  naam: 'Marechaussee proef',
  kmar: true,
};
const wagen = (nr: number, type: Vast['type'], rol: Vast['rol'], naam: string): Vast => ({
  id: `KM 24-0${nr}`,
  dienst: 'po',
  rol,
  type,
  naam,
  thuis: THUIS.id,
  uitruk: 10,
});
export const KMKAMER: Kamer = {
  ...STANDAARD,
  id: 'proef-km',
  naam: 'Proef met de marechaussee',
  plekken: [
    ...STANDAARD.plekken,
    THUIS,
    ...KMAARD.flatMap((aard, k) =>
      [0, 1].map((n): Plek => ({
        id: `proef-${aard}-${n}`,
        straat: `${AARD[aard]} ${n ? 'Zuid' : 'Noord'}`,
        plaats: n ? 'Nijmegen' : 'Arnhem',
        ll: [5.86 + k * 0.015, n ? 51.87 : 51.96],
        soort: 'adres',
        aard,
      })),
    ),
  ],
  eenheden: [
    ...STANDAARD.eenheden,
    wagen(1, 'KS', 'NH', 'Surveillance 1'),
    wagen(2, 'KS', 'NH', 'Surveillance 2'),
    wagen(3, 'KG', 'VK', 'Grensbewaking'),
    wagen(4, 'KS', 'NH', 'Surveillance 3'),
  ],
};

/** Dezelfde meldkamer met van elk voertuig dat bijzonder werk doet er twee. */
export const BIJZKAMER: Kamer = {
  ...STANDAARD,
  id: 'proef-bijz',
  naam: 'Proef met bijzondere voertuigen',
  plekken: [
    ...STANDAARD.plekken,
    ...(['strand', 'zee'] as const).flatMap((aard, k) =>
      [0, 1].map((n): Plek => ({
        id: `proef-${aard}-${n}`,
        straat: `${k ? 'Open water' : 'Strand'} bij ${n ? 'Zuid' : 'Noord'}`,
        plaats: n ? 'Nijmegen' : 'Arnhem',
        ll: [5.88 + k * 0.015, n ? 51.88 : 51.95],
        soort: 'adres',
        aard,
      })),
    ),
  ],
  eenheden: [
    ...STANDAARD.eenheden,
    ...UITVOERINGEN.filter((u) => UITVOERING[u].taak).flatMap((u) =>
      [1, 2].map((n): Vast => {
        const { rol, naam, kort } = UITVOERING[u];
        return {
          id: `${kort} 24-9${n}`,
          dienst: ROLDIENST[rol],
          rol,
          type: u,
          naam,
          thuis: 'post-arnhem',
          uitruk: 60,
        };
      }),
    ),
  ],
};
/** Waar deze melding na te spelen is: wat voor de marechaussee of een bijzonder voertuig is, kan alleen in een meldkamer die dat heeft. */
export const proefKamer = (m: Melding): Kamer | undefined => (isKm(m) ? KMKAMER : isBijz(m) ? BIJZKAMER : undefined);
