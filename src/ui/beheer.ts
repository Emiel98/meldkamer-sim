import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { plek } from '../spel/gebied';
import { MELDINGEN, soort, waarVan } from '../spel/meldingen';
import type { Aanwezig, Dienst as Klus, NaarBeheer, VanBeheer } from '../spel/live';
import { Ontvanger } from '../spel/sync';
import { ic } from './icons';
import { Lijn } from './live';
import type { SpelerInfo } from '../spel/account';
import { STANDAARDREGELS, zetRegels, type Logregel, type Regels } from '../spel/regels';
import { vraagServer } from './net';
import { neemStand } from './regie';
import { st, ui, ververs } from './staat';
import type { KamerInfo } from './start';

/* ---------- Beheer ---------- */
export type Tab = 'nu' | 'spelers' | 'kaart' | 'posten' | 'prijzen' | 'acties' | 'berichten' | 'kamers' | 'log';
export const beheer = { in: null as boolean | null, fout: '', goed: '', bezig: false, code: '', spelers: [] as Aanwezig[], diensten: [] as Klus[], kijkt: null as string | null, open: null as Klus | null, kamers: [] as KamerInfo[], accounts: [] as SpelerInfo[], regels: STANDAARDREGELS as Regels, log: [] as Logregel[], tab: 'nu' as Tab, bericht: '', meld: '', gestuurd: '' };
let regie: Lijn<NaarBeheer, VanBeheer> | null = null;
export async function startBeheer(): Promise<void> {
  document.title = 'Meldkamer beheer'; document.querySelector('link[rel="manifest"]')?.setAttribute('href', '/beheer.webmanifest');
  const r = await fetch('/api/beheer/ik').catch(() => null); beheer.in = !!r?.ok; if (beheer.in) verbindBeheer(); ververs();
}
const ontvanger = new Ontvanger();
export async function haalKamers(): Promise<void> { beheer.kamers = (await vraagServer<{ kamers: KamerInfo[] }>('/api/beheer/kamers').catch(() => ({ kamers: beheer.kamers }))).kamers; ververs(); }
export async function haalAccounts(): Promise<void> { beheer.accounts = (await vraagServer<{ spelers: SpelerInfo[] }>('/api/beheer/spelers').catch(() => ({ spelers: beheer.accounts }))).spelers; ververs(); }
export async function haalLog(): Promise<void> { beheer.log = (await vraagServer<{ log: Logregel[] }>('/api/beheer/log').catch(() => ({ log: beheer.log }))).log; ververs(); }
export const zetBeheerregels = (r: Regels): void => { beheer.regels = r; zetRegels(r); };
async function haalBeheerregels(): Promise<void> { try { zetBeheerregels((await vraagServer<{ regels: Regels }>('/api/beheer/regels')).regels); } catch { /* bij de volgende keer openen */ } ververs(); }
/** De schermen van het beheer laden pas als je er bent. Zo hoeft een speler ze niet op te halen. */
let delen: typeof import('./beheer-delen') | null = null;
function verbindBeheer(): void {
  void import('./beheer-delen').then((m) => { delen = m; ververs(); }).catch(() => { beheer.fout = 'Het beheer kon niet worden geladen. Ververs de pagina.'; ververs(); }); void haalKamers(); void haalAccounts(); void haalBeheerregels(); regie?.sluit(); regie = new Lijn<NaarBeheer, VanBeheer>('/api/beheer/live', () => { if (beheer.kijkt) regie!.stuur({ t: 'kijk', id: beheer.kijkt }); ververs(); }, (d) => {
    if (d.t === 'lijst') beheer.spelers = d.spelers; if (d.t === 'diensten') beheer.diensten = d.lijst; if (d.t === 'stand' && d.id === beheer.kijkt) { const s = ontvanger.neem(d.p); if (s && !s.afgelopen) { const nieuw = !st.s; neemStand(s); if (nieuw) st.ik = Object.keys(s.plekken)[0] ?? '1'; } } if (d.t === 'weg' && d.id === beheer.kijkt) { kijk(null); beheer.gestuurd = 'Deze speler is gestopt.'; } ververs();
  }, ververs);
}
export const isOpen = (): boolean => !!regie?.open;
export const stuurBericht = (id: string, tekst: string): void => regie?.stuur({ t: 'bericht', id, tekst });
export const uitgelogd = (): void => { regie?.sluit(); regie = null; beheer.in = false; ververs(); };
export function kijk(id: string | null): void { beheer.kijkt = id; neemStand(null); ontvanger.leeg(); ui.scherm = 1; ui.toast = ui.oordeel = null; if (id) beheer.gestuurd = ''; regie?.stuur({ t: 'kijk', id }); ververs(); }
async function logIn(e: Event): Promise<void> { e.preventDefault(); beheer.fout = ''; const r = await fetch('/api/beheer/in', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: beheer.code }) }).catch(() => null); if (r?.ok) { beheer.code = ''; beheer.in = true; verbindBeheer(); } else beheer.fout = ((await r?.json().catch(() => null)) as { fout?: string } | null)?.fout ?? 'Dit lukt nu even niet.'; ververs(); }
const naarPlek = (tekst: string): void => { beheer.gestuurd = tekst; setTimeout(() => { if (beheer.gestuurd === tekst) { beheer.gestuurd = ''; ververs(); } }, 5000); ververs(); };
export function kijkbalk(): TemplateResult {
  const p = beheer.spelers.find((q) => q.id === beheer.kijkt);
  return html`<div class="kijkbalk"><button class="knop" @click=${() => kijk(null)}>${ic.terug} Alle spelers</button><b>Je kijkt mee met ${p?.naam ?? 'een speler'}</b>
    <form @submit=${(e: Event) => { e.preventDefault(); if (!beheer.bericht.trim() || !beheer.kijkt) return; regie?.stuur({ t: 'bericht', id: beheer.kijkt, tekst: beheer.bericht }); beheer.bericht = ''; naarPlek('Bericht gestuurd'); }}><label class="wis" for="bericht">Bericht aan de speler</label><input id="bericht" maxlength="200" autocomplete="off" placeholder="Stuur een bericht" .value=${live(beheer.bericht)} @input=${(e: Event) => { beheer.bericht = (e.target as HTMLInputElement).value; }} /><button class="knop" aria-label="Stuur bericht">${ic.stuur}</button></form>
    <form @submit=${(e: Event) => { e.preventDefault(); if (!beheer.meld || !beheer.kijkt) return; const [m, w] = beheer.meld.split('.'); regie?.stuur({ t: 'melding', id: beheer.kijkt, m, w: Number(w) }); beheer.meld = ''; naarPlek('Melding gestuurd, de telefoon gaat zo'); }}><select aria-label="Extra melding" @change=${(e: Event) => { beheer.meld = (e.target as HTMLSelectElement).value; ververs(); }}><option value="" ?selected=${!beheer.meld}>Laat een melding binnenkomen</option>${MELDINGEN.map((m) => html`<optgroup label=${m.geen ? `Geen spoed, ${m.id}` : soort(m.soort[0]).naam}>${(m.terrein === 'vast' ? [0, 1] : [0, 1, 2, 3, 4, 5]).map((k) => html`<option value="${m.id}.${k}" ?selected=${beheer.meld === `${m.id}.${k}`}>${m.geen ? 'Geen spoed' : soort(m.soort[0]).naam}, ${plek(waarVan(m, k).plek).plaats}</option>`)}</optgroup>`)}</select><button class="knop" ?disabled=${!beheer.meld}>Stuur</button></form>
    <span role="status">${beheer.gestuurd}</span></div>`;
}
export function beheerscherm(): TemplateResult {
  if (beheer.in === null) return html`<p class="laadt">Beheer wordt geladen</p>`;
  if (!beheer.in) return html`<main class="rapport smal"><h1>Meldkamer beheer</h1><p>Vul je beheercode in. Een code werkt één keer, daarna blijf je op dit toestel ingelogd.</p><form class="codeform" @submit=${logIn}><label>Beheercode<input autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="40" .value=${live(beheer.code)} @input=${(e: Event) => { beheer.code = (e.target as HTMLInputElement).value; }} /></label><button class="knop groen">Log in</button></form>${beheer.fout ? html`<p class="fout" role="alert">${beheer.fout}</p>` : nothing}</main>`;
  return delen ? delen.beheerraam() : html`<p class="laadt">${beheer.fout || 'Beheer wordt geladen'}</p>`;
}
