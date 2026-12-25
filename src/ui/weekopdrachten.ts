import { html, nothing, type TemplateResult } from 'lit-html';
import { euro, weekVan, type Korps } from '../spel/korps';
import { opdrachtTekst, weeklijst, type Weekregel } from '../spel/opdrachten';
import { weekRegels } from '../spel/regels';
import { ic } from './icons';
import { penning } from './eretekens';
import { ui, ververs } from './staat';

/** Weekopdrachten op het overzicht van je korps, en de melding als je er een haalt. */
const WEEK = 7 * 86400_000,
  rest = (nu: number): string => {
    const d = Math.ceil(((weekVan(nu) + 1) * WEEK - 3 * 86400_000 - nu) / 86400_000);
    return d <= 1 ? 'Laatste dag' : `Nog ${d} dagen`;
  };
const rij = (x: Weekregel): TemplateResult => {
  const klaar = x.op !== undefined;
  return html`<div class="ererij">${penning(x.o.tel, klaar)}<span><b>${opdrachtTekst(x.o)}</b>${klaar ? html`<small class="plus">Gehaald, ${euro(x.o.geld)} gekregen</small>` : html`<small>Beloning ${euro(x.o.geld)}</small><span class="slijt"><i><b class="xp" style="width:${Math.round((x.nu / x.o.n) * 100)}%"></b></i><strong>${x.nu} van ${x.o.n}</strong></span>`}</span></div>`;
};
export function weekvak(k: Korps): TemplateResult | typeof nothing {
  const nu = Date.now(),
    l = weeklijst(k, weekRegels(), weekVan(nu));
  if (!l.length) return nothing;
  return html`<section class="vak los2 ere week"><h2>Weekopdrachten<span>${rest(nu)}</span></h2>${l.map(rij)}<p class="in2 klein">Alleen betaalde meldingen tellen mee, ook als je samen speelt. Elke maandag beginnen ze opnieuw.</p></section>`;
}
/** Eén regel op het overzicht: hoeveel er deze week klaar zijn. */
export function weekregel(k: Korps, open: () => void): TemplateResult | typeof nothing {
  const nu = Date.now(),
    l = weeklijst(k, weekRegels(), weekVan(nu)),
    klaar = l.filter((x) => x.op !== undefined).length;
  if (!l.length) return nothing;
  return html`<section class="vak los2"><button class="doerij" @click=${open}><span>Weekopdrachten<small>${klaar === l.length ? 'Alles gehaald' : `${klaar} van ${l.length} gehaald, ${rest(nu).toLowerCase()}`}</small></span>${ic.verder}</button></section>`;
}
/** Melding in beeld als er net een opdracht is gehaald. */
export function weektoast(): TemplateResult | typeof nothing {
  const k = ui.weekklaar;
  if (!k.length) return nothing;
  return html`<div class="toast" role="status">${penning(k[0].tel, true)}<div><b>${k.length === 1 ? 'Weekopdracht gehaald' : `${k.length} weekopdrachten gehaald`}</b> <b class="plus">+${euro(k.reduce((a, o) => a + o.geld, 0))}</b><br />${k.map((o) => opdrachtTekst(o)).join('. ')}.<br /><button @click=${() => {
    ui.weekklaar = [];
    ververs();
  }}>Sluit</button></div></div>`;
}
