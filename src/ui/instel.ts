import { klein } from '../spel/namen';
import { opGsm } from './basis';
import { herstelTabbladen } from './raster';
import { html, nothing, svg, type TemplateResult } from 'lit-html';
import { CAT, CATS } from '../spel/meldingen';
import type { Opties } from '../spel/kamer';
import { DIENST, DIENSTEN, ROL, ROLDIENST, ROLLEN, STATUS, type Rol, type Status } from '../spel/eenheden';
import { EINDELOOS, klok, looptAf, perUurNu, VAART, type Spel } from '../spel/sim';
import { eersteDienstKlaar } from '../spel/account';
import { accountregel, mijnBoek, pinblok } from './account';
import * as geluid from './geluid';
import { APP } from './app';
import { KLEIN, kiesStemsoort, STEMMB, stemmen, stemVoor, zeg, zwijg } from './spraak';
import { GELUIDSOORT, haalGeluid, zetGeluid, type Geluidsoort } from './opslag';
import { bewaarIndeling, drieSchermen, klaarMelden, openScherm, zetIndeling } from './regie';
import {
  smal,
  bewaarKeur,
  HOOFD,
  keur,
  kiesLayout,
  leidt,
  SCHERMEN,
  segment,
  st,
  statusKleur,
  stuur,
  ui,
  ververs,
  type Layout,
  type Scherm,
} from './staat';
import { avondVinken } from './opschaal';
import { pushkeuze } from './push';
import { ZORGKEUZE } from './zorg';
import { ic } from './icons';
import { premiumblok } from './premium';
import { magVoorstel, openVoorstel } from './voorstel';
import { probleemknop } from './probleem';
import { niveau } from './niveau';
import { metToetsen, toetskeuze } from './sneltoetsen';

export const vink = (aan: boolean, titel: string, uitleg: string, zet: (x: boolean) => void): TemplateResult =>
  html`<label class="vink"><input type="checkbox" .checked=${aan} @change=${(e: Event) => {
    zet((e.target as HTMLInputElement).checked);
    ververs();
  }} /><span>${titel}<small>${uitleg}</small></span></label>`;
/** Twee tekeningetjes, zodat je ziet wat je kiest. */
const tekening = (v: Layout): TemplateResult =>
  v === 'werkplek'
    ? html`<svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" fill="#59646d"/><rect y="70" width="160" height="20" fill="#d6b07e"/>${[
        [5, 6],
        [57, 6],
        [109, 6],
        [5, 38],
        [57, 38],
        [109, 38],
      ].map(
        ([x, y]) =>
          svg`<rect x=${x} y=${y} width="46" height="28" rx="2" fill="#131518"/><rect x=${x + 2} y=${y + 2} width="42" height="23" fill="#dbe7f2"/>`,
      )}<rect x="7" y="12" width="42" height="4" fill="#cf2418"/><rect x="7" y="17" width="42" height="4" fill="#ffe15c"/><rect x="7" y="22" width="42" height="4" fill="#9fcaf3"/><rect x="8" y="73" width="68" height="14" rx="3" fill="#202429"/><rect x="84" y="73" width="68" height="14" rx="3" fill="#202429"/></svg>`
    : html`<svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" fill="#0f1d2b"/><rect width="160" height="10" fill="#0b1620"/><rect x="24" y="2" width="22" height="6" fill="#294760"/><rect x="4" y="14" width="152" height="24" fill="#16283a"/><rect x="4" y="20" width="152" height="6" fill="#245f98"/>${[4, 56, 108].map((x) => svg`<rect x=${x} y="42" width="48" height="44" fill="#16283a"/><rect x=${x} y="42" width="48" height="6" fill="#294760"/>`)}</svg>`;
const LAYOUTS: [Layout, string, string][] = [
  [
    'werkplek',
    'Werkplek',
    'Zes schermen aan de wand, met telefoon en porto op je bureau. Op een telefoon één scherm tegelijk.',
  ],
  ['klassiek', 'Klassiek', 'Eén scherm tegelijk, met tabbladen bovenin. Zoals het altijd was.'],
];
/** Elke speler kiest zelf hoe zijn meldkamer eruitziet. Met een account geldt het op elk toestel. */
export const layoutkeuze = (): TemplateResult =>
  html`<div class="layouts" role="group" aria-label="Layout">${LAYOUTS.map(([v, n, t]) => {
    const aan = (keur.layout || 'klassiek') === v;
    return html`<button aria-pressed=${aan} @click=${() => {
      kiesLayout(v);
      if (ui.venster === 'layout') {
        ui.venster = '';
        ververs();
      }
    }}>${tekening(v)}<b>${n}</b><small>${t}</small></button>`;
  })}</div>`;
/** Een nieuwe speler heeft eerst genoeg aan het spel zelf. Pas na zijn eerste dienst vraagt het spel welke layout hij wil. */
export const vraagtLayout = (): boolean => HOOFD && !keur.layout && eersteDienstKlaar(mijnBoek());
/** De vraag op het rapport van de dienst. Na het kiezen blijft hij staan, zodat je ziet wat je koos. */
let gevraagdBij: Spel | null = null;
export function layoutvraag(x: Spel): TemplateResult | typeof nothing {
  if (vraagtLayout()) gevraagdBij = x;
  if (gevraagdBij !== x) return nothing;
  return html`<section class="vak layoutvraag"><h2>Hoe wil je je scherm?</h2><div class="blok">
    <p>${keur.layout ? 'Je keuze is bewaard. Wisselen kan altijd bij Instellingen.' : 'Het spel blijft hetzelfde, alleen de indeling verandert.'}</p>
    ${layoutkeuze()}
    ${keur.layout ? nothing : html`<button class="knop" @click=${() => kiesLayout('klassiek')}>Zo laten</button>`}
  </div></section>`;
}
const keurVink = (
  k: 'geluid' | 'voorlezen' | 'hulp' | 'portostem' | 'wakker' | 'tril',
  titel: string,
  uitleg: string,
): TemplateResult =>
  vink(keur[k], titel, uitleg, (v) => {
    keur[k] = v;
    geluid.zet(keur.geluid);
    if (!keur.geluid || !keur.voorlezen) zwijg();
    bewaarKeur();
  });
const PROEF = [
  ['Er is brand in de keuken! Kom alstublieft snel, het hele huis staat vol rook!', true, 34, 'paniek', 'Paniek'],
  ['Goedenavond. Mijn buren maken al uren ruzie, kunt u iemand sturen?', false, 52, 'boos', 'Boos'],
  ['Hallo, met wie spreek ik? Ik ben gevallen, geloof ik.', true, 81, 'verward', 'Verward'],
  ['Wij zijn ter plaatse, één verdachte aangehouden.', false, 36, 'gehaast', 'Porto'],
] as const;
/** Kiezen hoe bellers en eenheden klinken. De natuurlijke stemmen haal je één keer op. */
export function stemkeuze(): TemplateResult {
  const echt = keur.voorlezen && keur.stem !== 'toestel' && stemmen.stand !== 'uit';
  return html`<div class="stemkeuze"><div class="layouts drie" role="group" aria-label="Stem">
    <button aria-pressed=${echt} @click=${() => {
      geluid.start();
      kiesStemsoort('echt');
    }}><b>Natuurlijke stemmen</b><small>Iedereen klinkt anders: jong, oud, bang of boos. ${stemmen.stand === 'klaar' ? 'Ze staan klaar op dit toestel.' : APP ? 'Ze zitten al in de app.' : `Eén keer ${STEMMB} MB ophalen${KLEIN ? ', liefst via wifi' : ''}.`}</small></button>
    <button aria-pressed=${keur.voorlezen && keur.stem === 'toestel'} @click=${() => kiesStemsoort('toestel')}><b>Stem van dit toestel</b><small>Meteen klaar, maar klinkt meer als een robot.</small></button>
    <button aria-pressed=${!keur.voorlezen} @click=${() => {
      keur.voorlezen = false;
      zwijg();
      bewaarKeur();
      ververs();
    }}><b>Geen stem</b><small>Je leest zelf wat iemand zegt.</small></button></div>
    ${keur.voorlezen && stemmen.stand === 'laadt' ? html`<div class="laadbalk" role="status"><span>${stemmen.deel < 0.99 ? `Stemmen ophalen, ${Math.round(stemmen.deel * 100)}%` : 'Stemmen klaarzetten'}</span><progress max="1" value=${stemmen.deel}></progress><small>Je kunt gewoon spelen. Ze gaan vanzelf aan bij het volgende gesprek.</small></div>` : nothing}
    ${stemmen.stand === 'fout' && keur.stem !== 'toestel' && keur.voorlezen ? html`<p class="fout" role="alert">${stemmen.fout} <button class="knop" @click=${() => kiesStemsoort('echt')}>Probeer opnieuw</button></p>` : nothing}
    ${
      echt && stemmen.stand === 'klaar'
        ? html`<div class="opdrachten"><span>Luister:</span>${PROEF.map(
            ([t, v, oud, g, n]) =>
              html`<button class="knop" @click=${() => {
                geluid.start();
                zeg(t, stemVoor(v, oud, n), g, n === 'Porto' ? 'porto' : 'telefoon');
              }}>${n}</button>`,
          )}</div>${keurVink('portostem', 'Eenheden praten ook', 'Over de porto, als je niet aan het bellen bent')}`
        : nothing
    }</div>`;
}
const volumeRegelaars = (): TemplateResult =>
  html`<div class="instel">${(
    [
      ['volumeTel', 'Telefoonstem'],
      ['volumePorto', 'Portofoonstem'],
      ['volumeEffecten', 'Geluidseffecten'],
    ] as const
  ).map(
    ([k, naam]) =>
      html`<label>${naam} (${keur[k] ?? 100}%) <input type="range" min="0" max="100" step="5" .value=${String(keur[k] ?? 100)} @change=${(
        e: Event,
      ) => {
        keur[k] = Number((e.target as HTMLInputElement).value);
        geluid.volumes(
          (keur.volumeTel ?? 100) / 100,
          (keur.volumePorto ?? 100) / 100,
          (keur.volumeEffecten ?? 100) / 100,
        );
        bewaarKeur();
        ververs();
      }}></label>`,
  )}</div>`;
export const jouwVinken = (): TemplateResult =>
  html`<div class="instel">${keurVink('geluid', 'Geluid', 'Telefoon, portofoon en andere spelgeluiden')}${volumeRegelaars()}${niveau() === 1 ? keurVink('hulp', 'Laat de stappen zien', 'Een balk bovenin toont bij welke stap je bent, zolang je proeftijd duurt') : nothing}${'wakeLock' in navigator ? keurVink('wakker', 'Houd het scherm aan', 'Tijdens een dienst gaat je scherm niet vanzelf uit') : nothing}${smal.matches && 'vibrate' in navigator ? keurVink('tril', 'Tril als er iemand belt', 'Ook met het geluid uit') : nothing}</div>`;

/** Dezelfde keuze als de knoppen bovenin: hoe snel er meldingen komen. De balken laten zien wat dat betekent. */
function druktetab(x: Spel): TemplateResult {
  const v = x.vaart ?? 1,
    l = CATS.map((c) => ({ c, n: Math.round(perUurNu(x, c) * 10) / 10 })),
    top = Math.max(1, ...l.map((q) => q.n)),
    som = Math.round(l.reduce((a, q) => a + q.n, 0));
  return html`${segment<number>('Hoe snel komen er meldingen?', [[0, 'Pauze'], ...VAART.filter((q) => q <= (x.grens?.max ?? 8)).map((q): [number, string] => [q, `${q}x`])], v, (q) => stuur({ d: 'vaart', x: q }))}<p class="klein">Dit zijn dezelfde knoppen als bovenin. Je keuze geldt meteen.${x.grens?.max ? ` Sneller dan ${x.grens.max}x hoort bij premium.` : ''}</p>
    <h3>${looptAf(x) ? 'Je dienst zit er bijna op, er komt niets nieuws meer' : v ? `Nu ongeveer ${som} ${som === 1 ? 'melding' : 'meldingen'} per uur` : 'Er komen nu geen nieuwe meldingen'}</h3>${v && !looptAf(x) ? html`<p class="klein">Zijn je eenheden bezet, dan komen er minder. Per dienst krijg je hooguit één melding meer dan je voertuigen hebt.</p>` : nothing}<div class="balken">${l.map(({ c, n }) => html`<div><span>${CAT[c]}</span><i><b style="width:${(n / top) * 100}%"></b></i><strong>${n.toLocaleString('nl-NL')}</strong></div>`)}</div>
    ${avondVinken(x)}${
      // Alleen een dienst van voor deze versie kan nog een einde hebben.
      x.inst.duur < EINDELOOS && !looptAf(x)
        ? html`<p class="klein">Je dienst duurt tot ${klok(x, x.inst.duur, false)}.</p><button class="knop" @click=${() => stuur({ d: 'langer', x: 0 })}>Speel door tot je zelf stopt</button>`
        : nothing
    }
    <p class="klein">${x.loon ? 'Heb je meer voertuigen, dan komen er vanzelf meer meldingen.' : 'De verdeling hoort bij deze meldkamer.'}</p>`;
}
export const optieVinken = (
  o: Opties,
  zet: (o: Partial<Opties>) => void,
): TemplateResult => html`${segment('Wie kiest het ziekenhuis?', ZORGKEUZE, o.zorg, (zorg) => zet({ zorg }))}<div class="instel">
  ${vink(o.spraak, 'Eenheden vragen eerst om spraak', 'Uit: berichten komen meteen binnen', (spraak) => zet({ spraak }))}${vink(o.pager, 'Een alarmering kan mislukken', 'Dan moet je de eenheid opnieuw alarmeren', (pager) => zet({ pager }))}${vink(o.uitmelden, 'Eenheden vragen of ze uit dienst mogen', 'Uit: ze stoppen vanzelf aan het eind van hun dienst', (uitmelden) => zet({ uitmelden }))}
  ${vink(o.azMee, 'Kies ook eenheden bij het ziekenhuis', 'Zij breken de overdracht dan af', (azMee) => zet({ azMee }))}${vink(o.buitenMee, 'Kies ook eenheden buiten dienst', 'Zij moeten eerst naar de post', (buitenMee) => zet({ buitenMee }))}</div>
  <label class="schuif"><span>Kans dat een eenheid uit zichzelf iets meldt</span><input type="range" min="0" max="100" step="10" .value=${String(o.meldt)} @change=${(e: Event) => zet({ meldt: Number((e.target as HTMLInputElement).value) })} /><b>${o.meldt}%</b></label>
  <label class="schuif"><span>Rijtijd, hoger is langzamer</span><input type="range" min="50" max="250" step="10" .value=${String(o.rijtijd)} @change=${(e: Event) => zet({ rijtijd: Number((e.target as HTMLInputElement).value) })} /><b>${o.rijtijd}%</b></label>
  <label class="schuif"><span>Drukte in het weekend</span><input type="range" min="0" max="300" step="10" .value=${String(o.weekend)} @change=${(e: Event) => zet({ weekend: Number((e.target as HTMLInputElement).value) })} /><b>${o.weekend}%</b></label>`;

const eigen: Partial<Record<Geluidsoort, boolean>> = {};
let gekeken = false;
function geluiden(): TemplateResult {
  if (!gekeken) {
    gekeken = true;
    void Promise.all(
      (Object.keys(GELUIDSOORT) as Geluidsoort[]).map(async (k) => {
        eigen[k] = !!(await haalGeluid(k));
      }),
    ).then(ververs);
  }
  return html`<h3>Eigen geluiden</h3>${(Object.entries(GELUIDSOORT) as [Geluidsoort, string][]).map(
    ([k, n]) =>
      html`<div class="spelerrij"><div><b>${n}</b><small>${eigen[k] ? 'Eigen bestand' : 'Standaard'}</small></div><button class="knop" @click=${() => geluid.proef(k)}>Luister</button>${
        eigen[k]
          ? html`<button class="knop" @click=${async () => {
              await zetGeluid(k, null);
              eigen[k] = false;
              await geluid.laadEigen();
              ververs();
            }}>Standaard</button>`
          : html`<label class="knop">Kies mp3<input class="wis" type="file" accept="audio/*" @change=${async (
              e: Event,
            ) => {
              const f = (e.target as HTMLInputElement).files?.[0];
              if (!f) return;
              if (f.size > 1_500_000) {
                ui.fout = 'Kies een bestand kleiner dan 1,5 MB.';
                ververs();
                return;
              }
              await zetGeluid(k, await f.arrayBuffer());
              eigen[k] = true;
              ui.fout = '';
              geluid.proef(k);
              ververs();
            }} /></label>`
      }</div>`,
  )}${ui.fout ? html`<p class="fout">${ui.fout}</p>` : nothing}`;
}
const kleuren = (): TemplateResult =>
  html`<h3>Kleuren van de statussen</h3><div class="kleuren">${(Object.keys(STATUS) as Status[]).map(
    (k) =>
      html`<label><input type="color" .value=${statusKleur(k)} @change=${(e: Event) => {
        keur.kleuren = { ...keur.kleuren, [k]: (e.target as HTMLInputElement).value };
        bewaarKeur();
        ververs();
      }} />${STATUS[k].naam}</label>`,
  )}</div>${
    Object.keys(keur.kleuren).length
      ? html`<button class="knop" @click=${() => {
          keur.kleuren = {};
          bewaarKeur();
          ververs();
        }}>Zet de kleuren terug</button>`
      : nothing
  }`;

/** Eén groep per dienst. Zonder eigen kleur staat er een leeg vakje. */
const wagenkleuren = (): TemplateResult => {
  const zet = (r: Rol, k?: string): void => {
    const { [r]: _, ...rest } = keur.wagenkleur;
    keur.wagenkleur = k ? { ...rest, [r]: k } : rest;
    bewaarKeur();
    ververs();
  };
  return html`<h3>Eigen kleur per voertuigsoort</h3><p class="klein">De kleur staat als streep voor het voertuig, in de lijst en op de kaart.</p>${DIENSTEN.map(
    (d) =>
      html`<h4 class="kleurkop">${DIENST[d]}</h4><div class="kleuren wagens">${ROLLEN.filter(
        (r) => ROLDIENST[r] === d,
      ).map((r) => {
        const k = keur.wagenkleur[r];
        return html`<div><label class=${k ? '' : 'geen'}><input type="color" .value=${k ?? '#808080'} @change=${(e: Event) => zet(r, (e.target as HTMLInputElement).value)} /><span>${ROL[r]}</span></label>${k ? html`<button class="knop" aria-label="Geen kleur voor ${klein(ROL[r])}" title="Geen kleur" @click=${() => zet(r)}>${ic.sluit}</button>` : nothing}</div>`;
      })}</div>`,
  )}`;
};

export const jouwKleuren = (): TemplateResult => html`${kleuren()}${wagenkleuren()}`;

export function instellingen(x: Spel): TemplateResult {
  const leid = leidt(),
    tabs: [typeof ui.instelTab, string][] = [
      ['jij', 'Voor jou'],
      ...(metToetsen() ? ([['toetsen', 'Sneltoetsen']] as [typeof ui.instelTab, string][]) : []),
      ...(leid
        ? ([
            ['spel', 'Spelregels'],
            ['drukte', 'Drukte'],
          ] as [typeof ui.instelTab, string][])
        : []),
    ],
    tab = tabs.some(([k]) => k === ui.instelTab) ? ui.instelTab : 'jij';
  return html`${leid && HOOFD ? html`<div class="stoprij"><span>Je dienst begon om ${klok(x, 0, false)}</span><button class="knop rood" @click=${vraagStop}>Beëindig dienst</button></div>` : nothing}<div class="tabrij" role="tablist">${tabs.map(
    ([k, n]) =>
      html`<button role="tab" aria-selected=${tab === k} @click=${() => {
        ui.instelTab = k;
        ververs();
      }}>${n}</button>`,
  )}</div>
    ${
      tab === 'jij'
        ? html`${HOOFD ? html`<div class="actierij los">${probleemknop('', 'vast')}</div>${accountregel()}${pinblok()}${premiumblok()}<h3>Layout</h3>${layoutkeuze()}${(keur.layout || 'klassiek') === 'klassiek' && !opGsm() ? html`<div class="actierij los"><button class="knop" @click=${herstelTabbladen}>Zet de vakken terug op de standaardmaat</button></div>` : nothing}<h3>Stemmen</h3>${stemkeuze()}<h3>Berichten op dit toestel</h3>${pushkeuze()}` : nothing}${jouwVinken()}${geluiden()}${jouwKleuren()}`
        : tab === 'toetsen'
          ? toetskeuze()
          : tab === 'spel'
            ? html`${
                magVoorstel()
                  ? html`<button class="doerij" @click=${() => {
                      ui.venster = '';
                      openVoorstel();
                    }}><span>Jouw inzetvoorstel<small>Bepaal zelf wat je standaard stuurt per soort melding</small></span>${ic.verder}</button>`
                  : nothing
              }${optieVinken(x.opties, (o) => stuur({ d: 'optie', o }))}`
            : druktetab(x)
    }`;
}
export function vraagStop(): void {
  ui.venster = 'stoppen';
  ververs();
}
/** Stoppen kan altijd. Staat er nog iets open, dan zegt het venster wat je daarmee misloopt. */
export function stopvenster(x: Spel, dicht: () => void): TemplateResult {
  const n = x.incidenten.filter((i) => i.status === 'open' && !x.zaken[i.zaak].vervolg).length;
  return html`<p>${n ? `Er ${n === 1 ? 'staat nog 1 incident' : `staan nog ${n} incidenten`} open. Stop je nu, dan krijg je daar geen cijfer${x.loon ? ' en geen salaris' : ''} voor.` : 'Je hebt alles afgerond. Je ziet meteen hoe het ging.'}</p><div class="actierij los"><button class="knop" @click=${() => {
    dicht();
    ververs();
  }}>Speel verder</button><button class="knop rood" @click=${() => {
    dicht();
    stuur({ d: 'stop' });
    if (st.rol === 'leider') klaarMelden();
  }}>Beëindig dienst</button></div>`;
}

/** Schermen verdelen over monitoren, en die indeling bewaren. */
export function schermenvenster(): TemplateResult {
  const los = ([1, 2, 3, 4, 5] as Scherm[]).filter((n) => ui.los & (1 << n)),
    bewaard = Object.keys(keur.indeling).length;
  return html`<p>Zet elk scherm in een eigen venster en sleep het naar een monitor. Dit venster blijft de baas.</p>${ui.fout ? html`<p class="fout" role="alert">${ui.fout}</p>` : nothing}
    <button class="knop aan" @click=${drieSchermen}>Verdeel over drie monitoren</button>
    <div>${(Object.entries(SCHERMEN) as [string, string][]).map(([k, n]) => {
      const open = !!(ui.los & (1 << Number(k)));
      return html`<div class="spelerrij"><div><b>${n}</b><small>${open ? 'In een eigen venster' : 'In dit venster'}</small></div><button class="knop" ?disabled=${open} @click=${() => openScherm(Number(k) as Scherm)}>Eigen venster</button></div>`;
    })}</div>
    <div class="actierij"><button class="knop" ?disabled=${!los.length} @click=${bewaarIndeling}>Bewaar deze indeling</button><button class="knop" ?disabled=${!bewaard} @click=${zetIndeling}>Zet bewaarde indeling terug${bewaard ? ` (${bewaard})` : ''}</button></div>`;
}
