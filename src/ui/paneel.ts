import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { klok, punten, type Punt, type Spel } from '../spel/sim';
import { WERKPLEKKEN } from '../spel/live';
import { ic } from './icons';
import { chat, eruit, kiesRol, openSamen, verlaat, zetOpenbaar } from './regie';
import { leidt, naarScherm, samen, st, stuur, ui, ververs } from './staat';

const KNOP: Record<Punt['soort'], string> = { spraak: 'Kom maar', vraag: 'Bekijk', alarm: 'Opnieuw', ziekenhuis: 'Kies', dicht: 'Sluit', rit: 'Deel in', leeg: 'Kies eenheden' };
function doe(p: Punt): void {
  if (p.incident) stuur({ d: 'kies', incident: p.incident }); if (p.soort === 'spraak') { stuur({ d: 'kom', eenheid: p.eenheid! }); naarScherm(1); } else if (p.soort === 'vraag') naarScherm(1); else if (p.soort === 'alarm') stuur({ d: 'opnieuw', incident: p.incident!, eenheid: p.eenheid! }); else if (p.soort === 'ziekenhuis') { ui.pat = p.pat ?? ''; naarScherm(5); } else if (p.soort === 'dicht') stuur({ d: 'sluit', incident: p.incident! }); else naarScherm(2); ververs();
}
/** Zijpaneel met alles wat openstaat, het logboek en de chat. */
export function paneel(x: Spel): TemplateResult {
  const l = punten(x), tabs: [typeof ui.paneel, string, number][] = [['open', 'Open', l.length], ['log', 'Logboek', 0], ...(samen.code ? [['chat', 'Chat', ui.nieuwChat] as [typeof ui.paneel, string, number]] : [])];
  return html`<aside class="paneel" aria-label="Berichten"><div class="tabrij" role="tablist">${tabs.map(([k, n, t]) => html`<button role="tab" aria-selected=${ui.paneel === k} @click=${() => { ui.paneel = k; if (k === 'chat') ui.nieuwChat = 0; ververs(); }}>${n}${t ? html`<span class="tel">${t}</span>` : nothing}</button>`)}<button class="dicht" aria-label="Sluit" @click=${() => { ui.paneel = ''; ververs(); }}>${ic.sluit}</button></div>
    ${ui.paneel === 'log' ? logboek(x) : ui.paneel === 'chat' ? chatvak() : html`<div class="rol">${l.map((p) => html`<div class="punt e${p.ernst}"><div><b>${p.tekst}</b><small>${p.sub}</small></div><button class="knop ${p.ernst === 1 ? 'groen' : ''}" @click=${() => doe(p)}>${KNOP[p.soort]}</button></div>`)}${l.length ? nothing : html`<p class="leeg">Alles is afgehandeld.</p>`}</div>`}</aside>`;
}
function logboek(x: Spel): TemplateResult {
  const z = ui.logZoek.trim().toLowerCase(), l = [...x.log].reverse().filter((r) => !z || `${r.wie} ${r.tekst} ${r.incident ?? ''} ${r.eenheid ?? ''}`.toLowerCase().includes(z)).slice(0, 120);
  return html`<div class="zoek"><label class="wis" for="logzoek">Zoek in het logboek</label><input id="logzoek" type="search" placeholder="Zoek op eenheid, incident of tekst" .value=${live(ui.logZoek)} @input=${(e: Event) => { ui.logZoek = (e.target as HTMLInputElement).value; ververs(); }} /></div><div class="rol klad">${l.map((r) => html`<p class=${r.wie === 'SYS' ? 'sys' : ''}><span>${klok(x, r.t)}</span><span>${r.wie}</span><span>${r.incident ? html`<button class="koppeling" @click=${() => { stuur({ d: 'kies', incident: r.incident! }); naarScherm(2); }}>${r.incident}</button> ` : nothing}${r.tekst}</span></p>`)}${l.length ? nothing : html`<p class="leeg">Niets gevonden.</p>`}</div>`;
}
const chatvak = (): TemplateResult => html`<div class="rol chat" id="chat">${samen.praat.map((p) => p.systeem ? html`<p class="regel s">${p.tekst}</p>` : html`<p class="regel ${p.wie === st.ik ? 'j' : 'b'}"><small>${p.naam}</small>${p.tekst}</p>`)}${samen.praat.length ? nothing : html`<p class="leeg">Nog geen berichten.</p>`}</div><form class="zeg" @submit=${(e: Event) => { e.preventDefault(); const t = ui.chattekst.trim(); if (t) chat(t); ui.chattekst = ''; ververs(); }}><label class="wis" for="chattekst">Bericht aan de anderen</label><input id="chattekst" autocomplete="off" maxlength="240" placeholder="Typ een bericht" .value=${live(ui.chattekst)} @input=${(e: Event) => { ui.chattekst = (e.target as HTMLInputElement).value; }} /><button class="knop" aria-label="Verstuur">${ic.stuur}</button></form>`;

/** Wie er meespeelt, op welke werkplek, en hoe anderen erbij komen. */
export function samenvenster(x: Spel): TemplateResult {
  if (!samen.code) return html`<p>Speel deze dienst samen met maximaal vijf anderen. Ieder voert zijn eigen gesprekken en jullie zien dezelfde incidenten.</p>${samen.fout ? html`<p class="fout" role="alert">${samen.fout}</p>` : nothing}<div class="actierij"><button class="knop groen" @click=${() => openSamen(false)}>Maak een code voor vrienden</button><button class="knop" @click=${() => openSamen(true)}>Iedereen mag meedoen</button></div>`;
  const ik = samen.leden.find((l) => l.wie === st.ik), leid = leidt(), link = `${location.origin}/?code=${samen.code}`;
  return html`<div class="codevak"><span>Code</span><b class="code">${samen.code}</b><button class="knop" @click=${async () => { try { if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ title: 'Meldkamer', text: 'Speel mee in mijn meldkamer', url: link }); else { await navigator.clipboard.writeText(link); samen.fout = 'De link is gekopieerd.'; ververs(); } } catch { /* geannuleerd */ } }}>Deel de link</button></div>
    ${samen.fout ? html`<p role="status">${samen.fout}</p>` : nothing}
    <div>${samen.leden.map((l) => html`<div class="spelerrij"><div><b>${l.naam}${l.wie === st.ik ? ', jij' : ''}</b><small>Werkplek ${l.wie}, ${l.rol.toLowerCase()}${l.leider ? '. Leidt de dienst' : ''}</small></div>${leid && l.wie !== st.ik && st.rol !== 'venster' ? html`<button class="knop" @click=${() => eruit(l.wie)}>Verwijder</button>` : html`<span></span>`}</div>`)}</div>
    <fieldset ?disabled=${st.rol === 'venster'}><legend>Jouw werkplek</legend><div class="opdrachten">${WERKPLEKKEN.map((w) => { const bezet = w !== 'Alles' && samen.leden.some((l) => l.rol === w && l.wie !== st.ik); return html`<button class="knop ${ik?.rol === w ? 'aan' : ''}" aria-pressed=${ik?.rol === w} ?disabled=${bezet} @click=${() => { kiesRol(w); ui.porto = w === 'Uitgifte politie' ? 'po' : w === 'Uitgifte brandweer' ? 'br' : w === 'Uitgifte ambulance' ? 'am' : ''; if (w === 'Aanname') ui.scherm = 1; else if (w !== 'Alles') ui.scherm = 2; ververs(); }}>${w}${bezet ? ' (bezet)' : ''}</button>`; })}</div></fieldset>
    ${leid && st.rol !== 'venster' ? html`<label class="vink"><input type="checkbox" .checked=${samen.openbaar} @change=${(e: Event) => zetOpenbaar((e.target as HTMLInputElement).checked)} /><span>Iedereen mag meedoen<small>Je dienst staat dan in de lijst op het beginscherm</small></span></label>` : nothing}
    ${st.rol === 'venster' ? nothing : html`<div class="actierij"><button class="knop rood" @click=${() => { ui.venster = ''; verlaat(); }}>${leid ? 'Stop met samen spelen' : 'Verlaat deze dienst'}</button></div>`}<p class="klein">Spelregels voor de chat: blijf aardig en deel geen privégegevens. Dienst begonnen om ${klok(x, 0, false)}.</p>`;
}
