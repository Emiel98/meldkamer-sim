import { html, nothing, type TemplateResult } from 'lit-html';
import { VOORTGANG, voortgang, type Incident, type Spel } from '../spel/sim';

/* Hoever een melding is: vier stappen, waarvan de huidige loopt. */
const nog = (sec: number, stap: number): string => {
  const min = Math.max(1, Math.round(sec / 60)),
    t = sec < 45 ? 'minder dan een minuut' : `ongeveer ${min} ${min === 1 ? 'minuut' : 'minuten'}`;
  return stap === 1 ? `Eerste eenheid over ${t}` : `Nog ${t}`;
};
export function voortgangbalk(x: Spel, i: Incident): TemplateResult | typeof nothing {
  const v = voortgang(x, i);
  if (!v) return nothing;
  const tekst = v.stap === 3 ? 'Je kunt sluiten' : v.sec !== undefined ? nog(v.sec, v.stap) : '';
  return html`<div class="voortgang" role="img" aria-label="Voortgang: ${VOORTGANG[v.stap]}${tekst ? `. ${tekst}` : ''}"><div class="vgkop"><b>${VOORTGANG[v.stap]}</b><span>${tekst}</span></div><ol>${VOORTGANG.map(
    (n, k) =>
      html`<li class="s${k} ${k < v.stap || v.stap === 3 ? 'af' : k === v.stap ? (v.deel === undefined ? 'nu zoekt' : 'nu') : ''}"><i style="width:${k < v.stap || v.stap === 3 ? 100 : k === v.stap && v.deel !== undefined ? Math.round(v.deel * 100) : 0}%"></i><span>${n}</span></li>`,
  )}</ol></div>`;
}
/** Een dunne balk onder de toestand in de lijst met incidenten. */
export function minibalk(x: Spel, i: Incident): TemplateResult | typeof nothing {
  const v = voortgang(x, i);
  return v && v.stap
    ? html`<span class="vgmini s${v.stap} ${v.deel === undefined ? 'zoekt' : ''}" aria-hidden="true"><i style="width:${Math.round((v.deel ?? 0) * 100)}%"></i></span>`
    : nothing;
}
