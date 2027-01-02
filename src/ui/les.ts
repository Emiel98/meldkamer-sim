import { html, nothing, type TemplateResult } from 'lit-html';
import { lesIncident, lesNu, STAPPEN, type Stap } from '../spel/les';
import { gesprekNu, incidentNu, type Spel } from '../spel/sim';
import { groepVan, type Groep } from '../spel/vragen';
import { ic } from './icons';
import {
  aanDeWand,
  HOOFD,
  keur,
  bewaarKeur,
  leidt,
  naarScherm,
  nietAanDeWand,
  st,
  stuur,
  smal,
  ui,
  ververs,
  type Scherm,
} from './staat';

/** Is dit een leerdienst waarbij de uitleg nog loopt? */
export const inLes = (x: Spel | null): boolean => !!x?.les && !x.les.door && HOOFD && leidt();
/** Het tabblad met vragen waar deze stap over gaat. */
const tabbladVan = (q: Stap): Groep | undefined => {
  const vraag = q.wijs?.find((k) => k.startsWith('vraag-'));
  return vraag ? groepVan(vraag.slice('vraag-'.length)) : undefined;
};
/** Springt één keer per stap naar het tabblad met de vraag die aan de beurt is. Daarna mag de speler zelf bladeren. */
let gesprongen = '';
function volgVragen(x: Spel, q: Stap | null): void {
  const groep = q && tabbladVan(q),
    sleutel = `${q?.id}:${gesprekNu(x, st.ik)?.id}`;
  if (!groep || gesprongen === sleutel) return;
  gesprongen = sleutel;
  ui.vraaggroep = groep;
}
/** Ben je op het goede scherm, en staat het goede incident open? */
const opScherm = (x: Spel, q: Stap): boolean => {
  if (!q.scherm) return true;
  if (q.scherm === 2 && !q.lees) {
    const i = lesIncident(x);
    if (i && incidentNu(x, st.ik)?.id !== i) return false;
  }
  const tab = tabbladVan(q);
  if (tab && ui.vraaggroep !== tab) return false;
  if (nietAanDeWand(q.scherm)) return false;
  return aanDeWand() ? q.scherm !== 5 || ui.bord === 'zorg' : ui.scherm === q.scherm;
};
function ga(x: Spel, q: Stap): void {
  const i = lesIncident(x);
  if (i && incidentNu(x, st.ik)?.id !== i && q.scherm === 2) stuur({ d: 'kies', incident: i });
  if (q.scherm) naarScherm(q.scherm as Scherm);
  ui.vraaggroep = tabbladVan(q) ?? ui.vraaggroep;
  geschoven = '';
  ververs();
}
/** De uitleg boven in beeld. Staat op de plek van de gewone aanwijzing. */
export function lesbalk(x: Spel, stop: () => void): TemplateResult {
  const { stap: q, af, klaar } = lesNu(x);
  volgVragen(x, q);
  if (klaar && !keur.les) {
    keur.les = true;
    bewaarKeur();
  }
  if (klaar)
    return html`<div class="hint les" role="status"><div><b>Je leerdienst zit erop</b><span>Je weet nu hoe je een melding aanneemt, eenheden stuurt en afsluit. In een echte dienst verdien je er ook geld mee voor je korps.</span></div><button class="nu" @click=${stop}>Stop en ga naar je korps</button></div>`;
  const goed = !q || opScherm(x, q),
    voortgang = html`<span class="lesstap">${Math.min(af + 1, STAPPEN)} van ${STAPPEN}</span>`;
  return html`<div class="hint les" role="status"><div>${q ? html`<b>${q.kop}</b><span>${q.tekst}</span>` : html`<b>Even wachten</b><span>${x.incidenten.some((i) => i.eenheden.length) ? 'De eenheden zijn bezig. Zodra ze iets willen of klaar zijn, lees je hier wat je moet doen. Kijk intussen gerust rond.' : 'Zo belt er iemand.'}</span>`}</div>${voortgang}
    ${
      q && !goed
        ? html`<button class="nu" @click=${() => ga(x, q)}>Breng me erheen</button>`
        : q?.lees
          ? html`<button class="nu" @click=${() => {
              stuur({ d: 'les', stap: q.id });
              ververs();
            }}>${q.lees}</button>`
          : nothing
    }<button class="weg altijd" aria-label="Stop met de uitleg" title="Speel verder zonder uitleg" @click=${() => stuur({ d: 'lesdoor' })}>${ic.sluit}</button></div>`;
}
/* ---------- De gele rand ---------- */
let rand: HTMLElement | null = null,
  geschoven = '';
/** Zet een rand om de knop die nu aan de beurt is. Staat hij buiten beeld, dan schuift de pagina er één keer heen. */
export function wijsAan(x: Spel | null): void {
  const q = x && inLes(x) && !document.querySelector('dialog[open]') && !ui.korps ? lesNu(x).stap : null,
    el =
      x && q?.wijs && opScherm(x, q)
        ? q.wijs
            .flatMap((k) => [...document.querySelectorAll<HTMLElement>(`[data-les="${k}"]`)])
            .find((e) => e.offsetParent !== null && e.getClientRects().length > 0 && !(e as HTMLButtonElement).disabled)
        : undefined;
  if (!el || !q) {
    if (rand) rand.hidden = true;
    return;
  }
  if (geschoven !== q.id) {
    geschoven = q.id;
    const r = el.getBoundingClientRect();
    if (r.top < 60 || r.bottom > innerHeight - (smal.matches ? 230 : 70))
      el.scrollIntoView({
        block: 'center',
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      });
  }
  if (!rand) {
    rand = document.createElement('div');
    rand.className = 'lesrand';
    rand.setAttribute('aria-hidden', 'true');
    document.body.appendChild(rand);
  }
  const r = el.getBoundingClientRect();
  rand.hidden = false;
  rand.style.cssText = `left:${r.left - 5}px;top:${r.top - 5}px;width:${r.width + 10}px;height:${r.height + 10}px`;
}
addEventListener('scroll', () => wijsAan(st.s), { capture: true, passive: true });
addEventListener('resize', () => wijsAan(st.s));
