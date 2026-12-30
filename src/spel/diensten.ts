import type { Dienst } from './eenheden';

/**
 * Diensten met een eigen post, eigen mensen en eigen rangen. In een dienst vallen ze onder politie of brandweer.
 * De marechaussee (`km`) was er het eerst; die heeft nog een paar eigen regels in `korps.ts` en `groep.ts`.
 * De sleutels zijn ook de soort van hun post en staan in opgeslagen korpsen; nooit wijzigen.
 */
export type Eigen = 'km' | 'rw' | 'rd' | 'df';
export interface Eigendata {
  naam: string;
  /** onder deze dienst: meldkamer, geld en opleidingscentrum */ d: Dienst;
  /** `Je hebt nog geen …` */ post: string;
  /** wie hier werkt, op het scherm van een post */ uitleg: string;
  /** bij de voertuigen in de winkel */ winkel: string;
  /** vijf rangen, van laag naar hoog; de marechaussee heeft er meer, zie `KMARRANG` */ rangen: string[];
}
export const EIGEN: Record<Eigen, Eigendata> = {
  km: {
    naam: 'Marechaussee',
    d: 'po',
    post: 'marechausseekazerne',
    uitleg: 'Hier werkt de Koninklijke Marechaussee, met eigen mensen en voertuigen.',
    winkel: 'De Koninklijke Marechaussee rijdt vanaf een eigen kazerne, met eigen mensen.',
    rangen: ['4e klasse', '2e klasse', 'Wachtmeester', 'Opperwachtmeester', 'Adjudant'],
  },
  rw: {
    naam: 'Rijkswaterstaat',
    d: 'po',
    post: 'steunpunt van Rijkswaterstaat',
    uitleg: 'Hier werkt Rijkswaterstaat, met eigen weginspecteurs, bergers en voertuigen.',
    winkel: 'Rijkswaterstaat en de bergers rijden vanaf een eigen steunpunt langs de snelweg, met eigen mensen.',
    rangen: [
      'Medewerker in opleiding',
      'Medewerker',
      'Ervaren medewerker',
      'Senior medewerker',
      'Officier van dienst weg',
    ],
  },
  rd: {
    naam: 'Waterredding',
    d: 'br',
    post: 'reddingsstation',
    uitleg: 'Hier werken de redders op het water, met eigen boten en voertuigen.',
    winkel: 'De waterredding vertrekt vanaf een eigen reddingsstation aan het water, met eigen mensen.',
    rangen: ['Aspirant-opstapper', 'Opstapper', 'Plaatsvervangend schipper', 'Schipper', 'Hoofdschipper'],
  },
  df: {
    naam: 'Defensie',
    d: 'po',
    post: 'kazerne van Defensie',
    uitleg: 'Hier werken de explosievenopruimers en de duikers van Defensie, met eigen voertuigen.',
    winkel: 'De explosievenopruimers en de duikers vertrekken vanaf een kazerne van Defensie, met eigen mensen.',
    rangen: ['Soldaat', 'Korporaal', 'Sergeant', 'Luitenant', 'Kapitein'],
  },
};
export const EIGENEN = Object.keys(EIGEN) as Eigen[];
export const isEigen = (v: unknown): v is Eigen => typeof v === 'string' && Object.hasOwn(EIGEN, v);
/** De dienst met eigen mensen op deze soort post. Leeg bij politie, brandweer en ambulance. */
export const eigenPost = (p: string): Eigen | undefined => (isEigen(p) ? p : undefined);
/** Bij welke dienst met eigen mensen iemand hoort. */
export const eigenMens = (m: { km?: true; bij?: Exclude<Eigen, 'km'> }): Eigen | undefined => (m.km ? 'km' : m.bij);
/** Zo staat het bij iemand opgeslagen. */
export const zetEigen = (e: Eigen | undefined): { km?: true; bij?: Exclude<Eigen, 'km'> } =>
  e === 'km' ? { km: true } : e ? { bij: e } : {};
/** Van welke dienst een post is, aan zijn sleutel. Voor de kaart in een dienst, die de lijst met posten niet kent. */
export const eigenBijId = (id: string): Eigen | undefined => EIGENEN.find((e) => id.startsWith(`${e}-`));
