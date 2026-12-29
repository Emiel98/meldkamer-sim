import { svg, type TemplateResult } from 'lit-html';
import type { Rol } from '../spel/eenheden';
import type { Hang } from '../spel/aanhanger';
import type { Uitvoering } from '../spel/uitvoering';

/** Eenvoudige tekeningen van opzij, zonder logo's of echte strepen. */
const W = '#eef3f6',
  R = '#d8362a',
  G = '#ffd43b',
  B = '#2f73d8',
  /** het blauw van de marechaussee */ BL = '#2456a8',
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
/** Een motor met rijder. */
const motor = (k: string, s: string): TemplateResult =>
    svg`<path d="M14 26l9-9h12l5-4 6 13" stroke="#8fa6b6" stroke-width="2.500" fill="none"/><path d="M20 16.500h13l5-4h5l2 5-8 6H25z" fill=${k}/><path d="M22 19.500h18" stroke=${s} stroke-width="2.200"/><path d="M42 12l-4-5" stroke="#8fa6b6" stroke-width="2"/><path d="M23 15.500l3-8h5l1 4 6 1" stroke="#7f97a8"  stroke-width="4" fill="none" stroke-linejoin="round"/><circle cx="30" cy="4.500" r="3" fill=${k} stroke=${RUIT}/>${zwaai(15, 11)}${wiel(14, 5)}${wiel(46, 5)}`,
  suv = (k: string, s: string, extra: TemplateResult = svg``): TemplateResult =>
    svg`<path d="M4 26V13l4-5q1-1.500 3-1.500h25q2 0 3 1.500l5 7 11 1.500q4 .5 4 4V26z" fill=${k}/><path d="M11 9h10v6H8.500zM23.500 9H35l4.500 6h-16z" fill=${RUIT}/><path d="M4 20h55" stroke=${s} stroke-width="2.500"/>${zwaai(24, 4)}${extra}${wiel(15, 4.5)}${wiel(47, 4.5)}`;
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
  RR: motor(G, B),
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
  SB: vracht(
    R,
    svg`<rect x="5" y="8" width="26" height="11" rx="5.500" fill="#f3e9c0"/><circle cx="12" cy="13.500" r="2.200" fill="#fff"/><circle cx="17.500" cy="12" r="1.800" fill="#fff"/><circle cx="23" cy="14.500" r="2.400" fill="#fff"/><path d="M36 9V5l10-2.500" stroke="#cfdbe4" stroke-width="2.200" fill="none"/>`,
  ),
  GS: bus(
    R,
    W,
    svg`<path d="M17 8l6.500 6-6.500 6-6.500-6z" fill="#ffa63d" stroke=${RUIT} stroke-width="1"/><path d="M17 11v3.500M17 16.200v.800" stroke=${RUIT} stroke-width="1.800"/>`,
  ),
  MMT: svg`<path d="M22 12h16q12 0 15 8 0 4-6 4H26q-6 0-7-6L4 14V9h3l3 3.500z" fill=${G}/><path d="M38 14q8 0 11 5H38z" fill=${RUIT}/><path d="M10 6h48M34 6v6M26 28.500h26M30 24v4.500M46 24v4.500M5.500 6v8" stroke="#cfdbe4" stroke-width="1.800" fill="none"/><path d="M22 18.500h14" stroke=${B} stroke-width="2.200"/>`,
};
/** Wat er anders uitziet dan de gewone soort. */
const PAARD = svg`<path d="M12 27l3-9q-6 0-8 5l-1-1q1-8 9-8h17l6-8 2-3 1.500 2.500 4.500 4-1.500 2.500-4.500-1-3 8 1 8h-3l-2-7H21l-5 7z" fill="#8a5a35"/><path d="M26 14l1-8h4l1 4 4 1" stroke=${B} stroke-width="3.500" fill="none" stroke-linejoin="round"/><path d="M27 14l2 7" stroke=${RUIT} stroke-width="2.500"/><circle cx="29" cy="3.500" r="2.700" fill=${W}/><path d="M20 14.500h13v2.500H20z" fill=${W}/>`;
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
  HT: vracht(
    R,
    svg`<path d="M6 12h10v7H6zM19 12h10v7H19z" fill="none" stroke="#ffb3aa" stroke-width="1.200"/><path d="M34 18V5.500h-14" stroke="#cfdbe4" stroke-width="2.200" fill="none"/><path d="M20 5.500v3" stroke="#cfdbe4" stroke-width="1.500"/>`,
  ),
  OR: vracht(
    R,
    svg`<path d="M6 11.500h9v7.500H6zM17.500 11.500h9v7.500h-9z" fill="none" stroke="#ffb3aa" stroke-width="1.200"/><circle cx="35" cy="14.500" r="3.800" fill="none" stroke=${W} stroke-width="2.200"/>`,
  ),
  MO: motor(W, B),
  WA: svg`<path d="M10 26v-9q0-2 2-3l5-6q1-1.500 3-1.500h14q2 0 3 1.500l5 6.500 9 1.500q3 .5 3 3.500V26z" fill=${W}/><path d="M16.500 14l4-4.500h6V14zM29 9.500h5l3.500 4.500H29z" fill=${RUIT}/><path d="M10 19.500h44" stroke=${B} stroke-width="2.500"/>${zwaai(25, 4)}${wiel(20)}${wiel(44)}`,
  PB: bus(W, B, svg`<path d="M8 10h7v5.500H8zM17 10h7v5.500h-7zM26 10h7v5.500h-7z" fill=${RUIT}/>`),
  OA: auto('#7c8d9b', '#7c8d9b'),
  SV: auto(W, '#ffa63d', svg`<path d="M5 17.500h4M9 23.500h12M28 23.500h12" stroke=${B} stroke-width="2"/>`),
  AB: bus(
    W,
    B,
    svg`<path d="M8 10h24v5.500H8z" fill=${RUIT}/><path d="M11 10v5.500M14 10v5.500M17 10v5.500M20 10v5.500M23 10v5.500M26 10v5.500M29 10v5.500" stroke="#cfdbe4" stroke-width="1"/>`,
  ),
  AE: bus(
    '#56718a',
    '#d5dee5',
    svg`<path d="M8 9.500h22v7H8zM13.500 9.500v7M19 9.500v7M24.500 9.500v7" fill=${RUIT} stroke="#8fa3b2" stroke-width="1.200"/>`,
  ),
  // Twee ruiters naast elkaar, want het is altijd een groep.
  BB: svg`<g transform="translate(23 5) scale(.8)" opacity=".75">${PAARD}</g><g transform="translate(-3 5) scale(.8)">${PAARD}</g>`,
  MA: suv(G, B, svg`<path d="M48 17h2.500v-2h2v2H55v2h-2.500v2h-2v-2H48z" fill=${R}/>`),
  RA: suv(G, B),
  OG: suv(G, R, svg`<path d="M9 23.500h12M27 23.500h12" stroke=${B} stroke-width="2"/>`),
  IC: bus(
    G,
    R,
    svg`${kruis(12)}<path d="M20 13h4l1.500-3 2.500 6 1.500-3h3.500" stroke=${B} stroke-width="1.600" fill="none"/>`,
  ),
  TA: bus(G, B, svg`${kruis(17)}<path d="M57 25h5M57 22h5" stroke="#cfdbe4" stroke-width="1.800"/>`),
  GB: vracht(
    G,
    svg`<path d="M4 5h37v14H4z" fill=${G}/><path d="M8 8h7v5H8zM17 8h7v5h-7zM26 8h7v5h-7z" fill=${RUIT}/><path d="M4 16h37" stroke=${B} stroke-width="2.200"/>`,
  ),
  PS: bus(W, '#3a9d8f', svg`<path d="M8 10h20v5.500H8z" fill=${RUIT}/>`),
  SH: vracht(
    R,
    svg`<path d="M4 6h36v13H4z" fill="#f3e9c0"/><circle cx="11" cy="13.500" r="2.600" fill="#fff"/><circle cx="18" cy="11.500" r="2.200" fill="#fff"/><circle cx="25" cy="14" r="2.800" fill="#fff"/><circle cx="32.500" cy="12" r="2.200" fill="#fff"/><path d="M41 19V8h3" stroke="#8fa3b2" stroke-width="2" fill="none"/>`,
  ),
  AG: suv(
    R,
    W,
    svg`<path d="M51 14.500l3.500 3.500-3.500 3.500-3.500-3.500z" fill="#ffa63d" stroke=${RUIT} stroke-width=".800"/>`,
  ),
  OW: vracht(
    R,
    svg`<path d="M5 10h34v9H5z" fill="none" stroke="#ffb3aa" stroke-width="1.200"/><path d="M10 19v-6h9M12.500 16v2M15.500 16v2M18.500 16v2" stroke="#9fd0ff" stroke-width="1.700" fill="none"/><path d="M31 11l4 3.500-4 3.500-4-3.500z" fill="#ffa63d"/>`,
  ),
  KS: auto(BL, W, svg`<path d="M9 23.500h12M28 23.500h12" stroke="#ffa63d" stroke-width="1.800"/>`),
  KG: bus(
    BL,
    W,
    svg`<path d="M8 10h7v5.500H8zM17 10h7v5.500h-7zM26 10h7v5.500h-7z" fill=${RUIT} stroke="#8fa3b2" stroke-width=".800"/>`,
  ),
  KH: bus(
    BL,
    W,
    svg`<path d="M8 10h14v6H8zM11.500 10v6M15 10v6M18.500 10v6" fill="none" stroke="#cfdbe4" stroke-width="1.300"/>`,
  ),
  KB: bus(
    BL,
    W,
    svg`<path d="M8 9.500h22v7H8zM13.500 9.500v7M19 9.500v7M24.500 9.500v7" fill=${RUIT} stroke="#8fa3b2" stroke-width="1.200"/>`,
  ),
  KA: suv('#5a72a0', '#d5dee5'),
};
const bak = (extra: TemplateResult): TemplateResult =>
  svg`<path d="M46 24.500h13" stroke="#8fa6b6" stroke-width="2.500"/><circle cx="60" cy="24.500" r="1.800" fill="#8fa6b6"/>${extra}${wiel(27, 4.5)}`;
const AANHANGER: Record<Hang, TemplateResult> = {
  DA: bak(
    svg`<path d="M10 11h36v14H10z" fill=${R}/><path d="M14 14.500h12v7H14z" fill="#cfdbe4"/><circle cx="20" cy="18" r="2.300" fill=${B}/><path d="M29 18h6q4 0 4-4" stroke="#ffe3a8" stroke-width="2.200" fill="none"/>`,
  ),
  MS: bak(
    svg`<path d="M10 20h36v5H10z" fill=${R}/><path d="M16 11h20v9H16z" fill="#cfdbe4"/><circle cx="22" cy="15.500" r="2.600" fill=${RUIT}/><path d="M28 13.500h5M28 16.500h5" stroke=${RUIT} stroke-width="1.400"/>`,
  ),
  BO: bak(
    svg`<path d="M6 11h40l8-2q-3 11-11 11H13q-6 0-7-9z" fill="#e2661a"/><path d="M6.500 13.500h44" stroke=${W} stroke-width="1.600"/><path d="M10 24h36" stroke="#8fa6b6" stroke-width="2.200"/>`,
  ),
  SA: bak(
    svg`<path d="M10 21h36v4H10z" fill=${R}/><rect x="13" y="10" width="28" height="11" rx="5.500" fill="#f3e9c0"/><circle cx="20" cy="15.500" r="2.200" fill="#fff"/><circle cx="27" cy="14" r="1.900" fill="#fff"/><circle cx="33.500" cy="16" r="2.300" fill="#fff"/>`,
  ),
  PA: bak(
    svg`<path d="M8 25V9q0-3 3-3h27q8 1 8 9v10z" fill=${W}/><path d="M8 20h38" stroke=${B} stroke-width="2.200"/><path d="M14 9.500h9v6h-9zM27 9.500h9v6h-9z" fill=${RUIT}/>`,
  ),
};
export const tekenHang = (h: Hang): TemplateResult =>
  svg`<svg class="wagen" viewBox="0 0 64 32" width="64" height="32" aria-hidden="true">${AANHANGER[h]}</svg>`;
export const tekening = (r: Rol, type?: Uitvoering): TemplateResult =>
  svg`<svg class="wagen" viewBox="0 0 64 32" width="64" height="32" aria-hidden="true">${type ? SOORT[type] : TEKENING[r]}</svg>`;
