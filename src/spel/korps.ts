import { afstandM, type LL, type Plek } from './gebied';
import { DIENST, ROL, ROLDIENST, type Dienst, type Rol, type Vast } from './eenheden';
import type { Belasting, Kamer } from './kamer';
import { MELDINGEN } from './meldingen';
import type { Bedden } from './zorg';
import type { Nederland, Post, Postsoort, School, Zorgsoort } from './nederland';

/** Je eigen korps: posten, voertuigen, mensen, opleidingen en geld. Alles hier is zuiver rekenwerk; de server voert het uit en bewaart het. */
export type Spec = 'verkeer' | 'hond' | 'ovdp' | 'hoogte' | 'hv' | 'duik' | 'ovdb' | 'solo' | 'ovdg' | 'mmt';
export interface Opleiding { naam: string; /** zo heet iemand die het kan */ titel: string; d: Dienst; prijs: number; /** seconden echte tijd */ duur: number; voor: Rol }
const MIN = 60, UUR = 3600;
export const OPLEIDING: Record<Spec, Opleiding> = {
  verkeer: { naam: 'Verkeer op de snelweg', titel: 'Verkeersagent', d: 'po', prijs: 1500, duur: 30 * MIN, voor: 'VK' }, hond: { naam: 'Werken met een politiehond', titel: 'Hondengeleider', d: 'po', prijs: 3000, duur: 90 * MIN, voor: 'HG' }, ovdp: { naam: 'Officier van dienst politie', titel: 'Officier van dienst', d: 'po', prijs: 5000, duur: 2 * UUR, voor: 'OVDP' },
  hv: { naam: 'Technische hulpverlening', titel: 'Hulpverlener techniek', d: 'br', prijs: 1500, duur: 30 * MIN, voor: 'HV' }, hoogte: { naam: 'Werken op hoogte', titel: 'Bediener hoogwerker', d: 'br', prijs: 2000, duur: 45 * MIN, voor: 'HW' }, duik: { naam: 'Brandweerduiker', titel: 'Duiker', d: 'br', prijs: 3500, duur: 2 * UUR, voor: 'WO' }, ovdb: { naam: 'Officier van dienst brandweer', titel: 'Officier van dienst', d: 'br', prijs: 5000, duur: 2 * UUR, voor: 'OVD' },
  solo: { naam: 'Alleen op pad', titel: 'Snelle hulpverlener', d: 'am', prijs: 2000, duur: 45 * MIN, voor: 'RR' }, ovdg: { naam: 'Officier van dienst geneeskundig', titel: 'Officier van dienst', d: 'am', prijs: 5000, duur: 2 * UUR, voor: 'OVDG' }, mmt: { naam: 'Medisch team traumahelikopter', titel: 'Arts traumahelikopter', d: 'am', prijs: 8000, duur: 3 * UUR, voor: 'MMT' },
};
export const SPECS = Object.keys(OPLEIDING) as Spec[];
/** Prijs en bemanning. `met` is hoeveel daarvan de opleiding `spec` nodig hebben. */
export const WAGEN: Record<Rol, { prijs: number; bemand: number; spec?: Spec; met: number; uitruk: number }> = {
  NH: { prijs: 6000, bemand: 2, met: 0, uitruk: 12 }, VK: { prijs: 8000, bemand: 2, spec: 'verkeer', met: 1, uitruk: 12 }, HG: { prijs: 7000, bemand: 1, spec: 'hond', met: 1, uitruk: 15 }, OVDP: { prijs: 7000, bemand: 1, spec: 'ovdp', met: 1, uitruk: 20 },
  TS: { prijs: 20000, bemand: 4, met: 0, uitruk: 90 }, HW: { prijs: 28000, bemand: 2, spec: 'hoogte', met: 1, uitruk: 90 }, HV: { prijs: 22000, bemand: 2, spec: 'hv', met: 1, uitruk: 100 }, WO: { prijs: 18000, bemand: 3, spec: 'duik', met: 2, uitruk: 100 }, OVD: { prijs: 7000, bemand: 1, spec: 'ovdb', met: 1, uitruk: 60 },
  AMB: { prijs: 12000, bemand: 2, met: 0, uitruk: 45 }, RR: { prijs: 6000, bemand: 1, spec: 'solo', met: 1, uitruk: 30 }, ZA: { prijs: 8000, bemand: 2, met: 0, uitruk: 60 }, OVDG: { prijs: 7000, bemand: 1, spec: 'ovdg', met: 1, uitruk: 60 }, MMT: { prijs: 60000, bemand: 2, spec: 'mmt', met: 1, uitruk: 150 },
};
export const POSTSOORT: Record<Postsoort, { naam: string; d: Dienst; prijs: number }> = { po: { naam: 'Politiebureau', d: 'po', prijs: 10000 }, br: { naam: 'Kazerne', d: 'br', prijs: 12000 }, am: { naam: 'Ambulancepost', d: 'am', prijs: 10000 }, he: { naam: 'Basis traumahelikopter', d: 'am', prijs: 40000 } };
export const GRATISWAGENS = 10, GRATISMENSEN = 6, STARTGELD = 5000, BASISLOON = 1000;
/** Welke voertuigen op welke post mogen staan. */
export const magOp = (rol: Rol, p: Postsoort): boolean => (rol === 'MMT' ? p === 'he' : p !== 'he' && ROLDIENST[rol] === p);

export interface Mens { id: string; naam: string; d: Dienst; spec: Spec[]; post: string; les?: { spec: Spec; klaar: number; school: string } }
export interface Wagen { id: string; rol: Rol; post: string; /** staat uit dienst */ uit?: boolean; /** kreeg je bij de start */ gratis?: boolean }
export interface Sollicitant { id: string; naam: string; spec?: Spec; prijs: number }
export interface Boeking { t: number; wat: string; b: number }
export interface Korps { v: 1; mk: number; basis: { naam: string; ll: LL }; geld: number; posten: string[]; mensen: Mens[]; wagens: Wagen[]; gratis: Record<Dienst, number> & { w: number }; soll: Record<Dienst, Sollicitant[]>; blok: number; zaad: number; teller: number; boek: Boeking[]; missies: number; verdiend: number; betaald: { id: string; n: number }[]; uur: { h: number; n: number }; kamer: string; kamernr: number; drukte: 'rustig' | 'normaal' | 'druk' }
export type KorpsActie = { d: 'begin'; mk: number; plaats: number; posten: string[] } | { d: 'snel' } | { d: 'post'; id: string } | { d: 'sluit'; id: string } | { d: 'wagen'; rol: Rol; post: string } | { d: 'verkoop'; id: string } | { d: 'uit'; id: string; uit: boolean } | { d: 'aanname'; dienst: Dienst; id: string; post: string } | { d: 'ontsla'; id: string } | { d: 'zet'; wat: 'mens' | 'wagen'; id: string; post: string } | { d: 'les'; ids: string[]; spec: Spec } | { d: 'drukte'; x: Korps['drukte'] } | { d: 'opnieuw' };
type Uit = { k: Korps | null } | { fout: string };

/* ---------- Toeval dat overal hetzelfde uitvalt ---------- */
const hash = (...l: number[]): (() => number) => { let a = 2166136261; for (const x of l) { a = Math.imul(a ^ (x & 0xffff), 16777619); a = Math.imul(a ^ ((x >>> 16) & 0xffff), 16777619); } return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const VOOR = ['Anouk', 'Bram', 'Cem', 'Daan', 'Eline', 'Fatima', 'Gijs', 'Hamza', 'Ilse', 'Jeroen', 'Karima', 'Lars', 'Mees', 'Naomi', 'Omar', 'Puck', 'Quinten', 'Roos', 'Sem', 'Tess', 'Ufuk', 'Vera', 'Wout', 'Xandra', 'Yara', 'Zoë', 'Marit', 'Thijs', 'Soraya', 'Joris', 'Lieke', 'Noah', 'Femke', 'Sven', 'Amira', 'Koen'];
const ACHTER = ['Aarts', 'Bakker', 'Çelik', 'Dekker', 'Evers', 'Faber', 'Geerts', 'Haddad', 'Idema', 'Jacobs', 'Kok', 'van Loon', 'Mulder', 'Nijhuis', 'Ouali', 'Prins', 'Quist', 'de Ruiter', 'Smit', 'Tromp', 'van Uden', 'Visser', 'Wolters', 'Yildiz', 'Zijlstra', 'de Boer', 'Peeters', 'Hoekstra', 'van Dijk', 'Santos', 'Kaya', 'de Graaf'];
const SPECVAN: Record<Dienst, Spec[]> = { po: ['verkeer', 'verkeer', 'hond', 'ovdp'], br: ['hv', 'hv', 'hoogte', 'duik', 'ovdb'], am: ['solo', 'solo', 'ovdg', 'mmt'] };
function sollicitant(d: Dienst, zaad: number, blok: number, nr: number): Sollicitant { const r = hash(zaad, blok, nr, d.charCodeAt(0)), naam = `${VOOR[Math.floor(r() * VOOR.length)]} ${ACHTER[Math.floor(r() * ACHTER.length)]}`, spec = r() < 0.28 ? SPECVAN[d][Math.floor(r() * SPECVAN[d].length)] : undefined; return { id: `${blok.toString(36)}${nr.toString(36)}`, naam, ...(spec ? { spec } : {}), prijs: BASISLOON + (spec ? Math.round(OPLEIDING[spec].prijs * 1.3) : 0) }; }
const BLOK = 3 * UUR * 1000, DIENSTEN: Dienst[] = ['po', 'br', 'am'];
/** Werkt bij wat vanzelf gaat: opleidingen die klaar zijn, en elke drie uur nieuwe sollicitanten. Geeft een kopie. */
export function werkBij(k: Korps, nu: number): Korps {
  const u = structuredClone(k); for (const m of u.mensen) if (m.les && m.les.klaar <= nu) { if (!m.spec.includes(m.les.spec)) m.spec.push(m.les.spec); delete m.les; }
  const blok = Math.floor(nu / BLOK); if (u.blok !== blok) { u.blok = blok; for (const d of DIENSTEN) u.soll[d] = Array.from({ length: 6 }, (_, i) => sollicitant(d, u.zaad, blok, i)); } return u;
}

/* ---------- Bemanning ---------- */
export interface Bezet { mensen: Mens[]; /** leeg als het voertuig kan rijden */ mist: string }
const SOLO = (r: Rol): boolean => WAGEN[r].bemand === WAGEN[r].met, volgorde = (r: Rol): number => (SOLO(r) ? 0 : !WAGEN[r].spec && r !== 'ZA' ? 1 : r === 'ZA' ? 3 : 2);
/** Verdeelt de mensen per post over de voertuigen. Wie iets bijzonders kan, gaat eerst op zijn eigen voertuig. */
export function bemanning(k: Korps): Map<string, Bezet> {
  const uit = new Map<string, Bezet>();
  for (const post of k.posten) {
    const vrij = new Set(k.mensen.filter((m) => m.post === post && !m.les)), pak = (n: number, mag: (m: Mens) => boolean): Mens[] => [...vrij].filter(mag).sort((a, b) => a.spec.length - b.spec.length).slice(0, n);
    for (const w of k.wagens.filter((x) => x.post === post).sort((a, b) => volgorde(a.rol) - volgorde(b.rol))) {
      if (w.uit) { uit.set(w.id, { mensen: [], mist: 'Uit dienst' }); continue; } const x = WAGEN[w.rol], sp = x.spec ? pak(x.met, (m) => m.spec.includes(x.spec!)) : [], rest = pak(x.bemand - x.met, (m) => !sp.includes(m));
      if (sp.length < x.met) { const n = x.met - sp.length; uit.set(w.id, { mensen: [], mist: `Nog ${n} ${n === 1 ? 'persoon' : 'mensen'} met de opleiding ${OPLEIDING[x.spec!].naam.toLowerCase()} nodig` }); continue; }
      if (rest.length < x.bemand - x.met) { const n = x.bemand - x.met - rest.length; uit.set(w.id, { mensen: [], mist: `Nog ${n} ${n === 1 ? 'persoon' : 'mensen'} nodig` }); continue; }
      const l = [...sp, ...rest]; for (const m of l) vrij.delete(m); uit.set(w.id, { mensen: l, mist: '' });
    }
  }
  return uit;
}
export const inzetbaar = (k: Korps): Wagen[] => { const b = bemanning(k); return k.wagens.filter((w) => b.get(w.id)?.mist === ''); };

/* ---------- Prijzen ---------- */
export const wagenPrijs = (k: Korps, rol: Rol): number => (k.gratis.w > 0 ? 0 : WAGEN[rol].prijs);
export const mensPrijs = (k: Korps, d: Dienst, s: Sollicitant): number => (k.gratis[d] > 0 ? 0 : s.prijs);
export const inruil = (w: Wagen): number => (w.gratis ? 0 : Math.round(WAGEN[w.rol].prijs / 2));
/** Het dichtstbijzijnde opleidingscentrum voor deze dienst. */
export const schoolVoor = (k: Korps, nl: Nederland, d: Dienst): School => nl.school.filter((s) => s.d === d).reduce((a, b) => (afstandM(k.basis.ll, a.ll) <= afstandM(k.basis.ll, b.ll) ? a : b));
const PRIO = { 1: 2000, 2: 1200, 3: 700 }, OPID = new Map(MELDINGEN.map((m) => [m.id, m]));
/** Salaris voor één melding. Onder een 3 krijg je niets, een 7,5 levert het volle bedrag op en een 10 anderhalf keer zoveel. */
export function salaris(melding: string, cijfer: number): number {
  const m = OPID.get(melding); if (!m || !(cijfer >= 3 && cijfer <= 10)) return 0; const basis = m.geen ? 300 : PRIO[m.prio] + 400 * Math.max(0, [...m.nodig, ...(m.later?.nodig ?? [])].reduce((a, x) => a + x.n, 0) - 1);
  return Math.round((basis * (0.1 + (cijfer - 3) * 0.2)) / 10) * 10;
}
export const euro = (n: number): string => `€ ${Math.round(n).toLocaleString('nl-NL')}`;

/* ---------- Kiezen en kopen ---------- */
const boekt = (k: Korps, nu: number, wat: string, b: number): void => { if (!b) return; k.geld += b; k.boek = [{ t: nu, wat, b }, ...k.boek].slice(0, 60); };
const VOORVOEGSEL: Partial<Record<Rol, string>> = { NH: 'PO', VK: 'VK', HG: 'HG', OVDP: 'OVD-P', OVD: 'OVD-B', OVDG: 'OVD-G' };
function nieuweWagen(k: Korps, rol: Rol, p: Post, gratis: boolean): Wagen { const v = `${VOORVOEGSEL[rol] ?? rol} ${String(p.regio).padStart(2, '0')}-`; let n = 1; while (k.wagens.some((w) => w.id === v + String(n).padStart(2, '0'))) n++; const w: Wagen = { id: v + String(n).padStart(2, '0'), rol, post: p.id, ...(gratis ? { gratis } : {}) }; k.wagens.push(w); return w; }
function neemAan(k: Korps, d: Dienst, s: Sollicitant, post: string): void { k.mensen.push({ id: `m${++k.teller}`, naam: s.naam, d, spec: s.spec ? [s.spec] : [], post }); k.soll[d] = k.soll[d].map((x) => (x.id === s.id ? sollicitant(d, k.zaad, k.blok, 6 + ++k.teller) : x)); }

export function doeKorps(oud: Korps | null, a: KorpsActie, nl: Nederland, nu: number, zaad = 1): Uit {
  const f = (fout: string): Uit => ({ fout });
  if (a.d === 'begin') {
    if (oud) return f('Je hebt al een korps.'); const mk = Number.isInteger(a.mk) ? nl.mk[a.mk] : undefined, pl = Number.isInteger(a.plaats) ? nl.plaats[a.plaats] : undefined; if (!mk || !pl) return f('Kies een meldkamer en een plaats.'); if (!mk.regios.includes(pl.regio)) return f(`${pl.naam} hoort niet bij meldkamer ${mk.naam}.`);
    const p = (Array.isArray(a.posten) ? a.posten : []).map((id) => nl.opPost.get(id)); if (p.length !== 3 || p.some((x) => !x || !mk.regios.includes(x.regio)) || !['po', 'br', 'am'].every((s) => p.some((x) => x!.soort === s))) return f('Kies één politiebureau, één kazerne en één ambulancepost in het gebied van je meldkamer.');
    const k: Korps = { v: 1, mk: a.mk, basis: { naam: pl.naam, ll: pl.ll }, geld: STARTGELD, posten: p.map((x) => x!.id), mensen: [], wagens: [], gratis: { w: GRATISWAGENS, po: GRATISMENSEN, br: GRATISMENSEN, am: GRATISMENSEN }, soll: { po: [], br: [], am: [] }, blok: 0, zaad: zaad >>> 0, teller: 0, boek: [], missies: 0, verdiend: 0, betaald: [], uur: { h: 0, n: 0 }, kamer: '', kamernr: 0, drukte: 'rustig' };
    return { k: werkBij(k, nu) };
  }
  if (!oud) return f('Kies eerst een meldkamer en een basis.'); if (a.d === 'opnieuw') return { k: null }; const k = werkBij(oud, nu), mk = nl.mk[k.mk], post = (id: string): Post | undefined => (k.posten.includes(id) ? nl.opPost.get(id) : undefined), arm = (b: number): Uit => f(`Daar heb je ${euro(b)} voor nodig. Je hebt ${euro(k.geld)}.`);
  switch (a.d) {
    case 'snel': { // vult de gratis plekken met een begin dat meteen rijdt
      const op = (s: Postsoort) => k.posten.map((x) => nl.opPost.get(x)!).find((x) => x.soort === s), erbij = (rol: Rol, p: Post, n: number): void => { while (k.gratis.w > 0 && k.wagens.filter((w) => w.rol === rol).length < n) { nieuweWagen(k, rol, p, true); k.gratis.w--; } };
      for (const s of ['po', 'am', 'br'] as const) { const p = op(s); if (!p) continue; while (k.gratis[s] > 0) { neemAan(k, s, k.soll[s].find((x) => x.spec) ?? k.soll[s][0], p.id); k.gratis[s]--; } if (s === 'po') erbij('NH', p, 3); else if (s === 'am') erbij('AMB', p, 3); else { erbij('TS', p, 1); const kan = (x: Spec) => k.mensen.some((m) => m.post === p.id && m.spec.includes(x)); erbij(kan('hv') ? 'HV' : kan('hoogte') ? 'HW' : kan('ovdb') ? 'OVD' : 'HV', p, 1); } }
      return { k };
    }
    case 'post': { const p = nl.opPost.get(a.id); if (!p || !(p.soort === 'he' || mk.regios.includes(p.regio))) return f('Deze post ligt buiten het gebied van je meldkamer.'); if (k.posten.includes(a.id)) return f('Deze post is al van jou.'); if (k.posten.length >= 60) return f('Meer dan zestig posten kan niet.'); const b = POSTSOORT[p.soort].prijs; if (k.geld < b) return arm(b); boekt(k, nu, p.naam, -b); k.posten.push(p.id); return { k }; }
    case 'sluit': { const p = post(a.id); if (!p) return f('Deze post is niet van jou.'); if (k.wagens.some((w) => w.post === p.id) || k.mensen.some((m) => m.post === p.id)) return f('Verplaats eerst de voertuigen en mensen van deze post.'); if (k.posten.length <= 1) return f('Je hebt minstens één post nodig.'); k.posten = k.posten.filter((x) => x !== p.id); return { k }; }
    case 'wagen': { const p = post(a.post); if (!p || !Object.hasOwn(WAGEN, a.rol)) return f('Kies eerst een post.'); if (!magOp(a.rol, p.soort)) return f(`${ROL[a.rol]} kan niet op deze post staan.`); if (k.wagens.length >= 120) return f('Meer dan 120 voertuigen kan niet.'); const b = wagenPrijs(k, a.rol); if (k.geld < b) return arm(b); const w = nieuweWagen(k, a.rol, p, !b); if (b) boekt(k, nu, `${ROL[a.rol]} ${w.id}`, -b); else k.gratis.w--; return { k }; }
    case 'verkoop': { const w = k.wagens.find((x) => x.id === a.id); if (!w) return f('Dit voertuig is niet van jou.'); k.wagens = k.wagens.filter((x) => x !== w); boekt(k, nu, `Verkocht: ${w.id}`, inruil(w)); return { k }; }
    case 'uit': { const w = k.wagens.find((x) => x.id === a.id); if (!w) return f('Dit voertuig is niet van jou.'); if (a.uit) w.uit = true; else delete w.uit; return { k }; }
    case 'aanname': { const p = post(a.post), s = DIENSTEN.includes(a.dienst) ? k.soll[a.dienst].find((x) => x.id === a.id) : undefined; if (!s) return f('Deze sollicitant is er niet meer.'); if (!p || POSTSOORT[p.soort].d !== a.dienst) return f(`Kies een post van de dienst ${DIENST[a.dienst].toLowerCase()}.`); if (k.mensen.length >= 300) return f('Meer dan 300 mensen kan niet.'); const b = mensPrijs(k, a.dienst, s); if (k.geld < b) return arm(b); neemAan(k, a.dienst, s, p.id); if (b) boekt(k, nu, `Aangenomen: ${s.naam}`, -b); else k.gratis[a.dienst]--; return { k }; }
    case 'ontsla': { if (!k.mensen.some((m) => m.id === a.id)) return f('Deze persoon werkt hier niet meer.'); k.mensen = k.mensen.filter((m) => m.id !== a.id); return { k }; }
    case 'zet': { const p = post(a.post); if (!p) return f('Kies een post die van jou is.'); if (a.wat === 'wagen') { const w = k.wagens.find((x) => x.id === a.id); if (!w || !magOp(w.rol, p.soort)) return f('Dit voertuig kan niet op die post staan.'); w.post = p.id; } else { const m = k.mensen.find((x) => x.id === a.id); if (!m || POSTSOORT[p.soort].d !== m.d) return f('Deze persoon hoort bij een andere dienst.'); m.post = p.id; } return { k }; }
    case 'les': { const o = Object.hasOwn(OPLEIDING, a.spec) ? OPLEIDING[a.spec] : null, l = [...new Set(Array.isArray(a.ids) ? a.ids : [])].map((id) => k.mensen.find((m) => m.id === id)); if (!o || !l.length) return f('Kies wie er naar de opleiding gaat.'); if (l.some((m) => !m || m.d !== o.d || m.les || m.spec.includes(a.spec))) return f('Niet iedereen kan deze opleiding nu volgen.'); const b = o.prijs * l.length; if (k.geld < b) return arm(b); const s = schoolVoor(k, nl, o.d); for (const m of l) m!.les = { spec: a.spec, klaar: nu + o.duur * 1000, school: s.naam }; boekt(k, nu, `Opleiding ${o.naam.toLowerCase()}, ${l.length} ${l.length === 1 ? 'persoon' : 'mensen'}`, -b); return { k }; }
    case 'drukte': if (['rustig', 'normaal', 'druk'].includes(a.x)) k.drukte = a.x; return { k };
    default: return f('Onbekende opdracht.');
  }
}

/** Betaalt cijfers uit. Elke melding telt één keer, ook als hetzelfde bericht vaker komt. */
export function betaal(oud: Korps, dienst: string, van: number, items: { m: string; c: number }[], nu: number): { k: Korps; erbij: number; n: number } {
  const k = werkBij(oud, nu); let b = k.betaald.find((x) => x.id === dienst); if (!b) { b = { id: dienst, n: 0 }; k.betaald = [...k.betaald, b].slice(-8); } const h = Math.floor(nu / 3_600_000); if (k.uur.h !== h) k.uur = { h, n: 0 }; let erbij = 0, aantal = 0;
  for (const [i, x] of items.slice(0, 200).entries()) { if (van + i !== b.n || k.uur.n >= 400) continue; b.n++; k.uur.n++; const s = salaris(x.m, x.c); if (s) { erbij += s; aantal++; k.missies++; } }
  if (erbij) { k.verdiend += erbij; const top = k.boek[0]; if (top?.wat.startsWith('Salaris') && nu - top.t < 20 * 60_000) { k.geld += erbij; k.boek = [{ t: nu, wat: `Salaris, ${Number(top.wat.match(/\d+/)?.[0] ?? 0) + aantal} meldingen`, b: top.b + erbij }, ...k.boek.slice(1)]; } else boekt(k, nu, `Salaris, ${aantal} ${aantal === 1 ? 'melding' : 'meldingen'}`, erbij); }
  return { k, erbij, n: b.n };
}

/* ---------- Van korps naar meldkamer ---------- */
export interface Straat { straat: string; plaats: string; ll: LL }
const BED: Partial<Record<Zorgsoort, Bedden[string]>> = { zu: { SEH: 14, TRAUMA: 3, HART: 3, STROKE: 2, IC: 4, KIND: 4, VERLOS: 2, AFD: 22 }, zs: { SEH: 10, HART: 1, STROKE: 1, IC: 2, KIND: 2, VERLOS: 2, AFD: 16 }, zp: { AFD: 12 }, rv: { AFD: 14 } };
const DRUK = { rustig: 0.7, normaal: 1, druk: 1.5 }, VORM = { am: [0.7, 1, 1.1, 1.2], po: [0.9, 0.7, 1, 1.4], br: [0.7, 0.9, 1.1, 1.3], vervoer: [0.1, 1.5, 1.5, 0.9], oms: [0.6, 1.2, 1.2, 1], overig: [0.5, 1, 1.2, 1.3] };
/** Zoveel meldingen per uur als je voertuigen aankunnen. Een groter korps krijgt het dus vanzelf drukker. */
export function drukteVoor(l: { rol: Rol }[], x: Korps['drukte']): Belasting {
  const n = (...r: Rol[]) => l.filter((w) => r.includes(w.rol)).length, f = DRUK[x], per = { am: n('AMB', 'RR') * 1.15, po: n('NH', 'VK', 'HG') * 1.1, br: n('TS') * 1.1, vervoer: n('ZA') * 1.5 + n('AMB') * 0.25, oms: n('TS') * 0.35, overig: 0.6 + l.length * 0.05 };
  return (Object.keys(per) as (keyof typeof per)[]).flatMap((cat) => [0, 6, 12, 18].map((uur, i) => ({ cat, uur, aantal: per[cat] ? Math.max(1, Math.round(per[cat] * f * VORM[cat][i] * 6)) : 0 })));
}
const dichtst = <T extends { ll: LL }>(l: T[], ll: LL, n: number): T[] => l.map((x) => ({ x, d: afstandM(x.ll, ll) })).sort((a, b) => a.d - b.d).slice(0, n).map((q) => q.x);
/** Plaatsen waar je meldingen krijgt: rond elke post, de grootste eerst. */
export function werkgebied(k: Korps, nl: Nederland): Nederland['plaats'] { const p = k.posten.map((id) => nl.opPost.get(id)!).filter((x) => x.soort !== 'he'), regios = nl.mk[k.mk].regios, l = nl.plaats.filter((x) => regios.includes(x.regio) && (x.naam === k.basis.naam && afstandM(x.ll, k.basis.ll) < 500 || p.some((q) => afstandM(q.ll, x.ll) < 7500))); return l.sort((a, b) => b.inwoners - a.inwoners).slice(0, 18); }
export function kamerVan(k: Korps, nl: Nederland, straten: Straat[], id: string): Kamer | { fout: string } {
  const rijdt = inzetbaar(k); if (!rijdt.length) return { fout: 'Geen enkel voertuig heeft genoeg mensen. Neem eerst personeel aan.' }; if (straten.length < 8) return { fout: 'De straten in je gebied konden niet worden opgehaald. Probeer het zo nog eens.' };
  const posten = k.posten.map((x) => nl.opPost.get(x)!), grond = posten.filter((p) => p.soort !== 'he'), mid = k.basis.ll, zorg = [...new Set([...dichtst(nl.zorg.filter((z) => z.soort === 'zu'), mid, 1), ...dichtst(nl.zorg.filter((z) => z.soort === 'zs' || z.soort === 'zu'), mid, 4), ...grond.flatMap((p) => dichtst(nl.zorg.filter((z) => z.soort === 'zs' || z.soort === 'zu'), p.ll, 2)), ...dichtst(nl.zorg.filter((z) => z.soort === 'zp'), mid, 2), ...dichtst(nl.zorg.filter((z) => z.soort === 'rv'), mid, 2)])].slice(0, 16);
  const wegen = nl.weg.filter((w) => grond.some((p) => afstandM(p.ll, w.ll) < 9000)).slice(0, 14), plekken: Plek[] = [...posten.map((p): Plek => ({ id: p.id, straat: p.straat || p.plaats, plaats: p.plaats, ll: p.ll, soort: 'post', naam: p.naam })), ...zorg.map((z): Plek => ({ id: z.id, straat: z.straat || z.plaats, plaats: z.plaats, ll: z.ll, soort: 'ziekenhuis', naam: z.naam })), ...wegen.map((w, i): Plek => ({ id: `snel-${i}`, straat: w.weg, plaats: w.plaats, ll: w.ll, soort: 'adres' })), ...straten.map((s, i): Plek => ({ id: `s${i}`, straat: s.straat, plaats: s.plaats, ll: s.ll, soort: 'adres' }))];
  const eenheden: Vast[] = rijdt.map((w) => ({ id: w.id, rol: w.rol, dienst: ROLDIENST[w.rol], naam: `${ROL[w.rol]} ${nl.opPost.get(w.post)!.plaats}`, thuis: w.post, uitruk: WAGEN[w.rol].uitruk })), bedden: Bedden = {}; for (const z of zorg) bedden[z.id] = BED[z.soort] ?? { AFD: 10 };
  return { id, naam: `Korps ${k.basis.naam}`, uitleg: '', midden: mid, plekken, eenheden, inzet: {}, bedden, belasting: drukteVoor(rijdt, k.drukte), opties: {} };
}
