import { DIENST, type Dienst } from './eenheden';

/** Wat iemand doet als je samen speelt. Meer mensen mogen hetzelfde doen. */
export type Taak = 'bel' | Dienst | 'km';
export const TAAK: Record<Taak, string> = { bel: 'Aanname', ...DIENST, km: 'Marechaussee' };
export const TAKEN: Taak[] = ['bel', 'po', 'km', 'br', 'am'];
/** Zonder marechaussee in de dienst staat die taak nergens. */
export const zonderKm = (l: Taak[]): Taak[] => l.filter((t) => t !== 'km');
export const keurTaken = (v: unknown): Taak[] => (Array.isArray(v) ? TAKEN.filter((t) => v.includes(t)) : []);
const en = (l: string[]): string => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} en ${l[l.length - 1]}`);
/** Snelle keuzes; elke andere combinatie mag ook. */
export const SNEL: [string, Taak[]][] = [
  ['Alles', TAKEN],
  ['Aanname', ['bel']],
  ['Alle uitgiftes', ['po', 'km', 'br', 'am']],
];
/** Bijvoorbeeld `Aanname en uitgifte politie`. Met `km` op onwaar is er geen marechaussee in de dienst. */
export const taakTekst = (alle: Taak[], km = true): string => {
  const l = km ? alle : zonderKm(alle),
    vol = km ? TAKEN.length : TAKEN.length - 1;
  if (l.length === vol) return 'Alles';
  if (!l.length) return 'Kijkt mee';
  const d = l.filter((x) => x !== 'bel').map((x) => TAAK[x].toLowerCase()),
    u = d.length === vol - 1 ? 'alle uitgiftes' : d.length ? `uitgifte ${en(d)}` : '',
    t = l.includes('bel') ? `aanname${u ? `, ${u}` : ''}` : u;
  return t[0].toUpperCase() + t.slice(1);
};
export const namen = (l: string[]): string => en(l);
/** Een pagina van voor de losse taken stuurt nog één werkplek. */
export const oudeWerkplek = (v: unknown): Taak[] | null =>
  v === 'Alles'
    ? TAKEN
    : v === 'Aanname'
      ? ['bel']
      : v === 'Uitgifte politie'
        ? ['po']
        : v === 'Uitgifte brandweer'
          ? ['br']
          : v === 'Uitgifte ambulance'
            ? ['am']
            : null;

/** Waar een speler begint: bij de telefoon als hij opneemt, anders bij de incidenten. */
export const beginscherm = (taken: Taak[]): 1 | 2 => (taken.includes('bel') ? 1 : 2);
