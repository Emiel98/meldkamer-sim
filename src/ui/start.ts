import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { drukteNaar, STANDAARD } from '../spel/kamer';
import { klok, type Spel } from '../spel/sim';
import type { Openbaar } from '../spel/live';
import { accountstrook, accountvenster, hervat, hervatbaar, mijnBoek } from './account';
import * as geluid from './geluid';
import { vraagServer } from './net';
import { begin, doeMee, naarBegin } from './regie';
import { ACCOUNT, bewaarKeur, cijferKlas, gemiddeld, getal, keur, lees, samen, segment, st, ui, ververs } from './staat';
import { drukteVelden, jouwVinken } from './instel';
import { oordeel } from './oordeel';
import { ZORGKEUZE } from './zorg';

export interface KamerInfo { id: string; naam: string; uitleg: string; maker: string; eenheden: number; plekken: number; openbaar: boolean; op: number; keer: number }
const lijst = { kamers: [] as KamerInfo[], sessies: [] as Openbaar[], op: 0, meer: false, bezig: false, code: new URLSearchParams(location.search).get('code') ?? '' };
async function haal(): Promise<void> { lijst.op = Date.now(); const [k, s] = await Promise.allSettled([vraagServer<{ kamers: KamerInfo[] }>('/api/kamers'), vraagServer<{ sessies: Openbaar[] }>('/api/sessies')]); if (k.status === 'fulfilled') lijst.kamers = k.value.kamers; if (s.status === 'fulfilled') lijst.sessies = s.value.sessies; ververs(); }
export interface Mijn { id: string; naam: string }
export const mijnKamers = (): Mijn[] => lees('meldkamer-eigen', { lijst: [] as Mijn[] }).lijst;

async function verder(): Promise<void> { if (lijst.bezig) return; lijst.bezig = true; ui.fout = ''; geluid.start(); ververs(); try { const s = await hervat(); if (s) await begin(s); } catch (e) { ui.fout = e instanceof Error ? e.message : 'Dit lukt nu even niet.'; } lijst.bezig = false; ververs(); }
async function nieuw(samen: boolean): Promise<void> { if (lijst.bezig) return; lijst.bezig = true; ververs(); try { await begin(null, { samen }); } finally { lijst.bezig = false; ververs(); } }
export function beginscherm(): TemplateResult {
  if (Date.now() - lijst.op > 30_000) void haal();
  const kan = hervatbaar(), boek = mijnBoek(), mijn = mijnKamers(), ander = lijst.kamers.filter((k) => !mijn.some((m) => m.id === k.id)), nu = new Date(), tijd = keur.begin === 'nu' ? `${String(nu.getHours()).padStart(2, '0')}:${String(nu.getMinutes()).padStart(2, '0')}` : keur.begin;
  if (keur.kamer && lijst.kamers.length && !mijn.some((m) => m.id === keur.kamer) && !lijst.kamers.some((k) => k.id === keur.kamer)) { keur.kamer = ''; bewaarKeur(); }
  const zet = <T,>(f: (x: T) => void) => (x: T) => { f(x); bewaarKeur(); };
  return html`<div class="begin"><div class="links"><h1>Meldkamer</h1><p>Neem 112 op, praat met de beller en stuur politie, brandweer en ambulance de weg op.</p>
    ${ui.fout ? html`<p class="fout" role="alert">${ui.fout}</p>` : nothing}
    ${kan ? html`<button class="knop groen groot" ?disabled=${lijst.bezig} @click=${verder}>Ga verder met je dienst van ${kan.klok}${kan.elders ? html`<small>Van je andere toestel</small>` : nothing}</button>` : nothing}
    ${accountstrook()}<div class="keuzes">${ACCOUNT ? nothing : html`<label class="naamveld">Je naam<input maxlength="24" autocomplete="nickname" placeholder="Bijvoorbeeld Sam" .value=${live(keur.naam)} @input=${(e: Event) => { keur.naam = (e.target as HTMLInputElement).value; bewaarKeur(); }} /></label>`}
      ${segment('Hoe lang duurt je dienst?', [[1800, 'Half uur'], [3600, 'Eén uur'], [7200, 'Twee uur']], keur.duur, zet((x: number) => { keur.duur = x; }))}${segment('Hoe druk is het?', [['rustig', 'Rustig'], ['normaal', 'Normaal'], ['druk', 'Druk'], ['eigen', 'Eigen keuze']], keur.drukte, zet((x: typeof keur.drukte) => { keur.drukte = x; if (x === 'eigen') keur.belasting ??= drukteNaar('normaal'); }))}
      ${keur.drukte === 'eigen' && keur.belasting ? drukteVelden(keur.belasting, 14, (b) => { keur.belasting = b; bewaarKeur(); ververs(); }) : nothing}</div>
    <div class="actierij los"><button class="knop ${kan ? '' : 'groen'} groot" ?disabled=${lijst.bezig} @click=${() => nieuw(false)}>Begin alleen</button><button class="knop groot" ?disabled=${lijst.bezig} @click=${() => nieuw(true)}>Begin samen</button></div>
    <details ?open=${lijst.meer} @toggle=${(e: Event) => { lijst.meer = (e.target as HTMLDetailsElement).open; }}><summary><span>Meldkamer, tijd en ziekenhuizen${keur.kamer ? html`<small>${[...mijn, ...ander].find((k) => k.id === keur.kamer)?.naam ?? ''}</small>` : nothing}</span></summary><div class="keuzes">
      <label class="naamveld">Meldkamer<select @change=${(e: Event) => { keur.kamer = (e.target as HTMLSelectElement).value; bewaarKeur(); ververs(); }}><option value="" ?selected=${!keur.kamer}>${STANDAARD.naam}</option>${mijn.length ? html`<optgroup label="Van jou">${mijn.map((k) => html`<option value=${k.id} ?selected=${keur.kamer === k.id}>${k.naam}</option>`)}</optgroup>` : nothing}${ander.length ? html`<optgroup label="Van anderen">${ander.map((k) => html`<option value=${k.id} ?selected=${keur.kamer === k.id}>${k.naam}, door ${k.maker}</option>`)}</optgroup>` : nothing}</select></label>
      <div class="tijdrij"><label class="naamveld">Begintijd<input type="time" .value=${live(tijd)} @change=${(e: Event) => { keur.begin = (e.target as HTMLInputElement).value || 'nu'; bewaarKeur(); ververs(); }} /></label><button class="knop ${keur.begin === 'nu' ? 'aan' : ''}" aria-pressed=${keur.begin === 'nu'} @click=${() => { keur.begin = 'nu'; bewaarKeur(); ververs(); }}>Nu</button></div>
      ${segment('Wie kiest het ziekenhuis?', ZORGKEUZE, keur.zorg, zet((x: typeof keur.zorg) => { keur.zorg = x; }))}<a class="knop" href="/meldkamers">Maak of bekijk meldkamers</a></div></details>
    <section class="mee"><h2>Speel mee met een ander</h2>${samen.fout ? html`<p class="fout" role="alert">${samen.fout}</p>` : nothing}<form class="zeg" @submit=${(e: Event) => { e.preventDefault(); doeMee(lijst.code); }}><label class="wis" for="code">Code</label><input id="code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="8" placeholder="Code van vijf tekens" .value=${live(lijst.code)} @input=${(e: Event) => { lijst.code = (e.target as HTMLInputElement).value; }} /><button class="knop ${lijst.code ? 'groen' : ''}">Doe mee</button></form>
      ${lijst.sessies.map((s) => html`<div class="spelerrij"><div><b>${s.titel}</b><small>${s.leden} ${s.leden === 1 ? 'speler' : 'spelers'}, ${s.kamer}</small></div><button class="knop" @click=${() => doeMee(s.code)}>Doe mee</button></div>`)}</section>
    ${jouwVinken()}${boek.length ? html`<p>Je laatste dienst kreeg een ${getal(boek[boek.length - 1].gem)}. Je beste is een ${getal(Math.max(...boek.map((b) => b.gem)))}.</p>` : nothing}
    <p class="echt">Dit is een spel. Heb je echt hulp nodig? Bel 112. De beheerder kan live meekijken met je dienst. Je ziet het als dat gebeurt.</p></div><figure><img src="/werkplek.webp" srcset="/werkplek-klein.webp 960w, /werkplek.webp 1600w" sizes="(max-width: 920px) 100vw, 65vw" alt="Een centralist aan een bureau met drie schermen" /></figure></div>${accountvenster()}`;
}
export const rapport = (x: Spel): TemplateResult => html`<main class="rapport"><h1>Je dienst zit erop</h1>${x.cijfers.length ? html`<div class="som"><span class="cijfer ${cijferKlas(gemiddeld(x))}">${getal(gemiddeld(x))}</span><p>${samen.leden.length > 1 ? 'Jullie handelden' : 'Je handelde'} ${x.cijfers.length} ${x.cijfers.length === 1 ? 'melding' : 'meldingen'} af tussen ${klok(x, 0, false)} en ${klok(x, x.tijd, false)}.</p></div>${x.cijfers.map(oordeel)}` : html`<p>Er zijn geen meldingen afgerond.</p>`}<button class="knop groen" @click=${naarBegin}>Terug naar het begin</button></main>`;
export const wachtOpSamen = (): TemplateResult => html`<p class="laadt">${st.rol === 'gast' ? 'Je doet zo mee. Even wachten op de stand van de dienst.' : ''}</p>`;
