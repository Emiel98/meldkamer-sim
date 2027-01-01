/** Geplande inzetten: een wedstrijd, markt of optocht waar je vooraf eenheden voor klaarzet. */
import { heeftRol } from '../uitvoering';
import { isBus, rollenVan } from '../meenemen';
import { uitrukNaar } from '../vak';
import { type Eenheid, type Rol, vast } from '../eenheden';
import { type Groep, nodigGroep } from '../groep';
import { adressen, plek, plekNaam } from '../gebied';
import { perUur } from '../kamer';
import { CATS, vindMelding, type Nodig, waarVan } from '../meldingen';
import { plus } from '../regels';
import { rijMaal } from '../bijzonder';
import { type Routes, wagensoort, schatRit } from '../route';
import { eenheid, id, kans, klok, logt, uurNu } from './basis';
import { tekort, vrij } from './kiezen';
import { praat, roep, zend } from './porto';
import { naarHuis } from './rijden';
import { heeftDan, past, verseWaar } from './rooster';
import type { Spel } from './types';

export type Planid =
  'voetbal' | 'demo' | 'markt' | 'concert' | 'wieler' | 'transport' | 'vuurwerk' | 'laswerk' | 'uitgaan' | 'dansfeest';
interface Plansoort {
  naam: string;
  uitleg: string;
  wil: Nodig[];
  /** van dit uur tot dat uur */ uur: [number, number];
  /** wat er kan gebeuren als er te weinig hulp staat */ mis: string[];
}
const PO: Rol[] = ['NH', 'VK', 'HG'],
  AM: Rol[] = ['AMB', 'ZA', 'RR'],
  BR: Rol[] = ['TS'];
export const PLANSOORT: Record<Planid, Plansoort> = {
  voetbal: {
    naam: 'Voetbalwedstrijd',
    uitleg: 'Twee clubs die elkaar niet mogen. De politie houdt de supporters uit elkaar.',
    wil: [{ rol: PO, n: 2 }],
    uur: [11, 22],
    mis: ['langsdelijn', 'vechten'],
  },
  demo: {
    naam: 'Demonstratie',
    uitleg: 'Een paar honderd mensen lopen een route. De politie loopt mee.',
    wil: [{ rol: PO, n: 2 }],
    uur: [10, 20],
    mis: ['vechten'],
  },
  markt: {
    naam: 'Braderie',
    uitleg: 'Het is druk in de winkelstraat. Een auto in de buurt is genoeg.',
    wil: [{ rol: PO, n: 1 }],
    uur: [8, 18],
    mis: ['marktgeschil', 'marktkoopman'],
  },
  concert: {
    naam: 'Concert',
    uitleg: 'Een volle zaal. Een ambulance en de politie staan klaar.',
    wil: [
      { rol: AM, n: 1 },
      { rol: PO, n: 1 },
    ],
    uur: [17, 24],
    mis: ['wachtrij', 'danspil'],
  },
  wieler: {
    naam: 'Wielerronde',
    uitleg: 'Er wordt hard gereden door smalle straten. Een ambulance staat bij de finish.',
    wil: [{ rol: AM, n: 1 }],
    uur: [9, 19],
    mis: ['kettingbotsfiets', 'ebike'],
  },
  transport: {
    naam: 'Groot transport',
    uitleg: 'Een brugdeel gaat over de weg. De politie houdt het kruispunt vrij.',
    wil: [{ rol: PO, n: 1 }],
    uur: [20, 6],
    mis: ['verkeersruzie'],
  },
  vuurwerk: {
    naam: 'Vuurwerkshow',
    uitleg: 'De brandweer staat klaar voor als er iets vlam vat.',
    wil: [{ rol: BR, n: 1 }],
    uur: [18, 24],
    mis: ['container'],
  },
  laswerk: {
    naam: 'Laswerk op een dak',
    uitleg: 'De vonken vliegen in het rond. De brandweer houdt de wacht.',
    wil: [{ rol: BR, n: 1 }],
    uur: [7, 19],
    mis: ['container'],
  },
  uitgaan: {
    naam: 'Drukke uitgaansavond',
    uitleg: 'De cafés zitten vol. De politie laat zich zien.',
    wil: [{ rol: PO, n: 1 }],
    uur: [21, 5],
    mis: ['cafevecht', 'vechten'],
  },
  dansfeest: {
    naam: 'Dansfeest',
    uitleg: 'Het gaat door tot diep in de nacht. Een ambulance staat klaar.',
    wil: [{ rol: AM, n: 1 }],
    uur: [22, 6],
    mis: ['danspil', 'dronkenkou'],
  },
};
export interface Gepland {
  id: string;
  soort: Planid;
  plek: string;
  van: number;
  tot: number;
  /** eenheden die je hebt ingedeeld */ wie: string[];
  /** seconden dat alles er stond; de helft aanwezig telt half */ goed: number;
  /** er is iets misgegaan omdat er te weinig stond */ onrust?: true;
  klaar?: true;
}
/** Zoveel seconden na het begin telt nog niet, zodat net te laat komen geen punten kost. */
const RUIM = 120;
/** Zoveel eerder dan nodig vertrekken ze. */
const EERDER = 180;

export const agendaOpen = (s: Spel): Gepland[] => (s.agenda ?? []).filter((g) => !g.klaar);
const pastUur = ([a, b]: [number, number], u: number): boolean => (a < b ? u >= a && u < b : u >= a || u < b);
export const planVraagt = (g: Gepland): Nodig[] => PLANSOORT[g.soort].wil;
export const planDienst = (g: Gepland): Groep[] => [...new Set(planVraagt(g).map((x) => nodigGroep(x.rol[0])))];
/** Wie er nog bij moet. */
export const planMist = (g: Gepland): Nodig[] =>
  tekort(
    planVraagt(g),
    g.wie.flatMap((e) => rollenVan(vast(e))),
  );
/** Kan deze eenheid hierbij? Een eenheid staat bij hooguit één geplande inzet tegelijk. */
export const kanBij = (s: Spel, g: Gepland, e: Eenheid): boolean =>
  !e.stuk &&
  !e.oefent &&
  e.status !== 'BD' &&
  !vast(e.id).weg &&
  planVraagt(g).some((x) => heeftRol(vast(e.id), x.rol)) &&
  !agendaOpen(s).some((q) => q !== g && q.wie.includes(e.id) && q.van < g.tot + 900 && g.van < q.tot + 900);
const isEr = (e: Eenheid, g: Gepland): boolean =>
  !e.rit && e.plek === g.plek && (e.status === 'SB' || e.status === 'TP');
/** Welk deel van de gevraagde hulp er nu staat, van 0 tot 1. Wie voor spoed is weggeroepen, telt voor de helft. */
export function planEr(s: Spel, g: Gepland): number {
  const wil = planVraagt(g),
    totaal = wil.reduce((a, x) => a + x.n, 0),
    l = g.wie.flatMap((x) => eenheid(s, x) ?? []),
    er = l.filter((e) => isEr(e, g)).flatMap((e) => rollenVan(vast(e.id))),
    spoed = l
      .filter((e) => !isEr(e, g) && s.incidenten.some((i) => i.id === e.incident && i.prio === 1))
      .flatMap((e) => rollenVan(vast(e.id))),
    mist = tekort(wil, er).reduce((a, x) => a + x.n, 0),
    metSpoed = tekort(wil, [...er, ...spoed]).reduce((a, x) => a + x.n, 0);
  return 1 - (mist + metSpoed) / 2 / totaal;
}
/** Een nieuwe geplande inzet, als er iets is wat dit korps aankan en er dan nog iets overblijft. */
function nieuw(s: Spel): void {
  const p = plus(),
    van = Math.ceil((s.tijd + p.planVooraf * 60) / 300) * 300,
    tot = van + p.planDuur * 60;
  if (tot > s.inst.duur - 240) return;
  const heb = heeftDan(s, van),
    kan = (Object.keys(PLANSOORT) as Planid[]).filter((k) => {
      const q = PLANSOORT[k];
      return (
        pastUur(q.uur, uurNu(s, van)) &&
        !tekort(
          q.wil.map((x) => ({ ...x, n: x.n + 1 })),
          heb,
        ).length &&
        !s.agenda?.slice(-2).some((g) => g.soort === k)
      );
    }),
    waar = adressen().filter((x) => !/^[AN]\d/.test(x.straat) && !x.aard);
  if (!kan.length || !waar.length) return;
  const g: Gepland = {
    id: id(s, 'a'),
    soort: kan[Math.floor(kans(s) * kan.length)],
    plek: waar[Math.floor(kans(s) * waar.length)].id,
    van,
    tot,
    wie: [],
    goed: 0,
  };
  s.agenda = [...(s.agenda ?? []), g].slice(-12);
  logt(s, 'SYS', `Gepland om ${klok(s, van, false)}: ${PLANSOORT[g.soort].naam.toLowerCase()}, ${plekNaam(g.plek)}`);
}
function sluitAf(s: Spel, g: Gepland): void {
  g.klaar = true;
  const q = PLANSOORT[g.soort],
    deel = Math.min(1, g.goed / Math.max(1, g.tot - g.van - RUIM)),
    cijfer = Math.round((1 + 9 * deel) * 10) / 10,
    zid = id(s, 'z');
  s.zaken[zid] = {
    id: zid,
    m: 'gepland',
    w: 0,
    begon: g.van,
    gemist: 0,
    extra: [],
    extern: {},
    geweest: [],
    klaar: true,
    waar: { plek: g.plek, naam: '' },
  };
  const { straat, plaats } = plek(g.plek);
  s.cijfers.push({
    zaak: zid,
    titel: q.naam,
    plaats: `${straat}, ${plaats}`,
    cijfer,
    verhaal: g.onrust
      ? 'Er stond te weinig hulp en het liep uit de hand.'
      : deel >= 0.75
        ? 'Alles is rustig verlopen, want er stond genoeg hulp klaar.'
        : deel >= 0.4
          ? 'Het bleef rustig, maar er stond niet de hele tijd genoeg hulp.'
          : 'Het bleef gelukkig rustig, maar er was bijna geen hulp.',
    goed: deel >= 0.95 ? ['De hele tijd stond er genoeg hulp'] : [],
    beter: deel >= 0.95 ? [] : [`Er stond ${Math.round(deel * 100)}% van de tijd genoeg hulp`],
  });
}
/** Wie hier klaar is, gaat naar huis. Is hij nog bij een melding, dan gaat hij daarna. */
function vrijgeven(s: Spel, r: Routes, g: Gepland, wie: string[]): void {
  for (const x of wie) {
    const e = eenheid(s, x);
    if (e?.voorpost !== g.plek) continue;
    e.voorpost = undefined;
    if (vrij(e)) naarHuis(s, r, e);
  }
}
/** Wie geen meldingen wil, krijgt ook niets in de agenda. Het rooster loopt gewoon nooit verder dan een uur vooruit. */
const komtNog = (s: Spel): boolean =>
  s.vaart !== 0 && s.gepland < s.tijd + 7200 && CATS.some((c) => perUur(s.belasting, c, uurNu(s)) > 0);
export function stapAgenda(s: Spel, dt: number, r: Routes): void {
  const p = plus();
  if (s.les) return;
  if (p.planAan && komtNog(s)) {
    s.agendaOp ??= s.tijd + p.planTussen * 60 * (0.15 + kans(s) * 0.25);
    if (s.tijd >= s.agendaOp) {
      if (agendaOpen(s).length < 3) nieuw(s);
      s.agendaOp = s.tijd + p.planTussen * 60 * (0.75 + kans(s) * 0.5);
    }
  }
  for (const g of agendaOpen(s)) {
    if (s.tijd >= g.tot) {
      const wie = g.wie;
      sluitAf(s, g);
      vrijgeven(s, r, g, wie);
      continue;
    }
    for (const x of g.wie) {
      const e = eenheid(s, x);
      if (!e || !vrij(e) || e.incident || e.voorpost === g.plek) continue;
      const reis =
        schatRit(e.ll, plek(g.plek).ll, { prio: 3, soort: wagensoort(vast(x)) }) * rijMaal(s, vast(x)) +
        uitrukNaar(vast(x), g.plek);
      if (s.tijd < g.van - reis - EERDER) continue;
      e.voorpost = g.plek;
      naarHuis(s, r, e);
      praat(s, e, `Wij rijden naar de ${PLANSOORT[g.soort].naam.toLowerCase()}.`, {});
    }
    if (s.tijd < g.van) continue;
    const er = planEr(s, g);
    g.goed += dt * er;
    if (!g.onrust && s.tijd - g.van > (g.tot - g.van) / 3 && g.goed < (s.tijd - g.van - RUIM) / 2 && er < 0.75) {
      g.onrust = true;
      const m = PLANSOORT[g.soort].mis.flatMap((x) => vindMelding(x) ?? []).find((x) => !x.uit && past(x, heeftDan(s)));
      if (m && (s.vaart ?? 1) !== 0) {
        const w = verseWaar(s, m);
        s.rooster = [
          { t: s.tijd + 1, m: m.id, w, waar: { ...waarVan(m, w), plek: g.plek, nr: m.waar[0].nr } },
          ...s.rooster,
        ];
      }
    }
  }
}
/** Deelt een eenheid in, of haalt hem er weer af. */
export function deelIn(s: Spel, r: Routes, gid: string, wie: string, x: string): void {
  const g = agendaOpen(s).find((q) => q.id === gid),
    e = eenheid(s, x);
  if (!g || !e) return;
  const naam = PLANSOORT[g.soort].naam.toLowerCase();
  if (g.wie.includes(x)) {
    g.wie = g.wie.filter((q) => q !== x);
    if (e.status !== 'BD') roep(s, e, wie, `Jullie hoeven niet meer naar de ${naam}.`);
    vrijgeven(s, r, g, [x]);
    return;
  }
  if (!kanBij(s, g, e)) return;
  g.wie = [...g.wie, x];
  roep(s, e, wie, `Jullie staan om ${klok(s, g.van, false)} bij de ${naam}, ${plekNaam(g.plek)}.`);
  zend(s, e, { tekst: 'Begrepen, wij zijn er op tijd.', af: true }, 3);
}
/** Vult aan met wie er het dichtst bij is. */
export function planVoorstel(s: Spel, g: Gepland): string[] {
  const uit: string[] = [];
  for (const n of planMist(g)) {
    const l = s.eenheden
      .filter(
        (e) =>
          !g.wie.includes(e.id) &&
          !uit.includes(e.id) &&
          kanBij(s, g, e) &&
          !isBus(vast(e.id)) &&
          heeftRol(vast(e.id), n.rol),
      )
      .map((e) => ({
        e,
        // De gewone wagen eerst, daarna wie het dichtst bij staat.
        w: n.rol.indexOf(vast(e.id).rol) * 1e5 + schatRit(e.ll, plek(g.plek).ll, { prio: 3, soort: 'licht' }),
      }))
      .sort((a, b) => a.w - b.w);
    uit.push(...l.slice(0, n.n).map((q) => q.e.id));
  }
  return uit;
}
/** Stuurt de speler een eenheid zelf ergens anders heen, dan hoort die niet meer bij een geplande inzet die al loopt. */
export function vanAgenda(s: Spel, x: string): void {
  for (const g of agendaOpen(s)) if (eenheid(s, x)?.voorpost === g.plek) g.wie = g.wie.filter((q) => q !== x);
}
const getal = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
export const keurAgenda = (l: unknown): boolean =>
  Array.isArray(l) &&
  l.length <= 12 &&
  l.every(
    (g) =>
      typeof g === 'object' &&
      g !== null &&
      typeof g.id === 'string' &&
      Object.hasOwn(PLANSOORT, g.soort) &&
      typeof g.plek === 'string' &&
      getal(g.van) &&
      getal(g.tot) &&
      getal(g.goed) &&
      Array.isArray(g.wie) &&
      g.wie.every((x: unknown) => typeof x === 'string'),
  );
