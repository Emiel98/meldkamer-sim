import { html, nothing, type TemplateResult } from 'lit-html';
import { erbij } from './munten';
import { TREDENAAM, tredeVan } from '../spel/groei';
import { groei, vol, type Korps } from '../spel/korps';
import { groeiRegels } from '../spel/regels';
import { ic } from './icons';
import { ui, ververs } from './staat';

/** Hoe groot je korps is, hoeveel plek er nog is en wat er hierna komt. */
let alles = false;
const getal = (n: number): string => n.toLocaleString('nl-NL');
const balk = (deel: number, tekst: string): TemplateResult =>
  html`<span class="slijt"><i><b class="xp" style="width:${Math.round(Math.min(1, deel) * 100)}%"></b></i><strong>${tekst}</strong></span>`;
const plek = (naam: string, n: number, mag: number): TemplateResult =>
  html`<div class="plekrij"><span>${naam}</span>${balk(n / mag, `${n} van ${mag}`)}</div>`;
const cadeau = (): string => {
  const n = groeiRegels().cadeau;
  return n ? `, en ${n === 1 ? 'een voertuig' : `${n} voertuigen`} naar keuze gratis` : '';
};
export function groeivak(k: Korps): TemplateResult | typeof nothing {
  const g = groei(k);
  if (!g) return nothing;
  const treden = groeiRegels().treden,
    h = g.hierna;
  const rij = (naam: string, i: number): TemplateResult => {
    const t = treden[i],
      heb = i < g.nr;
    return html`<div class="trede ${heb ? 'heb' : ''}"><i>${heb ? ic.ok : i + 1}</i><div><b>${naam}${i + 1 === g.nr ? ' (nu)' : ''}</b><small>${t.posten} posten en ${t.wagens} voertuigen${t.na ? `, na ${getal(t.na)} meldingen` : ''}</small></div></div>`;
  };
  return html`<section class="vak los2 groei"><h2>Je korps<span>${g.naam}, trede ${g.nr} van ${treden.length}</span></h2>
    ${plek('Posten', k.posten.length, g.posten)}${plek('Voertuigen', k.wagens.length, g.wagens)}
    ${
      h
        ? html`<div class="plekrij hierna"><span>Hierna: ${h.naam}<small>Nog ${getal(h.nog)} betaalde ${h.nog === 1 ? 'melding' : 'meldingen'}. Dan is er plek voor ${h.posten} posten en ${h.wagens} voertuigen${cadeau()}.</small></span>${balk(h.deel, `${Math.floor(h.deel * 100)}%`)}</div>`
        : html`<p class="in2">Je hebt de hoogste trede gehaald.</p>`
    }${alles ? TREDENAAM.map(rij) : nothing}
    <div class="actierij"><button class="knop" aria-expanded=${alles} @click=${() => {
      alles = !alles;
      ververs();
    }}>${alles ? 'Toon minder' : 'Toon alle treden'}</button></div>
    <p class="in2 klein">Tussen twee treden komt er steeds wat plek bij. Elke volgende post wordt iets duurder. Voertuigen en personeel hebben vaste prijzen per type.</p></section>`;
}
/** Uitleg op de plek waar je iets wilt kopen dat nu niet kan. */
export const volregel = (k: Korps, wat: 'post' | 'wagen'): TemplateResult | typeof nothing => {
  const t = vol(k, wat);
  return t ? html`<p class="mededeling">${t}</p>` : nothing;
};
/** Melding in beeld als je korps een trede hoger is gekomen. */
export function groeitoast(k: Korps | null | undefined): TemplateResult | typeof nothing {
  const nr = ui.trede;
  if (!nr || !k) return nothing;
  const g = groeiRegels();
  const t = g.treden[Math.min(nr, tredeVan(g, k)) - 1];
  return html`<div class="toast" role="status"><i class="penning alles">${ic.groei}</i><div><b>Je korps groeit: ${TREDENAAM[nr - 1]}</b><br />Plek voor ${t.posten} posten en ${t.wagens} voertuigen${cadeau()}.${erbij('bijTrede', 1)}<br /><button @click=${() => {
    ui.trede = 0;
    ververs();
  }}>Sluit</button></div></div>`;
}
