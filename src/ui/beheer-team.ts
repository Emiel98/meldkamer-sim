import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { DIENST, DIENSTEN } from '../spel/eenheden';
import { gestuurd, GROOT, type Teaminfo } from '../spel/team';
import { vraagServer } from './net';
import { beheer, mag } from './beheer';
import { doe, eerst, melding, zeker } from './beheer-delen';
import { extrabeheer } from './beheer-extra';
import { ic } from './icons';
import { ververs } from './staat';

/** Teams in het beheer: wie erin zit, wat er in de chat staat, en ingrijpen als dat nodig is. */
const f = { open: '', naam: '' };
const stuur = (id: string, wat: object): void =>
  void doe(async () => {
    const r = await vraagServer<{ teams: Teaminfo[]; wat: string }>('/api/beheer/teams', { id, ...wat });
    beheer.teams = r.teams;
    f.naam = '';
    return `${r.wat}.`;
  });
const tijd = (t: number): string =>
  new Date(t).toLocaleString('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

function een(t: Teaminfo): TemplateResult {
  const kan = mag('spelers'),
    er = t.dag ? gestuurd(t.dag) : null;
  return html`<div class="in2 teamin">
    <p class="klein">Code ${t.code}, ${t.open ? 'iedereen mag erbij' : 'alleen met de code'}. Gemaakt op ${tijd(t.gemaakt)}.</p>
    ${
      kan
        ? html`<form class="zeg" @submit=${(e: Event) => {
            e.preventDefault();
            if (f.naam.trim().length >= 3) stuur(t.id, { doe: 'naam', naam: f.naam.trim() });
          }}><label class="wis" for="tnaam">Nieuwe naam</label><input id="tnaam" autocomplete="off" maxlength="24" placeholder="Nieuwe naam" .value=${live(f.naam)} @input=${(
            e: Event,
          ) => {
            f.naam = (e.target as HTMLInputElement).value;
            ververs();
          }} /><button class="knop" ?disabled=${beheer.bezig || f.naam.trim().length < 3}>Wijzig</button></form>`
        : nothing
    }
    <h3>Spelers</h3>${t.leden.map((l) => html`<div class="teamlid"><span><b>${l.naam}</b><small>${l.s === t.baas ? 'Leider, s' : 'S'}inds ${tijd(l.sinds)}</small></span>${kan ? html`<button class="knop ${zeker(`l${l.s}`) ? 'rood' : ''}" ?disabled=${beheer.bezig} @click=${eerst(`l${l.s}`, () => stuur(t.id, { doe: 'lidweg', s: l.s }))}>${zeker(`l${l.s}`) ? 'Zeker?' : 'Haal weg'}</button>` : nothing}</div>`)}
    ${
      t.dag && er
        ? html`<h3>Laatste grote inzet</h3><div class="teamlid"><span><b>${GROOT[t.dag.g].naam}</b><small>${t.dag.dag}, ${DIENSTEN.filter(
            (d) => t.dag!.nodig[d],
          )
            .map((d) => `${DIENST[d].toLowerCase()} ${er[d]} van ${t.dag!.nodig[d]}`)
            .join(
              ', ',
            )}${t.dag.klaar ? ', gehaald' : ''}</small></span>${kan ? html`<button class="knop ${zeker(`d${t.id}`) ? 'rood' : ''}" ?disabled=${beheer.bezig} @click=${eerst(`d${t.id}`, () => stuur(t.id, { doe: 'dag' }))}>${zeker(`d${t.id}`) ? 'Zeker?' : 'Begin opnieuw'}</button>` : nothing}</div>`
        : nothing
    }
    <h3>Chat</h3>${t.chat.length ? nothing : html`<p class="klein">Nog geen berichten.</p>`}${t.chat.toReversed().map((r) => html`<div class="teamlid"><span><b>${r.naam}</b> ${r.tekst}<small>${tijd(r.t)}</small></span>${kan ? html`<button class="knop" aria-label="Verwijder dit bericht" title="Verwijder" ?disabled=${beheer.bezig} @click=${() => stuur(t.id, { doe: 'regelweg', r: r.id })}>${ic.sluit}</button>` : nothing}</div>`)}
    ${mag('wissen') ? html`<div class="actierij"><button class="knop ${zeker(t.id) ? 'rood' : ''}" ?disabled=${beheer.bezig} @click=${eerst(t.id, () => stuur(t.id, { doe: 'wis' }))}>${zeker(t.id) ? 'Zeker? Het hele team verdwijnt' : 'Verwijder dit team'}</button></div>` : nothing}
  </div>`;
}
export const teambeheer = (): TemplateResult =>
  html`<h2>Teams</h2>${melding()}<section class="vak">${beheer.teams.map(
    (t) =>
      html`<button class="doerij" aria-expanded=${f.open === t.id} @click=${() => {
        f.open = f.open === t.id ? '' : t.id;
        f.naam = '';
        ververs();
      }}><span>${t.naam}<small>${t.leden.length} ${t.leden.length === 1 ? 'speler' : 'spelers'}, ${t.n} van ${t.doel} meldingen deze week</small></span>${f.open === t.id ? ic.min : ic.plus}</button>${f.open === t.id ? een(t) : nothing}`,
  )}${beheer.teams.length ? nothing : html`<p class="leeg">Er zijn nog geen teams.</p>`}</section>${mag('regels') ? extrabeheer('team', false) : nothing}`;
