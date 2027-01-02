/** Wachten bij een vol bureau of ziekenhuis, arrestanten wegbrengen en patiënten naar de revalidatie. Beide layouts gebruiken dit. */
import { html, nothing, type TemplateResult } from 'lit-html';
import { type Eenheid, vast } from '../spel/eenheden';
import { bureaus } from '../spel/gebied';
import { plus } from '../spel/regels';
import {
  busKeuzes,
  celDoelen,
  celKeuze,
  cellenOp,
  herstelplekken,
  inDeCel,
  patCode,
  type Porto,
  ritKeuzes,
  type Spel,
  teVerplaatsen,
  vrijeBureaus,
  vrijeCellen,
  wachtRest,
} from '../spel/sim';
import { celPlek } from '../spel/meenemen';
import { minuten, naarScherm, plekNaam, stuur, ui, vanMij, ververs } from './staat';
import './vervoer.css';

/** Wie er nu met een verdachte bij of op weg naar een vol bureau is. */
const metCel = (x: Spel): Eenheid[] => x.eenheden.filter((e) => celKeuze(x, e));
export const celWachters = (x: Spel): number => metCel(x).filter((e) => vanMij(x, e.id)).length;

function wachter(x: Spel, e: Eenheid): TemplateResult {
  const l = vrijeBureaus(x, e),
    waar = plekNaam(e.status === 'VV' ? (e.rit?.naar ?? e.plek) : e.plek);
  return html`<article class="celwacht"><p><b>${e.id}</b> ${e.wacht ? html`wacht bij ${waar}, nog hooguit ${minuten(wachtRest(x, e))}` : html`rijdt naar ${waar}, daar is geen cel vrij`}</p>${
    vanMij(x, e.id)
      ? html`<div class="opdrachten">${l.map((b) => html`<button class="knop" @click=${() => stuur({ d: 'arrestant', eenheid: e.id, naar: b.id })}>Naar ${plekNaam(b.id)}<small>${b.vrij} vrij, ${minuten(b.tijd)}</small></button>`)}<button class="knop rood" @click=${() => stuur({ d: 'arrestant', eenheid: e.id })}>Laat vrij<small>Geen salaris voor het vervoer</small></button></div>`
      : nothing
  }</article>`;
}

/* ---------- Iemand wegbrengen ---------- */
/** Wat er is opengeklapt, en wat daar gekozen is. */
const keus = { open: '', wagen: '', naar: '' };
function wegbrengen(
  id: string,
  knop: string,
  wagens: { id: string; tekst: string }[],
  doelen: { id: string }[],
  doe: (eenheid: string, naar: string) => void,
): TemplateResult {
  if (keus.open !== id)
    return html`<button class="knop" @click=${() => {
      Object.assign(keus, { open: id, wagen: '', naar: '' });
      ververs();
    }}>${knop}</button>`;
  const w = wagens.some((q) => q.id === keus.wagen) ? keus.wagen : (wagens[0]?.id ?? ''),
    n = doelen.some((q) => q.id === keus.naar) ? keus.naar : (doelen[0]?.id ?? ''),
    lijst = (naam: string, l: { id: string; tekst: string }[], nu: string, zet: (v: string) => void): TemplateResult =>
      html`<label>${naam}<select @change=${(e: Event) => {
        zet((e.target as HTMLSelectElement).value);
        ververs();
      }}>${l.map((q) => html`<option value=${q.id} ?selected=${q.id === nu}>${q.tekst}</option>`)}</select></label>`;
  return html`<div class="wegbreng">${
    !wagens.length
      ? html`<p class="leeg">Er is nu geen voertuig vrij dat dit kan.</p>`
      : !doelen.length
        ? html`<p class="leeg">In dit gebied is geen plek om heen te gaan.</p>`
        : html`${lijst('Voertuig', wagens, w, (v) => (keus.wagen = v))}${lijst(
            'Waarheen',
            doelen.map((d) => ({ id: d.id, tekst: plekNaam(d.id) })),
            n,
            (v) => (keus.naar = v),
          )}`
  }<div class="opdrachten">${
    wagens.length && doelen.length
      ? html`<button class="knop groen" @click=${() => {
          keus.open = '';
          doe(w, n);
        }}>Stuur ${w}</button>`
      : nothing
  }<button class="knop" @click=${() => {
    keus.open = '';
    ververs();
  }}>Annuleer</button></div></div>`;
}
const personen = (n: number): string => (n === 1 ? '1 persoon' : `${n} personen`);

/** De politiebureaus met hun vrije cellen, en wie daar op vervoer wacht. */
export function arrestanten(x: Spel): TemplateResult | typeof nothing {
  const l = bureaus();
  if (!plus().celAan || !l.length) return nothing;
  const wacht = metCel(x);
  return html`${wacht.map((e) => wachter(x, e))}${l.map((b) => {
    const vrij = vrijeCellen(x, b.id),
      mijn = plus().busAan ? inDeCel(x, b.id).length : 0,
      mee = (x.cellen ?? []).filter((c) => c.plek === b.id && c.tot > x.tijd).length - inDeCel(x, b.id).length,
      wagens = mijn && keus.open === b.id ? busKeuzes(x, b.id).filter((e) => vanMij(x, e.id)) : [];
    return html`<div class="celrij ${vrij ? '' : 'vol'}"><span><b>${plekNaam(b.id)}</b><small>${vrij} van ${cellenOp(b.id)} cellen vrij${mijn ? `, ${mijn} van jou` : ''}${mee > 0 ? `, ${mee} ${mee === 1 ? 'wordt' : 'worden'} opgehaald` : ''}</small></span>${
      mijn
        ? wegbrengen(
            b.id,
            'Breng weg',
            wagens.map((e) => ({
              id: e.id,
              tekst: `${e.id}, ${vast(e.id).naam}, ${personen(celPlek(vast(e.id)))}`,
            })),
            keus.open === b.id ? celDoelen(b.id) : [],
            (eenheid, naar) => stuur({ d: 'haal', van: b.id, naar, eenheid }),
          )
        : nothing
    }</div>`;
  })}${plus().busAan ? html`<p class="leeg">Breng je arrestanten naar een gevangenis. Dat levert salaris op en maakt cellen vrij.</p>` : nothing}`;
}

/** Patiënten die zijn opgeknapt en naar de revalidatie kunnen. */
export function herstellers(x: Spel): TemplateResult | typeof nothing {
  const l = teVerplaatsen(x);
  if (!l.length) return nothing;
  return html`${l.map(({ p, van }) => {
    const open = keus.open === p.id;
    return html`<div class="celrij"><span><b>${patCode(p)}</b><small>Opgeknapt in ${plekNaam(van)}, mag naar de revalidatie</small></span>${wegbrengen(
      p.id,
      'Breng weg',
      open
        ? ritKeuzes(x, van)
            .filter((e) => vanMij(x, e.id))
            .map((e) => ({ id: e.id, tekst: `${e.id}, ${vast(e.id).naam}` }))
        : [],
      open ? herstelplekken(x, van) : [],
      (eenheid, naar) => stuur({ d: 'breng', pat: p.id, naar, eenheid }),
    )}</div>`;
  })}`;
}

/** De knoppen bij een bericht van een eenheid die voor een vol bureau of in de gang van een ziekenhuis staat. */
export function volknop(x: Spel, p: Porto): TemplateResult | typeof nothing {
  const e = x.eenheden.find((q) => q.id === p.eenheid);
  if (!e || !vanMij(x, e.id)) return nothing;
  if (p.soort === 'bed')
    return html`<button class="knop groen" @click=${() => {
      ui.pat = p.pat ?? '';
      naarScherm(5);
    }}>Kies ander ziekenhuis</button>`;
  if (p.soort !== 'cel' || !celKeuze(x, e)) return nothing;
  const b = vrijeBureaus(x, e, 1)[0];
  return html`${b ? html`<button class="knop groen" @click=${() => stuur({ d: 'arrestant', eenheid: e.id, naar: b.id })}>Naar ${plekNaam(b.id)}</button>` : nothing}<button class="knop rood" @click=${() => stuur({ d: 'arrestant', eenheid: e.id })}>Laat vrij</button><button class="knop" @click=${() => naarScherm(5)}>Bekijk cellen</button>`;
}
