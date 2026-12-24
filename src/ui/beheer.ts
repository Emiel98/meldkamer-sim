import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { plek } from '../spel/gebied';
import { MELDINGEN, soort, waarVan } from '../spel/meldingen';
import type { Aanwezig, Dienst as Klus, NaarBeheer, VanBeheer } from '../spel/live';
import { Ontvanger } from '../spel/sync';
import { ic } from './icons';
import { Lijn } from './live';
import type { SpelerInfo } from '../spel/account';
import { neemStand } from './regie';
import { cijferKlas, getal, st, ui, venster, ververs } from './staat';
import type { KamerInfo } from './start';

/* ---------- Beheer ---------- */
export const beheer = { in: null as boolean | null, fout: '', code: '', nieuweCode: '', spelers: [] as Aanwezig[], diensten: [] as Klus[], kijkt: null as string | null, open: null as Klus | null, kamers: [] as KamerInfo[], wis: '', accounts: [] as SpelerInfo[], account: null as SpelerInfo | null, zoek: '', herstel: '', zeker: '', bericht: '', meld: '', gestuurd: '' };
let regie: Lijn<NaarBeheer, VanBeheer> | null = null;
export async function startBeheer(): Promise<void> {
  document.title = 'Meldkamer beheer'; document.querySelector('link[rel="manifest"]')?.setAttribute('href', '/beheer.webmanifest');
  const r = await fetch('/api/beheer/ik').catch(() => null); beheer.in = !!r?.ok; if (beheer.in) verbindBeheer(); ververs();
}
const ontvanger = new Ontvanger();
async function haalKamers(): Promise<void> { const r = await fetch('/api/beheer/kamers').catch(() => null); if (r?.ok) { beheer.kamers = (await r.json() as { kamers: KamerInfo[] }).kamers; ververs(); } }
async function haalAccounts(): Promise<void> { const r = await fetch('/api/beheer/spelers').catch(() => null); if (r?.ok) { beheer.accounts = (await r.json() as { spelers: SpelerInfo[] }).spelers; if (beheer.account) beheer.account = beheer.accounts.find((a) => a.sleutel === beheer.account!.sleutel) ?? null; ververs(); } }
function verbindBeheer(): void {
  void haalKamers(); void haalAccounts(); regie?.sluit(); regie = new Lijn<NaarBeheer, VanBeheer>('/api/beheer/live', () => { if (beheer.kijkt) regie!.stuur({ t: 'kijk', id: beheer.kijkt }); ververs(); }, (d) => {
    if (d.t === 'lijst') beheer.spelers = d.spelers; if (d.t === 'diensten') beheer.diensten = d.lijst; if (d.t === 'stand' && d.id === beheer.kijkt) { const s = ontvanger.neem(d.p); if (s && !s.afgelopen) { const nieuw = !st.s; neemStand(s); if (nieuw) st.ik = Object.keys(s.plekken)[0] ?? '1'; } } if (d.t === 'weg' && d.id === beheer.kijkt) { kijk(null); beheer.gestuurd = 'Deze speler is gestopt.'; } ververs();
  }, ververs);
}
function kijk(id: string | null): void { beheer.kijkt = id; neemStand(null); ontvanger.leeg(); ui.scherm = 1; ui.toast = ui.oordeel = null; if (id) beheer.gestuurd = ''; regie?.stuur({ t: 'kijk', id }); ververs(); }
async function logIn(e: Event): Promise<void> { e.preventDefault(); beheer.fout = ''; const r = await fetch('/api/beheer/in', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: beheer.code }) }).catch(() => null); if (r?.ok) { beheer.code = ''; beheer.in = true; verbindBeheer(); } else beheer.fout = ((await r?.json().catch(() => null)) as { fout?: string } | null)?.fout ?? 'Dit lukt nu even niet.'; ververs(); }
const naarPlek = (tekst: string): void => { beheer.gestuurd = tekst; setTimeout(() => { if (beheer.gestuurd === tekst) { beheer.gestuurd = ''; ververs(); } }, 5000); ververs(); };
export function kijkbalk(): TemplateResult {
  const p = beheer.spelers.find((q) => q.id === beheer.kijkt);
  return html`<div class="kijkbalk"><button class="knop" @click=${() => kijk(null)}>${ic.terug} Alle spelers</button><b>Je kijkt mee met ${p?.naam ?? 'een speler'}</b>
    <form @submit=${(e: Event) => { e.preventDefault(); if (!beheer.bericht.trim() || !beheer.kijkt) return; regie?.stuur({ t: 'bericht', id: beheer.kijkt, tekst: beheer.bericht }); beheer.bericht = ''; naarPlek('Bericht gestuurd'); }}><label class="wis" for="bericht">Bericht aan de speler</label><input id="bericht" maxlength="200" autocomplete="off" placeholder="Stuur een bericht" .value=${live(beheer.bericht)} @input=${(e: Event) => { beheer.bericht = (e.target as HTMLInputElement).value; }} /><button class="knop" aria-label="Stuur bericht">${ic.stuur}</button></form>
    <form @submit=${(e: Event) => { e.preventDefault(); if (!beheer.meld || !beheer.kijkt) return; const [m, w] = beheer.meld.split('.'); regie?.stuur({ t: 'melding', id: beheer.kijkt, m, w: Number(w) }); beheer.meld = ''; naarPlek('Melding gestuurd, de telefoon gaat zo'); }}><select aria-label="Extra melding" @change=${(e: Event) => { beheer.meld = (e.target as HTMLSelectElement).value; ververs(); }}><option value="" ?selected=${!beheer.meld}>Laat een melding binnenkomen</option>${MELDINGEN.map((m) => html`<optgroup label=${m.geen ? `Geen spoed, ${m.id}` : soort(m.soort[0]).naam}>${(m.terrein === 'vast' ? [0, 1] : [0, 1, 2, 3, 4, 5]).map((k) => html`<option value="${m.id}.${k}" ?selected=${beheer.meld === `${m.id}.${k}`}>${m.geen ? 'Geen spoed' : soort(m.soort[0]).naam}, ${plek(waarVan(m, k).plek).plaats}</option>`)}</optgroup>`)}</select><button class="knop" ?disabled=${!beheer.meld}>Stuur</button></form>
    <span role="status">${beheer.gestuurd}</span></div>`;
}
async function metAccount(a: SpelerInfo, doe: 'code' | 'dicht' | 'open' | 'wis'): Promise<void> {
  if ((doe === 'wis' || doe === 'code') && beheer.zeker !== doe) { beheer.zeker = doe; ververs(); return; } beheer.zeker = ''; const r = await fetch('/api/beheer/speler', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ sleutel: a.sleutel, doe }) }).catch(() => null), d = await r?.json().catch(() => null) as { code?: string; fout?: string } | null;
  beheer.fout = r?.ok ? '' : d?.fout ?? 'Dit lukt nu even niet.'; beheer.herstel = r?.ok ? d?.code ?? '' : ''; await haalAccounts();
}
function accounts(): TemplateResult {
  const z = beheer.zoek.trim().toLowerCase(), l = beheer.accounts.filter((a) => !z || a.sleutel.includes(z));
  return html`<section class="vak"><h2>Spelers met een account<span>${beheer.accounts.length || ''}</span></h2>${beheer.accounts.length > 8 ? html`<div class="zoek"><label class="wis" for="zoekspeler">Zoek een speler</label><input id="zoekspeler" type="search" placeholder="Zoek op spelnaam" .value=${live(beheer.zoek)} @input=${(e: Event) => { beheer.zoek = (e.target as HTMLInputElement).value; ververs(); }} /></div>` : nothing}
    ${l.slice(0, 60).map((a) => html`<button class="spelerrij" @click=${() => { beheer.account = a; beheer.herstel = beheer.zeker = beheer.fout = ''; ververs(); }}><div><b>${a.naam}</b><small>${a.dicht ? 'Geblokkeerd. ' : ''}${a.n} ${a.n === 1 ? 'dienst' : 'diensten'}, laatst gezien ${datum(a.gezien)}</small></div>${a.gem ? html`<span class="cijfer ${cijferKlas(a.gem)}">${getal(a.gem)}</span>` : html`<span></span>`}</button>`)}${l.length > 60 ? html`<p class="leeg">Nog ${l.length - 60} spelers. Zoek op naam om ze te vinden.</p>` : l.length ? nothing : html`<p class="leeg">${z ? 'Geen speler gevonden.' : 'Nog niemand heeft een account.'}</p>`}</section>`;
}
function accountkaart(a: SpelerInfo): TemplateResult {
  return html`<p>Account sinds ${new Date(a.gemaakt).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' })}. ${a.n} ${a.n === 1 ? 'dienst' : 'diensten'}${a.gem ? `, gemiddeld een ${getal(a.gem)}` : ''}. Laatst gezien ${datum(a.gezien)}.</p>${beheer.fout ? html`<p class="fout" role="alert">${beheer.fout}</p>` : nothing}
    ${beheer.herstel ? html`<p>Geef deze code alleen aan de speler zelf. Daarmee kiest hij of zij een nieuw wachtwoord. Je ziet de code één keer.</p><div class="codevak"><b class="code lang">${beheer.herstel}</b></div>` : nothing}
    <div class="lijstknoppen"><button class="knop ${beheer.zeker === 'code' ? 'aan' : ''}" @click=${() => metAccount(a, 'code')}>${beheer.zeker === 'code' ? 'De oude code vervalt. Doorgaan?' : 'Maak een nieuwe herstelcode'}</button><button class="knop" @click=${() => metAccount(a, a.dicht ? 'open' : 'dicht')}>${a.dicht ? 'Haal de blokkade weg' : 'Blokkeer deze speler'}</button><button class="knop ${beheer.zeker === 'wis' ? 'rood' : ''}" @click=${() => metAccount(a, 'wis')}>${beheer.zeker === 'wis' ? 'Echt alles van deze speler verwijderen?' : 'Verwijder dit account'}</button></div>`;
}
const datum = (t: number): string => new Date(t).toLocaleString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
export function beheerscherm(): TemplateResult {
  if (beheer.in === null) return html`<p class="laadt">Beheer wordt geladen</p>`;
  if (!beheer.in) return html`<main class="rapport smal"><h1>Meldkamer beheer</h1><p>Vul je beheercode in. Een code werkt één keer, daarna blijf je op dit toestel ingelogd.</p><form class="codeform" @submit=${logIn}><label>Beheercode<input autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="40" .value=${live(beheer.code)} @input=${(e: Event) => { beheer.code = (e.target as HTMLInputElement).value; }} /></label><button class="knop groen">Log in</button></form>${beheer.fout ? html`<p class="fout" role="alert">${beheer.fout}</p>` : nothing}</main>`;
  const wacht = beheer.kijkt ? beheer.spelers.find((p) => p.id === beheer.kijkt) : undefined;
  return html`<main class="rapport beheer"><header><h1>Meldkamer beheer</h1><a class="knop" href="/">Naar het spel</a></header>
    ${wacht ? html`<p class="hint">Wacht op het beeld van ${wacht.naam}<button @click=${() => kijk(null)}>Stop</button></p>` : beheer.gestuurd ? html`<p class="hint">${beheer.gestuurd}</p>` : nothing}
    <section class="vak"><h2>Nu aan het spelen<span>${regie?.open ? beheer.spelers.length : 'Geen verbinding'}</span></h2>${beheer.spelers.map((p) => html`<div class="spelerrij"><div><b>${p.naam}</b><small>${p.kort ? `${p.kort.klok}${p.kort.pauze ? ', op pauze' : p.kort.gesprek ? `, in gesprek met ${p.kort.gesprek}` : ''}. ${p.kort.open} open, ${p.kort.klaar} afgerond${p.kort.samen > 1 ? `, met ${p.kort.samen} spelers` : ''}` : 'Net begonnen'}</small></div>${p.kort?.gem ? html`<span class="cijfer ${cijferKlas(p.kort.gem)}">${getal(p.kort.gem)}</span>` : html`<span></span>`}<button class="knop aan" @click=${() => kijk(p.id)}>${ic.oog} Kijk mee</button></div>`)}${beheer.spelers.length ? nothing : html`<p class="leeg">Er speelt nu niemand. Zodra iemand een dienst begint, zie je die hier.</p>`}</section>
    ${accounts()}
    <section class="vak"><h2>Laatste diensten<span>${beheer.diensten.length || ''}</span></h2>${beheer.diensten.map((d) => html`<button class="spelerrij" @click=${() => { beheer.open = d; ververs(); }}><div><b>${d.naam}</b><small>${datum(d.op)}. ${d.lijst.length} ${d.lijst.length === 1 ? 'melding' : 'meldingen'}, ${d.drukte}</small></div><span class="cijfer ${cijferKlas(d.gem)}">${getal(d.gem)}</span></button>`)}${beheer.diensten.length ? nothing : html`<p class="leeg">Nog geen afgeronde diensten.</p>`}</section>
    <section class="vak"><h2>Eigen meldkamers van spelers<span>${beheer.kamers.length || ''}</span></h2>${beheer.kamers.map((k) => html`<div class="spelerrij"><div><b>${k.naam}</b><small>Door ${k.maker}, ${k.eenheden} eenheden, ${k.openbaar ? 'openbaar' : 'niet openbaar'}, ${k.keer} keer gespeeld</small></div><span></span><button class="knop ${beheer.wis === k.id ? 'rood' : ''}" @click=${async () => { if (beheer.wis !== k.id) { beheer.wis = k.id; ververs(); return; } await fetch('/api/beheer/kamerweg', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: k.id }) }); beheer.wis = ''; await haalKamers(); }}>${beheer.wis === k.id ? 'Echt verwijderen?' : 'Verwijder'}</button></div>`)}${beheer.kamers.length ? nothing : html`<p class="leeg">Nog niemand heeft een eigen meldkamer gemaakt.</p>`}</section>
    <section class="vak"><h2>Dit beheer</h2><div class="actierij"><button class="knop" @click=${async () => { const r = await fetch('/api/beheer/code', { method: 'POST' }); if (r.ok) beheer.nieuweCode = (await r.json() as { code: string }).code; ververs(); }}>Maak een code voor een ander toestel</button><button class="knop" @click=${async () => { await fetch('/api/beheer/uit', { method: 'POST' }); regie?.sluit(); regie = null; beheer.in = false; ververs(); }}>Log uit op dit toestel</button></div>${beheer.nieuweCode ? html`<p class="leeg">Code: <b class="code">${beheer.nieuweCode}</b><br />Deze code werkt één keer en is vijftien minuten geldig.</p>` : nothing}</section>
  </main>${beheer.account ? venster(beheer.account.naam, () => { beheer.account = null; beheer.herstel = beheer.zeker = beheer.fout = ''; }, accountkaart(beheer.account)) : nothing}${beheer.open ? venster(`Dienst van ${beheer.open.naam}`, () => { beheer.open = null; }, html`${beheer.open.lijst.map((c) => html`<div class="spelerrij"><div><b>${c.titel}</b></div><span class="cijfer ${cijferKlas(c.cijfer)}">${getal(c.cijfer)}</span></div>`)}`) : nothing}`;
}
