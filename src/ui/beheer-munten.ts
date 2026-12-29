import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import type { SpelerInfo } from '../spel/account';
import { ARTIKEL, ARTIKELEN, BETAALDIENST, heleMunten, munten, type Beurs, type Muntregels } from '../spel/munten';
import { beheer, mag, LATENLOS } from './beheer';
import { doe, klik, regel } from './beheer-delen';
import { vraagServer } from './net';
import { segment, ververs } from './staat';

/** Munten in het beheer: aan of uit, wat er in de winkel ligt, en munten geven aan één speler. */
type Tekst = { prijs: string; n: string; aan: boolean };
let f: {
  aan: boolean;
  kopen: boolean;
  artikel: Record<string, Tekst>;
  pakket: { munten: string; euro: string }[];
} | null = null;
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
});
const veld = (naam: string, w: string, zet: (t: string) => void, geld = false): TemplateResult =>
  html`<label class="naamveld">${naam}<input inputmode=${geld ? 'decimal' : 'numeric'} maxlength="10" autocomplete="off" .value=${live(w)} @input=${(
    e: Event,
  ) => {
    zet((e.target as HTMLInputElement).value);
    ververs();
  }} /></label>`;
export function muntbeheer(): TemplateResult {
  const nu = uitRegels(heleMunten(beheer.regels.munten)),
    w = (f ??= structuredClone(nu)),
    anders = JSON.stringify(w) !== JSON.stringify(nu);
  return html`<section class="vak"><h2>Munten<span>${nu.aan ? 'Aan' : 'Uit'}</span></h2><div class="blok"><p>Een tweede soort geld, van de speler zelf. Jij geeft munten bij Spelers, op de pagina van een speler. De speler ziet ze bij Voortgang.</p>${segment<number>(
    'Munten in het spel',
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
    <h3 class="in2">In de winkel</h3>${ARTIKELEN.map((k) => {
      const x = w.artikel[k];
      return html`<div class="blok muntinstel"><label class="vink"><input type="checkbox" .checked=${live(x.aan)} @change=${klik(
        () => {
          x.aan = !x.aan;
        },
      )} /><span>${ARTIKEL[k].naam}${k === 'premium' && !beheer.regels.premium?.aan ? html`<small>Ligt er pas als het verschil met premium aan staat</small>` : nothing}</span></label><div class="tweevak">${veld('Prijs in munten', x.prijs, (t) => (x.prijs = t))}${veld(`Hoeveel, in ${ARTIKEL[k].eenheid}`, x.n, (t) => (x.n = t))}</div></div>`;
    })}
    <h3 class="in2">Pakketten voor echt geld</h3>${w.pakket.map((p, i) => html`<div class="blok muntinstel"><div class="tweevak">${veld(`Pakket ${i + 1}: munten`, p.munten, (t) => (p.munten = t))}${veld(`Pakket ${i + 1}: prijs in euro`, p.euro, (t) => (p.euro = t), true)}</div></div>`)}
    <div class="blok"><button class="knop groen groot" ?disabled=${!anders || beheer.bezig} @click=${() =>
      void regel({
        d: 'munten',
        munten: {
          ...w,
          pakket: w.pakket.map((p) => ({ munten: p.munten, cent: Math.round(Number(p.euro.replace(',', '.')) * 100) })),
        },
      }).then((ok) => {
        if (ok) {
          f = null;
          ververs();
        }
      })}>Bewaar munten</button></div></section>`;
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
  return html`<section class="vak"><h2>Munten<span>${g.b ? munten(g.b.saldo) : ''}</span></h2><div class="blok">${beheer.regels.munten?.aan ? nothing : html`<p>Munten staan nu uit. De speler ziet ze pas als je ze bij Premium aanzet.</p>`}<div class="tweevak">${veld('Aantal', g.n, (t) => (g.n = t))}<label class="naamveld">Waarom? (ziet de speler)<input maxlength="60" autocomplete="off" .value=${live(g.reden)} @input=${(
    e: Event,
  ) => {
    g.reden = (e.target as HTMLInputElement).value;
    ververs();
  }} /></label></div><div class="opdrachten"><button class="knop groen" ?disabled=${beheer.bezig || !goed} @click=${() => stuur(n)}>Geef munten</button><button class="knop" ?disabled=${beheer.bezig || !goed || (g.b?.saldo ?? 0) < n} @click=${() => stuur(-n)}>Haal munten weg</button></div></div>${(g.b?.log ?? []).slice(0, 20).map((x) => html`<div class="doerij"><span>${x.wat}<small>${new Date(x.t).toLocaleString('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</small></span><em class=${x.b > 0 ? 'plus' : ''}>${x.b > 0 ? '+' : '−'}${Math.abs(x.b).toLocaleString('nl-NL')}</em></div>`)}</section>`;
}
