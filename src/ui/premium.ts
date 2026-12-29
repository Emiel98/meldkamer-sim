import { html, nothing, type TemplateResult } from 'lit-html';
import {
  dagenOver,
  grensVan,
  heeftPremium,
  hoogsteTempo,
  HOOGSTE,
  PREMIUMDEEL,
  PREMIUMDELEN,
  premiumMag,
  volledig,
  type Grens,
  type Premiumdeel,
} from '../spel/premium';
import { bestellijst, heleMunten, teKoop } from '../spel/munten';
import { regels } from '../spel/regels';
import { acc, ververPremium } from './account';
import { BEHEER } from './staat';

/** Wat deze speler mag. Zolang het beheer premium niet aanzet, mag iedereen alles. De server controleert het zelf nog eens. */
const mijn = () => acc.info?.premium;
export const heeft = (d: Premiumdeel): boolean => BEHEER || premiumMag(regels().premium, d, mijn(), Date.now());
export const topTempo = (): number => (BEHEER ? HOOGSTE : hoogsteTempo(regels().premium, mijn(), Date.now()));
/** Geldt voor de hele dienst en hangt af van wie hem begon. */
export const mijnGrens = (): Grens | null => grensVan(regels().premium, mijn(), Date.now());
const dag = (t: number): string =>
  new Date(t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
const som = (l: string[]): string => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} en ${l[l.length - 1]}`);
/** Wat er bij premium hoort, en tot wanneer je het hebt. */
export function premiumblok(): TemplateResult | typeof nothing {
  const r = regels().premium,
    m = heleMunten(regels().munten),
    p = mijn(),
    tot = p?.tot ?? 0,
    ja = heeftPremium(p, Date.now()),
    wat = r?.aan ? PREMIUMDELEN.filter((d) => volledig(r).deel[d]).map((d) => PREMIUMDEEL[d].zin) : [];
  ververPremium();
  if (!ja && !wat.length) return nothing;
  return html`<div class="premiumblok ${ja ? 'heeft' : ''}"><b>${ja ? `Je hebt premium${tot ? ` tot en met ${dag(tot)}` : ''}` : 'Premium'}</b>${ja ? html`<p>${tot ? `${dagenOver(tot, Date.now()).replace('nog', 'Nog')}.` : 'Zonder einddatum.'}</p>` : nothing}${wat.length ? html`<p>${ja ? 'Daar hoort bij' : 'Bij premium hoort'}: ${som(wat)}.</p>` : nothing}${ja ? nothing : html`<p class="klein">${tot ? `Je premium liep tot en met ${dag(tot)}. ` : ''}${teKoop(m, 'premium', !!r?.aan) || bestellijst(m, !!r?.aan).some((x) => x.dagen) ? 'Je koopt het bij Overzicht, onder Geld.' : 'Premium is nog niet te koop. De beheerder kan het je geven.'}</p>`}</div>`;
}
/** Een week van tevoren op het beginscherm, zodat het einde niet als verrassing komt. */
export function premiumeinde(): TemplateResult | typeof nothing {
  const p = mijn(),
    nu = Date.now();
  return regels().premium?.aan && heeftPremium(p, nu) && p.tot && p.tot - nu < 7 * 86_400_000
    ? html`<p class="mededeling" role="status">Je premium loopt tot en met ${dag(p.tot)}.</p>`
    : nothing;
}
