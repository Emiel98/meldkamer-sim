import { html, nothing, type TemplateResult } from 'lit-html';
import { bureaus, ziekenhuizen } from '../spel/gebied';

import { AFD, AFDELINGEN, KLEUR, type Afd, type Patient } from '../spel/zorg';
import { cellenOp, bezet, capaciteit, incidentNu, klok, vrijeCellen, type Spel } from '../spel/sim';
import { plus } from '../spel/regels';
import type { Opties } from '../spel/kamer';
import { patient } from './incident';
import { leidt, naarScherm, plekNaam, segment, st, stuur, ui, vak, waarTekst } from './staat';

export const ZORGKEUZE: [Opties['zorg'], string][] = [
  ['auto', 'Automatisch'],
  ['samen', 'Jij mag kiezen'],
  ['zelf', 'Jij kiest altijd'],
];
/** De volgorde van de lijst zolang je ernaar kijkt. */
let rij: string[] = [],
  gekeken = -1e9,
  voor = '';
/** Zo lang mag de lijst uit beeld zijn voordat hij opnieuw wordt gesorteerd. */
const WEG = 3000;
/**
 * Wie met een ambulance mee moet; zonder ziekenhuis eerst.
 * Zolang de lijst in beeld is, houdt iedereen zijn plaats. Anders kies je na een tik per ongeluk voor de volgende patiënt.
 */
export function teVervoeren(x: Spel): Patient[] {
  const l = x.patienten.filter(
      (p) => p.bekend !== undefined && p.code !== 'RIT' && (p.status === 'plaats' || p.status === 'onderweg') && p.mee,
    ),
    nu = performance.now(),
    opnieuw = nu - gekeken > WEG || voor !== ui.pat;
  gekeken = nu;
  voor = ui.pat;
  if (opnieuw) rij = [];
  const plaats = (p: Patient): number => (rij.includes(p.id) ? rij.indexOf(p.id) : 1e6);
  l.sort(
    (a, b) =>
      plaats(a) - plaats(b) ||
      Number(b.id === ui.pat) - Number(a.id === ui.pat) ||
      Number(!!a.naar) - Number(!!b.naar) ||
      a.kleur - b.kleur,
  );
  rij = l.map((p) => p.id);
  return l;
}
/** Patiënten, vrije plekken in de ziekenhuizen en geplande ritten. */
export function zorg(x: Spel): TemplateResult {
  const zh = ziekenhuizen(),
    afd = AFDELINGEN.filter((a) => zh.some((z) => capaciteit(x, z.id, a))),
    pat = teVervoeren(x),
    nodig = (pat.find((p) => !p.naar) ?? pat[0])?.afd,
    eigen = x.bedden.filter((b) => b.pat && b.tot > x.tijd).sort((a, b) => a.van - b.van),
    ritten = x.incidenten
      .filter((i) => i.soort === 'vervoer' && i.status !== 'gesloten')
      .sort((a, b) => (a.rit?.op ?? 0) - (b.rit?.op ?? 0)),
    nu = incidentNu(x, st.ik);
  return html`<main class="rooster r5">
    ${vak('patienten', 'Patiënten', html`${leidt() ? html`<div class="kiesrij">${segment('Wie kiest het ziekenhuis?', ZORGKEUZE, x.opties.zorg, (v) => stuur({ d: 'optie', o: { zorg: v } }))}</div>` : nothing}<div class="rol">${pat.map((p) => patient(x, p))}${pat.length ? nothing : html`<p class="leeg">Nu geen patiënten. Zodra een ambulance een patiënt heeft onderzocht, zie je die hier.</p>`}</div>`, pat.filter((p) => !p.naar).length || nothing)}
    ${vak('bedden', 'Vrije plekken', html`<div class="rol"><table><thead><tr><th>Afdeling</th>${zh.map((z) => html`<th>${plekNaam(z.id)}</th>`)}</tr></thead><tbody>${afd.map((a) => html`<tr class=${a === nodig ? 'nodig' : ''}><td>${AFD[a]}</td>${zh.map((z) => cel(x, z.id, a))}</tr>`)}</tbody></table><p class="leeg">De balkjes tonen de komende drie uur, per half uur. De aantallen zijn verzonnen voor dit spel.</p>${cellen(x)}</div>`)}
    ${vak(
      'ritten',
      'Geplande ritten',
      html`<div class="rol">${ritten.map(
        (i) =>
          html`<button class="een rit" aria-pressed=${i.id === nu?.id} @click=${() => {
            stuur({ d: 'kies', incident: i.id });
            naarScherm(2);
          }}><b>${klok(x, i.rit?.op ?? i.gemaakt, false)}</b><span>${waarTekst(i)}<small>${i.rit?.naar ? `naar ${plekNaam(i.rit.naar)}` : 'Bestemming onbekend'}</small></span><span>${i.eenheden[0] ?? (i.ingezet.length ? 'Onderweg' : 'Nog niet ingedeeld')}</span></button>`,
      )}${ritten.length ? nothing : html`<p class="leeg">Geen geplande ritten. Ziekenhuizen en huisartsen bellen op de zorglijn.</p>`}</div>`,
      ritten.length || nothing,
    )}
    ${vak(
      'aanmeldingen',
      'Aangemeld bij ziekenhuizen',
      html`<div class="rol">${eigen.map((b) => {
        const p = x.patienten.find((q) => q.id === b.pat);
        return html`<div class="een aanmelding"><span class="st" style="background:${KLEUR[p?.kleur ?? 3].kleur}">T${p?.kleur ?? 3}</span><span><b>${b.naam}</b><small>${plekNaam(b.plek)}, ${AFD[b.afd].toLowerCase()}. ${b.van > x.tijd ? `Komt om ${klok(x, b.van, false)}` : `Bezet tot ${klok(x, b.tot, false)}`}</small></span>${p && p.status !== 'over' ? html`<button class="knop" @click=${() => stuur({ d: 'bedweg', bed: b.id })}>Trek in</button>` : html`<span></span>`}</div>`;
      })}${eigen.length ? nothing : html`<p class="leeg">Nog niemand aangemeld.</p>`}</div>`,
      eigen.length || nothing,
    )}
  </main>`;
}
/** De politiebureaus met hun vrije cellen. */
function cellen(x: Spel): TemplateResult | typeof nothing {
  const l = bureaus();
  if (!plus().celAan || !l.length) return nothing;
  return html`<table class="cellen"><thead><tr><th>Politiebureau</th><th>Vrije cellen</th></tr></thead><tbody>${l.map(
    (b) => {
      const n = vrijeCellen(x, b.id);
      return html`<tr><td>${plekNaam(b.id)}</td><td class=${n ? '' : 'vol'}><b>${n}</b> van ${cellenOp(b.id)}</td></tr>`;
    },
  )}</tbody></table>`;
}
function cel(x: Spel, z: string, a: Afd): TemplateResult {
  const n = capaciteit(x, z, a);
  if (!n) return html`<td class="geen">Niet</td>`;
  const vrij = Math.max(0, n - bezet(x, z, a));
  return html`<td class=${vrij ? '' : 'vol'}><b>${vrij}</b> van ${n}<span class="blokken" aria-hidden="true">${[
    1, 2, 3, 4, 5, 6,
  ].map((k) => {
    const v = n - bezet(x, z, a, x.tijd + k * 1800);
    return html`<i class=${v <= 0 ? 'r' : v / n < 0.34 ? 'o' : 'g'}></i>`;
  })}</span></td>`;
}
