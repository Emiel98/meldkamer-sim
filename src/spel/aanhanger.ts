import type { Rol } from './eenheden';
import type { Spec } from './korps';

/** Een aanhanger hangt achter een voertuig dat je al hebt. De sleutels staan in opgeslagen korpsen en diensten; nooit wijzigen. */
export type Hang = 'DA' | 'MS' | 'BO' | 'PA' | 'SA';
export interface Hangdata {
  naam: string;
  uitleg: string;
  prijs: number;
  /** zoveel procent meer water op de plek */ meer: number;
  /** zoveel seconden later weg, voor het aankoppelen */ traag: number;
  /** achter deze voertuigen */ voor: Rol[];
  /** doet er deze taak bij */ ook?: Rol;
  /** wie ermee werkt, en met hoeveel */ spec?: Spec;
  met?: number;
}
export const HANG: Record<Hang, Hangdata> = {
  DA: {
    naam: 'Dompelpompaanhanger',
    uitleg: 'Haalt extra water uit een sloot of vijver.',
    prijs: 5000,
    meer: 10,
    traag: 20,
    voor: ['TS', 'HV', 'HW', 'WT'],
  },
  MS: {
    naam: 'Motorspuitaanhanger',
    uitleg: 'Een losse pomp voor wat meer water.',
    prijs: 3000,
    meer: 5,
    traag: 15,
    voor: ['TS', 'HV', 'HW', 'WT'],
  },
  BO: {
    naam: 'Bootaanhanger',
    uitleg: 'Dan doet dit voertuig ook het werk van een reddingsboot.',
    prijs: 9000,
    meer: 0,
    traag: 40,
    voor: ['TS'],
    ook: 'RB',
    spec: 'boot',
    met: 1,
  },
  SA: {
    naam: 'Schuimaanhanger',
    uitleg: 'Schuim voor brandende brandstof.',
    prijs: 6000,
    meer: 0,
    traag: 20,
    voor: ['TS', 'HV', 'HW', 'WT'],
  },
  PA: {
    naam: 'Paardentrailer',
    uitleg: 'Twee paarden. Dan doet dit voertuig ook het werk van de Mobiele Eenheid.',
    prijs: 12000,
    meer: 0,
    traag: 60,
    voor: ['NH'],
    ook: 'ME',
    spec: 'paard',
    met: 2,
  },
};
export const HANGERS = Object.keys(HANG) as Hang[];
export const isHang = (v: unknown): v is Hang => typeof v === 'string' && Object.hasOwn(HANG, v);
