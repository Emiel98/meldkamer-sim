import { html, nothing, type TemplateResult } from 'lit-html';
import { NIVEAUS, trede, TREDEN, type Niveau, type Niveauinfo } from '../spel/niveau';
import { STAPPEN, stapNu } from '../spel/stappen';
import type { Spel } from '../spel/sim';
import { acc } from './account';
import { ic } from './icons';
import { aanDeWand, bewaarKeur, getal, HOOFD, keur, naarScherm, st, ui, ververs } from './staat';

/** Jouw niveau, zoals de server het telt. Zonder verbinding, of in een eigen venster, geldt wat dit toestel het laatst hoorde. */
export const niveau = (): Niveau => (HOOFD && acc.info?.niveau ? acc.info.niveau.top : keur.niveau);
export function zetNiveau(x: Niveauinfo | undefined): void {
  if (!x || !acc.info) return;
  acc.info.niveau = x;
  if (keur.niveau !== x.top) {
    keur.niveau = x.top;
    bewaarKeur(true);
  }
}

/* ---------- De stappenbalk van de proeftijd ---------- */
export const metStappen = (): boolean => HOOFD && niveau() === 1 && keur.hulp;
export function stappenbalk(x: Spel): TemplateResult {
  const { nr, tekst, scherm } = stapNu(x, st.ik);
  const elders = scherm && scherm !== ui.scherm && !aanDeWand() && !(ui.los & (1 << scherm));
  const uit = (): void => {
    keur.hulp = false;
    bewaarKeur();
    ververs();
  };
  return html`<div class="hint stappen" role="status" aria-label=${nr ? `Stap ${nr} van ${STAPPEN.length}, ${STAPPEN[nr - 1]}. ${tekst}` : tekst}>
    <ol>${STAPPEN.map((naam, i) => html`<li class=${i + 1 === nr ? 'nu' : i + 1 < nr ? 'af' : ''} aria-current=${i + 1 === nr ? 'step' : nothing}><i>${i + 1}</i><span>${naam}</span></li>`)}</ol>
    <p class=${nr ? '' : 'rust'}>${tekst}</p>
    ${elders ? html`<button @click=${() => naarScherm(scherm)}>Ga erheen</button>` : nothing}
    <button class="weg" aria-label="Zet de stappen uit" title="Zet de stappen uit" @click=${uit}>${ic.sluit}</button></div>`;
}

/* ---------- Een niveau gehaald ---------- */
const GEHAALD: Record<Niveau, string> = {
  1: '',
  2: 'Je proeftijd zit erop. Je bent nu centralist en doet het zonder stappenbalk.',
  3: 'Je bent nu ervaren centralist. Vanaf nu komen er ook lastige meldingen.',
};
export function niveaubericht(sneltoetsen: boolean): TemplateResult | null {
  const n = niveau();
  if (!HOOFD || !acc.info?.niveau || n <= keur.gehaald) return null;
  const weg = (): void => {
    keur.gehaald = n;
    bewaarKeur();
    ververs();
  };
  const toon = (): void => {
    weg();
    ui.venster = 'instel';
    ui.instelTab = 'toetsen';
  };
  return html`<div class="hint taak" role="status"><span><b>${GEHAALD[n]}</b>${sneltoetsen && keur.gehaald < 2 ? ' Je sneltoetsen staan aan.' : ''}</span>
    ${sneltoetsen && keur.gehaald < 2 ? html`<button @click=${toon}>Bekijk</button>` : nothing}
    <button class="weg altijd" aria-label="Sluit" @click=${weg}>${ic.sluit}</button></div>`;
}

/** Op het overzicht van je korps: waar je staat en wat er nodig is voor het volgende niveau. */
export function niveauvak(): TemplateResult | typeof nothing {
  const x = acc.info?.niveau;
  if (!x) return nothing;
  const rij = (n: Niveau): TemplateResult => {
    const t = trede(n),
      heb = n <= x.top,
      volgt = n === x.top + 1;
    const deel = Math.min(1, x.van / t.n);
    return html`<div class="trede ${heb ? 'heb' : ''} ${volgt ? 'volgt' : ''}"><i>${n < x.top ? ic.ok : n}</i><div><b>${t.naam}${n === x.top ? ' (nu)' : ''}</b><small>${t.wat}</small>
      ${n > 1 && !heb ? html`<small>${t.n} betaalde meldingen, met gemiddeld een ${t.gem.toLocaleString('nl-NL')}</small>` : nothing}
      ${volgt ? html`<progress max="1" value=${deel}></progress><small>${x.van} van ${t.n}${x.van ? `, gemiddeld nu ${getal(x.gem)}` : ''}</small>` : nothing}</div></div>`;
  };
  return html`<section class="vak los2 niveaus"><h2>Niveau<span>${TREDEN[x.top].naam}</span></h2>${NIVEAUS.map(rij)}
    <p class="in2 klein">Je laatste meldingen tellen. Een niveau dat je hebt, houd je altijd.</p></section>`;
}
