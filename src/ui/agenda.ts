import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { STATUS, vast, nodigVraag } from '../spel/eenheden';
import { plekNaam } from '../spel/gebied';
import {
  agendaOpen,
  eenheid,
  type Gepland,
  kanBij,
  klok,
  planDienst,
  planMist,
  PLANSOORT,
  planVraagt,
  type Spel,
} from '../spel/sim';
import { ic } from './icons';
import { mijnTaken, stuur, vanMij, ui, ververs } from './staat';

/** Geplande inzetten: wat er straks is, en wie jij daar neerzet. Beide layouts gebruiken deze knop en dit venster. */
export function agendaknop(x: Spel): TemplateResult | typeof nothing {
  const l = agendaOpen(x);
  if (!l.length) return nothing;
  const mist = l.filter((g) => planMist(g).length).length;
  return html`<button class="weerknop agendaknop" title="Geplande inzetten" aria-label="Geplande inzetten, ${l.length}${mist ? `, bij ${mist} mist nog iemand` : ''}" @click=${() => {
    ui.venster = 'agenda';
    ververs();
  }}>${ic.agenda}<b class=${mist ? 'let' : ''}>${l.length}</b></button>`;
}
const vraagt = (l: ReturnType<typeof planVraagt>): string =>
  l.map((n) => `${n.n > 1 ? `${n.n} keer ` : ''}${nodigVraag(n.rol[0])}`).join(' en ');
function plan(x: Spel, g: Gepland): TemplateResult {
  const q = PLANSOORT[g.soort],
    mist = planMist(g),
    bezig = x.tijd >= g.van,
    mag = planDienst(g).some((d) => mijnTaken(x).includes(d)),
    kan = x.eenheden.filter((e) => !g.wie.includes(e.id) && vanMij(x, e.id) && kanBij(x, g, e)),
    over = Math.max(1, Math.ceil(((bezig ? g.tot : g.van) - x.tijd) / 60));
  const n = planVraagt(g).reduce((a, q) => a + q.n, 0),
    over2 = mist.reduce((a, q) => a + q.n, 0);
  return html`<section class="plan ${mist.length ? 'mist' : ''}"><header><div><h3>${q.naam}</h3><p>${plekNaam(g.plek)}</p></div><div class="plantijd"><b>${klok(x, g.van, false)} – ${klok(x, g.tot, false)}</b><small>${bezig ? `Nog ${over} min` : `Over ${over} min`}</small></div></header>
    <p>${q.uitleg}</p>
    <div class="planstand"><span>Nodig: ${vraagt(planVraagt(g))}</span><b>${n - over2} van ${n} ingedeeld</b></div>
    ${
      g.wie.length
        ? html`<ul>${g.wie.map((id) => {
            const e = eenheid(x, id),
              er = e.plek === g.plek && !e.rit;
            return html`<li><b>${id}</b><small>${er ? 'Staat klaar' : (STATUS[e.status]?.naam ?? '')}</small>${mag && vanMij(x, id) ? html`<button class="knop" aria-label="Haal ${id} eraf" title="Haal ${id} eraf" @click=${() => stuur({ d: 'agenda', id: g.id, eenheid: id })}>${ic.sluit}</button>` : nothing}</li>`;
          })}</ul>`
        : nothing
    }
    ${
      mag
        ? html`<div class="plankies">${mist.length ? html`<button class="knop groen" ?disabled=${!kan.length} @click=${() => stuur({ d: 'agenda', id: g.id })}>Vul aan</button>` : nothing}<select aria-label="Kies zelf een eenheid" ?disabled=${!kan.length} .value=${live('')} @change=${(
            ev: Event,
          ) => {
            const id = (ev.target as HTMLSelectElement).value;
            if (id) stuur({ d: 'agenda', id: g.id, eenheid: id });
          }}><option value="">${kan.length ? 'Kies zelf een eenheid' : 'Niemand beschikbaar'}</option>${kan.map((e) => html`<option value=${e.id}>${e.id}, ${vast(e.id).naam}</option>`)}</select></div>`
        : html`<p class="klein">Dit deelt een ander in.</p>`
    }</section>`;
}
export function agendavenster(x: Spel): TemplateResult {
  const l = agendaOpen(x);
  return html`<p>Eenheden rijden er vanzelf op tijd heen en blijven beschikbaar voor spoed.</p>${
    l.length ? l.map((g) => plan(x, g)) : html`<p class="leeg">Er staat nu niets gepland.</p>`
  }`;
}
