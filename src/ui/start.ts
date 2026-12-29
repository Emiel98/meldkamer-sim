import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { STANDAARD } from '../spel/kamer';
import { euro, type Korps } from '../spel/korps';
import { klok, type Spel } from '../spel/sim';
import type { Openbaar } from '../spel/live';
import { regellinks } from './inloggen';
import { acc, accountvenster, haalAccount, hervat, hervatbaar, inlogscherm, waarschuwing } from './account';
import * as geluid from './geluid';
import {
  kamerVoorDienst,
  kiesscherm,
  korpsduur,
  korpsnaam,
  korpsNu,
  dienstplek,
  korpsscherm,
  snelheid,
  vraagOpnieuw,
} from './korps';
import { vraagServer } from './net';
import { begin, loonVoor, extraVoor, doeMee, naarBegin, wasBezig } from './regie';
import { klein } from '../spel/namen';
import { avondkeuze, gekozenAvond } from './avond';
import { topTempo } from './premium';
import { smal } from './basis';
import {
  ACCOUNT,
  bewaarKeur,
  cijferKlas,
  gemiddeld,
  getal,
  keur,
  lees,
  samen,
  segment,
  st,
  ui,
  venster,
  ververs,
} from './staat';
import { jouwKleuren, jouwVinken, layoutkeuze, layoutvraag, stemkeuze } from './instel';
import { stemmen } from './spraak';
import { oordeel } from './oordeel';
import { kijkPush, pushkeuze, pushTekst } from './push';
import { uitnodigingBijSamen, uitnodigingen, vriendenvak, wachtend } from './vrienden';
import { teamNieuw, teamvak } from './team';
import { ZORGKEUZE } from './zorg';
import { koppelvak, paneelTekst } from './bord';
import { probleemknop, probleemvenster } from './probleem';
import { metToetsen, toetskeuze, toetsTekst } from './sneltoetsen';

export interface KamerInfo {
  id: string;
  naam: string;
  uitleg: string;
  maker: string;
  eenheden: number;
  plekken: number;
  openbaar: boolean;
  op: number;
  keer: number;
}
const LINK = (new URLSearchParams(location.search).get('code') ?? '').replace(/[^A-Za-z0-9]/g, '').slice(0, 5);
const lijst = {
  kamers: [] as KamerInfo[],
  sessies: [] as Openbaar[],
  op: 0,
  meer: '',
  /** wat je wilde beginnen terwijl er nog een dienst openstaat */ wil: null as (() => Promise<void>) | null,
  bezig: false,
  code: LINK,
  /** uit een gedeelde link of een bericht op je telefoon; staat bovenaan tot je meedoet of nee zegt */ link: LINK,
};
/** Klaar met de link. Hij gaat ook uit de adresbalk, anders komt hij na verversen terug. */
function linkWeg(): void {
  lijst.link = lijst.code = '';
  history.replaceState(null, '', location.pathname);
}
/** Iemand deelde zijn dienst met je. Lukt meedoen niet, dan staat hier waarom. */
function linkkaart(): TemplateResult | typeof nothing {
  const fout = samen.fout ? html`<p class="fout" role="alert">${samen.fout}</p>` : nothing;
  if (!lijst.link) return fout;
  return html`${fout}<div class="uitnodiging"><div><b>Je bent uitgenodigd om mee te spelen</b><small>Code ${lijst.link.toUpperCase()}</small><button class="knop groen" @click=${() => {
    doeMee(lijst.link);
    // Kwam er een dienst, dan is de link gebruikt. Anders blijft hij staan om het nog eens te proberen.
    setTimeout(() => {
      if (st.s) linkWeg();
    }, 9500);
  }}>Doe mee</button><button class="knop" @click=${() => {
    samen.fout = '';
    linkWeg();
    ververs();
  }}>Niet nu</button></div></div>`;
}
async function haal(): Promise<void> {
  lijst.op = Date.now();
  const [k, s] = await Promise.allSettled([
    vraagServer<{ kamers: KamerInfo[] }>('/api/kamers'),
    vraagServer<{ sessies: Openbaar[] }>('/api/sessies'),
  ]);
  if (k.status === 'fulfilled') lijst.kamers = k.value.kamers;
  if (s.status === 'fulfilled') lijst.sessies = s.value.sessies;
  ververs();
}
export interface Mijn {
  id: string;
  naam: string;
}
export const mijnKamers = (): Mijn[] => lees('meldkamer-eigen', { lijst: [] as Mijn[] }).lijst;

async function doe(f: () => Promise<void>): Promise<void> {
  if (lijst.bezig) return;
  lijst.bezig = true;
  ui.fout = '';
  geluid.start();
  ververs();
  try {
    await f();
  } catch (e) {
    ui.fout = e instanceof Error ? e.message : 'Dit lukt nu even niet.';
  }
  lijst.bezig = false;
  ververs();
}
const verder = (): void =>
  void doe(async () => {
    const s = await hervat();
    if (s) await begin(s);
  });
/** Vlak na verversen: ga zonder vragen verder waar je was, ook als je bij een ander meespeelt. */
export function gaVerder(): void {
  const b = wasBezig();
  if (!b || !ACCOUNT || st.s) return;
  if (lijst.link && lijst.link.toUpperCase() !== b.code) {
    // Je dienst gaat door, en de uitnodiging staat in de balk erboven.
    ui.vriend = { van: '', wat: 'link', code: lijst.link.toUpperCase() };
  }
  if (lijst.link) linkWeg();
  if (b.gast) {
    if (b.code) doeMee(b.code);
  } else if (hervatbaar()) verder();
}
/** Staat er nog een dienst open, dan vraagt het spel eerst of je die echt kwijt wilt. */
function eerstVragen(f: () => Promise<void>): void {
  if (!hervatbaar()) return void doe(f);
  lijst.wil = f;
  ververs();
}
const leer = (): void => eerstVragen(() => begin(null, { les: true })),
  oefen = (): void => eerstVragen(() => begin(null)),
  dienst = (samen: boolean): void =>
    eerstVragen(async () => {
      const { kamer, dienst: nr } = await kamerVoorDienst();
      await begin(null, { samen, korps: kamer, nr });
    });
function wilNieuw(): TemplateResult | typeof nothing {
  const kan = hervatbaar(),
    f = lijst.wil,
    dicht = (): void => {
      lijst.wil = null;
    };
  if (!f || !kan) return nothing;
  return venster(
    'Je hebt nog een dienst open',
    dicht,
    html`<p>Je dienst van ${kan.klok} is nog niet klaar. Begin je iets nieuws, dan is die dienst weg. Voor incidenten die nog openstaan, krijg je dan geen salaris.</p><div class="actierij los"><button class="knop groen" @click=${() => {
      dicht();
      verder();
    }}>Ga verder met die dienst</button><button class="knop rood" @click=${() => {
      dicht();
      void doe(f);
    }}>Begin toch opnieuw</button></div>`,
  );
}
const zet =
  <T>(f: (x: T) => void) =>
  (x: T) => {
    f(x);
    bewaarKeur();
  };
const vouw = (id: string, titel: string, onder: string, inhoud: () => unknown): TemplateResult =>
  html`<details ?open=${lijst.meer === id} @toggle=${(e: Event) => {
    const o = (e.target as HTMLDetailsElement).open;
    if (o !== (lijst.meer === id)) {
      lijst.meer = o ? id : '';
      ververs();
    }
  }}><summary><span>${titel}${onder ? html`<small>${onder}</small>` : nothing}</span></summary><div class="keuzes">${lijst.meer === id ? inhoud() : nothing}</div></details>`;

function hervatknop(): TemplateResult | typeof nothing {
  const kan = hervatbaar();
  return html`${ui.fout ? html`<p class="fout" role="alert">${ui.fout}</p>` : nothing}${acc.bericht ? html`<p class="hint">${acc.bericht}</p>` : nothing}${kan ? html`<button class="knop groen groot" ?disabled=${lijst.bezig} @click=${verder}>Ga verder met je dienst van ${kan.klok}${kan.elders ? html`<small>Van je andere toestel</small>` : nothing}</button>` : nothing}`;
}
function meedoen(): TemplateResult {
  return html`<section class="mee"><h2>Speel mee met een ander</h2>${samen.fout ? html`<p class="fout" role="alert">${samen.fout}</p>` : nothing}<form class="zeg" @submit=${(
    e: Event,
  ) => {
    e.preventDefault();
    doeMee(lijst.code);
  }}><label class="wis" for="code">Code</label><input id="code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="8" placeholder="Code van vijf tekens" .value=${live(lijst.code)} @input=${(
    e: Event,
  ) => {
    lijst.code = (e.target as HTMLInputElement).value;
    ververs();
  }} /><button class="knop ${lijst.code ? 'groen' : ''}">Doe mee</button></form>${lijst.sessies.map((s) => html`<div class="spelerrij"><div><b>${s.titel}</b><small>${s.leden} ${s.leden === 1 ? 'speler' : 'spelers'}, ${s.kamer}</small></div><button class="knop" @click=${() => doeMee(s.code)}>Doe mee</button></div>`)}</section>`;
}
/** Een losse dienst in een vaste of eigen meldkamer. Die staat los van je korps en levert niets op. */
function oefenen(): TemplateResult {
  const mijn = mijnKamers(),
    ander = lijst.kamers.filter((k) => !mijn.some((m) => m.id === k.id));
  if (
    keur.kamer &&
    lijst.kamers.length &&
    !mijn.some((m) => m.id === keur.kamer) &&
    !lijst.kamers.some((k) => k.id === keur.kamer)
  ) {
    keur.kamer = '';
    bewaarKeur();
  }
  return html`<p>Met de leerdienst leer je in tien minuten hoe alles werkt.</p><button class="knop" ?disabled=${lijst.bezig} @click=${leer}>Begin de leerdienst</button><p>Of oefen zelf. Alle voertuigen staan klaar. Je verdient er niets mee.</p><label class="naamveld">Meldkamer<select @change=${(
    e: Event,
  ) => {
    keur.kamer = (e.target as HTMLSelectElement).value;
    bewaarKeur();
    ververs();
  }}><option value="" ?selected=${!keur.kamer}>${STANDAARD.naam}</option>${mijn.length ? html`<optgroup label="Van jou">${mijn.map((k) => html`<option value=${k.id} ?selected=${keur.kamer === k.id}>${k.naam}</option>`)}</optgroup>` : nothing}${ander.length ? html`<optgroup label="Van anderen">${ander.map((k) => html`<option value=${k.id} ?selected=${keur.kamer === k.id}>${k.naam}, door ${k.maker}</option>`)}</optgroup>` : nothing}</select></label>
    ${snelheid()}${avondkeuze()}
    <button class="knop groot" ?disabled=${lijst.bezig} @click=${oefen}>Begin met oefenen</button><a class="knop" href="/meldkamers">Maak of bekijk eigen meldkamers</a>`;
}
const avondsom = (): string => {
  const a = gekozenAvond(new Date());
  return a ? `, ${klein(a.naam)}` : '';
};
const keuzes = (): TemplateResult => html`${korpsduur()}${snelheid()}${avondkeuze()}`,
  keuzesom = (): string =>
    `${{ 0: 'Tot ik stop', 1800: 'Half uur', 3600: 'Eén uur', 7200: 'Twee uur' }[keur.lengte] ?? 'Tot ik stop'}, ${Math.min(keur.vaart, topTempo())}x${avondsom()}`;
function dienstblok(k: Korps): TemplateResult {
  const { n, keuze, bezig } = dienstplek(k),
    dicht = lijst.bezig || bezig || !n,
    kan = !!hervatbaar();
  return html`<h3>Begin je dienst</h3>${linkkaart()}${uitnodigingen()}${hervatknop()}${
    !keur.les && !kan
      ? html`<div class="lesbord"><div><b>Nieuw hier? Begin met de leerdienst</b><small>Tien minuten, met uitleg bij elke stap. Je korps verandert er niet door.</small></div><button class="knop ${k.missies ? '' : 'groen'}" ?disabled=${lijst.bezig} @click=${leer}>Begin de leerdienst</button><button class="knop dof" @click=${() => {
          keur.les = true;
          bewaarKeur();
          ververs();
        }}>Sla over</button></div>`
      : nothing
  }${keuze}${smal.matches ? html`<div class="vouwen">${vouw('duur', 'Duur en drukte', keuzesom(), keuzes)}</div>` : html`<div class="keuzes">${keuzes()}</div>`}<div class="actierij los"><button class="knop ${kan ? '' : 'groen'} groot" ?disabled=${dicht} @click=${() => dienst(false)}>${lijst.bezig ? 'Even wachten' : 'Begin alleen'}</button><button class="knop groot" ?disabled=${dicht} @click=${() => dienst(true)}>Begin samen</button></div><p class="klein">${n ? `Je begint met ${n} ${n === 1 ? 'voertuig' : 'voertuigen'}. Per dienst krijg je hooguit één melding meer dan je voertuigen hebt.` : k.extra?.length ? 'In deze meldkamer staat nog geen voertuig klaar. Koop er een, of verplaats er een met zijn bemanning.' : 'Nog geen voertuig heeft genoeg mensen. Neem eerst personeel aan.'}</p>`;
}
const samenmet = (): TemplateResult => html`${uitnodigingBijSamen()}${vriendenvak()}${teamvak()}${meedoen()}`;
export function beginscherm(): TemplateResult {
  if (!ACCOUNT) return inlogscherm(lijst.code);
  if (Date.now() - lijst.op > 30_000) void haal();
  if (!acc.info)
    return acc.storing
      ? html`<main class="korpsin smalvak"><h2>Geen verbinding</h2><p>Je korps staat op de server en is nu niet op te halen.</p>${hervatknop()}<button class="knop" @click=${() => {
          acc.storing = false;
          ververs();
          void haalAccount();
        }}>Probeer het nog eens</button></main>${accountvenster()}`
      : html`<p class="laadt">Je korps wordt opgehaald</p>`;
  kijkPush();
  const k = korpsNu(),
    uitn = uitnodigingen(),
    nodig =
      lijst.code || samen.fout || uitn !== nothing
        ? html`${uitn}${lijst.code || samen.fout ? meedoen() : nothing}`
        : nothing;
  if (!k) {
    const h = hervatbaar() || ui.fout || acc.bericht ? hervatknop() : nothing;
    return html`${kiesscherm(h === nothing && nodig === nothing ? nothing : html`<div class="kiesboven">${h}${nodig}</div>`)}${accountvenster()}${wilNieuw()}`;
  }
  return html`${korpsscherm(k, {
    begin: dienstblok(k),
    oefen: html`<div class="vouwen">${vouw('oefen', 'Oefenen', 'Zonder salaris, los van je korps', oefenen)}</div>`,
    mee: samenmet(),
    wacht: wachtend() + teamNieuw(),
    instel: html`<div class="vouwen">${vouw('layout', 'Layout', keur.layout === 'werkplek' ? 'Werkplek' : 'Klassiek', layoutkeuze)}${vouw('stem', 'Stemmen van bellers en eenheden', !keur.voorlezen ? 'Uit' : stemmen.stand === 'klaar' ? 'Natuurlijk' : stemmen.stand === 'laadt' ? `Ophalen, ${Math.round(stemmen.deel * 100)}%` : 'Van dit toestel', stemkeuze)}${metToetsen() ? vouw('toetsen', 'Sneltoetsen', toetsTekst(), toetskeuze) : nothing}${vouw('kleur', 'Kleuren', Object.keys(keur.kleuren).length + Object.keys(keur.wagenkleur).length ? 'Eigen kleuren' : 'Standaard', jouwKleuren)}${vouw('paneel', 'Telefoon als bedieningspaneel', paneelTekst(), koppelvak)}${vouw('push', 'Berichten op je telefoon', pushTekst(), pushkeuze)}${vouw(
      'tijd',
      'Ziekenhuizen en geluid',
      '',
      () =>
        html`${segment(
          'Wie kiest het ziekenhuis?',
          ZORGKEUZE,
          keur.zorg,
          zet((x: typeof keur.zorg) => {
            keur.zorg = x;
          }),
        )}${jouwVinken()}`,
    )}${vouw('probleem', 'Probleem melden', 'De beheerder leest mee en laat iets weten', () => html`<p>Loopt er iets vast of klopt er iets niet? Schrijf het op, dan kijkt de beheerder ernaar. Hier zie je ook wat er met je eerdere meldingen is gebeurd.</p>${probleemknop('', 'vast', 'Meld een probleem')}`)}${vouw('opnieuw', 'Opnieuw beginnen', '', () => html`<p>Kies een andere meldkamer en basis. Je korps en geld gaan dan verloren.</p><button class="knop" @click=${vraagOpnieuw}>Begin opnieuw</button>`)}</div>`,
    voet: html`<div class="korpsvoet"><p class="echt">Dit is een spel. Heb je echt hulp nodig? Bel 112.${ui.deel === 'instel' ? ' De adressen zijn echt, maar wat er gebeurt, de namen, prijzen en aantallen zijn verzonnen. Een beheerder kan meekijken met je dienst. Geef je hem je service-pin, dan zie je dat hij kijkt. Hij kan ook zonder pin meekijken, en dat zie je niet.' : ''}</p>${regellinks()}</div>`,
  })}${accountvenster()}${probleemvenster()}${waarschuwing()}${wilNieuw()}`;
}
export function rapport(x: Spel): TemplateResult {
  const loon = samen.baas && x.loon && acc.info?.korps ? x.cijfers.map((c) => loonVoor(x, c)) : null,
    som = loon?.reduce((a, b) => a + b.netto, 0) ?? 0,
    bij = loon ? x.cijfers.reduce((a, _, i) => a + extraVoor(x, i), 0) : 0;
  return html`<main class="rapport"><h1>Je dienst zit erop</h1>${x.cijfers.length ? html`<div class="som"><span class="cijfer ${cijferKlas(gemiddeld(x))}">${getal(gemiddeld(x))}</span><p>${samen.leden.length > 1 ? 'Jullie handelden' : 'Je handelde'} ${x.cijfers.length} ${x.cijfers.length === 1 ? 'melding' : 'meldingen'} af tussen ${klok(x, 0, false)} en ${klok(x, x.tijd, false)}.${loon ? html`<br />Je korps verdiende <b>${euro(som)}</b>${bij ? html`, en nog <b>${euro(bij)}</b> voor weekopdrachten` : nothing}.` : nothing}</p></div>${layoutvraag(x)}${x.cijfers.map((c, i) => oordeel(c, loon?.[i]))}` : html`<p>Er zijn geen meldingen afgerond.</p>`}<button class="knop groen" @click=${naarBegin}>${loon ? `Terug naar ${korpsnaam()}` : 'Terug naar het begin'}</button></main>`;
}
export const wachtOpSamen = (): TemplateResult =>
  html`<p class="laadt">${st.rol === 'gast' ? 'Je doet zo mee. Even wachten op de stand van de dienst.' : ''}</p>`;
