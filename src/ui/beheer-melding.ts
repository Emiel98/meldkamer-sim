import { klein } from '../spel/namen';
import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { DIENST, DIENSTEN, NODIGROLLEN, nodigNaam, nodigDienst, type Nodigrol } from '../spel/eenheden';
import {
  gebruikEigen,
  INVUL,
  isNieuw,
  kanKopie,
  keurEigen,
  maakMelding,
  vasteMelding,
  type EigenMelding,
  type EigenPatient,
} from '../spel/eigen';
import { ergerVan, MAXSOORTEN, MAXSTAPPEN, naarErger, NAGEWOON } from '../spel/eigen-erger';
import { AARD } from '../spel/gebied';
import { euro, salaris } from '../spel/korps';
import {
  type Alertadvies,
  type Griptrap,
  soort,
  SOORTEN,
  VASTE,
  type Melding,
  type Nodig,
  type SoortId,
} from '../spel/meldingen';
import { ALERTADVIES } from '../spel/omgeving';
import { bijElkaar } from '../spel/nodig';
import { proefMelding, type Proef } from '../spel/proef';
import { VRAGEN } from '../spel/vragen';
import { AFD, patientenBij, type Afd } from '../spel/zorg';
import { beheer } from './beheer';
import { wagens } from './beheer-inzet';
import { eerst, klik, melding, regel, zeker } from './beheer-delen';
import { ic } from './icons';
import { getal, segment, ververs } from './staat';
import { soortKeuze } from './zoekveld';

/** Zelf een melding maken of aanpassen. Voor het bewaren speelt het beheer hem één keer na, zodat hij altijd goed kan aflopen. */
type Regel = [Nodigrol, number];
interface Ergervorm {
  tekst: string;
  erbij: Regel[];
  /** minuten na aankomst */ na: string;
  prio: 0 | 1 | 2;
  beller: string;
  slechter: string;
  grip: 0 | Griptrap;
  alert: '' | Alertadvies;
}
interface Vorm {
  id: string;
  van: string;
  titel: string;
  uit: boolean;
  soort: SoortId;
  prio: 1 | 2 | 3;
  stem: 'v' | 'm';
  oud: string;
  opening: string;
  antw: Record<string, string>;
  feit: Record<string, string>;
  sleutel: string[];
  nodig: Regel[];
  eerste: string;
  later: { tekst: string; nodig: Regel[] } | null;
  erger: Ergervorm[];
  goed: string;
  matig: string;
  slecht: string;
  binnen: string;
  duur: string;
  loon: string;
  pat: EigenPatient[];
  terrein: string;
}
let v: Vorm | null = null,
  raak = new Set<string>(),
  proef: Proef | { fout: string } | null = null,
  bezig = false;
const uitNodig = (l: Nodig[]): Regel[] => {
  const m = new Map<Nodigrol, number>();
  for (const x of l) {
    const r: Nodigrol = x.rol.includes('NH') ? 'NH' : x.rol[0];
    m.set(r, (m.get(r) ?? 0) + x.n);
  }
  return [...m];
};
const minuten = (sec: number): string => String(Math.round(sec / 6) / 10).replace('.', ',');
function vul(e: EigenMelding): Vorm {
  const m = maakMelding(e),
    b = vasteMelding(e.van)!;
  return {
    id: e.id,
    van: e.van,
    titel: e.titel ?? '',
    uit: !!e.uit,
    soort: m.soort[0],
    prio: m.prio,
    stem: m.stem,
    oud: String(m.oud),
    opening: m.opening,
    antw: { ...Object.fromEntries(Object.keys(b.antw).map((k) => [k, ''])), ...m.antw },
    feit: { ...m.feit },
    sleutel: [...m.sleutel],
    nodig: uitNodig(m.nodig),
    eerste: m.eerste,
    later: m.later ? { tekst: m.later.tekst, nodig: uitNodig(m.later.nodig) } : null,
    erger: ergerVan(m).map((x) => ({
      tekst: x.tekst,
      erbij: x.erbij,
      na: minuten(x.na),
      prio: x.prio ?? 0,
      beller: x.beller ?? '',
      slechter: x.slechter ?? '',
      grip: x.grip ?? 0,
      alert: x.alert ?? '',
    })),
    goed: m.goed,
    matig: m.matig,
    slecht: m.slecht,
    binnen: String(Math.round(m.binnen / 60)),
    duur: String(Math.round(m.duur / 60)),
    loon: m.loon ? String(m.loon) : '',
    pat: patientenBij(m).map((p) => ({ wat: p.wat, afd: p.afd, kleur: p.kleur, mee: p.mee !== false })),
    terrein: m.terrein ?? '',
  };
}
const nieuwId = (): string =>
  `eigen-${[...crypto.getRandomValues(new Uint8Array(6))].map((x) => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join('')}`;
export const bewerkt = (): boolean => !!v;
/** `naar` is het deel van het scherm waar het om gaat. */
export function bewerk(id: string, naar?: 'erger'): void {
  const e = beheer.regels.eigen?.find((x) => x.id === id) ?? { id, van: id };
  v = vul(e);
  raak = new Set([
    ...(e.nodig ? ['nodig'] : []),
    ...(e.later !== undefined ? ['later'] : []),
    ...(e.erger ? ['erger'] : []),
    ...(e.pat ? ['pat'] : []),
  ]);
  proef = null;
  beheer.fout = beheer.goed = '';
  scrollTo({ top: 0 });
  ververs();
  if (naar) requestAnimationFrame(() => document.getElementById(`deel-${naar}`)?.scrollIntoView({ block: 'start' }));
}
export function nieuweMelding(van = 'container'): void {
  const b = vasteMelding(van)!,
    was = v;
  v = { ...vul({ id: was?.id ?? nieuwId(), van }), titel: was?.titel ?? '' };
  if (b.later) raak = new Set();
  raak.clear();
  proef = null;
  beheer.fout = beheer.goed = '';
  ververs();
}
const stop = (): void => {
  v = null;
  proef = null;
  ververs();
};
/** Alleen wat je aanraakte gaat mee; de rest blijft zoals de melding waar je van begon. */
function lees(f: Vorm): EigenMelding | { fout: string } {
  const gewoon = kanKopie(vasteMelding(f.van)!),
    min = (t: string): number => Math.round(Number(t.replace(',', '.')) * 60);
  return keurEigen({
    id: f.id,
    van: f.van,
    titel: f.titel,
    ...(f.uit ? { uit: true } : {}),
    opening: f.opening,
    antw: f.antw,
    feit: f.feit,
    sleutel: f.sleutel,
    eerste: f.eerste,
    goed: f.goed,
    matig: f.matig,
    slecht: f.slecht,
    ...(f.loon.trim() ? { loon: Number(f.loon) } : {}),
    ...(gewoon
      ? {
          soort: f.soort,
          prio: f.prio,
          stem: f.stem,
          oud: Number(f.oud),
          ...(raak.has('nodig') ? { nodig: f.nodig } : {}),
          ...(raak.has('later') ? { later: f.later } : {}),
          ...(raak.has('erger')
            ? {
                erger: f.erger.map((x) => ({
                  tekst: x.tekst,
                  erbij: x.erbij,
                  na: min(x.na),
                  ...(x.prio ? { prio: x.prio } : {}),
                  beller: x.beller,
                  slechter: f.pat.some((p) => p.mee) ? x.slechter : '',
                  ...(x.grip ? { grip: x.grip } : {}),
                  ...(x.alert ? { alert: x.alert } : {}),
                })),
              }
            : {}),
          ...(raak.has('binnen') ? { binnen: min(f.binnen) } : {}),
          ...(raak.has('duur') ? { duur: min(f.duur) } : {}),
          ...(raak.has('pat') ? { pat: f.pat } : {}),
          terrein: f.terrein as EigenMelding['terrein'],
        }
      : {}),
  });
}
/** Speelt de melding na. Het scherm mag even tekenen voordat dat begint. */
async function speel(e: EigenMelding): Promise<Proef | { fout: string }> {
  bezig = true;
  ververs();
  await new Promise((k) => setTimeout(k, 40));
  let r: Proef | { fout: string };
  try {
    r = proefMelding(e);
  } catch {
    r = { fout: 'Deze melding is niet te spelen.' };
  } finally {
    gebruikEigen(beheer.regels.eigen);
  }
  bezig = false;
  proef = r;
  ververs();
  return r;
}
async function bewaar(ook: boolean): Promise<void> {
  if (!v || bezig || beheer.bezig) return;
  beheer.fout = beheer.goed = '';
  const e = lees(v);
  if ('fout' in e) {
    beheer.fout = e.fout;
    scrollTo({ top: 0 });
    ververs();
    return;
  }
  const m = vasteMelding(e.van)!;
  if (kanKopie(m) && !e.uit) {
    const r = await speel(e);
    if ('fout' in r || r.cijfer < 7.5) {
      beheer.fout =
        'fout' in r
          ? r.fout
          : `Ook wie alles goed doet, krijgt hier maar een ${getal(r.cijfer)}. ${r.beter.join('. ')}.`;
      scrollTo({ top: 0 });
      ververs();
      return;
    }
  }
  if (!ook) return;
  if (await regel({ d: 'melding', melding: e })) stop();
  scrollTo({ top: 0 });
}
const invoer = (
  naam: string,
  waarde: string,
  zet: (t: string) => void,
  max: number,
  o: { rijen?: number; uitleg?: string; cijfers?: boolean } = {},
): TemplateResult =>
  html`<label class="naamveld">${naam}${
    o.rijen
      ? html`<textarea rows=${o.rijen} maxlength=${max} .value=${live(waarde)} @input=${(e: Event) => {
          zet((e.target as HTMLTextAreaElement).value);
          ververs();
        }}></textarea>`
      : html`<input maxlength=${max} autocomplete="off" inputmode=${o.cijfers ? 'numeric' : nothing} .value=${live(waarde)} @input=${(
          e: Event,
        ) => {
          const t = (e.target as HTMLInputElement).value;
          zet(o.cijfers ? t.replace(/[^\d,]/g, '') : t);
          ververs();
        }} />`
  }${o.uitleg ? html`<small>${o.uitleg}</small>` : nothing}</label>`;
function voertuigen(l: Regel[], zet: (l: Regel[]) => void): TemplateResult {
  return html`${l.map(([r, n], i) => html`<div class="rolrij"><span>${nodigNaam(r)}</span><button class="knop" aria-label="Eén ${nodigNaam(r)} minder" @click=${() => zet(n > 1 ? l.map((x, j) => (j === i ? [r, n - 1] : x)) : l.filter((_, j) => j !== i))}>−</button><b>${n}</b><button class="knop" aria-label="Eén ${nodigNaam(r)} meer" ?disabled=${n >= 4} @click=${() => zet(l.map((x, j) => (j === i ? [r, n + 1] : x)))}>+</button></div>`)}<select aria-label="Voeg een voertuig toe" @change=${(
    e: Event,
  ) => {
    const s = e.target as HTMLSelectElement,
      r = s.value as Nodigrol;
    s.value = '';
    if (r) zet([...l, [r, 1]]);
  }}><option value="">Voeg een voertuig toe</option>${DIENSTEN.map((d) => html`<optgroup label=${DIENST[d]}>${NODIGROLLEN.filter((r) => nodigDienst(r) === d && !l.some((x) => x[0] === r)).map((r) => html`<option value=${r}>${nodigNaam(r)}</option>`)}</optgroup>`)}</select>`;
}
const TERREIN: [string, string][] = [
  ['', 'Een gewone straat'],
  ['snelweg', 'Een snelweg of provinciale weg'],
  ...(Object.entries(AARD) as [string, string][]),
];
/** Wat de knop Voorstel bij deze soort klaarzet, als dat niet genoeg is. */
function voorstelMist(f: Vorm): string {
  const heeft = new Map(SOORTEN[f.soort].inzet as unknown as Regel[]),
    mist = f.nodig.filter(([r, n]) => (heeft.get(r) ?? 0) < n);
  return mist.length
    ? `De knop Voorstel stuurt bij deze soort niet genoeg: er mist ${mist.map(([r, n]) => `${n - (heeft.get(r) ?? 0)} keer ${klein(nodigNaam(r))}`).join(' en ')}. De speler moet daar zelf aan denken.`
    : '';
}
/** Hoe de melding erger wordt: per stap wat er gebeurt en welke eenheden erbij komen. */
function ergerdeel(f: Vorm, zet: (k: string, g: () => void) => () => void): TemplateResult {
  const b = vasteMelding(f.van)!,
    groot = !!b.groot && (!isNieuw(f) || f.soort === b.soort[0]);
  if (groot)
    return html`<section class="vak" id="deel-erger"><h2>Wordt het erger?<span>Groot incident</span></h2><div class="blok"><p>Dit incident groeit altijd. De speler moet hier zelf opschalen. Welke eenheden daarbij horen, ligt vast en zie je in de Inzetlijst.</p></div></section>`;
  const rol = ([r, n]: Regel): Nodig => ({ rol: r === 'NH' ? ['NH', 'VK'] : [r], n }),
    begin = bijElkaar([...f.nodig, ...(f.later?.nodig ?? [])].map(rol)),
    m = { nodig: begin, prio: f.prio } as Melding,
    stappen = naarErger(
      f.erger.map((x) => ({ tekst: x.tekst, erbij: x.erbij, na: NAGEWOON })),
      m,
    ),
    voorstel = (SOORTEN[f.soort].inzet as unknown as Regel[]).map(rol);
  let samen = begin;
  return html`<section class="vak" id="deel-erger"><h2>Wordt het erger?<span>${f.erger.length ? `${f.erger.length} ${f.erger.length === 1 ? 'stap' : 'stappen'}` : 'Nee'}</span></h2>${
    f.erger.length ? nothing : html`<div class="blok"><p>Deze melding blijft nu altijd hetzelfde.</p></div>`
  }${f.erger.map((x, i) => {
    samen = bijElkaar([...samen, ...stappen[i].nodig]);
    const voor = f.erger.slice(0, i).reduce<number>((p, y) => (y.prio && y.prio < p ? y.prio : p), f.prio),
      genoeg =
        x.erbij.length > 0 &&
        !bijElkaar([...voorstel, ...stappen[i].nodig]).some(
          (q) => q.n > (voorstel.find((y) => y.rol[0] === q.rol[0])?.n ?? 0),
        ),
      vul = (g: (t: string) => void) => (t: string) => {
        g(t);
        raak.add('erger');
        proef = null;
      };
    return html`<div class="antwoordrij ergerstap"><b>Stap ${i + 1}</b>${invoer(
      'Wat ziet de eenheid dan?',
      x.tekst,
      vul((t) => (x.tekst = t)),
      240,
      { rijen: 2, uitleg: 'Bijvoorbeeld: Het vuur slaat over naar de buren.' },
    )}
      <div class="erbijkies"><h3>Welke eenheden komen erbij?</h3>${voertuigen(x.erbij, (l) =>
        zet('erger', () => {
          x.erbij = l;
        })(),
      )}${x.erbij.length > MAXSOORTEN ? html`<p class="hintje">Kies hooguit ${MAXSOORTEN} soorten voertuigen per stap.</p>` : nothing}${
        genoeg
          ? html`<p class="hintje">De knop Voorstel stuurt dit bij deze soort al meteen mee. De speler merkt deze stap dan bijna nooit.</p>`
          : nothing
      }<p class="samen">Samen zijn er dan nodig:</p>${wagens(samen)}</div>
      <div class="tweevak">${invoer(
        'Zoveel minuten na aankomst',
        x.na,
        vul((t) => (x.na = t)),
        4,
        { cijfers: true, uitleg: i ? 'Geteld vanaf de vorige stap.' : 'Dan gebeurt het op zijn vroegst.' },
      )}${
        voor > 1
          ? html`<label class="naamveld">Krijgt het meer haast?<select @change=${(e: Event) =>
              zet('erger', () => {
                x.prio = Number((e.target as HTMLSelectElement).value) as 0 | 1 | 2;
              })()}><option value="0" ?selected=${!x.prio || x.prio >= voor}>Nee, blijft prioriteit ${voor}</option>${([2, 1] as const).filter((p) => p < voor).map((p) => html`<option value=${p} ?selected=${x.prio === p}>Ja, wordt prioriteit ${p}</option>`)}</select></label>`
          : nothing
      }</div>
      <div class="tweevak"><label class="naamveld">Vraagt de eenheid om GRIP?<select @change=${(e: Event) =>
        zet('erger', () => {
          x.grip = Number((e.target as HTMLSelectElement).value) as 0 | Griptrap;
        })()}><option value="0" ?selected=${!x.grip}>Nee</option>${([1, 2, 3] as const).map((n) => html`<option value=${n} ?selected=${x.grip === n}>GRIP ${n}</option>`)}</select></label><label class="naamveld">Vraagt de eenheid om een NL-Alert?<select @change=${(
        e: Event,
      ) =>
        zet('erger', () => {
          x.alert = (e.target as HTMLSelectElement).value as '' | Alertadvies;
        })()}><option value="" ?selected=${!x.alert}>Nee</option>${(Object.keys(ALERTADVIES) as Alertadvies[]).map((k) => html`<option value=${k} ?selected=${x.alert === k}>${ALERTADVIES[k].naam}</option>`)}</select></label></div>
      ${
        f.pat.some((p) => p.mee)
          ? invoer(
              'De patiënt gaat achteruit en heeft dan',
              x.slechter,
              vul((t) => (x.slechter = t)),
              80,
              { uitleg: 'Mag leeg. Bijvoorbeeld: Hartstilstand.' },
            )
          : nothing
      }
      ${invoer(
        'Wat zegt de beller als er niemand komt?',
        x.beller,
        vul((t) => (x.beller = t)),
        240,
        { rijen: 2, uitleg: 'Mag leeg. Vul je iets in, dan belt hij zelf terug als de hulp te laat is.' },
      )}
      <button class="knop links" @click=${zet('erger', () => {
        f.erger = f.erger.filter((_, j) => j !== i);
      })}>Haal deze stap weg</button></div>`;
  })}<div class="blok"><button class="knop links" ?disabled=${f.erger.length >= MAXSTAPPEN} @click=${zet(
    'erger',
    () => {
      f.erger = [
        ...f.erger,
        { tekst: '', erbij: [], na: minuten(NAGEWOON), prio: 0, beller: '', slechter: '', grip: 0, alert: '' },
      ];
    },
  )}>${ic.plus} ${f.erger.length ? 'Nog een stap erbij' : 'Laat hem erger worden'}</button></div></section>`;
}
export function meldingvorm(): TemplateResult {
  const f = v!,
    b = vasteMelding(f.van)!,
    nieuw = isNieuw(f),
    gewoon = kanKopie(b),
    al = beheer.regels.eigen?.some((x) => x.id === f.id),
    zet = (k: string, g: () => void) => () => {
      g();
      raak.add(k);
      proef = null;
      ververs();
    },
    over = VRAGEN.filter((q) => q.groep !== 'zeg' && !(q.id in f.antw)),
    vast = salaris(b.id, 7.5) || 0;
  return html`<div class="tabkop"><h2>${nieuw ? (al ? f.titel || 'Eigen melding' : 'Nieuwe melding') : `Aanpassen: ${b.feit.gebeurd ?? soort(b.soort[0]).naam}`}</h2><button class="knop" @click=${stop}>Terug</button></div>${melding()}
    <section class="vak"><h2>Basis</h2><div class="blok">${
      nieuw && !al
        ? html`<label class="naamveld">Begin vanuit<select @change=${(e: Event) => nieuweMelding((e.target as HTMLSelectElement).value)}>${VASTE.filter(
            kanKopie,
          )
            .map((m) => ({ m, n: `${soort(m.soort[0]).naam}: ${m.opening.replace(/\{\w+\}/g, '…').slice(0, 46)}` }))
            .sort((x, y) => x.n.localeCompare(y.n))
            .map(
              ({ m, n }) => html`<option value=${m.id} ?selected=${m.id === f.van}>${n}</option>`,
            )}</select><small>Alles wordt vast ingevuld. Daarna verander je wat je wilt.</small></label>`
        : nothing
    }
      ${invoer(
        nieuw ? 'Naam in het beheer' : 'Eigen naam in het beheer, mag leeg',
        f.titel,
        (t) => {
          f.titel = t;
        },
        50,
      )}${
        gewoon
          ? html`<label class="naamveld">Soort melding${soortKeuze('beheer', f.soort, (k) => {
              f.soort = k;
              proef = null;
              ververs();
            })}</label>${segment<1 | 2 | 3>(
              'Juiste prioriteit',
              [
                [1, '1, direct gevaar'],
                [2, '2, snel nodig'],
                [3, '3, kan wachten'],
              ],
              f.prio,
              (x) => {
                f.prio = x;
                proef = null;
              },
            )}`
          : nothing
      }
      ${invoer(
        'Salaris bij een 7,5, in euro',
        f.loon,
        (t) => {
          f.loon = t;
        },
        6,
        {
          cijfers: true,
          uitleg: f.loon
            ? `Bij een 10 is dat ${euro(Number(f.loon) * 1.5)}.`
            : `Leeg laten rekent het spel het zelf uit${nieuw ? '' : `, nu ${euro(vast)}`}.`,
        },
      )}<label class="vink"><input type="checkbox" .checked=${live(!f.uit)} @change=${klik(() => {
        f.uit = !f.uit;
      })} /><span>Komt vanzelf voor<small>Zet je dit uit, dan komt hij alleen als jij hem stuurt</small></span></label></div></section>
    <section class="vak"><h2>De beller</h2><div class="blok">${invoer(
      'Eerste zin',
      f.opening,
      (t) => {
        f.opening = t;
        proef = null;
      },
      240,
      { rijen: 2 },
    )}${
      gewoon
        ? html`<div class="tweevak">${segment<'v' | 'm'>(
            'Stem',
            [
              ['v', 'Vrouw'],
              ['m', 'Man'],
            ],
            f.stem,
            (x) => {
              f.stem = x;
            },
          )}${invoer(
            'Leeftijd',
            f.oud,
            (t) => {
              f.oud = t;
            },
            2,
            { cijfers: true },
          )}</div><label class="naamveld">Waar gebeurt het?<select @change=${(e: Event) => {
            f.terrein = (e.target as HTMLSelectElement).value;
            proef = null;
            ververs();
          }}>${TERREIN.map(([k, n]) => html`<option value=${k} ?selected=${k === f.terrein}>${n}</option>`)}</select></label>`
        : nothing
    }</div></section>
    <section class="vak"><h2>Antwoorden</h2><div class="blok"><p>Laat een antwoord leeg als de beller het niet weet. Deze woorden vult het spel zelf in: ${INVUL.slice(
      0,
      5,
    )
      .map((x) => `{${x}}`)
      .join(', ')}.</p></div>${VRAGEN.filter((q) => q.id in f.antw).map(
      (q) =>
        html`<div class="antwoordrij"><b>${q.kort}</b>${q.groep === 'zeg' ? html`<small>Aanwijzing van de speler, dit zegt de beller terug</small>` : nothing}${invoer(
          'Antwoord',
          f.antw[q.id],
          (t) => {
            f.antw[q.id] = t;
            proef = null;
          },
          240,
          { rijen: 2 },
        )}${
          q.groep === 'zeg'
            ? nothing
            : html`${invoer(
                'In het kladblok',
                f.feit[q.id] ?? '',
                (t) => {
                  f.feit[q.id] = t;
                },
                160,
              )}${
                f.antw[q.id]
                  ? html`<label class="vink"><input type="checkbox" .checked=${live(f.sleutel.includes(q.id))} @change=${klik(
                      () => {
                        f.sleutel = f.sleutel.includes(q.id)
                          ? f.sleutel.filter((x) => x !== q.id)
                          : [...f.sleutel, q.id];
                      },
                    )} /><span>Telt mee voor het cijfer</span></label>`
                  : nothing
              }`
        }</div>`,
    )}
      <div class="blok"><select aria-label="Voeg een vraag toe" @change=${(e: Event) => {
        const s = e.target as HTMLSelectElement;
        if (s.value) f.antw[s.value] = ' ';
        s.value = '';
        ververs();
      }}><option value="">Voeg een vraag toe</option>${over.map((q) => html`<option value=${q.id}>${q.kort}</option>`)}</select></div></section>
    ${
      gewoon
        ? html`<section class="vak"><h2>Wie is er nodig?</h2><div class="blok">${voertuigen(f.nodig, (l) =>
            zet('nodig', () => {
              f.nodig = l;
            })(),
          )}${voorstelMist(f) ? html`<p class="hintje">${voorstelMist(f)}</p>` : nothing}<div class="tweevak">${invoer(
            'Streeftijd tot de eerste er is, in minuten',
            f.binnen,
            (t) => {
              f.binnen = t;
              raak.add('binnen');
              proef = null;
            },
            4,
            { cijfers: true },
          )}${invoer(
            'Werk ter plaatse, in minuten',
            f.duur,
            (t) => {
              f.duur = t;
              raak.add('duur');
              proef = null;
            },
            4,
            { cijfers: true },
          )}</div>
      <label class="vink"><input type="checkbox" .checked=${live(!!f.later)} @change=${zet('later', () => {
        f.later = f.later ? null : { tekst: 'Wij hebben hier meer hulp nodig.', nodig: [['NH', 1]] };
      })} /><span>De eenheid vraagt later om meer hulp</span></label>${
        f.later
          ? html`${invoer(
              'Wat zegt de eenheid?',
              f.later.tekst,
              (t) => {
                f.later!.tekst = t;
                raak.add('later');
                proef = null;
              },
              240,
              { rijen: 2 },
            )}${voertuigen(f.later.nodig, (l) =>
              zet('later', () => {
                f.later!.nodig = l;
              })(),
            )}`
          : nothing
      }</div></section>
    ${ergerdeel(f, zet)}
    <section class="vak"><h2>Patiënten<span>${f.pat.length || 'Geen'}</span></h2>${f.pat.map(
      (p, i) =>
        html`<div class="antwoordrij">${invoer(
          'Wat is er met de patiënt?',
          p.wat,
          (t) => {
            p.wat = t;
            raak.add('pat');
            proef = null;
          },
          80,
        )}<div class="tweevak"><label class="naamveld">Afdeling<select @change=${(e: Event) =>
          zet('pat', () => {
            p.afd = (e.target as HTMLSelectElement).value as Afd;
          })()}>${(Object.entries(AFD) as [Afd, string][]).map(([k, n]) => html`<option value=${k} ?selected=${k === p.afd}>${n}</option>`)}</select></label>${segment<
          1 | 2 | 3
        >(
          'Urgentie',
          [
            [1, '1'],
            [2, '2'],
            [3, '3'],
          ],
          p.kleur,
          (x) => {
            p.kleur = x;
            raak.add('pat');
            proef = null;
          },
        )}</div><label class="vink"><input type="checkbox" .checked=${live(p.mee)} @change=${zet('pat', () => {
          p.mee = !p.mee;
        })} /><span>Moet mee naar het ziekenhuis</span></label><button class="knop links" @click=${zet('pat', () => {
          f.pat = f.pat.filter((_, j) => j !== i);
        })}>Haal weg</button></div>`,
    )}<div class="blok"><button class="knop links" ?disabled=${f.pat.length >= 4} @click=${zet('pat', () => {
      f.pat = [...f.pat, { wat: '', afd: 'SEH', kleur: 2, mee: true }];
    })}>${ic.plus} Patiënt erbij</button></div></section>`
        : nothing
    }
    <section class="vak"><h2>Verloop</h2><div class="blok">${
      b.geen
        ? nothing
        : invoer(
            'Eerste bericht van de eenheid',
            f.eerste,
            (t) => {
              f.eerste = t;
            },
            240,
            { rijen: 2 },
          )
    }${invoer(
      'Goede afloop',
      f.goed,
      (t) => {
        f.goed = t;
      },
      240,
      { rijen: 2 },
    )}${invoer(
      'Matige afloop',
      f.matig,
      (t) => {
        f.matig = t;
      },
      240,
      { rijen: 2 },
    )}${invoer(
      'Slechte afloop',
      f.slecht,
      (t) => {
        f.slecht = t;
      },
      240,
      { rijen: 2 },
    )}</div></section>
    ${proef ? html`<p class=${'fout' in proef || proef.cijfer < 7.5 ? 'fout' : 'goed'} role="status">${'fout' in proef ? proef.fout : `Nagespeeld${f.erger.length ? ', ook als het erger wordt' : ''}: wie alles goed doet, krijgt een ${getal(proef.cijfer)}. Dat duurt ongeveer ${Math.round(proef.duur / 60)} minuten.${proef.beter.length && proef.cijfer < 9.5 ? ` Wat beter kan: ${proef.beter.join(', ')}.` : ''}`}</p>` : nothing}
    <div class="bewaarbalk"><button class="knop groen groot" ?disabled=${bezig || beheer.bezig} @click=${() => void bewaar(true)}>${bezig ? 'Speelt hem na' : 'Bewaar'}</button>${gewoon ? html`<button class="knop" ?disabled=${bezig} @click=${() => void bewaar(false)}>Speel proef</button>` : nothing}${
      al
        ? html`<button class="knop ${zeker('mweg') ? 'rood' : ''}" ?disabled=${beheer.bezig} @click=${eerst(
            'mweg',
            () =>
              void regel({ d: 'meldingweg', id: f.id }).then((ok) => {
                if (ok) stop();
              }),
          )}>${zeker('mweg') ? 'Zeker?' : nieuw ? 'Verwijder' : 'Zet terug naar standaard'}</button>`
        : nothing
    }</div>`;
}
/** Merkje in de lijst: gemaakt, aangepast of uit. */
export const merk = (id: string): TemplateResult | typeof nothing => {
  const e = beheer.regels.eigen?.find((x) => x.id === id);
  return e
    ? html` <span class="kan ${e.uit ? 'dicht' : 'speelt'}">${e.uit ? 'Uit' : isNieuw(e) ? 'Van jou' : 'Aangepast'}</span>`
    : nothing;
};
export type { Melding };
