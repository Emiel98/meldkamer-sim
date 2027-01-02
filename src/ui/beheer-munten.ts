import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import type { SpelerInfo } from '../spel/account';
import {
  ARTIKEL,
  ARTIKELEN,
  BETAALDIENST,
  heleMunten,
  munten,
  MUNTGROEP,
  MUNTSLEUTELS,
  MUNTVELD,
  MUNTVELDEN,
  naarWaarde,
  type Beurs,
  type Muntgroep,
  type Muntregels,
  type Muntveld,
} from '../spel/munten';
import { beheer, mag, LATENLOS } from './beheer';
import { doe, klik, regel } from './beheer-delen';
import { bijAf } from './munten';
import { vraagServer } from './net';
import { segment, ververs } from './staat';

/** Credits (in de code munten) in het beheer: aan of uit, wat ze kosten en opleveren, wat er in de winkel ligt, en credits geven aan één speler. */
type Tekst = { prijs: string; n: string; aan: boolean };
interface Vorm {
  aan: boolean;
  kopen: boolean;
  artikel: Record<string, Tekst>;
  pakket: { munten: string; euro: string }[];
  veld: Record<Muntveld, string>;
}
let f: Vorm | null = null;
/** Een prijs in cent typt het beheer in euro. */
const inEuro = (k: Muntveld): boolean => MUNTVELDEN[k].eenheid === 'cent',
  toonVeld = (k: Muntveld, x: number): string => (inEuro(k) ? (x / 100).toFixed(2).replace('.', ',') : String(x)),
  leesVeld = (k: Muntveld, t: string): number =>
    !t.trim() ? Number.NaN : inEuro(k) ? Math.round(Number(t.replace(',', '.')) * 100) : Number(t);
/** Onzin gaat als tekst mee, zodat de server het weigert en niet stil de gewone waarde pakt. */
const stuurVeld = (k: Muntveld, t: string): number | string => {
  const x = leesVeld(k, t);
  return Number.isFinite(x) ? x : 'leeg';
};
LATENLOS.push(() => {
  f = null;
});
const uitRegels = (r: Muntregels) => ({
  aan: r.aan,
  kopen: r.kopen,
  artikel: Object.fromEntries(
    ARTIKELEN.map((k) => [k, { ...r.artikel[k], prijs: String(r.artikel[k].prijs), n: String(r.artikel[k].n) }]),
  ) as Record<string, Tekst>,
  pakket: r.pakket.map((p) => ({ munten: String(p.munten), euro: (p.cent / 100).toFixed(2).replace('.', ',') })),
  veld: Object.fromEntries(MUNTSLEUTELS.map((k) => [k, toonVeld(k, r.veld[k])])) as Record<Muntveld, string>,
});
const veld = (naam: string, w: string, zet: (t: string) => void, geld = false): TemplateResult =>
  html`<label class="naamveld">${naam}<input inputmode=${geld ? 'decimal' : 'numeric'} maxlength="10" autocomplete="off" .value=${live(w)} @input=${(
    e: Event,
  ) => {
    zet((e.target as HTMLInputElement).value);
    ververs();
  }} /></label>`;
/** Een groep losse instellingen. De eerste schakelaar zet het hele deel aan of uit; uit verbergt de rest. */
function groep(g: Muntgroep, w: Vorm): TemplateResult {
  const l = Object.keys(MUNTVELD[g]) as Muntveld[],
    hoofd = MUNTVELDEN[l[0]].max === 1 ? l[0] : null,
    aan = !hoofd || w.veld[hoofd] === '1',
    vink = (k: Muntveld): TemplateResult =>
      html`<label class="vink"><input type="checkbox" .checked=${live(w.veld[k] === '1')} @change=${klik(() => {
        w.veld[k] = w.veld[k] === '1' ? '0' : '1';
      })} /><span>${MUNTVELDEN[k].naam}${MUNTVELDEN[k].uitleg ? html`<small>${MUNTVELDEN[k].uitleg}</small>` : nothing}</span></label>`;
  return html`<h3 class="in2">${MUNTGROEP[g].naam}</h3><div class="blok"><p>${MUNTGROEP[g].uitleg}</p>${hoofd ? vink(hoofd) : nothing}${
    aan
      ? html`${l.filter((k) => k !== hoofd && MUNTVELDEN[k].max === 1).map(vink)}<div class="tweevak">${l
          .filter((k) => MUNTVELDEN[k].max > 1)
          .map((k) => {
            const { naam, eenheid, min, max, gewoon } = MUNTVELDEN[k],
              x = leesVeld(k, w.veld[k]),
              fout = !Number.isInteger(x) || x < min || x > max;
            return html`<label class="naamveld">${naam}, in ${inEuro(k) ? 'euro' : eenheid}<input class=${fout ? 'mis' : ''} inputmode=${inEuro(k) ? 'decimal' : 'numeric'} maxlength="8" autocomplete="off" aria-invalid=${fout} .value=${live(w.veld[k])} @input=${(
              e: Event,
            ) => {
              w.veld[k] = (e.target as HTMLInputElement).value;
              ververs();
            }} />${fout ? html`<small>Kies ${toonVeld(k, min)} tot ${inEuro(k) ? toonVeld(k, max) : max.toLocaleString('nl-NL')}</small>` : x !== gewoon ? html`<small>Standaard ${inEuro(k) ? toonVeld(k, gewoon) : gewoon.toLocaleString('nl-NL')}</small>` : nothing}</label>`;
          })}</div>`
      : nothing
  }</div>`;
}
export function muntbeheer(): TemplateResult {
  const nu = uitRegels(heleMunten(beheer.regels.munten)),
    w = (f ??= structuredClone(nu)),
    anders = JSON.stringify(w) !== JSON.stringify(nu);
  return html`<section class="vak"><h2>Credits<span>${nu.aan ? 'Aan' : 'Uit'}</span></h2><div class="blok"><p>Een tweede soort geld, van de speler zelf. De speler verdient ze, en jij kunt ze geven bij Spelers, op de pagina van een speler. Hij ziet ze bij Overzicht, onder Geld.</p>${segment<number>(
    'Credits in het spel',
    [
      [1, 'Aan'],
      [0, 'Uit'],
    ],
    w.aan ? 1 : 0,
    (x) => {
      w.aan = !!x;
    },
  )}
    ${
      BETAALDIENST
        ? segment<number>(
            'Kopen voor echt geld',
            [
              [0, 'Uit'],
              [1, 'Aan'],
            ],
            w.kopen ? 1 : 0,
            (x) => {
              w.kopen = !!x;
            },
          )
        : html`<p class="hintje">Kopen voor echt geld staat uit. Dat kan pas als er een betaaldienst is aangesloten. De prijzen hieronder kun je al klaarzetten.</p>`
    }</div>
    ${(Object.keys(MUNTGROEP) as Muntgroep[]).map((q) => groep(q, w))}
    <h3 class="in2">In de winkel</h3>${ARTIKELEN.map((k) => {
      const x = w.artikel[k];
      return html`<div class="blok muntinstel"><label class="vink"><input type="checkbox" .checked=${live(x.aan)} @change=${klik(
        () => {
          x.aan = !x.aan;
        },
      )} /><span>${ARTIKEL[k].naam}${k === 'premium' && !beheer.regels.premium?.aan ? html`<small>Ligt er pas als het verschil met premium aan staat</small>` : nothing}</span></label>${naarWaarde(k) ? nothing : html`<div class="tweevak">${veld('Prijs in credits', x.prijs, (t) => (x.prijs = t))}${veld(`Hoeveel, in ${ARTIKEL[k].eenheid}`, x.n, (t) => (x.n = t))}</div>`}</div>`;
    })}
    <h3 class="in2">Pakketten voor echt geld</h3>${w.pakket.map((p, i) => html`<div class="blok muntinstel"><div class="tweevak">${veld(`Pakket ${i + 1}: credits`, p.munten, (t) => (p.munten = t))}${veld(`Pakket ${i + 1}: prijs in euro`, p.euro, (t) => (p.euro = t), true)}</div></div>`)}
    <div class="blok"><button class="knop groen groot" ?disabled=${!anders || beheer.bezig} @click=${() =>
      void regel({
        d: 'munten',
        munten: {
          ...w,
          veld: Object.fromEntries(MUNTSLEUTELS.map((k) => [k, stuurVeld(k, w.veld[k])])),
          pakket: w.pakket.map((p) => ({ munten: p.munten, cent: Math.round(Number(p.euro.replace(',', '.')) * 100) })),
        },
      }).then((ok) => {
        if (ok) {
          f = null;
          ververs();
        }
      })}>Bewaar credits</button></div></section>`;
}

/* ---------- Bij één speler ---------- */
const g = { wie: '', b: null as Beurs | null, n: '', reden: '' };
async function haal(s: string): Promise<void> {
  Object.assign(g, { wie: s, b: null, n: '', reden: '' });
  try {
    const r = await vraagServer<{ munten: Beurs }>('/api/beheer/speler', { sleutel: s, doe: 'beurs' });
    if (g.wie === s) g.b = r.munten;
  } catch {
    /* dan blijft het leeg */
  }
  ververs();
}
export function muntengeven(a: SpelerInfo): TemplateResult | typeof nothing {
  if (!mag('premium')) return nothing;
  if (g.wie !== a.sleutel) void haal(a.sleutel);
  const n = Math.round(Number(g.n)),
    goed = Number.isFinite(n) && n > 0;
  const stuur = (x: number): void =>
    void doe(async () => {
      const r = await vraagServer<{ munten: Beurs }>('/api/beheer/speler', {
        sleutel: a.sleutel,
        doe: 'munten',
        aantal: x,
        tekst: g.reden,
      });
      Object.assign(g, { b: r.munten, n: '', reden: '' });
      return `${a.naam} heeft nu ${munten(r.munten.saldo)}.`;
    });
  return html`<section class="vak"><h2>Credits<span>${g.b ? munten(g.b.saldo) : ''}</span></h2><div class="blok">${beheer.regels.munten?.aan ? nothing : html`<p>Credits staan nu uit. De speler ziet ze pas als je ze bij Premium aanzet.</p>`}<div class="tweevak">${veld('Aantal', g.n, (t) => (g.n = t))}<label class="naamveld">Waarom? (ziet de speler)<input maxlength="60" autocomplete="off" .value=${live(g.reden)} @input=${(
    e: Event,
  ) => {
    g.reden = (e.target as HTMLInputElement).value;
    ververs();
  }} /></label></div><div class="opdrachten"><button class="knop groen" ?disabled=${beheer.bezig || !goed} @click=${() => stuur(n)}>Geef credits</button><button class="knop" ?disabled=${beheer.bezig || !goed || (g.b?.saldo ?? 0) < n} @click=${() => stuur(-n)}>Haal credits weg</button></div></div>${(g.b?.log ?? []).slice(0, 20).map((x) => html`<div class="doerij"><span>${x.wat}<small>${new Date(x.t).toLocaleString('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</small></span><em class=${x.b > 0 ? 'plus' : ''}>${bijAf(x.b)}</em></div>`)}</section>`;
}
