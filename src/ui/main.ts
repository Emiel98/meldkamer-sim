import { html, nothing, render, type TemplateResult } from 'lit-html';
import './style.css';
import { aanDeLijn, gebied, gesprekNu, hint, incidentNu, klok, punten, stap, wachtrij, dagNu, type Cijfer, type Spel } from '../spel/sim';
import { beheer, beheerscherm, kijkbalk, startBeheer } from './beheer';
import { salaris, euro } from '../spel/korps';
import { acc } from './account';
import { editor, startEditor } from './editor';
import { eenheidvenster, overzicht } from './eenheden';
import { ic } from './icons';
import { incidenten, uitlegvenster } from './incident';
import { instellingen, schermenvenster } from './instel';
import { kaart, tekenKaart } from './kaartscherm';
import { haalStatus, opRoute, routes } from './net';
import { oordeel } from './oordeel';
import { paneel, samenvenster } from './paneel';
import { betaaldVoor, neemOp, start, voerUit } from './regie';
import { beginscherm, rapport, wachtOpSamen } from './start';
import { BEHEER, ACCOUNT, cijferKlas, duurTekst, EDITOR, getal, HOOFD, keur, bewaarKeur, leidt, naarScherm, opTeken, samen, SCHERMEN, smal, st, stuur, ui, VENSTER, venster, ververs, type Scherm } from './staat';
import { belvenster, telefoon } from './telefoon';
import { zorg } from './zorg';

const app = document.getElementById('app')!, ICOON: Record<Scherm, unknown> = { 1: ic.bel, 2: ic.lijst, 3: ic.kaart, 4: ic.wagen, 5: ic.zorg };

function balk(x: Spel): TemplateResult {
  const l = punten(x), tel: Record<Scherm, number> = { 1: wachtrij(x).length + x.gesprekken.filter((g) => g.status === 'wacht').length + l.filter((p) => p.soort === 'spraak' || p.soort === 'vraag').length, 2: l.filter((p) => ['alarm', 'dicht', 'leeg', 'rit'].includes(p.soort)).length, 3: 0, 4: x.eenheden.filter((e) => e.mislukt).length, 5: l.filter((p) => p.soort === 'ziekenhuis').length }, traag = aanDeLijn(x), leid = leidt(), nieuw = l.length + ui.nieuwChat;
  return html`<header class="balk"><h1>Meldkamer</h1>${HOOFD || BEHEER ? html`<div class="tabs" role="tablist">${(Object.entries(SCHERMEN) as [string, string][]).map(([k, n]) => [Number(k) as Scherm, n] as const).filter(([n]) => !(ui.los & (1 << n))).map(([n, t]) => html`<button role="tab" aria-selected=${ui.scherm === n} @click=${() => naarScherm(n)}>${ICOON[n]}<span class="naamtab">${t}</span>${tel[n] ? html`<span class="tel">${tel[n]}</span>` : nothing}</button>`)}</div>` : html`<div>${SCHERMEN[VENSTER as Scherm]}</div>`}<span class="ruimte"></span>
    <div class="tempo" role="group" aria-label="Snelheid"><button ?disabled=${!leid} aria-pressed=${x.pauze} aria-label=${x.pauze ? 'Verder' : 'Pauze'} @click=${() => stuur({ d: 'pauze', aan: !x.pauze })}>${x.pauze ? ic.speel : ic.pauze}</button>${[1, 2, 4, 8].map((t) => html`<button ?disabled=${!leid} aria-pressed=${!x.pauze && (traag ? 1 : x.tempo) === t} title=${traag ? 'Tijdens een gesprek loopt de tijd gewoon' : nothing} @click=${() => stuur({ d: 'tempo', x: t })}>${t}x</button>`)}<button class="wissel" ?disabled=${!leid} aria-label="Snelheid ${x.tempo} keer, tik voor sneller" aria-pressed="true" @click=${() => stuur({ d: 'tempo', x: x.tempo >= 8 ? 1 : x.tempo * 2 })}>${traag ? 1 : x.tempo}x</button></div>${x.loon && acc.info?.korps && HOOFD ? html`<span class="geld alleenbreed" title="Wat je korps te besteden heeft">${ic.geld}<b>${euro(acc.info.korps.geld)}</b></span>` : nothing}<time title=${dagNu(x).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })}>${klok(x)}</time>${ui.kijkers ? html`<span class="kijkt" title="De beheerder kijkt mee">${ic.oog}<span class="tekst">Beheer kijkt mee</span></span>` : nothing}
    ${BEHEER ? nothing : html`<button class="knop" aria-label="Openstaande punten, logboek en chat" aria-expanded=${!!ui.paneel} @click=${() => { ui.paneel = ui.paneel ? '' : ui.nieuwChat && samen.code ? 'chat' : 'open'; if (ui.paneel === 'chat') ui.nieuwChat = 0; ververs(); }}>${ic.belbel}${nieuw ? html`<span class="tel">${nieuw}</span>` : nothing}</button>`}
    ${HOOFD ? html`<button class="knop ${samen.code && samen.verbonden ? 'live' : ''}" aria-label="Samen spelen" title="Samen spelen" @click=${() => { ui.venster = 'samen'; ververs(); }}>${ic.mensen}${samen.leden.length > 1 ? html`<span class="tekst">${samen.leden.length}</span>` : nothing}</button><button class="knop alleenbreed" aria-label="Schermen verdelen" title="Schermen verdelen" @click=${() => { ui.venster = 'schermen'; ververs(); }}>${ic.schermen}</button><button class="knop" aria-label="Instellingen" title="Instellingen" @click=${() => { ui.venster = 'instel'; ververs(); }}>${ic.meer}</button>` : nothing}</header>`;
}
function hintbalk(x: Spel): TemplateResult {
  if (ui.leiding) return html`<div class="hint leiding" role="alert"><b>Beheerder:</b> ${ui.leiding}<button class="weg altijd" aria-label="Sluit bericht" @click=${() => { ui.leiding = ''; ververs(); }}>${ic.sluit}</button></div>`; if (BEHEER) return html`<div class="wis"></div>`;
  if (samen.stil) return html`<div class="hint">De leider is even weg. Als hij niet terugkomt, neemt iemand anders het over.</div>`; if (x.pauze) return html`<div class="hint">Het spel staat op pauze.${leidt() ? html`<button @click=${() => stuur({ d: 'pauze', aan: false })}>Verder</button>` : nothing}</div>`;
  const h = HOOFD && keur.hulp ? hint(x, st.ik) : null; if (!h) return html`<div class="wis"></div>`; const n = h.scherm as Scherm;
  return html`<div class="hint" role="status">${h.tekst}${n !== ui.scherm && !(ui.los & (1 << n)) ? html`<button @click=${() => naarScherm(n)}>Ga ernaartoe</button>` : nothing}<button class="weg" aria-label="Zet de hulp uit" @click=${() => { keur.hulp = false; bewaarKeur(); ververs(); }}>${ic.sluit}</button></div>`;
}
function belbalk(x: Spel): TemplateResult | typeof nothing {
  if ((!HOOFD && !BEHEER) || ui.scherm === 1) return nothing; const g = gesprekNu(x, st.ik), b = wachtrij(x)[0] ?? x.gesprekken.find((q) => q.status === 'wacht');
  if (g) { const r = g.regels.findLast((q) => q.w === 'b'); return html`<div class="belbalk"><b>${duurTekst(x.tijd - g.opgenomen!)}</b><p>${r?.t ?? 'In gesprek'}</p><button class="knop" @click=${() => naarScherm(1)}>Naar gesprek</button><button class="knop rood" aria-label="Ophangen" @click=${() => stuur({ d: 'ophangen' })}>${ic.op}</button></div>`; }
  return b ? html`<div class="belbalk gaat"><b>${b.lijn === 'zorg' ? 'Zorglijn' : b.lijn === 'oms' ? 'Brandmelder' : '112'}</b><p>${b.lijn === 'oms' ? '' : 'Beller uit '}${gebied(x, b)}${b.status === 'wacht' ? ' staat in de wacht' : ''}</p><button class="knop groen" @click=${() => { neemOp(b.id); if (b.lijn !== 'oms') naarScherm(1); }}>${ic.bel} ${b.status === 'wacht' ? 'Haal terug' : b.lijn === 'oms' ? 'Neem aan' : 'Neem op'}</button></div>` : nothing;
}
function dialoog(x: Spel): TemplateResult | typeof nothing {
  const dicht = () => { ui.venster = ''; ui.fout = ''; }, i = incidentNu(x, st.ik); if (ui.oordeel) return venster('Zo ging het', () => { ui.oordeel = null; }, oordeel(ui.oordeel));
  switch (ui.venster) {
    case 'instel': return venster('Instellingen', dicht, instellingen(x)); case 'schermen': return venster('Schermen verdelen', dicht, schermenvenster()); case 'samen': return venster('Samen spelen', dicht, samenvenster(x)); case 'bellen': return venster('Zelf bellen', dicht, belvenster(x));
    case 'eenheid': return venster(ui.eenheid, dicht, eenheidvenster(x, ui.eenheid)); case 'uitleg': return i ? venster('Uitleg bij het voorstel', dicht, uitlegvenster(x, i), true) : nothing; default: return nothing;
  }
}

function loon(x: Spel, c: Cijfer): TemplateResult | typeof nothing { const b = x.loon && acc.info?.korps ? betaaldVoor(x, x.cijfers.indexOf(c)) ?? salaris(x.zaken[c.zaak]?.m ?? '', c.cijfer) : 0; return b ? html` <b class="plus">+${euro(b)}</b>` : nothing; }
let regelTel = '', kladTel = '', chatTel = 0;
function toon(): void {
  if (EDITOR) { render(ACCOUNT ? editor() : html`<main class="korpsin smalvak"><h2>Eigen meldkamers</h2><p>Log eerst in, dan staan je meldkamers op elk toestel.</p><a class="knop groen" href="/">Naar het beginscherm</a></main>`, app); modaal(); return; }
  if (BEHEER && (!st.s || !beheer.kijkt)) { render(beheerscherm(), app); modaal(); return; }
  const x = st.s; if (!x) { render(HOOFD ? (st.rol === 'gast' ? wachtOpSamen() : beginscherm()) : html`<p class="laadt">${ui.geenHoofd ? 'Open eerst het spel in het hoofdvenster en begin een dienst.' : 'Wacht op het hoofdvenster'}</p>`, app); modaal(); return; }
  if (x.afgelopen) { render(HOOFD ? rapport(x) : html`<p class="laadt">De dienst zit erop. Je rapport staat in het hoofdvenster.</p>`, app); return; }
  const balkje = belbalk(x);
  render(html`<div class="tafel ${balkje === nothing ? '' : 'heeftbel'} ${BEHEER ? 'meekijk' : ''} ${ui.paneel ? 'metpaneel' : ''}">${BEHEER ? kijkbalk() : nothing}${balk(x)}${hintbalk(x)}<div class="werk">${ui.scherm === 1 ? telefoon(x) : ui.scherm === 2 ? incidenten(x) : ui.scherm === 3 ? kaart(x) : ui.scherm === 4 ? overzicht(x) : zorg(x)}${ui.paneel ? paneel(x) : nothing}</div>${balkje}</div>
    ${ui.toast && !ui.oordeel && (HOOFD || VENSTER === 2) ? html`<div class="toast" role="status"><span class="cijfer ${cijferKlas(ui.toast.cijfer)}">${getal(ui.toast.cijfer)}</span><div>${ui.toast.verhaal}${loon(x, ui.toast)}<br /><button @click=${() => { ui.oordeel = ui.toast; ui.toast = null; ververs(); }}>Bekijk waarom</button></div></div>` : nothing}${dialoog(x)}`, app);
  modaal(); if (ui.scherm === 3) tekenKaart(x);
  const r = document.getElementById('regels'), g = gesprekNu(x, st.ik), t = g ? `${g.id}${g.regels.length}${g.bezig}` : ''; if (r && t !== regelTel) r.scrollTop = r.scrollHeight; regelTel = t;
  const k = document.getElementById('klad'), i = incidentNu(x, st.ik), n = i ? `${i.id}${i.kladblok.length}` : ''; if (k && n !== kladTel) k.scrollTop = k.scrollHeight; kladTel = n;
  const c = document.getElementById('chat'); if (c && chatTel !== samen.praat.length) c.scrollTop = c.scrollHeight; chatTel = c ? samen.praat.length : -1;
}
function modaal(): void { const d = app.querySelector('dialog'); if (d && !d.open) d.showModal(); }

app.textContent = ''; opTeken(toon); opRoute(ververs); toon(); try { sessionStorage.removeItem('laadpoging'); } catch { /* mag niet, dan niet */ }
smal.addEventListener('change', ververs);
if (EDITOR) { if (ACCOUNT) startEditor(); } else if (BEHEER) void startBeheer(); else { start(); void haalStatus().then((s) => { st.stem = s.stem; }); if (VENSTER) document.title = `Meldkamer, ${SCHERMEN[VENSTER as Scherm] ?? 'scherm'}`; }
if (import.meta.env.DEV || location.hostname === 'localhost') Object.assign(window, { mk: { get s() { return st.s; }, st, samen, voerUit: (a: Parameters<typeof voerUit>[0]) => voerUit(a, st.ik), versnel: (sec: number) => { for (let i = 0; i < sec; i++) if (st.s) stap(st.s, 1, routes); } } });
