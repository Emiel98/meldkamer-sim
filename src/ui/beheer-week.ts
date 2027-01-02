import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { euro } from '../spel/korps';
import {
  MAXWEEKEIGEN,
  opdrachtTekst,
  STANDAARDWEEK,
  VASTEWEEK,
  WEEKCIJFERS,
  WEEKSOORT,
  WEEKSOORTEN,
  type Opdracht,
  type Weeksoort,
} from '../spel/opdrachten';
import { beheer, LATENLOS } from './beheer';
import { eerst, klik, melding, regel, zeker } from './beheer-delen';
import { ic } from './icons';
import { segment, ververs } from './staat';

/** Weekopdrachten in het beheer: hoeveel het spel er kiest, wat ze opleveren, en zelf een opdracht maken. */
let f: { aan: boolean; vanzelf: number; maal: string } | null = null,
  bij: { tel: Weeksoort; n: string; min: number; geld: string } | null = null,
  lijst = false;
LATENLOS.push(() => {
  f = null;
});
const veld = (naam: string, w: string, zet: (t: string) => void): TemplateResult =>
  html`<label class="naamveld">${naam}<input inputmode="numeric" maxlength="8" autocomplete="off" .value=${live(w)} @input=${(
    e: Event,
  ) => {
    zet((e.target as HTMLInputElement).value);
    ververs();
  }} /></label>`;
export function weekopdrachten(): TemplateResult {
  const nu = beheer.regels.week ?? STANDAARDWEEK,
    w = (f ??= { aan: nu.aan, vanzelf: nu.vanzelf, maal: String(nu.maal) }),
    anders = w.aan !== nu.aan || w.vanzelf !== nu.vanzelf || w.maal !== String(nu.maal),
    o = bij;
  const proef = o && { id: '', tel: o.tel, n: Number(o.n) || 0, min: o.min, geld: Number(o.geld) || 0 };
  return html`<div class="tabkop"><h2>Weekopdrachten</h2>${
    o
      ? html`<button class="knop" @click=${klik(() => {
          bij = null;
          beheer.fout = '';
        })}>Toch niet</button>`
      : nothing
  }</div>${melding()}<p class="in0">Elke week krijgen spelers een paar doelen, met geld als ze die halen. Ze beginnen op maandag opnieuw. Iedereen krijgt dezelfde, behalve als hij er de voertuigen niet voor heeft.</p>
    ${
      o && proef
        ? html`<section class="vak"><h2>Nieuwe opdracht</h2><div class="blok"><label class="naamveld">Waar gaat het over?<select @change=${(
            e: Event,
          ) => {
            o.tel = (e.target as HTMLSelectElement).value as Weeksoort;
            ververs();
          }}>${WEEKSOORTEN.map((k) => html`<option value=${k} ?selected=${k === o.tel}>${WEEKSOORT[k].naam}</option>`)}</select></label><div class="tweevak">${veld(
            'Hoe vaak',
            o.n,
            (t) => {
              o.n = t;
            },
          )}${veld('Beloning in euro', o.geld, (t) => {
            o.geld = t;
          })}</div>${segment(
            'Vanaf welk cijfer telt het?',
            WEEKCIJFERS.map((c): [number, string] => [c, c.toLocaleString('nl-NL')]),
            o.min,
            (x) => {
              o.min = x;
            },
          )}
      <p class="mededeling">${proef.n ? `${opdrachtTekst(proef)}. Beloning ${euro(proef.geld)}.` : 'Vul in hoe vaak.'}</p><button class="knop groen groot" ?disabled=${beheer.bezig || !proef.n || !proef.geld} @click=${() =>
        void regel({ d: 'weekeigen', opdracht: proef }).then((ok) => {
          if (ok) {
            bij = null;
            ververs();
          }
        })}>Zet erbij</button></div></section>`
        : nothing
    }
    <section class="vak"><h2>Van jou<span>${nu.eigen.length} van ${MAXWEEKEIGEN}</span></h2>${nu.eigen.map((x: Opdracht) => html`<div class="spelerrij"><div><b>${opdrachtTekst(x)}</b><small>${euro(x.geld)}. Komt elke week terug tot je hem weghaalt</small></div><span></span><button class="knop ${zeker(x.id) ? 'rood' : ''}" ?disabled=${beheer.bezig} @click=${eerst(x.id, () => void regel({ d: 'weekweg', id: x.id }))}>${zeker(x.id) ? 'Zeker?' : 'Haal weg'}</button></div>`)}${nu.eigen.length ? nothing : html`<p class="leeg">Je hebt zelf nog geen opdracht gemaakt.</p>`}${
      o || nu.eigen.length >= MAXWEEKEIGEN
        ? nothing
        : html`<button class="doerij" @click=${klik(() => {
            bij = { tel: 'brand', n: '5', min: 8, geld: '3000' };
            beheer.fout = beheer.goed = '';
          })}>${ic.plus} Maak een opdracht${ic.verder}</button>`
    }</section>
    <section class="vak"><h2>Van het spel</h2><div class="blok">${segment<number>(
      'Weekopdrachten',
      [
        [1, 'Aan'],
        [0, 'Uit'],
      ],
      w.aan ? 1 : 0,
      (x) => {
        w.aan = !!x;
      },
    )}${segment<number>(
      'Hoeveel kiest het spel er per week?',
      [0, 1, 2, 3, 4, 5, 6].map((n): [number, string] => [n, String(n)]),
      w.vanzelf,
      (x) => {
        w.vanzelf = x;
      },
    )}${veld('Beloning, in procent van de gewone beloning', w.maal, (t) => {
      w.maal = t;
    })}<button class="knop groen groot" ?disabled=${beheer.bezig || !anders} @click=${() =>
      void regel({ d: 'week', aan: w.aan, vanzelf: w.vanzelf, maal: Number(w.maal) }).then((ok) => {
        if (ok) {
          f = null;
          ververs();
        }
      })}>Bewaar</button></div>
      <button class="doerij" aria-expanded=${lijst} @click=${klik(() => {
        lijst = !lijst;
      })}>${lijst ? 'Verberg waar het spel uit kiest' : `Bekijk de ${VASTEWEEK.length} opdrachten waar het spel uit kiest`}${ic.verder}</button>${lijst ? VASTEWEEK.map((x) => html`<div class="doerij"><span>${opdrachtTekst(x)}<small>${euro(Math.round((x.geld * nu.maal) / 100))}</small></span></div>`) : nothing}</section>`;
}
