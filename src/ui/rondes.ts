import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { SURVROLLEN } from '../spel/bijzonder';
import { vast } from '../spel/eenheden';
import { afstandM, plek, type LL } from '../spel/gebied';
import type { Korps } from '../spel/korps';
import { halte, haltes, keurRondes, MAXPUNTEN, MAXRONDES, type Ronde } from '../spel/ronde';
import type { Spel } from '../spel/sim';
import { acc, uitgezet, vraag } from './account';
import { ic } from './icons';
import type { Kaart } from './kaart';
import { routes } from './net';
import { zetKorps } from './korps';
import { samen, st, stuur, vanMij, ververs } from './staat';

/** Eigen surveillanceroutes op de kaart: tekenen, bewaren en een eenheid erheen sturen. */
export const rondes = {
  open: false,
  /** de route die je nu tekent */ nieuw: null as Ronde | null,
  /** de route die je bekijkt */ zie: '',
  fout: '',
  bezig: false,
};
let naarBeeld = false,
  /** telt op als een versleept punt terug moet */ terug = 0;
const GEENSTRAAT = 'Dit ligt buiten je gebied. Tik dichter bij een plaats waar je rijdt.';
export const openRondes = (): void => {
  rondes.open = !rondes.open;
  rondes.nieuw = null;
  rondes.fout = '';
  ververs();
};
/** De routes die in het gebied van deze dienst liggen. */
export const rondesHier = (x: Spel): Ronde[] => (x.rondes ?? []).filter((r) => haltes(r).length);

function tik(ll: LL): void {
  const r = rondes.nieuw;
  if (!r) return;
  rondes.fout = '';
  if (!halte(ll)) rondes.fout = GEENSTRAAT;
  else if (r.punten.length >= MAXPUNTEN) rondes.fout = `Een route heeft hooguit ${MAXPUNTEN} punten.`;
  else if (!r.punten.length || afstandM(r.punten.at(-1)!, ll) > 15) r.punten.push(ll);
  ververs();
}
function sleep(n: number, ll: LL): void {
  const r = rondes.nieuw;
  if (!r?.punten[n]) return;
  rondes.fout = halte(ll) ? '' : GEENSTRAAT;
  // Een nieuwe lijst, zodat het punt ook terugspringt als het daar niet kan.
  r.punten = r.punten.map((p, i) => (i === n && !rondes.fout ? ll : ([...p] as LL)));
  if (rondes.fout) terug++;
  ververs();
}
/** De weg van punt naar punt, met als laatste die terug naar het begin. Zolang een stuk nog niet bekend is, een rechte lijn. */
function lijnen(r: Ronde, tekent: boolean): { l: LL[]; weg: boolean }[] {
  const p = r.punten;
  if (p.length < 2) return [];
  return p.map((a, i) => {
    const j = (i + 1) % p.length,
      b = p[j],
      van = halte(a),
      naar = halte(b),
      rt = van && naar && van !== naar ? routes(van, naar) : null;
    if (!rt) return { l: [a, b], weg: false };
    // Getikt in een weiland of op een dak: dan schuift het punt naar de weg ernaast.
    if (tekent)
      for (const [n, q] of [
        [i, rt.punten[0]],
        [j, rt.punten[rt.punten.length - 1]],
      ] as [number, LL][])
        if (p[n] === (n === i ? a : b) && afstandM(p[n], q) > 40 && halte(q)) p[n] = [q[0], q[1]];
    return { l: rt.punten, weg: true };
  });
}
/** Zet de route op de grote kaart. Loopt mee met elke tekening van de kaart. */
export function rondeOpKaart(k: Kaart): void {
  const nu = rondes.open ? (rondes.nieuw ?? st.s?.rondes?.find((r) => r.id === rondes.zie)) : undefined,
    punten = nu?.punten ?? [];
  const tekent = rondes.open && !!rondes.nieuw;
  k.opTik = tekent ? tik : null;
  k.opSleep = tekent ? sleep : null;
  const l = nu ? lijnen(nu, tekent) : [];
  k.ronde(punten, l, tekent, terug);
  if (naarBeeld && punten.length) {
    naarBeeld = false;
    k.omvat(punten);
  }
}
async function bewaar(lijst: Ronde[]): Promise<boolean> {
  const l = keurRondes(lijst);
  rondes.fout = '';
  if ('fout' in l) {
    rondes.fout = l.fout;
    ververs();
    return false;
  }
  // In je eigen dienst blijven ze ook voor de volgende keer bewaard.
  if (st.s?.loon && samen.baas && acc.info?.korps) {
    rondes.bezig = true;
    ververs();
    try {
      zetKorps((await vraag<{ korps: Korps }>('/api/account/korps', { actie: { d: 'rondes', lijst: l } })).korps);
    } catch (e) {
      if (!uitgezet(e)) rondes.fout = e instanceof Error ? e.message : 'Dit lukt nu even niet.';
    }
    rondes.bezig = false;
    if (rondes.fout) {
      ververs();
      return false;
    }
  }
  stuur({ d: 'rondes', lijst: l });
  ververs();
  return true;
}
const straten = (r: Ronde): string =>
  haltes(r)
    .map((id) => plek(id).straat)
    .filter((x, i, l) => x !== l[i - 1])
    .join(', ');

export function rondevak(x: Spel | null): TemplateResult | typeof nothing {
  if (!rondes.open || !x) return nothing;
  const nu = rondes.nieuw,
    alle = x.rondes ?? [],
    l = rondesHier(x),
    fout = rondes.fout ? html`<p class="fout" role="alert">${rondes.fout}</p>` : nothing;
  if (nu)
    return html`<div class="dekvak rondevak tekent" role="region" aria-label="Route tekenen">${nu.punten.length ? nothing : html`<p><b>Tik op de kaart</b> voor elk punt van de route. De politie rijdt ze op volgorde en gaat dan terug naar 1.</p>`}
      <label class="naamveld">Naam<input maxlength="30" autocomplete="off" .value=${live(nu.naam)} @input=${(
        e: Event,
      ) => {
        nu.naam = (e.target as HTMLInputElement).value;
      }} /></label>
      ${nu.punten.length ? html`<p class="klein">${nu.punten.length} ${nu.punten.length === 1 ? 'punt' : 'punten'}. ${straten(nu)}${nu.punten.length > 1 ? '. De stippellijn is de weg terug naar 1. Sleep een punt om het te verplaatsen' : ''}.</p>` : nothing}${fout}
      <div class="opdrachten"><button class="knop groen" ?disabled=${nu.punten.length < 2 || rondes.bezig} @click=${() =>
        void bewaar(alle.some((r) => r.id === nu.id) ? alle.map((r) => (r.id === nu.id ? nu : r)) : [...alle, nu]).then(
          (ok) => {
            if (!ok) return;
            rondes.zie = nu.id;
            rondes.nieuw = null;
            ververs();
          },
        )}>Bewaar route</button><button class="knop" ?disabled=${!nu.punten.length} @click=${() => {
        nu.punten.pop();
        ververs();
      }}>Punt weg</button><button class="knop" @click=${() => {
        rondes.nieuw = null;
        rondes.fout = '';
        ververs();
      }}>Stop</button></div></div>`;
  return html`<div class="dekvak rondevak" role="region" aria-label="Surveillanceroutes"><b>Surveillanceroutes</b>${
    l.length
      ? l.map((r) => {
          const rijdt = x.eenheden.filter((e) => e.ronde === r.id).map((e) => e.id),
            vrij = x.eenheden.filter(
              (e) =>
                vanMij(x, e.id) &&
                SURVROLLEN.includes(vast(e.id).rol) &&
                e.status !== 'BD' &&
                e.ronde !== r.id &&
                !e.incident,
            );
          return html`<div class="ronde"><button class="knop ${rondes.zie === r.id ? 'aan' : ''}" aria-pressed=${rondes.zie === r.id} @click=${() => {
            rondes.zie = rondes.zie === r.id ? '' : r.id;
            naarBeeld = !!rondes.zie;
            ververs();
          }}>${r.naam}</button><p>${rijdt.length ? `Rijdt nu: ${rijdt.join(', ')}.` : 'Rijdt nu niemand.'}</p>${
            rondes.zie === r.id
              ? html`<label class="naamveld">Stuur een eenheid<select .value=${live('')} @change=${(e: Event) => {
                  const id = (e.target as HTMLSelectElement).value;
                  if (id) stuur({ d: 'surveilleer', eenheid: id, aan: true, ronde: r.id });
                }}><option value="">${vrij.length ? 'Kies een eenheid' : 'Niemand vrij'}</option>${vrij.map((e) => html`<option value=${e.id}>${e.id}</option>`)}</select></label><div class="opdrachten">${rijdt.filter((id) => vanMij(x, id)).map((id) => html`<button class="knop" @click=${() => stuur({ d: 'surveilleer', eenheid: id, aan: false })}>Stop ${id}</button>`)}<button class="knop" @click=${() => {
                  rondes.nieuw = { ...r, punten: r.punten.map((p): LL => [...p]) };
                  rondes.fout = '';
                  ververs();
                }}>Pas aan</button><button class="knop" ?disabled=${rondes.bezig} @click=${() => void bewaar(alle.filter((q) => q.id !== r.id))}>Verwijder route</button></div>`
              : nothing
          }</div>`;
        })
      : html`<p>Je hebt hier nog geen route. Teken er een, dan rijdt de politie die steeds opnieuw.</p>`
  }${alle.length > l.length ? html`<p class="klein">${alle.length - l.length} ${alle.length - l.length === 1 ? 'route ligt' : 'routes liggen'} in een ander gebied.</p>` : nothing}${fout}
    <div class="opdrachten"><button class="knop groen" ?disabled=${alle.length >= MAXRONDES} @click=${() => {
      let n = alle.length + 1;
      while (alle.some((r) => r.naam === `Route ${n}`)) n++;
      rondes.nieuw = { id: `r${Date.now().toString(36)}`, naam: `Route ${n}`, punten: [] };
      rondes.fout = '';
      ververs();
    }}>${ic.plus} Teken een route</button></div></div>`;
}
