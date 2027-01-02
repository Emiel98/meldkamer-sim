import { APP } from './app';
import { groepVan } from '../spel/groep';
import { html, nothing, type TemplateResult } from 'lit-html';
import { HOOGSTE } from '../spel/premium';
import { dagNu, klok, punten, VAART, wachtrij, type Spel } from '../spel/sim';
import { vast } from '../spel/eenheden';
import { euro } from '../spel/korps';
import { acc } from './account';
import { ic } from './icons';
import { openWagens } from './korps';
import {
  BEHEER,
  HOOFD,
  kiesLayout,
  leidt,
  mijnTaken,
  naarScherm,
  opGsm,
  opWerkplek,
  ruim,
  samen,
  SCHERMEN,
  st,
  stuur,
  ui,
  VENSTER,
  ververs,
  type Scherm,
} from './staat';
import { ledklok } from './klok';
import { naarIncidenten } from './gsm';
import { agendaknop } from './agenda';
import { weerknop } from './opschaal';
import { paneelknop } from './bord';
import { teamNieuw } from './team';
import { praatNieuw } from './vriendchat';

const ICOON: Record<Scherm, unknown> = { 1: ic.bel, 2: ic.lijst, 3: ic.kaart, 4: ic.wagen, 5: ic.zorg };
/** Hoe snel er meldingen komen, en pauze. */
export function tempo(x: Spel): TemplateResult {
  const v = x.vaart ?? 1,
    leid = leidt(),
    top = x.grens?.max ?? HOOGSTE;
  return html`<div class="tempo" data-les="tempo" role="group" aria-label="Hoe snel nieuwe meldingen komen"><span class="tekst">Meldingen</span><button class="stop" aria-pressed=${v === 0} aria-label=${v ? 'Zet nieuwe meldingen op pauze' : 'Weer meldingen'} title=${v ? 'Zet nieuwe meldingen op pauze. Wat al loopt, gaat door.' : 'Weer meldingen'} @click=${() => stuur({ d: 'stil', aan: v > 0 })}>${v ? ic.pauze : ic.speel}</button>${VAART.filter((t) => t <= top).map((t) => html`<button ?disabled=${!leid} aria-pressed=${v === t} title=${t === 1 ? 'Gewoon aantal meldingen' : `${t} keer zoveel meldingen`} @click=${() => stuur({ d: 'vaart', x: t })}>${t}x</button>`)}<button class="wissel" ?disabled=${!leid} aria-label="${v} keer zoveel meldingen, tik voor meer" aria-pressed=${v > 0} @click=${() => stuur({ d: 'vaart', x: v >= top || !v ? 1 : v * 2 })}>${v || 1}x</button></div>`;
}
export const geldknop = (x: Spel): TemplateResult | typeof nothing =>
  samen.baas && x.loon && acc.info?.korps && HOOFD
    ? html`<button class="geld geldknop alleenbreed" title="Koop voertuigen en neem mensen aan" @click=${openWagens}>${ic.geld}<b>${euro(acc.info.korps.geld)}</b></button>`
    : nothing;
const tijd = (x: Spel): TemplateResult => {
  const dag = dagNu(x).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
  return html`<time title=${dag}>${opWerkplek() ? ledklok(klok(x)) : klok(x)}</time>`;
};
/** Berichten, samen spelen, schermen en instellingen. */
export function knoppen(x: Spel): TemplateResult {
  const n = punten(x, BEHEER ? undefined : st.ik).length + ui.nieuwChat;
  return html`${
    BEHEER
      ? nothing
      : html`<button class="knop" aria-label="Openstaande punten, logboek en chat" aria-expanded=${!!ui.paneel} @click=${() => {
          ui.paneel = ui.paneel ? '' : ui.nieuwChat && samen.code ? 'chat' : 'open';
          if (ui.paneel === 'chat') {
            ui.chat = 'samen';
            ui.nieuwChat = 0;
          }
          ververs();
        }}>${ic.belbel}${n ? html`<span class="tel">${n}</span>` : nothing}</button>`
  }
    ${
      HOOFD
        ? html`<button class="knop alleenbreed" aria-label="Wissel van layout" title=${opWerkplek() ? 'Speel op één scherm, zoals klassiek' : 'Speel op de werkplek, zoals in een meldkamer'} @click=${() => kiesLayout(opWerkplek() ? 'klassiek' : 'werkplek')}>${ic.layout}</button><button class="knop ${samen.code && samen.verbonden ? 'live' : ''}" aria-label="Samen spelen" title="Samen spelen" @click=${() => {
            ui.venster = 'samen';
            ververs();
          }}>${ic.mensen}${samen.leden.length > 1 ? html`<span class="tekst">${samen.leden.length}</span>` : nothing}${teamNieuw() + praatNieuw() ? html`<i class="nieuwstip" title="Nieuw bericht van je team of een vriend"></i>` : nothing}</button>${
            APP
              ? nothing
              : html`<button class="knop alleenbreed" aria-label="Schermen verdelen" title="Schermen verdelen" @click=${() => {
                  ui.venster = 'schermen';
                  ververs();
                }}>${ic.schermen}</button>`
          }${paneelknop()}<button class="knop" aria-label="Instellingen" title="Instellingen" @click=${() => {
            ui.venster = 'instel';
            ververs();
          }}>${ic.meer}</button>`
        : nothing
    }`;
}

export function balk(x: Spel): TemplateResult {
  const l = punten(x, BEHEER ? undefined : st.ik),
    mijn = mijnTaken(x),
    tel: Record<Scherm, number> = {
      1:
        (mijn.includes('bel') ? wachtrij(x).length + x.gesprekken.filter((g) => g.status === 'wacht').length : 0) +
        l.filter((p) => p.soort === 'spraak' || p.soort === 'vraag').length,
      2: l.filter((p) => ['alarm', 'dicht', 'leeg', 'rit'].includes(p.soort)).length,
      3: 0,
      4: x.eenheden.filter((e) => e.mislukt && mijn.includes(groepVan(vast(e.id)))).length,
      5: l.filter((p) => p.soort === 'ziekenhuis' || p.soort === 'cel').length,
    };
  return html`<header class="balk"><h1><img class="logo" src="/logo.webp" alt="" width="36" height="36" /><span>Meldkamer</span></h1>${
    opWerkplek() && HOOFD && ruim.matches
      ? html`<button class="knop terugwand" @click=${() => {
          ui.groot = false;
          ververs();
        }}>${ic.terug} Hele werkplek</button>`
      : nothing
  }${
    HOOFD || BEHEER
      ? html`<div class="tabs" role="tablist">${(Object.entries(SCHERMEN) as [string, string][])
          .map(([k, n]) => [Number(k) as Scherm, n] as const)
          .filter(([n]) => !(ui.los & (1 << n)))
          .map(
            ([n, t]) =>
              html`<button role="tab" aria-selected=${ui.scherm === n} @click=${() => (n === 2 && opGsm() ? naarIncidenten(x) : naarScherm(n))}>${ICOON[n]}<span class="naamtab">${t}</span>${tel[n] ? html`<span class="tel">${tel[n]}</span>` : nothing}</button>`,
          )}</div>`
      : html`<div>${SCHERMEN[VENSTER as Scherm]}</div>`
  }<span class="ruimte"></span>
    ${tempo(x)}${geldknop(x)}${weerknop(x)}${agendaknop(x)}${tijd(x)}${ui.kijkers ? html`<span class="kijkt" title="De beheerder kijkt mee">${ic.oog}<span class="tekst">Beheer kijkt mee</span></span>` : nothing}
    ${knoppen(x)}</header>`;
}
