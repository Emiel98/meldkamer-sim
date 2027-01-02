import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { type Link, MAXLINKS } from '../spel/links';
import { beheer, LATENLOS } from './beheer';
import { klik, regel } from './beheer-delen';
import { ic } from './icons';
import { ververs } from './staat';

/** Links naar buiten, zoals een Discord. Ze staan op het beginscherm en bovenin bij wie is ingelogd. */
let l: Link[] | null = null;
LATENLOS.push(() => {
  l = null;
});
const nu = (): Link[] => (l ??= (beheer.regels.links ?? []).map((x) => ({ ...x })));
const veld = (x: Link, k: keyof Link, naam: string, voor: string, max: number): TemplateResult =>
  html`<label class="naamveld">${naam}<input inputmode=${k === 'url' ? 'url' : 'text'} autocomplete="off" spellcheck="false" maxlength=${max} placeholder=${voor} .value=${live(x[k])} @input=${(
    e: Event,
  ) => {
    x[k] = (e.target as HTMLInputElement).value;
    ververs();
  }} /></label>`;
export function linkbeheer(): TemplateResult {
  const w = nu(),
    anders = JSON.stringify(w) !== JSON.stringify(beheer.regels.links ?? []),
    vol = w.every((x) => x.naam.trim().length > 1 && x.url.trim());
  return html`<section class="vak"><h2>Links voor spelers<span>${w.length} van ${MAXLINKS}</span></h2><p class="in2">Ze staan op het beginscherm, ook voor wie nog niet is ingelogd, en bovenin bij het korps. Een link naar Discord krijgt vanzelf een spraakwolk.</p>${w.map(
    (x, i) =>
      html`<div class="blok linkinstel">${veld(x, 'naam', 'Naam op de knop', 'Discord', 24)}${veld(x, 'url', 'Adres', 'https://discord.gg/...', 300)}<button class="knop" aria-label="Haal ${x.naam || 'deze link'} weg" @click=${klik(
        () => {
          l = w.filter((_, j) => j !== i);
        },
      )}>Haal weg</button></div>`,
  )}${
    w.length < MAXLINKS
      ? html`<button class="doerij" @click=${klik(() => {
          w.push({ naam: w.length ? '' : 'Discord', url: '' });
        })}><span>Voeg een link toe</span>${ic.plus}</button>`
      : nothing
  }${
    anders
      ? html`<div class="blok"><div class="actierij los"><button class="knop groen" ?disabled=${beheer.bezig || !vol} @click=${() =>
          void regel({ d: 'links', links: w }).then((ok) => {
            if (ok) l = null;
            ververs();
          })}>Bewaar</button><button class="knop" @click=${klik(() => {
          l = null;
          beheer.fout = '';
        })}>Toch niet</button></div></div>`
      : nothing
  }</section>`;
}
