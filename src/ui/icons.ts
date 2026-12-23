import { svg, type TemplateResult } from 'lit-html';
const i = (d: TemplateResult): TemplateResult => svg`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ic = {
  bel: i(svg`<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>`),
  op: i(svg`<path d="M3 14c5-5 13-5 18 0l-2.5 3-4-1.5v-3a10 10 0 0 0-5 0v3l-4 1.5z"/>`),
  mic: i(svg`<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>`),
  stuur: i(svg`<path d="M4 12h15M13 6l6 6-6 6"/>`),
  lijst: i(svg`<path d="M4 6h16M4 12h16M4 18h10"/>`),
  kaart: i(svg`<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"/>`),
  pauze: i(svg`<path d="M8 5v14M16 5v14"/>`),
  speel: i(svg`<path d="M7 5v14l12-7z"/>`),
  schermen: i(svg`<rect x="2" y="6" width="9" height="8" rx="1"/><rect x="13" y="6" width="9" height="8" rx="1"/><path d="M5 18h3M16 18h3M6.500 14v4M17.500 14v4"/>`),
  meer: i(svg`<circle cx="5" cy="12" r="1.400"/><circle cx="12" cy="12" r="1.400"/><circle cx="19" cy="12" r="1.400"/>`),
  sluit: i(svg`<path d="M6 6l12 12M18 6 6 18"/>`),
  plus: i(svg`<path d="M12 5v14M5 12h14"/>`),
  oog: i(svg`<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>`),
  terug: i(svg`<path d="M20 12H5M11 6l-6 6 6 6"/>`),
  ok: i(svg`<path d="m5 12 5 5 9-10"/>`),
};
