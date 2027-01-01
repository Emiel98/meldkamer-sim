import { keurNamen, klein, NAAMMAX, NAAMMIN, naamVan, VASTENAAM, type Naamsleutel } from '../spel/namen';
import { HANG, HANGERS, type Hang } from '../spel/aanhanger';
import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { repeat } from 'lit-html/directives/repeat.js';
import { DIENST, type Dienst, ROL, ROLDIENST, ROLLEN, type Rol } from '../spel/eenheden';
import { euro, GEWOON, OPLEIDING, wagenEis, wagenNaam, type Spec } from '../spel/korps';
import { EIGEN, type Eigen, EIGENEN } from '../spel/diensten';
import { eigenVan, UITVOERING, uitvoeringenVan, type Uitvoering, tePaard } from '../spel/uitvoering';
import {
  PLOEGPAREN,
  PLUSBLAD,
  PLUSEENHEID,
  plusFout,
  PLUSGROEP,
  PLUSKEYS,
  PLUSVELD,
  PLUSVELDEN,
  STANDAARDPLUS,
  type Plusblad,
  type Plusgroep,
  type Pluskey,
} from '../spel/plus';
import { plus, regels } from '../spel/regels';
import { beheer, LATENLOS } from './beheer';
import { ic } from './icons';
import { klik, melding, regel } from './beheer-delen';
import { segment, ververs } from './staat';
import { tekening, tekenHang } from './voertuig';
import { fotoveld } from './beheer-foto';

/** De getallen uit `PLUSVELD` in het beheer. Een nieuw veld komt vanzelf op het blad van zijn groep te staan. */
type Vorm = Record<Pluskey, string>;
let f: Vorm | null = null,
  /** prijzen van de basisvoertuigen die nu anders in de velden staan; ze worden bewaard bij Prijzen */ fp: Partial<
    Record<Rol, string>
  > = {},
  /** namen zoals ze nu in de velden staan */ fn: Partial<Record<Naamsleutel, string>> = {},
  blad: Plusblad = 'diensten',
  /** het tabblad Voertuigen heeft twee bladen, net als de winkel van een speler */ wagenblad: 'voertuigen' | 'drone' =
    'voertuigen',
  vloot: Vloot = 'po';
LATENLOS.push(() => {
  f = null;
  fp = {};
  fn = {};
});
/** De voertuigen staan per dienst bij elkaar. Een dienst met eigen mensen heeft een eigen tabblad. */
type Vloot = Dienst | Eigen;
const VLOOTNAAM = {
  ...DIENST,
  ...Object.fromEntries(EIGENEN.map((e) => [e, EIGEN[e].naam])),
} as Record<Vloot, string>;
interface Wagensoort {
  rol: Rol;
  type?: Uitvoering;
}
const vlootVan = (x: Wagensoort): Vloot => eigenVan(x) ?? ROLDIENST[x.rol];
const WAGENS: Wagensoort[] = ROLLEN.flatMap((rol) => [{ rol }, ...uitvoeringenVan(rol).map((type) => ({ rol, type }))]);
const sleutel = (x: Wagensoort): Naamsleutel => x.type ?? x.rol;
/** Alles wat er over één voertuig in te stellen is. */
export const wagenVelden = ({ rol, type }: Wagensoort): Pluskey[] =>
  type
    ? ([...Object.keys(PLUSVELD[`soort${type}`]), `${type}Schuim`] as Pluskey[]).filter((k) => k in PLUSVELDEN)
    : (
        [
          `koop${rol}`,
          `ploeg${rol}`,
          `plek${rol}`,
          `pat${rol}`,
          `cel${rol}`,
          `water${rol}`,
          `schuim${rol}`,
          `uitruk${rol}`,
        ] as Pluskey[]
      ).filter((k) => k in PLUSVELDEN);
const HANGVELD = (h: Hang): Pluskey[] =>
    ([...Object.keys(PLUSVELD[`hang${h}`]), `${h}Schuim`] as Pluskey[]).filter((k) => k in PLUSVELDEN),
  hangVloot = (h: Hang): Vloot => ROLDIENST[HANG[h].voor[0]];
/** Welke voertuigen er open staan. */
const open = new Set<string>();
let loonblad: 'loon' | 'salaris' = 'loon';
/** Opent bij een voertuig ook de dienst en het blok waar dit onder staat. */
export const zetExtrablad = (b: Plusblad, naam = ''): void => {
  if (b === 'voertuigen' || b === 'drone') wagenblad = b;
  if (b === 'salaris') loonblad = b;
  if (b === 'posten') postblad = 'regels';
  if (b !== 'voertuigen' || !naam) return;
  const h = HANGERS.find((x) => HANG[x].naam === naam || HANGVELD(x).some((k) => PLUSVELDEN[k].naam === naam));
  if (h) {
    vloot = hangVloot(h);
    open.add(`hang${h}`);
    return;
  }
  const w = WAGENS.find((x) => wagenNaam(x) === naam || wagenVelden(x).some((k) => PLUSVELDEN[k].naam === naam));
  if (!w) return;
  vloot = vlootVan(w);
  open.add(sleutel(w));
};
const rolprijs = (r: Rol): string => String(wagenEis(r).prijs),
  prijsklopt = (t: string): boolean => /^\d+$/.test(t) && Number(t) <= 1_000_000;
/** Een cijfer staat met een komma op het scherm. */
const waarde = (t: string): number => Number(t.replace(',', '.')),
  schrijf = (n: number): string => String(n).replace('.', ',');
const alsTekst = (r: Record<Pluskey, number>): Vorm =>
    Object.fromEntries(PLUSKEYS.map((k) => [k, schrijf(r[k])])) as Vorm,
  klopt = (k: Pluskey, t: string): boolean =>
    /^\d+(,\d)?$/.test(t) && waarde(t) >= PLUSVELDEN[k].min && waarde(t) <= PLUSVELDEN[k].max;

/** Binnen het blok van een voertuig hoeft zijn naam er niet meer voor te staan. */
function veldnaam(k: Pluskey, x: Wagensoort): string {
  if (PLOEGPAREN.some(([min]) => min === k))
    return tePaard(x.type) ? 'Ruiters, elk op een eigen paard' : 'Mensen op het voertuig';
  if (/^schuim|Schuim$/.test(k)) return 'Schuim';
  if (k.startsWith('water')) return 'Water in de tank';
  return veldkort(k, wagenNaam(x));
}
function veldkort(k: Pluskey, van: string): string {
  if (k.endsWith('Schuim')) return 'Schuim';
  if (/Aan$|Koop$|^koop/.test(k)) return 'Te koop';
  const kort = PLUSVELDEN[k].naam.replace(`${van}: `, '');
  return kort[0].toUpperCase() + kort.slice(1);
}

/** Eén blad met zijn eigen knop om te bewaren. Zonder kop staat het onder een ander scherm. */
export function extrabeheer(b: Plusblad, kop = true): TemplateResult {
  blad = b;
  const nu = alsTekst(plus()),
    gewoon = alsTekst(STANDAARDPLUS),
    w = (f ??= { ...nu }),
    anders = PLUSKEYS.filter((k) => w[k] !== nu[k]),
    namen = (Object.keys(fn) as Naamsleutel[]).filter((k) => fn[k]!.trim() !== naamVan(k)),
    naamfout = keurNamen(regels().namen ?? {}, fn),
    prijzen = (Object.keys(fp) as Rol[]).filter((r) => fp[r] !== rolprijs(r)),
    aantal = anders.length + namen.length + prijzen.length,
    hier = PLUSKEYS.filter((k) => {
      if (blad === 'voertuigen')
        return (
          ['ploegSnel', 'naamAan', 'fotoAan'].includes(k) ||
          WAGENS.some((x) => vlootVan(x) === vloot && wagenVelden(x).includes(k)) ||
          HANGERS.some((h) => hangVloot(h) === vloot && HANGVELD(h).includes(k))
        );
      return (Object.keys(PLUSGROEP) as Plusgroep[]).some((g) => PLUSGROEP[g].blad === blad && k in PLUSVELD[g]);
    }),
    hierNamen: Naamsleutel[] =
      blad === 'voertuigen'
        ? [
            ...WAGENS.filter((x) => vlootVan(x) === vloot).map(sleutel),
            ...HANGERS.filter((h) => hangVloot(h) === vloot).map((h): Naamsleutel => `hang${h}`),
          ]
        : [],
    hierPrijs = blad === 'voertuigen' ? ROLLEN.filter((r) => vlootVan({ rol: r }) === vloot) : [],
    getallen = anders.every((k) => klopt(k, w[k])) && prijzen.every((r) => prijsklopt(fp[r]!)),
    // Een maximum onder het minimum en andere combinaties die niet kunnen.
    mis = 'fout' in naamfout ? naamfout.fout : '',
    samen =
      mis ||
      (getallen ? plusFout(Object.fromEntries(PLUSKEYS.map((k) => [k, waarde(w[k])])) as Record<Pluskey, number>) : ''),
    goed = getallen && !samen;
  const veld = (k: Pluskey, kort = ''): TemplateResult => {
    const q = PLUSVELDEN[k],
      naam = kort || q.naam;
    if (q.eenheid === 'aan')
      return html`<div class="blok">${segment<string>(
        naam,
        [
          ['1', 'Aan'],
          ['0', 'Uit'],
        ],
        w[k],
        (x) => {
          w[k] = x;
        },
      )}<small>${q.uitleg}</small></div>`;
    const paar = PLOEGPAREN.find((x) => x[0] === k);
    if (paar) {
      const max = PLUSVELDEN[paar[1]];
      return html`<div class="prijsveld ploegveld ${paar.some((x) => w[x] !== nu[x]) ? 'anders' : ''}"><span>${kort || q.naam}<small>Standaard ${q.gewoon === max.gewoon ? q.gewoon : `${q.gewoon} tot ${max.gewoon}`}. Het mag 1 tot ${q.max} zijn.</small></span>${paar.map(
        (x, i) =>
          html`<label>${i ? 'Max' : 'Min'}<input inputmode="numeric" maxlength="1" autocomplete="off" aria-label=${PLUSVELDEN[x].naam} .value=${live(w[x])} @input=${(
            e: Event,
          ) => {
            w[x] = (e.target as HTMLInputElement).value.replace(/\D/g, '');
            ververs();
          }} /></label>`,
      )}</div>`;
    }
    if (PLOEGPAREN.some((x) => x[1] === k)) return html``;
    if (k.startsWith('eisRang')) return html``;
    if (k.startsWith('eisLes')) {
      const s = k.slice(6) as Spec,
        l: [Pluskey, string][] = [
          [k, 'Opleiding'],
          [`eisRang${s}`, 'Rang'],
        ];
      if (w.leerAan !== '1') return html``;
      return html`<div class="prijsveld eisveld ${l.some(([x]) => w[x] !== nu[x]) ? 'anders' : ''}"><span>${OPLEIDING[s].naam}<small>${OPLEIDING[s].alle ? 'Alle diensten' : DIENST[OPLEIDING[s].d]}${l.some(([x]) => w[x] !== gewoon[x]) ? '. Aangepast' : ''}</small></span>${l.map(
        ([x, kop]) =>
          html`<label>${kop}<select aria-label=${PLUSVELDEN[x].naam} .value=${live(w[x])} @change=${(e: Event) => {
            w[x] = (e.target as HTMLSelectElement).value;
            ververs();
          }}>${PLUSVELDEN[x].kies!.map(([n, t]) => html`<option value=${n} ?selected=${w[x] === String(n)}>${t}</option>`)}</select></label>`,
      )}</div>`;
    }
    return html`<label class="prijsveld ${w[k] !== nu[k] ? 'anders' : ''}"><span>${naam}<small>${q.uitleg} ${q.min.toLocaleString('nl-NL')} tot ${q.max.toLocaleString('nl-NL')}${PLUSEENHEID[q.eenheid]}.${w[k] !== gewoon[k] ? ` Standaard ${q.gewoon.toLocaleString('nl-NL')}.` : ''}</small></span><span class="procent"><input inputmode=${q.eenheid === 'cijfer' ? 'decimal' : 'numeric'} maxlength=${q.eenheid === 'cijfer' ? 3 : String(q.max).length} autocomplete="off" aria-label=${q.naam} .value=${live(w[k])} @input=${(
      e: Event,
    ) => {
      w[k] = (e.target as HTMLInputElement).value
        .replace('.', ',')
        .replace(q.eenheid === 'cijfer' ? /[^\d,]/g : /[^\d]/g, '');
      ververs();
    }} />${{ liter: 'liter', stuks: '', keus: '', cijfer: '', sec: 'sec', min: 'min', meter: 'm', km: 'km', '%': '%', euro: 'euro' }[q.eenheid]}</span></label>`;
  };
  /** De naam en het plaatje, bovenaan het blok van een voertuig of aanhanger. */
  const eigen = (k: Naamsleutel, plaatje: TemplateResult): TemplateResult =>
    html`<label class="prijsveld naamveld ${namen.includes(k) ? 'anders' : ''}"><span>Naam<small>${naamVan(k) === VASTENAAM[k] ? `${NAAMMIN} tot ${NAAMMAX} tekens.` : `Standaard ${VASTENAAM[k]}.`}</small></span><input maxlength=${NAAMMAX} autocomplete="off" placeholder=${VASTENAAM[k]} aria-label="Naam van ${VASTENAAM[k]}" .value=${live(fn[k] ?? naamVan(k))} @input=${(
      e: Event,
    ) => {
      fn[k] = (e.target as HTMLInputElement).value;
      ververs();
    }} /></label>${fotoveld(k, plaatje)}`;
  /** De prijs van een basisvoertuig. Het is dezelfde als bij Prijzen. */
  const prijsveld = (r: Rol): TemplateResult => {
    const nuPrijs = fp[r] ?? rolprijs(r);
    return html`<label class="prijsveld ${prijzen.includes(r) ? 'anders' : ''}"><span>Prijs<small>Een nieuwe kost dit. 0 tot 1.000.000 euro.${Number(nuPrijs) === GEWOON.wagen[r] ? '' : ` Standaard ${GEWOON.wagen[r].toLocaleString('nl-NL')}.`}</small></span><span class="procent"><input inputmode="numeric" maxlength="7" autocomplete="off" aria-label="${ROL[r]}: prijs" .value=${live(nuPrijs)} @input=${(
      e: Event,
    ) => {
      fp[r] = (e.target as HTMLInputElement).value.replace(/\D/g, '');
      ververs();
    }} />euro</span></label>`;
  };
  /** Eén voertuig met alles wat erover in te stellen is. Dicht zie je het belangrijkste. */
  const blok = (x: Wagensoort): TemplateResult => {
    const id = sleutel(x),
      velden = wagenVelden(x),
      prijs = x.type ? w[`${x.type}Prijs`] : (fp[x.rol] ?? rolprijs(x.rol)),
      nieuw = namen.includes(id) || (!x.type && prijzen.includes(x.rol)) || velden.some((k) => w[k] !== nu[k]),
      mis =
        velden.some((k) => !klopt(k, w[k])) ||
        (!x.type && !prijsklopt(prijs)) ||
        (nieuw && !!samen && samen.startsWith(wagenNaam(x))),
      [min, max] = PLOEGPAREN.find(([k]) => velden.includes(k))!,
      mee = velden.find((k) => /^(pat|cel)|(Pat|Cel)$/.test(k)),
      liter = velden.find((k) => /Water$|^water/.test(k)),
      uit = (x.type ? w[`${x.type}Aan`] : w[`koop${x.rol}`]) === '0';
    return html`<section class="vak wagenblok ${open.has(id) ? 'open' : ''} ${nieuw ? 'nieuw' : ''}"><button class="wagenkop" aria-expanded=${open.has(id)} @click=${klik(
      () => {
        if (!open.delete(id)) open.add(id);
      },
    )}>${tekening(x.rol, x.type)}<span><b>${wagenNaam(x)}</b><small>${[
      uit ? 'Niet te koop' : euro(Number(prijs) || 0),
      w[min] === w[max]
        ? `${w[min]} ${tePaard(x.type) ? (w[min] === '1' ? 'ruiter' : 'ruiters') : w[min] === '1' ? 'persoon' : 'mensen'}`
        : `${w[min]} tot ${w[max]} ${tePaard(x.type) ? 'ruiters' : 'mensen'}`,
      ...(liter && w[liter] !== '0' ? [`${Number(w[liter]).toLocaleString('nl-NL')} liter`] : []),
      ...(mee && Number(w[mee])
        ? [
            `${w[mee]} ${/pat/i.test(mee) ? (w[mee] === '1' ? 'patiënt' : 'patiënten') : w[mee] === '1' ? 'verdachte' : 'verdachten'}`,
          ]
        : []),
    ].join(
      ', ',
    )}</small></span>${mis ? html`<em class="mist">Klopt niet</em>` : nieuw ? html`<em>Gewijzigd</em>` : nothing}${ic.verder}</button>${
      open.has(id)
        ? html`<div class="wagenvelden"><p class="in2">${
            x.type
              ? UITVOERING[x.type].los
                ? `${UITVOERING[x.type].uitleg} Helpt alleen, en telt niet als een ander voertuig.`
                : `${UITVOERING[x.type].uitleg} Telt bij een melding als ${[x.rol, ...(UITVOERING[x.type].ook ?? [])].map((q) => klein(ROL[q])).join(' en ')}.`
              : `${x.rol === 'TS' ? 'De standaard tankautospuit, met plaats voor zes of zeven mensen.' : 'Het basisvoertuig.'} Telt bij een melding als ${klein(ROL[x.rol])}.`
          }</p>${eigen(id, tekening(x.rol, x.type))}${velden.map((k) => html`${veld(k, veldnaam(k, x))}${k === `koop${x.rol}` ? prijsveld(x.rol) : nothing}`)}</div>`
        : nothing
    }</section>`;
  };
  const hangblok = (h: Hang): TemplateResult => {
    const id = `hang${h}` as const,
      velden = HANGVELD(h),
      nieuw = namen.includes(id) || velden.some((k) => w[k] !== nu[k]);
    return html`<section class="vak wagenblok ${open.has(id) ? 'open' : ''}"><button class="wagenkop" aria-expanded=${open.has(id)} @click=${klik(
      () => {
        if (!open.delete(id)) open.add(id);
      },
    )}>${tekenHang(h)}<span><b>${HANG[h].naam}</b><small>${w[`${h}Koop`] === '0' ? 'Niet te koop' : euro(waarde(w[`${h}Kost`]) || 0)}${w[`${h}Extra`] === '0' ? '' : `, ${w[`${h}Extra`]}% meer water`}</small></span>${velden.some((k) => !klopt(k, w[k])) ? html`<em class="mist">Klopt niet</em>` : nieuw ? html`<em>Gewijzigd</em>` : nothing}${ic.verder}</button>${
      open.has(id)
        ? html`<div class="wagenvelden"><p class="in2">${HANG[h].uitleg} Past achter: ${HANG[h].voor.map((q) => klein(ROL[q])).join(', ')}.</p>${eigen(id, tekenHang(h))}${velden.map((k) => veld(k, veldkort(k, HANG[h].naam)))}</div>`
        : nothing
    }</section>`;
  };
  const wagens = (): TemplateResult => {
    const l = WAGENS.filter((x) => vlootVan(x) === vloot),
      hl = HANGERS.filter((h) => hangVloot(h) === vloot),
      ids = [...l.map(sleutel), ...hl.map((h) => `hang${h}`)],
      alle = ids.every((x) => open.has(x));
    return html`<nav class="opdrachten vlootkeuze" aria-label="Dienst">${(Object.keys(VLOOTNAAM) as Vloot[]).map(
      (v) =>
        html`<button class="knop vloot ${v}" aria-pressed=${v === vloot} @click=${klik(() => {
          vloot = v;
        })}>${VLOOTNAAM[v]}<small>${WAGENS.filter((x) => vlootVan(x) === v).length} soorten</small></button>`,
    )}</nav>
    <div class="vlootkop"><p class="in0">${vloot === 'km' ? 'De marechaussee staat op een eigen kazerne en telt bij een melding ook mee als politie. ' : vloot in EIGEN ? 'Deze voertuigen staan op een eigen post, met eigen mensen. ' : ''}Tik op een voertuig om het aan te passen.</p><button class="knop" @click=${klik(
      () => {
        for (const x of ids)
          if (alle) open.delete(x);
          else open.add(x);
      },
    )}>${alle ? 'Alles dicht' : 'Alles open'}</button></div>
    <div class="wagenlijst">${repeat(l, sleutel, blok)}</div>${hl.length ? html`<h3 class="winkelkop">Aanhangers</h3><div class="wagenlijst">${repeat(hl, (h) => h, hangblok)}</div>` : nothing}
    <section class="vak"><h2>Voor alle diensten</h2><p class="in2">${PLUSGROEP.ploeg.uitleg}</p>${veld('ploegSnel')}</section>
    ${(['naam', 'foto'] as const).map((g) => html`<section class="vak"><h2>${PLUSGROEP[g].naam}</h2><p class="in2">${PLUSGROEP[g].uitleg}</p>${veld(`${g}Aan`)}</section>`)}`;
  };
  return html`${kop ? html`<h2>${PLUSBLAD[blad].naam}</h2>${melding()}<p class="in0">${PLUSBLAD[blad].uitleg} Een wijziging geldt voor iedereen, ook in een dienst die al loopt.</p>` : nothing}
    ${blad === 'voertuigen' ? wagens() : html`<div class="vakken">${(Object.keys(PLUSGROEP) as Plusgroep[]).filter((g) => PLUSGROEP[g].blad === blad).map((g) => html`<section class="vak"><h2>${PLUSGROEP[g].naam}</h2><p class="in2">${PLUSGROEP[g].uitleg}</p>${(Object.keys(PLUSVELD[g]) as Pluskey[]).map((k) => veld(k))}</section>`)}</div>`}
    <div class="bewaarbalk"><button class="knop groen groot" ?disabled=${!aantal || !goed || beheer.bezig} @click=${() =>
      void regel({
        d: 'plus',
        plus: Object.fromEntries(anders.map((k) => [k, waarde(w[k])])),
        ...(prijzen.length ? { wagen: Object.fromEntries(prijzen.map((r) => [r, Number(fp[r])])) } : {}),
        ...(namen.length ? { namen: Object.fromEntries(namen.map((k) => [k, fn[k]])) } : {}),
      }).then((ok) => {
        if (ok) {
          f = null;
          fn = {};
          fp = {};
        }
        if (ok || beheer.fout) scrollTo({ top: 0 });
        ververs();
      })}>${aantal ? `Bewaar ${aantal} ${aantal === 1 ? 'wijziging' : 'wijzigingen'}` : 'Niets gewijzigd'}</button>${
      aantal
        ? html`<button class="knop" @click=${klik(() => {
            f = null;
            fn = {};
            fp = {};
          })}>Maak ongedaan</button>`
        : html`<button class="knop" ?disabled=${hier.every((k) => w[k] === gewoon[k]) && hierNamen.every((k) => naamVan(k) === VASTENAAM[k]) && hierPrijs.every((r) => rolprijs(r) === String(GEWOON.wagen[r]))} @click=${klik(
            () => {
              for (const k of hier) w[k] = gewoon[k];
              for (const r of hierPrijs) fp[r] = String(GEWOON.wagen[r]);
              for (const k of hierNamen) if (naamVan(k) !== VASTENAAM[k]) fn[k] = VASTENAAM[k];
            },
          )}>Zet dit blad op standaard</button>`
    }${goed ? '' : html`<p class="fout" role="alert">${samen || 'Een van de getallen valt buiten de grens die erbij staat.'}</p>`}</div>`;
}

const WAGENBLADEN = [
  ['voertuigen', 'Alle voertuigen'],
  ['drone', 'Drone en helikopter'],
] as const;
/** Twee of meer bladen boven één tabblad. */
const bladen = <T extends string>(naam: string, l: readonly (readonly [T, string])[], nu: T, zet: (b: T) => void) =>
  html`<nav class="bladen" aria-label="Onderdelen van ${naam}">${l.map(
    ([b, tekst]) =>
      html`<button aria-current=${b === nu ? 'page' : 'false'} @click=${klik(() => {
        zet(b);
        beheer.fout = beheer.goed = '';
      })}>${tekst}</button>`,
  )}</nav>`;
/** Het tabblad Voertuigen. `drone` tekent de drone zelf; de camera van de helikopter staat eronder. */
export const voertuigbeheer = (drone: () => TemplateResult): TemplateResult =>
  html`${bladen('Voertuigen', WAGENBLADEN, wagenblad, (b) => {
    wagenblad = b;
  })}${wagenblad === 'drone' ? html`${drone()}${extrabeheer('drone', false)}` : extrabeheer('voertuigen')}`;
const POSTBLADEN = [
  ['lijst', 'Lijst met posten'],
  ['regels', 'Uitbreiden en regels'],
] as const;
let postblad: 'lijst' | 'regels' = 'lijst';
export const zetPostblad = (b: typeof postblad): void => {
  postblad = b;
};
/** Het tabblad Posten. `lijst` tekent alle posten van het land. */
export const postbeheer = (lijst: () => TemplateResult): TemplateResult =>
  html`${bladen('Posten', POSTBLADEN, postblad, zetPostblad)}${postblad === 'lijst' ? lijst() : extrabeheer('posten')}`;
const LOONBLADEN = [
  ['loon', 'Salaris en aftrek'],
  ['salaris', 'Per melding'],
] as const;
export const zetLoonblad = (): void => {
  loonblad = 'loon';
};
/** Het tabblad Salaris. `loon` tekent wat voor elke melding geldt. */
export const loonbeheer = (loon: () => TemplateResult): TemplateResult =>
  html`${bladen('Salaris', LOONBLADEN, loonblad, (b) => {
    loonblad = b;
  })}${loonblad === 'loon' ? loon() : extrabeheer('salaris')}`;
