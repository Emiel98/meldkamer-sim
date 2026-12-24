import { html, nothing, type TemplateResult } from 'lit-html';
import { DIENST, DIENSTEN, vast, type Status } from '../spel/eenheden';
import { incidentNu, vrij, type Spel } from '../spel/sim';
import { Kaart } from './kaart';
import { aanDeWand, bewaarKeur, keur, naarScherm, openEenheid, over, smal, st, statusVlak, stuur, ui, vak, ververs, waarTekst } from './staat';

const lucht = (): boolean => keur.kaart === 'lucht', grote = new Kaart(false, stuur, () => keur.donker, lucht), kleine = new Kaart(true, stuur, () => keur.donker);
let naarVenster: (plek: string) => void = () => {};
export const opKaartVenster = (f: (plek: string) => void): void => { naarVenster = f; };
export const wijsOpKaart = (plek: string): void => { grote.wijs(plek); ververs(); };
/** Laat een plek zien, op de kaart die je nu hebt: in een eigen venster, op de werkplek, of op het tabblad. */
export function toonOpKaart(plek: string): void {
  if (ui.los & (1 << 3)) { naarVenster(plek); return; } if (!aanDeWand() || !grote.el.clientWidth) { if (aanDeWand()) ui.groot = true; naarScherm(3); } wijsOpKaart(plek); requestAnimationFrame(() => { if (grote.el.isConnected) grote.el.scrollIntoView({ block: 'nearest' }); });
}
export function tekenKaart(x: Spel): void { grote.teken(x, ui.filter); if (!smal.matches) kleine.teken(x, ui.filter); }
const volg: Record<Status, number> = { AV: 0, AR: 0, AL: 1, UG: 2, TP: 2, NZ: 3, VV: 3, AZ: 4, OV: 4, SB: 5, VR: 6, TR: 7, OP: 8, BD: 9 };

export const kaartvlak = (): TemplateResult => html`<div class="kaartvlak">${grote.el}<div class="kaartknoppen">${DIENSTEN.map((d) => html`<button class="knop ${ui.filter.has(d) ? '' : 'aan'}" aria-pressed=${!ui.filter.has(d)} @click=${() => { if (ui.filter.has(d)) ui.filter.delete(d); else ui.filter.add(d); ververs(); }}>${DIENST[d]}</button>`)}<button class="knop" @click=${() => grote.alles()}>Hele regio</button><button class="knop ${lucht() ? 'aan' : ''}" aria-pressed=${lucht()} @click=${() => { keur.kaart = lucht() ? '' : 'lucht'; bewaarKeur(); ververs(); }}>Luchtfoto</button><button class="knop ${keur.donker ? 'aan' : ''}" aria-pressed=${keur.donker} @click=${() => { keur.donker = !keur.donker; bewaarKeur(); ververs(); }}>Donker</button></div></div>`;
export function kaart(x: Spel): TemplateResult {
  const i = incidentNu(x, st.ik), lijst = x.eenheden.filter((e) => e.status !== 'BD' && !ui.filter.has(vast(e.id).dienst)).sort((a, b) => volg[a.status] - volg[b.status] || a.id.localeCompare(b.id)), kiest = i?.status === 'open';
  return html`<main class="rooster r3">
    ${vak('grotekaart', 'Kaart', kaartvlak(), kiest && !i.ingezet.length ? 'Tik op een eenheid om hem te kiezen' : 'Tik op een eenheid voor de porto')}
    ${vak('', 'Eenheden', html`<div class="rol">${lijst.map((e) => { const q = x.incidenten.find((z) => z.id === e.incident); return html`<div class="een ${e.sa ? 'wil' : ''}">${statusVlak(e.status)}<button class="naam" @click=${() => openEenheid(e.id)}>${e.id}</button><small>${e.sa ? 'Spraakaanvraag' : q ? waarTekst(q) : vast(e.id).naam}</small><span>${over(x, e.id)}${kiest && vrij(e) ? html`<button class="knop ${i.keuze.includes(e.id) ? 'aan' : ''}" aria-pressed=${i.keuze.includes(e.id)} @click=${() => stuur({ d: 'keuze', incident: i.id, eenheid: e.id })}>${i.keuze.includes(e.id) ? 'Gekozen' : 'Kies'}</button>` : nothing}</span></div>`; })}</div>${kiest && i.keuze.length ? html`<div class="actierij"><button class="knop groen" ?disabled=${!i.plek || !i.prio} @click=${() => stuur({ d: 'alarmeer', incident: i.id })}>${i.prio ? `Alarmeer (${i.keuze.length}) voor ${i.id}` : `Kies eerst een prioriteit bij ${i.id}`}</button></div>` : nothing}`, `${x.eenheden.filter(vrij).length} vrij`)}
    ${vak('regio', 'Regio', html`<div class="kaartvlak">${kleine.el}</div>`)}
  </main>`;
}
