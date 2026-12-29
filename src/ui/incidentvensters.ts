/** Twee vensters voor beide layouts: zelf een incident maken, en alle incidenten van deze dienst terugzien. */
import { GROEP, groepenHier, type Groep } from '../spel/groep';
import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { filterIncidenten, GEENFILTER, type Incidentfilter } from '../spel/incidentfilter';
import { soort } from '../spel/meldingen';
import { klok, type Spel, type Voor } from '../spel/sim';
import { ic } from './icons';
import { BEHEER, prioKeuze, stuur, toestand, ui, ververs, waarTekst } from './staat';
import { plekKeuze, soortKeuze } from './zoekveld';

let nieuw: Voor = {},
  filter: Incidentfilter = { ...GEENFILTER };

/** De knoppen boven de lijst met incidenten. */
export const lijstknoppen = (x: Spel): TemplateResult =>
  html`<span class="kopknoppen">${
    BEHEER || x.les
      ? nothing
      : html`<button class="logknop" title="Maak een incident zonder gesprek" @click=${() => {
          nieuw = {};
          ui.venster = 'maken';
          ververs();
        }}>${ic.plus} Nieuw</button>`
  }<button class="logknop" title="Alle incidenten van deze dienst" @click=${() => {
    ui.venster = 'alle';
    ververs();
  }}>Alles</button></span>`;

export function maakvenster(dicht: () => void): TemplateResult {
  const zet = (v: Voor): void => {
    nieuw = { ...nieuw, ...v };
    ververs();
  };
  return html`<p>Voor als er geen beller is. Belt er later iemand over, dan koppel je dat gesprek aan dit incident. Zolang er geen beller bij hoort, krijg je geen cijfer en geen salaris.</p>
    <div class="velden">
      <label class="heel">Straat en plaats${plekKeuze('nieuwplek', nieuw.plek, (plek, nr) => zet({ plek, ...(nr ? { nr } : {}) }), { nr: nieuw.nr })}</label>
      <label>Nummer of aanwijzing<input .value=${live(nieuw.nr ?? '')} maxlength="60" @change=${(e: Event) => zet({ nr: (e.target as HTMLInputElement).value.trim() })} /></label>
      <div class="veld">Prioriteit${prioKeuze(nieuw.prio, (prio) => zet({ prio }))}</div>
      <label class="heel">Soort melding${soortKeuze('nieuwsoort', nieuw.soort, (k) => zet({ soort: k }))}</label>
    </div>
    <div class="actierij los"><button class="knop groen" ?disabled=${!nieuw.plek} @click=${() => {
      stuur({ d: 'nieuw', veld: nieuw });
      dicht();
      ververs();
    }}>${ic.plus} Maak incident</button>${nieuw.plek ? nothing : html`<small>Kies eerst waar het is.</small>`}</div>`;
}

export function allevenster(x: Spel, dicht: () => void): TemplateResult {
  const l = filterIncidenten(x, filter),
    zet = (v: Partial<Incidentfilter>): void => {
      filter = { ...filter, ...v };
      ververs();
    };
  return html`<div class="logfilters">
      <label>Zoek<input type="search" maxlength="60" placeholder="Straat, soort of eenheid" .value=${live(filter.tekst)} @input=${(e: Event) => zet({ tekst: (e.target as HTMLInputElement).value })} /></label>
      <label>Stand<select .value=${live(filter.stand)} @change=${(e: Event) => zet({ stand: (e.target as HTMLSelectElement).value as Incidentfilter['stand'] })}><option value="">Alles</option><option value="open">Loopt nog</option><option value="gesloten">Gesloten</option></select></label>
      <label>Dienst<select .value=${live(filter.dienst)} @change=${(e: Event) => zet({ dienst: (e.target as HTMLSelectElement).value as Groep | '' })}><option value="">Alle diensten</option>${groepenHier(x).map((d) => html`<option value=${d}>${GROEP[d]}</option>`)}</select></label>
    </div>
    <div class="alleinc">${l.map(
      (i) =>
        html`<details><summary><span class="pr p${i.prio ?? 0}">${i.prio ?? '?'}</span><span><b>${i.soort ? soort(i.soort).naam : 'Soort onbekend'}</b><small>${klok(x, i.gemaakt, false)}, ${i.id}. ${waarTekst(i)}</small></span><em>${i.status === 'gesloten' ? 'Gesloten' : toestand(x, i)}</em></summary>
          <div class="tijdlijn">${i.kladblok.map((n) => html`<p><span>${klok(x, n.t)}</span><span>${n.wie}</span><span>${n.tekst}</span></p>`)}</div>
          ${
            i.status === 'gesloten' || BEHEER
              ? nothing
              : html`<button class="knop" @click=${() => {
                  stuur({ d: 'kies', incident: i.id });
                  dicht();
                  ververs();
                }}>Open dit incident</button>`
          }</details>`,
    )}${l.length ? nothing : html`<p class="leeg">${x.incidenten.length ? 'Niets gevonden. Pas je filter aan.' : 'Er zijn nog geen incidenten in deze dienst.'}</p>`}</div>`;
}
