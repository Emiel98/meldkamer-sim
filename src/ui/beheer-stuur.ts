/** Meekijken: een melding naar de speler sturen, en kiezen of die erger wordt. */
import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { DIENST, nodigDienst, nodigNaam, vast } from '../spel/eenheden';
import { ERGERMAAT, erbijBij, matenBij, omgevingBij, opMaat, type Ergermaat } from '../spel/ergermaat';
import { plek } from '../spel/gebied';
import { ELKE, type Elke, ELKENAAM, meldingDienst } from '../spel/dienstaan';
import { metEn } from '../spel/nodig';
import { rollenVan } from '../spel/meenemen';
import { type Melding, type Nodig, soort, stuurbaar, VERS, waarVan } from '../spel/meldingen';
import { heeftPlek, past, tekort, vrij } from '../spel/sim';
import { heeftRol } from '../spel/uitvoering';
import { beheer, isOpen, mag, naarPlek, stuurRegie } from './beheer';
import { ic } from './icons';
import { segment, st, venster, ververs } from './staat';

/** Zoveel rijen tegelijk; de rest vind je door te zoeken. */
const RIJEN = 60;
/** Wat je bij elkaar wilt zien: alles, wat erger kan worden, of waar de omgeving bij komt. */
const WAT = { '': 'Alles', erger: 'Kan erger', nl: 'NL-Alert', grip: 'GRIP', burger: 'Burgernet' };
type Wat = keyof typeof WAT;
const hoort = (m: Melding, wat: Wat): boolean =>
  wat === '' || (wat === 'erger' ? !!m.erger || !!m.groot : !!omgevingBij(m)[wat]);
const leeg = (): { zoek: string; groep: Elke | ''; wat: Wat; m: string; w: number; maat: Ergermaat | '' } => ({
  zoek: '',
  groep: '',
  wat: '',
  m: '',
  w: -1,
  maat: '',
});
let keus = leeg();
export function openStuur(): void {
  keus = leeg();
  beheer.stuurt = true;
  ververs();
}
const dicht = (): void => {
  beheer.stuurt = false;
};
const naam = (m: Melding): string => (m.jacht ? 'Achtervolging' : (m.titel ?? soort(m.soort[0]).naam));
const lijstje = (l: Nodig[]): string => l.map((x) => `${x.n} × ${nodigNaam(x.rol[0])}`).join(', ');

/** Zes nummers, elk in een andere plaats. Het adres zelf kiest het spel pas bij het sturen, zodat het steeds een ander is. */
const plaatsenVoor = (m: Melding): number[] => {
  if (m.jacht) return [0];
  const had = new Set<string>(),
    uit: number[] = [];
  for (let w = VERS; w < VERS + 80 && uit.length < 6; w++) {
    const p = plek(waarVan(m, w).plek).plaats;
    if (!had.has(p)) {
      had.add(p);
      uit.push(w);
    }
  }
  return uit;
};
/** Van welke diensten de speler nu niemand vrij heeft voor deze melding. Sturen mag dan nog steeds. */
function teWeinig(m: Melding): string[] {
  const s = st.s;
  if (!s) return [];
  const vrije = s.eenheden.filter(vrij).flatMap((e) => rollenVan(vast(e.id)));
  return [
    ...new Set(
      tekort(m.jacht ? [{ rol: ['NH', 'VK'], n: 1 }] : m.nodig, vrije)
        .filter((x) => s.eenheden.some((e) => heeftRol(vast(e.id), x.rol)))
        .map((x) => DIENST[nodigDienst(x.rol[0])].toLowerCase()),
    ),
  ];
}
function gevonden(): Melding[] {
  const woorden = keus.zoek.toLowerCase().split(/\s+/).filter(Boolean);
  /** Wat je in de naam zoekt, staat boven wat alleen in het verhaal voorkomt. */
  const inNaam = (m: Melding): boolean =>
    woorden.every((x) => `${naam(m)} ${soort(m.soort[0]).naam}`.toLowerCase().includes(x));
  return stuurbaar()
    .filter(heeftPlek)
    .filter((m) => {
      if ((keus.groep && meldingDienst(m) !== keus.groep) || !hoort(m, keus.wat)) return false;
      const o = omgevingBij(m),
        ook = `${o.nl ? 'nl-alert nl alert' : ''} ${o.grip ? `grip ${o.grip}` : ''} ${o.burger ? 'burgernet' : ''}`,
        t = `${naam(m)} ${soort(m.soort[0]).naam} ${m.opening} ${m.id} ${ook}`.toLowerCase();
      return woorden.every((x) => t.includes(x));
    })
    .sort((a, b) => +inNaam(b) - +inNaam(a) || naam(a).localeCompare(naam(b), 'nl'));
}
const kies = (m: Melding): void => {
  keus.m = m.id;
  keus.w = plaatsenVoor(m)[0] ?? -1;
  keus.maat = '';
  ververs();
};
function stuur(m: Melding): void {
  if (keus.w < 0 || !beheer.kijkt || !isOpen() || !mag('berichten')) return;
  if (m.jacht && !st.s?.eenheden.some((x) => vrij(x) && ['NH', 'VK'].includes(vast(x.id).rol))) {
    naarPlek('Er is nu geen politie vrij voor een achtervolging');
    return;
  }
  stuurRegie({
    t: 'melding',
    id: beheer.kijkt,
    m: m.id,
    w: keus.w,
    ...(m.erger && keus.maat ? { e: keus.maat } : {}),
  });
  dicht();
  naarPlek(`Gestuurd: ${naam(m).toLowerCase()}`);
}
/** Wat er gebeurt bij deze keuze: wat de eenheid ziet, wat er bij moet en hoe snel. */
function ergerUitleg(m: Melding): TemplateResult {
  if (!keus.maat)
    return html`<p class="sthint">Het spel bepaalt het zelf, zoals bij elke melding.${omgevingKan(m)}</p>`;
  if (keus.maat === 'nee') return html`<p class="sthint">Het blijft zoals het is, ook als de hulp laat komt.</p>`;
  const maat = keus.maat;
  return html`<ol class="sterger">${m.erger!.map((x) => {
    const e = opMaat(m, x, maat),
      vraagt = [e.grip ? `GRIP ${e.grip}` : '', e.alert ? 'een NL-Alert' : ''].filter(Boolean);
    return html`<li><q>${e.tekst}</q><small>Ongeveer ${e.na ?? 90} seconden na aankomst${e.prio ? `, dan prioriteit ${e.prio}` : ''}</small>${vraagt.length ? html`<small><b>De eenheid vraagt dan om ${metEn(vraagt)}</b></small>` : nothing}</li>`;
  })}</ol><p class="stbij"><span>Er moet dan bij</span><b>${lijstje(erbijBij(m, maat)) || 'Niets extra'}</b></p>`;
}
/** Wat er kan komen als het erger wordt. */
function omgevingKan(m: Melding): string {
  const { nl, grip } = omgevingBij(m),
    l = [grip ? `GRIP ${grip}` : '', nl ? 'een NL-Alert' : ''].filter(Boolean);
  return l.length ? ` Wordt het erger, dan vraagt de eenheid om ${metEn(l)}. Kies Erger om dat zeker te weten.` : '';
}
function gekozen(m: Melding): TemplateResult {
  const weinig = teWeinig(m),
    g = meldingDienst(m);
  return html`<section class="stkeus" aria-label="Gekozen melding"><div class="stdeel"><button type="button" class="knop stterug" @click=${() => {
    keus.m = '';
    ververs();
  }}>${ic.terug} Andere melding</button>
    <h3 class="d ${g}">${naam(m)}<small>${ELKENAAM[g]}, prioriteit ${m.prio}</small></h3>
    ${m.opening ? html`<p class="stbel">${m.opening}</p>` : nothing}
    <dl class="stfeit"><div><dt>Nodig</dt><dd>${lijstje(m.jacht ? [{ rol: ['NH'], n: 1 }] : m.nodig) || 'Niemand'}</dd></div></dl>
    ${past(m) ? nothing : html`<p class="stlet">De speler mist een voertuig dat hier nodig is.</p>`}
    ${weinig.length ? html`<p class="stlet">Nu te weinig vrij: ${weinig.join(' en ')}.</p>` : nothing}
    ${
      m.jacht
        ? html`<p class="sthint">Begint bij een politiewagen die vrij is.</p>`
        : html`<fieldset><legend>Waar?</legend><div class="stplek">${plaatsenVoor(m).map(
            (k) =>
              html`<button type="button" class="knop ${keus.w === k ? 'aan' : ''}" aria-pressed=${keus.w === k} @click=${() => {
                keus.w = k;
                ververs();
              }}>${plek(waarVan(m, k).plek).plaats}</button>`,
          )}</div></fieldset>`
    }
    ${
      m.erger
        ? html`<div class="stmaat">${segment<Ergermaat | ''>(
            'Wordt het erger?',
            [['', 'Toeval'], ...matenBij(m).map((x): [Ergermaat, string] => [x, ERGERMAAT[x]])],
            keus.maat,
            (x) => {
              keus.maat = x;
            },
          )}${ergerUitleg(m)}</div>`
        : html`<p class="sthint">${m.groot ? `Dit wordt vanzelf een groot incident${omgevingBij(m).nl ? ', met een NL-Alert' : ''}${m.groot.grip ? ` en GRIP ${m.groot.grip}` : ''}.` : 'Deze melding kan niet erger worden.'}</p>`
    }
    ${omgevingBij(m).burger ? html`<p class="sthint">Burgernet kan hier een tip opleveren, als de speler eerst naar het signalement of het voertuig vraagt.</p>` : nothing}
    </div><button type="button" class="knop groen stgo" ?disabled=${keus.w < 0 || !isOpen()} @click=${() => stuur(m)}>${ic.stuur} Stuur melding</button></section>`;
}
function labels(m: Melding): TemplateResult {
  const o = omgevingBij(m),
    l = [o.grip ? `GRIP ${o.grip}` : '', o.nl ? 'NL-Alert' : '', o.burger ? 'Burgernet' : ''].filter(Boolean);
  if (!o.grip && !o.nl && m.erger) l.unshift('Kan erger');
  return html`${l.map((x) => html`<i>${x}</i>`)}`;
}
export function stuurvenster(): TemplateResult {
  const l = gevonden(),
    m = keus.m ? stuurbaar().find((x) => x.id === keus.m) : undefined;
  return venster(
    'Melding versturen',
    dicht,
    html`<div class="stuurvak ${m ? 'heeft' : ''}"><div class="stlijst">
      <label class="stzoek">${ic.zoek}<span class="wis">Zoek een melding</span><input type="search" autocomplete="off" placeholder="Zoek, bijvoorbeeld brand" .value=${live(keus.zoek)} @input=${(
        e: Event,
      ) => {
        keus.zoek = (e.target as HTMLInputElement).value;
        ververs();
      }} /></label>
      <div class="stgroep" role="group" aria-label="Dienst">${(['', ...ELKE] as (Elke | '')[]).map(
        (g) =>
          html`<button type="button" class="${g ? `d ${g}` : ''} ${keus.groep === g ? 'aan' : ''}" aria-pressed=${keus.groep === g} @click=${() => {
            keus.groep = g;
            ververs();
          }}>${g ? ELKENAAM[g] : 'Alles'}</button>`,
      )}</div>
      <div class="stgroep" role="group" aria-label="Wat komt erbij?">${(Object.keys(WAT) as Wat[]).map(
        (x) =>
          html`<button type="button" class=${keus.wat === x ? 'aan' : ''} aria-pressed=${keus.wat === x} @click=${() => {
            keus.wat = x;
            ververs();
          }}>${WAT[x]}</button>`,
      )}</div>
      <p class="stvink"><small>${l.length} ${l.length === 1 ? 'melding' : 'meldingen'}</small></p>
      <ul class="strijen">${l
        .slice(0, RIJEN)
        .map(
          (x) =>
            html`<li><button type="button" class="d ${meldingDienst(x)} ${x.id === keus.m ? 'aan' : ''}" aria-pressed=${x.id === keus.m} @click=${() => kies(x)}><b>${naam(x)}</b><small>${x.opening || 'Begint bij een politiewagen'}</small><span class="stlabels"><i class="prio${x.prio}">P${x.prio}</i>${labels(x)}${past(x) ? nothing : html`<i class="mist">Mist voertuig</i>`}</span></button></li>`,
        )}</ul>
      ${l.length > RIJEN ? html`<p class="sthint">Nog ${l.length - RIJEN} meer. Zoek om ze te vinden.</p>` : l.length ? nothing : html`<p class="sthint">Niets gevonden.</p>`}
    </div>${m ? gekozen(m) : html`<p class="stkies">Kies een melding uit de lijst.</p>`}</div>`,
    true,
  );
}
