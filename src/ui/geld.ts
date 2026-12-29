import { html, nothing, type TemplateResult } from 'lit-html';
import {
  dezeWeek,
  euro,
  GELDSOORT,
  GELDWEKEN,
  weekVan,
  type Geldsoort,
  type Geldweek,
  type Korps,
} from '../spel/korps';

/* Het overzicht van geld: wat er deze week binnenkwam en uitging, waaraan, en hoe de weken ervoor waren. */
const som = (x: Geldweek['in']): number => Object.values(x).reduce((a, b) => a + b, 0),
  /** Maandag van deze week, kort. */
  maandag = (w: number): string =>
    new Date((w * 7 - 3) * 86_400_000).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', timeZone: 'UTC' });
/** De laatste weken, ook die waarin niets gebeurde. */
function reeks(k: Korps, nu: number): Geldweek[] {
  const w = weekVan(nu),
    eerst = Math.max(w - GELDWEKEN + 1, Math.min(w, ...(k.weken ?? []).map((x) => x.w)));
  return Array.from({ length: w - eerst + 1 }, (_, i) => {
    const q = eerst + i;
    return k.weken?.find((x) => x.w === q) ?? { w: q, in: {}, uit: {} };
  });
}
const kant = (naam: string, klas: string, l: Geldweek['in'], top: number): TemplateResult => {
  const rij = (Object.entries(l) as [Geldsoort, number][]).sort((a, b) => b[1] - a[1]);
  return html`<div class="geldkant ${klas}"><h3><span>${naam}</span><b>${euro(som(l))}</b></h3>${
    rij.length
      ? rij.map(
          ([s, b]) =>
            html`<div class="geldrij"><span>${GELDSOORT[s]}</span><em>${euro(b)}</em><i><u style="width:${Math.max(1, (b / top) * 100)}%"></u></i></div>`,
        )
      : html`<p>Deze week nog niets.</p>`
  }</div>`;
};
export function geldvak(k: Korps, nu = Date.now()): TemplateResult {
  const l = reeks(k, nu),
    q = l[l.length - 1],
    [bij, af] = [som(q.in), som(q.uit)],
    top = Math.max(1, ...Object.values(q.in), ...Object.values(q.uit)),
    hoogst = Math.max(1, ...l.flatMap((x) => [som(x.in), som(x.uit)])),
    week = dezeWeek(k, nu);
  return html`<section class="vak los2 geldvak"><h2>Geld</h2>
    <div class="geldkop"><div><small>Saldo</small><strong>${euro(k.geld)}</strong></div><div><small>Deze week</small><b class=${bij - af >= 0 ? 'plus' : 'min'}>${bij - af >= 0 ? '+' : '−'} ${euro(Math.abs(bij - af))}</b></div>${week.n ? html`<div><small>Gemiddeld per melding</small><b>${euro(week.b / week.n)}</b></div>` : nothing}</div>
    <div class="geldkanten">${kant('Verdiend', 'bij', q.in, top)}${kant('Uitgegeven', 'af', q.uit, top)}</div>
    ${
      l.length > 1
        ? html`<div class="geldweken"><h3><span>Per week</span></h3><div class="geldstaven">${l.map((x) => {
            const a = som(x.in),
              b = som(x.uit),
              t = `Week van ${maandag(x.w)}: ${euro(a)} verdiend, ${euro(b)} uitgegeven`;
            return html`<div class="geldweek" tabindex="0" aria-label=${t}><div aria-hidden="true"><i class="bij" style="height:${(a / hoogst) * 100}%"></i><i class="af" style="height:${(b / hoogst) * 100}%"></i></div><small>${x === q ? 'Nu' : maandag(x.w)}</small><span class="tip" aria-hidden="true"><b>${x === q ? 'Deze week' : `Week van ${maandag(x.w)}`}</b>Verdiend ${euro(a)}<br />Uitgegeven ${euro(b)}</span></div>`;
          })}</div><p class="legenda"><i class="bij"></i>Verdiend<i class="af"></i>Uitgegeven</p></div>`
        : nothing
    }</section>`;
}
