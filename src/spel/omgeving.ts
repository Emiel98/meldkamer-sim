/** Teksten voor als een incident de hele omgeving raakt: wat een eenheid vraagt en wat er in het NL-Alert staat. */
import type { Alertadvies, Griptrap } from './meldingen';

export const ALERTADVIES: Record<Alertadvies, { naam: string; vraag: string; tekst: string }> = {
  rook: {
    naam: 'Ramen en deuren dicht',
    vraag: 'De omgeving heeft hier last van. Graag een NL-Alert, met het advies om ramen en deuren dicht te houden.',
    tekst: 'blijf uit de rook, sluit ramen en deuren en zet de ventilatie uit',
  },
  weg: {
    naam: 'Ga weg uit het gebied',
    vraag: 'Iedereen moet hier weg. Graag een NL-Alert, met het advies om het gebied te verlaten.',
    tekst: 'ga weg uit het gebied, kom niet kijken en volg de politie',
  },
  water: {
    naam: 'Blijf weg bij het water',
    vraag: 'Niemand mag nu bij het water komen. Graag een NL-Alert voor de hele omgeving.',
    tekst: 'blijf weg bij het water, raak niets aan en help mensen in je buurt',
  },
  binnen: {
    naam: 'Blijf binnen',
    vraag: 'Het is buiten niet veilig. Graag een NL-Alert, met het advies om binnen te blijven.',
    tekst: 'blijf binnen, blijf weg bij de ramen en doe de deur op slot',
  },
  eten: {
    naam: 'Eet of drink het niet',
    vraag: 'Anderen kunnen dit nog eten of drinken. Graag een NL-Alert, met het advies om dat niet te doen.',
    tekst: 'eet en drink niets van deze plek, bewaar het apart en bel de huisarts als je ziek wordt',
  },
};
export const GRIPVRAAG: Record<Griptrap, string> = {
  1: 'Wij willen hier overleggen met politie, brandweer en ambulance. Graag GRIP 1.',
  2: 'Dit gaat verder dan deze plek, ook de omgeving heeft hulp nodig. Graag GRIP 2.',
  3: 'Dit raakt de hele gemeente. De burgemeester moet erbij komen. Graag GRIP 3.',
};
export const isAdvies = (v: unknown): v is Alertadvies => typeof v === 'string' && Object.hasOwn(ALERTADVIES, v);
export const isTrap = (v: unknown): v is Griptrap => v === 1 || v === 2 || v === 3;
