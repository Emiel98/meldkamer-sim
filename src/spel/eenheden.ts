import type { LL } from './gebied';
export type Dienst = 'po' | 'br' | 'am';
export const DIENST: Record<Dienst, string> = { po: 'Politie', br: 'Brandweer', am: 'Ambulance' };
export type Rol = 'NH' | 'VK' | 'HG' | 'TS' | 'HW' | 'HV' | 'WO' | 'OVD' | 'AMB';
export const ROL: Record<Rol, string> = { NH: 'Noodhulp', VK: 'Verkeer', HG: 'Hondengeleider', TS: 'Tankautospuit', HW: 'Hoogwerker', HV: 'Hulpverlening', WO: 'Waterongevallen', OVD: 'Officier van dienst', AMB: 'Ambulance' };
/** VR vrij op straat, OP op post, AL gealarmeerd, AR aanrijdend, TP ter plaatse, NZ naar ziekenhuis, AZ in ziekenhuis, TR terug naar post */
export type Status = 'VR' | 'OP' | 'AL' | 'AR' | 'TP' | 'NZ' | 'AZ' | 'TR';
export const STATUS: Record<Status, { naam: string; kleur: string }> = {
  VR: { naam: 'Vrij', kleur: '#35c46a' }, OP: { naam: 'Op post', kleur: '#35c46a' }, AL: { naam: 'Gealarmeerd', kleur: '#ffa63d' }, AR: { naam: 'Aanrijdend', kleur: '#ffd43b' },
  TP: { naam: 'Ter plaatse', kleur: '#ff6552' }, NZ: { naam: 'Naar ziekenhuis', kleur: '#5fc3e8' }, AZ: { naam: 'In ziekenhuis', kleur: '#8fa9ff' }, TR: { naam: 'Vrij, naar post', kleur: '#8fdcac' },
};
export interface Vast { id: string; dienst: Dienst; rol: Rol; naam: string; thuis: string; /** seconden tussen alarm en wegrijden */ uitruk: number }

const v = (id: string, dienst: Dienst, rol: Rol, naam: string, thuis: string, uitruk: number): Vast => ({ id, dienst, rol, naam, thuis, uitruk });
export const VLOOT: Vast[] = [
  v('PO 24-01', 'po', 'NH', 'Noodhulp Elst', 'elst-dorp', 10), v('PO 24-02', 'po', 'NH', 'Noodhulp Bemmel', 'huissen-lang', 10), v('PO 24-05', 'po', 'NH', 'Noodhulp Arnhem', 'post-arnhem', 15), v('PO 24-06', 'po', 'NH', 'Noodhulp Arnhem-Zuid', 'arnhem-kronen', 10), v('PO 24-07', 'po', 'NH', 'Noodhulp Nijmegen', 'post-nijmegen', 15), v('PO 24-08', 'po', 'NH', 'Noodhulp Nijmegen-Noord', 'nijm-singel', 10), v('PO 24-11', 'po', 'HG', 'Hondengeleider', 'post-arnhem', 15), v('PO 24-20', 'po', 'VK', 'Verkeer snelweg', 'a50-heteren', 10),
  v('TS 31-1', 'br', 'TS', 'Tankautospuit Elst', 'post-elst', 200), v('OVD 39', 'br', 'OVD', 'Officier van dienst', 'post-elst', 60), v('TS 32-1', 'br', 'TS', 'Tankautospuit Bemmel', 'post-bemmel', 210), v('HV 32-2', 'br', 'HV', 'Hulpverlening Bemmel', 'post-bemmel', 210), v('TS 33-1', 'br', 'TS', 'Tankautospuit Zetten', 'post-zetten', 210), v('TS 30-1', 'br', 'TS', 'Tankautospuit Arnhem', 'post-arnhem', 60), v('HW 30-2', 'br', 'HW', 'Hoogwerker Arnhem', 'post-arnhem', 60), v('TS 40-1', 'br', 'TS', 'Tankautospuit Nijmegen', 'post-nijmegen', 60), v('HW 40-2', 'br', 'HW', 'Hoogwerker Nijmegen', 'post-nijmegen', 60), v('WO 40-3', 'br', 'WO', 'Waterongevallen Nijmegen', 'post-nijmegen', 70), v('WO 30-3', 'br', 'WO', 'Waterongevallen Arnhem', 'post-arnhem', 70), v('TS 35-1', 'br', 'TS', 'Tankautospuit Velp', 'post-velp', 200),
  v('AMB 07-11', 'am', 'AMB', 'Post Elst', 'post-elst', 45), v('AMB 07-14', 'am', 'AMB', 'Post Arnhem', 'post-arnhem', 45), v('AMB 07-15', 'am', 'AMB', 'Post Arnhem', 'rijnstate', 45), v('AMB 07-16', 'am', 'AMB', 'Post Nijmegen', 'post-nijmegen', 45), v('AMB 07-17', 'am', 'AMB', 'Post Nijmegen', 'radboud', 45), v('AMB 07-19', 'am', 'AMB', 'Post Zevenaar', 'post-zevenaar', 45),
];
const OP_ID = new Map(VLOOT.map((x) => [x.id, x]));
export const vast = (id: string): Vast => { const x = OP_ID.get(id); if (!x) throw new Error(`Onbekende eenheid ${id}`); return x; };

/** Een stuk van een vaste route: van fractie `a` naar fractie `b`. Bij b < a rijdt de eenheid terug. */
export interface Deel { van: string; naar: string; a: number; b: number }
export interface Rit { delen: Deel[]; naar: string; begon: number; duur: number; spoed: boolean }
export interface Eenheid { id: string; status: Status; ll: LL; hoek: number; /** laatste vaste plek waar hij stond */ plek: string; rit?: Rit; incident?: string; /** tijd waarop de huidige stap klaar is */ tot?: number }
