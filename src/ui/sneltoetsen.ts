import { html, nothing, type TemplateResult } from 'lit-html';
import { gesprekNu, wachtrij } from '../spel/sim';
import {
  ACTIENAAM,
  ACTIES,
  actieVan,
  anders,
  keurToetsen,
  magToets,
  toetsKort,
  toetsNaam,
  toetsVan,
  zetToets,
  type Actie,
  type Toetsen,
} from '../spel/sneltoets';
import { GROEPEN, vragenIn } from '../spel/vragen';
import { niveau } from './niveau';
import { neemOp } from './regie';
import { BEHEER, bewaarKeur, HOOFD, KEUR, keur, lees, mijnTaken, smal, st, stuur, ui, ververs } from './staat';

export const toetsen = (): Toetsen => keurToetsen(keur.toetsen);
/** In de proeftijd staan ze uit. Op een telefoon is er geen toetsenbord, dus daar staat er ook niets over in beeld. */
export const metToetsen = (): boolean =>
  !BEHEER && niveau() > 1 && !smal.matches && matchMedia('(hover: hover) and (pointer: fine)').matches;
/** Het toetsje op een knop. */
export const toetsje = (a: Actie): TemplateResult | typeof nothing =>
  metToetsen() ? html`<kbd aria-hidden="true">${toetsKort(toetsen()[a])}</kbd>` : nothing;
/** Achter een zin over opnemen, bijvoorbeeld `, of druk op F1`. Leeg zolang de toetsen uit staan. */
export const opneemtoets = (): string => (metToetsen() ? `, of druk op ${toetsNaam(toetsen().opnemen)}` : '');

/* ---------- Drukken ---------- */
/** In een veld is een toets gewoon tekst. Een vinkje of knop is geen veld. */
function typt(doel: EventTarget | null): boolean {
  if (!(doel instanceof HTMLElement)) return false;
  if (doel instanceof HTMLInputElement) return !['checkbox', 'button', 'submit', 'file'].includes(doel.type);
  return doel.isContentEditable || doel instanceof HTMLTextAreaElement || doel instanceof HTMLSelectElement;
}
function neemDeTelefoon(): boolean {
  const s = st.s!;
  if (!mijnTaken(s).includes('bel')) return false;
  const beller = wachtrij(s)[0] ?? s.gesprekken.find((g) => g.status === 'wacht');
  if (!beller) return false;
  neemOp(beller.id);
  if (HOOFD && beller.lijn !== 'oms' && !(ui.los & 2)) ui.scherm = 1;
  return true;
}
/** Doet wat de knop in beeld ook doet. Staan de vragen niet in beeld, dan gebeurt er niets. */
function doe(a: Actie): boolean {
  if (a === 'opnemen') return neemDeTelefoon();
  if (document.querySelector('dialog[open]') || !document.querySelector('.vraagtabs')) return false;
  if (a === 'terug' || a === 'verder') {
    const nu = GROEPEN.findIndex(([g]) => g === ui.vraaggroep);
    ui.vraaggroep = GROEPEN[(nu + (a === 'verder' ? 1 : GROEPEN.length - 1)) % GROEPEN.length][0];
    return true;
  }
  const g = gesprekNu(st.s!, st.ik),
    v = vragenIn(ui.vraaggroep)[Number(a.slice(5)) - 1];
  if (!g || g.bezig || g.extern || !v) return false;
  stuur({ d: 'vraag', id: v.id });
  return true;
}
function druk(e: KeyboardEvent): void {
  if (!st.s || st.s.afgelopen || BEHEER) return;
  const a = actieVan(toetsen(), toetsVan(e));
  if (!a) return;
  // Een functietoets typt niets. Zonder dit opent F1 de hulp van de browser.
  if (/^F\d/.test(e.key)) e.preventDefault();
  else if (e.defaultPrevented) return;
  if (niveau() === 1 || typt(e.target)) return;
  // De pijltjes schuiven de kaart als die is aangeklikt.
  if (e.key.startsWith('Arrow') && (e.target as Element).closest?.('.leaflet-container')) return;
  if (e.repeat && a !== 'terug' && a !== 'verder') return;
  if (!doe(a)) return;
  e.preventDefault();
  ververs();
}
export function beginToetsen(): void {
  addEventListener('keydown', kies, true);
  addEventListener('keydown', druk);
  // Een scherm in een eigen venster volgt wat je in het hoofdvenster instelt.
  if (!HOOFD)
    addEventListener('storage', (e) => {
      if (e.key?.startsWith(KEUR)) {
        const { toetsen: t, niveau: n } = lees(KEUR, { toetsen: keur.toetsen, niveau: keur.niveau });
        keur.toetsen = t;
        keur.niveau = n;
        ververs();
      }
    });
}

/* ---------- Zelf instellen ---------- */
let wachtOp: Actie | '' = '',
  bericht = '';
/** Vangt de toets voor de knop waar je op klikte, voordat iets anders hem ziet. */
function kies(e: KeyboardEvent): void {
  if (!wachtOp) return;
  if (!document.querySelector('.toetskeus .wacht')) {
    wachtOp = '';
    return;
  }
  if (['Shift', 'Control', 'Alt', 'Meta', 'AltGraph', 'CapsLock'].includes(e.key)) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if (e.key === 'Escape') {
    wachtOp = '';
    bericht = '';
    ververs();
    return;
  }
  const t = toetsVan(e);
  if (!magToets(t)) {
    bericht = 'Deze toets kan niet. Kies een letter, cijfer, pijltje of F-toets, zonder Ctrl, Alt of Shift.';
    ververs();
    return;
  }
  const { toetsen: nieuw, ruil } = zetToets(toetsen(), wachtOp, t);
  bericht = `${ACTIENAAM[wachtOp]} is nu ${toetsNaam(t)}.${ruil ? ` ${ACTIENAAM[ruil]} is nu ${toetsNaam(nieuw[ruil])}.` : ''}`;
  keur.toetsen = anders(nieuw);
  wachtOp = '';
  bewaarKeur();
  ververs();
}
export const toetsTekst = (): string => (Object.keys(anders(toetsen())).length ? 'Zelf ingesteld' : 'Standaard');
export function toetskeuze(): TemplateResult {
  const nu = toetsen();
  const rij = (
    a: Actie,
  ): TemplateResult => html`<div class=${a === 'opnemen' ? 'breed' : ''}><span>${ACTIENAAM[a]}</span>
    <button class="knop ${wachtOp === a ? 'wacht' : ''}" aria-label="${ACTIENAAM[a]}: ${toetsNaam(nu[a])}. Kies een andere toets"
      @click=${() => {
        wachtOp = wachtOp === a ? '' : a;
        bericht = '';
        ververs();
      }}>${wachtOp === a ? 'Druk op een toets' : toetsNaam(nu[a])}</button></div>`;
  return html`<div class="toetskeus"><p>Klik op een toets om hem te veranderen. Terwijl je typt, doen ze niets.</p>
    <div class="toetsrijen">${ACTIES.map(rij)}</div>
    <p class="klein" role="status">${bericht || (wachtOp ? 'Druk nu op de nieuwe toets, of op Escape om te stoppen.' : 'De cijfers horen bij de eerste zes vragen van het tabblad dat openstaat.')}</p>
    ${
      Object.keys(anders(nu)).length
        ? html`<button class="knop" @click=${() => {
            keur.toetsen = {};
            wachtOp = '';
            bericht = 'De standaardtoetsen staan weer aan.';
            bewaarKeur();
            ververs();
          }}>Zet alles terug</button>`
        : nothing
    }</div>`;
}
