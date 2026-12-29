import { html, nothing, type TemplateResult } from 'lit-html';
import { afrondPrijs, afrondRef } from '../spel/krediet';
import { munten, type Beurs } from '../spel/munten';
import { afrondbaar, VOORTGANG, voortgang, type Incident, type Spel } from '../spel/sim';
import { acc, vraag } from './account';
import { ic } from './icons';
import { credits, vraagCredits } from './munten';
import { BEHEER, st, stuur } from './staat';

/* Hoever een melding is: vier stappen, waarvan de huidige loopt. */
const nog = (sec: number, stap: number): string => {
  const min = Math.max(1, Math.round(sec / 60)),
    t = sec < 45 ? 'minder dan een minuut' : `ongeveer ${min} ${min === 1 ? 'minuut' : 'minuten'}`;
  return stap === 1 ? `Eerste eenheid over ${t}` : `Nog ${t}`;
};
const KREDIET = '/api/account/credits';
/** Betaalt, en rondt daarna de melding af. Was hij intussen al klaar, dan komen de credits terug. */
function rondAf(i: Incident, prijs: number): void {
  vraagCredits({
    kop: 'Melding eerder afronden',
    tekst: 'De eenheden zijn meteen klaar met hun werk. Wie naar het ziekenhuis moet, wordt nog gebracht.',
    prijs,
    knop: prijs ? 'Rond nu af' : 'Rond gratis af',
    ref: afrondRef(st.s?.nr ?? '', i.id),
    doe: async (ref) => {
      const nu = (): number | null => {
          const q = st.s?.incidenten.find((x) => x.id === i.id);
          return st.s && q ? afrondbaar(st.s, q) : null;
        },
        sec = nu();
      if (sec === null) throw new Error('Deze melding is al klaar. Je hebt niets betaald.');
      const r = await vraag<{ b: Beurs }>(KREDIET, { uitgave: { d: 'afrond', sec: Math.round(sec) }, prijs, ref });
      if (nu() === null) return (await vraag<{ b: Beurs }>(KREDIET, { uitgave: { d: 'terug' }, ref })).b;
      stuur({ d: 'afrond', incident: i.id, ref });
      return r.b;
    },
  });
}
function afrondknop(x: Spel, i: Incident): TemplateResult | typeof nothing {
  const r = credits();
  if (!r || BEHEER || !acc.info) return nothing;
  const sec = afrondbaar(x, i),
    prijs = sec === null ? null : afrondPrijs(r, acc.info.premium, sec, Date.now());
  return prijs === null
    ? nothing
    : html`<button class="knop afrondknop" @click=${() => rondAf(i, prijs)}><span>Rond nu af</span><em>${prijs ? html`${ic.credit}${munten(prijs)}` : 'Gratis'}</em></button>`;
}
export function voortgangbalk(x: Spel, i: Incident): TemplateResult | typeof nothing {
  const v = voortgang(x, i);
  if (!v) return afrondknop(x, i);
  const tekst = v.stap === 3 ? 'Je kunt sluiten' : v.sec !== undefined ? nog(v.sec, v.stap) : '';
  return html`<div class="voortgang" role="img" aria-label="Voortgang: ${VOORTGANG[v.stap]}${tekst ? `. ${tekst}` : ''}"><div class="vgkop"><b>${VOORTGANG[v.stap]}</b><span>${tekst}</span></div><ol>${VOORTGANG.map(
    (n, k) =>
      html`<li class="s${k} ${k < v.stap || v.stap === 3 ? 'af' : k === v.stap ? (v.deel === undefined ? 'nu zoekt' : 'nu') : ''}"><i style="width:${k < v.stap || v.stap === 3 ? 100 : k === v.stap && v.deel !== undefined ? Math.round(v.deel * 100) : 0}%"></i><span>${n}</span></li>`,
  )}</ol></div>${afrondknop(x, i)}`;
}
/** Een dunne balk onder de toestand in de lijst met incidenten. */
export function minibalk(x: Spel, i: Incident): TemplateResult | typeof nothing {
  const v = voortgang(x, i);
  return v && v.stap
    ? html`<span class="vgmini s${v.stap} ${v.deel === undefined ? 'zoekt' : ''}" aria-hidden="true"><i style="width:${Math.round((v.deel ?? 0) * 100)}%"></i></span>`
    : nothing;
}
