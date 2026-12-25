import { html, svg, type TemplateResult } from 'lit-html';

/** De klok aan de wand, met rode cijfers uit zeven streepjes. */
const DEEL: Record<string, string> = {
  a: '3,1 15,1 13,4 5,4',
  b: '16,2 16,14 14,13 14,5',
  c: '16,16 16,28 14,25 14,17',
  d: '3,29 15,29 13,26 5,26',
  e: '2,16 2,28 4,25 4,17',
  f: '2,2 2,14 4,13 4,5',
  g: '4,14 14,14 15,15 14,16 4,16 3,15',
};
const AAN: Record<string, string> = {
  0: 'abcdef',
  1: 'bc',
  2: 'abged',
  3: 'abgcd',
  4: 'fgbc',
  5: 'afgcd',
  6: 'afgedc',
  7: 'abc',
  8: 'abcdefg',
  9: 'abcdfg',
};
export function ledklok(t: string): TemplateResult {
  let x = 0;
  const l = [...t].map((c) => {
    const hier = x;
    x += c === ':' ? 9 : 20;
    return c === ':'
      ? svg`<path d=${`M${hier + 2} 8h3v3h-3zM${hier + 2} 19h3v3h-3z`} fill="#ff4a36"/>`
      : svg`<g transform=${`translate(${hier} 0)`}>${Object.entries(DEEL).map(([k, p]) => svg`<polygon points=${p} fill=${AAN[c]?.includes(k) ? '#ff4a36' : '#2c0f0c'}/>`)}</g>`;
  });
  return html`<svg class="led" role="img" aria-label=${t} viewBox="0 0 ${x - 2} 30">${l}</svg>`;
}
