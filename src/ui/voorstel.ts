import { html, nothing, type TemplateResult } from 'lit-html';
import { ROL, ROLDIENST, DIENST, DIENSTEN, vast, type Rol } from '../spel/eenheden';
import type { Korps } from '../spel/korps';
import type { Inzet } from '../spel/meldingen';
import type { Incident } from '../spel/sim';
import { acc, uitgezet, vraag } from './account';
import { ic } from './icons';
import { korpsNu, zetKorps } from './korps';
import { SOORTEN, type SoortId } from './soorten';
import { samen, st, stuur, ververs } from './staat';
import { soortKeuze } from './zoekveld';

/** Eigen inzetvoorstellen: wat de knop Voorstel kiest per soort melding. Ze horen bij het korps en gelden ook in een lopende dienst. */
type Regel = [Rol, number];
const v = {
  open: false,
  soort: '' as SoortId | '',
  rij: [] as Regel[],
  anders: false,
  fout: '',
  goed: '',
  bezig: false,
  /** incident waarvoor je net iets vastlegde */ vast: '',
};
const ROLLEN = Object.keys(ROL) as Rol[],
  gewoon = (k: SoortId): Regel[] => (SOORTEN[k].inzet as Regel[]).map((x) => [...x]),
  eigen = (): Inzet => korpsNu()?.inzet ?? {};
function kies(k: SoortId): void {
  v.soort = k;
  v.rij = (eigen()[k] ?? gewoon(k)).map((x) => [...x] as Regel);
  v.anders = false;
  v.fout = v.goed = '';
  ververs();
}
export const voorstelOpen = (): boolean => v.open;
export function openVoorstel(k?: SoortId): void {
  v.open = true;
  v.soort = '';
  v.fout = v.goed = '';
  if (k) kies(k);
  ververs();
}
export const sluitVoorstel = (): void => {
  v.open = false;
  v.soort = '';
  ververs();
};
async function bewaar(k: SoortId, rij: Regel[] | null): Promise<boolean> {
  if (v.bezig) return false;
  const lijst: Inzet = { ...eigen() };
  if (rij?.length) lijst[k] = rij;
  else delete lijst[k];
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
const aantal = (n: number, r: Rol): string => `${n} keer ${ROL[r].toLowerCase()}`;
/** Wat je nu hebt gekozen, als regels voor een voorstel. */
export const uitKeuze = (i: Incident): Regel[] => {
  const m = new Map<Rol, number>();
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
  return html`<div class="vastleggen"><p>${mijn ? html`Dit is je eigen voorstel voor ${SOORTEN[k].naam.toLowerCase()}: ${mijn.map(([r, n]) => aantal(n, r)).join(', ')}.` : 'Wil je bij deze soort altijd iets anders sturen? Leg dan je eigen voorstel vast.'}</p>${v.fout ? html`<p class="fout" role="alert">${v.fout}</p>` : nothing}${v.vast === i.id ? html`<p class="goed" role="status">Vastgelegd. Dit stelt het spel voortaan voor.</p>` : nothing}<div class="actierij los">${
    nu.length
      ? html`<button class="knop" ?disabled=${v.bezig} @click=${() =>
          void bewaar(k, nu).then((ok) => {
            if (ok) {
              v.vast = i.id;
              ververs();
            }
          })}>Stuur voortaan wat ik nu koos</button>`
      : nothing
  }<button class="knop" @click=${() => openVoorstel(k)}>Pas mijn voorstel aan</button></div></div>`;
}
/** Alle soorten met een eigen voorstel, en het aanpassen van één soort. */
export function voorstelbewerken(): TemplateResult {
  const l = eigen(),
    k = v.soort,
    zet = (rij: Regel[]): void => {
      v.rij = rij;
      v.anders = true;
      v.goed = '';
      ververs();
    },
    heeft = new Set((korpsNu()?.wagens ?? []).map((w) => w.rol));
  return html`<div class="voorstel"><p>Kies een soort melding en bepaal zelf wat de knop Voorstel klaarzet. Je kiest daarna nog steeds zelf wie je alarmeert.</p>
    <label class="los">Soort melding${soortKeuze('voorstel', k || undefined, kies)}</label>
    ${
      k
        ? html`<h3>${SOORTEN[k].naam}</h3>${
            SOORTEN[k as SoortId] && 'bel' in SOORTEN[k as SoortId]
              ? html`<p>Hier hoeft geen eenheid heen. Je belt een instantie.</p>`
              : html`
      ${v.rij.map(([r, n], i) => html`<div class="rolrij"><span>${ROL[r]}${heeft.has(r) ? nothing : html`<small class="klein">Heb je nog niet</small>`}</span><button class="knop" aria-label="Eén ${ROL[r]} minder" @click=${() => zet(n > 1 ? v.rij.map((x, j) => (j === i ? [r, n - 1] : x)) : v.rij.filter((_, j) => j !== i))}>−</button><b>${n}</b><button class="knop" aria-label="Eén ${ROL[r]} meer" ?disabled=${n >= 9} @click=${() => zet(v.rij.map((x, j) => (j === i ? [r, n + 1] : x)))}>+</button></div>`)}${v.rij.length ? nothing : html`<p class="klein">Zonder voertuigen geldt het gewone voorstel weer.</p>`}
      <select aria-label="Voeg een voertuig toe" @change=${(e: Event) => {
        const s = e.target as HTMLSelectElement,
          r = s.value as Rol;
        s.value = '';
        if (r) zet([...v.rij, [r, 1]]);
      }}><option value="">Voeg een voertuig toe</option>${DIENSTEN.map((d) => html`<optgroup label=${DIENST[d]}>${ROLLEN.filter((r) => ROLDIENST[r] === d && !v.rij.some((x) => x[0] === r)).map((r) => html`<option value=${r}>${ROL[r]}</option>`)}</optgroup>`)}</select>
      <div class="actierij los"><button class="knop groen" ?disabled=${v.bezig || !v.anders} @click=${() =>
        void bewaar(k, v.rij).then((ok) => {
          if (ok) {
            kies(k);
            v.goed = v.rij.length && eigen()[k] ? 'Bewaard.' : 'Het gewone voorstel geldt weer.';
            ververs();
          }
        })}>Bewaar</button>${
        l[k]
          ? html`<button class="knop" ?disabled=${v.bezig} @click=${() =>
              void bewaar(k, null).then((ok) => {
                if (ok) {
                  kies(k);
                  v.goed = 'Het gewone voorstel geldt weer.';
                  ververs();
                }
              })}>Zet terug naar gewoon</button>`
          : nothing
      }</div>`
          }`
        : nothing
    }
    ${v.fout ? html`<p class="fout" role="alert">${v.fout}</p>` : nothing}${v.goed ? html`<p class="goed" role="status">${v.goed}</p>` : nothing}
    <h3>Door jou aangepast</h3>${Object.keys(l).length ? (Object.entries(l) as [SoortId, Regel[]][]).map(([q, rij]) => html`<button class="doerij" @click=${() => kies(q)}><span>${SOORTEN[q].naam}<small>${rij.map(([r, n]) => aantal(n, r)).join(', ')}</small></span>${ic.verder}</button>`) : html`<p class="klein">Nog niets. Overal geldt het gewone voorstel.</p>`}</div>`;
}
