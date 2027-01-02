import { arrestanten, celWachters, herstellers } from './vervoer';
import { GROEP, groepenHier, groepVan } from '../spel/groep';
import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { vast, type Eenheid } from '../spel/eenheden';
import {
  beller,
  nummerTekst,
  terugTeBellen,
  gebied,
  gesprekNu,
  kanBellen,
  incidentNu,
  klok,
  portoVoor,
  vanAnder,
  vrij,
  wachtOp,
  wachtrij,
  wieDoet,
  type Gesprek,
  type Incident,
  type Porto,
  type Spel,
} from '../spel/sim';
import { soort } from '../spel/meldingen';
import { opKleur } from '../spel/stand';
import { namen } from '../spel/taken';
import { EXTERN } from '../spel/zorg';
import { geldknop, knoppen, tempo } from './balk';
import { magAntwoord, openChat } from './chat';
import { tegel } from './eenheden';
import { ic } from './icons';
import { minibalk } from './voortgang';
import {
  afgerond,
  alarmering,
  gegevens,
  incidentknoppen,
  inzetDelen,
  kladblok,
  patient,
  patientenVan,
  tabrij,
  tabsVan,
} from './incident';
import { snelVan } from '../spel/nummers';
import { deeltDienst } from '../spel/incidentfilter';
import { inLijst, lijstknoppen, lijstTelling } from './incidentvensters';
import { belSnel, standVan } from './toestel';
import { kaartvlak } from './kaartscherm';
import { ledklok } from './klok';
import { agendaknop } from './agenda';
import { opschalen, weerknop } from './opschaal';
import { paneel } from './paneel';
import {
  ACCOUNT,
  duurTekst,
  keur,
  mijnTaken,
  plekNaam,
  samen,
  st,
  stuur,
  toestand,
  ui,
  ververs,
  waarTekst,
  type Scherm,
} from './staat';
import { opneemtoets } from './sneltoetsen';
import {
  buitenlijst,
  eerder,
  invulvelden,
  locatieVenster,
  LIJN,
  naam,
  op,
  portolijst,
  portoNu,
  praatknop,
  vragenlijst,
  wie,
  zegbalk,
  vertelknoppen,
} from './telefoon';
import { teVervoeren } from './zorg';
import { eigenWand, handvat, indeelbalk, indelingKnoppen, vakStijl } from './werkplekindeling';

/** Eén beeldscherm. De titelbalk zet het groot in beeld, over het hele venster. */
const groot = (n: Scherm) => (): void => {
  ui.scherm = n;
  ui.groot = true;
  ververs();
};
const monitor = (klas: string, titel: unknown, n: Scherm, inhoud: unknown, rechts: unknown = nothing): TemplateResult =>
  html`<section class="mon ${klas}" style=${vakStijl(klas)}><div class="beeld"><header>${handvat(klas)}${typeof titel === 'string' ? html`<h2>${titel}</h2>` : titel}<span>${rechts}</span><button aria-label="Groot in beeld" title="Groot in beeld" @click=${groot(n)}>${ic.groot}</button></header>${inhoud}</div>${handvat(klas, true)}</section>`;

/* ---------- Bovenste rij ---------- */
/** Wie er rijdt, of wie er straks komt. */
const rijdt = (x: Spel, i: Incident): string => {
  const l = i.eenheden.length ? i.eenheden : i.ingezet.length ? [] : wachtOp(x, i).map((e) => e.id);
  return `${l[0] ?? ''}${l.length > 1 ? ` +${l.length - 1}` : ''}`;
};
function incidenten(x: Spel): TemplateResult {
  const nu = incidentNu(x, st.ik),
    zichtbaar = inLijst(x),
    l = opKleur(x).filter((q) => zichtbaar(q.i)),
    kies = (i: Incident) => (): void => {
      const g = gesprekNu(x, st.ik);
      if (g) ui.ander = g.id;
      stuur({ d: 'kies', incident: i.id });
      ververs();
    };
  return monitor(
    'm-lijst',
    'Incidenten',
    2,
    html`<div class="rol"><table><thead><tr><th>Prio</th><th>Melding</th><th>Plaats</th><th>Tijd</th><th>Stand</th><th>Eenheid</th></tr></thead><tbody>${l.map(
      ({ i, kleur }) =>
        html`<tr class="kies k-${kleur} ${i.id === nu?.id ? 'nu' : ''}" tabindex="0" aria-current=${i.id === nu?.id} @click=${kies(i)} @keydown=${(
          e: KeyboardEvent,
        ) => {
          if (e.key === 'Enter') kies(i)();
        }}><td>${i.prio ?? '?'}</td><td><b>${i.soort ? soort(i.soort).naam : 'Soort onbekend'}</b></td><td title=${waarTekst(i)}>${waarTekst(i)}</td><td>${klok(x, i.gemaakt, false)}</td><td title=${toestand(x, i)}>${toestand(x, i).replace(/^Wacht op .*?(?=, ±|$)/, 'Wacht')}${minibalk(x, i)}</td><td>${rijdt(x, i)}</td></tr>`,
    )}</tbody></table>${l.length ? nothing : html`<p class="leeg">Er staan geen incidenten open.</p>`}</div>`,
    html`${lijstTelling(x, l.length) ? `${lijstTelling(x, l.length)}${deeltDienst(x, mijnTaken(x)) ? '' : ' open'}` : ''}${lijstknoppen(x)}`,
  );
}
function rechtsboven(x: Spel): TemplateResult {
  const pat = teVervoeren(x),
    zonder = pat.filter((p) => !p.naar).length + celWachters(x),
    cellen = arrestanten(x),
    tab = (k: typeof ui.bord, n: string, t = 0): TemplateResult =>
      html`<button role="tab" class="schermtab" aria-selected=${ui.bord === k} @click=${() => {
        ui.bord = k;
        ververs();
      }}>${n}${t ? html` <i>${t}</i>` : nothing}</button>`;
  return monitor(
    'm-bord',
    html`<div class="schermtabs" role="tablist">${tab('eenheden', 'Eenheden')}${tab('zorg', cellen === nothing ? 'Patiënten' : 'Zorg en cellen', zonder)}</div>`,
    ui.bord === 'zorg' ? 5 : 4,
    ui.bord === 'zorg'
      ? html`<div class="rol">${pat.map((p) => patient(x, p))}${pat.length ? nothing : html`<p class="leeg">Nu geen patiënten.</p>`}${herstellers(x)}${cellen === nothing ? nothing : html`<h3 class="tussen">Cellen en arrestanten</h3>${cellen}`}</div>`
      : html`<div class="rol bord">${groepenHier(x).map((d) => {
          const l = x.eenheden.filter((e) => groepVan(vast(e.id)) === d && !vast(e.id).weg);
          return l.length
            ? html`<div class="bordrij"><b class="dienst ${d}" title=${GROEP[d]}>${GROEP[d][0]}</b><div>${l.map((e) => tegel(x, e))}</div></div>`
            : nothing;
        })}</div>`,
    `${x.eenheden.filter(vrij).length} vrij`,
  );
}

/* ---------- Onderste rij ---------- */
const spreker = (r: string): string => (r === 'j' ? 'Jij' : r === 'b' ? 'Beller' : '');
/** Het gesprek als verslag: wie zei wat. */
const verslag = (g: Gesprek, ander = 'Jij'): TemplateResult =>
  html`<div class="regels ${g.extern ? 'instantie' : ''}" id="regels" aria-live="polite">${g.regels.map((r, n) => html`<p class="zin ${r.w} ${n === g.regels.length - 1 ? 'laatst' : ''}"><span>${r.w === 'j' ? ander : g.extern && r.w === 'b' ? EXTERN[g.extern].naam : spreker(r.w)}</span>${r.t}</p>`)}${g.bezig || ui.hoort ? html`<p class="zin"><span>${ui.hoort ? 'Jij' : g.extern ? EXTERN[g.extern].naam : 'Beller'}</span>…</p>` : nothing}</div>`;
function aanname(x: Spel, g: Gesprek | undefined): TemplateResult {
  const bezig = vanAnder(x, st.ik).filter((q) => mijnTaken(x).includes('bel') || !!q.incident),
    mee = g ? undefined : (bezig.find((q) => q.id === ui.lees) ?? bezig.find((q) => `-${q.id}` !== ui.lees)),
    wacht = x.gesprekken.filter((q) => q.status === 'wacht').length + wachtrij(x).length,
    mijn = mijnTaken(x).includes('bel');
  const kop = (q: Gesprek, tekst: string, klas: string): TemplateResult =>
    html`<div class="lijnkop ${klas}"><strong>${q.extern ? beller(x, q).naam : `${LIJN[q.lijn]}, ${q.lijn === '112' ? 'omgeving ' : ''}${gebied(x, q)}`}</strong><span>${tekst}</span><b>${duurTekst(x.tijd - q.opgenomen!)}</b></div>`;
  return monitor(
    'm-aanname',
    'Aanname',
    1,
    g
      ? html`${kop(g, g.extern ? '' : naam(x, g), g.lijn)}${locatieVenster(x, g)}${verslag(g)}${ui.fout ? html`<p class="fout" role="alert">${ui.fout}</p>` : nothing}${vertelknoppen(x, g)}<div class="vragenvak">${g.extern ? buitenlijst(x, g, g.extern) : vragenlijst(x, g)}</div>${zegbalk()}`
      : mee
        ? html`${kop(mee, `Gesprek van ${wie(x, mee)}`, 'ander')}${verslag(mee, wie(x, mee))}<div class="vragenvak meelees">${mee.extern ? nothing : vragenlijst(x, undefined, mee)}</div>`
        : html`<div class="rol"><p class="leeg">${wachtrij(x).length ? (mijn ? 'De telefoon gaat. Neem op met de telefoon op je bureau' + opneemtoets() + '.' : `Er belt iemand. ${namen(wieDoet(x, 'bel'))} ${wieDoet(x, 'bel').length > 1 ? 'doen' : 'doet'} de telefoon.`) : 'Geen gesprek.'}</p>${eerder(x)}</div>`,
    wacht ? `${wacht} in de wacht` : nothing,
  );
}
function incident(x: Spel, g: Gesprek | undefined): TemplateResult {
  const i = incidentNu(x, st.ik),
    nieuw = !!g && !g.extern && !g.incident && g.lijn !== 'oms';
  if (g && !g.extern && ((nieuw && ui.ander !== g.id) || (mijnTaken(x).every((t) => t === 'bel') && !!g.incident)))
    return monitor(
      'm-incident',
      g.incident ? `Incident ${g.incident}` : 'Nieuw incident',
      1,
      html`<div class="rol nieuw">${invulvelden(x, g)}</div>`,
      'Vul in wat de beller vertelt',
    );
  const terug = nieuw
    ? html`<button class="terugnieuw" @click=${() => {
        ui.ander = '';
        ververs();
      }}>${ic.terug} Terug naar het nieuwe incident</button>`
    : nothing;
  if (!i || i.status === 'gesloten')
    return monitor(
      'm-incident',
      'Incident',
      2,
      html`${terug}<div class="rol"><p class="leeg">${x.incidenten.some((q) => q.status !== 'gesloten') ? 'Kies een incident in de lijst.' : 'Een incident maak je tijdens een gesprek.'}</p>${x.cijfers.length ? html`<h3 class="tussen">Afgerond</h3>${afgerond(x)}` : nothing}</div>`,
    );
  const { tabs, tab } = tabsVan(x, i);
  return monitor(
    'm-incident',
    `Incident ${i.id}`,
    2,
    html`${terug}${tabrij(tabs, tab)}${tab === 'gegevens' ? html`<div class="rol veldvak">${gegevens(x, i)}</div><h3 class="tussen">Kladblok</h3><div class="kladvak">${kladblok(x, i)}</div>` : html`<div class="rol">${tab === 'patienten' ? patientenVan(x, i) : tab === 'groot' ? opschalen(x, i) : alarmering(x, i)}</div>`}<div class="actierij">${incidentknoppen(x, i)}</div>`,
    toestand(x, i),
  );
}
function inzet(x: Spel): TemplateResult {
  const i = incidentNu(x, st.ik);
  if (!i || i.status === 'gesloten')
    return monitor('m-inzet', 'Inzet', 2, html`<p class="leeg">Kies eerst een incident.</p>`);
  const d = inzetDelen(x, i);
  return monitor(
    'm-inzet',
    'Inzet',
    2,
    html`<div class="inzetknoppen">${d.knoppen}</div>${d.uitleg}<div class="rol">${d.lijst}</div><div class="alarmknop">${d.alarm}</div>`,
    d.extra === nothing ? `voor ${i.id}` : d.extra,
  );
}

/* ---------- Op het bureau ---------- */
interface Toets {
  naam: string;
  sub?: unknown;
  klas?: string;
  doe?: () => void;
  uit?: boolean;
  uitleg?: string;
}
const toets = (t: Toets): TemplateResult =>
  html`<button class="toets ${t.klas ?? ''}" ?disabled=${t.uit || !t.doe} title=${t.uitleg ?? nothing} @click=${t.doe ?? nothing}><b>${t.naam}</b>${t.sub ? html`<span>${t.sub}</span>` : nothing}</button>`;
const STIL: Toets[] = ['112', '112', 'Zorglijn', 'Politielijn', 'Brandmelder', '112', '112', '112'].map((naam) => ({
  naam,
}));
function telefoonpaneel(x: Spel, g: Gesprek | undefined): TemplateResult {
  const mijn = mijnTaken(x).includes('bel'),
    belt = wachtrij(x),
    wacht = x.gesprekken.filter((q) => q.status === 'wacht'),
    eerste = belt[0] ?? wacht[0],
    duur = (t: number): string => duurTekst(x.tijd - t),
    lijn = (q: Gesprek): string => (q.extern ? beller(x, q).naam : LIJN[q.lijn]);
  const lijnen: Toets[] = [
    ...(g
      ? [
          {
            naam: lijn(g),
            sub: `In gesprek, ${duur(g.opgenomen!)}`,
            klas: 'groen',
            doe: () => {},
            uitleg: 'Je bent in gesprek',
          },
        ]
      : []),
    ...belt.map((q) => ({
      naam: lijn(q),
      sub: `${gebied(x, q)}, ${duur(q.begon)}`,
      klas: mijn ? 'rood gaat' : 'vanander',
      doe: () => op(q.id),
      uitleg: mijn
        ? g && q.lijn !== 'oms'
          ? 'Je beller gaat even in de wacht'
          : 'Neem op'
        : `Voor ${namen(wieDoet(x, 'bel'))}. Tik om over te nemen`,
    })),
    ...wacht.map((q) => ({
      naam: lijn(q),
      sub: `In de wacht, ${duur(q.wachtOp!)}`,
      klas: 'oranje',
      doe: () => op(q.id),
      uitleg: 'Haal terug',
    })),
    ...vanAnder(x, st.ik).map((q) => ({
      naam: lijn(q),
      sub: `${wie(x, q)}, ${duur(q.opgenomen!)}`,
      klas: 'vanander',
      uit: !!g,
      doe: () => {
        ui.lees = q.id;
        ververs();
      },
      uitleg: 'Lees mee',
    })),
  ];
  const i = incidentNu(x, st.ik),
    over = i?.status === 'open' ? i : undefined,
    melder = over && terugTeBellen(x, over.zaak),
    vrij = kanBellen(x, st.ik),
    waarom = g && !vrij ? 'Je bent in gesprek' : over ? `Over ${over.id}` : 'Kies eerst een incident';
  return html`<section class="toestel" aria-label="Telefoon"><div class="ruit"><div class="lijnen"><h3>Lijnen</h3><div class="toetsen">${[...lijnen, ...STIL.slice(0, Math.max(0, 8 - lijnen.length))].map(toets)}</div></div>
    <div class="belzelf"><h3>Bel zelf${over ? `, over ${over.id}` : ''}</h3><div class="toetsen">${toets({
      naam: 'Toestel',
      sub: 'Toetsen',
      klas: 'groen',
      doe: () => {
        ui.venster = 'bellen';
        ververs();
      },
      uitleg: 'Toets een nummer in, of bel een eerdere beller terug',
    })}${toets({ naam: 'Melder', sub: !over ? 'Terugbellen' : melder ? nummerTekst(x, melder) : 'Nummer onbekend', klas: 'blauw', uit: !melder || !!g, doe: () => stuur({ d: 'terugbel', incident: over!.id }), uitleg: over && !g && !melder ? 'Vraag tijdens het gesprek naar het terugbelnummer' : waarom })}${snelVan(
      x.kamer,
    ).map((q) => {
      const s = standVan(x, q, over?.id);
      return toets({
        naam: `${q.toets} ${q.naam}`,
        sub: s.sub || undefined,
        klas: s.wil ? 'oranje' : 'blauw',
        uit: !over || !vrij || s.gebeld,
        doe: () => belSnel(x, q, over!.id),
        uitleg: `${waarom}, ${q.nr}${g && vrij ? '. Je beller gaat in de wacht' : ''}`,
      });
    })}</div></div></div>
    <div class="grotetoetsen"><button data-les="opnemen" class="toets groot groen ${eerste && mijn && !g ? 'gaat' : ''}" ?disabled=${!eerste} title="Neem op${opneemtoets()}" @click=${() => {
      if (eerste) op(eerste.id);
    }}>${ic.bel}${eerste?.lijn === 'oms' && eerste.status === 'belt' ? 'Neem aan' : !belt.length && wacht.length ? 'Haal terug' : 'Neem op'}</button>${g && !g.extern ? html`<button class="toets groot wachttoets" title="De beller blijft aan de lijn" @click=${() => stuur({ d: 'wacht' })}>${ic.pauze}In de wacht</button>` : nothing}<button data-les="ophangen" class="toets groot rood" ?disabled=${!g} @click=${() => stuur({ d: 'ophangen' })}>${ic.op}Ophangen</button>${praatknop('toets groot', !g, 'Houd vast en praat')}</div></section>`;
}
/** Het nieuwste bericht waar je nog iets op moet zeggen. */
const teBeantwoorden = (x: Spel): Porto | undefined => {
  const mijn = mijnTaken(x);
  return x.porto.findLast(
    (p) =>
      portoVoor(p, mijn) &&
      (magAntwoord(x, p) ||
        (p.vraag &&
          p.antwoord === undefined &&
          !['bestemming', 'cel', 'bed'].includes(p.soort ?? '') &&
          !p.rol &&
          !p.extern)),
  );
};
function portopaneel(x: Spel): TemplateResult {
  const { wil, berichten } = portoNu(x),
    antw = teBeantwoorden(x),
    lijst = x.eenheden.filter((e) => e.status !== 'BD'),
    laatst = berichten.find((p) => lijst.some((e) => e.id === p.eenheid))?.eenheid,
    aan = lijst.some((e) => e.id === ui.aan) ? ui.aan : (laatst ?? lijst[0]?.id ?? '');
  const waarover = (e: Eenheid): string => {
    const i = x.incidenten.find((q) => q.id === e.incident);
    return i?.soort ? soort(i.soort).naam : e.rit ? plekNaam(e.rit.naar) : 'Spraakaanvraag';
  };
  return html`<section class="toestel" aria-label="Porto"><div class="ruit"><div class="wilvak"><h3>Wil iets zeggen</h3><div class="toetsen onder">${wil.map(({ e, q }) => toets({ naam: e.id, sub: q.urgent ? 'Dringend' : waarover(e), klas: q.urgent ? 'rood gaat' : 'oranje', doe: () => stuur({ d: 'kom', eenheid: e.id }), uitleg: 'Kom maar' }))}${wil.length ? nothing : html`<p>Niemand</p>`}</div></div>
    <div class="berichtvak"><h3>Berichten</h3><div class="rol">${portolijst(x, [], berichten)}</div><form @submit=${(
      e: Event,
    ) => {
      e.preventDefault();
      const t = ui.aantekst.trim();
      if (!t || !aan) return;
      ui.aantekst = '';
      stuur({ d: 'vrijuit', eenheid: aan, tekst: t });
      ververs();
    }}><select aria-label="Aan wie" .value=${live(aan)} @change=${(e: Event) => {
      ui.aan = (e.target as HTMLSelectElement).value;
      ververs();
    }}>${lijst.map((e) => html`<option value=${e.id} ?selected=${e.id === aan}>${e.id}</option>`)}</select><input aria-label="Bericht aan ${aan}" autocomplete="off" maxlength="160" placeholder="Typ een bericht" .value=${live(ui.aantekst)} @input=${(
      e: Event,
    ) => {
      ui.aantekst = (e.target as HTMLInputElement).value;
    }} /><button aria-label="Verstuur">${ic.stuur}</button></form></div></div>
    <div class="grotetoetsen"><button data-les="kom" class="toets groot groen" ?disabled=${!wil.length} @click=${() => stuur({ d: 'kom', eenheid: wil[0].e.id })}>${ic.porto}Kom maar</button><button data-les="begrepen" class="toets groot blauw" ?disabled=${!antw} title=${antw ? `Aan ${antw.eenheid}` : nothing} @click=${() => {
      if (antw) stuur({ d: 'porto', id: antw.id });
    }}>${ic.ok}Begrepen</button><button class="toets groot" @click=${() => openChat()}>${ic.lijst}Chat</button></div></section>`;
}

/* ---------- De wand ---------- */
function wand(x: Spel): TemplateResult {
  const ploeg =
    samen.code && samen.leden.length
      ? samen.leden.map((l) => ({ wie: l.wie, naam: l.naam }))
      : [{ wie: st.ik, naam: ACCOUNT || keur.naam || 'Jij' }];
  return html`<header class="wand"><div class="bordjes ${ploeg.length > 3 ? 'veel' : ''}">${ploeg.map((p) => {
    const belt = !!gesprekNu(x, p.wie);
    return html`<button class="bordje" title="${p.naam}, ${belt ? 'in gesprek' : 'vrij'}" @click=${() => {
      ui.venster = 'samen';
      ververs();
    }}><i class=${belt ? 'aan' : ''}></i><span>${ploeg.length > 3 ? html`<b>${p.naam.slice(0, 2)}</b>` : html`<b>${p.naam}</b>${belt ? 'in gesprek' : 'vrij'}`}</span></button>`;
  })}${ui.kijkers ? html`<span class="kijkt">${ic.oog} Beheer kijkt mee</span>` : nothing}</div><div class="ledvak">${ledklok(klok(x))}${weerknop(x)}${agendaknop(x)}</div><div class="bediening"><button class="knop krapknop" @click=${groot(3)}>${ic.kaart} Kaart</button><button class="knop krapknop" @click=${groot(4)}>${ic.wagen} Eenheden</button>${indelingKnoppen()}${geldknop(x)}${tempo(x)}${knoppen(x)}</div></header>`;
}
export function werkplek(x: Spel, hint: TemplateResult): TemplateResult {
  const g = gesprekNu(x, st.ik);
  if (ui.ander && ui.ander !== g?.id) ui.ander = '';
  return html`<div class="wp">${wand(x)}<div class="wpboven">${hint}${indeelbalk()}</div><main class="wpschermen ${eigenWand() ? 'eigenindeling' : ''}">${incidenten(x)}${monitor('m-kaart', 'Kaart', 3, kaartvlak())}${rechtsboven(x)}${aanname(x, g)}${incident(x, g)}${inzet(x)}</main><div class="bureau">${telefoonpaneel(x, g)}${portopaneel(x)}</div>${ui.paneel ? paneel(x) : nothing}</div>`;
}
