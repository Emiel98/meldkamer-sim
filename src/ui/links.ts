import { html, nothing, type TemplateResult } from 'lit-html';
import { isDiscord, type Link } from '../spel/links';
import { ic } from './icons';

/** Links die het beheer plaatste. Ze openen in een nieuw tabblad, zodat een lopende dienst blijft staan. */
export const linkknoppen = (l: Link[] | undefined): TemplateResult | typeof nothing =>
  l?.length
    ? html`<nav class="buitenlinks" aria-label="Links">${l.map(
        (x) =>
          html`<a class="knop ${isDiscord(x.url) ? 'discord' : ''}" href=${x.url} target="_blank" rel="noopener noreferrer">${isDiscord(x.url) ? ic.wolk : ic.uitlink}<span>${x.naam}</span></a>`,
      )}</nav>`
    : nothing;
