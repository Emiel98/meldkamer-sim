import { html, nothing, type TemplateResult } from 'lit-html';
import { AARD, adressen, buiten, type Aard, plek, plekken, plekNaam, ziekenhuizen, bureaus, gevangenissen } from '../spel/gebied';
import { DIENST, DIENSTEN, STATUS, vast, type Dienst, type Status } from '../spel/eenheden';
import { adresTekst, soort, SOORTEN, type SoortId } from './soorten';
import { verwacht, wachtOp, eenheid, klok, takenVan, type Actie, type Cijfer, type Incident, type Spel } from '../spel/sim';
import { jaagt } from '../spel/bijzonder';
import { TAKEN, type Taak } from '../spel/taken';
import type { Opties } from '../spel/kamer';
import { RIJWIJZE, type Prio } from '../spel/route';
import type { Groep } from '../spel/vragen';
import type { Lid, Praatje } from '../spel/live';
import { ic } from './icons';

export type Scherm = 1 | 2 | 3 | 4 | 5;
/** Werkplek: zes schermen aan de wand met een telefoon en porto op het bureau. Klassiek: één scherm tegelijk. */
export type Layout = 'klassiek' | 'werkplek';
export const SCHERMEN: Record<Scherm, string> = { 1: 'Telefoon', 2: 'Incidenten', 3: 'Kaart', 4: 'Eenheden', 5: 'Zorg' };
const q = new URLSearchParams(location.search), pad = location.pathname.replace(/\/$/, '');
/** Leider rekent, gast speelt mee op afstand, venster hangt aan een hoofdvenster, beheer kijkt mee. */
export type RolHier = 'leider' | 'gast' | 'venster' | 'beheer';
export const VENSTER = (Number(q.get('scherm')) || 0) as Scherm | 0, BEHEER = pad === '/beheer', EDITOR = pad === '/meldkamers', HOOFD = !VENSTER && !BEHEER && !EDITOR;
export const st: { s: Spel | null; rol: RolHier; /** nummer van jouw werkplek */ ik: string; stem: boolean } = { s: null, rol: BEHEER ? 'beheer' : VENSTER ? 'venster' : 'leider', ik: '1', stem: false };

/** Gegevens van een account staan apart van die van een gast. Zo raken twee spelers op één toestel niets van elkaar kwijt. */
export const MERK = 'meldkamer-account';
const achter = (naam: string): string => (naam ? `@${naam.toLowerCase()}` : ''), uitOpslag = <T>(k: string, d: T): T => { try { return { ...d, ...JSON.parse(localStorage.getItem(k) ?? '{}') as T }; } catch { return d; } };
export const schrijfBij = (k: string, v: unknown, naam: string): void => { try { if (v === null && k === MERK) localStorage.removeItem(k); else localStorage.setItem(k + achter(naam), JSON.stringify(v)); } catch { /* geen opslag */ } };
/** Spelnaam van het account waarmee dit toestel is ingelogd, of leeg. */
export const ACCOUNT = uitOpslag(MERK, { naam: '' }).naam;
export const lees = <T>(k: string, d: T): T => uitOpslag(k + achter(ACCOUNT), d), leesGast = <T>(k: string, d: T): T => uitOpslag(k, d);
export const schrijf = (k: string, v: unknown): void => schrijfBij(k, v, ACCOUNT);
export const BEWAAR = 'meldkamer-spel2', KEUR = 'meldkamer-keuzes', BOEK = 'meldkamer-diensten';
export interface Plaatsing { x: number; y: number; w: number; h: number }
export const keur = lees(KEUR, { geluid: true, /** sirene en motor bij het meerijden */ ritgeluid: true, /** ondergrond van de kaart */ kaart: '' as '' | 'lucht', voorlezen: false, /** natuurlijke stem of die van het toestel; leeg is nog niet gekozen */ stem: '' as '' | 'echt' | 'toestel', /** eenheden hoor je ook praten */ portostem: true, hulp: true, /** seconden, 0 is zonder einde */ lengte: 0, /** hoe snel meldingen komen aan het begin van een dienst */ vaart: 1, zorg: 'samen' as Opties['zorg'], kamer: '', naam: '', id: '', sleutel: '', donker: false, /** volgende dienst is oud en nieuw */ feest: false, /** laatste nieuws dat je zag */ nieuws: '', /** hoe het spel eruitziet; leeg is nog niet gekozen, en dat is klassiek */ layout: '' as '' | Layout, kleuren: {} as Partial<Record<Status, string>>, indeling: {} as Partial<Record<Scherm, Plaatsing>> });
if (!keur.id) keur.id = crypto.randomUUID(); if (!keur.sleutel) keur.sleutel = `${crypto.randomUUID()}${crypto.randomUUID()}`.replace(/-/g, ''); schrijf(KEUR, keur); try { localStorage.removeItem('meldkamer-spel'); } catch { /* oude stand, niet nodig */ }
let naKeur: () => void = () => {}; export const opKeur = (f: () => void): void => { naKeur = f; };
export const bewaarKeur = (stil = false): void => { schrijf(KEUR, keur); if (!stil) naKeur(); };
export const wisVan = (naam: string): void => { try { const a = achter(naam); if (a) for (const k of Object.keys(localStorage)) if (k.endsWith(a)) localStorage.removeItem(k); } catch { /* geen opslag */ } };
/** Wat is meegenomen naar een account, hoeft niet ook nog bij de gast te staan. */
export const wisGast = (houdDienst: boolean): void => { try { for (const k of [...(houdDienst ? [] : [BEWAAR]), BOEK, 'meldkamer-eigen']) localStorage.removeItem(k); } catch { /* geen opslag */ } };

export const ui = {
  scherm: (VENSTER || 1) as Scherm, vraaggroep: 'begin' as Groep, /** gesprek van een medespeler dat je meeleest, met een streepje ervoor als je het sloot */ lees: '', porto: '' as Dienst | '', tekst: '', notitie: '', fout: '', neemt: false, hoort: false, venster: '' as '' | 'instel' | 'schermen' | 'bellen' | 'uitleg' | 'eenheid' | 'samen' | 'layout' | 'weer' | 'nieuw', instelTab: 'jij' as 'jij' | 'spel' | 'drukte', eenheid: '', portotekst: '', oordeel: null as Cijfer | null, toast: null as Cijfer | null, filter: new Set<string>(), los: 0, geenHoofd: false, /** er staat een nieuwere versie van het spel online */ versie: '', kijkers: 0, leiding: '', /** een beheerder wil meekijken; dan staat jouw service-pin in beeld */ pinvraag: null as null | { pin: string; wie: string },
  incTab: 'gegevens' as 'gegevens' | 'patienten' | 'alarm' | 'groot', paneel: '' as '' | 'open' | 'log' | 'chat', logZoek: '', stand: 'alle' as 'alle' | 'bezig' | 'vrij' | 'sa', pat: '', nieuwChat: 0, chattekst: '', /** met wie je chat: een roepnaam, `x:` met een instantie, of `samen` */ chat: '', menu: false, /** het korps staat open terwijl de dienst doorloopt */ korps: false, /** werkplek: één scherm vult het hele beeld */ groot: false, /** werkplek: wat er op het scherm rechtsboven staat */ bord: 'eenheden' as 'eenheden' | 'zorg', /** werkplek: tijdens dit gesprek bekijk je een ander incident */ ander: '', /** werkplek: aan wie je over de porto typt */ aan: '', aantekst: '',
};
/** Samen spelen. */
export const samen = { code: '', titel: '', /** deze dienst is van jou; anders neem je hooguit even waar */ baas: true, /** van wie de dienst is */ van: '', openbaar: false, leden: [] as Lid[], praat: [] as Praatje[], fout: '', /** kort bericht, bijvoorbeeld dat de leider jouw taken veranderde */ nieuws: '', stil: false, bezig: false, verbonden: false, gemist: 0 };
export const smal = matchMedia('(max-width: 920px)'), ruim = matchMedia('(min-width: 1180px) and (min-height: 620px)');
/** Speel je in de layout Werkplek? */
export const opWerkplek = (): boolean => keur.layout === 'werkplek' && !BEHEER && !EDITOR;
/** Staan alle zes de schermen in beeld? Op een klein scherm of telefoon past dat niet. */
export const aanDeWand = (): boolean => opWerkplek() && HOOFD && ruim.matches && !ui.groot;
export const zetLayout = (): void => { document.documentElement.dataset.layout = opWerkplek() ? 'werkplek' : 'klassiek'; };
export const kiesLayout = (v: Layout): void => { keur.layout = v; ui.groot = false; ui.porto = ''; bewaarKeur(); zetLayout(); ververs(); };

let teken = 0, tekenaar: () => void = () => {}; export const opTeken = (f: () => void): void => { tekenaar = f; };
export const ververs = (): void => { if (!teken) teken = requestAnimationFrame(() => { teken = 0; tekenaar(); }); };
let doorgeef: (a: Actie) => void = () => {}; export const opActie = (f: (a: Actie) => void): void => { doorgeef = f; };
export const stuur = (a: Actie): void => { if (!BEHEER) doorgeef(a); };
export const naarScherm = (n: Scherm): void => { if (!HOOFD && !BEHEER) return; if (ui.los & (1 << n)) return; ui.scherm = n; if (n > 3) ui.bord = n === 5 ? 'zorg' : 'eenheden'; ui.menu = false; ui.korps = false; if (smal.matches) scrollTo({ top: 0 }); ververs(); };
/** Mag deze speler de klok en de drukte bedienen? */
/** Wat jij doet. Wie meekijkt vanuit het beheer, ziet alles. */
export const mijnTaken = (x: Spel): Taak[] => (BEHEER ? TAKEN : takenVan(x, st.ik));
export const leidt = (): boolean => samen.baas && (st.rol === 'venster' || st.rol === 'leider');

/* ---------- Tekst en kleine onderdelen ---------- */
export const duurTekst = (t: number): string => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
export const minuten = (t: number): string => (t < 60 ? '1 min' : `${Math.round(t / 60)} min`);
export const getal = (c: number): string => c.toFixed(1).replace('.', ','), cijferKlas = (c: number): string => (c >= 7.5 ? 'g' : c >= 5.5 ? 'm' : 's');
export const gemiddeld = (x: Spel): number => Math.round((x.cijfers.reduce((a, c) => a + c.cijfer, 0) / Math.max(1, x.cijfers.length)) * 10) / 10;
export const waarTekst = (i: { plek?: string; nr?: string }): string => { if (!i.plek) return 'Plaats nog niet ingevuld'; const p = plek(i.plek); return p.soort !== 'adres' ? `${plekNaam(p.id)}${i.nr ? `, ${i.nr}` : ''}` : `${adresTekst(i.plek, i.nr)}, ${p.plaats}`; };
export const diensten = (i: Incident): Dienst[] => [...new Set(i.ingezet.map((x) => vast(x).dienst))];
/** Op de werkplek betekent een kleur bij een eenheid hetzelfde als bij een incident: groen vrij, oranje gealarmeerd, geel onderweg, blauw bezig. */
const WERKKLEUR: Record<Status, string> = { VR: '#8fd883', OP: '#8fd883', SB: '#8fdcc0', TR: '#c2e9b9', AL: '#f8a838', AR: '#ffe15c', UG: '#ffd9a0', AV: '#ffe15c', TP: '#9fcaf3', NZ: '#bcc8f7', AZ: '#bcc8f7', VV: '#d6c0f3', OV: '#d6c0f3', BD: '#bac4cc' };
export const statusKleur = (s: Status): string => keur.kleuren[s] ?? (opWerkplek() ? WERKKLEUR[s] : STATUS[s].kleur);
export const vak = (naam: string, titel: unknown, inhoud: unknown, extra: unknown = nothing): TemplateResult => html`<section class="vak ${naam}"><h2>${titel}${extra === nothing ? nothing : html`<span>${extra}</span>`}</h2>${inhoud}</section>`;
export const venster = (titel: string, dicht: () => void, inhoud: unknown, breed = false): TemplateResult => html`<dialog class=${breed ? 'breed' : ''} @cancel=${(e: Event) => { e.preventDefault(); dicht(); ververs(); }} aria-label=${titel}><div class="kop"><b>${titel}</b><button class="knop" aria-label="Sluit" @click=${() => { dicht(); ververs(); }}>${ic.sluit}</button></div><div class="in">${inhoud}</div></dialog>`;
export const segment = <T extends string | number>(naam: string, opties: [T, string][], nu: T, zet: (x: T) => void, stil = false): TemplateResult => html`<fieldset><legend class=${stil ? 'wis' : ''}>${naam}</legend><div class="segment">${opties.map(([w, t]) => html`<button type="button" class="knop ${nu === w ? 'aan' : ''}" aria-pressed=${nu === w} @click=${() => { zet(w); ververs(); }}>${t}</button>`)}</div></fieldset>`;
export const soortKeuze = (nu: SoortId | undefined, kies: (x: SoortId) => void): TemplateResult => html`<select @change=${(e: Event) => { const v = (e.target as HTMLSelectElement).value as SoortId; if (v) kies(v); }} aria-label="Soort melding"><option value="" ?selected=${!nu}>Kies soort</option>${(['br', 'am', 'po'] as Dienst[]).map((d) => html`<optgroup label=${DIENST[d]}>${(Object.entries(SOORTEN) as [SoortId, (typeof SOORTEN)[SoortId]][]).filter(([, x]) => x.dienst === d).map(([k, x]) => html`<option value=${k} ?selected=${nu === k}>${x.naam}</option>`)}</optgroup>`)}</select>`;
export const prioKeuze = (nu: number | undefined, kies: (x: 1 | 2 | 3) => void): TemplateResult => html`<div class="prio" role="group" aria-label="Prioriteit">${([1, 2, 3] as const).map((p) => html`<button type="button" class="p${p}" aria-pressed=${nu === p} title=${`${PRIOHULP[p]}. ${RIJWIJZE[p]}`} @click=${() => kies(p)}>${p}</button>`)}</div><small class="rijwijze">${nu ? `${PRIOHULP[nu as Prio]}. ${RIJWIJZE[nu as Prio]}` : 'Kies zelf hoe dringend het is'}</small>`;
/** Wanneer een prioriteit past. */
export const PRIOHULP: Record<Prio, string> = { 1: 'Direct gevaar voor mensen', 2: 'Snel nodig, geen direct gevaar', 3: 'Kan even wachten' };
export const plekKeuze = (nu: string | undefined, kies: (x: string) => void, naam = 'Straat en plaats', leeg = 'Kies plaats', posten = false): TemplateResult => { const l = adressen(), pl = [...new Set(l.map((a) => a.plaats))].sort(); return html`<select @change=${(e: Event) => { const v = (e.target as HTMLSelectElement).value; if (v) kies(v); }} aria-label=${naam}><option value="" ?selected=${!nu}>${leeg}</option>${pl.map((p) => html`<optgroup label=${p}>${l.filter((a) => a.plaats === p).map((a) => html`<option value=${a.id} ?selected=${nu === a.id}>${a.straat}, ${a.plaats}</option>`)}</optgroup>`)}${(Object.keys(AARD) as Aard[]).map((a) => { const b = buiten(a); return b.length ? html`<optgroup label=${AARD[a]}>${b.map((q) => html`<option value=${q.id} ?selected=${nu === q.id}>${q.straat}, ${q.plaats}</option>`)}</optgroup>` : nothing; })}${bureaus().length || gevangenissen().length ? html`<optgroup label="Politiebureaus en gevangenissen">${[...bureaus(), ...gevangenissen()].map((z) => html`<option value=${z.id} ?selected=${nu === z.id}>${plekNaam(z.id)}</option>`)}</optgroup>` : nothing}<optgroup label="Ziekenhuizen">${ziekenhuizen().map((z) => html`<option value=${z.id} ?selected=${nu === z.id}>${plekNaam(z.id)}</option>`)}</optgroup>${posten ? html`<optgroup label="Posten">${plekken().filter((p) => p.soort === 'post').map((p) => html`<option value=${p.id} ?selected=${nu === p.id}>${plekNaam(p.id)}</option>`)}</optgroup>` : nothing}</select>`; };
export const statusVlak = (s: Status): TemplateResult => html`<span class="st" style="background:${statusKleur(s)}" title=${STATUS[s].naam}>${s}</span>`;
/** Waar een verdachte heen kan. */
export const celKeuze = (nu: string | undefined, kies: (x: string) => void): TemplateResult => html`<select @change=${(e: Event) => { const v = (e.target as HTMLSelectElement).value; if (v) kies(v); }} aria-label="Bestemming"><option value="" ?selected=${!nu}>Kies bestemming</option>${([['Politiebureaus', bureaus()], ['Gevangenissen', gevangenissen()]] as const).map(([n, l]) => (l.length ? html`<optgroup label=${n}>${l.map((p) => html`<option value=${p.id} ?selected=${nu === p.id}>${plekNaam(p.id)}</option>`)}</optgroup>` : nothing))}</select>`;
const vraagt = (x: Spel, i: Incident): boolean => x.porto.some((p) => p.incident === i.id && p.soort === 'schaal' && p.vraag && p.antwoord === undefined);
/** Waar een eenheid mee bezig is, kort. */
export const over = (x: Spel, id: string): string => { const e = eenheid(x, id); return e.mislukt ? 'mislukt' : (e.status === 'AR' || e.status === 'NZ' || e.status === 'VV') && e.rit ? minuten(Math.max(0, e.rit.begon + e.rit.duur - x.tijd)) : e.status === 'AL' ? 'rukt uit' : e.status === 'TP' ? 'ter plaatse' : e.status === 'AV' ? 'volgt' : e.status === 'UG' ? 'wacht' : ''; };
export const openEenheid = (id: string): void => { ui.venster = 'eenheid'; ui.eenheid = id; ui.portotekst = ''; ververs(); };
export const toestand = (x: Spel, i: Incident): string => { if (i.status === 'afgehandeld') return 'Afgehandeld, sluiten'; const e = i.eenheden.map((k) => eenheid(x, k)); if (jaagt(x, i)) { const n = e.filter((k) => k.status === 'AV').length; return n ? `Achtervolging, ${n} ${n === 1 ? 'volgt' : 'volgen'}` : 'Achtervolging, uit beeld'; } if (vraagt(x, i)) return 'Vraagt om opschalen'; if (e.some((k) => k.mislukt)) return 'Alarmering mislukt'; if (i.rit?.op !== undefined && !e.length && !i.ingezet.length) return `Rijdt om ${klok(x, i.rit.op, false)}`; if (!i.ingezet.length && i.soort && soort(i.soort).bel) { const h = Object.values(x.zaken[i.zaak]?.extern ?? {}).some((q) => q?.gebeld !== undefined); return h ? 'Instantie komt' : 'Bel een instantie'; } const w = i.ingezet.length ? [] : wachtOp(x, i); const eerst = w.map((k) => verwacht(x, k, i)?.aan ?? 1e9).sort((a, b) => a - b)[0]; return w.length ? `Wacht op ${w.map((k) => k.id).join(', ')}${eerst < 1e9 ? `, ± ${minuten(eerst)}` : ''}` : !i.ingezet.length ? 'Nog geen eenheid' : e.some((k) => k.status === 'VV') ? 'Rijdt met verdachte' : e.some((k) => k.status === 'OV') ? 'Draagt verdachte over' : e.some((k) => k.status === 'TP') ? 'Ter plaatse' : e.some((k) => k.status === 'UG') ? 'Op verzamelplek' : e.some((k) => k.status === 'AR') ? 'Aanrijdend' : e.some((k) => k.status === 'NZ' || k.status === 'AZ') ? 'Naar het ziekenhuis' : e.length ? 'Gealarmeerd' : 'Wacht op eenheid'; };
export { DIENST, DIENSTEN, plekNaam };
