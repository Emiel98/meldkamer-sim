import { html, nothing, type TemplateResult } from 'lit-html';
import { vast, type Status } from '../spel/eenheden';
import { GROEP, groepenHier, groepVan, type Groep } from '../spel/groep';
import { incidentNu, vrij, type Spel } from '../spel/sim';
import { dekking, STREEF, type Dekking } from '../spel/dekking';
import { ic } from './icons';
import { Kaart } from './kaart';
import { openRondes, rondeOpKaart, rondes, rondevak } from './rondes';
import {
  BEHEER,
  mijnTaken,
  opGsm,
  aanDeWand,
  bewaarKeur,
  keur,
  naarScherm,
  openEenheid,
  over,
  segment,
  smal,
  st,
  statusVlak,
  stuur,
  ui,
  vak,
  ververs,
  waarTekst,
} from './staat';

const lucht = (): boolean => keur.kaart === 'lucht',
  grote = new Kaart(false, stuur, () => keur.donker, lucht),
  kleine = new Kaart(true, stuur, () => keur.donker);
let naarVenster: (plek: string) => void = () => {};
export const opKaartVenster = (f: (plek: string) => void): void => {
  naarVenster = f;
};
export const wijsOpKaart = (plek: string): void => {
  grote.wijs(plek);
  ververs();
};
/** Laat een plek zien, op de kaart die je nu hebt: in een eigen venster, op de werkplek, of op het tabblad. */
export function toonOpKaart(plek: string): void {
  if (ui.los & (1 << 3)) {
    naarVenster(plek);
    return;
  }
  if (!aanDeWand() || !grote.el.clientWidth) {
    if (aanDeWand()) ui.groot = true;
    naarScherm(3);
  }
  wijsOpKaart(plek);
  requestAnimationFrame(() => {
    if (grote.el.isConnected) grote.el.scrollIntoView({ block: 'nearest' });
  });
}
let dekt: { sleutel: string; op: number; d: Dekking } | null = null;
/** De dekking zoals die nu geldt. Vanaf de posten verandert er weinig; gaat het om nu, dan rekent hij elke vijf seconden opnieuw. */
function dekkingNu(x: Spel): { sleutel: string; d: Dekking } | null {
  if (!ui.dek) return null;
  if (!groepenHier(x).includes(ui.dek)) ui.dek = groepenHier(x)[0];
  const k = `${ui.dek}|${ui.dekNu}|${x.nr ?? ''}|${x.eenheden.length}|${x.kamer?.plekken.length ?? 0}|${x.weer?.soort ?? ''}`;
  if (!dekt || dekt.sleutel.split('#')[0] !== k || (ui.dekNu && Date.now() - dekt.op > 5000))
    dekt = { sleutel: `${k}#${Date.now()}`, op: Date.now(), d: dekking(x, ui.dek, ui.dekNu) };
  return dekt;
}
export function tekenKaart(x: Spel): void {
  const q = dekkingNu(x);
  grote.dek(q?.sleutel ?? '', () => q!.d.vakken);
  grote.teken(x, ui.filter);
  rondeOpKaart(grote);
  if (!smal.matches) kleine.teken(x, ui.filter);
}
const volg: Record<Status, number> = {
  AV: 0,
  AR: 0,
  AL: 1,
  UG: 2,
  TP: 2,
  NZ: 3,
  VV: 3,
  AZ: 4,
  OV: 4,
  SB: 5,
  VR: 6,
  TR: 7,
  OP: 8,
  BD: 9,
};

/** Uitleg bij de kleuren, met waar het te lang duurt. */
function dekvak(): TemplateResult | typeof nothing {
  const x = st.s,
    q = x ? dekkingNu(x) : null;
  if (!q || !ui.dek) return nothing;
  const { d } = q,
    m = STREEF[ui.dek] / 60;
  return html`<div class="dekvak" role="region" aria-label="Dekking">${segment<Groep>(
    'Dienst',
    groepenHier(x).map((g): [Groep, string] => [g, GROEP[g]]),
    ui.dek,
    (v) => {
      ui.dek = v;
    },
    true,
  )}${segment<string>(
    'Vanaf waar',
    [
      ['post', 'Alles op de post'],
      ['nu', 'Wie nu vrij is'],
    ],
    ui.dekNu ? 'nu' : 'post',
    (v) => {
      ui.dekNu = v === 'nu';
    },
    true,
  )}
    ${d.voertuigen ? html`<p class="som"><b>${Math.round(d.deel * 100)}%</b> van je ${ui.dek === 'km' ? 'luchthavens, grenzen en andere plekken van de marechaussee' : 'straten'} binnen ${m} minuten</p>` : html`<p class="som">${ui.dekNu ? 'Er is nu niemand vrij.' : 'Je hebt hier geen voertuig voor.'}</p>`}
    <div class="dekuitleg"><span><i class="op"></i>Op tijd</span><span><i class="net"></i>Tot ${Math.round(m * 1.35)} minuten</span><span><i class="laat"></i>Later</span></div>
    ${
      d.laat.length && d.voertuigen
        ? html`<p>Te laat in ${d.laat
            .slice(0, smal.matches ? 2 : 4)
            .map(
              (l) =>
                `${l.plaats} (${l.n} van ${l.van} ${ui.dek === 'km' ? (l.van === 1 ? 'plek' : 'plekken') : 'straten'})`,
            )
            .join(
              ', ',
            )}. ${ui.dekNu ? 'Zet daar een vrije eenheid op een voorpost.' : 'Een post in de buurt helpt.'}</p>`
        : nothing
    }<p class="klein">Geschat voor de eerste eenheid met prioriteit 1.</p></div>`;
}
/** Alleen wie de politie aanstuurt, tekent routes. */
const kanRondes = (): boolean =>
  !BEHEER && !!st.s && mijnTaken(st.s).includes('po') && st.s.eenheden.some((e) => vast(e.id).dienst === 'po');
export const kaartvlak = (): TemplateResult =>
  html`<div class="kaartvlak" data-les="kaart">${grote.el}<div class="kaartknoppen">${groepenHier(st.s).map(
    (d) =>
      html`<button class="knop ${ui.filter.has(d) ? '' : 'aan'}" aria-pressed=${!ui.filter.has(d)} @click=${() => {
        if (ui.filter.has(d)) ui.filter.delete(d);
        else ui.filter.add(d);
        ververs();
      }}>${GROEP[d]}</button>`,
  )}${
    opGsm()
      ? html`<button class="knop" aria-expanded=${ui.kaartmeer} @click=${() => {
          ui.kaartmeer = !ui.kaartmeer;
          ververs();
        }}>${ui.kaartmeer ? 'Minder' : 'Meer'}</button>`
      : nothing
  }${
    opGsm() && !ui.kaartmeer
      ? nothing
      : html`<button class="knop" @click=${() => grote.alles()}>Hele regio</button><button class="knop ${lucht() ? 'aan' : ''}" aria-pressed=${lucht()} @click=${() => {
          keur.kaart = lucht() ? '' : 'lucht';
          bewaarKeur();
          ververs();
        }}>Luchtfoto</button><button class="knop ${keur.donker ? 'aan' : ''}" aria-pressed=${keur.donker} @click=${() => {
          keur.donker = !keur.donker;
          bewaarKeur();
          ververs();
        }}>Donker</button><button class="knop ${ui.dek ? 'aan' : ''}" aria-pressed=${!!ui.dek} title="Zie waar je op tijd bent en waar niet" @click=${() => {
          ui.dek = ui.dek ? '' : 'am';
          rondes.open = false;
          ververs();
        }}>${ic.dekking} Dekking</button>${
          kanRondes()
            ? html`<button class="knop ${rondes.open ? 'aan' : ''}" aria-pressed=${rondes.open} title="Teken een route die de politie rijdt" @click=${() => {
                ui.dek = '';
                openRondes();
              }}>${ic.route} Routes</button>`
            : nothing
        }`
  }</div>${dekvak()}${rondevak(st.s)}</div>`;
export function kaart(x: Spel): TemplateResult {
  const i = incidentNu(x, st.ik),
    lijst = x.eenheden
      .filter((e) => e.status !== 'BD' && !ui.filter.has(groepVan(vast(e.id))))
      .sort((a, b) => volg[a.status] - volg[b.status] || a.id.localeCompare(b.id)),
    kiest = i?.status === 'open';
  return html`<main class="rooster r3">
    ${vak('grotekaart', 'Kaart', kaartvlak(), kiest && !i.ingezet.length ? 'Tik op een eenheid om hem te kiezen' : 'Tik op een eenheid voor de porto')}
    ${vak(
      '',
      'Eenheden',
      html`<div class="rol">${lijst.map((e) => {
        const q = x.incidenten.find((z) => z.id === e.incident);
        return html`<div class="een ${e.sa ? 'wil' : ''}">${statusVlak(e.status, e.id)}<button class="naam" @click=${() => openEenheid(e.id)}>${e.id}</button><small>${e.sa ? 'Spraakaanvraag' : q ? waarTekst(q) : vast(e.id).naam}</small><span>${over(x, e.id)}${kiest && vrij(e) ? html`<button class="knop ${i.keuze.includes(e.id) ? 'aan' : ''}" aria-pressed=${i.keuze.includes(e.id)} @click=${() => stuur({ d: 'keuze', incident: i.id, eenheid: e.id })}>${i.keuze.includes(e.id) ? 'Gekozen' : 'Kies'}</button>` : nothing}</span></div>`;
      })}</div>${kiest && i.keuze.length ? html`<div class="actierij"><button class="knop groen" ?disabled=${!i.plek || !i.prio} @click=${() => stuur({ d: 'alarmeer', incident: i.id })}>${i.prio ? `Alarmeer (${i.keuze.length}) voor ${i.id}` : `Kies eerst een prioriteit bij ${i.id}`}</button></div>` : nothing}`,
      `${x.eenheden.filter(vrij).length} vrij`,
    )}
    ${vak('regio', 'Regio', html`<div class="kaartvlak">${kleine.el}</div>`)}
  </main>`;
}
