import { isNodigrol, type Nodigrol } from './eenheden';
import { ergerVan, MAXSOORTEN, MAXSTAPPEN, naarErger, type EigenErger } from './eigen-erger';
import { isAdvies, isTrap } from './omgeving';
import { isAard } from './gebied';
import { metVervanger } from './nodig';
import { SOORTEN, VASTE, wortelSoort, zetMeldingen, type Melding, type Nodig, type SoortId } from './meldingen';
import { vraag } from './vragen';
import { AFD, EXTERNBIJ, PATIENTEN, type Afd, type ExternId, type Sjabloon } from './zorg';

/**
 * Meldingen die het beheer zelf maakt of aanpast. Alleen wat anders is, wordt bewaard; de rest komt van de melding waar hij van is gemaakt.
 * Ze staan in `Regels.eigen` en reizen mee met een dienst, zodat een lopende dienst altijd kan worden afgemaakt.
 */
export interface EigenPatient {
  wat: string;
  afd: Afd;
  kleur: 1 | 2 | 3;
  mee: boolean;
}
export interface EigenMelding {
  id: string;
  /** de melding waar deze van is gemaakt; bij een aanpassing dezelfde als `id` */ van: string;
  /** hoe het beheer hem noemt */ titel?: string;
  /** komt niet meer vanzelf */ uit?: true;
  soort?: SoortId;
  prio?: 1 | 2 | 3;
  stem?: 'v' | 'm';
  oud?: number;
  opening?: string;
  /** per vraag; leeg betekent dat de beller het niet weet */ antw?: Record<string, string>;
  /** wat er dan in het kladblok komt */ feit?: Record<string, string>;
  /** vragen die meetellen */ sleutel?: string[];
  nodig?: [Nodigrol, number][];
  eerste?: string;
  /** hulp die pas ter plaatse blijkt; `null` is geen */ later?: { tekst: string; nodig: [Nodigrol, number][] } | null;
  /** hoe hij erger wordt; een lege lijst is nooit */ erger?: EigenErger[];
  goed?: string;
  matig?: string;
  slecht?: string;
  /** seconden */ binnen?: number;
  duur?: number;
  /** salaris bij een 7,5 */ loon?: number;
  pat?: EigenPatient[];
  terrein?: Melding['terrein'] | '';
}
export const MAXEIGEN = 60,
  MAXTEKENS = 250_000;
export const isNieuw = (e: Pick<EigenMelding, 'id' | 'van'>): boolean => e.id !== e.van;
/** Alleen een gewone melding met eigen eenheden kan het begin zijn van een nieuwe. Een lastige beller heeft een vast verhaal. */
export const kanKopie = (m: Melding): boolean =>
  !m.rit && !m.geen && !m.cel && !m.buiten && !m.lijn && !m.jacht && !m.feest && !m.lastig;
const vast = new Map(VASTE.map((m) => [m.id, m]));
export const vasteMelding = (id: string): Melding | undefined => vast.get(id);
const rollen = (l: [Nodigrol, number][]): Nodig[] => l.map(([r, n]) => ({ rol: metVervanger(r), n }));
const zonderLeeg = (o: Record<string, string>): Record<string, string> =>
  Object.fromEntries(Object.entries(o).filter(([, t]) => t));
/** Maakt er een echte melding van. */
export function maakMelding(e: EigenMelding): Melding {
  const b = vast.get(e.van);
  if (!b) throw new Error(`Onbekende melding ${e.van}`);
  const nieuw = isNieuw(e),
    antw = zonderLeeg({ ...b.antw, ...e.antw }),
    feit = zonderLeeg({ ...b.feit, ...e.feit });
  const m: Melding = {
    ...b,
    id: e.id,
    antw,
    feit,
    ...(nieuw ? { van: e.van } : {}),
    ...(e.titel ? { titel: e.titel } : {}),
    ...(e.uit ? { uit: true as const } : {}),
    ...(e.soort ? { soort: [e.soort, ...b.soort.filter((x) => x !== e.soort && !nieuw)] } : {}),
    ...(e.prio ? { prio: e.prio } : {}),
    ...(e.stem ? { stem: e.stem } : {}),
    ...(e.oud ? { oud: e.oud } : {}),
    ...(e.opening ? { opening: e.opening } : {}),
    sleutel: (e.sleutel ?? b.sleutel).filter((k) => antw[k]),
    zeg: b.zeg?.filter((k) => antw[k] || k === 'onderweg'),
    ...(e.nodig ? { nodig: rollen(e.nodig) } : {}),
    ...(e.eerste ? { eerste: e.eerste } : {}),
    ...(e.goed ? { goed: e.goed } : {}),
    ...(e.matig ? { matig: e.matig } : {}),
    ...(e.slecht ? { slecht: e.slecht } : {}),
    ...(e.binnen ? { binnen: e.binnen } : {}),
    ...(e.duur ? { duur: e.duur } : {}),
    ...(e.loon ? { loon: e.loon } : {}),
  };
  if (e.later === null) delete m.later;
  else if (e.later) m.later = { tekst: e.later.tekst, nodig: rollen(e.later.nodig) };
  if (e.terrein === '') delete m.terrein;
  else if (e.terrein) m.terrein = e.terrein;
  // Een tweede beller, vervolg of verdachte hoort bij het oude verhaal.
  if (nieuw) {
    delete m.dubbel;
    delete m.verdacht;
    delete m.weer;
    if (wortelSoort(b) !== m.soort[0]) {
      delete m.groot;
      delete m.erger;
      delete m.aed;
      delete m.tip;
      m.extern = [];
    }
  }
  // Veranderde wie er meteen nodig is, dan komt er bij elke stap nog steeds evenveel bij.
  const stappen = e.erger ?? (m.erger && (e.nodig || e.later !== undefined || e.prio) ? ergerVan(b) : undefined);
  if (stappen?.length) m.erger = naarErger(stappen, m);
  else if (stappen) delete m.erger;
  if (e.pat) {
    m.pat = e.pat.map((p): Sjabloon => ({
      wat: p.wat,
      code: CODE[p.afd] ?? 'ZIEK',
      afd: p.afd,
      kleur: p.kleur,
      oud: e.oud && e.pat!.length === 1 ? undefined : [18, 80],
      mee: p.mee,
    }));
    m.vervoer = m.pat.some((p) => p.mee !== false);
  }
  return m;
}
const CODE: Partial<Record<Afd, string>> = {
  TRAUMA: 'TRAUMA',
  HART: 'HART',
  STROKE: 'CVA',
  KIND: 'KIND',
  VERLOS: 'VERLOS',
  IC: 'ZIEK',
  SEH: 'WOND',
};
let nu: EigenMelding[] | undefined;
/** Zet de eigen meldingen klaar voor alles wat hierna rekent. Zonder lijst gelden alleen de vaste. */
export function gebruikEigen(l: EigenMelding[] | undefined): void {
  if (l === nu) return;
  nu = l;
  zetMeldingen(
    (l ?? []).flatMap((e) => {
      try {
        return [maakMelding(e)];
      } catch {
        return [];
      }
    }),
  );
}
/** Bij een nieuwe lijst tijdens een dienst: wat nog loopt, blijft bestaan zoals het was. */
export const metLopend = (oud: EigenMelding[] | undefined, l: EigenMelding[], bezig: Set<string>): EigenMelding[] => [
  ...l.filter((e) => !(bezig.has(e.id) && oud?.some((x) => x.id === e.id))),
  ...(oud ?? []).filter((e) => bezig.has(e.id)),
];

/* ---------- Nakijken ---------- */
const net = (v: unknown, max: number): string =>
    typeof v === 'string'
      ? v
          .normalize('NFC')
          .replace(/[\p{Cc}\p{Cf}<>]/gu, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, max)
      : '',
  heel = (v: unknown, a: number, b: number): number | null => {
    const x = Number(v);
    return v !== '' && v !== null && Number.isFinite(x) && x >= a && x <= b ? Math.round(x) : null;
  };
/** Woorden tussen haken die het spel zelf invult. */
export const INVUL = ['adres', 'straat', 'plaats', 'nr', 'naam', 'detail', 'naar'];
const haken = (t: string): boolean => /[{}]/.test(t.replace(new RegExp(`\\{(${INVUL.join('|')})\\}`, 'g'), ''));
export const isEigenId = (v: unknown): v is string => typeof v === 'string' && /^eigen-[A-Za-z0-9_-]{4,16}$/.test(v);
function keurRollen(v: unknown): [Nodigrol, number][] | null {
  if (!Array.isArray(v) || !v.length || v.length > 6) return null;
  const uit: [Nodigrol, number][] = [];
  for (const x of v) {
    const n = Array.isArray(x) ? heel(x[1], 1, 4) : null;
    if (n === null || typeof x[0] !== 'string' || !isNodigrol(x[0]) || uit.some(([r]) => r === x[0])) return null;
    uit.push([x[0] as Nodigrol, n]);
  }
  return uit;
}
function keurErger(v: unknown, m: Melding): { stappen: EigenErger[] } | { fout: string } {
  if (!Array.isArray(v) || v.length > MAXSTAPPEN)
    return { fout: `Een melding kan hooguit ${MAXSTAPPEN} keer erger worden.` };
  if (v.length && m.groot)
    return { fout: 'Dit is een groot incident. Dat groeit al door op te schalen, dus erger worden kan er niet bij.' };
  const stappen: EigenErger[] = [];
  let prio = m.prio;
  for (const [k, x] of (v as Partial<EigenErger>[]).entries()) {
    const waar = v.length > 1 ? `Stap ${k + 1}: ` : 'Bij erger worden: ',
      fout = (t: string): { fout: string } => ({ fout: waar + t }),
      zin = (t: unknown): string => {
        const s = net(t, 240);
        return s && !/[.!?]$/.test(s) ? `${s}.` : s;
      };
    const tekst = zin(x?.tekst),
      beller = zin(x?.beller),
      slechter = net(x?.slechter, 80);
    if (tekst.length < 6 || haken(tekst)) return fout('schrijf wat de eenheid dan ziet.');
    if (beller && (beller.length < 6 || haken(beller)))
      return fout('schrijf een hele zin voor de beller, of laat het leeg.');
    const erbij = Array.isArray(x.erbij) && !x.erbij.length ? [] : keurRollen(x.erbij);
    if (!erbij) return fout('kies hooguit vier van elk voertuig.');
    if (erbij.length > MAXSOORTEN) return fout(`kies hooguit ${MAXSOORTEN} soorten voertuigen.`);
    if (!erbij.length && !slechter) return fout('kies welke eenheden erbij komen.');
    if (slechter && !m.vervoer) return fout('er is geen patiënt die achteruit kan gaan.');
    const na = heel(x.na, 30, 1200);
    if (na === null) return fout('kies een halve minuut tot 20 minuten na aankomst.');
    if (x.prio !== undefined && ![1, 2].includes(x.prio)) return fout('kies prioriteit 1 of 2.');
    if (x.grip !== undefined && !isTrap(x.grip)) return fout('kies GRIP 1, 2 of 3.');
    if (x.alert !== undefined && !isAdvies(x.alert)) return fout('kies een advies voor het NL-Alert.');
    const haast = x.prio && x.prio < prio ? x.prio : undefined;
    if (haast) prio = haast;
    stappen.push({
      tekst,
      erbij,
      na,
      ...(haast ? { prio: haast } : {}),
      ...(beller ? { beller } : {}),
      ...(slechter ? { slechter } : {}),
      ...(x.grip ? { grip: x.grip } : {}),
      ...(x.alert ? { alert: x.alert } : {}),
    });
  }
  return { stappen };
}
export function keurEigen(ruw: unknown): EigenMelding | { fout: string } {
  const o = ruw as Partial<EigenMelding> | null;
  if (!o || typeof o !== 'object') return { fout: 'Dit is geen melding.' };
  const b = typeof o.van === 'string' ? vast.get(o.van) : undefined;
  if (!b) return { fout: 'Kies eerst van welke melding je begint.' };
  const nieuw = o.id !== o.van;
  if (nieuw && !isEigenId(o.id)) return { fout: 'Deze melding heeft geen goed nummer.' };
  if (nieuw && !kanKopie(b)) return { fout: 'Van deze melding kun je geen nieuwe maken. Kies een spoedmelding.' };
  const e: EigenMelding = { id: o.id!, van: o.van! },
    gewoon = kanKopie(b);
  if (o.uit === true) e.uit = true;
  const titel = net(o.titel, 50);
  if (titel) e.titel = titel;
  if (nieuw && titel.length < 3) return { fout: 'Geef de melding een naam, zodat je hem terugvindt.' };
  for (const [k, naam, max] of [
    ['opening', 'De eerste zin van de beller', 240],
    ['eerste', 'Het eerste bericht van de eenheid', 240],
    ['goed', 'De tekst bij een goede afloop', 240],
    ['matig', 'De tekst bij een matige afloop', 240],
    ['slecht', 'De tekst bij een slechte afloop', 240],
  ] as const)
    if (o[k] !== undefined) {
      const t = net(o[k], max);
      if (t.length < 5) return { fout: `${naam} is te kort.` };
      if (haken(t)) return { fout: `${naam} heeft een onbekend woord tussen haken.` };
      if (t !== b[k]) e[k] = t;
    }
  for (const k of ['antw', 'feit'] as const)
    if (o[k] && typeof o[k] === 'object') {
      const uit: Record<string, string> = {};
      for (const [q, v] of Object.entries(o[k]!).slice(0, 80)) {
        if (!vraag(q)) continue;
        const t = net(v, k === 'antw' ? 240 : 160);
        if (haken(t))
          return {
            fout: `Het antwoord op ${vraag(q)!.kort.replace('?', '').toLowerCase()} heeft een onbekend woord tussen haken.`,
          };
        if (t !== (b[k][q] ?? '')) uit[q] = t;
      }
      if (Object.keys(uit).length) e[k] = uit;
    }
  const antw = { ...b.antw, ...e.antw };
  if (gewoon) {
    if (!(b.antw.adres?.includes('{adres}') ? /\{adres\}/ : /\{(adres|straat|detail|plaats)\}/).test(antw.adres ?? ''))
      return { fout: 'In het antwoord op Adres moet {adres} staan, anders weet niemand waar het is.' };
    if (!antw.gebeurd) return { fout: 'De beller moet vertellen wat er is gebeurd.' };
    if (!antw.naam) return { fout: 'De beller moet een naam geven.' };
  }
  if (Array.isArray(o.sleutel)) {
    const l = [...new Set(o.sleutel)].filter((k) => typeof k === 'string' && vraag(k) && antw[k]).slice(0, 8);
    if (l.join() !== b.sleutel.join()) e.sleutel = l;
  }
  if (o.loon !== undefined) {
    const n = heel(o.loon, 0, 100_000);
    if (n === null) return { fout: 'Het salaris mag 0 tot 100.000 euro zijn.' };
    if (n) e.loon = n;
  }
  if (!gewoon) return e;
  if (o.soort !== undefined) {
    if (typeof o.soort !== 'string' || !Object.hasOwn(SOORTEN, o.soort) || 'bel' in SOORTEN[o.soort])
      return { fout: 'Kies een soort waar eenheden heen gaan.' };
    if (o.soort !== b.soort[0]) e.soort = o.soort;
  }
  if (o.prio !== undefined) {
    if (![1, 2, 3].includes(o.prio)) return { fout: 'Kies prioriteit 1, 2 of 3.' };
    if (o.prio !== b.prio) e.prio = o.prio;
  }
  if (o.stem === 'v' || o.stem === 'm') {
    if (o.stem !== b.stem) e.stem = o.stem;
  }
  if (o.oud !== undefined) {
    const n = heel(o.oud, 6, 99);
    if (n === null) return { fout: 'De beller mag 6 tot 99 jaar zijn.' };
    if (n !== b.oud) e.oud = n;
  }
  if (o.nodig !== undefined) {
    const l = keurRollen(o.nodig);
    if (!l) return { fout: 'Kies minstens één voertuig, en hooguit vier van elk.' };
    e.nodig = l;
  }
  if (o.later === null) {
    if (b.later) e.later = null;
  } else if (o.later !== undefined) {
    const l = keurRollen(o.later.nodig),
      t = net(o.later.tekst, 240);
    if (!l) return { fout: 'Kies welke hulp de eenheid later vraagt.' };
    if (t.length < 5 || haken(t)) return { fout: 'Schrijf wat de eenheid zegt als er meer hulp nodig is.' };
    e.later = { tekst: t, nodig: l };
  }
  if (o.binnen !== undefined) {
    const n = heel(o.binnen, 180, 3600);
    if (n === null) return { fout: 'De streeftijd mag 3 tot 60 minuten zijn.' };
    if (n !== b.binnen) e.binnen = n;
  }
  if (o.duur !== undefined) {
    const n = heel(o.duur, 60, 3600);
    if (n === null) return { fout: 'Het werk ter plaatse mag 1 tot 60 minuten duren.' };
    if (n !== b.duur) e.duur = n;
  }
  if (o.pat !== undefined) {
    if (!Array.isArray(o.pat) || o.pat.length > 4) return { fout: 'Hooguit vier patiënten.' };
    const l: EigenPatient[] = [];
    for (const p of o.pat) {
      const wat = net(p?.wat, 80);
      if (wat.length < 3) return { fout: 'Schrijf bij elke patiënt wat er is.' };
      if (typeof p.afd !== 'string' || !Object.hasOwn(AFD, p.afd) || ![1, 2, 3].includes(p.kleur))
        return { fout: 'Kies bij elke patiënt een afdeling en een urgentie.' };
      l.push({ wat, afd: p.afd, kleur: p.kleur, mee: p.mee !== false });
    }
    e.pat = l;
  }
  if (o.terrein === '' || o.terrein === 'snelweg' || isAard(o.terrein)) {
    if (o.terrein !== (b.terrein ?? '')) e.terrein = o.terrein;
  }
  if (o.erger !== undefined) {
    const l = keurErger(o.erger, maakMelding(e));
    if ('fout' in l) return l;
    if (l.stappen.length || b.erger) e.erger = l.stappen;
  }
  const m = maakMelding(e);
  if (m.pat?.length || (!e.pat && PATIENTEN[b.id]?.length))
    if (![...m.nodig, ...(m.later?.nodig ?? [])].some((x) => x.rol.includes('AMB')))
      return { fout: 'Er is een patiënt, maar er komt geen ambulance. Zet een ambulance bij de voertuigen.' };
  return e;
}
/** Een lijst van een ander toestel. Wat niet klopt, valt weg. */
export const keurLijst = (v: unknown): EigenMelding[] =>
  (Array.isArray(v) ? v : []).slice(0, 200).flatMap((x) => {
    const e = keurEigen(x);
    return 'fout' in e ? [] : [e];
  });
export type { ExternId, EigenErger };
export { EXTERNBIJ };
