import type { Gemoed } from './meldingen';

/** Maakt van geschreven tekst wat iemand echt zou zeggen: cijfers, codes en afkortingen voluit. */
const EEN = [
    'nul',
    'een',
    'twee',
    'drie',
    'vier',
    'vijf',
    'zes',
    'zeven',
    'acht',
    'negen',
    'tien',
    'elf',
    'twaalf',
    'dertien',
    'veertien',
    'vijftien',
    'zestien',
    'zeventien',
    'achttien',
    'negentien',
  ],
  TIEN = ['', '', 'twintig', 'dertig', 'veertig', 'vijftig', 'zestig', 'zeventig', 'tachtig', 'negentig'];
export function getal(n: number): string {
  if (n < 20) return EEN[n];
  if (n < 100) {
    const e = n % 10,
      t = TIEN[Math.floor(n / 10)];
    return e ? `${EEN[e]}${e === 2 || e === 3 ? 'ën' : 'en'}${t}` : t;
  }
  if (n < 1000) {
    const h = Math.floor(n / 100),
      r = n % 100;
    return `${h > 1 ? EEN[h] : ''}honderd${r ? getal(r) : ''}`;
  }
  if (n >= 1100 && n < 10000 && n % 1000 >= 100) {
    const h = Math.floor(n / 100),
      r = n % 100;
    return `${getal(h)}honderd${r ? ` ${getal(r)}` : ''}`;
  }
  if (n < 1e6) {
    const d = Math.floor(n / 1000),
      r = n % 1000;
    return `${d > 1 ? getal(d) : ''}duizend${r ? ` ${getal(r)}` : ''}`;
  }
  return String(n)
    .split('')
    .map((c) => EEN[Number(c)])
    .join(' ');
}
const los = (s: string): string =>
  s
    .split('')
    .map((c) => (/\d/.test(c) ? EEN[Number(c)] : c))
    .join(' ');
/** Roepnaam van een voertuig, zoals op de porto. */
const ROEP: Record<string, string> = {
  AMB: 'ambulance',
  RR: 'rapid responder',
  ZA: 'zorgambulance',
  MMT: 'lifeliner',
  TS: 'tankautospuit',
  TSK: 'tankautospuit',
  TSG: 'tankautospuit',
  TST: 'terreinspuit',
  TSTK: 'terreinspuit',
  TSTG: 'terreinspuit',
  NB: 'natuurbrand',
  NBK: 'natuurbrand',
  NBG: 'natuurbrand',
  CT: 'crashtender',
  CTK: 'crashtender',
  CTG: 'crashtender',
  RV: 'redvoertuig',
  HV: 'hulpverlening',
  WO: 'waterongevallen',
  OVDB: 'officier brandweer',
  OVD: 'officier van dienst',
  PO: 'politie',
  NH: 'politie',
  VK: 'verkeer',
  HG: 'hondengeleider',
  ME: 'mobiele eenheid',
  AT: 'arrestatieteam',
  HEP: 'politiehelikopter',
  WT: 'watertank',
  RB: 'reddingsboot',
  SB: 'schuimblusser',
  GS: 'verkenner',
  AGS: 'adviseur gevaarlijke stoffen',
  ADB: 'adembescherming',
  HOVD: 'hoofdofficier van dienst',
  CVT: 'commandovoertuig',
  DBS: 'dienstbus',
  DAB: 'dienstauto brandweer',
  VLB: 'voorlichter',
  OVV: 'officier vliegveld',
  OPR: 'oppervlakteredding',
};
export function uitspraak(tekst: string): string {
  return tekst
    .normalize('NFC')
    .replace(/\b112\b/g, 'een een twee')
    .replace(
      /\b([A-Z]{2,5}) (\d{2})-(\d{2})\b/g,
      (_, k: string, a: string, b: string) => `${ROEP[k] ?? los(k)} ${los(a)}, ${los(b)}`,
    )
    .replace(/\b(\d{2})-(\d{3,4})\b/g, (_, a: string, b: string) => `${getal(Number(a))}, ${los(b)}`)
    .replace(
      /\b([01]?\d|2[0-3]):([0-5]\d)\b/g,
      (_, u: string, m: string) => `${getal(Number(u))} uur${Number(m) ? ` ${getal(Number(m))}` : ''}`,
    )
    .replace(/€ ?([\d.]+)/g, (_, b: string) => `${getal(Number(b.replace(/\./g, '')))} euro`)
    .replace(/\b([ANS])(\d{1,3})\b/g, (_, w: string, n: string) => `${w} ${getal(Number(n))}`)
    .replace(/\bP([123])\b/g, (_, n: string) => `prio ${EEN[Number(n)]}`)
    .replace(/\bT([1234])\b/g, (_, n: string) => `T ${EEN[Number(n)]}`)
    .replace(/(\d),(\d)/g, (_, a: string, b: string) => `${a} komma ${b}`)
    .replace(/\bca\.\s?/g, 'ongeveer ')
    .replace(/±\s?/g, 'ongeveer ')
    .replace(/\bkm\/u\b/g, 'kilometer per uur')
    .replace(/\bkm\b/g, 'kilometer')
    .replace(/(\d) ?m\b/g, '$1 meter')
    .replace(/\bmin\b\.?/g, 'minuten')
    .replace(/%/g, ' procent')
    .replace(/&/g, ' en ')
    .replace(/\bGRIP\b/g, 'grip')
    .replace(/\bAED\b/g, 'A E D')
    .replace(/\bEHBO\b/g, 'E H B O')
    .replace(/\bNL-Alert\b/g, 'N L alert')
    .replace(
      /\bOvD-?([BPG])?\b/g,
      (_, l?: string) =>
        `officier van dienst${l === 'B' ? ' brandweer' : l === 'P' ? ' politie' : l === 'G' ? ' geneeskundig' : ''}`,
    )
    .replace(/\bMMT\b/g, 'M M T')
    .replace(/\b(\d{1,3})\.(\d{3})\b/g, '$1$2')
    .replace(/(\d+)([a-z])\b/g, (_, n: string, l: string) => `${getal(Number(n))} ${l.toUpperCase()}`)
    .replace(/\d+/g, (n) => (n.length > 6 || (n.length > 1 && n[0] === '0') ? los(n) : getal(Number(n))))
    .replace(/\s+/g, ' ')
    .trim();
}
/** Hoe iemand praat in deze stemming: tempo, toonhoogte en hoe hard. */
export const TOON: Record<Gemoed, { tempo: number; toon: number; hard: number }> = {
  paniek: { tempo: 1.22, toon: 1.035, hard: 1.15 },
  bang: { tempo: 1.04, toon: 1.015, hard: 0.85 },
  boos: { tempo: 1.14, toon: 1.01, hard: 1.2 },
  kalm: { tempo: 1.05, toon: 1, hard: 1 },
  fluister: { tempo: 0.98, toon: 1, hard: 0.4 },
  verward: { tempo: 0.9, toon: 0.985, hard: 0.95 },
  gehaast: { tempo: 1.2, toon: 1.01, hard: 1.05 },
};
const kies = (zaad: number, i: number): number => {
    const x = Math.sin(zaad * 12.9898 + i * 78.233) * 43758.5453;
    return x - Math.floor(x);
  },
  som = (t: string): number => {
    let h = 7;
    for (const c of t) h = (h * 31 + c.charCodeAt(0)) % 99991;
    return h;
  };
/** Voegt kleine haperingen, zuchten en adem toe die je wel hoort maar niet leest. Dezelfde zin klinkt altijd gelijk. */
export function menselijk(tekst: string, g: Gemoed): string {
  const z = som(tekst),
    k = kies(z, 1);
  let t = uitspraak(tekst);
  const kort = t.length < 14,
    eh = !/^(ja|nee|eh|oh|help|hallo|kom|au)\b/i.test(t) && !kort;
  if (g === 'paniek' || g === 'gehaast') {
    t = t.replace(/\.(?=\s|$)/g, (m, i: number) => (kies(z, i) < 0.55 ? '!' : m));
    if (g === 'paniek') {
      let n = 0;
      t = t.replace(/([.!?]) (?=\S)/g, (m, p: string) => (n++ % 2 === 0 ? `${p} <breath> ` : m));
    }
  }
  if (eh && ((g === 'verward' && k < 0.6) || (g === 'bang' && k < 0.35) || (g === 'kalm' && k < 0.14)))
    t = `Eh, ${t[0].toLowerCase()}${t.slice(1)}`;
  if (g === 'boos' && k < 0.3 && !kort) t = `<sigh> ${t}`;
  if (g === 'verward') t = t.replace(/, /, '... ');
  return t;
}
/** Knipt een lange tekst in stukken, zodat de eerste zin al klinkt terwijl de rest nog wordt gemaakt. */
export function stukken(t: string): string[] {
  const uit: string[] = [];
  for (const z of t.match(/[^.!?]+(?:[.!?]+|$)/g) ?? [t]) {
    const s = z.trim();
    if (!s) continue;
    const l = uit[uit.length - 1];
    if (l && (l.replace(/<\w+>/g, '').length < 22 || s.replace(/<\w+>/g, '').length < 9) && l.length + s.length < 150)
      uit[uit.length - 1] = `${l} ${s}`;
    else uit.push(s);
  }
  return uit;
}
/** Kiest een vaste stem bij een persoon. Tien opgenomen stemmen, en mengsels daarvan, geven honderden verschillende mensen. */
export interface Stem {
  a: number;
  b: number;
  f: number;
  toon: number;
}
export function kiesStem(vrouw: boolean, oud: number, wie: string): Stem {
  // Van hoog naar laag: jongere mensen krijgen vaker een hogere stem.
  const z = som(wie),
    rij = vrouw ? [3, 1, 0, 4, 2] : [5, 8, 7, 6, 9],
    midden = Math.max(0, Math.min(1, (oud - 16) / 60)) * 4,
    i = Math.max(0, Math.min(4, Math.round(midden + (kies(z, 2) - 0.5) * 2.4))),
    j = kies(z, 3) < 0.5 ? Math.max(0, i - 1) : Math.min(4, i + 1);
  return {
    a: rij[i],
    b: rij[j],
    f: Math.round(kies(z, 4) * 35) / 100,
    toon: Math.round((0.975 + kies(z, 5) * 0.05 + (oud < 16 ? 0.13 : oud < 21 ? 0.03 : 0)) * 1000) / 1000,
  };
}
