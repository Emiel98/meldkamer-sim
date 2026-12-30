import { html, svg, type TemplateResult } from 'lit-html';
import type { Rol } from '../spel/eenheden';
import type { Hang } from '../spel/aanhanger';
import type { Uitvoering } from '../spel/uitvoering';
import type { Naamsleutel } from '../spel/namen';
import { plus, regels } from '../spel/regels';
import { ververs } from './staat';

/** Tekeningen van opzij, 200 bij 100, met de voorkant rechts en de wielen op 88. Vormen en strepen zijn van onszelf: geen merk en geen logo. */
type S = TemplateResult;
const W = '#f4f7f9',
  R = '#d32519',
  G = '#ffd21f',
  B = '#1f5fd0',
  O = '#ff8a1f',
  /** het blauw van de marechaussee */ M = '#24509c',
  GRIJS = '#4a5762',
  RUIT = '#16222d',
  STAAL = '#b9c4cc',
  DONKER = '#1d2830';
const vlak = (d: string, k: string, o = 1): S => svg`<path d=${d} fill=${k} opacity=${o} />`,
  lijn = (d: string, k: string, b = 1, o = 1): S =>
    svg`<path d=${d} fill="none" stroke=${k} stroke-width=${b} opacity=${o} stroke-linecap="round" stroke-linejoin="round" />`,
  naad = (d: string): S => lijn(d, '#000', 0.9, 0.35),
  schaduw = (x = 101, b = 94): S => svg`<ellipse cx=${x} cy="89.500" rx=${b} ry="4" fill="#000" opacity=".38" />`;
const SPAAK = [0, 72, 144, 216, 288];
const wiel = (x: number, r = 12): S =>
  svg`<g transform=${`translate(${x} ${88 - r})`}><circle r=${r + 3.5} fill="#0a1016" /><circle r=${r} fill="#1b2127" /><circle r=${r - 1.2} fill="none" stroke="#3a434b" stroke-width=".8" /><circle r=${r * 0.66} fill="#aab4bc" stroke="#e6ebee" stroke-width=".9" />${SPAAK.map(
    (a) =>
      svg`<path d=${`M-1.900 ${-r * 0.2}L-2.600 ${-r * 0.56}h5.200L1.900 ${-r * 0.2}z`} fill="#444f58" transform=${`rotate(${a + 36})`} />`,
  )}<circle r=${r * 0.17} fill="#e6ebee" /></g>`;
/** Zwaaibalk op het dak. */
const balk = (x: number, y: number, b = 32): S =>
  svg`${vlak(`M${x + 3} ${y + 6}h${b - 6}v2h${6 - b}z`, '#20303c')}<rect x=${x} y=${y} width=${b} height="6.500" rx="2.500" fill="#1f63e0" /><rect x=${x + b * 0.38} y=${y} width=${b * 0.24} height="6.500" fill="#dfe8ee" />${lijn(`M${x + 3} ${y + 1.7}h${b * 0.38 - 5}M${x + b * 0.62 + 2} ${y + 1.7}h${b * 0.38 - 5}`, '#a8d2ff', 1.6)}`;
const flits = (x: number, y: number): S =>
  svg`<circle cx=${x + 3.5} cy=${y + 1.5} r="6" fill="#4f9dff" opacity=".28" /><rect x=${x} y=${y} width="7" height="3" rx="1.200" fill="#4f9dff" />`;
/** Schuine vlakken in een baan. */
const schuin = (x0: number, x1: number, y: number, h: number, k: string, stap = 11, b = 6): S => {
  let d = '';
  for (let x = x0; x < x1; x += stap) d += `M${x} ${y + h}l${h * 0.7} ${-h}h${b}l${-h * 0.7} ${h}z`;
  return vlak(d, k);
};
type Baan = (y: number) => S;
const politie: Baan = (y) =>
    svg`${vlak(`M0 ${y}H200V${y + 10}H0z`, B)}${schuin(18, 62, y, 10, O)}${vlak(`M0 ${y + 11.4}H200v1.600H0z`, O)}`,
  marechaussee: Baan = (y) =>
    svg`${vlak(`M0 ${y}H200V${y + 10}H0z`, W)}${schuin(18, 62, y, 10, O)}${vlak(`M0 ${y + 11.4}H200v1.600H0z`, O)}`,
  ambulance: Baan = (y) => svg`${vlak(`M0 ${y}H200V${y + 10}H0z`, B)}${schuin(18, 196, y, 10, W, 16, 7)}`,
  brand: Baan = (y) => svg`${vlak(`M0 ${y}H200V${y + 8}H0z`, W)}${schuin(10, 196, y, 8, G, 12, 6)}`,
  stil: Baan = (y) => vlak(`M0 ${y + 6}H200v1.200H0z`, '#fff', 0.35);
const ruit = (x: number, b: number, y = 24, h = 20): S =>
    svg`<rect x=${x} y=${y} width=${b} height=${h} rx="2" fill=${RUIT} />${vlak(`M${x + b * 0.2} ${y + h}l${h * 0.4} ${-h}h${Math.min(8, b * 0.18)}l${-h * 0.4} ${h}z`, '#8fb4cc', 0.4)}`,
  rooster = (x: number, b: number, y = 24, h = 20): S => {
    let d = `M${x} ${y + h / 2}h${b}`;
    for (let i = x + 4.5; i < x + b - 1; i += 4.5) d += `M${i} ${y}v${h}`;
    return lijn(d, '#aebbc5', 1.1);
  },
  tralies = (x: number, b: number): S => svg`${ruit(x, b)}${rooster(x, b)}`,
  spiegel = (x: number, y: number): S =>
    svg`<rect x=${x} y=${y} width="10" height="8.500" rx="2.500" fill="#2b3944" stroke="#0a1016" stroke-width=".8" />`,
  koplamp = (x: number, y: number): S =>
    svg`<path d=${`M${x} ${y}l12 3q5 2 6 7.500l-10-1q-6-2-8-9.500z`} fill="#f7fbff" stroke="#51616d" stroke-width=".8" />${lijn(`M${x + 7} ${y + 4}l6 2.500`, '#9fd0ff', 1.4)}`,
  greep = (...p: [number, number][]): S => lijn(p.map(([x, y]) => `M${x} ${y}h6`).join(''), '#2a3640', 2),
  kruis = (x: number, y = 24, k = B): S =>
    vlak(`M${x + 6.5} ${y}h8v6.500H${x + 21}v8h-6.500V${y + 21}h-8v-6.500H${x}v-8h6.500z`, k);

/** Een carrosserie met glans boven, schaduw onder en strepen die binnen de vorm blijven. */
const lijf = (id: string, d: string, k: string, dak: number, onder: number, baan: S): S =>
  svg`<clipPath id=${`vt-${id}`}><path d=${d} /></clipPath><path d=${d} fill=${k} /><g clip-path=${`url(#vt-${id})`}>${vlak(`M0 ${dak}H200v4H0z`, '#fff', 0.3)}${vlak('M0 67.500H200V90H0z', '#000', 0.16)}${baan}${vlak(`M0 ${onder}H200V90H0z`, DONKER)}${lijn(`M0 ${onder}H200`, '#fff', 0.8, 0.18)}</g>`;

interface Auto {
  id: string;
  d: string;
  dak: number;
  /** zijruiten */ glas: string;
  glans: string;
  naden: string;
  baan: number;
  wiel: [achter: number, voor: number, straal: number];
  spiegel: [number, number];
  lamp: [number, number];
  achter: string;
  greep: [number, number][];
  balk: [number, number, number];
}
const SEDAN: Auto = {
    id: 'sedan',
    d: 'M8 76V56Q8 49 15 47L30 44 52 26Q56 23 63 23H112Q119 23 124 27L146 45 178 50Q190 53 192 63V76Q192 79 187 79H13Q8 79 8 76Z',
    dak: 21,
    glas: 'M38 44 54 30Q57 27.500 62 27.500H66V44zM70 27.500H94V44H70zM98 27.500H111Q116 27.500 120 30.500L137 44H98z',
    glans: 'M50 44 64 29v7l-8 8zM75 44 85 27.500h5L80 44zM103 44l9-16.500 4 1.500-8 15z',
    naden: 'M96 26V73M68 26V56Q62 60 61 70M137 45Q140 60 137 73',
    baan: 54,
    wiel: [42, 154, 12],
    spiegel: [115.5, 37],
    lamp: [172, 51],
    achter: 'M8.500 53l10-2.500V59l-10 1z',
    greep: [
      [84, 52],
      [124, 52],
    ],
    balk: [72, 15.5, 32],
  },
  /** laag en lang, met een laadruimte: de snelle auto van verkeer */
  STATION: Auto = {
    ...SEDAN,
    id: 'station',
    d: 'M8 76V53Q8 47 11 43L23 29Q27 24.500 34 24H112Q119 24 124 28L147 46 179 51Q190 54 192 63V76Q192 79 187 79H13Q8 79 8 76Z',
    dak: 22,
    glas: 'M20.500 44 30 32Q33 28.500 38 28.500H60V44zM64 28.500H94V44H64zM98 28.500H111Q116 28.500 120 31.500L138 45H98z',
    glans: 'M34 44 46 28.500h7L41 44zM72 44 82 28.500h5L77 44zM103 44l9-15.500 4 1.500-8 14z',
    naden: 'M96 27V73M62 27V56Q60 60 61 70M138 46Q141 60 137 73',
    achter: 'M8.300 49l9-3.500V57l-9.200 1z',
    balk: [72, 16.5, 32],
  },
  KLEIN: Auto = {
    ...SEDAN,
    id: 'klein',
    d: 'M24 76V52Q24 46 28 41L39 28Q43 23 50 23H106Q114 23 119 27L142 45 168 50Q180 53 182 62V76Q182 79 177 79H29Q24 79 24 76Z',
    glas: 'M36 43 45 31Q48 27.500 53 27.500H62V43zM66 27.500H92V43H66zM96 27.500H106Q111 27.500 115 30.500L132 43H96z',
    glans: 'M44 43 56 27.500h5L50 43zM72 43 82 27.500h5L77 43zM101 43l9-15.500 4 1.500-8 14z',
    naden: 'M94 26V73M64 26V56Q66 60 66 70M133 44Q136 60 131 73',
    wiel: [52, 146, 12],
    spiegel: [111, 36.5],
    lamp: [162, 51],
    achter: 'M24.300 48l9-3.500V57l-9.200 1z',
    greep: [
      [80, 51],
      [118, 51],
    ],
    balk: [64, 15.5, 32],
  },
  HOOG: Auto = {
    ...SEDAN,
    id: 'hoog',
    d: 'M9 73V43Q9 38 12 34L23 19Q26 15 33 15H112Q119 15 124 19L147 39 179 44Q191 46 192 56V73Q192 77 187 77H14Q9 77 9 73Z',
    dak: 13,
    glas: 'M21 37 31 22.500Q33 19.500 38 19.500H60V37zM64 19.500H94V37H64zM98 19.500H111Q116 19.500 120 22.500L138 38H98z',
    glans: 'M34 37 46 19.500h7L41 37zM72 37 83 19.500h5L77 37zM103 37l9-17.500 4 1.500-8 16z',
    naden: 'M96 18V70M62 18V50Q61 55 62 66M138 39Q141 55 137 70',
    baan: 47,
    wiel: [42, 155, 14],
    spiegel: [115.5, 30],
    lamp: [172, 45],
    achter: 'M9.300 41l9-3V52l-9.200 1z',
    greep: [
      [84, 44.5],
      [124, 44.5],
    ],
    balk: [72, 7.5, 32],
  };
const auto = (a: Auto, k: string, baan: Baan, extra: S = svg``, zwaai = true): S =>
  svg`${schaduw(a.id === 'klein' ? 103 : 101, a.id === 'klein' ? 82 : 94)}${lijf(a.id, a.d, k, a.dak, a.id === 'hoog' ? 71 : 74, baan(a.baan))}${vlak(a.glas, RUIT)}${vlak(a.glans, '#8fb4cc', 0.42)}${naad(a.naden)}${greep(...a.greep)}${spiegel(...a.spiegel)}${koplamp(...a.lamp)}${vlak(a.achter, '#d3271c')}${vlak(`M${a.lamp[0] + 14} ${a.lamp[1] + 15}h5.500v6.500h-5.500z`, '#0d151b')}${extra}${zwaai ? balk(...a.balk) : flits(a.balk[0] + 41, a.balk[1] + 15.5)}${wiel(a.wiel[0], a.wiel[2])}${wiel(a.wiel[1], a.wiel[2])}`;

const VAN = 'M9 80V25Q9 15 19 15H121Q129 15 134 20L156 44 181 50Q191 53 192 64V77Q192 81 187 81H12Q9 81 9 80Z',
  /** met een hoog dak */ HOOGVAN =
    'M9 80V17Q9 8 19 8H110Q118 8 123 12.500L134 21 156 44 181 50Q191 53 192 64V77Q192 81 187 81H12Q9 81 9 80Z';
/** Een bus. `op` is alles achter de voordeur. */
const bus = (
  k: string,
  baan: Baan,
  op: S = svg``,
  o: { hoog?: boolean; achter?: boolean; zwaai?: boolean; r?: number } = {},
): S =>
  svg`${schaduw()}${lijf(o.hoog ? 'hoogvan' : 'van', o.hoog ? HOOGVAN : VAN, k, o.hoog ? 5 : 12, 74.5, svg`${baan(54)}${lijn('M9 8v77', '#000', 3, 0.25)}`)}${vlak('M127 22.500 150 46H127zM106 22.500H123V46H106z', RUIT)}${vlak('M109 44 118 23.500h4L113 44zM131 44l-1.500-14 3 3 4 11z', '#8fb4cc', 0.45)}${naad(`M125 20V74M103.500 ${o.hoog ? 11 : 18}V74M58 ${o.hoog ? 11 : 18}V74M103.500 48H125M59 49.500H103`)}${greep([107, 52], [95, 52])}${spiegel(131, 37)}${koplamp(174, 51.5)}${vlak('M9 46h4.500v15H9z', '#d3271c')}${vlak('M9 51h4.500v3H9z', '#ffb13b')}${vlak('M186 68h6v6h-6z', '#0d151b')}${op}${o.zwaai === false ? flits(116, 37) : svg`${balk(100, o.hoog ? 1 : 7.5, o.hoog ? 24 : 30)}${o.achter === false ? '' : balk(14, o.hoog ? 1 : 7.5, 18)}`}${wiel(43, o.r)}${wiel(154, o.r)}`;

/** Een rolluik met een greep onderaan. */
const luik = (x: number, b: number, h = 31, y = 24): S => {
  let d = '';
  for (let q = y + 4; q < y + h - 4; q += 3.6) d += `M${x + 1} ${q}h${b - 2}`;
  return svg`<rect x=${x} y=${y} width=${b} height=${h} rx="1.500" fill=${STAAL} />${vlak(`M${x} ${y}h${b}v5h${-b}z`, '#fff', 0.35)}${lijn(d, '#7f8d98', 0.8)}${vlak(`M${x + 1} ${y + h - 4}h${b - 2}v2.600h${2 - b}z`, '#5d6b76')}<rect x=${x} y=${y} width=${b} height=${h} rx="1.500" fill="none" stroke="#000" opacity=".4" />`;
};
/** Een rij van `n` rolluiken tussen twee plekken. */
const luiken = (van: number, tot: number, n: number, h = 31, y = 24): S => {
  const b = (tot - van - 3 * (n - 1)) / n;
  return svg`${Array.from({ length: n }, (_, i) => luik(van + i * (b + 3), b, h, y))}`;
};
interface Vracht {
  baan?: Baan;
  /** straal van de wielen */ r?: number;
  achter?: number[];
  voor?: number[];
  /** hier begint de cabine; hoe verder naar achteren, hoe meer mensen erin passen */ c?: number;
  /** hier begint het voertuig */ x?: number;
  /** zoveel hoger op zijn wielen */ til?: number;
  /** grof profiel op de banden */ grof?: boolean;
  /** zonder zwaailicht, als er iets overheen komt dat zelf een licht draagt */ kaal?: boolean;
}
/** Een oranje balk op het dak, voor wie geen voorrang neemt. */
const oranje = (x: number, y: number, b = 30): S =>
  svg`${vlak(`M${x + 3} ${y + 6}h${b - 6}v2h${6 - b}z`, '#20303c')}<rect x=${x} y=${y} width=${b} height="6.500" rx="2.500" fill="#f08a00" />${lijn(`M${x + 3} ${y + 1.8}h${b - 6}`, '#ffd9a0', 1.2)}`;
/** Een wiel met de rand van het spatbord erboven. */
const as = (x: number, r: number, grof = false): S =>
  svg`${lijn(`M${x - r - 4.5} ${88 - r + 3}a${r + 4.6} ${r + 4.6} 0 0 1 ${2 * r + 9} 0`, '#0a1016', 3)}${wiel(x, r)}${grof ? svg`<circle cx=${x} cy=${88 - r} r=${r + 0.8} fill="none" stroke="#3a434b" stroke-width="2.600" stroke-dasharray="2.200 2.600" />` : svg``}`;
/** De cabine van een vrachtwagen. Staat hij verder naar achteren, dan komen er deuren bij voor de ploeg. */
const cabine = (k: string, o: Vracht): S => {
  const c = o.c ?? 136,
    n = c >= 136 ? 0 : c >= 98 ? 1 : 2,
    b = (148 - c) / (n || 1),
    dak = n === 2 ? 11 : 14,
    v = n ? 151 : 141;
  return svg`${lijf(`cab${c}`, `M${c} 78V${dak + 6}Q${c} ${dak} ${c + 6} ${dak}H171Q178 ${dak} 181 ${dak + 5}L190 43Q192 48 192 54V78Z`, k, dak - 3, 73, (o.baan ?? brand)(58))}${vlak(`M179 ${dak + 5}Q182 ${dak + 5} 183 ${dak + 9}L191.500 45.500H187z`, RUIT)}${vlak(`M${v} 21H174Q176 21 177 23.500L184.500 45H${v}z`, RUIT)}${vlak(`M${v + 4} 45l9-24h7l-9 24zM${v + 18} 45l7-19 2 5-5 14z`, '#8fb4cc', 0.42)}${Array.from(
    { length: n },
    (_, i) => svg`${ruit(c + i * b + 4, b - 7, 21, 24)}${greep([c + i * b + 5, 51])}`,
  )}${naad(`M${n ? 148 : 138.5} 18V73M${Array.from({ length: n }, (_, i) => `${c + i * b + 1.5} 18V73`).join('M')}M186 47V58`)}${greep([v + 1, 51])}${lijn(`M${v - 3} 27v16`, '#dfe8ee', 1.3, 0.8)}<path d="M183 23h6q2 0 2 2v13q0 2-2 2h-4z" fill="#2b3944" stroke="#0a1016" stroke-width=".8" />${vlak('M176 67H194Q196 67 196 69V76Q196 79 193 79H176z', '#2b3944')}${vlak('M184 58h8.500v7H186q-2-2-2-7z', '#f7fbff')}${lijn('M187 60.500h4.500', '#9fd0ff', 1.5)}${vlak('M189 70h5v3h-5z', '#ffd98a')}${o.kaal ? '' : balk(147, dak - 6.5, 26)}`;
};
const assen = (o: Vracht, achter: number[]): S =>
  svg`${[...(o.achter ?? achter), ...(o.voor ?? [160])].map((x) => as(x, o.r ?? 13, o.grof))}`;
const hoog = (til: number | undefined, t: S): S => (til ? svg`<g transform=${`translate(0 ${-til})`}>${t}</g>` : t);
/** Een brandweerwagen met een vaste kast. */
const kast = (k: string, op: S, o: Vracht = {}): S => {
  const x = o.x ?? 8,
    c = o.c ?? 136;
  return svg`${schaduw((x + 194) / 2, (200 - x) / 2 - 1)}${vlak(`M${x} 70H190V80H${x}z`, '#151d24')}${hoog(
    o.til,
    svg`${lijf(`bak${x}-${c}`, `M${x} 78V20Q${x} 16.500 ${x + 4} 16.500H${c - 1.5}V78Z`, k, 13.5, 73, (o.baan ?? brand)(58))}${vlak(`M${x + 1} 15h${c - x - 3}v3.500h${x + 3 - c}z`, STAAL)}${lijn(`M${c - 0.7} 18v56`, '#0a1016', 2)}${vlak(`M${x} 59h4v10h-4z`, '#d3271c')}${vlak(`M${x} 62.500h4v3h-4z`, '#ffb13b')}${op}${flits(x + 2, 12)}${cabine(k, o)}`,
  )}${assen(o, [38])}`;
};
/** Een vrachtwagen met een losse opbouw. */
const haak = (k: string, op: S, o: Vracht = {}): S =>
  svg`${schaduw()}${vlak('M8 66H190V74H8z', '#33414d')}${lijn('M9 66.500H136', '#6d7b86', 1)}${vlak('M8 74H190V80H8z', '#151d24')}${vlak('M86 70h30v10h-30z', '#4a5762')}${vlak('M86 70h30v2.500h-30z', '#7f8d98')}${vlak('M8 66h4v7H8z', '#d3271c')}${op}${cabine(k, o)}${assen(o, [30, 60])}`;
/** Een bak met een haak eraan, op een haakarmwagen. Hij staat los op de wagen, met rollen eronder. */
const losseBak = (kleur: string, op: S): S =>
  haak(
    R,
    svg`${vlak('M16 64h8v5h-8zM100 64h8v5h-8z', '#0a1016')}${vlak('M10 18H122V65H10z', kleur)}${op}${vlak('M10 18H122v3.500H10z', '#fff', 0.45)}${vlak('M10 61.500H122V65H10z', '#000', 0.28)}${lijn('M11.500 18V65M120.500 18V65', '#0a1016', 1.2, 0.5)}${lijn('M122 60H130V28H123', '#0a1016', 6)}${lijn('M122 60H130V28H123', '#f0b429', 3.6)}`,
  );
/** Een ladder die plat op het dak ligt. */
const ladder = (van: number, tot: number): S => {
  let d = '';
  for (let x = van + 5; x < tot - 2; x += 9) d += `M${x} 7.500v4.500`;
  return svg`${lijn(`M${van + 8} 12v4M${tot - 12} 12v4`, '#8fa0ac', 2)}${lijn(`M${van} 12H${tot}M${van} 7.500H${tot}`, '#dfe8ee', 1.5)}${lijn(d, '#dfe8ee', 1.2)}`;
};
/** De ploeg van een tankautospuit: klein, standaard of groot. */
type Maat = 45 | 67 | 89;
const MAAT: Record<Maat, Vracht & { x: number; c: number }> = {
  45: { x: 34, c: 120, achter: [62] },
  67: { x: 8, c: 106, achter: [38] },
  89: { x: 4, c: 78, achter: [36] },
};
const luikenVan = (m: Maat): S => luiken(MAAT[m].x + 7, MAAT[m].c - 5, m === 67 ? 3 : 2);
/** De kleine is korter, dus die schuift op naar het midden. */
const midden = (m: Maat, t: S): S => (m === 45 ? svg`<g transform="translate(-13 0)">${t}</g>` : t);
/** Een tankautospuit voor op straat. */
const spuit = (m: Maat, op: S = svg``): S =>
  midden(m, kast(R, svg`${luikenVan(m)}${ladder(MAAT[m].x + 12, MAAT[m].c - 4)}${op}`, MAAT[m]));
/** Hoog op grote wielen, met een beugel voor en een luchthapper naast de cabine. */
const terrein = (m: Maat): S =>
  midden(
    m,
    svg`${kast(
      R,
      svg`${luikenVan(m)}${vlak(`M${MAAT[m].x + 14} 8h24v7h-24z`, '#c99a2e')}${lijn(`M${MAAT[m].x + 22} 8v7M${MAAT[m].x + 30} 8v7`, '#7a5a14', 1.2)}${lijn(`M${MAAT[m].c + 3} 47V9h5`, '#0a1016', 5)}${lijn(`M${MAAT[m].c + 3} 47V9h5`, '#8fa0ac', 2.6)}`,
      { ...MAAT[m], r: 15.5, til: 5, grof: true },
    )}${stoot}`,
  );
/** Met buizen om de cabine tegen takken, een waterkanon en een tank. */
const natuur = (m: Maat): S => {
  const { x, c } = MAAT[m],
    b = c - x;
  return midden(
    m,
    svg`${kast(
      R,
      svg`${vlak(`M${x} 57h${b - 2}v10h${2 - b}z`, G)}${schuin(x + 2, c - 12, 57, 10, R, 14, 7)}${luik(x + 6, 24, 29)}<rect x=${x + 35} y="22" width=${b - 42} height="32" rx="9" fill="#dfe5e9" />${vlak(`M${x + 41} 24.500h${b - 54}q4 1 5 5h${48 - b}q0-4 1-5z`, '#fff', 0.8)}${golf(x + 35 + ((b - 42) % 10) / 2 + 5, 42, Math.floor((b - 42) / 10) - 1, B)}${kanon(x + 34, 15)}`,
      { ...MAAT[m], r: 15.5, til: 5, grof: true, kaal: true },
    )}${lijn(`M${c + 2} 72V6H172L181 12 196 44V72M148 6V20M${c + 2} 47H148`, '#0a1016', 3.8)}${lijn(`M${c + 2} 72V6H172L181 12 196 44V72M148 6V20M${c + 2} 47H148`, '#c3ced6', 2.2)}${balk(152, -1.5, 22)}${stoot}`,
  );
};
/** De blusser van een vliegveld: laag glas voorop, dikke banden en een kanon op het dak en op de neus. */
const crash = (n: 4 | 6 | 8): S => {
  const x = { 4: 44, 6: 20, 8: 4 }[n],
    achter = { 4: [70], 6: [44, 78], 8: [26, 58, 120] }[n],
    K = '#c6d921';
  return svg`<g transform=${`translate(${-x / 2 + 2} 0)`}>${schaduw((x + 196) / 2, (200 - x) / 2)}${vlak(`M${x + 4} 66H186V78H${x + 4}z`, '#151d24')}${lijf(`crash${n}`, `M${x} 72V28Q${x} 23 ${x + 5} 22L${x + 24} 18H138L144 13H172Q178 13 181 18L195 48Q197 52 197 57V72Z`, K, 10, 68, svg`${vlak('M0 55H200V63H0z', R)}${lijn('M0 53.500H200', W, 1.4)}`)}${vlak('M148 18H165V50H148z', RUIT)}${vlak('M168.500 18h4q3 0 4.500 3L191 50H168.500z', RUIT)}${vlak('M151 50l8-32h4l-8 32zM172 50l5-20 4 8-3 12z', '#8fb4cc', 0.45)}${naad('M145.500 16V68M166.800 16V68')}${greep([148.5, 53.5])}${rooster(x + 6, 20, 30, 18)}${luiken(x + 32, 116, n === 4 ? 1 : n === 6 ? 2 : 3, 26, 26)}${vlak('M120 26h20v26h-20z', '#2b3944')}<circle cx="130" cy="34" r="4" fill="#dfe8ee" />${lijn('M125 44h10M125 48h10', B, 2)}${vlak(`M${x} 56h4v9h-4z`, '#7c120c')}${flits(x + 4, 19)}${balk(148, 6, 22)}${vlak('M112 18v-6h14v6z', '#3a4853')}${lijn('M120 11 138 5', '#cfd8df', 4.5)}${vlak('M137 2l8-2.500 1.500 6-8 2.500z', R)}${vlak('M178 62H197Q199 62 199 64V71Q199 74 196 74H178z', '#2b3944')}${lijn('M187 60 198 55', '#cfd8df', 3.6)}${vlak('M185 63h7v4h-7z', '#f7fbff')}${[...achter, n === 8 ? 152 : 154].map((q) => as(q, 15, true))}</g>`;
};
const golf = (x: number, y: number, n: number, k: string): S =>
    lijn(`M${x} ${y}q5-6 10 0${'t10 0'.repeat(n - 1)}`, k, 2.6),
  kanon = (x: number, y: number): S =>
    svg`${vlak(`M${x} ${y}h9v-6h-9z`, STAAL)}${lijn(`M${x + 4} ${y - 6}l20-5`, '#cfd8df', 3.4)}${vlak(`M${x + 23} ${y - 14}l6-1 1 6-6 1z`, R)}`,
  bel = (l: [number, number, number][]): S =>
    svg`${l.map(([x, y, r]) => svg`<circle cx=${x} cy=${y} r=${r} fill="#fff" stroke="#d6c98f" stroke-width=".7" />`)}`,
  gevaar = (x: number, y: number, m = 1): S =>
    svg`<g transform=${`translate(${x} ${y}) scale(${m})`}><path d="M0-12 12 0 0 12-12 0z" fill="#ffa63d" stroke=${RUIT} stroke-width="1.600" stroke-linejoin="round" />${lijn('M0-5.500V2', RUIT, 2.8)}<circle cy="6" r="1.700" fill=${RUIT} /></g>`,
  boei = (x: number, y: number): S =>
    svg`<circle cx=${x} cy=${y} r="9" fill="none" stroke="#fff" stroke-width="5" /><circle cx=${x} cy=${y} r="9" fill="none" stroke=${O} stroke-width="5" stroke-dasharray="7.070 7.070" />`,
  /** hoort bij wagens die over ruw terrein kunnen */ stoot = svg`${lijn('M189 60h7v16h-7M196 68h-6', '#8fa0ac', 2.4)}`;
/** Een zittende herder, met de neus naar rechts. */
const hond = (x: number, y: number, m = 1): S =>
  svg`<g transform=${`translate(${x} ${y}) scale(${m})`}><ellipse cx="19" cy="55" rx="19" ry="2.600" fill="#000" opacity=".38" /><path d="M6 53Q-5 52-3 44 1 49 8 47z" fill="#3a2a20" /><path d="M5 54Q1 42 9 32 14 25 17 18L30 21Q33 31 30 40L30 54H25L24 42 18 54z" fill="#b87a3c" /><path d="M5 50Q3 40 9 32 14 25 17 18L22 19Q21 32 12 41 8 46 8 54H5z" fill="#33251c" /><path d="M6 54Q8 43 16 43 22 45 18 54z" fill="#a66a32" /><path d="M15 55q0-3 5-3 4 0 4 3zM24 55q0-3 5-3 4.500 0 4.500 3z" fill="#8d5a2a" /><path d="M16 20Q14 8 18 5L18-3Q24 0 25 5 31 6 33 10L41 13Q43 16 40 18L32 20Q28 24 22 24z" fill="#b87a3c" /><path d="M18 5V-3Q24 0 25 5 22 8 17 12zM31 9l10 4q2 3-1 5l-7 0Q29 14 31 9z" fill="#33251c" /><circle cx="28" cy="10.500" r="1.300" fill="#120d0a" /><circle cx="41" cy="14" r="1.600" fill="#0c0908" />${lijn('M17 21Q23 26 30 22', B, 3)}</g>`;
/** Een auto die iets kleiner staat, zodat er een hond naast past. */
const metHond = (a: S): S => svg`<g transform="translate(-6 15.500) scale(.825)">${a}</g>${hond(157, 34)}`;

/** Een auto of bus die iets kleiner staat, met rechts ervoor wat de ploeg bij zich heeft. */
const met = (a: S, op: S): S => svg`<g transform="translate(-7 19) scale(.785)">${a}</g>${op}`;
/** Een fiets van de politie, met een tas achterop. */
const fiets = (x: number, y: number, k: string): S => {
  const band = (cx: number): S =>
    svg`<circle cx=${cx} cy="0" r="10" fill="none" stroke="#0a1016" stroke-width="4.200" /><circle cx=${cx} cy="0" r="10" fill="none" stroke="#55636f" stroke-width="1.200" />${lijn(`M${cx - 9} 0h18M${cx} -9v18M${cx - 6.4} -6.400l12.800 12.800M${cx + 6.4} -6.400l-12.800 12.800`, '#aab4bc', 0.7)}<circle cx=${cx} cy="0" r="1.800" fill="#dfe8ee" />`;
  return svg`<g transform=${`translate(${x} ${y}) scale(.9)`}><ellipse cx="15" cy="12.500" rx="28" ry="2.600" fill="#000" opacity=".38" />${band(0)}${band(31)}${lijn('M0 0 9-15 24-17M12 0 9-15M12 0 24-17M0 0H12', '#0a1016', 4.6)}${lijn('M0 0 9-15 24-17M12 0 9-15M12 0 24-17M0 0H12', k, 2.8)}${lijn('M31 0 23-22', '#8fa0ac', 2.6)}${lijn('M23-22q1-3 6-2.500', '#1a232b', 3)}${lijn('M9-15 7.500-20', '#8fa0ac', 2.4)}${lijn('M3-20.500h9', '#0a1016', 4)}<circle cx="12" cy="0" r="3.200" fill="#8fa0ac" />${lijn('M12 0l3 5M13 5.500h5', '#8fa0ac', 1.8)}${vlak('M-9-15h11q2 0 2 2v7q0 2-2 2H-9z', B)}${vlak('M-9-11.500H4v2.500H-9z', '#fff')}${flits(26, -20)}</g>`;
};
/** Het groen van eerste hulp. */
const EHBO = '#2a9558';
/** Een brancard die klaarstaat. */
const brancard = (x: number, y = 0): S =>
  svg`<g transform=${`translate(${x} ${y})`}><ellipse cx="0" cy="88.500" rx="25" ry="2.400" fill="#000" opacity=".38" />${lijn('M-15 63 13 84M13 63-15 84', '#0a1016', 4)}${lijn('M-15 63 13 84M13 63-15 84', '#c3ced6', 2.3)}<circle cx="-15" cy="85.500" r="3" fill="#0a1016" /><circle cx="14" cy="85.500" r="3" fill="#0a1016" />${lijn('M-21 62.500H20', '#0a1016', 5)}${lijn('M-21 62.500H20', '#8fa0ac', 2.6)}${vlak('M-20 55H2V61H-20zM2 55 17 44q3-1 3 2l-1 4L6 61H2z', '#f0b429')}${vlak('M-20 55H2v1.800H-20z', '#fff', 0.5)}${vlak('M8 48.500 15 43q4-1 4 3l-6 5z', '#f7fbff')}${lijn('M-12 54.500v7M-3 54.500v7', '#1a232b', 2)}</g>`;
/** Een vouwtent met een groen kruis voor eerste hulp. */
const tent = (x: number): S =>
  svg`<ellipse cx=${x} cy="88.500" rx="27" ry="2.400" fill="#000" opacity=".38" />${lijn(`M${x - 22} 46V88M${x + 22} 46V88`, '#0a1016', 4)}${lijn(`M${x - 22} 46V88M${x + 22} 46V88`, '#c3ced6', 2.2)}${vlak(`M${x - 18} 48h36v26h-36z`, '#cfd8df')}${vlak(`M${x - 25} 47 ${x - 9} 31H${x + 9}L${x + 25} 47z`, '#f4f7f9')}${vlak(`M${x} 31H${x + 9}L${x + 25} 47H${x}z`, '#000', 0.09)}${vlak(`M${x - 25} 47h50v6h-50z`, R)}<g transform=${`translate(${x - 7.4} 55.500) scale(.7)`}>${kruis(0, 0, EHBO)}</g>`;
/** Een tas of kist met een groen kruis. */
const kist = (x: number, y: number, k: string): S =>
  svg`${lijn(`M${x + 5} ${y}v-3h8v3`, '#0a1016', 2)}<rect x=${x} y=${y} width="18" height="13" rx="2" fill=${k} stroke="#0a1016" stroke-width=".8" />${vlak(`M${x + 7.4} ${y + 2.5}h3.200v2.600h2.600v3.200h-2.600v2.600h-3.200v-2.600h-2.600v-3.200h2.600z`, '#fff')}`;
/** Een meetinstrument op drie poten. */
const meter = (x: number): S =>
  svg`<ellipse cx=${x} cy="89" rx="15" ry="2.400" fill="#000" opacity=".38" />${lijn(`M${x} 52 ${x - 12} 88M${x} 52 ${x + 12} 88M${x} 52V86`, '#0a1016', 4)}${lijn(`M${x} 52 ${x - 12} 88M${x} 52 ${x + 12} 88M${x} 52V86`, '#f0b429', 2.4)}${vlak(`M${x - 6} 48h12v5h-12z`, '#3a4853')}<rect x=${x - 8} y="33" width="16" height="16" rx="3" fill="#f4f7f9" stroke="#0a1016" stroke-width="1" />${vlak(`M${x - 8} 38h16v3h-16z`, B)}<circle cx=${x + 6} cy="44.500" r="3.400" fill=${RUIT} stroke="#8fb4cc" stroke-width="1" />${lijn(`M${x - 4} 33v-4h8v4`, '#3a4853', 2)}`;
/** Een vlam, met de punt omhoog. */
const vlam = (x: number, y: number, m = 1): S =>
  svg`<g transform=${`translate(${x} ${y}) scale(${m})`}><path d="M0 0Q-6.500-1-6-6.500-5.500-10-2-13.500-2-10 0-9 2.500-11 2-16 7-11 6.500-6 6-1 0 0z" fill="#ff7a1c" /><path d="M0 0Q-3-1-2.800-4T0-8.500Q3-5.500 2.800-3.500T0 0z" fill="#ffd43b" /></g>`;
const schep = (x: number): S =>
  svg`${lijn(`M${x} 40V74`, '#0a1016', 5)}${lijn(`M${x} 40V74`, '#c98d4b', 3)}${lijn(`M${x - 5} 39h10`, '#0a1016', 4.4)}${lijn(`M${x - 5} 39h10`, '#c98d4b', 2.6)}<path d=${`M${x - 7} 71h14v9q-1 6-7 9-6-3-7-9z`} fill="#aab4bc" stroke="#0a1016" stroke-width="1" />`;
const hark = (x: number): S =>
  svg`${lijn(`M${x} 38V78`, '#0a1016', 5)}${lijn(`M${x} 38V78`, '#c98d4b', 3)}${lijn(`M${x - 9} 79h18`, '#0a1016', 6)}${lijn(`M${x - 9} 79h18M${x - 9} 79v8M${x - 3} 79v8M${x + 3} 79v8M${x + 9} 79v8`, '#d3271c', 2.8)}`;
/** Scheppen, een rol slang en twee motorzagen in een laadruimte. */
const gerei = svg`${[24, 34, 44].map(
  (x) =>
    svg`${lijn(`M${x} 25V44M${x - 3} 25h6`, '#c98d4b', 2.6)}${vlak(`M${x - 4} 42h8v6q-1 4-4 6-3-2-4-6z`, '#aab4bc')}`,
)}<circle cx="67" cy="40" r="13" fill="#efe2b8" stroke="#a8925a" /><circle cx="67" cy="40" r="8.500" fill="none" stroke="#c2ad74" stroke-width="1.600" /><circle cx="67" cy="40" r="4" fill="#6d7b86" />${[
  29, 45,
].map(
  (y) =>
    svg`${vlak(`M88 ${y - 3}h13q2 0 2 2v7q0 2-2 2H88z`, O)}${lijn(`M90 ${y - 3}q5-5 11 0`, '#dfe8ee', 1.8)}${vlak(`M103 ${y}h18q3 2 0 4h-18z`, '#cfd8df')}`,
)}`;
/** Een muur die half is ingestort, met brokken ervoor. */
const puin = (x: number, m = 1): S =>
  svg`<g transform=${`translate(${x} 88) scale(${m})`}><ellipse cx="0" cy="1" rx="26" ry="2.600" fill="#000" opacity=".38" />${vlak('M-20 0V-34L-12-38-8-28-1-30 2-16 10-14V0z', '#b5714e')}${lijn('M-20-8H9M-20-16H1M-20-24H-6M-20-31H-12M-13 0v-8M-3 0v-8M-8-8v-8M-14-16v-8M-3-16v-8M-16-24v-7', '#6e3f28', 1.1)}${vlak('M-4 0 2-9 12-11 17-4 24 0z', '#aab4bc')}${vlak('M2-9 12-11 9-5z', '#dfe5e9')}${vlak('M12 0l4-6 7 1 3 5z', '#8fa0ac')}${lijn('M8-10l7-10M12-10l9-6', '#8a5a34', 2.4)}</g>`;
const pion = (x: number): S =>
  svg`${vlak(`M${x - 6} 86h12v3h-12z`, '#0a1016')}${vlak(`M${x - 4.5} 86 ${x - 1.2} 71h2.400L${x + 4.5} 86z`, O)}${vlak(`M${x - 3.2} 80l.900-4h4.600l.900 4z`, '#fff')}`;

/** Een quad met iemand erop: vier dikke banden en een rek voor en achter. */
const quad = (k: string, baan: string): S =>
  svg`${schaduw(103, 62)}${as(62, 16, true)}${as(146, 16, true)}${vlak('M74 66H134v10H74z', '#2b343c')}${lijn('M62 72 82 58M146 72 128 54', '#8fa0ac', 4.5)}${vlak('M40 58Q44 46 62 46H88L98 52H112L122 44H146Q162 46 166 58L152 54H134L124 66H88L78 56H56z', k)}${lijn('M50 50.500H82M130 48.500H154', baan, 3)}${lijn('M42 42H78M46 42V47M74 42V47M140 40H164M146 40V45M160 40V45', '#aab4bc', 2.4)}${vlak('M46 30H72V41H46z', k)}${vlak('M46 34H72v3.500H46z', baan)}${flits(54, 26)}${flits(150, 36)}${lijn('M126 46 118 32H112', '#1a232b', 3.4)}<circle cx="158" cy="51" r="3.200" fill="#f7fbff" stroke="#51616d" stroke-width=".8" />${lijn('M92 44 110 50 106 66 116 68', '#1a232b', 9)}${vlak('M82 46Q78 28 90 18L104 19Q108 32 104 46z', '#e4ec3a')}${vlak('M81 36 106 34v4L81 40z', '#dfe8ee')}${lijn('M99 24 108 34 116 32', '#e4ec3a', 6.5)}<circle cx="98" cy="9" r="9" fill="#f4f7f9" stroke="#8fa0ac" stroke-width=".8" />${vlak('M99 6h8.500q1 4-1 7H99z', RUIT)}`;
const motor = (k: string, baan: string): S =>
  svg`${schaduw(103, 66)}${wiel(56, 15)}${wiel(150, 15)}${lijn('M56 73 84 62M150 73 134 34', '#8fa0ac', 4.5)}${vlak('M78 58h44l8 14q-6 8-20 8H90q-10 0-12-22z', '#2b343c')}${vlak('M96 62h18v12H96z', '#6d7b86')}${vlak('M88 78h-34v-4h34z', '#aab4bc')}${vlak('M62 50 98 48 112 38Q126 30 138 34L146 46Q148 56 138 62L112 64 98 58 66 57z', k)}${lijn('M72 53.500 100 53l14-7', baan, 4)}${lijn('M118 55l16-6', O, 3)}${vlak('M134 34 124 12q8 0 14 10l4 13z', '#8fb4cc', 0.75)}${vlak('M34 40h26q3 0 3 3v14q0 3-3 3H38q-4 0-4-4z', k)}${vlak('M34 47h29v5H34z', baan)}${flits(36, 34)}${flits(137, 28)}<path d="M143 44l6 3-2 7-6-2z" fill="#f7fbff" stroke="#51616d" stroke-width=".8" />${lijn('M88 45 106 52 100 70 110 72', '#1a232b', 9)}${vlak('M78 48Q74 30 86 20L100 21Q104 34 100 48z', '#e4ec3a')}${vlak('M77 38 102 36v4L77 42z', '#dfe8ee')}${lijn('M95 26 108 36 124 32', '#e4ec3a', 7)}${lijn('M122 32.500 127 32', '#1a232b', 6)}<circle cx="94" cy="11" r="9" fill="#f4f7f9" stroke="#8fa0ac" stroke-width=".8" />${vlak('M95 8h8.500q1 4-1 7H95z', RUIT)}`;
const heli = (k: string, k2: string, op: S, zweeft = false): S =>
  svg`${zweeft ? '' : svg`<ellipse cx="112" cy="92" rx="62" ry="3.500" fill="#000" opacity=".3" />`}${lijn('M88 72 82 86M138 72 142 86M68 86.500H160Q166 86.500 168 82', '#8fa0ac', 2.6)}<path d="M78 38 14 31V38L74 54z" fill=${k2} /><path d="M4 8H15L27 33 14 39z" fill=${k2} /><circle cx="15" cy="34" r="9" fill="#000" opacity=".28" />${lijn('M15 25v18M6 34h18', '#dfe8ee', 1.6)}${vlak('M88 20h36l8 8H80z', '#3a4853')}${lijn('M108 21v-8', '#8fa0ac', 4)}${lijn('M22 11.500 108 9 196 12.500', '#aab8c3', 2.6)}${vlak('M102 7h12v5h-12z', '#3a4853')}${lijf('heli', 'M70 40Q80 25 112 25H128Q158 26 176 50 182 61 170 68 158 74 118 74 84 73 70 54z', k, 23, 74, svg`${vlak('M60 20H200V34H60z', k2)}${op}`)}${vlak('M134 31Q156 34 170 52L166 57H134zM112 31H129V56H112z', RUIT)}${vlak('M118 55l8-23h4l-8 23zM145 56l3-21 5 2.500L151 56z', '#8fb4cc', 0.42)}${naad('M131.500 28V72M109 29V72')}${lijn('M92 24h-14', '#a8d2ff', 2)}${flits(120, 72)}`;
/** Een paard met ruiter, met het hoofd naar rechts. */
const paard = (k: string, donker: string): S =>
  svg`${vlak('M62 48Q50 50 46 66L40 78Q52 74 56 60z', donker)}${lijn('M74 58 70 72 73 86M134 58 138 72 134 86', donker, 6)}<path d="M60 50Q62 39 78 39H118Q130 38 138 26L146 12 150 6 153 12 166 24Q168 30 163 31L152 27Q152 44 142 56 134 64 118 62L88 61Q70 64 62 58z" fill=${k} />${lijn('M68 58 62 71 66 86M126 58 128 73 125 86', k, 7)}${vlak('M61 85h9v3.500H60zM121 85h9v3.500h-10zM69 85h8v3.500h-8zM130 85h8v3.500h-8z', '#1c1613')}${vlak('M120 40Q131 37 137 25L146 11 141 10Q130 18 126 30 123 36 114 39z', donker)}<circle cx="153" cy="17" r="1.500" fill="#120d0a" />${lijn('M156 27 160 17M152 26 146 13M155 25Q134 34 118 30', '#2a1c14', 1.5)}${vlak('M82 39H116L112 54H86z', B)}${vlak('M85 50h27.500l-1 4H86z', W)}${lijn('M98 36 108 46 104 60 110 62', '#1a232b', 7.5)}${vlak('M88 38Q86 22 95 14L107 15Q111 26 108 38z', '#e4ec3a')}${vlak('M88 28 109 27v4L88 32z', '#dfe8ee')}${lijn('M103 20 112 29 120 30', '#e4ec3a', 6)}<circle cx="102" cy="7" r="7" fill="#1c2c3a" />${vlak('M102 7h7.500q0 5-4 6.500l-4-.500z', '#d9a27c')}${vlak('M95 5.500h17v2.500H95z', '#0f1820')}`;
const boot = (m = ''): S =>
  svg`<g transform=${m}>${vlak('M14 50H140L184 40Q176 70 150 74H34Q16 72 14 50z', '#e2661a')}${vlak('M14 50H140L184 40 183 46 142 57H15z', '#2b3944')}${lijn('M20 62H168', W, 2.6)}${vlak('M74 50V30H100L112 50z', W)}${vlak('M80 34H98L106 46H80z', RUIT)}${vlak('M86 46 92 34h4L90 46z', '#8fb4cc', 0.42)}${lijn('M58 50V18M58 22H74', '#cfd8df', 2.4)}${flits(56, 14)}${vlak('M12 40h12v30H14z', '#1d2830')}${vlak('M10 38h16v9H10z', '#3a4853')}${lijn('M118 50V38H146L160 44', '#cfd8df', 2)}</g>`;
/** Een echte touringcar, voor veel mensen tegelijk. */
const touringcar = (k: string, baan: Baan, op: S): S =>
  svg`${schaduw()}${lijf('touringcar', 'M8 79V19Q8 12 15 12H178Q186 12 188 20L192 48V79Q192 81 189 81H11Q8 81 8 79Z', k, 10, 74.5, baan(55))}${vlak('M160 20H177Q181 20 182 24L186 46H160z', RUIT)}${vlak('M165 45l7-25h5l-7 25z', '#8fb4cc', 0.42)}${op}${naad('M156 16V74M136 16V74M136 48H156')}<path d="M184 24h7q2 0 2 2v12q0 2-2 2h-5z" fill="#2b3944" stroke="#0a1016" stroke-width=".8" /><path d="M183 58h9v7h-8q-1-3-1-7z" fill="#f7fbff" stroke="#51616d" stroke-width=".8" />${vlak('M8 56h4v12H8z', '#d3271c')}${balk(150, 4.5, 26)}${balk(14, 4.5, 18)}${wiel(40, 13)}${wiel(148, 13)}`;

/** Water onder een boot. */
const zeewater = svg`${lijn('M4 78q8-6 16 0t16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0', '#5aa7e8', 3.4)}${lijn('M14 86q8-5 16 0t16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0', '#2f73d8', 2.6)}`,
  /** Een redder met helm en zwemvest, zittend. */ redder = (x: number, y: number): S =>
    svg`<g transform=${`translate(${x} ${y})`}>${vlak('M-10 28V14Q-10 6 0 6T10 14V28z', G)}${vlak('M-7 9h14v15h-14z', R)}${lijn('M-7 16h14', '#fff', 1.8)}<circle cy="0" r="6.500" fill="#f0c9a4" />${vlak('M-7 0a7 7.500 0 0 1 14 0l-3-1.500h-11z', G)}</g>`,
  /** Een schuit met een hoge voorkant. */ romp = (k: string, band: string, streep: S = svg``): S =>
    svg`${vlak('M8 48H138L190 36Q182 70 154 76H30Q12 74 8 48z', k)}${streep}${vlak('M8 48H138L190 36 188.500 43 140 56H9.500z', band)}`;

/** Legergroen, en een effen baan met een geel randje. */
const LEGER = '#6f7f45',
  leger = (y: number): S => svg`${vlak(`M0 ${y}H200v7H0z`, '#4d5a30')}${vlak(`M0 ${y + 7}H200v1.600H0z`, G)}`,
  /** Het ronde teken van de opruimers: een bom met een lont. */ bom = (x: number, y: number, m = 1): S =>
    svg`<g transform=${`translate(${x} ${y}) scale(${m})`}><circle r="11" fill=${G} />${vlak('M-1.500-6h5v4h-5z', '#1b242c')}<circle cy="2" r="5.500" fill="#1b242c" />${lijn('M1-6q0-3 4-2.500', '#1b242c', 1.6)}</g>`,
  /** De robot: rupsbanden, een arm en een grijper. */ robot = (x: number, y: number): S =>
    svg`<g transform=${`translate(${x} ${y})`}>${vlak('M-17-9H15q5 0 5 5T15 1H-17q-5 0-5-5t5-5z', '#46545f')}${[-14, -4, 6, 14].map((c) => svg`<circle cx=${c} cy="-4" r="3" fill="#cfd8df" />`)}${vlak('M-14-17H8v8H-14z', G)}${lijn('M-6-17-10-32 10-38', '#cfd8df', 3.4)}${lijn('M10-38 17-42M10-38l7 3', '#cfd8df', 2.6)}<circle cx="-10" cy="-32" r="2.600" fill="#5a6873" />${vlak('M1-24h7v7H1z', '#8fa0ac')}</g>`;

const TEKENING: Record<Rol, S> = {
  NH: auto(SEDAN, W, politie),
  // Een SIV: laag en snel, met een pijlenbord op het dak.
  VK: auto(
    STATION,
    W,
    politie,
    svg`${vlak('M24 14h38v9H24z', '#0d151b')}${lijn('M30 16l4 2.500-4 2.500M40 16l4 2.500-4 2.500M50 16l4 2.500-4 2.500', '#ffae2b', 2.2)}`,
  ),
  HG: metHond(auto(STATION, W, politie, rooster(21, 39, 28.5, 15.5))),
  OVDP: auto(SEDAN, W, politie, svg`${vlak('M98 54h38v10H98z', R)}${lijn('M102 59h30', '#fff', 1.6)}`),
  TS: spuit(67),
  HW: haak(
    R,
    svg`${vlak('M10 46H132V66H10z', R)}${vlak('M10 60H132v3H10z', W)}${luiken(46, 128, 3, 12, 47)}${vlak('M98 40h28l3 6H95z', '#3a4853')}${vlak('M102 26h20v15h-20z', '#dfe5e9')}${lijn('M112 30 26 16', '#8fa0ac', 9)}${lijn('M112 29.500 26 15.500', W, 6.5)}${lijn('M106 32 34 20.300', R, 2)}<circle cx="112" cy="31" r="5" fill="#3a4853" /><circle cx="112" cy="31" r="1.800" fill="#dfe8ee" />${lijn('M26 16v14', '#8fa0ac', 4)}${vlak('M12 28h26v14H12z', '#e8eef2')}${schuin(12, 30, 36, 6, R, 9, 5)}${lijn('M12 28V18h26v10M12 23h26M20.500 18v10M29.500 18v10', '#cfd8df', 1.6)}`,
    { achter: [30, 60] },
  ),
  HV: kast(
    R,
    svg`${luiken(16, 131, 3)}${vlak('M20 11h14v6H20z', '#3a4853')}${lijn('M27 11 92 4 116 12', '#f0b429', 5)}${lijn('M116 13v4', '#cfd8df', 1.6)}`,
  ),
  WO: bus(
    R,
    brand,
    svg`${golf(20, 32, 8, W)}${golf(20, 42, 8, '#9fd0ff')}<path d="M22 13H92L104 8Q100 17 90 17H28Q22 17 22 13z" fill="#e2661a" stroke=${RUIT} stroke-width=".8" />`,
    { achter: false },
  ),
  OVD: auto(HOOG, R, brand),
  AMB: bus(G, ambulance, svg`${ruit(66, 30)}${kruis(26)}`, { hoog: true }),
  RR: motor(G, B),
  ZA: bus(
    W,
    (y) => svg`${vlak(`M0 ${y}H200V${y + 10}H0z`, G)}${schuin(18, 196, y, 10, B, 16, 7)}`,
    svg`${ruit(66, 30)}${kruis(26)}`,
    {
      zwaai: false,
    },
  ),
  OVDG: auto(HOOG, G, ambulance, svg`${vlak('M98 47h38v10H98z', R)}${lijn('M102 52h30', '#fff', 1.6)}`),
  ME: bus(
    W,
    politie,
    svg`${tralies(16, 18)}${tralies(37, 18)}${tralies(62, 18)}${tralies(82, 18)}${lijn('M127 30h7.500M127 38h15M133 28.500V46M140 36V46', '#aebbc5', 1.1)}`,
  ),
  AT: bus(GRIJS, stil, ruit(62, 38), { achter: false }),
  HEP: heli(W, B, svg`${vlak('M60 62H200V66.500H60z', B)}${schuin(80, 108, 56, 16, O, 12, 6)}`),
  WT: haak(
    R,
    svg`<rect x="10" y="22" width="122" height="44" rx="21" fill="#dfe5e9" />${vlak('M20 27H122Q128 32 130 38H12Q14 31 20 27z', '#fff', 0.7)}${vlak('M12 52H130Q126 66 112 66H30Q16 66 12 52z', '#000', 0.14)}${golf(30, 46, 8, B)}${naad('M42 22V66M100 22V66')}${lijn('M52 20h38', '#8fa0ac', 2.4)}`,
  ),
  RB: svg`${boot()}${lijn('M4 78q8-6 16 0t16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0', '#5aa7e8', 3.4)}${lijn('M14 86q8-5 16 0t16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0', '#2f73d8', 2.6)}`,
  SB: haak(
    R,
    svg`<rect x="10" y="24" width="106" height="42" rx="6" fill="#f3e9c0" />${vlak('M10 56h106v4q0 6-6 6H16q-6 0-6-6z', '#000', 0.14)}${bel(
      [
        [30, 48, 7],
        [44, 41, 6],
        [58, 48, 8],
        [73, 41, 6],
        [88, 48, 7],
        [100, 42, 4.5],
      ],
    )}${kanon(66, 24)}`,
  ),
  GS: bus(R, brand, svg`${gevaar(38, 34)}${ruit(66, 30)}`, { achter: false }),
  MMT: heli(G, R, svg`${vlak('M60 62H200V66.500H60z', B)}${kruis(80, 40)}`),
};
const RUITEN = svg`${ruit(16, 38)}${ruit(62, 38)}`;
/** Geel met een blauwe streep en schuine rode vlakken. */
const weg: Baan = (y) => svg`${vlak(`M0 ${y}H200V${y + 9}H0z`, W)}${schuin(-4, 198, y, 9, R, 13, 6.5)}`;
/** Een bord met een pijl van lampen. */
const pijlbord = (x: number, y: number): S =>
  svg`<rect x=${x} y=${y} width="34" height="34" rx="2" fill="#1d2830" stroke="#0a1016" stroke-width="1.200" />${lijn(`M${x + 8} ${y + 17}h19M${x + 8} ${y + 17}l8-8.500M${x + 8} ${y + 17}l8 8.500`, '#ffc233', 4.2)}`;
/** Een personenauto die op een ander voertuig staat. */
const lading = (x: number, y: number, k: string): S =>
  svg`<g transform=${`translate(${x} ${y}) scale(.46)`}>${vlak('M8 76V56Q8 49 15 47L30 44 52 26Q56 23 63 23H112Q119 23 124 27L146 45 178 50Q190 53 192 63V79H8Z', k)}${vlak('M38 44 54 30Q57 27.500 62 27.500H94V44zM98 27.500H111Q116 27.500 120 30.500L137 44H98z', RUIT)}${wiel(42, 12)}${wiel(154, 12)}</g>`;
/** Wat er anders uitziet dan de gewone soort. */
const SOORT: Record<Uitvoering, S> = {
  SI: bus(R, brand, svg`${luik(16, 38, 24)}${luik(62, 38, 24)}`, { achter: false }),
  TK: spuit(45),
  TX: spuit(89),
  TT: terrein(67),
  RK: terrein(45),
  RX: terrein(89),
  NB: natuur(67),
  NK: natuur(45),
  NX: natuur(89),
  CT: crash(6),
  CK: crash(4),
  CX: crash(8),
  AL: haak(
    R,
    svg`${vlak('M10 46H132V66H10z', R)}${vlak('M10 60H132v3H10z', W)}${luiken(58, 128, 3, 12, 47)}${vlak('M16 40h34l4 6H12z', '#3a4853')}${vlak('M20 22h24l3 18H18z', '#dfe5e9')}${vlak('M49 30h13v14H49z', '#dfe5e9')}${vlak('M51.500 32h8v6h-8z', RUIT)}${lijn('M12 21 178 1M13 13.500 178-6.500', '#6d7b86', 3.4)}${lijn('M12 21 178 1M13 13.500 178-6.500', '#e8eef2', 2)}${lijn(
      Array.from({ length: 13 }, (_, i) => {
        const x = 18 + i * 12.5,
          y = 20.3 - i * 1.506;
        return `M${x} ${y}l6.250-8.200 6.250 6.700`;
      }).join(''),
      '#cfd8df',
      1.4,
    )}<circle cx="32" cy="23" r="4.500" fill="#3a4853" />${vlak('M178-9h17V6h-17z', '#e8eef2')}${vlak('M178 1h17v5h-17z', R)}${lijn('M178-9v-7h17v7M186.500-16v7', '#cfd8df', 1.6)}`,
    { achter: [38] },
  ),
  WB: losseBak(
    '#cfd8df',
    svg`${lijn('M22 22V61M34 22V61M98 22V61M110 22V61', '#8fa0ac', 1.6)}${golf(46, 39, 4, B)}${golf(46, 49, 4, B)}`,
  ),
  SL: haak(
    R,
    svg`${vlak('M10 20H132V66H10z', R)}${vlak('M15 26H127V58H15z', '#2b3944')}${[34, 71, 108].map(
      (x) =>
        svg`<circle cx=${x} cy="42" r="14.500" fill="#efe2b8" stroke="#a8925a" /><circle cx=${x} cy="42" r="10.500" fill="none" stroke="#c2ad74" stroke-width="1.400" /><circle cx=${x} cy="42" r="7" fill="none" stroke="#c2ad74" stroke-width="1.400" /><circle cx=${x} cy="42" r="3.500" fill="#6d7b86" />`,
    )}`,
  ),
  DP: haak(
    R,
    svg`${vlak('M10 28H70V66H10z', '#dfe5e9')}${vlak('M16 34H40V58H16z', '#3a4853')}<circle cx="28" cy="46" r="8" fill=${B} /><circle cx="28" cy="46" r="3" fill="#dfe8ee" />${lijn('M48 38H62M48 44H62M48 50H62', '#8fa0ac', 1.8)}${lijn('M70 54H88Q100 54 100 42T112 30H126', '#efe2b8', 6)}${lijn('M74 63H128', '#8fa0ac', 2)}`,
  ),
  HT: kast(
    R,
    svg`${luikenVan(67)}${lijn('M92 16V-2', '#cfd8df', 3)}${vlak('M80-6h24v6h-24z', '#ffe9a8')}${lijn('M86-3h12', '#fff', 2.4)}${vlak('M18 8h52v7H18z', '#f0b429')}${lijn('M30 8v7M58 8v7', '#8a6412', 1.4)}`,
    MAAT[67],
  ),
  OR: kast(
    R,
    svg`${luiken(15, 74, 2)}${boei(89, 39)}<path d="M16 7H82L98 2Q94 15 82 15H24Q16 15 16 7z" fill="#e2661a" stroke=${RUIT} stroke-width=".8" />`,
    MAAT[67],
  ),
  MO: motor(W, B),
  WA: auto(KLEIN, W, politie),
  PB: bus(W, politie, RUITEN),
  OA: auto(KLEIN, GRIJS, stil, svg``, false),
  SV: auto(
    SEDAN,
    W,
    (y) => svg`${vlak(`M0 ${y}H200V${y + 10}H0z`, O)}${schuin(18, 196, y, 10, B, 16, 7)}`,
    svg``,
    false,
  ),
  AB: bus(W, politie, svg`${tralies(20, 18)}${tralies(42, 12)}${lijn('M66 28h30M66 33h30M66 38h30', '#5d6b76', 1.8)}`),
  AE: bus('#2b3f58', stil, svg`${tralies(16, 38)}${tralies(62, 38)}`, { zwaai: false }),
  // De fiets staat klaar naast de bus.
  BT: met(
    bus(W, politie, svg`${ruit(16, 38)}${ruit(62, 38)}${lijn('M18 11h78M26 11V7M88 11V7', '#5d6b76', 2)}`),
    fiets(160, 78.5, W),
  ),
  // Hoog op grove banden, met een luchthapper, lampen op het dak en een lier.
  TW: svg`${lijn('M146 40V2h6', '#0a1016', 5)}${lijn('M146 40V2h6', '#8fa0ac', 2.6)}${auto(HOOG, W, politie, svg`${lijn('M26 11h42M30 15v-4M64 15v-4', '#3a4853', 2.6)}${vlak('M30 4h30v6H30z', '#c99a2e')}${lijn('M38 4v6M52 4v6', '#7a5a14', 1.4)}<circle cx="110" cy="10" r="3.600" fill="#fff6d0" stroke="#51616d" /><circle cx="119" cy="12" r="3.600" fill="#fff6d0" stroke="#51616d" />${lijn('M60 78H134', '#0a1016', 5)}${lijn('M62 77H132', '#6d7b86', 2)}`)}${stoot}`,
  // Een rijdend kantoor: hoog dak, mast, luifel en een plattegrond achter het raam.
  MC: bus(
    W,
    politie,
    svg`${ruit(16, 38, 18, 26)}${vlak('M62 16h38v32H62z', '#dfe5e9')}${vlak('M65 19h32v24H65z', '#0f3a5a')}${lijn('M65 34l9-6 8 5 15-9M76 19v24', '#5aa7e8', 1.6)}<circle cx="82" cy="33" r="2.600" fill=${R} /><circle cx="90" cy="28" r="2.600" fill="#ffb13b" />${vlak('M60 11h42l3 5H57z', B)}${lijn('M36 8V-3M36 0l-7-4M36 0l7-4', '#cfd8df', 2.2)}${lijn('M66 8v-2', '#8fa0ac', 3)}${lijn('M56 0q10 9 20-2', '#dfe8ee', 3)}`,
    { hoog: true, achter: false },
  ),
  AC: auto(
    HOOG,
    '#43525e',
    stil,
    svg`${lijn('M34 14 29 1M46 14 42 3', '#cfd8df', 1.8)}${lijn('M58 13h34', '#5d6b76', 2.6)}${vlak('M98 48h38v9H98z', '#11181e')}${lijn('M103 52.500h28', '#dfe8ee', 1.8)}${stoot}`,
    false,
  ),
  // Het rolluik staat open: schilden, een ladder en een stormram.
  AM: kast(
    '#39454f',
    svg`${vlak('M16 21h60v34H16z', '#0d141a')}${lijn('M16 22.500h60', '#8fa0ac', 3)}${vlak('M20 28h12q2 0 2 2v23H18V30q0-2 2-2z', '#1f2a33')}${vlak('M21 31h10v6H21z', '#8fb4cc', 0.8)}${lijn('M22 44h8', '#dfe8ee', 2)}${vlak('M39 28h12q2 0 2 2v23H37V30q0-2 2-2z', '#1f2a33')}${vlak('M40 31h10v6H40z', '#8fb4cc', 0.8)}${lijn('M41 44h8', '#dfe8ee', 2)}${lijn('M58 34h15M58 34v4M66 34v4', '#aab4bc', 1.6)}${lijn('M58 46h13', R, 6)}${lijn('M61 42v-3h6v3', '#dfe8ee', 1.8)}${luik(82, 46, 21, 34)}${ladder(20, 126)}`,
    { baan: stil },
  ),
  AO: auto(
    STATION,
    '#8d99a3',
    stil,
    svg`${lijn('M30 23l-5-12', '#aab4bc', 1.6)}${lijn('M36 20.500h52', '#5d6b76', 2.4)}`,
    false,
  ),
  // Meet het ongeval op, met pionnen op de weg.
  VA: met(
    bus(
      W,
      politie,
      svg`${ruit(16, 38)}${vlak('M62 22h38v24H62z', W)}${vlak('M66 25h30v18H66z', '#0d151b')}${lijn('M70 39l8-9 6 5 8-7', '#ffae2b', 2)}`,
    ),
    svg`${meter(168)}${pion(190)}${pion(149)}`,
  ),
  // Twee ruiters, want het is altijd een groep.
  BB: svg`${schaduw(100, 88)}<g transform="translate(64 14) scale(.8)">${paard('#5c3a22', '#2a1c14')}</g><g transform="translate(-30 15) scale(.83)">${paard('#8d5a34', '#33231a')}</g>`,
  MA: auto(
    HOOG,
    G,
    ambulance,
    svg`${vlak('M98 47h38v10H98z', W)}${vlak('M115 48.500h4v2.500h2.500v3.500H119V56h-4v-1.500h-2.500V51h2.500z', R)}`,
  ),
  RA: auto(STATION, G, ambulance),
  MD: met(bus(G, ambulance, svg`${ruit(66, 30)}${kruis(26)}${lijn('M20 11.500h76', '#8fa0ac', 2)}`), brancard(172)),
  // De klep staat open: brancards, dekens en een opgerolde tent.
  GG: kast(
    G,
    svg`${vlak('M16 20H128V55H16z', '#2b3944')}${lijn('M16 21H128', '#dfe8ee', 2)}${[27, 35, 43, 51].map(
      (y) =>
        svg`${lijn(`M20 ${y}h50`, '#aab4bc', 1.6)}${vlak(`M23 ${y - 4.5}h44v3.700H23z`, '#f0b429')}${vlak(`M59 ${y - 4.5}h8v3.700h-8z`, '#f7fbff')}`,
    )}${lijn('M74 21V55', '#dfe8ee', 2)}${kist(79, 40, EHBO)}${kist(79, 25, EHBO)}<rect x="101" y="26" width="23" height="11" rx="5.500" fill="#dfe8ee" stroke="#0a1016" stroke-width=".8" />${lijn('M107 26v11M118 26v11', B, 2)}${lijn('M101 39.500h24', '#aab4bc', 1.6)}${vlak('M102 43h21v4h-21z', B)}${vlak('M102 47.500h21v3.500h-21z', '#e8eef2')}${vlak('M102 51.500h21v3.500h-21z', B)}`,
    { baan: ambulance },
  ),
  NT: met(
    bus(
      W,
      (y) => svg`${vlak(`M0 ${y}H200v6H0z`, R)}${vlak(`M0 ${y + 7.5}H200v2H0z`, '#6d7b86')}`,
      svg`${ruit(16, 38)}${ruit(62, 38)}`,
      { achter: false },
    ),
    svg`${tent(172)}${kist(154, 75, EHBO)}`,
  ),
  OG: auto(STATION, G, ambulance, svg`${vlak('M98 54h38v10H98z', R)}${lijn('M102 59h30', '#fff', 1.6)}`),
  IC: bus(G, ambulance, svg`${kruis(22, 22)}${lijn('M50 34h12l5-10 8 19 6-13 3 4h14', R, 2.8)}`, { hoog: true }),
  TA: bus(G, ambulance, svg`${ruit(66, 30)}${kruis(26)}${stoot}`, { r: 15 }),
  GB: touringcar(
    G,
    ambulance,
    svg`${kruis(16, 22)}${ruit(44, 28, 20, 24)}${ruit(76, 28, 20, 24)}${ruit(108, 24, 20, 24)}${ruit(140, 12, 20, 24)}`,
  ),
  PS: bus(
    W,
    (y) => svg`${vlak(`M0 ${y}H200V${y + 10}H0z`, '#3a9d8f')}${vlak(`M0 ${y + 11.4}H200v1.600H0z`, '#3a9d8f')}`,
    RUITEN,
    { achter: false },
  ),
  SH: losseBak(
    '#f3e9c0',
    svg`${lijn('M22 22V61M110 22V61', '#cdbf8b', 1.6)}${bel([
      [36, 50, 8],
      [52, 40, 7],
      [68, 50, 9],
      [85, 40, 7],
      [100, 50, 7],
    ])}`,
  ),
  // Zonder bak zie je de haakarm zelf liggen.
  HA: haak(
    R,
    svg`${vlak('M12 60H132v6H12z', '#4a5762')}${vlak('M12 60H132v1.800H12z', '#8fa0ac')}${vlak('M14 56h10v5H14zM40 57h6v4h-6z', '#1d2830')}${lijn('M30 56H118Q126 56 126 48V24Q126 17 119 17', '#0a1016', 10.5)}${lijn('M30 56H118Q126 56 126 48V24Q126 17 119 17', '#f0b429', 7.5)}${lijn('M30 54H117Q123.500 54 124 47V25', '#ffd97a', 1.4)}${lijn('M119 17q-8 0-8 6.500 0 4.500 5 4.500', '#0a1016', 6)}${lijn('M119 17q-8 0-8 6.500 0 4.500 5 4.500', '#cfd8df', 3.4)}<circle cx="30" cy="56" r="5.500" fill="#1d2830" /><circle cx="30" cy="56" r="2.400" fill="#cfd8df" />`,
  ),
  // Lagen slang, heen en weer gevouwen.
  BS: losseBak(
    R,
    svg`${vlak('M16 24H116V60H16z', '#1d2830')}${[18, 51, 84].map(
      (x) =>
        svg`${lijn(`M${x + 3} 57.500h24q3 0 3-2.600t-3-2.600h-21q-3 0-3-2.600t3-2.600h21q3 0 3-2.600t-3-2.600h-21q-3 0-3-2.600t3-2.600h21q3 0 3-2.600t-3-2.600h-21q-3 0-3-2.600t3-2.600h20`, '#efe2b8', 3.6)}${vlak(`M${x + 25} 26.500h6v5h-6z`, '#8fa0ac')}`,
    )}${lijn('M49.500 24V60M82.500 24V60', R, 2.6)}`,
  ),
  // Een pomp met een dikke slang, en de drijvende pomp die het water in gaat.
  BP: haak(
    R,
    svg`${vlak('M10 58H124v7H10z', '#33414d')}${vlak('M10 58H124v2H10z', '#8fa0ac')}${lijn('M12 58V20H60V58', '#f0b429', 3.4)}${vlak('M17 26H55V58H17z', '#dfe5e9')}${vlak('M17 26H55v4H17z', '#fff')}${lijn('M21 35h12M21 39h12M21 43h12M21 47h12', '#7f8d98', 1.6)}<circle cx="45" cy="42" r="7.500" fill="#1d2830" /><circle cx="45" cy="42" r="5" fill=${B} />${lijn('M45 38v8M41 42h8', '#dfe8ee', 1.6)}${lijn('M56 51H66Q74 51 74 43T82 35H96', '#0a1016', 9)}${lijn('M56 51H66Q74 51 74 43T82 35H96', '#3f7fd0', 6.4)}${vlak('M92 28h6v14h-6z', '#8fa0ac')}${vlak('M80 46H110Q118 46 118 51.500T110 57H80Q74 57 74 51.500T80 46z', '#ffa63d')}${vlak('M84 46h4v11h-4zM102 46h4v11h-4z', '#1d2830')}${vlak('M91 41h9v5h-9z', '#3a4853')}${lijn('M124 62H130V28H123', '#0a1016', 6)}${lijn('M124 62H130V28H123', '#f0b429', 3.6)}`,
  ),
  // Een open luik met een spreider en een schaar.
  BH: losseBak(
    R,
    svg`${luik(15, 28, 34)}${luik(89, 28, 34)}${vlak('M47 24H85V58H47z', '#1d2830')}${vlak('M50 30h12v7H50z', '#f0b429')}${lijn('M62 33.500h6M68 33.500 80 28M68 33.500 80 39', '#dfe8ee', 3.2)}${vlak('M50 45h12v7H50z', '#f0b429')}${lijn('M62 48.500h5M67 46q7-4 13 1M67 51q7 4 13-1', '#dfe8ee', 2.8)}`,
  ),
  // Een rek vol luchtflessen.
  BA: losseBak(
    '#e8eef2',
    svg`${vlak('M16 24H116V60H16z', '#22303a')}${Array.from({ length: 9 }, (_, i) => {
      const x = 19 + i * 10.8;
      return svg`${vlak(`M${x} 34q0-4 4-4t4 4V56H${x}z`, '#ffd43b')}${vlak(`M${x} 41h8v4h-8z`, '#1d2830')}${vlak(`M${x + 2.6} 26h2.800v4h-2.800z`, '#cfd8df')}${lijn(`M${x + 1.8} 35V55`, '#fff', 1, 0.7)}`;
    })}${lijn('M16 48.500H116', '#8fa0ac', 1.8)}${vlak('M16 56H116v4H16z', '#5d6b76')}`,
  ),
  // Ramen, een deur met trap en een schotel op het dak.
  BC: losseBak(
    W,
    svg`${vlak('M10 48H122v6H10z', R)}${vlak('M10 55.500H122v2H10z', B)}${ruit(16, 30, 26, 16)}${vlak('M52 25H70V61H52z', '#cfd8df')}${ruit(55, 12, 28, 14)}${lijn('M67 45v5', '#3a4853', 2)}${ruit(76, 38, 26, 16)}${lijn('M26 18V2', '#cfd8df', 2.2)}${lijn('M22 5h8M23.500 9h5', '#cfd8df', 1.6)}${lijn('M98 18v-7', '#8fa0ac', 3)}${vlak('M86 3Q90 15 106 14z', '#dfe8ee')}${lijn('M97 9l5-6', '#8fa0ac', 1.6)}`,
  ),
  // Een vlam op de deur, en een windmeter op het dak.
  LN: auto(
    HOOG,
    R,
    brand,
    svg`${vlak('M98 46h38v12H98z', W)}${vlam(107, 56.5, 0.62)}${vlam(117, 56.5, 0.62)}${vlam(127, 56.5, 0.62)}${lijn('M44 15V0', '#cfd8df', 2)}${lijn('M36 0h16', '#cfd8df', 1.6)}<circle cx="36" cy="0" r="3" fill=${O} /><circle cx="52" cy="0" r="3" fill=${O} />${stoot}`,
  ),
  HC: met(
    bus(R, brand, svg`${ruit(16, 38)}${ruit(62, 38)}${lijn('M18 11h78M26 11V7M88 11V7', '#5d6b76', 2)}`, {
      achter: false,
    }),
    svg`${schep(164)}${hark(181)}${vlam(152, 88, 0.9)}`,
  ),
  // Hoog op grove banden, met scheppen, een rol slang en motorzagen achter het open luik.
  NV: kast(R, svg`${vlak('M15 21H129V55H15z', '#1d2830')}${lijn('M15 22.500H129', '#8fa0ac', 3)}${gerei}`, {
    r: 15.5,
    til: 5,
    grof: true,
  }),
  BN: losseBak(
    '#c9d2d8',
    svg`${vlak('M15 23H117V60H15z', '#1d2830')}<g transform="translate(-1 3) scale(.93 1)">${gerei}</g>`,
  ),
  // De zak met water hangt eronder, en laat los.
  BL: svg`<g transform="translate(18 -2) scale(.82)">${heli('#5b6b4a', '#47553a', svg`${vlak('M60 60H200V63H60z', '#8d9c78')}`, true)}</g>${lijn('M102 60V71M102 71 90 79M102 71 114 79', '#cfd8df', 1.8)}${vlak('M88 78h28l-4 14q-10 4-20 0z', O)}${vlak('M88 78h28v3.500H88z', '#fff', 0.45)}${lijn('M94 94v5M102 95v5M110 94v5', '#5aa7e8', 2.6)}`,
  // Het middelste luik staat open: stempels en een betonzaag.
  TH: kast(
    R,
    svg`${luik(15, 24)}${luik(77, 24)}${vlak('M42 24H74V55H42z', '#0d141a')}${lijn('M42 25.500H74', '#8fa0ac', 3)}${lijn('M47 29V53M53 29V53', '#f0b429', 3.6)}${lijn('M44.500 29h5M50.500 29h5M44.500 53h5M50.500 53h5', '#dfe8ee', 2)}<circle cx="65" cy="37" r="6.500" fill="#cfd8df" stroke="#5d6b76" stroke-width="1.200" stroke-dasharray="1.600 1.200" /><circle cx="65" cy="37" r="2" fill="#3a4853" />${vlak('M58 46h14v7H58z', O)}${vlak('M16 8.500H98v3H16zM16 12.500H98v3H16z', '#c98d4b')}${lijn('M30 8v8M84 8v8', '#3a4853', 2)}`,
    MAAT[67],
  ),
  HS: losseBak(
    R,
    svg`${vlak('M16 24H116V60H16z', '#1d2830')}${[27, 32.5, 38, 43.5].map((y) => vlak(`M20 ${y}H58v4.500H20z`, '#c98d4b'))}${lijn('M26 26V49M52 26V49', '#5d6b76', 1.6)}${vlak('M20 51H58v7H20z', O)}${lijn('M67 29V57M75 29V57M83 29V57', '#f0b429', 4)}${lijn('M64 29h6M72 29h6M80 29h6M64 57h6M72 57h6M80 57h6', '#dfe8ee', 2.2)}<circle cx="102" cy="37" r="9" fill="#cfd8df" stroke="#5d6b76" stroke-width="1.600" stroke-dasharray="2.200 1.600" /><circle cx="102" cy="37" r="3" fill="#3a4853" />${vlak('M92 49h20v8H92z', O)}`,
  ),
  UT: met(kast(R, svg`${luikenVan(67)}${ladder(20, 102)}`, MAAT[67]), puin(176, 0.85)),
  // Achter het open zeil: kisten, een lamp en een betonboor.
  UV: haak(
    R,
    svg`${vlak('M10 16H132V66H10z', '#c9b98d')}${lijn('M31 16V22M52 16V22M91 16V22M112 16V22', '#8f7f55', 1.6)}${vlak('M10 16H132v3.500H10z', '#fff', 0.35)}${vlak('M18 24H124V61H18z', '#1d2830')}${vlak('M22 45H42V60H22zM44 45H64V60H44zM33 29H53V44H33z', '#dfe5e9')}${vlak('M22 49H42v3H22zM44 49H64v3H44zM33 33H53v3H33z', R)}${lijn('M78 60V36', '#cfd8df', 2.4)}${vlak('M70 28H86v9H70z', '#ffe9a8')}${lijn('M73 32.500h10', '#fff', 2)}${vlak('M94 30h14q2 0 2 2v8q0 2-2 2H94z', O)}${lijn('M110 36H121', '#cfd8df', 3)}${lijn('M97 42v6h7', '#3a4853', 3)}${vlak('M92 51H120V60H92z', B)}`,
  ),
  UB: bus(
    R,
    brand,
    svg`${RUITEN}${lijn('M18 11h78M26 11V7M88 11V7', '#5d6b76', 2)}${vlak('M34 5.500h40v5.500H34z', '#dfe5e9')}`,
    {
      achter: false,
    },
  ),
  UM: motor(R, W),
  WI: auto(HOOG, G, weg, oranje(70, 6), false),
  WM: motor(G, R),
  // Een botswagen: het kussen hangt achteraan, het bord staat rechtop.
  WS: haak(
    G,
    svg`${vlak('M34 52H132V66H34z', '#f0b429')}${schuin(34, 126, 52, 8, R, 13, 6.5)}${lijn('M56 52V38M80 52V38', '#5d6b76', 3)}${pijlbord(51, 8)}${vlak('M2 44H32V70H2z', '#f0b429')}${schuin(2, 24, 44, 26, R, 14, 7)}<g transform="translate(6 -36)">${pion(98)}${pion(112)}</g>`,
    { kaal: true },
  ),
  BV: haak(
    '#1f7a5c',
    svg`${lading(20, 23, '#8d99a3')}${vlak('M8 60H132v6H8z', '#cfd8df')}${vlak('M8 60H132v1.800H8z', '#fff')}${lijn('M124 60V38', '#33414d', 5)}${lijn('M124 44 108 58', '#0a1016', 1.4)}`,
    { kaal: true },
  ),
  // Een giek met een haak, schuin naar achteren.
  BZ: haak(
    '#1f7a5c',
    svg`${vlak('M34 46H134V66H34z', '#1f7a5c')}${luik(84, 22, 16, 48)}${luik(109, 22, 16, 48)}${lijn('M78 48 18 8', '#0a1016', 12)}${lijn('M78 48 18 8', '#f0b429', 9)}${lijn('M52 31 24 12', '#ffd97a', 2)}${lijn('M58 50 50 32', '#cfd8df', 4)}${lijn('M17 9V34', '#0a1016', 1.6)}${lijn('M17 34q-4 0-4 4t4 4 4-3', '#0a1016', 3.4)}${lijn('M34 62H4V72', '#33414d', 5)}`,
    { kaal: true },
  ),
  UQ: quad(R, W),
  // De zijklep staat open: een toonbank met een pan soep, bekers en een luifel.
  VZ: bus(
    R,
    brand,
    svg`${vlak('M16 28H84V53H16z', '#2b3843')}${vlak('M16 28H84V32H16z', '#ffd9a0')}${vlak('M42 40H58V51H42z', '#cfd8df')}${lijn('M40 40H60M50 39V37', '#8fa0ac', 2.2)}${lijn('M45 34q-3-3 0-6M51 34q-3-3 0-6', '#fff', 1.6, 0.7)}${vlak('M22 44h7l-1 7h-5zM31 44h7l-1 7h-5zM66 44h7l-1 7h-5z', W)}${vlak('M12 51H88V55H12z', '#c98d4b')}${[0, 1, 2, 3, 4, 5].map((n) => vlak(`M${12 + n * 13} 19h13l-2 9h-13z`, n % 2 ? W : O))}`,
    { achter: false, hoog: true },
  ),
  BK: losseBak(
    R,
    svg`${vlak('M16 26H96V56H16z', '#2b3843')}${vlak('M16 26H96V30H16z', '#ffd9a0')}${vlak('M24 40H42V54H24z', '#cfd8df')}${lijn('M22 40H44M33 39V37', '#8fa0ac', 2.2)}${lijn('M28 35q-3-3 0-6M35 35q-3-3 0-6', '#fff', 1.6, 0.7)}${lijn('M52 45H90M56 45V55M86 45V55', '#c98d4b', 3)}${vlak('M58 36h7l-1 7h-5zM70 36h7l-1 7h-5z', W)}${luik(100, 18, 32, 25)}`,
  ),
  // Zonder zijwand, zodat je de rolcontainers ziet staan. Achter hangt de laadklep.
  LV: kast(
    R,
    svg`${vlak('M16 20H124V60H16z', '#22303b')}${[20, 55, 90].map(
      (x, n) =>
        svg`${vlak(`M${x} 27h30v27H${x}z`, [B, O, '#5aa777'][n])}${lijn(`M${x} 27h30v27H${x}zM${x + 10} 27v27M${x + 20} 27v27M${x} 40h30`, '#dfe5e9', 1.8)}<circle cx=${x + 6} cy="57" r="2.800" fill="#dfe5e9" /><circle cx=${x + 24} cy="57" r="2.800" fill="#dfe5e9" />`,
    )}${vlak('M4 66h14v4H4z', '#8fa0ac')}${lijn('M10 44V66', '#8fa0ac', 3)}`,
  ),
  EA: auto(HOOG, LEGER, leger, bom(117, 51, 0.85)),
  EB: bus(LEGER, leger, svg`${bom(40, 36, 1.1)}${tralies(62, 34)}`, { achter: false }),
  EV: kast(
    LEGER,
    svg`${vlak('M14 26H130V58H14z', '#4d5a30')}${[34, 54, 74, 94, 114].map((x) => lijn(`M${x} 26v32`, '#3c4726', 2.4))}${bom(72, 42, 1.25)}${lijn('M14 26H130', '#8b9a5c', 2.6)}`,
    { grof: true, til: 4, baan: leger },
  ),
  EH: met(bus(LEGER, leger, svg`${tralies(16, 38)}${ruit(62, 38)}`, { achter: false }), svg`${hond(152, 34, 0.95)}`),
  TV: bus(
    LEGER,
    leger,
    svg`${ruit(58, 34)}<circle cx="30" cy="33" r="13" fill=${G} /><circle cx="28" cy="31" r="5.500" fill="none" stroke="#1b242c" stroke-width="2.800" />${lijn('M32.500 35.500 38 41', '#1b242c', 3.4)}`,
    { achter: false },
  ),
  ER: met(bus(LEGER, leger, bom(44, 36, 1.1), { achter: false }), robot(164, 90)),
  EW: kast(
    LEGER,
    svg`${luik(16, 30)}${luik(50, 30)}${vlak('M86 26H126V58H86z', R)}${vlak('M86 26H93L126 52V58H119L86 32z', W)}${lijn('M86 26H126V58H86z', '#3c4726', 1.6)}`,
    { baan: leger },
  ),
  RG: auto(
    HOOG,
    O,
    (y) => svg`${vlak(`M0 ${y}H200v9H0z`, B)}${vlak(`M0 ${y + 9}H200v1.600H0z`, W)}`,
    svg`${boei(117, 52)}`,
  ),
  KV: kast(
    O,
    svg`${vlak('M16 26H60V54H16z', '#2b3944')}${vlak('M20 30H56V50H20z', '#46545f')}${boei(38, 40)}${luik(68, 26)}${luik(98, 26)}${lijn('M12 12H128', '#8fa0ac', 3)}`,
    { grof: true, til: 4, baan: (y) => svg`${vlak(`M0 ${y}H200v7H0z`, B)}` },
  ),
  RQ: svg`${quad(O, B)}<g transform="translate(0 2)">${vlak('M4 38Q0 33 8 32H62q6 0 6 3t-6 3z', W)}${lijn('M9 35.500H62', R, 1.6)}</g>`,
  RS: svg`${zeewater}<g transform="translate(0 11)">${redder(62, 18)}${redder(92, 18)}${lijn('M110 48V32h11', '#8fa0ac', 3.4)}${vlak('M8 40h14v20H8z', '#5a6873')}${vlak('M10 36h10v6H10z', W)}<path d="M18 52Q18 44 28 44H140Q170 42 186 34 184 62 156 68H32Q18 66 18 52z" fill=${O} />${lijn('M24 50H142Q166 48 182 41', '#fff', 2, 0.55)}${lijn('M26 62H154Q170 58 178 50', '#0a1016', 2.4, 0.45)}</g>`,
  RZ: svg`${zeewater}${lijn('M78 14V-3M66 4h24', '#cfd8df', 2.4)}${vlak('M62 48V18Q62 14 66 14H110Q114 14 116 18L128 48z', W)}${vlak('M68 20H84V34H68zM88 20H106L113 34H88z', RUIT)}${vlak('M62 40H125l2 5H62z', B)}<circle cx="78" cy="-2" r="3" fill="#2f7bff" />${lijn('M130 48V38H166', '#cfd8df', 2)}${romp('#1d3f73', O, svg`${lijn('M14 62H176', W, 2.4)}`)}${boei(40, 40)}`,
  KW: svg`${zeewater}${lijn('M84 6V-4M72 0h24M100 6V-2', '#cfd8df', 2.4)}${vlak('M40 48V28H66V10Q66 6 70 6H112Q116 6 119 10L136 48z', W)}${vlak('M72 12H88V25H72zM92 12H110L116 25H92z', RUIT)}${vlak('M46 34H62V42H46zM74 32H88V42H74zM94 32H108V42H94z', RUIT)}<circle cx="100" cy="-2" r="3" fill="#2f7bff" />${romp('#16335f', '#16335f', svg`${vlak('M112 50 126 50 112 76H98z', R)}${vlak('M130 50 138 50 124 76H116z', W)}${vlak('M142 50 150 50 138 76H128z', '#4aa3df')}`)}${lijn('M9 48H138L190 36', W, 2)}`,
  SR: heli(W, R, svg`${vlak('M60 58H200V63H60z', R)}${vlak('M60 64.500H200V67H60z', B)}`, true),
  UH: met(bus(R, brand, svg`${tralies(16, 38)}${ruit(62, 38)}`, { achter: false }), svg`${hond(152, 34, 0.95)}`),
  AG: auto(HOOG, R, brand, gevaar(79, 52, 0.8)),
  OW: haak(
    R,
    svg`${vlak('M10 20H132V66H10z', '#e8eef2')}${vlak('M10 20H132v4H10z', O)}${vlak('M20 30H62V66H20z', '#3a4853')}${lijn('M41 33v5M33 40h16', '#cfd8df', 2.4)}${lijn('M34 45v4M34 54v4M41 45v4M41 54v4M48 45v4M48 54v4', '#9fd0ff', 2.2)}${gevaar(98, 45, 1.2)}`,
  ),
  AD: haak(
    R,
    svg`${vlak('M10 20H132V66H10z', R)}${vlak('M16 26H126V60H16z', '#2b3944')}${[24, 40, 56, 72, 88, 104].map(
      (x) =>
        svg`<rect x=${x} y="33" width="11" height="25" rx="5" fill=${G} />${vlak(`M${x + 3} 29h5v5h-5z`, '#dfe8ee')}${lijn(`M${x + 3} 38v14`, '#fff', 1.4, 0.7)}`,
    )}${lijn('M16 60H126', '#8fa0ac', 2)}`,
  ),
  HO: auto(HOOG, R, brand, svg`${vlak('M98 47h38v10H98z', W)}${lijn('M102 50.300h30M102 53.700h30', R, 1.6)}`),
  CO: haak(
    R,
    svg`${vlak('M10 18H132V66H10z', R)}${vlak('M10 58H132v5H10z', W)}${ruit(18, 40, 26, 20)}${vlak('M66 24H86V66H66z', '#dfe5e9')}${ruit(70, 12, 28, 14)}${lijn('M81 48v5', '#3a4853', 2)}${ruit(94, 30, 26, 20)}${lijn('M24 18V-4M24 2l-7-5M24 2l7-5', '#cfd8df', 2)}${lijn('M108 18v-6', '#8fa0ac', 3)}${lijn('M98 8q10 9 20-2', '#dfe8ee', 3)}`,
  ),
  DB: bus(R, brand, RUITEN, { achter: false }),
  DI: auto(
    KLEIN,
    R,
    (y) => svg`${vlak(`M0 ${y + 1}H200v4H0z`, W)}${vlak(`M0 ${y + 6.4}H200v1.400H0z`, G)}`,
    svg``,
    false,
  ),
  // Een spreekballon op de deur.
  VL: auto(
    STATION,
    R,
    brand,
    svg`${vlak('M99 47h34q3 0 3 3v11q0 3-3 3h-20l-6 6v-6h-8q-3 0-3-3V50q0-3 3-3z', W)}${lijn('M102 52.500h28M102 57.500h20', R, 2)}`,
  ),
  // Geel met rood-witte blokken, en een vliegtuig op de deur.
  OL: auto(
    HOOG,
    G,
    (y) => svg`${vlak(`M0 ${y}H200v9H0z`, R)}${schuin(10, 196, y, 9, W, 14, 7)}`,
    svg`<g transform="translate(111 52)"><circle r="11.500" fill=${W} />${vlak('M9.500 0Q9.500-1.600 6-1.700H2L-3-8h-2.500L-3-1.700h-3.500L-8.500-4h-1.800l1 4-1 4h1.800l2-2.300H-3L-5.500 8H-3l5-6.300h4Q9.500 1.600 9.500 0z', B)}</g>`,
  ),
  OB: bus(R, brand, svg`${boei(36, 35)}${golf(62, 32, 3, W)}${golf(62, 42, 3, '#9fd0ff')}`, { achter: false }),
  KS: auto(SEDAN, M, marechaussee),
  KG: bus(M, marechaussee, RUITEN),
  KH: metHond(auto(STATION, M, marechaussee, rooster(21, 39, 28.5, 15.5))),
  KB: bus(M, marechaussee, svg`${tralies(16, 18)}${tralies(37, 18)}${tralies(62, 18)}${tralies(82, 18)}`),
  KA: auto(HOOG, '#33496b', stil, svg``, false),
};
/** Een aanhanger; de koppeling zit rechts. */
const hanger = (op: S, x = 84): S =>
  svg`${schaduw(98, 82)}${lijn('M130 74H184', '#8fa0ac', 4.5)}${lijn('M172 75V86', '#8fa0ac', 3)}<circle cx="187" cy="73" r="4" fill="#aab4bc" />${op}${wiel(x, 11)}`;
const AANHANGER: Record<Hang, S> = {
  DA: hanger(
    svg`${vlak('M24 32H146V76H24z', R)}${vlak('M24 62H146v5H24z', W)}${vlak('M32 38H84V58H32z', '#dfe5e9')}<circle cx="58" cy="48" r="8" fill=${B} /><circle cx="58" cy="48" r="3" fill="#dfe8ee" />${lijn('M92 54h16q10 0 10-9t9-5h9', '#efe2b8', 6)}`,
  ),
  MS: hanger(
    svg`${vlak('M24 62H146V76H24z', R)}${vlak('M40 34H110V62H40z', '#dfe5e9')}<circle cx="62" cy="48" r="9" fill="#3a4853" /><circle cx="62" cy="48" r="3.500" fill="#dfe8ee" />${lijn('M82 42h20M82 48h20M82 54h20', '#5d6b76', 2.2)}${vlak('M110 46h16v10h-16z', '#3a4853')}${vlak('M126 44h6v14h-6z', R)}`,
  ),
  BO: hanger(
    svg`${boot('translate(6 -4) scale(.9)')}${vlak('M24 66H150V74H24z', '#8fa0ac')}${lijn('M44 66l-6-6M128 66l6-6', '#8fa0ac', 3)}`,
  ),
  SA: hanger(
    svg`${vlak('M24 62H146V76H24z', R)}<rect x="30" y="28" width="106" height="36" rx="16" fill="#f3e9c0" />${bel([
      [52, 48, 7],
      [67, 41, 6],
      [82, 48, 8],
      [98, 41, 6],
      [113, 48, 6.5],
    ])}`,
  ),
  PA: hanger(
    svg`${lijf('trailer', 'M18 78V24Q18 14 28 14H124Q140 16 148 40L152 78Z', W, 11, 72, politie(54))}${ruit(28, 34)}${ruit(74, 34)}${vlak('M120 24H128Q135 28 139 44H120z', RUIT)}${naad('M68 17V72M114 17V72')}`,
  ),
};
const beeld = (t: S): S =>
  svg`<svg class="wagen" viewBox="0 0 200 100" width="64" height="32" aria-hidden="true">${t}</svg>`;
/** Foto's die niet laden. Daarvoor komt de tekening terug. */
const kapot = new Set<string>();
/** Koos het beheer een eigen foto en staan foto's aan, dan die, en anders de tekening. */
const plaatje = (k: Naamsleutel, t: S): S => {
  const id = plus().fotoAan ? regels().fotos?.[k] : undefined;
  return id && !kapot.has(id)
    ? html`<img class="wagen" src=${`/api/wagenfoto/${id}`} alt="" width="64" height="32" @error=${() => {
        kapot.add(id);
        ververs();
      }} />`
    : beeld(t);
};
export const tekenHang = (h: Hang): S => plaatje(`hang${h}`, AANHANGER[h]);
export const tekening = (r: Rol, type?: Uitvoering): S => plaatje(type ?? r, type ? SOORT[type] : TEKENING[r]);
