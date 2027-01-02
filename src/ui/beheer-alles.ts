import { PLEKRECHT, SPELRECHT } from '../spel/beheerrecht';
import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { instellingen, type Instelling } from '../spel/instellingen';
import { GEWOON } from '../spel/korps';
import { PLUSVELD, PLUSGROEP, type Plusblad, type Plusgroep } from '../spel/plus';
import type { Naamsleutel } from '../spel/namen';
import { vlak } from '../spel/zoek';
import { beheer, mag, type Tab } from './beheer';
import { eerst, melding, regel, zeker, terugblok } from './beheer-delen';
import { gaNaar, zichtbaar } from './beheer-menu';
import { plekVan, type Wijzer } from './beheer-wijzer';
import { ic } from './icons';
import { segment, ververs } from './staat';

/** Elke instelling van het spel op één scherm: wat er nu geldt, wat gewoon is, en een knop om hem terug te zetten. */
const v = { zoek: '', wat: 'anders' as 'anders' | 'alles', t: '' as Tab | '' };
/** Op welk blad van zijn tabblad een instelling staat. */
const bladVan = (x: Instelling): Wijzer['blad'] => {
  if (/^(namen|fotos)\./.test(x.id)) return 'voertuigen';
  if (x.id.startsWith('drone.')) return 'drone';
  if (x.t === 'salaris' && !x.id.startsWith('plus.')) return 'loon';
  if (!x.id.startsWith('plus.')) return x.t === 'groei' ? (x.id.startsWith('gebied') ? 'gebied' : 'treden') : undefined;
  const k = x.id.slice('plus.'.length),
    g = (Object.keys(PLUSVELD) as Plusgroep[]).find((q) => k in PLUSVELD[q])!;
  return PLUSGROEP[g].blad satisfies Plusblad;
};
const magZetten = (x: Instelling): boolean => mag(PLEKRECHT[x.t]);
/** Bij een voertuig staat al boven de lijst of het om de naam of het plaatje gaat. */
const kort = (x: Instelling): string => x.naam.replace(/^(Naam|Plaatje): /, '');
const rij = (x: Instelling): TemplateResult => {
  const blad = bladVan(x),
    foto = x.id.startsWith('fotos.') ? beheer.regels.fotos?.[x.id.slice(6) as Naamsleutel] : undefined,
    vraag = `terug ${x.id}`,
    // Een foto kiezen en op maat maken is werk. Die haal je niet met één tik weg.
    zet = (): void => void regel({ d: 'gewoon', id: x.id });
  return html`<details class="instelrij ${x.anders ? 'anders' : ''}"><summary>${foto ? html`<img class="wagen" src=${`/api/wagenfoto/${foto}`} alt="" width="64" height="32" loading="lazy" />` : nothing}<span><b>${kort(x)}</b>${x.anders && !/^(namen|fotos)\./.test(x.id) ? html`<small>Standaard ${x.gewoon}</small>` : nothing}</span><strong>${x.nu}</strong></summary><div class="instelknoppen"><button class="knop" @click=${gaNaar({ t: x.t, naam: x.naam, bij: x.bij ?? x.naam, ...(blad ? { blad } : {}) })}>Aanpassen</button>${
    x.anders
      ? html`<button class="knop ${zeker(vraag) ? 'rood' : ''}" aria-label="Zet ${x.naam} terug op ${x.gewoon}" ?disabled=${beheer.bezig || !magZetten(x)} @click=${foto ? eerst(vraag, zet) : zet}>${zeker(vraag) ? 'Zeker? Haal de foto weg' : foto ? 'Terug naar tekening' : 'Zet terug'}</button>`
      : nothing
  }${foto ? html`<p>De foto blijft bewaard. Je zet hem terug via Aanpassen.</p>` : nothing}</div></details>`;
};
/** Zoveel regels staan er meteen open. Een langere groep klap je zelf uit. */
const OPEN = 8;
export function allesbeheer(): TemplateResult {
  const alle = instellingen(beheer.regels, GEWOON).filter((x) => zichtbaar(x.t)),
    anders = alle.filter((x) => x.anders),
    q = vlak(v.zoek).trim().split(' ').filter(Boolean),
    tabs = [...new Set(alle.map((x) => x.t))],
    l = alle.filter(
      (x) =>
        // Zoeken gaat altijd over alles, anders lijkt een gewone instelling niet te bestaan.
        (x.anders || v.wat === 'alles' || q.length) &&
        (!v.t || x.t === v.t) &&
        q.every((w) => vlak(`${x.naam} ${x.groep}`).includes(w)),
    ),
    groepen = [...new Set(l.map((x) => x.groep))],
    terug = anders.filter((x) => x.t !== 'premium').length;
  return html`<h2>Alle instellingen</h2>${melding()}<p class="in0">Alles wat je in het spel kunt instellen. Tik op een regel om hem aan te passen of terug te zetten.</p>${beheer.goed ? nothing : terugblok()}
    <label class="zoekveld">${ic.zoek}<span class="wis">Zoek een instelling</span><input type="search" autocomplete="off" placeholder="Zoek een instelling" .value=${live(v.zoek)} @input=${(
      e: Event,
    ) => {
      v.zoek = (e.target as HTMLInputElement).value;
      ververs();
    }} /></label>
    <div class="inzetkies alleskies">${segment(
      'Wat wil je zien?',
      [
        ['anders', `Aangepast (${anders.length})`],
        ['alles', `Alles (${alle.length})`],
      ],
      v.wat,
      (x) => {
        v.wat = x;
      },
    )}<select aria-label="Welk onderdeel?" @change=${(e: Event) => {
      v.t = (e.target as HTMLSelectElement).value as Tab | '';
      ververs();
    }}><option value="" ?selected=${!v.t}>Alle onderdelen</option>${tabs.map((t) => html`<option value=${t} ?selected=${t === v.t}>${plekVan(t)}</option>`)}</select></div>
    ${groepen.map((g) => {
      const r = l.filter((x) => x.groep === g);
      return html`<section class="vak instelgroep"><details ?open=${q.length > 0 || r.length <= OPEN}><summary><h2>${g}<span>${r.length}</span></h2></summary>${r.map(rij)}</details></section>`;
    })}
    ${l.length ? nothing : html`<section class="vak"><p class="leeg">${q.length ? 'Niets gevonden.' : 'Alles staat op de standaardwaarde.'}</p></section>`}
    ${
      terug && SPELRECHT.every(mag)
        ? html`<section class="vak"><h2>Alles terugzetten</h2><div class="blok"><p>Zet ${terug === 1 ? 'de aangepaste instelling' : `alle ${terug} aangepaste instellingen`} terug op de standaardwaarde. Je acties, evenementen, posten en eigen meldingen blijven staan.${anders.length > terug ? ' Premium ook.' : ''}</p><button class="knop ${zeker('allesgewoon') ? 'rood' : ''}" ?disabled=${beheer.bezig} @click=${eerst('allesgewoon', () => void regel({ d: 'gewoon', id: 'alles' }))}>${zeker('allesgewoon') ? 'Zeker? Zet alles terug' : 'Zet alles op standaard'}</button></div></section>`
        : nothing
    }`;
}
