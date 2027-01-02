/** Wachten bij een vol bureau of ziekenhuis, en zelf mensen overbrengen: arrestanten naar een gevangenis en patiënten naar de revalidatie. */
import { type Eenheid, vast } from '../eenheden';
import { bureaus, gevangenissen, plek, type Plek, plekNaam, ziekenhuizen } from '../gebied';
import { groepVan } from '../groep';
import { celPlek } from '../meenemen';
import { plus } from '../regels';
import { type Routes, schatRit, wagensoort } from '../route';
import { heeftRol } from '../uitvoering';
import { AFD, type Patient } from '../zorg';
import { alarmeer, hierna } from './alarm';
import { eenheid, id, logt, noteer, takenVan, wieNr } from './basis';
import { heeftCellen, vrijeCellen } from './cel';
import { nieuwIncident } from './gesprek';
import { schatting, vrij } from './kiezen';
import { boekPlek, capaciteit, patCode, postTijd } from './patient';
import { praat, roep, zend } from './porto';
import { los, naarHuis, vertrek } from './rijden';
import type { Actie, Cel, Incident, Spel, Zaak } from './types';
import { zelfDicht } from './verdachte';

const zaakBij = (s: Spel, e: Eenheid): Incident | undefined => s.incidenten.find((i) => i.id === e.incident);
/** Een vraag over dit wachten hoeft niet meer te worden beantwoord. */
function vraagWeg(s: Spel, e: Eenheid, soort: 'cel' | 'bed'): void {
  for (const p of s.porto) if (p.eenheid === e.id && p.soort === soort && p.vraag) p.antwoord ??= s.tijd;
  if (!e.sa) return;
  e.sa = e.sa.filter((q) => q.soort !== soort);
  if (!e.sa.length) e.sa = undefined;
}
function wachtKlaar(s: Spel, e: Eenheid): void {
  if (e.wacht) vraagWeg(s, e, e.wacht.op);
  delete e.wacht;
  delete e.wachtCel;
}

/* ---------- Wachten ---------- */
export const hoogstWacht = (op: 'cel' | 'bed'): number => 60 * (op === 'cel' ? plus().celWacht : plus().bedWacht);
/** Zo lang staat deze eenheid hooguit nog te wachten, in seconden. */
export const wachtRest = (s: Spel, e: Eenheid): number =>
  e.wacht ? Math.max(0, e.wacht.sinds + hoogstWacht(e.wacht.op) - s.tijd) : 0;
/** Er is geen cel vrij: de eenheid blijft voor de deur staan, met de verdachte in de auto. */
export function wachtOpCel(s: Spel, e: Eenheid, i: Incident): void {
  e.wachtCel = true;
  e.wacht = { op: 'cel', sinds: s.tijd };
  e.tot = undefined;
  noteer(s, i, 'SYS', `Geen cel vrij bij ${plekNaam(e.plek)}, ${e.id} wacht`);
  if (!s.porto.some((p) => p.eenheid === e.id && p.soort === 'cel' && p.incident === i.id))
    vraagCel(s, e, i, `Wij staan bij ${plekNaam(e.plek)}, maar alle cellen zitten vol. Wat doen wij met de verdachte?`);
}
export const vraagCel = (s: Spel, e: Eenheid, i: Incident, tekst: string): void =>
  praat(s, e, tekst, { vraag: true, incident: i.id, soort: 'cel' });
/** Eén tel wachten. Spoed gaat voor: dan neemt een collega het over. Na de langste wachttijd lost het altijd op. */
export function stapWacht(s: Spel, r: Routes, e: Eenheid): void {
  const w = e.wacht;
  if (!w) return;
  if (e.status !== (w.op === 'cel' ? 'OV' : 'AZ')) {
    wachtKlaar(s, e);
    return;
  }
  const i = zaakBij(s, e),
    p = s.patienten.find((x) => x.id === e.pat),
    plekVrij = w.op === 'cel' ? vrijeCellen(s, e.plek, e.id) > 0 : !p || boekPlek(s, p, e.plek),
    spoed = hierna(s, e)[0]?.prio === 1,
    lang = wachtRest(s, e) <= 0;
  if (!plekVrij && !spoed && !lang) return;
  wachtKlaar(s, e);
  e.tot = s.tijd + 60;
  if (w.op === 'bed') {
    if (plekVrij) e.tot = s.tijd + 240 * postTijd(e);
    praat(
      s,
      e,
      plekVrij
        ? 'Er is een bed vrij. Wij dragen de patiënt nu over.'
        : 'Een verpleegkundige neemt de patiënt van ons over in de gang.',
    );
    return;
  }
  if (plekVrij) {
    e.tot = s.tijd + 120;
    praat(s, e, 'Er is een cel vrij. Wij brengen de verdachte naar binnen.', { incident: i?.id });
  } else if (spoed)
    praat(s, e, 'Een collega op het bureau let op de verdachte. Wij gaan zo rijden.', { incident: i?.id });
  else if (plus().celVrij && i) laatVrij(s, r, e, i);
  else praat(s, e, 'Het bureau heeft toch nog een plek gevonden.', { incident: i?.id });
}

/* ---------- Kiezen bij volle cellen ---------- */
/** De zaak van een eenheid die met een verdachte bij of op weg naar een vol bureau is. Alleen dan is er iets te kiezen. */
export function celKeuze(s: Spel, e: Eenheid): Incident | undefined {
  const i = zaakBij(s, e);
  if (!i || !s.zaken[i.zaak]?.vervolg || !(e.status === 'VV' || e.status === 'OV')) return undefined;
  const naar = e.status === 'VV' ? e.rit?.naar : e.plek;
  return e.wacht?.op === 'cel' || (e.status === 'VV' && naar && heeftCellen(naar) && !vrijeCellen(s, naar, e.id))
    ? i
    : undefined;
}
/** Andere bureaus met een vrije cel, de dichtstbijzijnde eerst. */
export const vrijeBureaus = (s: Spel, e: Eenheid, n = 3): { id: string; vrij: number; tijd: number }[] =>
  bureaus()
    .filter((b) => b.id !== (e.rit?.naar ?? e.plek) && heeftCellen(b.id))
    .map((b) => ({ id: b.id, vrij: vrijeCellen(s, b.id), tijd: schatting(e, b.id, undefined, 2) }))
    .filter((b) => b.vrij > 0)
    .sort((a, b) => a.tijd - b.tijd)
    .slice(0, n);
/** De verdachte mag gaan en krijgt later bericht. Dat levert geen cel op, maar ook geen vervoer. */
function laatVrij(s: Spel, r: Routes, e: Eenheid, i: Incident): void {
  const z = s.zaken[i.zaak],
    n = z.boef?.n ?? 1;
  wachtKlaar(s, e);
  vraagWeg(s, e, 'cel');
  if (z.boef) z.boef.over = s.tijd;
  s.vrijgelaten = (s.vrijgelaten ?? 0) + n;
  zend(
    s,
    e,
    {
      tekst: `${n > 1 ? `De ${n} verdachten zijn` : 'De verdachte is'} vrijgelaten en ${n > 1 ? 'krijgen' : 'krijgt'} later bericht. Wij zijn weer vrij.`,
      incident: i.id,
    },
    1,
  );
  los(s, r, i, e);
  zelfDicht(s, r, i, `${n > 1 ? `${n} verdachten` : 'Verdachte'} vrijgelaten, er was geen cel vrij. Incident gesloten`);
}
export function kiesCel(s: Spel, r: Routes, a: Extract<Actie, { d: 'arrestant' }>, wie: string): void {
  const e = eenheid(s, a.eenheid),
    i = e && celKeuze(s, e);
  if (!e || !i) return;
  if (!a.naar) {
    roep(s, e, wie, 'Laat de verdachte maar vrij. Hij krijgt later bericht.');
    laatVrij(s, r, e, i);
    return;
  }
  if (!heeftCellen(a.naar) || !vrijeCellen(s, a.naar) || a.naar === (e.rit?.naar ?? e.plek)) return;
  wachtKlaar(s, e);
  vraagWeg(s, e, 'cel');
  const z = s.zaken[i.zaak];
  if (z.waar) z.waar = { ...z.waar, naar: a.naar };
  i.rit = { ...i.rit, naar: a.naar };
  e.status = 'VV';
  e.tot = undefined;
  vertrek(s, r, e, a.naar, i.prio ?? 2);
  roep(s, e, wie, `Breng de verdachte naar ${plekNaam(a.naar)}.`);
  zend(s, e, { tekst: `Begrepen, ${plekNaam(a.naar)}.`, af: true }, 3);
  noteer(s, i, wieNr(wie), `Andere bestemming: ${plekNaam(a.naar)}`);
}

/* ---------- Arrestanten naar de gevangenis ---------- */
/** Is er al iemand onderweg voor deze persoon of dit bed? */
const loopt = (s: Spel, zid: string | undefined): boolean =>
  !!zid && !s.zaken[zid]?.klaar && s.incidenten.some((i) => i.zaak === zid && i.status === 'open');
/** Wie er door jouw politie op dit bureau vastzit, en nog niet wordt opgehaald. */
export const inDeCel = (s: Spel, bureau: string): Cel[] =>
  (s.cellen ?? []).filter((c) => c.plek === bureau && c.tot > s.tijd && !loopt(s, c.mee));
/** Voertuigen die nu kunnen rijden, wie het meeste meeneemt en het dichtstbij is eerst. */
const rijders = (s: Spel, van: string, kan: (e: Eenheid) => number): Eenheid[] =>
  s.eenheden
    .filter((e) => vrij(e) && !e.oefent && kan(e) > 0)
    .map((e) => ({ e, n: kan(e), t: schatRit(e.ll, plek(van).ll, { prio: 3, soort: wagensoort(vast(e.id)) }) }))
    .sort((a, b) => b.n - a.n || a.t - b.t)
    .map((x) => x.e);
export const busKeuzes = (s: Spel, bureau: string): Eenheid[] => rijders(s, bureau, (e) => celPlek(vast(e.id)));
const dichtbij = (l: Plek[], van: string): Plek[] => {
  const ll = plek(van).ll;
  return [...l].sort((a, b) => schatRit(ll, a.ll, { prio: 3 }) - schatRit(ll, b.ll, { prio: 3 }));
};
export const celDoelen = (bureau: string): Plek[] => dichtbij(gevangenissen(), bureau);
const nieuweZaak = (s: Spel, m: string, van: string, naar: string): Zaak => {
  const zid = id(s, 'z');
  return (s.zaken[zid] = {
    id: zid,
    m,
    w: 0,
    begon: s.tijd,
    gemist: 0,
    extra: [],
    extern: {},
    geweest: [],
    waar: { plek: van, naam: '', naar },
    vervoer: true,
  });
};
export function haalArrestanten(s: Spel, r: Routes, a: Extract<Actie, { d: 'haal' }>, wie: string): void {
  const e = eenheid(s, a.eenheid),
    l = inDeCel(s, a.van);
  if (!plus().busAan || !e || !l.length || !busKeuzes(s, a.van).includes(e)) return;
  if (!gevangenissen().some((p) => p.id === a.naar) || !takenVan(s, wie).includes(groepVan(vast(e.id)))) return;
  const n = Math.min(l.length, celPlek(vast(e.id))),
    z = nieuweZaak(s, 'overbreng', a.van, a.naar);
  z.boef = { wie: '', n };
  for (const c of l.slice(0, n)) c.mee = z.id;
  const i = nieuwIncident(
    s,
    z.id,
    wie,
    'Meldkamer',
    { plek: a.van, soort: 'arrestant', prio: 3, rit: { naar: a.naar } },
    false,
  );
  noteer(s, i, wieNr(wie), `${n === 1 ? 'Eén arrestant' : `${n} arrestanten`} naar ${plekNaam(a.naar)}`);
  i.keuze = [e.id];
  alarmeer(s, r, i, wie);
}
/** De bus rijdt weg: wie er mee is, houdt geen cel meer bezet. */
export function uitCel(s: Spel, z: Zaak, e: Eenheid): void {
  const mee = (s.cellen ?? []).filter((c) => c.mee === z.id).slice(0, Math.max(1, celPlek(vast(e.id))));
  s.cellen = (s.cellen ?? []).filter((c) => !mee.includes(c));
  if (z.boef) z.boef.n = Math.max(1, mee.length);
}

/* ---------- Patiënten naar de revalidatie ---------- */
/** Een plek om te herstellen heeft alleen een verpleegafdeling. */
export const isHerstel = (s: Spel, p: Plek): boolean =>
  (Object.keys(AFD) as (keyof typeof AFD)[]).every((a) => (a === 'AFD') === capaciteit(s, p.id, a) > 0);
export const herstelplekken = (s: Spel, van: string): Plek[] =>
  dichtbij(
    ziekenhuizen().filter((p) => p.id !== van && isHerstel(s, p)),
    van,
  );
/** Patiënten van jou die genoeg zijn opgeknapt om naar de revalidatie te gaan. */
export const teVerplaatsen = (s: Spel): { p: Patient; van: string; bed: string }[] =>
  !plus().revAan
    ? []
    : s.bedden.flatMap((b) => {
        const p = s.patienten.find((x) => x.id === b.pat);
        return p?.status === 'over' &&
          b.tot > s.tijd &&
          s.tijd - b.van >= plus().revNa * 60 &&
          !isHerstel(s, plek(b.plek)) &&
          !Object.values(s.zaken).some((z) => z.bed === b.id && loopt(s, z.id))
          ? [{ p, van: b.plek, bed: b.id }]
          : [];
      });
export const ritKeuzes = (s: Spel, van: string): Eenheid[] =>
  rijders(s, van, (e) => (vast(e.id).rol === 'ZA' ? 2 : heeftRol(vast(e.id), ['AMB']) ? 1 : 0));
export function brengPatient(s: Spel, r: Routes, a: Extract<Actie, { d: 'breng' }>, wie: string): void {
  const x = teVerplaatsen(s).find((q) => q.p.id === a.pat),
    e = eenheid(s, a.eenheid);
  if (!x || !e || !ritKeuzes(s, x.van).includes(e)) return;
  if (!herstelplekken(s, x.van).some((p) => p.id === a.naar) || !takenVan(s, wie).includes(groepVan(vast(e.id))))
    return;
  const z = nieuweZaak(s, 'revalidatie', x.van, a.naar);
  z.bed = x.bed;
  s.patienten.push({
    id: id(s, 'x'),
    zaak: z.id,
    code: 'RIT',
    wat: 'Gaat naar de revalidatie',
    oud: x.p.oud,
    sekse: x.p.sekse,
    afd: 'AFD',
    kleur: 3,
    mee: true,
    status: 'plaats',
    toestand: 100,
  });
  const i = nieuwIncident(
    s,
    z.id,
    wie,
    'Meldkamer',
    { plek: x.van, soort: 'vervoer', prio: 3, rit: { naar: a.naar } },
    false,
  );
  noteer(s, i, wieNr(wie), `${patCode(x.p)} naar ${plekNaam(a.naar)}`);
  i.keuze = [e.id];
  alarmeer(s, r, i, wie);
}
/** De patiënt vertrekt: zijn bed in het ziekenhuis is weer vrij. */
export function bedVrij(s: Spel, z: Zaak): void {
  if (z.bed) s.bedden = s.bedden.filter((b) => b.id !== z.bed);
}

/** Wie is overgebracht, is er: het incident sluit en je krijgt salaris. Dat telt één keer. */
export function vervoerKlaar(s: Spel, r: Routes, z: Zaak, e: Eenheid): void {
  const i = s.incidenten.find((x) => x.zaak === z.id);
  if (!z.vervoer || z.gebracht) return;
  z.gebracht = true;
  const naar = z.waar?.naar ?? e.plek,
    n = z.boef?.n ?? 1,
    boef = z.m === 'overbreng',
    wat = boef ? (n > 1 ? `${n} arrestanten` : 'De arrestant') : 'De patiënt';
  if (i) {
    if (i.eenheden.includes(e.id)) los(s, r, i, e);
    zelfDicht(s, r, i, `${wat} overgedragen bij ${plekNaam(naar)}. Incident gesloten`);
  } else if (e.incident) naarHuis(s, r, e);
  z.klaar = true;
  s.cijfers.push({
    zaak: z.id,
    titel: boef ? 'Arrestanten overgebracht' : 'Patiënt naar de revalidatie',
    plaats: `${plekNaam(z.waar?.plek ?? naar)} naar ${plekNaam(naar)}`,
    cijfer: 10,
    verhaal: boef
      ? `${wat} ${n > 1 ? 'zitten' : 'zit'} nu in ${plekNaam(naar)}. Er ${n > 1 ? `zijn ${n} cellen` : 'is een cel'} vrij op het bureau.`
      : `De patiënt herstelt nu verder in ${plekNaam(naar)}. Het bed in het ziekenhuis is weer vrij.`,
    goed: [],
    beter: [],
  });
  logt(s, e.id, `${wat} overgebracht naar ${plekNaam(naar)}`, { eenheid: e.id });
}
