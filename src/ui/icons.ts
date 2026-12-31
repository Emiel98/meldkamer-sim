import { svg, type TemplateResult } from 'lit-html';
const i = (d: TemplateResult): TemplateResult =>
  svg`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ic = {
  wolk: i(svg`<path d="M4 5h16v11h-8l-5 4v-4H4zM9 10.500v.01M12 10.500v.01M15 10.500v.01"/>`),
  uitlink: i(svg`<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>`),
  bel: i(svg`<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>`),
  op: i(svg`<path d="M3 14c5-5 13-5 18 0l-2.5 3-4-1.5v-3a10 10 0 0 0-5 0v3l-4 1.5z"/>`),
  mic: i(svg`<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>`),
  stuur: i(svg`<path d="M4 12h15M13 6l6 6-6 6"/>`),
  lijst: i(svg`<path d="M4 6h16M4 12h16M4 18h10"/>`),
  indeel: i(svg`<path d="M4 8h14l-3.500-3.500M20 16H6l3.500 3.500"/>`),
  kaart: i(svg`<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"/>`),
  pauze: i(svg`<path d="M8 5v14M16 5v14"/>`),
  speel: i(svg`<path d="M7 5v14l12-7z"/>`),
  schermen: i(
    svg`<rect x="2" y="6" width="9" height="8" rx="1"/><rect x="13" y="6" width="9" height="8" rx="1"/><path d="M5 18h3M16 18h3M6.500 14v4M17.500 14v4"/>`,
  ),
  layout: i(
    svg`<rect x="3" y="4" width="18" height="7" rx="1"/><rect x="3" y="14" width="8" height="6" rx="1"/><rect x="14" y="14" width="7" height="6" rx="1"/>`,
  ),
  groot: i(svg`<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>`),
  porto: i(svg`<rect x="7" y="8" width="10" height="13" rx="2"/><path d="M9.500 8V3M10.500 12h3"/>`),
  meer: i(
    svg`<circle cx="5" cy="12" r="1.400"/><circle cx="12" cy="12" r="1.400"/><circle cx="19" cy="12" r="1.400"/>`,
  ),
  sluit: i(svg`<path d="M6 6l12 12M18 6 6 18"/>`),
  plus: i(svg`<path d="M12 5v14M5 12h14"/>`),
  min: i(svg`<path d="M5 12h14"/>`),
  drone: i(
    svg`<rect x="9" y="10" width="6" height="4" rx="1"/><path d="M9 11 6 8M15 11l3-3M9 13l-3 3M15 13l3 3M3 7h6M15 7h6M3 17h6M15 17h6M11 17h2"/>`,
  ),
  heli: i(
    svg`<path d="M3 5h14M10 5v3M6 8h6a5 5 0 0 1 5 5v2H8a4 4 0 0 1-4-4 2 2 0 0 1 2-3zM17 13l4-3M21 8v4M12 8v4h5M7 19h11M9 15v4M15 15v4"/>`,
  ),
  oog: i(svg`<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>`),
  terug: i(svg`<path d="M20 12H5M11 6l-6 6 6 6"/>`),
  belbel: i(svg`<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 21h4"/>`),
  wagen: i(
    svg`<path d="M3 16V8h11v8M14 11h4l3 3v2h-7M3 16h2M9 16h5"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>`,
  ),
  zorg: i(svg`<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>`),
  schuif: i(svg`<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>`),
  mens: i(svg`<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>`),
  mensen: i(
    svg`<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20a6.500 6.500 0 0 1 13 0M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500a6 6 0 0 1 3.500 5.500"/>`,
  ),
  uitleg: i(svg`<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.500v.1"/>`),
  druk: i(svg`<path d="M7 8V3h10v5M7 17H4v-7h16v7h-3M7 14h10v7H7z"/>`),
  boei: i(
    svg`<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.800"/><path d="m5.700 5.700 3.600 3.600M14.700 14.700l3.600 3.600M18.300 5.700l-3.600 3.600M9.300 14.700l-3.600 3.600"/>`,
  ),
  kegel: i(svg`<path d="M4 20h16M6.500 20 11 4h2l4.500 16M9.200 10.500h5.600M7.800 15.500h8.400"/>`),
  weg: i(svg`<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>`),
  gebouw: i(svg`<path d="M4 21V5l9-2v18M13 9h7v12M2 21h20M7.500 8h2M7.500 12h2M7.500 16h2M16 13h1M16 17h1"/>`),
  ster: i(
    svg`<path d="m12 3 2.700 5.800 6.300.800-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.800z"/>`,
  ),
  huis: i(svg`<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>`),
  geld: i(svg`<path d="M18 6.500A7 7 0 1 0 18 17.500M4 10.500h9M4 13.500h9"/>`),
  credit: i(svg`<circle cx="12" cy="12" r="9"/><path d="M15 9.200a4 4 0 1 0 0 5.600"/>`),
  school: i(svg`<path d="M2 9l10-5 10 5-10 5zM6 11.500V17c3.500 2.500 8.500 2.500 12 0v-5.500M22 9v6"/>`),
  klok: i(svg`<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>`),
  schild: i(svg`<path d="M12 3 4.500 6v5.500c0 4.500 3 7.800 7.500 9.500 4.500-1.700 7.500-5 7.500-9.500V6z"/>`),
  zoek: i(svg`<circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/>`),
  verder: i(svg`<path d="m9 5 7 7-7 7"/>`),
  vuur: i(
    svg`<path d="M12 3c1 4 5 5.500 5 10.500a5 5 0 0 1-10 0C7 11 8.500 10 9 8c1.200.600 2 1.500 2.200 2.800C12.500 9 12.600 6 12 3z"/>`,
  ),
  hart: i(svg`<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11zM7 12h3l1.500-2.500L13 14l1-2h3"/>`),
  golf: i(svg`<path d="M3 9c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/>`),
  poot: i(
    svg`<circle cx="7" cy="10" r="1.600"/><circle cx="10.500" cy="6.500" r="1.600"/><circle cx="14.500" cy="6.500" r="1.600"/><circle cx="18" cy="10" r="1.600"/><path d="M12.500 11.500c2.500 0 4.500 3 4.500 5 0 3-3 1.700-4.500 1.700S8 19.500 8 16.500c0-2 2-5 4.500-5z"/>`,
  ),
  oliebol: i(
    svg`<circle cx="12" cy="13" r="7.500"/><path d="M9 10.500h.01M13 9.500h.01M15.500 13h.01M10.500 14.500h.01M13.500 16.500h.01"/>`,
  ),
  slinger: i(svg`<path d="M3 6c3 6 6 6 9 0s6-6 9 0M5 14l-1 5M9.500 13l.500 6M14.500 13l-.500 6M19 14l1 5"/>`),
  ei: i(
    svg`<path d="M12 3c3.500 0 6.500 6 6.500 10.500a6.500 7 0 0 1-13 0C5.500 9 8.500 3 12 3zM6 12l3 2 3-2 3 2 3-2"/>`,
  ),
  ijsje: i(svg`<path d="M7 11a5 5 0 1 1 10 0M6 11h12l-6 10z"/>`),
  pompoen: i(
    svg`<path d="M12 7c-5-2-9 1.500-9 6.500S7 21 12 19.500c5 1.500 9-1 9-6S17 5 12 7zM12 7c0-2 1-3 3-4M8.500 12h.01M15.500 12h.01M8.500 15.500c2 1.500 5 1.500 7 0"/>`,
  ),
  staf: i(svg`<path d="M9 21V8a4 4 0 1 1 8 0 2 2 0 0 1-4 0M9 13h0M9 17h0"/>`),
  kerstbal: i(svg`<circle cx="12" cy="14" r="7"/><path d="M10 7V4.500h4V7M5.500 12.500c4 2 9 2 13 0"/>`),
  maan: i(svg`<path d="M19 14.500A8 8 0 1 1 10 4.200a6.500 6.500 0 0 0 9 10.300z"/>`),
  dekking: i(svg`<circle cx="12" cy="12" r="2.500"/><circle cx="12" cy="12" r="9" stroke-dasharray="3 3"/>`),
  agenda: i(svg`<rect x="4" y="5" width="16" height="15" rx="1"/><path d="M4 10h16M8 3v4M16 3v4"/>`),
  route: i(
    svg`<circle cx="6" cy="19" r="2.500"/><circle cx="18" cy="5" r="2.500"/><path d="M8.500 19H15a3.500 3.500 0 0 0 0-7H9a3.500 3.500 0 0 1 0-7h6.500"/>`,
  ),
  kroon: i(svg`<path d="M4 18 3 7l5 4 4-6 4 6 5-4-1 11zM4 21h16"/>`),
  groei: i(svg`<path d="M4 18l6-6 4 4 7-8"/><path d="M15 8h6v6"/>`),
  balken: i(svg`<path d="M4 21V11M10 21V4M16 21v-7M22 21H2"/>`),
  vlag: i(svg`<path d="M6 21V4M6 5h11l-2.500 4L17 13H6"/>`),
  gsm: i(
    svg`<rect x="6" y="2.500" width="12" height="19" rx="2"/><path d="M9 7h2.500M12.500 7H15M9 11h2.500M12.500 11H15M9 15h6M11 18.500h2"/>`,
  ),
  water: i(svg`<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>`),
  ok: i(svg`<path d="m5 12 5 5 9-10"/>`),
};
