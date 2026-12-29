import { avondbeheer } from './beheer-avond';
import { seizoenbeheer } from './beheer-seizoen';
import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { DUREN, type Kopie, type SpelerInfo, type Waarschuwing } from '../spel/account';
import type { Spelcijfers } from '../spel/cijfers';
import { DIENST, DIENSTEN, type Dienst } from '../spel/eenheden';
import { eventLoopt, eventTekst, EVENTWEER, type Evenement } from '../spel/event';
import { REDEN } from '../spel/controle';
import { euro, type Korps } from '../spel/korps';
import { PROBLEEM, STAND, type Probleem, type Stand } from '../spel/probleem';
import type { Systeemstatus } from '../spel/status';
import type { Weertype } from '../spel/meldingen';
import { beheer, haalAccounts, haalProblemen } from './beheer';
import { datum, doe, eerst, klik, melding, openSpeler, regel, veldtijd, om, zeker } from './beheer-delen';
import { ic } from './icons';
import { mensen } from './korps';
import { vraagServer } from './net';
import { getal, segment, ververs } from './staat';

/** De nieuwere onderdelen van het beheer: problemen, cijfers, systeemstatus, evenementen, en waarschuwen, blokkeren en herstellen bij een speler. */
const leeg = (t: string): TemplateResult => html`<p class="leeg">${t}</p>`,
  tekstvak = (
    naam: string,
    waarde: string,
    zet: (t: string) => void,
    max: number,
    voorbeeld = '',
    rijen = 3,
  ): TemplateResult =>
    html`<label class="naamveld">${naam}<textarea rows=${rijen} maxlength=${max} placeholder=${voorbeeld} .value=${live(waarde)} @input=${(
      e: Event,
    ) => {
      zet((e.target as HTMLTextAreaElement).value);
      ververs();
    }}></textarea></label>`;

/* ---------- Problemen ---------- */
const p = { stand: 'open' as 'open' | 'klaar', open: '', antwoord: '', notitie: '' };
const stuur = (
  id: string,
  x: { stand?: Stand; antwoord?: string; notitie?: string; weg?: boolean },
  klaar: string,
): Promise<boolean> =>
  doe(async () => {
    beheer.problemen = (await vraagServer<{ lijst: Probleem[] }>('/api/beheer/problemen', { id, ...x })).lijst;
    return klaar;
  });
function probleem(q: Probleem): TemplateResult {
  const o = p.open === q.id,
    a = beheer.accounts.find((x) => x.naam.toLowerCase() === q.wie.toLowerCase());
  return html`<div class="probleem ${o ? 'open' : ''}"><button class="spelerrij" aria-expanded=${o} @click=${klik(
    () => {
      p.open = o ? '' : q.id;
      p.antwoord = q.antwoord ?? '';
      p.notitie = q.notitie ?? '';
      beheer.fout = beheer.goed = '';
    },
  )}><div><b>${q.tekst.length > 90 && !o ? `${q.tekst.slice(0, 90)}…` : q.tekst}</b><small>${PROBLEEM[q.soort]}, door ${q.wie}, ${datum(q.op)}</small></div><em class="probstand ${q.stand}">${STAND[q.stand]}</em>${ic.verder}</button>
    ${
      o
        ? html`<div class="blok">${segment<Stand>(
            'Hoe staat het ervoor?',
            Object.entries(STAND) as [Stand, string][],
            q.stand,
            (s) => {
              if (s !== q.stand) void stuur(q.id, { stand: s }, `Staat nu op ${STAND[s].toLowerCase()}.`);
            },
          )}
      ${tekstvak(
        `Antwoord aan ${q.wie}`,
        p.antwoord,
        (t) => {
          p.antwoord = t;
        },
        400,
        'Bijvoorbeeld: dank je, dit is opgelost.',
      )}<div class="opdrachten"><button class="knop groen" ?disabled=${beheer.bezig || !p.antwoord.trim() || p.antwoord === q.antwoord} @click=${() => stuur(q.id, { antwoord: p.antwoord, stand: 'klaar' }, `Antwoord gestuurd aan ${q.wie}.`)}>Stuur en zet op klaar</button><button class="knop" ?disabled=${beheer.bezig || !p.antwoord.trim() || p.antwoord === q.antwoord} @click=${() => stuur(q.id, { antwoord: p.antwoord }, `Antwoord gestuurd aan ${q.wie}.`)}>Alleen sturen</button>${a ? html`<button class="knop" @click=${() => openSpeler(a.sleutel)}>${ic.mens} Bekijk ${q.wie}</button>` : nothing}</div>
      <h3>Gegevens van dat moment</h3>${q.feiten.length ? html`<dl class="feiten">${q.feiten.map(([k, t]) => html`<dt>${k}</dt><dd>${t}</dd>`)}</dl>` : leeg('Er kwamen geen gegevens mee.')}
      ${tekstvak(
        'Notitie voor het beheer, de speler ziet dit niet',
        p.notitie,
        (t) => {
          p.notitie = t;
        },
        400,
        '',
        2,
      )}<div class="opdrachten"><button class="knop" ?disabled=${beheer.bezig || p.notitie === (q.notitie ?? '')} @click=${() => stuur(q.id, { notitie: p.notitie }, 'Notitie bewaard.')}>Bewaar notitie</button><button class="knop ${zeker(`pw${q.id}`) ? 'rood' : ''}" ?disabled=${beheer.bezig} @click=${eerst(`pw${q.id}`, () => void stuur(q.id, { weg: true }, 'Verwijderd.'))}>${zeker(`pw${q.id}`) ? 'Echt verwijderen?' : 'Verwijder'}</button></div>${q.door ? html`<p class="klein">Laatst bijgewerkt door ${q.door}, ${datum(q.bij!)}.</p>` : nothing}</div>`
        : nothing
    }</div>`;
}
export function inbox(): TemplateResult {
  const l = beheer.problemen
      .filter((q) => (p.stand === 'klaar') === (q.stand === 'klaar'))
      .sort((a, b) => Number(b.stand === 'nieuw') - Number(a.stand === 'nieuw') || b.op - a.op),
    n = beheer.problemen.filter((q) => q.stand !== 'klaar').length;
  return html`<div class="tabkop"><h2>Problemen</h2><button class="knop" @click=${() => void haalProblemen()}>Ververs</button></div>${melding()}<p class="in0">Wat spelers melden, met de gegevens van dat moment erbij. Wat zij in gesprekken en chats zeiden, staat er nooit bij.</p>${segment(
    'Welke?',
    [
      ['open', `Nog te doen ${n || ''}`],
      ['klaar', `Klaar ${beheer.problemen.length - n || ''}`],
    ],
    p.stand,
    (x) => {
      p.stand = x;
      p.open = '';
    },
    true,
  )}
    <section class="vak">${l.map(probleem)}${l.length ? nothing : leeg(p.stand === 'open' ? 'Niets te doen. Zodra een speler iets meldt, staat het hier.' : 'Nog niets afgehandeld.')}</section>`;
}

/* ---------- Cijfers over het spel ---------- */
const c = { r: null as Spelcijfers | null, dagen: 30, laadt: false, fout: '' };
export async function haalCijfers(): Promise<void> {
  c.laadt = true;
  c.fout = '';
  ververs();
  const n = c.dagen;
  try {
    const r = (await vraagServer<{ cijfers: Spelcijfers }>(`/api/beheer/cijfers?dagen=${n}`)).cijfers;
    if (n === c.dagen) c.r = r;
  } catch (e) {
    c.fout = e instanceof Error ? e.message : '';
  }
  c.laadt = false;
  ververs();
}
const dagnaam = (d: string): string =>
    new Date(`${d}T12:00:00`).toLocaleDateString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short' }),
  uren = (m: number): string =>
    m < 60 ? `${Math.round(m)} min` : `${(m / 60).toLocaleString('nl-NL', { maximumFractionDigits: 1 })} uur`;
/** Staafjes naast elkaar. De hoogste krijgt zijn getal erboven; de rest staat in de uitleg bij de staaf. */
function staven(l: { naam: string; n: number; titel: string; as?: string }[], wat: string): TemplateResult {
  const top = Math.max(1, ...l.map((x) => x.n)),
    piek = l.findIndex((x) => x.n === top);
  return html`<div class="staven" role="img" aria-label=${wat}>${l.map((x, i) => html`<div title=${x.titel}><span>${i === piek && x.n ? Math.round(x.n).toLocaleString('nl-NL') : ''}</span><i style="height:${x.n ? Math.max(2, (x.n / top) * 100) : 0}%"></i><small>${x.as ?? ''}</small></div>`)}</div>`;
}
const balken = (l: { naam: string; n: number }[], totaal: number): TemplateResult =>
  html`<div class="stroken">${l.map((x) => html`<div><span>${x.naam}</span><i><b style="width:${totaal ? (x.n / totaal) * 100 : 0}%"></b></i><strong>${x.n.toLocaleString('nl-NL')}<small>${totaal ? `${Math.round((x.n / totaal) * 100)}%` : ''}</small></strong></div>`)}</div>`;
const STAPNAAM: Record<string, string> = {
  welkom: 'Meteen aan het begin',
  opnemen: 'Telefoon opnemen',
  adres: 'Naar het adres vragen',
  gebeurd: 'Vragen wat er is gebeurd',
  plaats: 'Plaats invullen',
  soort: 'Soort kiezen',
  prio: 'Prioriteit kiezen',
  maak: 'Incident maken',
  voorstel: 'Voorstel',
  alarmeer: 'Alarmeren',
  ophangen: 'Ophangen',
  kom: 'Kom maar',
  begrepen: 'Antwoord geven',
  ziekenhuis: 'Ziekenhuis kiezen',
  sluiten: 'Incident sluiten',
  cijfer: 'Eerste cijfer',
  kaart: 'Kaart',
  tweede: 'Tweede melding',
  derde: 'Derde melding',
  tempo: 'Tempo',
  bellen: 'Zelf bellen',
  wachten: 'Tijdens het wachten',
};
export function cijfers(): TemplateResult {
  const r = c.r,
    keus = segment(
      'Over welke tijd?',
      [
        [7, '7 dagen'],
        [30, '30 dagen'],
        [90, '90 dagen'],
      ],
      c.dagen,
      (n) => {
        c.dagen = n;
        void haalCijfers();
      },
      true,
    );
  if (!r) {
    if (!c.laadt && !c.fout) queueMicrotask(() => void haalCijfers());
    return html`<h2>Cijfers</h2>${keus}${c.fout ? html`<p class="fout" role="alert">${c.fout}</p><button class="knop" @click=${() => void haalCijfers()}>Probeer opnieuw</button>` : leeg('De cijfers worden opgehaald')}`;
  }
  const stap = Math.max(1, Math.ceil(r.dagen.length / 6)),
    drukst = r.uren.indexOf(Math.max(...r.uren)),
    lesweg = r.les.weg.reduce((a, x) => a + x.n, 0);
  return html`<div class="tabkop"><h2>Cijfers</h2><button class="knop" ?disabled=${c.laadt} @click=${() => void haalCijfers()}>${c.laadt ? 'Even wachten' : 'Ververs'}</button></div>${keus}
    <section class="stand"><div><b>${r.spelers}</b><small>${r.spelers === 1 ? 'speler' : 'spelers'} in deze tijd</small></div><div><b>${r.nieuw}</b><small>nieuwe accounts</small></div><div><b>${uren(r.perSpeler)}</b><small>per speler per dag</small></div><div><b>${Math.round(r.terug * 100)}%</b><small>speelde op meer dagen</small></div></section>
    <section class="vak"><h2>Spelers per dag</h2><div class="blok">${staven(
      r.dagen.map((d, i) => ({
        naam: d.dag,
        n: d.spelers,
        titel: `${dagnaam(d.dag)}: ${d.spelers} ${d.spelers === 1 ? 'speler' : 'spelers'}, samen ${uren(d.min)}`,
        as:
          r.dagen.length <= 7 || (r.dagen.length - 1 - i) % stap === 0
            ? new Date(`${d.dag}T12:00:00`).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })
            : '',
      })),
      'Aantal spelers per dag',
    )}</div></section>
    <section class="vak"><h2>Wanneer wordt er gespeeld?<span>Minuten per uur, gemiddeld per dag</span></h2><div class="blok">${staven(
      r.uren.map((m, u) => ({
        naam: String(u),
        n: m,
        titel: `Van ${u} tot ${u + 1} uur: gemiddeld ${m.toLocaleString('nl-NL')} minuten per dag`,
        as: u % 6 === 0 ? `${u}:00` : '',
      })),
      'Gespeelde minuten per uur van de dag',
    )}<p class="klein">${r.uren[drukst] ? `Het drukst van ${drukst}:00 tot ${drukst + 1}:00.` : 'Nog geen speeltijd geteld.'}</p></div></section>
    <section class="vak"><h2>Hoe ver komen spelers?<span>Alle accounts</span></h2><div class="blok">${balken(r.trechter, r.trechter[0].n)}</div></section>
    <section class="vak"><h2>Waar haken ze af?<span>${r.wegTotaal} al twee weken weg</span></h2><div class="blok">${r.wegTotaal ? balken(r.weg, r.wegTotaal) : html`<p>Iedereen speelde de laatste twee weken nog.</p>`}</div></section>
    <section class="vak"><h2>Leerdienst<span>${r.les.klaar} afgemaakt</span></h2><div class="blok">${
      lesweg
        ? html`<p>Bij deze stap stopten of verversten spelers:</p>${balken(
            r.les.weg.slice(0, 6).map((x) => ({ naam: STAPNAAM[x.stap] ?? x.stap, n: x.n })),
            lesweg,
          )}`
        : html`<p>Nog niemand stopte halverwege.</p>`
    }</div></section>
    <section class="vak"><h2>Lastigste meldingen<span>Laagste cijfers</span></h2>${r.laag.map((x) => html`<div class="doerij"><span>${x.titel}<small>${x.n} keer gespeeld</small></span><em>${getal(x.gem)}</em></div>`)}${r.laag.length ? nothing : leeg('Nog te weinig diensten om iets over te zeggen.')}</section>
    <p class="klein">${r.sinds ? `Sinds ${dagnaam(r.sinds)} telt elke gespeelde minuut mee. Van daarvoor tellen alleen afgeronde diensten.` : 'Vanaf nu telt elke gespeelde minuut mee. Van daarvoor tellen alleen afgeronde diensten.'}</p>`;
}

/* ---------- Systeemstatus ---------- */
const s = { r: null as Systeemstatus | null, laadt: false, fout: '' };
export async function haalStatus(): Promise<void> {
  if (s.laadt) return;
  s.laadt = true;
  s.fout = '';
  ververs();
  try {
    s.r = (await vraagServer<{ status: Systeemstatus }>('/api/beheer/status')).status;
  } catch (e) {
    s.fout = e instanceof Error ? e.message : '';
  }
  s.laadt = false;
  ververs();
}
const foutenlijst = (r: Systeemstatus): TemplateResult =>
  html`<section class="vak"><h2>Fouten op het scherm<span>${r.fouten.length || 'Geen'}</span></h2>${
    r.fouten.length
      ? html`${r.fouten.slice(0, 20).map((f) => html`<div class="spelerrij"><div><b>${f.tekst}</b><small>Laatst op ${datum(f.laatst)}, versie ${f.versie}</small></div><em>${f.n} keer</em></div>`)}<div class="blok"><button class="knop" @click=${async () => {
          try {
            await vraagServer('/api/beheer/fouten', {});
            r.fouten = [];
          } catch (e) {
            s.fout = e instanceof Error ? e.message : '';
          }
          ververs();
        }}>Maak de lijst leeg</button></div>`
      : html`<div class="blok"><p class="klein">Loopt het spel bij iemand vast, dan staat dat hier. Er staat nooit bij wie het was.</p></div>`
  }</section>`;
export function status(): TemplateResult {
  const r = s.r;
  if (!r && !s.laadt && !s.fout) queueMicrotask(() => void haalStatus());
  const mis = r?.controles.filter((x) => !x.ok) ?? [],
    v = r?.vulling;
  return html`<div class="tabkop"><h2>Systeemstatus</h2><button class="knop" ?disabled=${s.laadt} @click=${() => void haalStatus()}>${s.laadt ? 'Kijkt alles na' : 'Kijk opnieuw'}</button></div>${s.fout ? html`<p class="fout" role="alert">${s.fout}</p>` : nothing}
    ${
      r
        ? html`<p class=${mis.length ? 'fout' : 'goed'} role="status">${mis.length ? `${mis.length === 1 ? 'Eén onderdeel werkt' : `${mis.length} onderdelen werken`} nu niet: ${mis.map((x) => x.naam.charAt(0).toLowerCase() + x.naam.slice(1)).join(', ')}.` : 'Alles werkt.'}</p>
    <section class="vak"><h2>Versie<span>${r.test ? 'Testomgeving' : 'Het echte spel'}</span></h2><div class="blok"><p>${r.versie ? `Commit ${r.versie.commit} van ${r.versie.tak}, gebouwd op ${datum(r.versie.op)}.` : 'Onbekend welke versie er draait.'}</p><p class="klein">${r.test ? 'Accounts en korpsen hier zijn proef en staan los van het echte spel.' : 'Wat je hier verandert, merken spelers meteen.'}</p></div></section>
    <section class="vak"><h2>Onderdelen<span>${datum(r.op)}</span></h2>${r.controles.map((x) => html`<div class="spelerrij"><div><b>${x.naam}</b><small>${x.ok ? `Antwoord in ${x.ms < 1000 ? `${x.ms} milliseconden` : `${(x.ms / 1000).toLocaleString('nl-NL', { maximumFractionDigits: 1 })} seconden`}` : `${x.fout}. ${x.gevolg}`}</small></div><em class="werkt ${x.ok ? (x.ms > 3000 ? 'traag' : 'ja') : 'nee'}">${x.ok ? (x.ms > 3000 ? 'Traag' : 'Werkt') : 'Werkt niet'}</em></div>`)}</section>
    ${foutenlijst(r)}
    ${v ? html`<section class="vak"><h2>Water, bos en campings ophalen</h2><div class="blok">${balken([{ naam: v.klaar >= v.totaal ? 'Alle plaatsen klaar' : 'Plaatsen klaar', n: v.klaar }], v.totaal)}<p class="klein">${v.klaar >= v.totaal ? `Alle ${v.totaal.toLocaleString('nl-NL')} plaatsen zijn opgehaald.` : `${(v.totaal - v.klaar).toLocaleString('nl-NL')} plaatsen te gaan. Dit gaat vanzelf door.`}${v.mist ? ` ${v.mist} lukten nog niet en worden opnieuw geprobeerd.` : ''}</p></div></section>` : nothing}
    ${r.verbruik.length ? html`<section class="vak"><h2>Verbruik vandaag<span>Van de daggrens</span></h2><div class="blok"><div class="stroken">${r.verbruik.map((x) => html`<div><span>${x.naam}</span><i><b class=${x.n > x.max * 0.8 ? 'vol' : ''} style="width:${Math.min(100, (x.n / x.max) * 100)}%"></b></i><strong>${x.n.toLocaleString('nl-NL')}<small>van ${x.max.toLocaleString('nl-NL')}</small></strong></div>`)}</div><p class="klein">Is een grens bereikt, dan speelt het spel door zonder dat onderdeel. Elke nacht begint de telling opnieuw.</p></div></section>` : nothing}`
        : s.laadt
          ? leeg('Alle onderdelen worden nagekeken. Dat duurt een paar tellen.')
          : nothing
    }`;
}

/* ---------- Evenementen ---------- */
type Plan = {
  naam: string;
  tekst: string;
  weer: Weertype | '';
  druk: number;
  dienst: '' | Dienst;
  loon: number;
  van: string;
  tot: string;
  vooraf: number;
  push: boolean;
};
let plan: Plan | null = null;
const avond = (dag = 1): [string, string] => [veldtijd(om(dag, 20)), veldtijd(om(dag, 23))],
  VOORAF: [number, string][] = [
    [0, 'Bij het begin'],
    [1, '1 uur'],
    [3, '3 uur'],
    [24, '1 dag'],
    [72, '3 dagen'],
  ];
const maak = (naam: string, tekst: string, x: Partial<Plan>): Plan => {
  const [van, tot] = avond();
  return { naam, tekst, weer: '', druk: 200, dienst: '', loon: 125, van, tot, vooraf: 24, push: true, ...x };
};
const SJABLOON: [string, () => Plan][] = [
  [
    'Stormavond',
    () =>
      maak('Stormavond', 'Zware storm in het hele land. De brandweer krijgt het druk.', { weer: 'storm', loon: 150 }),
  ],
  [
    'Gladheid in het hele land',
    () => maak('Gladheid', 'Het heeft gesneeuwd en gevroren. Overal ongelukken.', { weer: 'glad' }),
  ],
  [
    'Drukke politieavond',
    () =>
      maak('Drukke politieavond', 'Het is onrustig op straat. De politie krijgt extra meldingen.', {
        dienst: 'po',
        druk: 300,
      }),
  ],
  ['Zware regen', () => maak('Zware regen', 'Straten en kelders lopen onder.', { weer: 'regen' })],
  ['Zelf bedenken', () => maak('', '', { druk: 150, loon: 100 })],
];
const eventrij = (e: Evenement): TemplateResult => {
  const nu = Date.now(),
    k = `ev${e.id}`;
  return html`<div class="spelerrij"><div><b>${e.naam}</b><small>${eventTekst(e)}. ${e.van > nu ? `Van ${datum(e.van)} tot ` : e.tot > nu ? 'Bezig tot ' : 'Was tot '}${datum(e.tot)}${e.van > nu ? `. ${e.vooraf ? `Aangekondigd vanaf ${datum(e.van - e.vooraf * 3600_000)}` : 'Aangekondigd bij het begin'}${e.push ? ', ook op de telefoon' : ''}` : ''}</small></div><span></span>${e.tot > nu ? html`<button class="knop ${zeker(k) ? 'rood' : ''}" ?disabled=${beheer.bezig} @click=${eerst(k, () => void regel({ d: 'eventweg', id: e.id }))}>${zeker(k) ? 'Zeker?' : e.van > nu ? 'Haal weg' : 'Stop'}</button>` : html`<span></span>`}</div>`;
};
export function evenementen(): TemplateResult {
  const nu = Date.now(),
    l = beheer.regels.events ?? [],
    f = plan,
    groep = (t: string, x: Evenement[]) =>
      x.length ? html`<section class="vak"><h2>${t}<span>${x.length}</span></h2>${x.map(eventrij)}</section>` : nothing;
  return html`<div class="tabkop"><h2>Evenementen</h2>${
    f
      ? html`<button class="knop" @click=${klik(() => {
          plan = null;
          beheer.fout = '';
        })}>Toch niet</button>`
      : nothing
  }</div>${melding()}<p class="in0">Een avond die iedereen tegelijk meemaakt. Hij begint en stopt vanzelf, ook in een dienst die al loopt.</p>
    ${
      f
        ? html`<section class="vak"><h2>Nieuw evenement</h2><div class="blok"><label class="naamveld">Naam<input maxlength="50" autocomplete="off" .value=${live(f.naam)} @input=${(
            e: Event,
          ) => {
            f.naam = (e.target as HTMLInputElement).value;
            ververs();
          }} /></label>${tekstvak(
            'Aankondiging voor spelers',
            f.tekst,
            (t) => {
              f.tekst = t;
            },
            200,
            'Bijvoorbeeld: morgenavond storm in het hele land.',
            2,
          )}
      <label class="naamveld">Weer<select @change=${(e: Event) => {
        f.weer = (e.target as HTMLSelectElement).value as Weertype | '';
        ververs();
      }}>${(Object.entries(EVENTWEER) as [Weertype | '', string][]).map(([k, n]) => html`<option value=${k} ?selected=${k === f.weer}>${n}</option>`)}</select></label>${segment(
        'Hoeveel meldingen?',
        [
          [100, '100%'],
          [150, '1,5x'],
          [200, '2x'],
          [300, '3x'],
        ],
        f.druk,
        (x) => {
          f.druk = x;
        },
      )}${
        f.druk > 100
          ? segment<'' | Dienst>(
              'Voor wie wordt het drukker?',
              [['', 'Alle diensten'], ...DIENSTEN.map((d) => [d, DIENST[d]] as ['' | Dienst, string])],
              f.dienst,
              (x) => {
                f.dienst = x;
              },
            )
          : nothing
      }${segment(
        'Salaris',
        [
          [100, '100%'],
          [125, '125%'],
          [150, '150%'],
          [200, '200%'],
        ],
        f.loon,
        (x) => {
          f.loon = x;
        },
      )}
      <div class="tweevak"><label class="naamveld">Begint<input type="datetime-local" .value=${live(f.van)} @input=${(
        e: Event,
      ) => {
        f.van = (e.target as HTMLInputElement).value;
        ververs();
      }} /></label><label class="naamveld">Eindigt<input type="datetime-local" .value=${live(f.tot)} @input=${(
        e: Event,
      ) => {
        f.tot = (e.target as HTMLInputElement).value;
        ververs();
      }} /></label></div>
      ${segment('Hoe lang vooraf aankondigen?', VOORAF, f.vooraf, (x) => {
        f.vooraf = x;
      })}<label class="vink"><input type="checkbox" .checked=${live(f.push)} @change=${klik(() => {
        f.push = !f.push;
      })} /><span>Stuur dan ook een bericht op de telefoon<small>Alleen aan spelers die berichten hebben aangezet</small></span></label>
      <button class="knop groen groot" ?disabled=${beheer.bezig || f.naam.trim().length < 3} @click=${() => {
        const { dienst, van, tot, ...rest } = f;
        void regel({
          d: 'event',
          event: {
            ...rest,
            ...(dienst && f.druk > 100 ? { dienst } : {}),
            van: Math.max(new Date(van).getTime(), Date.now() - 60_000),
            tot: new Date(tot).getTime(),
          },
        }).then((ok) => {
          if (ok) {
            plan = null;
            ververs();
          }
        });
      }}>Plan dit evenement</button></div></section>`
        : html`<section class="vak"><h2>Nieuw evenement</h2>${SJABLOON.map(
            ([n, m]) =>
              html`<button class="doerij" @click=${klik(() => {
                plan = m();
                beheer.fout = beheer.goed = '';
              })}>${n}${ic.verder}</button>`,
          )}</section>`
    }
    ${groep(
      'Nu bezig',
      l.filter((e) => eventLoopt(e, nu)),
    )}${groep(
      'Gepland',
      l.filter((e) => e.van > nu),
    )}${groep(
      'Voorbij',
      l
        .filter((e) => e.tot <= nu)
        .slice(-8)
        .reverse(),
    )}${avondbeheer()}${seizoenbeheer()}`;
}

/* ---------- Bij één speler: waarschuwen, blokkeren en herstellen ---------- */
const d = {
  wie: '',
  waarsch: [] as Waarschuwing[],
  kopie: [] as Kopie[],
  tekst: '',
  reden: '',
  uren: 24,
  laadt: false,
};
async function haalDossier(sleutel: string): Promise<void> {
  Object.assign(d, { wie: sleutel, waarsch: [], kopie: [], tekst: '', reden: '', uren: 24, laadt: true });
  try {
    const r = await vraagServer<{ waarsch: Waarschuwing[]; kopie: Kopie[] }>('/api/beheer/speler', {
      sleutel,
      doe: 'dossier',
    });
    if (d.wie === sleutel) {
      d.waarsch = r.waarsch;
      d.kopie = r.kopie;
    }
  } catch {
    /* de knoppen werken ook zonder */
  }
  d.laadt = false;
  ververs();
}
/** Haalt het dossier op zodra een andere speler open staat, en geeft de manier om iets te vragen. */
function open(a: SpelerInfo): <T>(x: Record<string, unknown>) => Promise<T> {
  if (d.wie !== a.sleutel) {
    d.wie = a.sleutel;
    queueMicrotask(() => void haalDossier(a.sleutel));
  }
  return <T>(x: Record<string, unknown>): Promise<T> =>
    vraagServer<T>('/api/beheer/speler', { sleutel: a.sleutel, ...x });
}
export function toezicht(a: SpelerInfo): TemplateResult {
  const vraag = open(a);
  return html`${
    a.verdacht?.length
      ? html`<section class="vak"><h2>Controle<span>Niet op de ranglijst</span></h2><p class="in2">De server vond iets dat niet kan kloppen. Dat is geen bewijs. Kijk ernaar en beslis zelf.</p>${a.verdacht.map((x) => html`<div class="doerij"><span>${REDEN[x.reden]}<small>${x.wat} ${datum(x.t)}</small></span></div>`)}<div class="blok"><button class="knop links ${zeker('inorde') ? 'groen' : ''}" ?disabled=${beheer.bezig} @click=${eerst(
          'inorde',
          () =>
            void doe(async () => {
              await vraag({ doe: 'inorde' });
              await haalAccounts();
              return `${a.naam} staat weer op de ranglijst.`;
            }),
        )}>${zeker('inorde') ? 'Zeker? Terug op de ranglijst' : 'Dit is in orde'}</button></div></section>`
      : nothing
  }<section class="vak"><h2>Waarschuwen<span>${d.waarsch.length || ''}</span></h2><div class="blok">${tekstvak(
    'Waarschuwing, de speler moet hem lezen',
    d.tekst,
    (t) => {
      d.tekst = t;
    },
    300,
    'Bijvoorbeeld: blijf aardig in de chat.',
  )}<button class="knop links" ?disabled=${beheer.bezig || d.tekst.trim().length < 5} @click=${() =>
    void doe(async () => {
      await vraag({ doe: 'waarschuw', tekst: d.tekst });
      await haalDossier(a.sleutel);
      await haalAccounts();
      return `${a.naam} is gewaarschuwd.`;
    })}>Stuur waarschuwing</button></div>${[...d.waarsch].reverse().map((w) => html`<div class="doerij"><span>${w.tekst}<small>${datum(w.t)}${w.door ? `, door ${w.door}` : ''}. ${w.gelezen ? `Gelezen ${datum(w.gelezen)}` : 'Nog niet gelezen'}</small></span></div>`)}</section>
    <section class="vak"><h2>Overal uitloggen</h2><div class="blok"><p>Gebruikt iemand anders dit account? Log het dan op elk toestel uit. Het korps en de dienst blijven bewaard.</p><button class="knop links ${zeker('uitlog') ? 'rood' : ''}" ?disabled=${beheer.bezig} @click=${eerst(
      'uitlog',
      () =>
        void doe(async () => {
          await vraag({ doe: 'uitlog' });
          return `${a.naam} is overal uitgelogd.`;
        }),
    )}>${zeker('uitlog') ? 'Echt overal uitloggen?' : 'Log overal uit'}</button></div></section>
    <section class="vak"><h2>Blokkeren<span>${a.dicht ? (a.tot ? `Tot ${datum(a.tot)}` : 'Voorgoed') : ''}</span></h2><div class="blok">${
      a.dicht
        ? html`<p>${a.naam} kan nu niet inloggen.${a.reden ? ` Reden: ${a.reden}` : ''}</p><button class="knop links" ?disabled=${beheer.bezig} @click=${() =>
            void doe(async () => {
              await vraag({ doe: 'open' });
              await haalAccounts();
              return `${a.naam} mag weer spelen.`;
            })}>Haal de blokkade weg</button>`
        : html`${segment('Hoe lang?', DUREN, d.uren, (x) => {
            d.uren = x;
          })}<label class="naamveld">Reden, de speler leest dit<input maxlength="160" autocomplete="off" .value=${live(d.reden)} @input=${(
            e: Event,
          ) => {
            d.reden = (e.target as HTMLInputElement).value;
            ververs();
          }} /></label><button class="knop links ${zeker('blok') ? 'rood' : ''}" ?disabled=${beheer.bezig} @click=${eerst(
            'blok',
            () =>
              void doe(async () => {
                await vraag({ doe: 'dicht', uren: d.uren, tekst: d.reden });
                await haalAccounts();
                return `${a.naam} is geblokkeerd${d.uren ? `, ${DUREN.find(([u]) => u === d.uren)?.[1] ?? ''}` : ''}.`;
              }),
          )}>${zeker('blok') ? `Echt blokkeren${d.uren ? '' : ', voorgoed'}?` : 'Blokkeer'}</button>`
    }</div></section>`;
}
export function reservekopieen(a: SpelerInfo, zetKorps: (k: Korps) => void): TemplateResult {
  const vraag = open(a);
  return html`<section class="vak"><h2>Reservekopieën<span>${d.kopie.length || ''}</span></h2><div class="blok"><p>Elke dag dat iemand speelt, bewaart het spel vanzelf een kopie van het korps. Dat gebeurt ook vlak voordat jij iets verandert.</p><button class="knop links" ?disabled=${beheer.bezig || !a.korps} @click=${() =>
    void doe(async () => {
      d.kopie = (await vraag<{ kopie: Kopie[] }>({ doe: 'kopie' })).kopie;
      return 'De kopie is gemaakt.';
    })}>Maak nu een kopie</button></div>
      ${d.kopie.map(
        (k) =>
          html`<div class="spelerrij"><div><b>${datum(k.t)}</b><small>${k.waarom}. ${k.kort.basis}, ${euro(k.kort.geld)}, ${k.kort.wagens} voertuigen, ${mensen(k.kort.mensen)}, ${k.kort.missies} meldingen</small></div><span></span><button class="knop ${zeker(`k${k.id}`) ? 'rood' : ''}" ?disabled=${beheer.bezig} @click=${eerst(
            `k${k.id}`,
            () =>
              void doe(async () => {
                const r = await vraag<{ korps: Korps; kopie: Kopie[] }>({ doe: 'terug', id: k.id });
                d.kopie = r.kopie;
                zetKorps(r.korps);
                await haalAccounts();
                return `Het korps van ${a.naam} is teruggezet.`;
              }),
          )}>${zeker(`k${k.id}`) ? 'Zeker?' : 'Zet terug'}</button></div>`,
      )}${d.kopie.length ? nothing : leeg(d.laadt ? 'De kopieën worden opgehaald' : 'Nog geen kopieën.')}</section>`;
}
