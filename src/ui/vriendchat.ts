import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { WAARTEKST, type Vriendbeeld } from '../spel/vrienden';
import { MAXPRAATREGEL, type Praat, type Praatregel } from '../spel/vriendchat';
import { ic } from './icons';
import { isBijSamen, naarSamen } from './korps';
import { st, ui, ververs } from './staat';
import { praatActie, vriendenNu } from './vrienden';

/** Losse berichten tussen vrienden: het gesprek zelf, op het beginscherm en tijdens een dienst. */
const p = {
  /** met wie je gesprek openstaat */ s: '',
  /** staat er pas als de server het stuurde */ l: null as Praatregel[] | null,
  /** wat je typte, per vriend */ typt: {} as Record<string, string>,
};
/** Staat het gesprek met deze vriend nu voor je? */
const inBeeld = (s: string): boolean =>
  p.s === s && document.visibilityState === 'visible' && (st.s ? ui.venster === 'samen' : isBijSamen());
/** Het nieuwste bericht staat onderaan, dus daar begint het. */
const onderin = (): void => {
  requestAnimationFrame(() => {
    const e = document.getElementById('vriendchat');
    if (e) e.scrollTop = e.scrollHeight;
  });
};
const haal = (s: string): void => {
  void praatActie({ d: 'lees', s }).then(onderin);
};
/** Opent het gesprek met een vriend, ook vanaf een bericht op je telefoon of tijdens een dienst. */
export function toonPraat(s: string): void {
  if (p.s !== s) p.l = null;
  p.s = s;
  if (ui.vriend?.wat === 'praat') ui.vriend = null;
  if (st.s) ui.venster = 'samen';
  else naarSamen();
  ververs();
  haal(s);
}
const sluitPraat = (): void => {
  p.s = '';
  p.l = null;
  ververs();
};
/** Er kwam een nieuwe lijst met vrienden binnen, misschien met een gesprek erbij. */
export function praatKreeg(r: Vriendbeeld): void {
  const praat: Praat | undefined = r.praat;
  // Een trager antwoord mag een nieuwer bericht niet weghalen.
  if (praat && praat.s === p.s && (praat.l.at(-1)?.t ?? 0) >= (p.l?.at(-1)?.t ?? 0)) p.l = praat.l;
  if (p.s && !r.l.some((x) => x.s === p.s)) sluitPraat();
  else if (!praat && p.s && r.nieuw?.[p.s] && inBeeld(p.s)) haal(p.s);
}
/** Een vriend schreef je net. Staat dat gesprek al voor je, dan komt er geen balk. */
export function praatSein(s: string, van: string): void {
  if (!inBeeld(s) && (!ui.vriend || ui.vriend.wat === 'praat' || ui.vriend.wat === 'ja'))
    ui.vriend = { van, wat: 'praat', s };
}
export const praatNieuw = (): number => Object.values(vriendenNu()?.nieuw ?? {}).reduce((a, b) => a + b, 0);
export function praatknop(s: string, naam: string): TemplateResult {
  const n = vriendenNu()?.nieuw?.[s] ?? 0;
  return html`<button class="knop ${n ? 'groen' : ''}" aria-label=${n ? `Chat met ${naam}, ${n} nieuw` : `Chat met ${naam}`} @click=${() => toonPraat(s)}>${n ? `${n} nieuw` : 'Chat'}</button>`;
}
const wanneer = (t: number): string => {
  const d = new Date(t),
    tijd = d.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
  return d.toDateString() === new Date().toDateString()
    ? tijd
    : `${d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })} ${tijd}`;
};
/** Het gesprek dat openstaat, of `null`. */
export function praatvak(bezig: boolean, uitleg: TemplateResult): TemplateResult | null {
  const v = vriendenNu()?.l.find((x) => x.s === p.s);
  if (!v) return null;
  const typt = p.typt[v.s] ?? '',
    l = p.l;
  return html`<section class="mee vrienden praat"><div class="praatkop"><button class="knop" aria-label="Terug naar je vrienden" title="Terug" @click=${sluitPraat}>${ic.terug}</button><h2>${v.naam}</h2><small>${WAARTEKST[v.waar]}</small></div>${uitleg}
    <div class="teamchat" id="vriendchat" role="log" aria-label="Gesprek met ${v.naam}">${l?.length ? nothing : html`<p class="klein">${l ? 'Nog geen berichten.' : 'Berichten ophalen.'}</p>`}${(
      l ?? []
    ).map(
      (r) =>
        html`<div class=${r.ik ? 'j' : ''}><small><b>${r.ik ? 'Jij' : v.naam}</b> ${wanneer(r.t)}</small><p>${r.x}</p></div>`,
    )}</div>
    <form class="zeg" @submit=${(e: Event) => {
      e.preventDefault();
      const tekst = typt.trim();
      if (tekst)
        void praatActie({ d: 'zeg', s: v.s, tekst }).then((ok) => {
          if (ok) delete p.typt[v.s];
          ververs();
          onderin();
        });
    }}><label class="wis" for="vriendregel">Bericht aan ${v.naam}</label><input id="vriendregel" autocomplete="off" maxlength=${MAXPRAATREGEL} placeholder="Bericht aan ${v.naam}" .value=${live(typt)} @input=${(
      e: Event,
    ) => {
      p.typt[v.s] = (e.target as HTMLInputElement).value;
      ververs();
    }} /><button class="knop" ?disabled=${bezig || !typt.trim()}>Stuur</button></form><p class="klein">Alleen jullie tweeën zien dit. Haal je ${v.naam} weg als vriend, dan is het gesprek bij jullie allebei weg.</p></section>`;
}
