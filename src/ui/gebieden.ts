import { html, nothing, type TemplateResult } from 'lit-html';
import { SAMEN } from '../spel/gebieden';
import {
  euro,
  magSamen,
  meldkamersVan,
  mkPrijs,
  waaromNiet,
  werktIn,
  type Korps,
  type KorpsActie,
} from '../spel/korps';
import type { Nederland } from '../spel/nederland';
import { gebiedRegels } from '../spel/regels';
import { ic } from './icons';
import { ververs } from './staat';

/* Een meldkamer erbij kopen op de kaart, en kiezen waar je dienst doet. */
export const mkNaam = (n: Nederland, mk: number): string => (mk === SAMEN ? 'Alle meldkamers' : n.mk[mk].naam);
/** Zoals het onder de naam van je korps staat. */
export function mkRegel(k: Korps, n: Nederland): string {
  const l = meldkamersVan(k).map((i) => n.mk[i].naam);
  return l.length === 1 ? `Meldkamer ${l[0]}` : `Meldkamers ${l.slice(0, -1).join(', ')} en ${l[l.length - 1]}`;
}
/** Alleen tonen als er iets te kopen valt, of als je er al een kocht. */
export const magKopen = (k: Korps): boolean => teKoop(k) || !!k.extra?.length;
export const teKoop = (k: Korps): boolean => gebiedRegels().aan || !!k.gratis.mk;

/** Alle meldkamers, met wat ze kosten. */
export function mkLijst(k: Korps, n: Nederland, kies: (mk: number) => void): TemplateResult {
  const mijn = meldkamersVan(k),
    volgorde = [...mijn, ...n.mk.map((_, i) => i).filter((i) => !mijn.includes(i))];
  return html`${volgorde.map((i) => {
    const nee = waaromNiet(k, i),
      kan = !gebiedRegels().dicht.includes(i) && teKoop(k);
    return html`<button class="doerij" @click=${() => kies(i)}><span>${n.mk[i].naam}<small>${mijn.includes(i) ? 'Van jou' : kan ? nee || `In ${n.mk[i].plaats}` : 'Niet te koop'}</small></span>${mijn.includes(i) || !kan ? ic.verder : html`<em>${mkPrijs(k, i) ? euro(mkPrijs(k, i)) : 'Gratis'}</em>`}</button>`;
  })}`;
}
const keus = { mk: -1, plaats: -1 };
const aantal = (n: number, een: string, meer: string): string => `${n} ${n === 1 ? een : meer}`;
/** Wat je krijgt, in gewone woorden. */
export function watKrijgJe(): string[] {
  const g = gebiedRegels(),
    posten = [
      g.posten.po ? aantal(g.posten.po, 'politiebureau', 'politiebureaus') : '',
      g.posten.br ? aantal(g.posten.br, 'kazerne', 'kazernes') : '',
      g.posten.am ? aantal(g.posten.am, 'ambulancepost', 'ambulanceposten') : '',
    ].filter(Boolean),
    mensen = g.mensen.po + g.mensen.br + g.mensen.am,
    plek = [
      g.plekposten ? aantal(g.plekposten, 'post', 'posten') : '',
      g.plekwagens ? aantal(g.plekwagens, 'voertuig', 'voertuigen') : '',
    ].filter(Boolean);
  return [
    'Je mag posten openen in dit hele gebied',
    ...(posten.length ? [`Gratis erbij: ${posten.join(', ')}`] : []),
    ...(g.wagens ? [`${aantal(g.wagens, 'voertuig', 'voertuigen')} naar keuze gratis`] : []),
    ...(mensen ? [`${aantal(mensen, 'persoon', 'mensen')} gratis aannemen`] : []),
    ...(plek.length ? [`Plek voor ${plek.join(' en ')} extra in je korps`] : []),
  ];
}
/** Het vak bij een meldkamer op de kaart: van jou, te koop, of waarom het niet kan. */
export function koopvak(
  k: Korps,
  n: Nederland,
  mk: number,
  bezig: boolean,
  stuur: (a: KorpsActie, goed: string) => void,
): TemplateResult | typeof nothing {
  if (meldkamersVan(k).includes(mk))
    return html`<p class="goed">${k.extra?.length ? 'Deze meldkamer is van jou.' : 'Hier werk jij.'}</p>`;
  if (!teKoop(k)) return nothing;
  const nee = waaromNiet(k, mk),
    prijs = mkPrijs(k, mk);
  if (gebiedRegels().dicht.includes(mk)) return html`<p>${nee}</p>`;
  const steden = n.plaats
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => n.mk[mk].regios.includes(p.regio))
    .sort((a, b) => b.p.inwoners - a.p.inwoners)
    .slice(0, 80);
  if (keus.mk !== mk) Object.assign(keus, { mk, plaats: steden[0].i });
  const opNaam = [...steden].sort((a, b) => a.p.naam.localeCompare(b.p.naam)),
    tekort = prijs - k.geld;
  return html`<ul class="krijg">${watKrijgJe().map((t) => html`<li>${ic.ok}<span>${t}</span></li>`)}</ul>${
    nee
      ? html`<p class="mkprijs">Kost ${euro(prijs)}</p><p class="hint">${nee}</p>`
      : html`<label class="naamveld">Waar begin je?<select @change=${(e: Event) => {
          keus.plaats = Number((e.target as HTMLSelectElement).value);
          ververs();
        }}>${opNaam.map(({ p, i }) => html`<option value=${i} ?selected=${i === keus.plaats}>${p.naam}</option>`)}</select></label><button class="knop groen groot" ?disabled=${bezig || tekort > 0} @click=${() =>
          stuur(
            { d: 'meldkamer', mk, plaats: keus.plaats },
            `Meldkamer ${n.mk[mk].naam} is van jou. Zet er nu voertuigen en mensen neer.`,
          )}>${prijs ? `Koop voor ${euro(prijs).replace(' ', '\u00a0')}` : 'Neem hem gratis'}</button>${tekort > 0 ? html`<p class="klein">Je hebt nog ${euro(tekort)} te weinig.</p>` : nothing}`
  }`;
}
/** Boven aan je dienst: in welke meldkamer werk je? Alleen voor wie er meer heeft. */
export function werkkeuze(
  k: Korps,
  n: Nederland,
  bezig: boolean,
  rijdt: (mk: number) => number,
  stuur: (a: KorpsActie) => void,
): TemplateResult | typeof nothing {
  if (!k.extra?.length) return nothing;
  const nu = werktIn(k),
    keuze = magSamen(k),
    ga = (mk: number) => (): void => {
      if (mk !== nu) stuur({ d: 'werkt', mk });
    },
    knop = (aan: boolean, kies: () => void, naam: string, klein: string): TemplateResult =>
      html`<button type="button" class="knop ${aan ? 'aan' : ''}" aria-pressed=${aan} ?disabled=${bezig} @click=${kies}><span>${naam}<small>${klein}</small></span></button>`,
    klaar = (mk: number): string => {
      const r = rijdt(mk);
      return r ? aantal(r, 'voertuig klaar', 'voertuigen klaar') : 'Nog niets klaar';
    };
  return html`<div class="werkkeuze">${
    keuze
      ? html`<fieldset><legend>Hoe wil je spelen?</legend><div class="kiesmk">${knop(nu !== SAMEN, nu === SAMEN ? ga(k.mk) : () => {}, 'Met één meldkamer', 'Je kiest hieronder welke')}${knop(nu === SAMEN, ga(SAMEN), 'Met alle meldkamers', klaar(SAMEN))}</div></fieldset>`
      : nothing
  }${
    nu === SAMEN
      ? html`<p class="klein">Je krijgt alleen meldingen in gebieden waar iets klaarstaat. Ritten tussen twee gebieden duren lang, dus zorg dat elk gebied eigen politie, brandweer en ambulances heeft.</p>`
      : html`<fieldset><legend>In welke meldkamer werk je?</legend><div class="kiesmk">${meldkamersVan(k).map((mk) => knop(mk === nu, ga(mk), mkNaam(n, mk), klaar(mk)))}</div></fieldset>`
  }</div>`;
}
