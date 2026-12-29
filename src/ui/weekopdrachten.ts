import { html, nothing, type TemplateResult } from 'lit-html';
import { erbij } from './munten';
import { euro, seizoenLoon, weekVan, type Korps } from '../spel/korps';
import { opdrachtTekst, weeklijst, type Weekregel } from '../spel/opdrachten';
import { regels, weekRegels } from '../spel/regels';
import { ic } from './icons';
import { penning, seizoenpenning } from './eretekens';
import { beloning, loopt, opKaart, vindRegels, type Periode } from '../spel/seizoen';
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
const nogDagen = (p: Periode): string => (p.rest <= 1 ? 'Laatste dag' : `Nog ${p.rest} dagen`),
  heeftAl = (k: Korps, p: Periode): boolean => !!k.seizoen?.ere[p.sleutel];
const minuten = (n: number): string => (n === 1 ? 'minuut' : `${n} minuten`);
/** Hoe je iets vindt, in gewone zinnen. */
function hoe(): string[] {
  const p = vindRegels(regels()),
    c = (n: number): string => n.toLocaleString('nl-NL');
  return [
    ...(p.szMeld
      ? [
          `Een melding met een ${c(p.szCijfer)} of hoger levert er ${p.szPer} op.${p.szTopPer ? ` Met een ${c(Math.max(p.szTop, p.szCijfer))} of hoger zijn het er ${p.szPer + p.szTopPer}.` : ''}${p.szMeldMin ? ` Dat kan eens per ${minuten(p.szMeldMin)}.` : ''}`,
        ]
      : []),
    ...(p.szKaart
      ? [
          `Zoek ook op de kaart, tijdens je dienst en bij je korps. ${p.szKaartMin === 1 ? 'Elke minuut' : `Om de ${p.szKaartMin} minuten`} ligt er iets, hooguit ${p.szDag} keer per dag.`,
        ]
      : []),
  ];
}
/** De seizoensactie die nu loopt, met hoeveel je al vond. */
export function seizoenvak(k: Korps, naarKaart: () => void): TemplateResult | typeof nothing {
  const l = loopt(regels(), Date.now());
  return l.length
    ? html`${l.map((p) => {
        const n = k.seizoen?.n[p.sleutel] ?? 0,
          klaar = heeftAl(k, p);
        return html`<section class="vak los2 ere seizoen"><h2>${p.s.naam}<span>${nogDagen(p)}</span></h2><div class="ererij">${seizoenpenning(p.s.beeld, klaar)}<span><b>${klaar ? `Alle ${p.s.ding} gevonden` : `Verzamel ${p.s.doel} ${p.s.ding}`}</b>${
          klaar
            ? html`<small class="plus">Ereteken gehaald${beloning(k.seizoen!.ere[p.sleutel]) ? `, ${beloning(k.seizoen!.ere[p.sleutel])} gekregen` : ''}</small>`
            : html`<small>Beloning: een ereteken van dit jaar${beloning(seizoenLoon(p.s)) ? `, plus ${beloning(seizoenLoon(p.s))}` : ''}</small><span class="slijt"><i><b class="xp" style="width:${Math.min(100, Math.round((n / p.s.doel) * 100))}%"></b></i><strong>${n} van ${p.s.doel}</strong></span>`
        }</span></div>${klaar ? nothing : html`${hoe().map((t) => html`<p class="in2 klein">${t}</p>`)}`}${klaar || !opKaart(k, regels(), Date.now()) ? nothing : html`<div class="actierij"><button class="knop" @click=${naarKaart}>Er ligt er een op de kaart</button></div>`}</section>`;
      })}`
    : nothing;
}
export function seizoenregel(k: Korps, open: () => void): TemplateResult | typeof nothing {
  const l = loopt(regels(), Date.now()).filter((p) => !heeftAl(k, p));
  return l.length
    ? html`<section class="vak los2">${l.map((p) => html`<button class="doerij" @click=${open}>${seizoenpenning(p.s.beeld, true)}<span>${p.s.naam}<small>${k.seizoen?.n[p.sleutel] ?? 0} van ${p.s.doel} ${p.s.ding}, ${nogDagen(p).toLowerCase()}${opKaart(k, regels(), Date.now()) ? '. Er ligt er een op de kaart' : ''}</small></span>${ic.verder}</button>`)}</section>`
    : nothing;
}
/** Melding in beeld als er net een opdracht is gehaald. */
export function weektoast(): TemplateResult | typeof nothing {
  const k = ui.weekklaar;
  if (!k.length) return nothing;
  return html`<div class="toast" role="status">${penning(k[0].tel, true)}<div><b>${k.length === 1 ? 'Weekopdracht gehaald' : `${k.length} weekopdrachten gehaald`}</b> <b class="plus">+${euro(k.reduce((a, o) => a + o.geld, 0))}</b>${erbij('bijWeek', k.length)}<br />${k.map((o) => opdrachtTekst(o)).join('. ')}.<br /><button @click=${() => {
    ui.weekklaar = [];
    ververs();
  }}>Sluit</button></div></div>`;
}
