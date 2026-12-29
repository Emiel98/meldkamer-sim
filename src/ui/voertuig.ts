import { svg, type TemplateResult } from 'lit-html';
import type { Rol } from '../spel/eenheden';
import type { Uitvoering } from '../spel/uitvoering';

/** Eenvoudige tekeningen van opzij, zonder logo's of echte strepen. */
const W = '#eef3f6',
  R = '#d8362a',
  G = '#ffd43b',
  B = '#2f73d8',
  RUIT = '#1c2c3a',
  D = '#14202b';
const wiel = (x: number, r = 4): TemplateResult =>
    svg`<circle cx=${x} cy="27" r=${r} fill=${D} stroke="#8fa6b6" stroke-width="1.5"/>`,
  zwaai = (x: number, y: number): TemplateResult =>
    svg`<rect x=${x} y=${y} width="6" height="2.5" rx="1" fill="#4f9dff"/>`;
const auto = (k: string, s: string, extra: TemplateResult = svg``): TemplateResult =>
  svg`<path d="M4 26v-6q0-2 3-2.500l6-1 6-6q1-1 3-1h13q2 0 3 1l6 6 9 1.500q3 .5 3 3.500V26z" fill=${k}/><path d="M17 16l4.500-4.500h6V16zM30 11.500h5L39.500 16H30z" fill=${RUIT}/><path d="M4 20.500h52" stroke=${s} stroke-width="2.500"/>${zwaai(26, 7)}${extra}${wiel(15)}${wiel(45)}`;
const bus = (k: string, s: string, extra: TemplateResult = svg``): TemplateResult =>
  svg`<path d="M3 26V8q0-2 2-2h34q2 0 3 1.500l5.500 8 8 1.500q3.500 1 3.500 4V26z" fill=${k}/><path d="M37 9h3l4.500 7H37z" fill=${RUIT}/><path d="M3 20h56" stroke=${s} stroke-width="2.500"/>${zwaai(33, 3.5)}${zwaai(6, 3.5)}${extra}${wiel(15)}${wiel(47)}`;
const vracht = (k: string, extra: TemplateResult): TemplateResult =>
  svg`<path d="M3 26V9h40V6h12q2 0 2.500 2L60 17v9z" fill=${k}/><path d="M47 9h7l2 7h-9z" fill=${RUIT}/><path d="M3 21.500h57" stroke=${W} stroke-width="2"/>${zwaai(47, 3.5)}${extra}${wiel(13, 4.5)}${wiel(24, 4.5)}${wiel(50, 4.5)}`;
const luik = svg`<path d="M6 11.500h9v7.500H6zM17.500 11.500h9v7.500h-9zM29 11.500h11v7.500H29z" fill="none" stroke="#ffb3aa" stroke-width="1.200"/>`,
  kruis = (x: number): TemplateResult =>
    svg`<path d="M${x} 9.500h3v2.500h2.500v3H${x + 3}v2.500h-3v-2.500h-2.500v-3H${x}z" fill=${B}/>`;
const TEKENING: Record<Rol, TemplateResult> = {
  NH: auto(W, B),
  VK: bus(
    W,
    B,
    svg`<path d="M8 10h22v6H8z" fill=${RUIT}/><path d="m12 11 3 2-3 2M18 11l3 2-3 2M24 11l3 2-3 2" stroke="#ffa63d" stroke-width="1.500" fill="none"/>`,
  ),
  HG: bus(
    W,
    B,
    svg`<path d="M8 10h14v6H8zM11.500 10v6M15 10v6M18.500 10v6" fill="none" stroke=${RUIT} stroke-width="1.300"/>`,
  ),
  OVDP: auto(W, B, svg`<path d="M22 24h12" stroke="#ff6552" stroke-width="2"/>`),
  TS: vracht(R, luik),
  HW: vracht(
    R,
    svg`<path d="M4 7.500 44 3.500M4 10l40-4M10 7v2.500M18 6.200v2.500M26 5.400v2.500M34 4.600v2.500" stroke="#cfdbe4" stroke-width="1.600"/><path d="M6 13h34v5H6z" fill="none" stroke="#ffb3aa" stroke-width="1.200"/>`,
  ),
  HV: vracht(R, svg`${luik}<path d="M8 9V4h14" stroke="#cfdbe4" stroke-width="2" fill="none"/>`),
  WO: bus(R, W, svg`<path d="M7 14q3-3 6 0t6 0 6 0 6 0" stroke=${W} stroke-width="1.800" fill="none"/>`),
  OVD: auto(R, W),
  AMB: bus(G, B, kruis(17)),
  RR: auto(G, B),
  ZA: bus(W, '#e0a800', kruis(17)),
  OVDG: auto(G, R),
  ME: bus(
    W,
    B,
    svg`<path d="M8 9.500h22v7H8zM13.500 9.500v7M19 9.500v7M24.500 9.500v7" fill=${RUIT} stroke="#8fa3b2" stroke-width="1.200"/>`,
  ),
  AT: bus('#5b6d7c', '#d5dee5', svg`<path d="M8 10h20v5H8z" fill=${RUIT}/>`),
  HEP: svg`<path d="M22 12h16q12 0 15 8 0 4-6 4H26q-6 0-7-6L4 14V9h3l3 3.500z" fill=${W}/><path d="M38 14q8 0 11 5H38z" fill=${RUIT}/><path d="M10 6h48M34 6v6M26 28.500h26M30 24v4.500M46 24v4.500M5.500 6v8" stroke="#cfdbe4" stroke-width="1.800" fill="none"/><path d="M21 19.500h15" stroke=${B} stroke-width="3"/>`,
  WT: vracht(
    R,
    svg`<rect x="5" y="5" width="36" height="13" rx="6.500" fill="#cfdbe4"/><path d="M11 11.500q3-3 6 0t6 0 6 0 6 0" stroke=${B} stroke-width="1.800" fill="none"/>`,
  ),
  RB: svg`<path d="M4 12h42l10-3q-3 12-12 12H12q-7 0-8-9z" fill="#e2661a"/><path d="M4 14.500h47" stroke=${W} stroke-width="1.800"/><path d="M22 12V6h11l4 6z" fill=${RUIT} stroke=${W} stroke-width="1.200"/><path d="M8 24h44M52 24l6-2" stroke="#8fa3b2" stroke-width="2" fill="none"/><circle cx="26" cy="26" r="3" fill="#14212b" stroke="#8fa3b2"/>`,
  MMT: svg`<path d="M22 12h16q12 0 15 8 0 4-6 4H26q-6 0-7-6L4 14V9h3l3 3.500z" fill=${G}/><path d="M38 14q8 0 11 5H38z" fill=${RUIT}/><path d="M10 6h48M34 6v6M26 28.500h26M30 24v4.500M46 24v4.500M5.500 6v8" stroke="#cfdbe4" stroke-width="1.800" fill="none"/><path d="M22 18.500h14" stroke=${B} stroke-width="2.200"/>`,
};
/** Wat er anders uitziet dan de gewone soort. */
const SOORT: Record<Uitvoering, TemplateResult> = {
  SI: bus(
    R,
    W,
    svg`<path d="M7 10.500h11v6.500H7zM20.500 10.500h11v6.500h-11z" fill="none" stroke="#ffb3aa" stroke-width="1.200"/>`,
  ),
  TT: vracht(
    R,
    svg`${luik}<path d="M4 7h38" stroke="#cfdbe4" stroke-width="2"/><path d="M57 25.500h5" stroke=${W} stroke-width="2"/>`,
  ),
  NB: vracht(
    '#c9a227',
    svg`<path d="M6 11.500h16v7.500H6zM25 11.500h15v7.500H25z" fill="none" stroke="#fff3c4" stroke-width="1.200"/><path d="M34 8V5.500l9-2.500" stroke="#cfdbe4" stroke-width="2" fill="none"/>`,
  ),
  CT: vracht(
    '#9fbf1f',
    svg`<path d="M6 12.500h34v5.500H6z" fill="none" stroke="#f3ffd0" stroke-width="1.200"/><path d="M40 8V5l12-2.500" stroke="#cfdbe4" stroke-width="2.200" fill="none"/>${wiel(35, 4.5)}`,
  ),
  AL: vracht(
    R,
    svg`<path d="M4 8.500h46M4 5.500h46M9 5.500v3M16 5.500v3M23 5.500v3M30 5.500v3M37 5.500v3M44 5.500v3" stroke="#cfdbe4" stroke-width="1.500"/><path d="M6 13h34v5H6z" fill="none" stroke="#ffb3aa" stroke-width="1.200"/>`,
  ),
  WB: vracht(
    R,
    svg`<path d="M4 5h37v14H4z" fill="#cfdbe4"/><path d="M10 12q3-3 6 0t6 0 6 0 6 0" stroke=${B} stroke-width="1.800" fill="none"/><path d="M41 19V8h3" stroke="#8fa3b2" stroke-width="2" fill="none"/>`,
  ),
  SL: vracht(
    R,
    svg`<g fill="none" stroke="#ffe3a8" stroke-width="1.700"><circle cx="11" cy="14.500" r="4"/><circle cx="22.500" cy="14.500" r="4"/><circle cx="34" cy="14.500" r="4"/></g>`,
  ),
  DP: vracht(
    R,
    svg`<path d="M5 11h15v8H5z" fill="#cfdbe4"/><path d="M20 15h7q4 0 4-4t5-3" stroke="#ffe3a8" stroke-width="2.200" fill="none"/><circle cx="12.500" cy="15" r="2.500" fill=${B}/>`,
  ),
};
export const tekening = (r: Rol, type?: Uitvoering): TemplateResult =>
  svg`<svg class="wagen" viewBox="0 0 64 32" width="64" height="32" aria-hidden="true">${type ? SOORT[type] : TEKENING[r]}</svg>`;
