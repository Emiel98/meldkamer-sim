import { klein } from '../spel/namen';
import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { isExtra, NODIGROLLEN, nodigNaam, nodigDienst, DIENST, DIENSTEN, vast, type Nodigrol } from '../spel/eenheden';
import { basisRollen } from '../spel/uitvoering';
import type { Korps } from '../spel/korps';
import type { Inzet } from '../spel/meldingen';
import type { Incident } from '../spel/sim';
import { acc, uitgezet, vraag } from './account';
import { ic } from './icons';
import { korpsNu, zetKorps } from './korps';
import { SOORTEN, type SoortId } from './soorten';
import { samen, st, stuur, ververs } from './staat';
import { INZETLINK, inzetNaarTekst, inzetUitTekst, zelfdeVoorstel } from '../spel/inzetlink';
import { plus } from '../spel/regels';
import { soortKeuze } from './zoekveld';

/** Eigen inzetvoorstellen: wat de knop Mijn voorstel kiest per soort melding. Ze horen bij het korps en gelden ook in een lopende dienst. */
type Regel = [Nodigrol, number];
const v = {
  open: false,
  soort: '' as SoortId | '',
  rij: [] as Regel[],
  anders: false,
  fout: '',
  goed: '',
  bezig: false,
  /** voorstellen uit een link van een ander */ link: null as Inzet | null,
  /** wat je uit die link niet wilt */ niet: new Set<string>(),
  /** incident waarvoor je net iets vastlegde */ vast: '',
};
const ROLLEN = NODIGROLLEN,
  eigen = (): Inzet => korpsNu()?.inzet ?? {};
function kies(k: SoortId): void {
  v.soort = k;
  v.rij = (eigen()[k] ?? []).map((x) => [...x] as Regel);
  v.anders = false;
  v.fout = v.goed = '';
  ververs();
}
/** Vist de voorstellen uit de link en haalt ze uit het adres, zodat ze na een keer verversen niet terugkomen. */
function leesLink(): void {
  if (!location.hash.startsWith(INZETLINK)) return;
  v.link = inzetUitTekst(location.hash.slice(INZETLINK.length));
  v.niet.clear();
  history.replaceState(null, '', location.pathname + location.search);
}
leesLink();
addEventListener('hashchange', () => {
  leesLink();
  ververs();
});
/** Een link blijft wachten tot je bent ingelogd en een korps hebt. */
const linkOpen = (): boolean => !!v.link && !!plus().deelAan && magVoorstel();
export const voorstelOpen = (): boolean => v.open || linkOpen();
export const voorstelTitel = (): string => (linkOpen() ? 'Voorstellen van een ander' : 'Jouw inzetvoorstel');
export function openVoorstel(k?: SoortId): void {
  v.open = true;
  v.link = null;
  v.soort = '';
  v.fout = v.goed = '';
  if (k) kies(k);
  ververs();
}
export const sluitVoorstel = (): void => {
  v.open = false;
  v.link = null;
  v.soort = '';
  ververs();
};
function bewaar(k: SoortId, rij: Regel[] | null): Promise<boolean> {
  const lijst: Inzet = { ...eigen() };
  if (rij?.length) lijst[k] = rij;
  else delete lijst[k];
  return bewaarAlles(lijst);
}
async function bewaarAlles(lijst: Inzet): Promise<boolean> {
  if (v.bezig) return false;
  v.bezig = true;
  v.fout = v.goed = '';
  ververs();
  let ok = false;
  try {
    const r = await vraag<{ korps: Korps }>('/api/account/korps', { actie: { d: 'inzet', lijst } });
    zetKorps(r.korps);
    if (st.s?.loon && samen.baas) stuur({ d: 'inzet', lijst: r.korps.inzet ?? null });
    ok = true;
  } catch (e) {
    if (!uitgezet(e)) v.fout = e instanceof Error ? e.message : 'Dit lukt nu even niet.';
  }
  v.bezig = false;
  ververs();
  return ok;
}
const aantal = (n: number, r: Nodigrol): string => `${n} keer ${klein(nodigNaam(r))}`;
/** Wat je nu hebt gekozen, als regels voor een voorstel. */
export const uitKeuze = (i: Incident): Regel[] => {
  const m = new Map<Nodigrol, number>();
  for (const id of new Set([...i.eenheden, ...i.keuze])) {
    const r = vast(id).rol;
    m.set(r, (m.get(r) ?? 0) + 1);
  }
  return [...m];
};
/** Mag deze speler de voorstellen van dit korps veranderen? */
export const magVoorstel = (): boolean =>
  !!acc.info?.korps && (!st.s || (!!st.s.loon && samen.baas && st.rol === 'leider'));
/** Kort blok bij de uitleg van een voorstel: deze keuze voortaan altijd. */
export function vastleggen(i: Incident): TemplateResult | typeof nothing {
  if (!i.soort || !magVoorstel()) return nothing;
  const k = i.soort,
    nu = uitKeuze(i),
    mijn = eigen()[k];
  return html`<div class="vastleggen"><p>${mijn ? html`Dit is je eigen voorstel voor ${SOORTEN[k].naam.toLowerCase()}: ${mijn.map(([r, n]) => aantal(n, r)).join(', ')}.` : html`Stuur je bij ${SOORTEN[k].naam.toLowerCase()} vaak hetzelfde? Leg het vast, dan zet de knop Mijn voorstel het voortaan voor je klaar. Je kiest daarna nog steeds zelf wie je alarmeert.`}</p>${v.fout ? html`<p class="fout" role="alert">${v.fout}</p>` : nothing}${v.vast === i.id ? html`<p class="goed" role="status">Vastgelegd. Met Mijn voorstel zet je dit voortaan klaar.</p>` : nothing}<div class="actierij los">${
    nu.length
      ? html`<button class="knop" ?disabled=${v.bezig} @click=${() =>
          void bewaar(k, nu).then((ok) => {
            if (ok) {
              v.vast = i.id;
              ververs();
            }
          })}>Stuur voortaan wat ik nu koos</button>`
      : nothing
  }<button class="knop" @click=${() => openVoorstel(k)}>${mijn ? 'Pas mijn voorstel aan' : 'Stel het zelf samen'}</button></div></div>`;
}
/** Zet de link klaar om te sturen: op een telefoon via delen, anders gekopieerd. */
async function deel(l: Inzet): Promise<void> {
  const link = `${location.origin}/${INZETLINK}${inzetNaarTekst(l)}`;
  v.fout = v.goed = '';
  try {
    if (navigator.share && matchMedia('(pointer: coarse)').matches)
      await navigator.share({ title: 'Meldkamer', text: 'Mijn inzetvoorstel', url: link });
    else {
      await navigator.clipboard.writeText(link);
      v.goed = 'De link is gekopieerd. Stuur hem naar wie je wilt.';
    }
  } catch (e) {
    if ((e as Error)?.name !== 'AbortError') v.fout = 'Kopiëren lukt niet in deze browser.';
  }
  ververs();
}
const regels = (rij: Regel[]): string => rij.map(([r, n]) => aantal(n, r)).join(', ');
/** Wat er in een link van een ander zit. Je kiest zelf wat je overneemt. */
function uitLink(l: Inzet): TemplateResult {
  const mijn = eigen(),
    alle = Object.entries(l) as [SoortId, Regel[]][],
    nieuw = alle.filter(([k, rij]) => !zelfdeVoorstel(rij, mijn[k])),
    wil = nieuw.filter(([k]) => !v.niet.has(k));
  return html`<div class="voorstel"><p>${
    nieuw.length
      ? 'Iemand deelde deze inzetvoorstellen met je. Kies wat je overneemt. De rest van jouw voorstellen blijft zoals het is.'
      : 'Je hebt deze voorstellen al.'
  }</p>${nieuw.map(
    ([k, rij]) =>
      html`<label class="linkrij"><input type="checkbox" .checked=${live(!v.niet.has(k))} ?disabled=${v.bezig} @change=${() => {
        if (!v.niet.delete(k)) v.niet.add(k);
        ververs();
      }} /><span><b>${SOORTEN[k].naam}</b><small>${regels(rij)}</small><small class="wordt">Nu: ${regels(mijn[k] ?? []) || 'geen voorstel'}</small></span></label>`,
  )}${v.fout ? html`<p class="fout" role="alert">${v.fout}</p>` : nothing}<div class="actierij los">${
    nieuw.length
      ? html`<button class="knop groen" ?disabled=${v.bezig || !wil.length} @click=${() =>
          void bewaarAlles({ ...mijn, ...Object.fromEntries(wil) }).then((ok) => {
            if (!ok) return;
            openVoorstel();
            v.goed = wil.length === 1 ? 'Eén voorstel overgenomen.' : `${wil.length} voorstellen overgenomen.`;
            ververs();
          })}>${wil.length === 1 ? 'Neem 1 voorstel over' : `Neem ${wil.length} voorstellen over`}</button>`
      : nothing
  }<button class="knop" @click=${sluitVoorstel}>${nieuw.length ? 'Niet nu' : 'Sluit'}</button></div></div>`;
}
/** Alle soorten met een eigen voorstel, en het aanpassen van één soort. */
export function voorstelbewerken(): TemplateResult {
  if (v.link && linkOpen()) return uitLink(v.link);
  const l = eigen(),
    k = v.soort,
    zet = (rij: Regel[]): void => {
      v.rij = rij;
      v.anders = true;
      v.goed = '';
      ververs();
    },
    heeft = new Set((korpsNu()?.wagens ?? []).flatMap(basisRollen));
  return html`<div class="voorstel"><p>Kies een soort melding en bepaal zelf wat de knop Mijn voorstel klaarzet. Zonder eigen voorstel staat die knop er niet.</p>
    <label class="los">Soort melding${soortKeuze('voorstel', k || undefined, kies)}</label>
    ${
      k
        ? html`<h3>${SOORTEN[k].naam}</h3>${
            SOORTEN[k as SoortId] && 'bel' in SOORTEN[k as SoortId]
              ? html`<p>Hier hoeft geen eenheid heen. Je belt een instantie.</p>`
              : html`
      ${v.rij.map(([r, n], i) => html`<div class="rolrij"><span>${nodigNaam(r)}${heeft.has(r) ? nothing : html`<small class="klein">Heb je nog niet</small>`}</span><button class="knop" aria-label="Eén ${nodigNaam(r)} minder" @click=${() => zet(n > 1 ? v.rij.map((x, j) => (j === i ? [r, n - 1] : x)) : v.rij.filter((_, j) => j !== i))}>−</button><b>${n}</b><button class="knop" aria-label="Eén ${nodigNaam(r)} meer" ?disabled=${n >= 9} @click=${() => zet(v.rij.map((x, j) => (j === i ? [r, n + 1] : x)))}>+</button></div>`)}${v.rij.length ? nothing : html`<p class="klein">Zonder voertuigen heb je voor deze soort geen voorstel meer.</p>`}
      <select aria-label="Voeg een voertuig toe" @change=${(e: Event) => {
        const s = e.target as HTMLSelectElement,
          r = s.value as Nodigrol;
        s.value = '';
        if (r) zet([...v.rij, [r, 1]]);
      }}><option value="">Voeg een voertuig toe</option>${DIENSTEN.map((d) => html`<optgroup label=${DIENST[d]}>${ROLLEN.filter((r) => nodigDienst(r) === d && (!isExtra(r) || heeft.has(r)) && !v.rij.some((x) => x[0] === r)).map((r) => html`<option value=${r}>${nodigNaam(r)}</option>`)}</optgroup>`)}</select>
      <div class="actierij los"><button class="knop groen" ?disabled=${v.bezig || !v.anders} @click=${() =>
        void bewaar(k, v.rij).then((ok) => {
          if (ok) {
            kies(k);
            v.goed = v.rij.length && eigen()[k] ? 'Bewaard.' : 'Je voorstel is weg.';
            ververs();
          }
        })}>Bewaar</button>${
        l[k]
          ? html`<button class="knop" ?disabled=${v.bezig} @click=${() =>
              void bewaar(k, null).then((ok) => {
                if (ok) {
                  kies(k);
                  v.goed = 'Je voorstel is weg.';
                  ververs();
                }
              })}>Haal dit voorstel weg</button>`
          : nothing
      }</div>`
          }`
        : nothing
    }
    ${v.fout ? html`<p class="fout" role="alert">${v.fout}</p>` : nothing}${v.goed ? html`<p class="goed" role="status">${v.goed}</p>` : nothing}
    <h3>Door jou aangepast</h3>${Object.keys(l).length && plus().deelAan ? html`<div class="actierij los"><button class="knop" @click=${() => void deel(l)}>${Object.keys(l).length === 1 ? 'Deel dit voorstel' : 'Deel alle voorstellen'}</button>${k && l[k] && Object.keys(l).length > 1 ? html`<button class="knop" @click=${() => void deel({ [k]: l[k] })}>Deel alleen ${SOORTEN[k].naam.toLowerCase()}</button>` : nothing}</div>` : nothing}${Object.keys(l).length ? (Object.entries(l) as [SoortId, Regel[]][]).map(([q, rij]) => html`<button class="doerij" @click=${() => kies(q)}><span>${SOORTEN[q].naam}<small>${rij.map(([r, n]) => aantal(n, r)).join(', ')}</small></span>${ic.verder}</button>`) : html`<p class="klein">Nog niets. Je kiest overal zelf.</p>`}</div>`;
}
