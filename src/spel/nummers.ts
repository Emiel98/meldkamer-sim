import { afstandM, type LL } from './gebied';
import { EXTERN, EXTERNEN, type ExternId } from './zorg';

/* Telefoonnummers in het spel. Alle nummers van mensen zijn verzonnen en kunnen niet bestaan: na 06 of het netnummer komt altijd een 0, en zo begint in Nederland geen abonneenummer. */
const NET: [string, number, number][] = [
  ['010', 4.48, 51.92],
  ['020', 4.9, 52.37],
  ['070', 4.3, 52.08],
  ['030', 5.12, 52.09],
  ['040', 5.47, 51.44],
  ['013', 5.08, 51.56],
  ['050', 6.57, 53.22],
  ['036', 5.22, 52.37],
  ['076', 4.77, 51.59],
  ['024', 5.86, 51.84],
  ['026', 5.91, 51.98],
  ['053', 6.89, 52.22],
  ['055', 5.96, 52.21],
  ['073', 5.31, 51.69],
  ['023', 4.64, 52.38],
  ['033', 5.39, 52.16],
  ['038', 6.09, 52.51],
  ['045', 5.98, 50.89],
  ['043', 5.69, 50.85],
  ['046', 5.86, 51],
  ['058', 5.8, 53.2],
  ['071', 4.49, 52.16],
  ['072', 4.75, 52.63],
  ['074', 6.79, 52.27],
  ['075', 4.82, 52.44],
  ['077', 6.17, 51.37],
  ['078', 4.67, 51.81],
  ['079', 4.49, 52.06],
  ['015', 4.36, 52.01],
  ['035', 5.17, 52.22],
  ['0481', 5.85, 51.92],
  ['0488', 5.66, 51.92],
  ['0316', 6.09, 51.93],
  ['0314', 6.29, 51.96],
  ['0315', 6.46, 51.87],
  ['0313', 6.08, 52.06],
  ['0317', 5.66, 51.97],
  ['0318', 5.6, 52.03],
  ['0342', 5.62, 52.15],
  ['0341', 5.62, 52.34],
  ['0578', 5.99, 52.35],
  ['0570', 6.16, 52.25],
  ['0575', 6.2, 52.14],
  ['0544', 6.62, 51.97],
  ['0543', 6.72, 51.97],
  ['0573', 6.41, 52.16],
  ['0546', 6.66, 52.36],
  ['0541', 6.93, 52.31],
  ['0523', 6.62, 52.58],
  ['0528', 6.48, 52.72],
  ['0591', 6.9, 52.78],
  ['0592', 6.56, 52.99],
  ['0521', 6.12, 52.79],
  ['0527', 5.75, 52.71],
  ['0320', 5.47, 52.51],
  ['0321', 5.72, 52.53],
  ['0525', 5.83, 52.45],
  ['0515', 5.66, 53.03],
  ['0513', 5.92, 52.96],
  ['0512', 6.1, 53.11],
  ['0511', 6, 53.31],
  ['0517', 5.54, 53.18],
  ['0519', 5.77, 53.45],
  ['0594', 6.38, 53.19],
  ['0595', 6.52, 53.33],
  ['0596', 6.86, 53.33],
  ['0597', 7.04, 53.14],
  ['0598', 6.75, 53.1],
  ['0599', 6.95, 52.99],
  ['0222', 4.8, 53.05],
  ['0223', 4.76, 52.95],
  ['0224', 4.85, 52.79],
  ['0226', 4.92, 52.7],
  ['0227', 5.03, 52.77],
  ['0228', 5.29, 52.7],
  ['0229', 5.06, 52.64],
  ['0251', 4.66, 52.48],
  ['0255', 4.62, 52.46],
  ['0297', 4.83, 52.24],
  ['0294', 5.04, 52.31],
  ['0299', 5.04, 52.5],
  ['0252', 4.55, 52.26],
  ['0172', 4.66, 52.13],
  ['0182', 4.71, 52.01],
  ['0174', 4.21, 51.99],
  ['0180', 4.6, 51.86],
  ['0181', 4.2, 51.85],
  ['0187', 4.05, 51.77],
  ['0186', 4.44, 51.79],
  ['0184', 4.8, 51.83],
  ['0183', 4.97, 51.83],
  ['0345', 5.22, 51.95],
  ['0344', 5.43, 51.89],
  ['0348', 4.88, 52.09],
  ['0346', 5.03, 52.14],
  ['0343', 5.43, 52.02],
  ['0118', 3.61, 51.5],
  ['0113', 3.89, 51.5],
  ['0115', 3.83, 51.33],
  ['0117', 3.45, 51.34],
  ['0114', 4.05, 51.28],
  ['0111', 3.92, 51.65],
  ['0164', 4.29, 51.5],
  ['0165', 4.46, 51.53],
  ['0167', 4.33, 51.6],
  ['0168', 4.6, 51.68],
  ['0162', 4.86, 51.64],
  ['0161', 4.93, 51.57],
  ['0416', 5.07, 51.68],
  ['0411', 5.33, 51.58],
  ['0412', 5.52, 51.77],
  ['0413', 5.62, 51.62],
  ['0418', 5.25, 51.81],
  ['0485', 5.88, 51.7],
  ['0486', 5.75, 51.76],
  ['0487', 5.6, 51.86],
  ['0478', 5.97, 51.53],
  ['0492', 5.66, 51.48],
  ['0493', 5.79, 51.42],
  ['0495', 5.7, 51.25],
  ['0475', 5.99, 51.19],
  ['0497', 5.39, 51.3],
  ['0499', 5.5, 51.51],
  ['0562', 5.2, 53.38],
];
const tel = (t: string): number => {
  let h = 2166136261;
  for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h ^= h >>> 15;
  h = Math.imul(h, 2246822519);
  return (h ^ (h >>> 13)) >>> 0;
};
const cijfers = (n: number, aantal: number): string => String(n % 10 ** aantal).padStart(aantal, '0');
/** Netnummer van de streek. */
export const netnummer = (ll: LL): string =>
  NET.reduce((a, b) => (afstandM([b[1], b[2]], ll) < afstandM([a[1], a[2]], ll) ? b : a))[0];
export const mobiel = (wie: string): string => {
  const c = `0${cijfers(tel(wie), 7)}`;
  return `06 ${c.slice(0, 2)} ${c.slice(2, 4)} ${c.slice(4, 6)} ${c.slice(6)}`;
};
export const vastNummer = (wie: string, ll: LL): string => {
  const net = netnummer(ll),
    c = `0${cijfers(tel(wie), 9 - net.length)}`;
  return net.length === 3
    ? `${net} ${c.slice(0, 3)} ${c.slice(3, 5)} ${c.slice(5)}`
    : `${net} ${c.slice(0, 2)} ${c.slice(2, 4)} ${c.slice(4)}`;
};
/** Alleen de cijfers, om te vergelijken wat er is ingetoetst. */
export const kaal = (t: string): string => t.replace(/\D/g, '').replace(/^(0031|31(?=\d{9}$))/, '0');

/* ---------- Snelkiesnummers ---------- */
export interface Snel {
  /** 1 tot en met 99 */ toets: number;
  wie: ExternId;
  naam: string;
  nr: string;
}
export const MAXSNEL = 20;
export const STANDAARDSNEL: Snel[] = EXTERNEN.map((wie, i) => ({
  toets: i + 1,
  wie,
  naam: EXTERN[wie].naam,
  nr: `088 0${i + 1}0 01 ${String(12 + i * 11)}`,
}));
const net = (v: unknown, max: number): string =>
  typeof v === 'string'
    ? v
        .normalize('NFC')
        .replace(/[\p{Cc}\p{Cf}<>]/gu, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, max)
    : '';
/** Controleert de lijst die een speler maakte. */
export function keurSnel(ruw: unknown): { lijst: Snel[] } | { fout: string } {
  if (!Array.isArray(ruw) || !ruw.length) return { fout: 'Zet minstens één nummer in je lijst.' };
  if (ruw.length > MAXSNEL) return { fout: `Er passen ${MAXSNEL} nummers in je lijst.` };
  const lijst: Snel[] = [],
    al = new Set<number>();
  for (const x of ruw as Partial<Snel>[]) {
    const toets = Number(x?.toets),
      naam = net(x?.naam, 32),
      nr = net(x?.nr, 20);
    if (!Number.isInteger(toets) || toets < 1 || toets > 99)
      return { fout: 'Een sneltoets is een getal van 1 tot en met 99.' };
    if (al.has(toets)) return { fout: `Sneltoets ${toets} staat er twee keer in.` };
    if (!Object.hasOwn(EXTERN, String(x?.wie))) return { fout: 'Kies bij elk nummer wat voor instantie het is.' };
    if (naam.length < 2) return { fout: `Geef sneltoets ${toets} een naam.` };
    if (!/^[+\d][\d\s().-]*$/.test(nr) || kaal(nr).length < 3)
      return { fout: `Het nummer bij ${naam} klopt niet. Gebruik alleen cijfers.` };
    if (/^(112|0900\s*8844)$/.test(nr.trim())) return { fout: 'Dat nummer is van jullie zelf.' };
    al.add(toets);
    lijst.push({ toets, wie: x!.wie as ExternId, naam, nr });
  }
  return { lijst: lijst.sort((a, b) => a.toets - b.toets) };
}
const goed = new WeakMap<object, Snel[]>();
/** De lijst van deze dienst. Een stand van een ander toestel wordt eerst nagekeken. */
export function snelVan(k: { snel?: Snel[] } | undefined): Snel[] {
  const l = k?.snel;
  if (!Array.isArray(l)) return STANDAARDSNEL;
  let u = goed.get(l);
  if (!u) {
    const r = keurSnel(l);
    goed.set(l, (u = 'lijst' in r ? r.lijst : STANDAARDSNEL));
  }
  return u;
}
