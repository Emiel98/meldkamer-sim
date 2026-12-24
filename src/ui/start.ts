import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { drukteNaar, STANDAARD } from '../spel/kamer';
import { euro, inzetbaar, salaris, type Korps } from '../spel/korps';
import { klok, type Spel } from '../spel/sim';
import type { Openbaar } from '../spel/live';
import { acc, accountvenster, haalAccount, hervat, hervatbaar, inlogscherm } from './account';
import * as geluid from './geluid';
import { kamerVoorDienst, kiesscherm, korpsdrukte, korpsduur, korpsnaam, korpsNu, korpsscherm, vraagOpnieuw } from './korps';
import { vraagServer } from './net';
import { begin, betaaldVoor, doeMee, naarBegin } from './regie';
import { ACCOUNT, bewaarKeur, cijferKlas, gemiddeld, getal, keur, lees, samen, segment, st, ui, ververs } from './staat';
import { drukteVelden, jouwVinken } from './instel';
import { oordeel } from './oordeel';
import { ZORGKEUZE } from './zorg';

export interface KamerInfo { id: string; naam: string; uitleg: string; maker: string; eenheden: number; plekken: number; openbaar: boolean; op: number; keer: number }
const lijst = { kamers: [] as KamerInfo[], sessies: [] as Openbaar[], op: 0, meer: '', bezig: false, code: new URLSearchParams(location.search).get('code') ?? '' };
async function haal(): Promise<void> { lijst.op = Date.now(); const [k, s] = await Promise.allSettled([vraagServer<{ kamers: KamerInfo[] }>('/api/kamers'), vraagServer<{ sessies: Openbaar[] }>('/api/sessies')]); if (k.status === 'fulfilled') lijst.kamers = k.value.kamers; if (s.status === 'fulfilled') lijst.sessies = s.value.sessies; ververs(); }
export interface Mijn { id: string; naam: string }
export const mijnKamers = (): Mijn[] => lees('meldkamer-eigen', { lijst: [] as Mijn[] }).lijst;

async function doe(f: () => Promise<void>): Promise<void> { if (lijst.bezig) return; lijst.bezig = true; ui.fout = ''; geluid.start(); ververs(); try { await f(); } catch (e) { ui.fout = e instanceof Error ? e.message : 'Dit lukt nu even niet.'; } lijst.bezig = false; ververs(); }
const verder = (): void => void doe(async () => { const s = await hervat(); if (s) await begin(s); });
const oefen = (): void => void doe(() => begin(null)), dienst = (samen: boolean): void => void doe(async () => begin(null, { samen, korps: await kamerVoorDienst() }));
const zet = <T,>(f: (x: T) => void) => (x: T) => { f(x); bewaarKeur(); };
const vouw = (id: string, titel: string, onder: string, inhoud: () => unknown): TemplateResult => html`<details ?open=${lijst.meer === id} @toggle=${(e: Event) => { const o = (e.target as HTMLDetailsElement).open; if (o !== (lijst.meer === id)) { lijst.meer = o ? id : ''; ververs(); } }}><summary><span>${titel}${onder ? html`<small>${onder}</small>` : nothing}</span></summary><div class="keuzes">${lijst.meer === id ? inhoud() : nothing}</div></details>`;

function hervatknop(): TemplateResult | typeof nothing { const kan = hervatbaar(); return html`${ui.fout ? html`<p class="fout" role="alert">${ui.fout}</p>` : nothing}${acc.bericht ? html`<p class="hint">${acc.bericht}</p>` : nothing}${kan ? html`<button class="knop groen groot" ?disabled=${lijst.bezig} @click=${verder}>Ga verder met je dienst van ${kan.klok}${kan.elders ? html`<small>Van je andere toestel</small>` : nothing}</button>` : nothing}`; }
function meedoen(): TemplateResult { return html`<section class="mee"><h2>Speel mee met een ander</h2>${samen.fout ? html`<p class="fout" role="alert">${samen.fout}</p>` : nothing}<form class="zeg" @submit=${(e: Event) => { e.preventDefault(); doeMee(lijst.code); }}><label class="wis" for="code">Code</label><input id="code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="8" placeholder="Code van vijf tekens" .value=${live(lijst.code)} @input=${(e: Event) => { lijst.code = (e.target as HTMLInputElement).value; ververs(); }} /><button class="knop ${lijst.code ? 'groen' : ''}">Doe mee</button></form>${lijst.sessies.map((s) => html`<div class="spelerrij"><div><b>${s.titel}</b><small>${s.leden} ${s.leden === 1 ? 'speler' : 'spelers'}, ${s.kamer}</small></div><button class="knop" @click=${() => doeMee(s.code)}>Doe mee</button></div>`)}</section>`; }
function tijdkeuze(): TemplateResult { const nu = new Date(), tijd = keur.begin === 'nu' ? `${String(nu.getHours()).padStart(2, '0')}:${String(nu.getMinutes()).padStart(2, '0')}` : keur.begin; return html`<div class="tijdrij"><label class="naamveld">Begintijd<input type="time" .value=${live(tijd)} @change=${(e: Event) => { keur.begin = (e.target as HTMLInputElement).value || 'nu'; bewaarKeur(); ververs(); }} /></label><button class="knop ${keur.begin === 'nu' ? 'aan' : ''}" aria-pressed=${keur.begin === 'nu'} @click=${() => { keur.begin = 'nu'; bewaarKeur(); ververs(); }}>Nu</button></div>${segment('Wie kiest het ziekenhuis?', ZORGKEUZE, keur.zorg, zet((x: typeof keur.zorg) => { keur.zorg = x; }))}`; }
/** Een losse dienst in een vaste of eigen meldkamer. Die staat los van je korps en levert niets op. */
function oefenen(): TemplateResult {
  const mijn = mijnKamers(), ander = lijst.kamers.filter((k) => !mijn.some((m) => m.id === k.id)); if (keur.kamer && lijst.kamers.length && !mijn.some((m) => m.id === keur.kamer) && !lijst.kamers.some((k) => k.id === keur.kamer)) { keur.kamer = ''; bewaarKeur(); }
  return html`<p>Alle voertuigen staan klaar. Je verdient er niets mee.</p><label class="naamveld">Meldkamer<select @change=${(e: Event) => { keur.kamer = (e.target as HTMLSelectElement).value; bewaarKeur(); ververs(); }}><option value="" ?selected=${!keur.kamer}>${STANDAARD.naam}</option>${mijn.length ? html`<optgroup label="Van jou">${mijn.map((k) => html`<option value=${k.id} ?selected=${keur.kamer === k.id}>${k.naam}</option>`)}</optgroup>` : nothing}${ander.length ? html`<optgroup label="Van anderen">${ander.map((k) => html`<option value=${k.id} ?selected=${keur.kamer === k.id}>${k.naam}, door ${k.maker}</option>`)}</optgroup>` : nothing}</select></label>
    ${segment('Hoe druk is het?', [['rustig', 'Rustig'], ['normaal', 'Normaal'], ['druk', 'Druk'], ['eigen', 'Eigen keuze']], keur.drukte, zet((x: typeof keur.drukte) => { keur.drukte = x; if (x === 'eigen') keur.belasting ??= drukteNaar('normaal'); }))}${keur.drukte === 'eigen' && keur.belasting ? drukteVelden(keur.belasting, 14, (b) => { keur.belasting = b; bewaarKeur(); ververs(); }) : nothing}
    <button class="knop groot" ?disabled=${lijst.bezig} @click=${oefen}>Begin met oefenen</button><a class="knop" href="/meldkamers">Maak of bekijk eigen meldkamers</a>`;
}
function dienstblok(k: Korps): TemplateResult {
  const n = inzetbaar(k).length, kan = !!hervatbaar(); return html`<h3>Begin je dienst</h3>${hervatknop()}<div class="keuzes">${korpsduur()}${korpsdrukte(k)}</div><div class="actierij los"><button class="knop ${kan ? '' : 'groen'} groot" ?disabled=${lijst.bezig || !n} @click=${() => dienst(false)}>${lijst.bezig ? 'Even wachten' : 'Begin alleen'}</button><button class="knop groot" ?disabled=${lijst.bezig || !n} @click=${() => dienst(true)}>Begin samen</button></div><p class="klein">${n ? `Je gaat op pad met ${n} ${n === 1 ? 'voertuig' : 'voertuigen'}. Je krijgt alleen meldingen die je daarmee aankunt.` : 'Nog geen voertuig heeft genoeg mensen. Neem eerst personeel aan.'}</p>`;
}
export function beginscherm(): TemplateResult {
  if (!ACCOUNT) return inlogscherm(lijst.code); if (Date.now() - lijst.op > 30_000) void haal();
  if (!acc.info) return acc.storing ? html`<main class="korpsin smalvak"><h2>Geen verbinding</h2><p>Je korps staat op de server en is nu niet op te halen.</p>${hervatknop()}<button class="knop" @click=${() => { acc.storing = false; ververs(); void haalAccount(); }}>Probeer het nog eens</button></main>${accountvenster()}` : html`<p class="laadt">Je korps wordt opgehaald</p>`;
  const k = korpsNu(), nodig = lijst.code || samen.fout ? meedoen() : nothing; if (!k) { const h = hervatbaar() || ui.fout || acc.bericht ? hervatknop() : nothing; return html`${kiesscherm(h === nothing && nodig === nothing ? nothing : html`<div class="kiesboven">${h}${nodig}</div>`)}${accountvenster()}`; }
  return html`${korpsscherm(k, dienstblok(k), meedoen(), html`<div class="vouwen">${vouw('tijd', 'Begintijd, ziekenhuizen en geluid', '', () => html`${tijdkeuze()}${jouwVinken()}`)}${vouw('oefen', 'Oefenen', 'Zonder salaris, los van je korps', oefenen)}${vouw('opnieuw', 'Opnieuw beginnen', '', () => html`<p>Kies een andere meldkamer en basis. Je korps en geld gaan dan verloren.</p><button class="knop" @click=${vraagOpnieuw}>Begin opnieuw</button>`)}</div>
    <p class="echt">Dit is een spel. Heb je echt hulp nodig? Bel 112. Prijzen, salarissen en aantallen zijn verzonnen. De beheerder kan live meekijken met je dienst. Je ziet het als dat gebeurt.</p>`)}${accountvenster()}`;
}
export function rapport(x: Spel): TemplateResult {
  const loon = x.loon && acc.info?.korps ? x.cijfers.map((c, i) => betaaldVoor(x, i) ?? salaris(x.zaken[c.zaak]?.m ?? '', c.cijfer)) : null, som = loon?.reduce((a, b) => a + b, 0) ?? 0;
  return html`<main class="rapport"><h1>Je dienst zit erop</h1>${x.cijfers.length ? html`<div class="som"><span class="cijfer ${cijferKlas(gemiddeld(x))}">${getal(gemiddeld(x))}</span><p>${samen.leden.length > 1 ? 'Jullie handelden' : 'Je handelde'} ${x.cijfers.length} ${x.cijfers.length === 1 ? 'melding' : 'meldingen'} af tussen ${klok(x, 0, false)} en ${klok(x, x.tijd, false)}.${loon ? html`<br />Je korps verdiende <b>${euro(som)}</b>.` : nothing}</p></div>${x.cijfers.map((c, i) => oordeel(c, loon?.[i]))}` : html`<p>Er zijn geen meldingen afgerond.</p>`}<button class="knop groen" @click=${naarBegin}>${loon ? `Terug naar ${korpsnaam()}` : 'Terug naar het begin'}</button></main>`;
}
export const wachtOpSamen = (): TemplateResult => html`<p class="laadt">${st.rol === 'gast' ? 'Je doet zo mee. Even wachten op de stand van de dienst.' : ''}</p>`;
