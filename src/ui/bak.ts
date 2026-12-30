/** Een andere bak kiezen op een haakarmvoertuig, tijdens de dienst. */
import { html, nothing, type TemplateResult } from 'lit-html';
import { type Eenheid, vast } from '../spel/eenheden';
import { kanBak, type Spel } from '../spel/sim';
import { bakNaam } from '../spel/uitvoering';
import { stuur } from './staat';

/** Kort in een lijst: welke bakken er ook op kunnen. */
export const kanOok = (x: Spel, e: Eenheid): string => {
  const v = vast(e.id);
  return kanBak(x, e)
    ? `Kan ook: ${v
        .bakken!.filter((b) => b !== v.type)
        .map((b) => bakNaam(b).toLowerCase())
        .join(', ')}`
    : '';
};
export const bakBezig = (e: Eenheid): string => (e.bakTijd ? `Zet de bak erop, nog ${Math.ceil(e.bakTijd)} sec` : '');
/** De knoppen om te kiezen welke bak meegaat. */
export function bakkeuze(x: Spel, e: Eenheid): TemplateResult | typeof nothing {
  if (!kanBak(x, e)) return nothing;
  const v = vast(e.id);
  return html`<div class="bakkeuze" role="group" aria-label="Bak op ${e.id}"><span>${bakBezig(e) || 'Welke bak gaat mee?'}</span><div class="opdrachten">${v.bakken!.map((b) => html`<button class="knop ${b === v.type ? 'aan' : ''}" aria-pressed=${b === v.type} @click=${() => stuur({ d: 'bak', eenheid: e.id, bak: b })}>${bakNaam(b)}</button>`)}</div></div>`;
}
