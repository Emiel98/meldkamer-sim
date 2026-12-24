import { ROL, type Dienst, type Rol } from './eenheden';
import { afstandM } from './gebied';
import type { Spec } from './korps';
import { MELDINGEN } from './meldingen';
import type { Nederland, Post, Postsoort } from './nederland';

/** Alles wat de beheerder zelf kan instellen: prijzen, salaris, acties, posten en een mededeling. */
export type Actiesoort = 'salaris' | 'opleiding' | 'korting' | 'ramp' | 'cadeau';
/** `x` hangt van de soort af: procenten salaris, procenten van de lestijd, procenten korting, procenten salaris voor de ramp, of euro's. */
export interface Actie { id: string; soort: Actiesoort; naam: string; van: number; tot: number; x: number; /** melding die bij een ramp hoort */ m?: string }
export interface Mededeling { id: string; tekst: string; tot: number }
export interface Regels { v: number; wagen: Partial<Record<Rol, number>>; post: Partial<Record<Postsoort, number>>; les: Partial<Record<Spec, number>>; /** aannemen zonder specialisatie */ mens: number; start: number; /** procenten van het gewone salaris */ loon: number; /** procenten van de gewone lestijd */ lestijd: number; acties: Actie[]; bij: Post[]; weg: string[]; bericht: Mededeling | null }
export const STANDAARDREGELS: Regels = { v: 0, wagen: {}, post: {}, les: {}, mens: 1000, start: 5000, loon: 100, lestijd: 100, acties: [], bij: [], weg: [], bericht: null };
export const ACTIE: Record<Actiesoort, { naam: string; eenheid: string; min: number; max: number; begin: number }> = {
  salaris: { naam: 'Meer salaris', eenheid: '% van het gewone salaris', min: 110, max: 500, begin: 200 }, opleiding: { naam: 'Snellere opleiding', eenheid: '% van de gewone tijd', min: 5, max: 95, begin: 50 }, korting: { naam: 'Korting op alles', eenheid: '% korting', min: 5, max: 45, begin: 20 },
  ramp: { naam: 'Grote melding voor iedereen', eenheid: '% salaris voor deze melding', min: 100, max: 500, begin: 200 }, cadeau: { naam: 'Geld voor iedereen', eenheid: 'euro per korps', min: 100, max: 1_000_000, begin: 5000 },
};
let nu_ = STANDAARDREGELS;
/** De regels gelden voor de aanroepen die hierna meteen volgen. Zet er op de server nooit een `await` tussen. */
export const zetRegels = (r: Regels | null | undefined): void => { nu_ = r ?? STANDAARDREGELS; }, regels = (): Regels => nu_;
export const loopt = (a: Actie, nu: number): boolean => a.van <= nu && a.tot > nu;
export const actief = (soort: Actiesoort, nu: number): Actie[] => nu_.acties.filter((a) => a.soort === soort && loopt(a, nu));
/** Wat spelers mogen weten: geen acties die pas later beginnen. */
export const openbaar = (r: Regels, nu: number): Regels => ({ ...r, acties: r.acties.filter((a) => a.van < nu + 10 * 60_000 && a.tot > nu - 3 * 3600_000), bericht: r.bericht && r.bericht.tot > nu ? r.bericht : null });
/** Nederland met de posten die de beheerder toevoegde, zonder wat hij verborg. Wie een verborgen post al had, houdt hem. */
export function metPosten(nl: Nederland, r: Regels): Nederland { if (!r.bij.length && !r.weg.length) return nl; const alle = [...nl.post, ...r.bij], weg = new Set(r.weg); return { ...nl, post: alle.filter((p) => !weg.has(p.id)), opPost: new Map(alle.map((p) => [p.id, p])) }; }

export type RegelActie = { d: 'prijzen'; wagen?: unknown; post?: unknown; les?: unknown; mens?: unknown; start?: unknown; loon?: unknown; lestijd?: unknown } | { d: 'actie'; actie: Partial<Actie> } | { d: 'actieweg'; id: string } | { d: 'post'; soort: Postsoort; naam: string; straat: string; ll: [number, number] } | { d: 'verberg'; id: string; weg: boolean } | { d: 'bericht'; tekst: string; uren: number };
const ROLLEN = Object.keys(ROL) as Rol[], POSTEN: Postsoort[] = ['po', 'br', 'am', 'he'], heel = (v: unknown, min: number, max: number): number | null => { const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() ? Number(v) : NaN; return Number.isFinite(n) && n >= min && n <= max ? Math.round(n) : null; };
const net = (v: unknown, max: number): string => (typeof v === 'string' ? v.normalize('NFC').replace(/[\p{Cc}\p{Cf}<>]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, max) : '');
/** Alleen bedragen die afwijken van de gewone prijs worden bewaard. */
const lijst = <T extends string>(ruw: unknown, namen: readonly T[], gewoon: Record<T, number>): Partial<Record<T, number>> | null => { const uit: Partial<Record<T, number>> = {}; for (const [k, v] of Object.entries((ruw ?? {}) as Record<string, unknown>)) { if (!namen.includes(k as T)) continue; const n = heel(v, 0, 1_000_000); if (n === null) return null; if (n !== gewoon[k as T]) uit[k as T] = n; } return uit; };
export interface Gewoon { wagen: Record<Rol, number>; post: Record<Postsoort, number>; les: Record<Spec, number> }
const euro = (n: number): string => `€ ${n.toLocaleString('nl-NL')}`;
/** Voert één wijziging van de beheerder uit. `wat` komt in het logboek. */
export function doeRegels(oud: Regels, a: RegelActie, nl: Nederland, gewoon: Gewoon, nu: number, id: string): { r: Regels; wat: string } | { fout: string } {
  const r: Regels = { ...structuredClone(oud), v: oud.v + 1 }; r.acties = r.acties.filter((x) => x.tot > nu - 90 * 86400_000);
  switch (a?.d) {
    case 'prijzen': {
      const w = lijst(a.wagen, ROLLEN, gewoon.wagen), p = lijst(a.post, POSTEN, gewoon.post), l = lijst(a.les, Object.keys(gewoon.les) as Spec[], gewoon.les), m = heel(a.mens, 0, 100_000), s = heel(a.start, 0, 10_000_000), loon = heel(a.loon, 10, 1000), t = heel(a.lestijd, 1, 500);
      if (!w || !p || !l || m === null || s === null) return { fout: 'Vul overal een heel bedrag in, vanaf 0 euro.' }; if (loon === null || t === null) return { fout: 'Salaris mag 10 tot 1000 procent zijn, de lestijd 1 tot 500 procent.' };
      const n = [...ROLLEN.map((k) => (oud.wagen[k] ?? -1) !== (w[k] ?? -1)), ...POSTEN.map((k) => (oud.post[k] ?? -1) !== (p[k] ?? -1)), ...(Object.keys(gewoon.les) as Spec[]).map((k) => (oud.les[k] ?? -1) !== (l[k] ?? -1)), oud.mens !== m, oud.start !== s].filter(Boolean).length, wat = [n ? `${n} ${n === 1 ? 'prijs' : 'prijzen'} gewijzigd` : '', loon !== oud.loon ? `salaris op ${loon}%` : '', t !== oud.lestijd ? `lestijd op ${t}%` : ''].filter(Boolean);
      if (!wat.length) return { fout: 'Er is niets veranderd.' }; Object.assign(r, { wagen: w, post: p, les: l, mens: m, start: s, loon, lestijd: t }); return { r, wat: wat.join(', ').replace(/^./, (c) => c.toUpperCase()) };
    }
    case 'actie': {
      const x = a.actie ?? {}, so = Object.hasOwn(ACTIE, String(x.soort)) ? (x.soort as Actiesoort) : null; if (!so) return { fout: 'Kies wat voor actie het is.' }; const e = ACTIE[so], n = heel(x.x, e.min, e.max), van = heel(x.van, nu - 86400_000, nu + 400 * 86400_000), tot = heel(x.tot, nu + 60_000, nu + 400 * 86400_000), naam = net(x.naam, 60) || e.naam;
      if (n === null) return { fout: `Kies een getal van ${e.min.toLocaleString('nl-NL')} tot ${e.max.toLocaleString('nl-NL')}.` }; if (van === null || tot === null || tot <= van) return { fout: 'Het einde moet na het begin liggen, en nog niet voorbij zijn.' }; if (so === 'ramp' && !MELDINGEN.some((m) => m.id === x.m && !m.rit && !m.geen)) return { fout: 'Kies welke melding iedereen krijgt.' }; if (r.acties.filter((y) => y.tot > nu).length >= 20) return { fout: 'Er staan al twintig acties klaar. Haal er eerst een weg.' };
      r.acties.push({ id, soort: so, naam, van, tot, x: n, ...(so === 'ramp' ? { m: x.m } : {}) }); r.acties.sort((p, q) => p.van - q.van); return { r, wat: `Actie klaargezet: ${naam}` };
    }
    case 'actieweg': { const x = r.acties.find((y) => y.id === a.id); if (!x) return { fout: 'Deze actie bestaat niet meer.' }; r.acties = r.acties.filter((y) => y !== x); return { r, wat: `Actie gestopt: ${x.naam}` }; }
    case 'post': {
      const naam = net(a.naam, 60), straat = net(a.straat, 40), [lo, la] = Array.isArray(a.ll) ? a.ll.map(Number) : []; if (!POSTEN.includes(a.soort)) return { fout: 'Kies wat voor post het is.' }; if (naam.length < 3) return { fout: 'Geef de post een naam.' }; if (!(lo > 3.2 && lo < 7.3 && la > 50.7 && la < 53.7)) return { fout: 'Tik op de kaart waar de post staat.' };
      const pl = nl.plaats.reduce((x, y) => (afstandM(y.ll, [lo, la]) < afstandM(x.ll, [lo, la]) ? y : x)); if (afstandM(pl.ll, [lo, la]) > 15_000) return { fout: 'Hier ligt geen Nederlandse plaats in de buurt.' }; if (r.bij.length >= 500) return { fout: 'Er zijn al vijfhonderd posten toegevoegd.' }; r.bij.push({ id: `e${id}`, soort: a.soort, naam, straat, plaats: pl.naam, ll: [Math.round(lo * 1e4) / 1e4, Math.round(la * 1e4) / 1e4], regio: pl.regio }); return { r, wat: `Post toegevoegd: ${naam}, ${pl.naam}` };
    }
    case 'verberg': { const p = [...nl.post, ...r.bij].find((x) => x.id === a.id); if (!p) return { fout: 'Deze post bestaat niet.' }; r.weg = r.weg.filter((x) => x !== p.id); if (a.weg) r.weg.push(p.id); return { r, wat: `Post ${a.weg ? 'verborgen' : 'weer zichtbaar'}: ${p.naam}, ${p.plaats}` }; }
    case 'bericht': { const t = net(a.tekst, 300), u = heel(a.uren, 1, 24 * 60); if (!t) { if (!r.bericht) return { fout: 'Typ eerst een bericht.' }; r.bericht = null; return { r, wat: 'Mededeling weggehaald' }; } if (u === null) return { fout: 'Kies hoe lang het bericht blijft staan.' }; r.bericht = { id, tekst: t, tot: nu + u * 3600_000 }; return { r, wat: `Mededeling: ${t}` }; }
    default: return { fout: 'Onbekende opdracht.' };
  }
}
export const bedrag = euro;

/* ---------- Het korps van een speler aanpassen ---------- */
export type BeheerActie = { d: 'geld'; b: number; reden: string } | { d: 'wagen'; rol: Rol; post: string } | { d: 'wagenweg'; id: string } | { d: 'mens'; dienst: Dienst; spec?: Spec; post: string } | { d: 'mensweg'; id: string } | { d: 'post'; id: string } | { d: 'postweg'; id: string } | { d: 'lesklaar' } | { d: 'opnieuw' };
export interface Logregel { t: number; wat: string; toestel: string; /** welke beheerder het deed */ wie?: string }
