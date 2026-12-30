import { html, svg, type TemplateResult } from 'lit-html';
import type { Rol } from '../spel/eenheden';
import type { Hang } from '../spel/aanhanger';
import type { Uitvoering } from '../spel/uitvoering';
import type { Naamsleutel } from '../spel/namen';
import { regels } from '../spel/regels';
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

const CABINE = 'M136 78V22Q136 15 143 15H172Q180 15 183 22L190 44Q192 48 192 54V78Z',
  BAK = 'M8 78V21Q8 17 12 17H134V78Z';
const luik = (x: number, b: number, h = 31): S => {
  let d = '';
  for (let y = 28.5; y < 24 + h; y += 4.5) d += `M${x + 1} ${y}h${b - 2}`;
  return svg`<rect x=${x} y="24" width=${b} height=${h} rx="1.500" fill=${STAAL} />${lijn(d, '#7f8d98', 0.9)}<rect x=${x} y="24" width=${b} height=${h} rx="1.500" fill="none" stroke="#000" opacity=".35" />`;
};
/** De cabine van een vrachtwagen, met wielen en onderstel. */
const cabine = (k: string, baan: Baan, r: number, achter: number[]): S =>
  svg`${lijf('cabine', CABINE, k, 12, 73, baan(58))}${vlak('M140 22h17v24h-17zM161 22h11q4 0 5.500 4L184 46H161z', RUIT)}${vlak('M142 45l9-23h4l-9 23zM164 45l5-22 4 .500L168 45z', '#8fb4cc', 0.42)}${naad('M159 18v55M138.500 18v55')}${greep([151, 51], [173, 51])}<path d="M181 24h7q2 0 2 2v11q0 2-2 2h-4z" fill="#2b3944" stroke="#0a1016" stroke-width=".8" /><path d="M183 58h9v7h-8q-1-3-1-7z" fill="#f7fbff" stroke="#51616d" stroke-width=".8" />${balk(145, 7.5, 28)}${achter.map((x) => wiel(x, r))}${wiel(160, r)}`;
/** Een brandweerwagen met een vaste kast. */
const kast = (k: string, op: S, o: { baan?: Baan; r?: number; achter?: number[] } = {}): S =>
  svg`${schaduw()}${vlak('M8 72H190V80H8z', '#151d24')}${lijf('bak', BAK, k, 14, 73, (o.baan ?? brand)(58))}${lijn('M135 18v56', '#000', 2.2, 0.5)}${vlak('M8 60h4v9H8z', '#d3271c')}${op}${cabine(k, o.baan ?? brand, o.r ?? 13, o.achter ?? [36])}`;
/** Een vrachtwagen met een losse opbouw. */
const haak = (k: string, op: S, o: { baan?: Baan; achter?: number[] } = {}): S =>
  svg`${schaduw()}${vlak('M8 66H190V74H8z', '#26323c')}${vlak('M8 74H190V80H8z', '#151d24')}${vlak('M8 66h4v7H8z', '#d3271c')}${op}${cabine(k, o.baan ?? brand, 13, o.achter ?? [30, 60])}`;
const LUIKEN = svg`${luik(16, 34)}${luik(54, 34)}${luik(92, 34)}`,
  LADDER = svg`${lijn('M14 14.500h100M14 9.500h100', '#cfd8df', 1.5)}${lijn('M22 9.500v5M34 9.500v5M46 9.500v5M58 9.500v5M70 9.500v5M82 9.500v5M94 9.500v5M106 9.500v5M26 14.500V18M100 14.500V18', '#cfd8df', 1.2)}`,
  golf = (x: number, y: number, n: number, k: string): S => lijn(`M${x} ${y}q5-6 10 0${'t10 0'.repeat(n - 1)}`, k, 2.6),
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

const motor = (k: string, baan: string): S =>
  svg`${schaduw(103, 66)}${wiel(56, 15)}${wiel(150, 15)}${lijn('M56 73 84 62M150 73 134 34', '#8fa0ac', 4.5)}${vlak('M78 58h44l8 14q-6 8-20 8H90q-10 0-12-22z', '#2b343c')}${vlak('M96 62h18v12H96z', '#6d7b86')}${vlak('M88 78h-34v-4h34z', '#aab4bc')}${vlak('M62 50 98 48 112 38Q126 30 138 34L146 46Q148 56 138 62L112 64 98 58 66 57z', k)}${lijn('M72 53.500 100 53l14-7', baan, 4)}${lijn('M118 55l16-6', O, 3)}${vlak('M134 34 124 12q8 0 14 10l4 13z', '#8fb4cc', 0.75)}${vlak('M34 40h26q3 0 3 3v14q0 3-3 3H38q-4 0-4-4z', k)}${vlak('M34 47h29v5H34z', baan)}${flits(36, 34)}${flits(137, 28)}<path d="M143 44l6 3-2 7-6-2z" fill="#f7fbff" stroke="#51616d" stroke-width=".8" />${lijn('M88 45 106 52 100 70 110 72', '#1a232b', 9)}${vlak('M78 48Q74 30 86 20L100 21Q104 34 100 48z', '#e4ec3a')}${vlak('M77 38 102 36v4L77 42z', '#dfe8ee')}${lijn('M95 26 108 36 124 32', '#e4ec3a', 7)}${lijn('M122 32.500 127 32', '#1a232b', 6)}<circle cx="94" cy="11" r="9" fill="#f4f7f9" stroke="#8fa0ac" stroke-width=".8" />${vlak('M95 8h8.500q1 4-1 7H95z', RUIT)}`;
const heli = (k: string, k2: string, op: S): S =>
  svg`<ellipse cx="112" cy="92" rx="62" ry="3.500" fill="#000" opacity=".3" />${lijn('M88 72 82 86M138 72 142 86M68 86.500H160Q166 86.500 168 82', '#8fa0ac', 2.6)}<path d="M78 38 14 31V38L74 54z" fill=${k2} /><path d="M4 8H15L27 33 14 39z" fill=${k2} /><circle cx="15" cy="34" r="9" fill="#000" opacity=".28" />${lijn('M15 25v18M6 34h18', '#dfe8ee', 1.6)}${vlak('M88 20h36l8 8H80z', '#3a4853')}${lijn('M108 21v-8', '#8fa0ac', 4)}${lijn('M22 11.500 108 9 196 12.500', '#aab8c3', 2.6)}${vlak('M102 7h12v5h-12z', '#3a4853')}${lijf('heli', 'M70 40Q80 25 112 25H128Q158 26 176 50 182 61 170 68 158 74 118 74 84 73 70 54z', k, 23, 74, svg`${vlak('M60 20H200V34H60z', k2)}${op}`)}${vlak('M134 31Q156 34 170 52L166 57H134zM112 31H129V56H112z', RUIT)}${vlak('M118 55l8-23h4l-8 23zM145 56l3-21 5 2.500L151 56z', '#8fb4cc', 0.42)}${naad('M131.500 28V72M109 29V72')}${lijn('M92 24h-14', '#a8d2ff', 2)}${flits(120, 72)}`;
/** Een paard met ruiter, met het hoofd naar rechts. */
const paard = (k: string, donker: string): S =>
  svg`${vlak('M62 48Q50 50 46 66L40 78Q52 74 56 60z', donker)}${lijn('M74 58 70 72 73 86M134 58 138 72 134 86', donker, 6)}<path d="M60 50Q62 39 78 39H118Q130 38 138 26L146 12 150 6 153 12 166 24Q168 30 163 31L152 27Q152 44 142 56 134 64 118 62L88 61Q70 64 62 58z" fill=${k} />${lijn('M68 58 62 71 66 86M126 58 128 73 125 86', k, 7)}${vlak('M61 85h9v3.500H60zM121 85h9v3.500h-10zM69 85h8v3.500h-8zM130 85h8v3.500h-8z', '#1c1613')}${vlak('M120 40Q131 37 137 25L146 11 141 10Q130 18 126 30 123 36 114 39z', donker)}<circle cx="153" cy="17" r="1.500" fill="#120d0a" />${lijn('M156 27 160 17M152 26 146 13M155 25Q134 34 118 30', '#2a1c14', 1.5)}${vlak('M82 39H116L112 54H86z', B)}${vlak('M85 50h27.500l-1 4H86z', W)}${lijn('M98 36 108 46 104 60 110 62', '#1a232b', 7.5)}${vlak('M88 38Q86 22 95 14L107 15Q111 26 108 38z', '#e4ec3a')}${vlak('M88 28 109 27v4L88 32z', '#dfe8ee')}${lijn('M103 20 112 29 120 30', '#e4ec3a', 6)}<circle cx="102" cy="7" r="7" fill="#1c2c3a" />${vlak('M102 7h7.500q0 5-4 6.500l-4-.500z', '#d9a27c')}${vlak('M95 5.500h17v2.500H95z', '#0f1820')}`;
const boot = (m = ''): S =>
  svg`<g transform=${m}>${vlak('M14 50H140L184 40Q176 70 150 74H34Q16 72 14 50z', '#e2661a')}${vlak('M14 50H140L184 40 183 46 142 57H15z', '#2b3944')}${lijn('M20 62H168', W, 2.6)}${vlak('M74 50V30H100L112 50z', W)}${vlak('M80 34H98L106 46H80z', RUIT)}${vlak('M86 46 92 34h4L90 46z', '#8fb4cc', 0.42)}${lijn('M58 50V18M58 22H74', '#cfd8df', 2.4)}${flits(56, 14)}${vlak('M12 40h12v30H14z', '#1d2830')}${vlak('M10 38h16v9H10z', '#3a4853')}${lijn('M118 50V38H146L160 44', '#cfd8df', 2)}</g>`;
/** Een echte touringcar, voor veel mensen tegelijk. */
const touringcar = (k: string, baan: Baan, op: S): S =>
  svg`${schaduw()}${lijf('touringcar', 'M8 79V19Q8 12 15 12H178Q186 12 188 20L192 48V79Q192 81 189 81H11Q8 81 8 79Z', k, 10, 74.5, baan(55))}${vlak('M160 20H177Q181 20 182 24L186 46H160z', RUIT)}${vlak('M165 45l7-25h5l-7 25z', '#8fb4cc', 0.42)}${op}${naad('M156 16V74M136 16V74M136 48H156')}<path d="M184 24h7q2 0 2 2v12q0 2-2 2h-5z" fill="#2b3944" stroke="#0a1016" stroke-width=".8" /><path d="M183 58h9v7h-8q-1-3-1-7z" fill="#f7fbff" stroke="#51616d" stroke-width=".8" />${vlak('M8 56h4v12H8z', '#d3271c')}${balk(150, 4.5, 26)}${balk(14, 4.5, 18)}${wiel(40, 13)}${wiel(148, 13)}`;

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
  TS: kast(R, svg`${LUIKEN}${LADDER}`),
  HW: haak(
    R,
    svg`${vlak('M10 56H132V66H10z', R)}${vlak('M36 40h22l4 16H32z', '#dfe5e9')}<circle cx="47" cy="44" r="6" fill="#3a4853" />${lijn('M46 40 150 8M46 34 150 2', '#cfd8df', 2.6)}${lijn('M58 36.500v-6M74 31.500v-6M90 26.500v-6M106 21.700v-6M122 16.800v-6M138 12v-6', '#cfd8df', 1.6)}${vlak('M150-2h24v11h-24z', '#e8eef2')}${lijn('M150-2v-6h24v6M162-8v6', '#cfd8df', 1.6)}`,
    { achter: [38] },
  ),
  HV: kast(
    R,
    svg`${LUIKEN}${vlak('M20 11h14v6H20z', '#3a4853')}${lijn('M27 11 92 4 116 12', '#f0b429', 5)}${lijn('M116 13v4', '#cfd8df', 1.6)}`,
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
/** Wat er anders uitziet dan de gewone soort. */
const SOORT: Record<Uitvoering, S> = {
  SI: bus(R, brand, svg`${luik(16, 38, 24)}${luik(62, 38, 24)}`, { achter: false }),
  TT: kast(R, svg`${LUIKEN}${LADDER}${stoot}`, { r: 16, achter: [38] }),
  NB: kast('#c98a16', svg`${luik(16, 34)}${luik(54, 34)}${luik(92, 34)}${kanon(60, 17)}${stoot}`, {
    r: 16,
    achter: [38],
  }),
  CT: kast(
    '#9fbf1f',
    svg`${luik(16, 34)}${luik(54, 34)}${vlak('M94 28h34v22H94z', '#dfe5e9')}${golf(99, 41, 2, B)}${kanon(100, 17)}`,
    {
      r: 15,
      achter: [30, 66],
    },
  ),
  AL: haak(
    R,
    svg`${vlak('M10 48H132V66H10z', R)}${vlak('M10 58H132v5H10z', W)}${vlak('M22 28h22l4 20H18z', '#dfe5e9')}${lijn('M14 24H186M14 16H186M20 20H180', '#cfd8df', 2)}${lijn('M24 24v-8M38 24v-8M52 24v-8M66 24v-8M80 24v-8M94 24v-8M108 24v-8M122 24v-8M136 24v-8', '#cfd8df', 1.5)}`,
    { achter: [38] },
  ),
  WB: haak(
    R,
    svg`${vlak('M10 20H124V66H10z', '#cfd8df')}${lijn('M22 22V64M36 22V64M98 22V64M112 22V64', '#8fa0ac', 1.6)}${vlak('M10 20H124v4H10z', '#fff', 0.6)}${golf(47, 42, 4, B)}${golf(47, 51, 4, B)}${lijn('M124 62V30h8', '#f0b429', 3.4)}`,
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
    svg`${LUIKEN}${lijn('M118 17V-2', '#cfd8df', 3)}${vlak('M106-6h24v6h-24z', '#ffe9a8')}${lijn('M112-3h12', '#fff', 2.4)}${vlak('M20 11h60v6H20z', '#f0b429')}`,
  ),
  OR: kast(
    R,
    svg`${luik(16, 34)}${luik(54, 34)}${boei(110, 38)}<path d="M20 9H96L112 4Q108 17 96 17H28Q20 17 20 9z" fill="#e2661a" stroke=${RUIT} stroke-width=".8" />`,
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
  // Twee ruiters, want het is altijd een groep.
  BB: svg`${schaduw(100, 88)}<g transform="translate(64 14) scale(.8)">${paard('#5c3a22', '#2a1c14')}</g><g transform="translate(-30 15) scale(.83)">${paard('#8d5a34', '#33231a')}</g>`,
  MA: auto(
    HOOG,
    G,
    ambulance,
    svg`${vlak('M98 47h38v10H98z', W)}${vlak('M115 48.500h4v2.500h2.500v3.500H119V56h-4v-1.500h-2.500V51h2.500z', R)}`,
  ),
  RA: auto(STATION, G, ambulance),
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
  SH: haak(
    R,
    svg`${vlak('M10 20H124V66H10z', '#f3e9c0')}${lijn('M20 22V64M114 22V64', '#cdbf8b', 1.6)}${bel([
      [36, 50, 8],
      [52, 40, 7],
      [68, 50, 9],
      [85, 40, 7],
      [100, 50, 7],
    ])}${lijn('M124 62V30h8', '#f0b429', 3.4)}`,
  ),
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
/** Koos het beheer een eigen foto, dan die, en anders de tekening. */
const plaatje = (k: Naamsleutel, t: S): S => {
  const id = regels().fotos?.[k];
  return id && !kapot.has(id)
    ? html`<img class="wagen" src=${`/api/wagenfoto/${id}`} alt="" width="64" height="32" @error=${() => {
        kapot.add(id);
        ververs();
      }} />`
    : beeld(t);
};
export const tekenHang = (h: Hang): S => plaatje(`hang${h}`, AANHANGER[h]);
export const tekening = (r: Rol, type?: Uitvoering): S => plaatje(type ?? r, type ? SOORT[type] : TEKENING[r]);
