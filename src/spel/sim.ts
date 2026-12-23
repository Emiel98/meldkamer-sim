import { adresTekst, JA, melding, MELDINGEN, soort, vul, WEETNIET, type Melding, type Nodig, type SoortId, type Waar } from './meldingen';
import { DIENST, VLOOT, vast, type Dienst, type Eenheid, type Rol } from './eenheden';
import { ADRESSEN, afstandM, plek, ZIEKENHUISNAAM, ZIEKENHUIZEN, type LL } from './gebied';
import { duur as ritDuur, omleiden, opRit, schatSec, type Routes } from './route';
import { vraag } from './vragen';

/** Een echte gebeurtenis in de wereld. De speler ziet hem alleen via bellers en eenheden. */
export interface Zaak { id: string; m: string; w: number; begon: number; dubbelOp?: number; terugOp?: number; /** aantal keer opgehangen zonder hulp */ gemist: number; laterGemeld?: number; klaar?: boolean }
export interface Regel { id: number; w: 'j' | 'b' | 's'; t: string; /** sleutel waarmee de server de zin kan uitspreken */ stem?: string }
export interface Gesprek { id: string; zaak: string; soort: 'eerste' | 'dubbel' | 'terug'; begon: number; status: 'belt' | 'gesprek' | 'wacht' | 'klaar' | 'gemist'; /** sinds wanneer de beller in de wacht staat */ wachtOp?: number; opgenomen?: number; einde?: number; regels: Regel[]; gevraagd: string[]; bezig: boolean; incident?: string; /** wat al is ingevuld voordat er een incident is */ voor: Voor }
export type Voor = Partial<Pick<Incident, 'soort' | 'prio' | 'plek' | 'nr'>>;
export interface Notitie { t: number; wie: string; tekst: string }
export interface Incident { id: string; zaak: string; gemaakt: number; soort?: SoortId; prio?: 1 | 2 | 3; plek?: string; nr?: string; melder: string; kladblok: Notitie[]; keuze: string[]; eenheden: string[]; alarm?: number; alarmPrio?: number; terplaatse: Record<string, number>; compleet?: number; klaarOp?: number; status: 'open' | 'afgehandeld' | 'gesloten'; laatsteVraag?: number; overbodig: number; ingezet: string[] }
export interface Porto { id: string; eenheid: string; dienst: Dienst; t: number; tekst: string; /** wacht op antwoord van de centralist */ vraag: boolean; incident?: string; antwoord?: number }
export interface Cijfer { zaak: string; titel: string; plaats: string; cijfer: number; verhaal: string; goed: string[]; beter: string[]; aanrij?: number }
export interface Instelling { duur: number; drukte: 'rustig' | 'normaal' | 'druk' }
export interface Spel {
  versie: 1; tijd: number; begin: number; inst: Instelling; tempo: number; pauze: boolean; zaad: number; volg: number; afgelopen?: boolean;
  zaken: Record<string, Zaak>; rooster: { t: number; m: string; w: number }[]; gesprekken: Gesprek[]; incidenten: Incident[]; eenheden: Eenheid[]; porto: Porto[]; cijfers: Cijfer[]; actief?: string;
}
export type Actie =
  | { d: 'tempo'; x: number } | { d: 'pauze'; aan: boolean } | { d: 'neemop'; id: string } | { d: 'ophangen' } | { d: 'vraag'; id: string } | { d: 'zeg'; tekst: string } | { d: 'antwoord'; gesprek: string; tekst: string; vragen: string[]; stem?: string }
  | { d: 'voor'; veld: Voor } | { d: 'maak' } | { d: 'koppel'; incident: string } | { d: 'kies'; incident: string } | { d: 'form'; incident: string; veld: Voor } | { d: 'notitie'; incident: string; tekst: string }
  | { d: 'keuze'; incident: string; eenheid: string } | { d: 'voorstel'; incident: string } | { d: 'leeg'; incident: string } | { d: 'alarmeer'; incident: string } | { d: 'terugroep'; incident: string; eenheid: string } | { d: 'sluit'; incident: string } | { d: 'porto'; id: string } | { d: 'extra'; m: string; w: number } | { d: 'stop' };

export const START = 20 * 3600 + 30 * 60;
export const klok = (s: Spel, t = s.tijd, sec = true): string => { const x = Math.floor(s.begin + t) % 86400, f = (n: number) => String(n).padStart(2, '0'); return `${f(Math.floor(x / 3600))}:${f(Math.floor(x / 60) % 60)}${sec ? `:${f(x % 60)}` : ''}`; };
const kans = (s: Spel): number => { s.zaad = (Math.imul(s.zaad, 1103515245) + 12345) & 0x7fffffff; return s.zaad / 0x7fffffff; };
const id = (s: Spel, v: string): string => `${v}${++s.volg}`;
const TUSSEN = { rustig: 330, normaal: 220, druk: 130 };

export function nieuwSpel(inst: Instelling, zaad: number): Spel {
  const s: Spel = { versie: 1, tijd: 0, begin: START, inst, tempo: 2, pauze: false, zaad: (zaad & 0x7fffffff) || 1, volg: 1000, zaken: {}, rooster: [], gesprekken: [], incidenten: [], porto: [], cijfers: [], eenheden: VLOOT.map((v): Eenheid => ({ id: v.id, status: v.dienst === 'po' ? 'VR' : 'OP', ll: plek(v.thuis).ll, hoek: 0, plek: v.thuis })) };
  const stapel: string[] = []; let t = 6, eerste = true, vorige = '';
  while (t < inst.duur - 240) {
    if (!stapel.length) { stapel.push(...MELDINGEN.map((m) => m.id)); for (let i = stapel.length - 1; i > 0; i--) { const j = Math.floor(kans(s) * (i + 1)); [stapel[i], stapel[j]] = [stapel[j], stapel[i]]; } }
    // De eerste melding is rustig, zodat je kunt wennen.
    let k = stapel.length - 1; if (eerste) k = stapel.findIndex((x) => x === 'valtrap'); else if (stapel[k] === vorige && k) k--;
    const m = stapel.splice(k, 1)[0]; vorige = m;
    s.rooster.push({ t, m, w: Math.floor(kans(s) * melding(m).waar.length) });
    t += TUSSEN[inst.drukte] * (0.55 + kans(s) * 0.9) * (eerste ? 1.2 : 1); eerste = false;
  }
  return s;
}

export const zaakVan = (s: Spel, zid: string): { z: Zaak; m: Melding; w: Waar } => { const z = s.zaken[zid], m = melding(z.m); return { z, m, w: m.waar[z.w] }; };
export const gesprekNu = (s: Spel): Gesprek | undefined => s.gesprekken.find((g) => g.status === 'gesprek');
/** Zodra je iemand aan de lijn hebt, ook in de wacht, loopt de tijd gewoon. */
export const aanDeLijn = (s: Spel): boolean => s.gesprekken.some((g) => g.status === 'gesprek' || g.status === 'wacht');
export const incidentNu = (s: Spel): Incident | undefined => s.incidenten.find((i) => i.id === s.actief);
export const eenheid = (s: Spel, eid: string): Eenheid => s.eenheden.find((e) => e.id === eid)!;
export const beller = (s: Spel, g: Gesprek): { naam: string; stem: 'v' | 'm' } => { const { m, w } = zaakVan(s, g.zaak); return g.soort === 'dubbel' && m.dubbel ? m.dubbel : { naam: w.naam, stem: w.stem ?? m.stem }; };
/** Waar de telefoon ongeveer is. */
export const gebied = (s: Spel, g: Gesprek): string => { const { m, w } = zaakVan(s, g.zaak); return m.id === 'aanrijding' ? `${w.detail} bij ${plek(w.plek).plaats}` : plek(w.plek).plaats; };
const noteer = (s: Spel, i: Incident, wie: string, tekst: string): void => { if (!i.kladblok.some((n) => n.tekst === tekst && wie !== 'SYS' && n.wie === wie)) i.kladblok.push({ t: s.tijd, wie, tekst }); };
const zegt = (s: Spel, g: Gesprek, w: Regel['w'], t: string, stem?: string): void => { g.regels.push({ id: ++s.volg, w, t, ...(stem ? { stem } : {}) }); };
const praat = (s: Spel, e: Eenheid, tekst: string, vr: boolean, incident?: string): void => { s.porto.push({ id: id(s, 'p'), eenheid: e.id, dienst: vast(e.id).dienst, t: s.tijd, tekst, vraag: vr, incident }); const i = s.incidenten.find((x) => x.id === incident); if (i) noteer(s, i, e.id, tekst); if (s.porto.length > 60) s.porto.splice(0, s.porto.length - 60); };

export const vrij = (e: Eenheid): boolean => ['VR', 'OP', 'TR'].includes(e.status);
/** Geschatte tijd tot aankomst, inclusief uitrukken. */
export const schatting = (e: Eenheid, naar: string): number => { const ll = plek(naar).ll; return (e.status === 'OP' ? vast(e.id).uitruk : 10) + schatSec(e.ll, ll) * 0.72; };
export function voorstel(s: Spel, i: Incident): string[] {
  if (!i.soort || !i.plek) return [];
  const uit: string[] = [], waar = i.plek;
  for (const [rol, n] of soort(i.soort).inzet) {
    let over = n - i.eenheden.filter((x) => vast(x).rol === rol).length;
    for (const e of s.eenheden.filter((x) => vrij(x) && vast(x.id).rol === rol && !uit.includes(x.id)).sort((a, b) => schatting(a, waar) - schatting(b, waar))) { if (over-- <= 0) break; uit.push(e.id); }
  }
  return uit;
}

/** Hoeveel van wat nodig is, er al staat. */
export function tekort(nodig: Nodig[], rollen: Rol[]): Nodig[] {
  const over = [...rollen], uit: Nodig[] = [];
  for (const x of [...nodig].sort((a, b) => a.rol.length - b.rol.length)) { let k = x.n; for (const rol of x.rol) while (k > 0) { const j = over.indexOf(rol); if (j < 0) break; over.splice(j, 1); k--; } if (k > 0) uit.push({ rol: x.rol, n: k }); }
  return uit;
}
export const nodigNu = (z: Zaak): Nodig[] => { const m = melding(z.m); return [...m.nodig, ...(z.laterGemeld !== undefined && m.later ? m.later.nodig : [])]; };
const goedePlek = (i: Incident, w: Waar): boolean => i.plek === w.plek;

function vertrek(s: Spel, r: Routes, e: Eenheid, naar: string, spoed: boolean): void {
  const delen = e.rit ? omleiden(r, e.rit, s.tijd, naar) : [{ van: e.plek, naar, a: 0, b: 1 }];
  e.rit = { delen, naar, begon: s.tijd, duur: ritDuur(r, delen, spoed), spoed }; e.tot = undefined;
}
function naarHuis(s: Spel, r: Routes, e: Eenheid): void { e.incident = undefined; e.tot = undefined; const t = vast(e.id).thuis; if (!e.rit && e.plek === t) { e.status = vast(e.id).dienst === 'po' ? 'VR' : 'OP'; return; } e.status = vast(e.id).dienst === 'po' ? 'VR' : 'TR'; vertrek(s, r, e, t, false); }
function los(s: Spel, r: Routes, i: Incident, e: Eenheid): void { i.eenheden = i.eenheden.filter((x) => x !== e.id); naarHuis(s, r, e); }

function beoordeel(s: Spel, zid: string): void {
  const { z, m, w } = zaakVan(s, zid); if (z.klaar) return; z.klaar = true;
  const g = s.gesprekken.find((x) => x.zaak === zid && x.opgenomen !== undefined), alle = s.gesprekken.filter((x) => x.zaak === zid && x.opgenomen !== undefined), i = s.incidenten.filter((x) => x.zaak === zid).sort((a, b) => b.ingezet.length - a.ingezet.length)[0];
  const goed: string[] = [], beter: string[] = []; let som = 0, gewicht = 0; const punt = (c: number, k: number) => { som += c * k; gewicht += k; };
  const min = (x: number) => `${Math.floor(x / 60)}:${String(Math.round(x % 60)).padStart(2, '0')}`;
  const wacht = g ? g.opgenomen! - g.begon : 99; punt(wacht <= 12 ? 10 : wacht <= 25 ? 8 : wacht <= 45 ? 5 : 2, 1); if (wacht <= 12) goed.push(`Snel opgenomen, na ${Math.round(wacht)} seconden`); else beter.push(g ? `De beller wachtte ${Math.round(wacht)} seconden` : 'Je hebt niet opgenomen');
  const gevraagd = new Set(alle.flatMap((x) => x.gevraagd)), mis = m.sleutel.filter((x) => !gevraagd.has(x)); punt(10 - (8 * mis.length) / Math.max(1, m.sleutel.length), 2);
  if (!mis.length) goed.push('Alle belangrijke vragen gesteld'); else beter.push(`Niet gevraagd: ${mis.map((x) => vraag(x)?.kort.replace('?', '').toLowerCase()).join(', ')}`);
  const zeg = (m.zeg ?? []).filter((x) => x !== 'onderweg'), hielp = zeg.filter((x) => gevraagd.has(x)); if (zeg.length) { punt(hielp.length ? 10 : 4, m.id === 'reanimatie' ? 3 : 1); if (hielp.length) goed.push(`Goede aanwijzing: ${vraag(hielp[0])?.kort.toLowerCase()}`); else beter.push(`Geef de beller een aanwijzing: ${vraag(zeg[0])?.kort.toLowerCase()}`); }
  let afloop: 'goed' | 'matig' | 'slecht' = 'goed', aanrij: number | undefined;
  if (m.geen) {
    const reed = !!i?.ingezet.length, verwezen = gevraagd.has(m.geen) || gevraagd.has('verwijs') || gevraagd.has('huisarts'); punt(reed ? 1 : verwezen ? 10 : 6, 4);
    if (reed) { beter.push('Hier was geen eenheid nodig'); afloop = 'slecht'; } else if (verwezen) goed.push('Goed doorverwezen'); else { beter.push(`Verwijs door: ${vraag(m.geen)?.kort.toLowerCase()}`); afloop = 'matig'; }
  } else {
    const alarm = i?.alarm !== undefined && g ? i.alarm - g.opgenomen! : undefined;
    if (i?.soort) { const k = m.soort.indexOf(i.soort); punt(k === 0 ? 10 : k > 0 ? 8 : 3, 1); if (k < 0) beter.push(`De juiste soort was ${soort(m.soort[0]).naam}`); } else punt(2, 1);
    if (i?.prio) { punt(i.prio === m.prio ? 10 : Math.abs(i.prio - m.prio) === 1 ? 6 : 2, 1); if (i.prio !== m.prio) beter.push(`Dit was prioriteit ${m.prio}`); } else punt(2, 1);
    if (alarm === undefined) { punt(1, 2); beter.push('Er is geen eenheid gestuurd'); } else { const grens = m.prio === 1 ? 75 : 150; punt(alarm <= grens ? 10 : alarm <= grens * 1.6 ? 8 : alarm <= grens * 3 ? 5 : 3, 2); if (alarm <= grens) goed.push(`Gealarmeerd binnen ${min(alarm)}`); else beter.push(`Alarmeren duurde ${min(alarm)}, stuur al tijdens het gesprek`); }
    const eerste = i ? Object.entries(i.terplaatse).filter(([e]) => m.nodig.some((x) => x.rol.includes(vast(e).rol))).map(([, t]) => t).sort((a, b) => a - b)[0] : undefined; aanrij = eerste !== undefined && g ? eerste - g.opgenomen! : undefined;
    const compleet = i?.compleet !== undefined;
    if (!compleet || aanrij === undefined) { afloop = 'slecht'; punt(aanrij === undefined ? 1 : 3, 4); if (i?.ingezet.length) beter.push('Niet alles wat nodig was, is gekomen'); }
    else { const f = aanrij / m.binnen, c = i!.compleet! - (z.laterGemeld ?? g!.opgenomen!); punt(f <= 1 ? 10 : f <= 1.3 ? 7 : 4, 3); punt(c <= (z.laterGemeld !== undefined ? 900 : m.binnen * 1.5) ? 10 : 6, 1); if (f <= 1) goed.push(`Eerste eenheid ter plaatse na ${min(aanrij)}`); else beter.push(`De eerste eenheid kwam na ${min(aanrij)}, streeftijd is ${min(m.binnen)}`); afloop = f <= 1 && c <= 1500 ? 'goed' : f <= 1.7 ? 'matig' : 'slecht'; }
    if (i && i.overbodig > 0) { punt(Math.max(3, 9 - i.overbodig * 2), 1); beter.push(i.overbodig === 1 ? 'Eén eenheid was niet nodig' : `${i.overbodig} eenheden waren niet nodig`); }
    if (s.incidenten.filter((x) => x.zaak === zid && x.ingezet.length).length > 1) { punt(4, 1); beter.push('Koppel een tweede melder aan het incident dat er al is'); }
    if (z.gemist) { punt(3, 1); beter.push('De beller moest nog een keer bellen'); }
  }
  s.cijfers.push({ zaak: zid, titel: m.geen ? 'Geen spoed' : soort(m.soort[0]).naam, plaats: `${adresTekst(w.plek, w.nr)}, ${plek(w.plek).plaats}`, cijfer: Math.round(Math.max(1, Math.min(10, som / gewicht)) * 10) / 10, verhaal: g ? m[afloop] : 'Niemand nam de telefoon op. Een andere meldkamer heeft de beller geholpen.', goed, beter, aanrij });
}

function ophangen(s: Spel, g: Gesprek): void {
  g.status = 'klaar'; g.einde = s.tijd; g.bezig = false; const { z, m } = zaakVan(s, g.zaak), i = s.incidenten.find((x) => x.zaak === g.zaak);
  if (m.geen) { if (!i?.ingezet.length) beoordeel(s, g.zaak); } else if (!i && g.soort !== 'dubbel') { z.gemist++; if (z.gemist === 1) z.terugOp = s.tijd + 35; else beoordeel(s, g.zaak); }
}
function bel(s: Spel, zid: string, sm: Gesprek['soort']): void { s.gesprekken.push({ id: id(s, 'g'), zaak: zid, soort: sm, begon: s.tijd, status: 'belt', regels: [], gevraagd: [], bezig: false, voor: {} }); }

/** Plaatsen die passen bij wat de beller tot nu toe zei. Een straatnaam kan in meer plaatsen bestaan. */
export function adresKeuzes(s: Spel, g: Gesprek): { plek: string; nr?: string; tekst: string }[] {
  if (!g.gevraagd.includes('adres') && !g.gevraagd.includes('paal')) return [];
  const { m, w } = zaakVan(s, g.zaak), p = plek(w.plek), zeker = g.gevraagd.includes('plaats') || /\{plaats\}/.test(m.antw.adres ?? ''), nr = m.antw.paal && m.id === 'aanrijding' && !g.gevraagd.includes('paal') ? undefined : w.nr;
  return ADRESSEN.filter((x) => (zeker ? x.id === p.id : x.straat === p.straat)).map((x) => ({ plek: x.id, nr, tekst: `${adresTekst(x.id, nr)}, ${x.plaats}` }));
}

/** Wat de beller zegt op een vaste vraag. */
export function antwoordOp(s: Spel, g: Gesprek, v: string): { tekst: string; stem?: string } {
  const { z, m, w } = zaakVan(s, g.zaak), dub = g.soort === 'dubbel' ? m.dubbel : undefined, b = beller(s, g), bron = dub?.antw ?? m.antw;
  if (bron[v]) return { tekst: vul(bron[v], w, b.naam), stem: `${m.id}.${z.w}.${dub ? 'd' : 'e'}.${v}` };
  const lijst = vraag(v)?.groep === 'zeg' ? JA[m.gemoed] : WEETNIET[m.gemoed], k = Math.floor(kans(s) * lijst.length);
  return { tekst: lijst[k], stem: `${m.id}.${z.w}.${dub ? 'd' : 'e'}.${vraag(v)?.groep === 'zeg' ? 'ja' : 'nee'}${k}` };
}
function bekend(s: Spel, g: Gesprek, vs: string[]): void {
  const { m, w } = zaakVan(s, g.zaak), i = s.incidenten.find((x) => x.id === g.incident);
  if (i && vs.includes('naam') && i.melder === 'Melder onbekend') i.melder = beller(s, g).naam;
  for (const v of vs) { if (!vraag(v)) continue; if (!g.gevraagd.includes(v)) g.gevraagd.push(v); if (i && m.feit[v] && g.soort !== 'dubbel') noteer(s, i, '07', vul(m.feit[v], w)); }
}

export function doe(s: Spel, a: Actie, r: Routes): void {
  if (s.afgelopen) return;
  const i = 'incident' in a ? s.incidenten.find((x) => x.id === a.incident) : undefined, g = gesprekNu(s);
  switch (a.d) {
    case 'tempo': s.tempo = Math.max(1, Math.min(8, a.x)); s.pauze = false; break;
    case 'pauze': s.pauze = a.aan; break;
    case 'neemop': { const n = s.gesprekken.find((x) => x.id === a.id); if (!n || (n.status !== 'belt' && n.status !== 'wacht')) break;
      // Wie je al sprak, gaat in de wacht en blijft aan de lijn.
      if (g) { g.status = 'wacht'; g.wachtOp = s.tijd; zegt(s, g, 'j', 'Blijf aan de lijn, ik kom zo bij u terug.'); }
      if (n.status === 'wacht') { n.status = 'gesprek'; n.wachtOp = undefined; zegt(s, n, 'j', 'Daar ben ik weer.'); if (n.incident) s.actief = n.incident; break; }
      n.status = 'gesprek'; n.opgenomen = s.tijd; const { z, m, w } = zaakVan(s, n.zaak), dub = n.soort === 'dubbel' && m.dubbel;
      zegt(s, n, 'j', '112 meldkamer, waarmee kan ik u helpen?'); zegt(s, n, 'b', n.soort === 'terug' ? `Ik belde net ook al. Er is nog niemand! ${vul(m.opening, w)}` : vul(dub ? dub.opening : m.opening, w), n.soort === 'terug' ? undefined : `${m.id}.${z.w}.${dub ? 'd' : 'e'}.opening`); bekend(s, n, []); break; }
    case 'ophangen': if (g) { zegt(s, g, 's', 'Gesprek beëindigd'); ophangen(s, g); } break;
    case 'vraag': { const v = vraag(a.id); if (!g || g.bezig || !v) break; zegt(s, g, 'j', v.zin); const x = antwoordOp(s, g, v.id); zegt(s, g, 'b', x.tekst, x.stem); bekend(s, g, [v.id]); break; }
    case 'zeg': if (g && !g.bezig && a.tekst.trim()) { zegt(s, g, 'j', a.tekst.trim().slice(0, 300)); g.bezig = true; } break;
    case 'antwoord': { const n = s.gesprekken.find((x) => x.id === a.gesprek); if (!n || !n.bezig) break; n.bezig = false; if (n.status !== 'gesprek' && n.status !== 'wacht') break; zegt(s, n, 'b', a.tekst, a.stem); bekend(s, n, a.vragen); break; }
    case 'voor': if (g && !g.incident) { g.voor = { ...g.voor, ...a.veld }; if (a.veld.soort && !g.voor.prio) g.voor.prio = soort(a.veld.soort).prio; } break;
    case 'maak': { if (!g || g.incident) break; const { m, w } = zaakVan(s, g.zaak), n: Incident = { id: id(s, 'i').replace('i', '14-'), zaak: g.zaak, gemaakt: s.tijd, melder: g.gevraagd.includes('naam') ? beller(s, g).naam : 'Melder onbekend', kladblok: [], keuze: [], eenheden: [], terplaatse: {}, status: 'open', overbodig: 0, ingezet: [], ...g.voor };
      s.incidenten.push(n); g.incident = n.id; s.actief = n.id; noteer(s, n, '07', `${n.melder}, ${gebied(s, g)}`); for (const v of g.gevraagd) if (m.feit[v] && g.soort !== 'dubbel') noteer(s, n, '07', vul(m.feit[v], w)); break; }
    case 'koppel': if (g && i && !g.incident) { g.incident = i.id; s.actief = i.id; noteer(s, i, '07', `${i.zaak === g.zaak ? 'Tweede melder, zelfde incident' : 'Melding gekoppeld'}: ${g.gevraagd.includes('naam') ? beller(s, g).naam : 'naam onbekend'}`); zegt(s, g, 's', `Gekoppeld aan ${i.id}`); } break;
    case 'kies': if (i) s.actief = i.id; break;
    case 'form': { if (!i || i.status === 'gesloten') break; const oud = i.plek; Object.assign(i, a.veld); if (a.veld.soort && !i.prio) i.prio = soort(a.veld.soort).prio; if (a.veld.plek && oud && oud !== a.veld.plek) for (const e of i.eenheden.map((x) => eenheid(s, x))) if (e.status === 'AR' || e.status === 'TP') { delete i.terplaatse[e.id]; e.status = 'AR'; vertrek(s, r, e, a.veld.plek, (i.prio ?? 2) < 3); } break; }
    case 'notitie': if (i && a.tekst.trim()) noteer(s, i, '07', a.tekst.trim().slice(0, 200)); break;
    case 'keuze': if (i && i.status === 'open') i.keuze = i.keuze.includes(a.eenheid) ? i.keuze.filter((x) => x !== a.eenheid) : vrij(eenheid(s, a.eenheid)) ? [...i.keuze, a.eenheid] : i.keuze; break;
    case 'voorstel': if (i) i.keuze = voorstel(s, i); break;
    case 'leeg': if (i) i.keuze = []; break;
    case 'alarmeer': { if (!i || !i.plek || i.status !== 'open') break; const mee = i.keuze.map((x) => eenheid(s, x)).filter(vrij); i.keuze = []; if (!mee.length) break; i.alarm ??= s.tijd; i.alarmPrio ??= i.prio;
      for (const e of mee) { const opPost = e.status === 'OP' || !e.rit; e.incident = i.id; e.status = 'AL'; e.tot = s.tijd + (opPost ? vast(e.id).uitruk : 6); i.eenheden.push(e.id); if (!i.ingezet.includes(e.id)) i.ingezet.push(e.id); if (e.plek !== i.plek || e.rit) r(e.rit ? e.rit.delen[e.rit.delen.length - 1].van : e.plek, i.plek); }
      const per = (['br', 'am', 'po'] as Dienst[]).map((d) => [d, mee.filter((e) => vast(e.id).dienst === d).map((e) => e.id)] as const).filter(([, l]) => l.length); for (const [d, l] of per) noteer(s, i, 'SYS', `${DIENST[d]} gealarmeerd: ${l.join(', ')}`); break; }
    case 'terugroep': if (i) { const e = eenheid(s, a.eenheid); if (e.incident === i.id && ['AL', 'AR', 'TP'].includes(e.status)) { noteer(s, i, 'SYS', `${e.id} teruggeroepen`); los(s, r, i, e); } } break;
    case 'sluit': if (i && i.status !== 'gesloten') { for (const e of i.eenheden.map((x) => eenheid(s, x))) if (['AL', 'AR', 'TP'].includes(e.status)) los(s, r, i, e); i.status = 'gesloten'; i.keuze = []; noteer(s, i, 'SYS', 'Incident gesloten'); if (!s.incidenten.some((x) => x.zaak === i.zaak && x.status !== 'gesloten')) beoordeel(s, i.zaak); if (s.actief === i.id) s.actief = s.incidenten.find((x) => x.status !== 'gesloten')?.id; } break;
    case 'porto': { const p = s.porto.find((x) => x.id === a.id); if (p) p.antwoord = s.tijd; break; }
    case 'extra': if (MELDINGEN.find((x) => x.id === a.m)?.waar[a.w]) s.rooster.unshift({ t: s.tijd, m: a.m, w: a.w }); break;
    case 'stop': for (const z of Object.keys(s.zaken)) beoordeel(s, z); s.afgelopen = true; break;
  }
}

const dichtstbij = (ll: LL): string => [...ZIEKENHUIZEN].sort((a, b) => afstandM(ll, a.ll) - afstandM(ll, b.ll))[0].id;

/** Eén stap van de wereld. `dt` in spelseconden. */
export function stap(s: Spel, dt: number, r: Routes): void {
  if (s.afgelopen) return; s.tijd += dt;
  while (s.rooster.length && s.rooster[0].t <= s.tijd) { const x = s.rooster.shift()!, zid = id(s, 'z'); s.zaken[zid] = { id: zid, m: x.m, w: x.w, begon: s.tijd, gemist: 0, ...(melding(x.m).dubbel ? { dubbelOp: s.tijd + 100 + kans(s) * 120 } : {}) }; bel(s, zid, 'eerste'); }
  for (const z of Object.values(s.zaken)) {
    if (z.klaar) continue;
    if (z.terugOp !== undefined && s.tijd >= z.terugOp) { z.terugOp = undefined; if (!s.incidenten.some((i) => i.zaak === z.id)) bel(s, z.id, 'terug'); }
    if (z.dubbelOp !== undefined && s.tijd >= z.dubbelOp) { z.dubbelOp = undefined; if (s.incidenten.some((i) => i.zaak === z.id && i.status === 'open')) bel(s, z.id, 'dubbel'); }
  }
  for (const g of s.gesprekken) if (g.status === 'belt' && s.tijd - g.begon > (g.soort === 'dubbel' ? 80 : 110)) { g.status = 'gemist'; g.einde = s.tijd; if (g.soort !== 'dubbel') { const z = s.zaken[g.zaak]; z.gemist++; if (z.gemist === 1) z.terugOp = s.tijd + 30; else beoordeel(s, g.zaak); } }
  for (const g of s.gesprekken) if (g.status === 'wacht' && s.tijd - g.wachtOp! > 180) { zegt(s, g, 's', 'De beller heeft opgehangen'); ophangen(s, g); }

  for (const e of s.eenheden) {
    const i = s.incidenten.find((x) => x.id === e.incident);
    if (e.rit) {
      const p = opRit(r, e.rit, s.tijd); e.ll = p.ll; e.hoek = p.hoek;
      if (s.tijd >= e.rit.begon + e.rit.duur) {
        e.plek = e.rit.naar; e.ll = plek(e.plek).ll; e.rit = undefined;
        if (e.status === 'AR' && i) { e.status = 'TP'; aankomst(s, i, e); }
        else if (e.status === 'NZ') { e.status = 'AZ'; e.tot = s.tijd + 480; }
        else if (e.status === 'TR') e.status = 'OP';
      }
    }
    if (e.status === 'AL' && i?.plek && e.tot !== undefined && s.tijd >= e.tot) { e.status = 'AR'; vertrek(s, r, e, i.plek, (i.prio ?? 2) < 3); if (e.rit!.duur < 1) e.rit!.duur = 5; }
    if (e.status === 'AZ' && e.tot !== undefined && s.tijd >= e.tot) { praat(s, e, 'Patiënt overgedragen. Wij zijn weer vrij.', false); naarHuis(s, r, e); }
  }

  for (const i of s.incidenten) {
    if (i.status !== 'open') continue; const { z, m, w } = zaakVan(s, i.zaak); if (m.geen || !goedePlek(i, w)) continue;
    const ter = s.incidenten.filter((x) => x.zaak === i.zaak && x.plek === w.plek).flatMap((x) => x.eenheden).filter((x) => eenheid(s, x).status === 'TP'), eerste = ter.length ? eenheid(s, ter[0]) : undefined;
    const sinds = Object.values(i.terplaatse).sort((a, b) => a - b)[0];
    if (m.later && z.laterGemeld === undefined && eerste && sinds !== undefined && s.tijd - sinds > 70) { z.laterGemeld = s.tijd; const mist = tekort(nodigNu(z), i.eenheden.map((x) => vast(x).rol)); praat(s, eerste, m.later.tekst, mist.length > 0, i.id); i.laatsteVraag = s.tijd; }
    if (m.later && z.laterGemeld === undefined) continue;
    const mist = tekort(nodigNu(z), ter.map((x) => vast(x).rol));
    if (!mist.length) { if (i.compleet === undefined) { i.compleet = s.tijd; i.klaarOp = s.tijd + m.duur; } }
    else if (eerste && i.compleet === undefined && s.tijd - (i.laatsteVraag ?? sinds ?? s.tijd) > 200) {
      const komt = tekort(nodigNu(z), i.eenheden.map((x) => vast(x).rol)); i.laatsteVraag = s.tijd;
      if (komt.length) praat(s, eerste, `Wij hebben hier nog ${komt.map((x) => ROLVRAAG[x.rol[0]]).join(' en ')} nodig.`, true, i.id);
    }
    if (i.klaarOp !== undefined && s.tijd >= i.klaarOp) klaar(s, r, i, m);
  }
  if (s.tijd > s.inst.duur && !s.rooster.length && !s.gesprekken.some((g) => ['belt', 'gesprek', 'wacht'].includes(g.status)) && s.incidenten.every((i) => i.status === 'gesloten') && !Object.values(s.zaken).some((z) => !z.klaar && z.terugOp !== undefined)) { for (const z of Object.keys(s.zaken)) beoordeel(s, z); s.afgelopen = true; }
}
const ROLVRAAG: Record<Rol, string> = { NH: 'politie', VK: 'een verkeerseenheid', HG: 'een hondengeleider', TS: 'een tankautospuit', HW: 'een hoogwerker', HV: 'een hulpverleningsvoertuig', WO: 'een duikteam', OVD: 'een officier van dienst', AMB: 'een ambulance' };

function aankomst(s: Spel, i: Incident, e: Eenheid): void {
  const { z, m, w } = zaakVan(s, i.zaak);
  if (m.geen) { i.overbodig++; praat(s, e, 'Hier is geen hulp nodig. Klopt deze melding?', true, i.id); return; }
  if (!goedePlek(i, w)) { praat(s, e, 'Wij zijn ter plaatse, maar zien hier niets. Klopt het adres?', true, i.id); return; }
  const al = Object.keys(i.terplaatse).map((x) => vast(x).rol), nodig = [...m.nodig, ...(m.later?.nodig ?? [])], past = tekort(nodig, al), rol = vast(e.id).rol;
  i.terplaatse[e.id] ??= s.tijd;
  if (!past.some((x) => x.rol.includes(rol))) { if (rol !== 'OVD') i.overbodig++; praat(s, e, 'Ter plaatse. Er zijn hier al genoeg eenheden.', false, i.id); }
  else if (!al.length) praat(s, e, `Ter plaatse. ${m.eerste}`, false, i.id); else praat(s, e, 'Ter plaatse.', false, i.id);
  if (al.length === 0 && z.laterGemeld === undefined && !m.later) i.laatsteVraag = s.tijd;
}
function klaar(s: Spel, r: Routes, i: Incident, m: Melding): void {
  const mee = s.incidenten.filter((x) => x.zaak === i.zaak && x.status === 'open'); let vervoerd = !m.vervoer;
  for (const x of mee) for (const e of x.eenheden.map((q) => eenheid(s, q))) {
    if (!vervoerd && vast(e.id).rol === 'AMB' && e.status === 'TP') { vervoerd = true; const zh = dichtstbij(e.ll); praat(s, e, `Wij vertrekken met de patiënt naar ${ZIEKENHUISNAAM[zh]}.`, false, x.id); x.eenheden = x.eenheden.filter((q) => q !== e.id); e.incident = undefined; e.status = 'NZ'; vertrek(s, r, e, zh, true); }
    else los(s, r, x, e);
  }
  const wie = mee.flatMap((x) => Object.keys(x.terplaatse)).find((x) => vast(x).dienst !== 'am') ?? Object.keys(i.terplaatse)[0]; if (wie) praat(s, eenheid(s, wie), 'Wij zijn hier klaar en gaan terug. Incident kan dicht.', false, i.id);
  for (const x of mee) { x.status = 'afgehandeld'; noteer(s, x, 'SYS', 'Afgehandeld, klaar om te sluiten'); }
}

/** Wat een nieuwe speler nu het beste kan doen. */
export function hint(s: Spel): { scherm: 1 | 2 | 3; tekst: string } | null {
  const g = gesprekNu(s), i = incidentNu(s);
  const ander = s.gesprekken.find((x) => x.status === 'belt');
  if (g && g.incident && ander) return { scherm: 1, tekst: 'Er belt nog iemand. Neem op, dan gaat je beller even in de wacht.' };
  if (g) {
    const dub = g.soort === 'dubbel', { m } = zaakVan(s, g.zaak);
    if (dub && !g.incident) return { scherm: 1, tekst: 'Dit lijkt op een melding die je al hebt. Koppel het gesprek aan dat incident.' };
    if (!g.gevraagd.includes('adres') && !g.incident) return { scherm: 1, tekst: 'Vraag eerst het adres.' };
    if (!g.gevraagd.includes('gebeurd') && g.gevraagd.length < 2) return { scherm: 1, tekst: 'Vraag wat er is gebeurd.' };
    if (m.geen && g.gevraagd.includes('gebeurd')) return { scherm: 1, tekst: 'Klinkt dit als spoed? Zo niet, verwijs de beller door en hang op.' };
    if (!g.incident) return { scherm: 1, tekst: 'Je weet genoeg om te beginnen. Kies plaats, soort en prioriteit en maak een incident.' };
  }
  if (i && i.status === 'open' && !i.ingezet.length) return !i.plek || !i.soort || !i.prio ? { scherm: 2, tekst: 'Vul plaats, soort en prioriteit in.' } : i.keuze.length ? { scherm: 2, tekst: 'Controleer je keuze en druk op Alarmeer.' } : { scherm: 2, tekst: 'Druk op Voorstel, of kies zelf eenheden.' };
  if (g) return { scherm: 1, tekst: 'Hulp rijdt al. Stel nog wat vragen en help de beller. Daarna kun je ophangen.' };
  if (ander) return { scherm: 1, tekst: 'De telefoon gaat. Neem op.' };
  if (s.gesprekken.some((x) => x.status === 'wacht')) return { scherm: 1, tekst: 'Er staat nog iemand in de wacht. Haal de beller terug.' };
  const p = s.porto.find((x) => x.vraag && x.antwoord === undefined); if (p) return { scherm: 1, tekst: `${p.eenheid} vraagt iets over de porto.` };
  if (s.incidenten.some((x) => x.status === 'afgehandeld')) return { scherm: 2, tekst: 'Een incident is afgehandeld. Sluit het om je cijfer te zien.' };
  return null;
}
