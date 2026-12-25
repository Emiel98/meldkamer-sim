import { DIENST, type Dienst } from './eenheden';

/** Wat iemand doet als je samen speelt. Meer mensen mogen hetzelfde doen. */
export type Taak = 'bel' | Dienst;
export const TAAK: Record<Taak, string> = { bel: 'Aanname', ...DIENST };
export const TAKEN: Taak[] = ['bel', 'po', 'br', 'am'];
export const keurTaken = (v: unknown): Taak[] => (Array.isArray(v) ? TAKEN.filter((t) => v.includes(t)) : []);
const en = (l: string[]): string => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} en ${l[l.length - 1]}`);
/** Snelle keuzes; elke andere combinatie mag ook. */
export const SNEL: [string, Taak[]][] = [
  ['Alles', TAKEN],
  ['Aanname', ['bel']],
  ['Alle uitgiftes', ['po', 'br', 'am']],
];
/** Bijvoorbeeld `Aanname en uitgifte politie`. */
export const taakTekst = (l: Taak[]): string => {
  if (l.length === TAKEN.length) return 'Alles';
  if (!l.length) return 'Kijkt mee';
  const d = l.filter((x) => x !== 'bel').map((x) => TAAK[x].toLowerCase()),
    u = d.length === 3 ? 'alle uitgiftes' : d.length ? `uitgifte ${en(d)}` : '',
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
