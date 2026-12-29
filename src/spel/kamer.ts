import type { Ronde } from './ronde';
import type { Snel } from './nummers';
import { isAard, isNr, plekken as nuPlekken, PLEKKEN, zetPlekken, type LL, type Plek } from './gebied';
import { isNodigrol, ROL, ROLDIENST, VLOOT, zetVloot, type Rol, type Nodigrol, type Vast } from './eenheden';
import { CATS, SOORTEN, zetInzet, type Cat, type Inzet, type SoortId } from './meldingen';
import { AFD, BEDDEN, type Afd, type Bedden } from './zorg';

/** Een blok: zoveel meldingen van een soort, verdeeld van dit uur tot het volgende blok of middernacht. */
export interface Blok {
  cat: Cat;
  uur: number;
  aantal: number;
}
export type Belasting = Blok[];
export interface Opties {
  /** eenheden vragen eerst om spraak */ spraak: boolean;
  /** wie kiest het ziekenhuis */ zorg: 'auto' | 'samen' | 'zelf';
  /** eenheden vragen of ze uit dienst mogen */ uitmelden: boolean;
  /** eenheden bij het ziekenhuis ook voorstellen */ azMee: boolean;
  /** eenheden buiten dienst ook voorstellen */ buitenMee: boolean;
  /** een alarmering kan mislukken */ pager: boolean;
  /** kans in procent dat een eenheid uit zichzelf iets meldt */ meldt: number;
  /** ziekenhuizen beginnen al deels bezet */ vol: boolean;
  /** rijtijd in procent, hoger is langzamer */ rijtijd: number;
  /** drukte in het weekend in procent */ weekend: number;
  /** het echte weer telt mee */ weer: boolean;
}
export const OPTIES: Opties = {
  spraak: true,
  zorg: 'samen',
  uitmelden: true,
  azMee: false,
  buitenMee: false,
  pager: true,
  meldt: 100,
  vol: true,
  rijtijd: 100,
  weekend: 100,
  weer: true,
};
const PER_UUR: Record<'rustig' | 'normaal' | 'druk', Record<Cat, number>> = {
  rustig: { am: 3.6, po: 2.8, br: 1.2, vervoer: 1.6, oms: 0.4, overig: 0.8, arrest: 0.8, instantie: 0.8 },
  normaal: { am: 5.4, po: 4.2, br: 2, vervoer: 2.4, oms: 0.6, overig: 1.4, arrest: 1.2, instantie: 1.4 },
  druk: { am: 9, po: 7, br: 3.4, vervoer: 3.6, oms: 1, overig: 2.4, arrest: 2, instantie: 2.4 },
};
const VORM: Record<Cat, [number, number, number, number]> = {
  am: [0.7, 1, 1.1, 1.2],
  po: [0.9, 0.7, 1, 1.4],
  br: [0.6, 0.9, 1.1, 1.4],
  vervoer: [0.1, 1.5, 1.5, 0.9],
  oms: [0.6, 1.2, 1.2, 1],
  overig: [0.5, 1, 1.2, 1.3],
  arrest: [0.2, 1.4, 1.4, 1],
  instantie: [0.4, 1.2, 1.4, 1],
};
export const drukteNaar = (d: 'rustig' | 'normaal' | 'druk'): Belasting =>
  CATS.flatMap((cat) =>
    [0, 6, 12, 18].map((uur, k) => ({
      cat,
      uur,
      aantal: Math.max(cat === 'vervoer' && !k ? 0 : 1, Math.round(PER_UUR[d][cat] * VORM[cat][k] * 6)),
    })),
  );
/** Verwacht aantal meldingen in dit uur. */
export function perUur(b: Belasting, cat: Cat, uur: number): number {
  const l = b.filter((x) => x.cat === cat).sort((x, y) => x.uur - y.uur),
    i = l.findLastIndex((x) => x.uur <= uur);
  if (i < 0) return 0;
  const tot = l[i + 1]?.uur ?? 24;
  return l[i].aantal / Math.max(1, tot - l[i].uur);
}

export interface Kamer {
  id: string;
  naam: string;
  uitleg: string;
  midden: LL;
  plekken: Plek[];
  eenheden: Vast[];
  inzet: Inzet;
  bedden: Bedden;
  belasting: Belasting;
  opties: Partial<Opties>;
  /** het korps heeft een eigen drone met een piloot */ drone?: true;
  /** eigen snelkiesnummers van het korps */ snel?: Snel[];
  /** eigen surveillanceroutes van het korps */ rondes?: Ronde[];
  /** voor welke meldkamer van het korps deze dienst is, als het er meer heeft */ mk?: number;
}
export const STANDAARD: Kamer = {
  id: 'gelderland',
  naam: 'Arnhem, Nijmegen en de Betuwe',
  uitleg: 'De vaste meldkamer van dit spel.',
  midden: [5.865, 51.915],
  plekken: PLEKKEN,
  eenheden: VLOOT,
  inzet: {},
  bedden: BEDDEN,
  belasting: drukteNaar('normaal'),
  opties: {},
};
let nu: Kamer = STANDAARD;
/** Zet de meldkamer klaar waarmee alles rekent. */
export function gebruik(k?: Kamer): void {
  const x = k ?? STANDAARD;
  if (x === nu && nuPlekken() === x.plekken) return;
  nu = x;
  zetPlekken(x.plekken);
  zetVloot(x.eenheden);
  zetInzet(x.inzet);
}
export const kamerNu = (): Kamer => nu;

const tekst = (v: unknown, n: number): string =>
  typeof v === 'string'
    ? v
        .normalize('NFC')
        .replace(/[\p{C}<>]/gu, '')
        .trim()
        .slice(0, n)
    : '';
const getal = (v: unknown, a: number, b: number): number | null => {
  const x = Number(v);
  return v !== null && v !== '' && Number.isFinite(x) ? Math.max(a, Math.min(b, x)) : null;
};
const IDOK = /^[\w -]{1,24}$/;
const metNrs = (v: unknown): { nrs?: string[] } => {
  const l = (Array.isArray(v) ? v : []).filter(isNr).slice(0, 8);
  return l.length ? { nrs: l } : {};
};
/** Controleert een eigen inzetvoorstel per soort melding. Een lege regel valt weg, dan geldt het gewone voorstel. */
export function keurInzet(ruw: unknown): Inzet {
  const inzet: Inzet = {};
  for (const [k, l] of Object.entries(ruw && typeof ruw === 'object' ? ruw : {}) as [SoortId, [Nodigrol, number][]][])
    if (Object.hasOwn(SOORTEN, k) && Array.isArray(l)) {
      const rij = l
        .slice(0, 10)
        .filter(
          (x, i, a) =>
            Array.isArray(x) && isNodigrol(x[0]) && a.findIndex((y) => Array.isArray(y) && y[0] === x[0]) === i,
        )
        .map((x) => [x[0], Math.round(getal(x[1], 1, 9) ?? 1)] as [Nodigrol, number]);
      if (rij.length) inzet[k] = rij;
    }
  return inzet;
}
/** Controleert een eigen meldkamer, op het scherm en op de server. */
export function keurKamer(ruw: unknown): { kamer: Kamer } | { fout: string } {
  const o = ruw as Partial<Kamer> | null;
  if (!o || typeof o !== 'object') return { fout: 'Dit is geen meldkamer.' };
  const naam = tekst(o.naam, 50);
  if (naam.length < 3) return { fout: 'Geef je meldkamer een naam van minstens drie letters.' };
  const plekken: Plek[] = [],
    ids = new Set<string>();
  for (const p of Array.isArray(o.plekken) ? o.plekken.slice(0, 120) : []) {
    const lon = getal(p?.ll?.[0], 3.2, 7.3),
      lat = getal(p?.ll?.[1], 50.7, 53.7),
      id = tekst(p?.id, 24),
      straat = tekst(p?.straat, 60),
      plaats = tekst(p?.plaats, 40),
      n = tekst(p?.naam, 40);
    if (
      lon === null ||
      lat === null ||
      !/^[\w-]{2,24}$/.test(id) ||
      ids.has(id) ||
      !straat ||
      !plaats ||
      !['adres', 'post', 'ziekenhuis', 'gevangenis'].includes(p.soort)
    )
      return { fout: 'Een van de plaatsen klopt niet. Alleen plaatsen in Nederland tellen mee.' };
    ids.add(id);
    plekken.push({
      id,
      straat,
      plaats,
      ll: [lon, lat],
      soort: p.soort,
      ...(n ? { naam: n } : {}),
      ...(p.soort === 'adres' && isAard(p.aard) ? { aard: p.aard } : {}),
      ...(p.politie === true && p.soort === 'post' ? { politie: true as const } : {}),
      ...(p.kmar === true && p.soort === 'post' ? { kmar: true as const } : {}),
      ...(p.soort === 'adres' && !isAard(p.aard) ? metNrs(p.nrs) : {}),
    });
  }
  const adr = plekken.filter((p) => p.soort === 'adres' && !p.aard),
    zh = plekken.filter((p) => p.soort === 'ziekenhuis');
  if (adr.length < 8)
    return { fout: `Voeg minstens acht straten toe waar iets kan gebeuren. Je hebt er nu ${adr.length}.` };
  if (zh.length < 2) return { fout: 'Voeg minstens twee ziekenhuizen toe.' };
  const eenheden: Vast[] = [],
    eids = new Set<string>();
  for (const e of Array.isArray(o.eenheden) ? o.eenheden.slice(0, 90) : []) {
    const id = tekst(e?.id, 14),
      rol = e?.rol as Rol,
      en = tekst(e?.naam, 40),
      uitruk = getal(e?.uitruk, 5, 900),
      u = e?.uren,
      uren = Array.isArray(u) ? ([getal(u[0], 0, 23), getal(u[1], 0, 24)] as const) : null;
    if (!IDOK.test(id) || eids.has(id)) return { fout: `De roepnaam ${id || 'zonder tekst'} is dubbel of klopt niet.` };
    if (!Object.hasOwn(ROL, rol) || uitruk === null || !ids.has(e.thuis))
      return { fout: `Controleer eenheid ${id}. Kies een soort en een standplaats.` };
    eids.add(id);
    eenheden.push({
      id,
      rol,
      dienst: ROLDIENST[rol],
      naam: en || ROL[rol],
      thuis: e.thuis,
      uitruk,
      ...(uren && uren[0] !== null && uren[1] !== null && uren[0] !== uren[1]
        ? { uren: [uren[0], uren[1]] as [number, number] }
        : {}),
    });
  }
  const heeft = (r: Rol, n: number) => eenheden.filter((e) => e.rol === r && !e.uren).length >= n;
  for (const [r, n] of [
    ['NH', 2],
    ['TS', 2],
    ['AMB', 2],
  ] as [Rol, number][])
    if (!heeft(r, n)) return { fout: `Zet minstens ${n} eenheden van de soort ${ROL[r]} in de hele dag dienst.` };
  const inzet = keurInzet(o.inzet);
  const bedden: Bedden = {};
  for (const z of zh) {
    const b = (o.bedden ?? {})[z.id] ?? {},
      uit: Partial<Record<Afd, number>> = {};
    for (const a of Object.keys(AFD) as Afd[]) {
      const n = getal(b[a], 0, 200);
      if (n) uit[a] = Math.round(n);
    }
    uit.SEH ||= 8;
    uit.AFD ||= 12;
    bedden[z.id] = uit;
  }
  const belasting: Belasting = [];
  for (const b of Array.isArray(o.belasting) ? o.belasting.slice(0, 240) : []) {
    const uur = getal(b?.uur, 0, 23),
      aantal = getal(b?.aantal, 0, 500);
    if (
      CATS.includes(b?.cat) &&
      uur !== null &&
      aantal !== null &&
      !belasting.some((x) => x.cat === b.cat && x.uur === Math.round(uur))
    )
      belasting.push({ cat: b.cat, uur: Math.round(uur), aantal: Math.round(aantal) });
  }
  const op: Partial<Opties> = {},
    q = (o.opties ?? {}) as Partial<Opties>;
  for (const k of ['spraak', 'uitmelden', 'azMee', 'buitenMee', 'pager', 'vol', 'weer'] as const)
    if (typeof q[k] === 'boolean') op[k] = q[k];
  if (q.zorg && ['auto', 'samen', 'zelf'].includes(q.zorg)) op.zorg = q.zorg;
  for (const [k, a, b] of [
    ['meldt', 0, 100],
    ['rijtijd', 50, 250],
    ['weekend', 0, 300],
  ] as const) {
    const n = getal(q[k], a, b);
    if (n !== null) op[k] = Math.round(n);
  }
  const midden: LL = [
    adr.reduce((a, p) => a + p.ll[0], 0) / adr.length,
    adr.reduce((a, p) => a + p.ll[1], 0) / adr.length,
  ];
  return {
    kamer: {
      id: /^[\w-]{4,40}$/.test(String(o.id)) ? String(o.id) : 'nieuw',
      naam,
      uitleg: tekst(o.uitleg, 300),
      midden,
      plekken,
      eenheden,
      inzet,
      bedden,
      belasting: belasting.some((b) => b.aantal) ? belasting : drukteNaar('normaal'),
      opties: op,
    },
  };
}
