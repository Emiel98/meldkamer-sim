/** Teksten waarin een voertuig voorkomt dat er misschien niet was. Kwam het niet, dan geldt de tweede tekst. */
import { type Nodigrol, type Vast } from './eenheden';
import { heeftRol } from './uitvoering';

/** De tekst uit de melding, welk voertuig erin voorkomt, wat er staat als dat er niet was, en wat er staat als iemand van boven hem vond. */
export const ANDERS: [tekst: string, rol: Nodigrol, zonder: string, boven?: string][] = [
  [
    'De hond vond meneer bij een bankje in het bos. Hij is koud, maar ongedeerd.',
    'HG',
    'Meneer zat op een bankje in het bos. Hij is koud, maar ongedeerd.',
    'Van boven was meneer goed te zien, op een bankje in het bos. Hij is koud, maar ongedeerd.',
  ],
  [
    'De hond vond de derde man onder een zeil.',
    'HG',
    'De derde man lag onder een zeil. Hij is aangehouden.',
    'Van boven was de derde man goed te zien. Hij is aangehouden.',
  ],
  [
    'De hond sloeg niet aan. In de koffer zaten sokken en een oplader.',
    'HG',
    'In de koffer zaten sokken en een oplader.',
  ],
  ['Hij was al uren dood toen de hond hem vond.', 'HG', 'Hij was al uren dood toen hij werd gevonden.'],
  [
    'Tien koffers, tien kilo per stuk. De hond kreeg een balletje.',
    'HG',
    'Tien koffers, tien kilo per stuk. Alles is in beslag genomen.',
  ],
  ['De hond heeft een spoor, wij lopen het bos in.', 'HG', 'Wij lopen het bos in en roepen zijn naam.'],
  ['De hond heeft een spoor.', 'HG', 'Wij lopen het bos in en roepen zijn naam.'],
  [
    'De helikopter zag hun warmte onder een boom. Ze zijn koud, maar veilig.',
    'HEP',
    'Ze zaten samen onder een boom. Ze zijn koud, maar veilig.',
  ],
  [
    'De helikopter hield ze in het licht. Alle drie zijn aangehouden.',
    'HEP',
    'Ze konden geen kant op. Alle drie zijn aangehouden.',
  ],
  [
    'De arts van de helikopter hield hem stabiel. Hij is geopereerd en komt er bovenop.',
    'MMT',
    'Hij is snel geopereerd en komt er bovenop.',
  ],
  ['De arts van de helikopter redde hem ter plaatse.', 'MMT', 'Hij was op tijd in het ziekenhuis en overleeft het.'],
  [
    'Duikers haalden de man snel uit het water. Hij is onderkoeld, maar leeft.',
    'WO',
    'De man is snel uit het water gehaald. Hij is onderkoeld, maar leeft.',
  ],
  ['Ze zwaaide vanuit de bak van de hoogwerker.', 'HW', 'Ze is veilig buiten en zwaaide naar iedereen.'],
  ['De boot haalde ze alle drie uit het water.', 'RB', 'Ze zijn alle drie uit het water gehaald.'],
];
const OP = new Map(ANDERS.map((x) => [x[0], x]));

/** Dezelfde tekst, maar zonder voertuigen die er niet waren. Een tekst die het beheer zelf schreef, blijft altijd zoals hij is. */
export function watErWas(tekst: string, er: Vast[], boven = false): string {
  const x = OP.get(tekst);
  if (!x || er.some((v) => heeftRol(v, [x[1]]))) return tekst;
  return (boven && x[3]) || x[2];
}
