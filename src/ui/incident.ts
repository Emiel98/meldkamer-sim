import { GROEP, groepenHier, groepVan, nodigGroep, type Groep } from '../spel/groep';
import { waterTekst } from '../spel/tank';
import { VUUR } from '../spel/water';
import { bakkeuze, kanOok } from './bak';
import { droneknop } from './drone';
import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { DIENST, isExtra, ROL, STATUS, vast, vloot, type Eenheid, type Nodigrol, nodigNaam } from '../spel/eenheden';
import { basisRollen, heeftRol } from '../spel/uitvoering';
import { heeftInzet, isKmsoort, soort } from '../spel/meldingen';
import { plek } from '../spel/gebied';
import { wieIs } from '../spel/persoon';
import { AFD, EXTERN, GEVAREN, KLEUR, type ExternId, type Patient } from '../spel/zorg';
import {
  eenheid,
  kanBellen,
  incidentNu,
  klok,
  patCode,
  patienten,
  schatting,
  uitleg,
  verwacht,
  eerder,
  vrij,
  wieDoet,
  wachtOp,
  hierna,
  kanHierna,
  magHeen,
  nietVrijVoor,
  vlootVoor,
  nogDuur,
  omleiding,
  ziekenhuisKeuzes,
  type Incident,
  type Spel,
  type Voor,
} from '../spel/sim';
import { namen } from '../spel/taken';
import { standkleur } from '../spel/stand';
import { openChat } from './chat';
import { ic } from './icons';
import { minibalk, voortgangbalk } from './voortgang';
import { inLijst, lijstknoppen, lijstTelling } from './incidentvensters';
import { toonOpKaart } from './kaartscherm';
import type { Routes } from '../spel/route';
import { bekendeRoutes, routes, routesVoorLijst } from './net';
import {
  BEHEER,
  celKeuze,
  cijferKlas,
  diensten,
  duurTekst,
  getal,
  mijnTaken,
  vanMij,
  minuten,
  openEenheid,
  opWerkplek,
  over,
  plekNaam,
  prioKeuze,
  st,
  statusVlak,
  stuur,
  toestand,
  ui,
  vak,
  ververs,
  waarTekst,
} from './staat';
import { eigenNaam, klein } from '../spel/namen';
import { kanGroot, KORT, opschalen, vraagtGroot } from './opschaal';
import { ritVelden } from './telefoon';
import { jaagt } from '../spel/bijzonder';
import { samenMet } from '../spel/sim/samenvoegen';
import { openProbleem } from './probleem';
import { magVoorstel, vastleggen } from './voorstel';
import { plekKeuze, soortKeuze } from './zoekveld';

/** Alle open incidenten, dringend eerst. */
export function incidentenlijst(x: Spel, na: () => void = () => {}): TemplateResult {
  const i = incidentNu(x, st.ik),
    kies = (q: Incident): void => {
      na();
      stuur({ d: 'kies', incident: q.id });
    },
    // Wat op jou wacht, staat bovenaan: een mislukte alarmering, en daarna wat dicht kan.
    rang = (q: Incident): number =>
      q.status === 'afgehandeld' ? 1 : q.eenheden.some((e) => eenheid(x, e).mislukt) ? 0 : 2,
    lijst = [...x.incidenten]
      .filter((q) => q.status !== 'gesloten')
      .filter(inLijst(x))
      .sort((a, b) => rang(a) - rang(b) || (a.prio ?? 9) - (b.prio ?? 9) || a.gemaakt - b.gemaakt);
  return vak(
    'lijst',
    'Openstaande incidenten',
    html`<div class="rol"><table><thead><tr><th>Prio</th><th>Tijd</th><th>Nummer</th><th>Diensten</th><th>Soort</th><th>Plaats</th><th class="breed">Eenheden</th><th>Toestand</th></tr></thead><tbody>${lijst.map(
      (q) =>
        html`<tr class="kies k-${standkleur(x, q)} ${q.id === i?.id ? 'nu' : ''} ${q.status === 'afgehandeld' ? 'af' : rang(q) === 0 ? 'mis' : ''}" tabindex="0" @click=${() => kies(q)} @keydown=${(
          e: KeyboardEvent,
        ) => {
          if (e.key === 'Enter') kies(q);
        }}><td><span class="pr p${q.prio ?? 0}">${q.prio ?? '?'}</span></td><td class="nietklein">${klok(x, q.gemaakt, false)}</td><td class="nietklein nr">${q.id}</td><td class="nietklein">${diensten(q).map((d) => html`<span class="dienst ${d}">${DIENST[d][0]}</span>`)}</td><td><b>${q.soort ? soort(q.soort).naam : 'Soort onbekend'}</b><small class="alleenklein">${waarTekst(q)}</small></td><td class="nietklein waar" title=${waarTekst(q)}>${waarTekst(q)}</td><td class="nietklein breed">${q.eenheden.length}</td><td>${toestand(x, q)}${minibalk(x, q)}</td></tr>`,
    )}</tbody></table>${lijst.length ? nothing : html`<p class="leeg">${x.incidenten.some((q) => q.status !== 'gesloten') ? 'Er staat nu niets open voor jouw dienst. ' : 'Er staan geen incidenten open. '}Een incident maak je tijdens een gesprek, of met Nieuw.</p>`}</div>`,
    html`${lijstTelling(x, lijst.length)}${lijstknoppen(x)}`,
  );
}
export function incidenten(x: Spel): TemplateResult {
  const i = incidentNu(x, st.ik);
  return html`<main class="rooster r2">
    ${incidentenlijst(x)}
    ${i && i.status !== 'gesloten' ? html`${details(x, i)}${inzet(x, i)}${klad(x, i)}` : html`<section class="vak"><h2>Incident</h2><p class="leeg">Kies een incident in de lijst.</p></section><section class="vak"><h2>Inzet</h2></section><section class="vak"><h2>Afgerond</h2><div class="rol">${afgerond(x)}</div></section>`}
  </main>`;
}

/** Wat klaar is, met je cijfer. */
export const afgerond = (x: Spel): TemplateResult[] =>
  [...x.cijfers].reverse().map(
    (c) =>
      html`<button class="een" @click=${() => {
        ui.oordeel = c;
        ververs();
      }}><span class="st ${cijferKlas(c.cijfer)}">${getal(c.cijfer)}</span><b>${c.titel}</b><small>${c.plaats}</small><span></span></button>`,
  );

type Inctab = typeof ui.incTab;
/** De tabbladen van een incident. Een getal boven nul vraagt aandacht, onder nul is alleen een aantal. */
export function tabsVan(x: Spel, i: Incident): { tabs: [Inctab, string, number][]; tab: Inctab } {
  const pat = patientenLijst(x, i).length,
    mis = i.eenheden.filter((e) => eenheid(x, e).mislukt).length,
    zonder = i.soort === 'arrestant' || !!jaagt(x, i) || (!!i.soort && !!soort(i.soort).bel);
  const groot = kanGroot(i);
  return {
    tabs: [
      ['gegevens', 'Gegevens', 0],
      ...(zonder ? [] : [['patienten', 'Patiënten', -pat] as [Inctab, string, number]]),
      ['alarm', 'Alarmering', mis || -i.alarmen.length],
      ...(groot
        ? [['groot', jaagt(x, i) ? 'Achtervolging' : 'Opschalen', vraagtGroot(x, i)] as [Inctab, string, number]]
        : []),
    ],
    tab: (zonder && ui.incTab === 'patienten') || (!groot && ui.incTab === 'groot') ? 'gegevens' : ui.incTab,
  };
}
export const tabrij = (tabs: [Inctab, string, number][], tab: Inctab): TemplateResult =>
  html`<div class="tabrij" role="tablist">${tabs.map(
    ([k, n, t]) =>
      html`<button role="tab" aria-selected=${tab === k} @click=${() => {
        ui.incTab = k;
        ververs();
      }}>${n}${t ? html`<span class="tel ${t < 0 ? 'rustig' : ''}">${Math.abs(t)}</span>` : nothing}</button>`,
  )}</div>`;
const patientenLijst = (x: Spel, i: Incident): Patient[] => patienten(x, i.zaak).filter((p) => p.bekend !== undefined);
export function patientenVan(x: Spel, i: Incident): TemplateResult | TemplateResult[] {
  const l = patientenLijst(x, i);
  return l.length
    ? l.map((p) => patient(x, p))
    : html`<p class="leeg">Nog geen patiënten bekend. De eenheid ter plaatse geeft ze door.</p>`;
}
/** Waar het is, wat er speelt en wat bijzonder is. */
export function gegevens(x: Spel, i: Incident): TemplateResult {
  const zet = (veld: Voor) => stuur({ d: 'form', incident: i.id, veld }),
    isRit = i.soort === 'vervoer' || i.soort === 'arrestant';
  return html`<div class="velden"><label class="heel">Straat en plaats${plekKeuze(`ip${i.id}`, i.plek, (p, nr) => zet({ plek: p, ...(nr ? { nr } : {}) }), { nr: i.nr })}</label><label>Nummer of aanwijzing<input .value=${i.nr ?? ''} maxlength="60" @change=${(e: Event) => zet({ nr: (e.target as HTMLInputElement).value.trim() })} /></label><div class="veld">Prioriteit${prioKeuze(i.prio, (p) => zet({ prio: p }))}</div><label class="heel">Soort melding${soortKeuze(`i${i.id}`, i.soort, (k) => zet({ soort: k }))}</label>${x.zaken[i.zaak].vervolg ? html`<label class="heel">Bestemming${celKeuze(i.rit?.naar, (p) => zet({ rit: { ...i.rit, naar: p } }))}</label>` : isRit ? ritVelden(x, i, zet, i.id) : nothing}
        <div class="heel veld">Bijzonderheden<div class="chips">${GEVAREN.map(([k, n]) => html`<button class="chip ${i.gevaren.includes(k) ? 'gevaar' : ''}" aria-pressed=${i.gevaren.includes(k)} @click=${() => stuur({ d: 'gevaar', incident: i.id, wat: k })}>${n}</button>`)}</div></div>
        ${samenkeuze(x, i)}${externen(x, i)}</div>`;
}
const naamKort = (i: Incident): string => `${i.soort ? soort(i.soort).naam : 'Soort onbekend'}, ${waarTekst(i)}`;
/** Staan er twee incidenten van hetzelfde open? Alleen wat dicht bij elkaar ligt, staat in de lijst. */
function samenkeuze(x: Spel, i: Incident): TemplateResult | typeof nothing {
  const l = samenMet(x, i);
  if (!l.length) return nothing;
  return html`<label class="heel">Samenvoegen met een ander incident<select class="koppel" @change=${(e: Event) => {
    const v = e.target as HTMLSelectElement;
    if (!v.value) return;
    ui.voeg = v.value;
    ui.venster = 'voegsamen';
    v.value = '';
    ververs();
  }}><option value="">Kies een incident in de buurt</option>${l.map((j) => html`<option value=${j.id}>${j.id}, ${naamKort(j)}</option>`)}</select></label>`;
}
export function voegvenster(i: Incident, j: Incident, dicht: () => void): TemplateResult {
  const n = j.eenheden.length,
    weg = (): void => {
      dicht();
      ververs();
    };
  return html`<p>Dit incident blijft: <b>${i.id}</b>, ${naamKort(i)}.</p><p>Dit gaat erin op: <b>${j.id}</b>, ${naamKort(j)}.</p><p>${n ? `${n === 1 ? 'De eenheid, het' : `De ${n} eenheden, het`} kladblok en de bellers gaan mee.` : 'Het kladblok en de bellers gaan mee.'} Dit kun je niet terugdraaien. Doe het alleen als het echt om hetzelfde gaat.</p><div class="actierij los"><button class="knop" @click=${weg}>Toch niet</button><button class="knop groen" @click=${() => {
    stuur({ d: 'samen', incident: i.id, met: j.id });
    weg();
  }}>Voeg samen</button></div>`;
}
/** Wat klaar is, gaat meteen dicht. Loopt het nog, dan vraagt het spel eerst of je dat echt wilt. */
export function sluit(i: Incident): void {
  if (i.status === 'afgehandeld') return stuur({ d: 'sluit', incident: i.id });
  ui.venster = 'sluiten';
  ververs();
}
export function sluitvenster(i: Incident, dicht: () => void): TemplateResult {
  const n = i.eenheden.length,
    weg = (): void => {
      dicht();
      ververs();
    };
  return html`<p>${i.soort ? soort(i.soort).naam : 'Dit incident'}, ${waarTekst(i)}.</p><p>${n ? `${n === 1 ? 'Er is nog een eenheid' : `Er zijn nog ${n} eenheden`} mee bezig. Sluit je nu, dan ${n === 1 ? 'stopt die' : 'stoppen ze'} en krijg je je cijfer voor wat er tot nu toe is gedaan.` : 'Dit incident is nog niet afgehandeld. Sluit je nu, dan komt er niemand meer.'}</p><div class="actierij los"><button class="knop groen" @click=${weg}>Laat open</button><button class="knop rood" @click=${() => {
    stuur({ d: 'sluit', incident: i.id });
    weg();
  }}>Sluit toch</button></div>`;
}
export const incidentknoppen = (x: Spel, i: Incident): TemplateResult =>
  html`${droneknop(x, i)}<button class="knop" ?disabled=${!i.plek} @click=${() => {
    if (i.plek) toonOpKaart(i.plek);
  }}>Op kaart</button><button class="knop" ?disabled=${i.status !== 'open' || !kanBellen(x, st.ik)} @click=${() => {
    ui.venster = 'bellen';
    ververs();
  }}>${ic.bel} Bellen</button><button data-les=${i.status === 'afgehandeld' ? 'sluit' : nothing} class="knop ${i.status === 'afgehandeld' ? 'groen' : ''}" ?disabled=${i.status === 'open' && !!x.grens?.nietVroegSluiten} title=${i.status === 'open' && x.grens?.nietVroegSluiten ? 'Vroegtijdig afsluiten is alleen beschikbaar met premium' : 'Incident sluiten'} @click=${() => sluit(i)}>${i.status === 'open' && x.grens?.nietVroegSluiten ? 'Sluit incident (Premium)' : 'Sluit incident'}</button>${BEHEER ? nothing : html`<button class="knop smalknop" aria-label="Meld een probleem met dit incident" title="Meld een probleem met dit incident" @click=${() => openProbleem(i.id)}>${ic.vlag}</button>`}`;

/** Alleen voor wie meekijkt vanuit het beheer. Een speler krijgt dit nooit te zien. */
function nogRegel(x: Spel, i: Incident): TemplateResult | typeof nothing {
  const n = nogDuur(x, i);
  if (!n) return nothing;
  const min = (sec: number): string => {
      const q = Math.max(1, Math.round(sec / 60));
      return `${q} ${q === 1 ? 'minuut' : 'minuten'}`;
    },
    tijd =
      n.sec !== undefined
        ? `Nog ongeveer ${min(n.sec)}.`
        : n.werk >= 30
          ? `Nog ongeveer ${min(n.werk)} werk zodra alles er is.`
          : 'Klaar zodra alles er is.';
  return html`<p class="hint" title="Alleen het beheer ziet dit"><b>${tijd}</b>${n.bij.length ? ` ${n.bij.join('. ')}.` : ''}</p>`;
}
function details(x: Spel, i: Incident): TemplateResult {
  const { tabs, tab } = tabsVan(x, i);
  return vak(
    '',
    `Incident ${i.id}`,
    html`${tabrij(tabs, tab)}${BEHEER ? nogRegel(x, i) : nothing}
    <div class="rol">${tab === 'gegevens' ? gegevens(x, i) : tab === 'patienten' ? patientenVan(x, i) : tab === 'groot' ? opschalen(x, i) : alarmering(x, i)}</div>
    <div class="actierij">${incidentknoppen(x, i)}</div>`,
    i.melder,
  );
}
function externen(x: Spel, i: Incident): TemplateResult | typeof nothing {
  const l = (
    Object.entries(x.zaken[i.zaak].extern) as [
      ExternId,
      { gebeld?: number; komt?: number; er?: number; gevraagd?: number; op?: boolean },
    ][]
  ).filter(([, e]) => e.gebeld !== undefined || (e.gevraagd !== undefined && !e.op));
  if (!l.length) return nothing;
  return html`<div class="heel veld">Hulp van buiten<ul class="extern">${l.map(([k, e]) => html`<li><b>${EXTERN[k].naam}</b><span>${e.er ? 'Ter plaatse' : e.komt ? `Komt om ${klok(x, e.komt, false)}` : 'Nog niet gebeld'}</span></li>`)}</ul></div>`;
}
export function alarmering(x: Spel, i: Incident): TemplateResult {
  if (!i.alarmen.length) return html`<p class="leeg">Er is nog niemand gealarmeerd.</p>`;
  return html`${[...i.alarmen].reverse().map(
    (a) =>
      html`<div class="diensttitel grijs">Alarm ${a.nr}<span>${klok(x, a.t)}, werkplek ${a.wie}</span></div>${i.taken
        .filter((t) => t.alarm === a.nr)
        .map((t) => {
          const r = t.runs[t.runs.length - 1],
            mis = r.uit === 'mis';
          return html`<div class="taak ${t.weg ? 'weg' : ''} ${mis && !t.weg ? 'mis' : ''}"><b>${t.eenheid}</b><small>${t.weg ? 'Inzet beëindigd' : mis ? 'Pager niet bereikt' : r.uit === 'ok' ? 'Alarm ontvangen' : 'Alarm wordt verstuurd'}${t.weg ? '' : `, ${klok(x, r.t)}`}${t.runs.length > 1 ? `, ${t.runs.length} keer` : ''}</small>${mis && !t.weg && vanMij(x, t.eenheid) ? html`<button class="knop groen" @click=${() => stuur({ d: 'opnieuw', incident: i.id, eenheid: t.eenheid })}>Opnieuw</button>` : r.uit === 'ok' ? html`<i class="ok">${ic.ok}</i>` : html`<i></i>`}</div>`;
        })}`,
  )}`;
}

/** Tijd tot aankomst bij de gekozen prioriteit, over echte wegen zodra die route bekend is. */
const tijdNaar = (x: Spel, e: Eenheid, i: Incident, weg?: Routes): number =>
  schatting(e, i.plek!, weg, i.prio ?? 2, x.opties.rijtijd);
/** Meteen na een keuze telt een tik bij een andere patiënt even niet. Die was dan nog voor de vorige. */
let net = { pat: '', t: -1e9 };
function kiesZiekenhuis(pat: string, naar: string): void {
  if (net.pat !== pat && performance.now() - net.t < 700) return;
  net = { pat, t: performance.now() };
  stuur({ d: 'bestemming', pat, plek: naar });
}
export function patient(x: Spel, p: Patient, kort = false): TemplateResult {
  // Een ziekenhuis zonder deze afdeling kan de patiënt niet hebben, dus dat hoeft er niet tussen te staan.
  const alle = p.status === 'plaats' || p.status === 'onderweg' ? ziekenhuisKeuzes(x, p) : [],
    k = alle.some((z) => z.van) ? alle.filter((z) => z.van) : alle,
    stand = {
      plaats: p.eenheid ? 'Wordt behandeld' : 'Wacht op ambulance',
      onderweg: 'Onderweg',
      over: 'Overgedragen',
      behandeld: 'Ter plaatse geholpen',
      overleden: 'Overleden',
    }[p.status],
    rit = !!x.zaken[p.zaak] && p.code === 'RIT';
  return html`<article class="pat"><header><span class="kleur" style="background:${KLEUR[p.kleur].kleur}">T${p.kleur}</span><div><b>${p.gemeld ? patCode(p) : 'Code volgt'}</b><small>${wieIs(p)}, ${p.oud} jaar. ${p.wat}</small></div></header>
    <p>${stand}${p.eenheid ? html` door <button class="koppeling" @click=${() => openEenheid(p.eenheid!)}>${p.eenheid}</button>` : nothing}${p.naar ? `, naar ${plekNaam(p.naar.plek)}${p.bed ? ', aangemeld' : ''}` : ''}</p>
    ${p.weiger && x.tijd - p.weiger.t < 240 ? html`<p class="fout">${p.weiger.tekst}. <button class="koppeling" @click=${() => stuur({ d: 'bestemming', pat: p.id, plek: p.weiger!.plek, toch: true })}>Stuur toch</button></p>` : nothing}
    ${k.length && p.mee && p.gemeld && !rit ? html`<div class="zhkeus" data-les="ziekenhuis">${kort ? nothing : html`<small>${AFD[p.afd]}</small>`}${k.map((z) => html`<button class="knop ${p.naar?.plek === z.plek.id ? 'aan' : ''} ${z.van ? '' : 'dof'}" @click=${() => kiesZiekenhuis(p.id, z.plek.id)}><span>${plekNaam(z.plek.id)}<small>${!z.van ? 'Geen afdeling' : z.kan ? `Straks ${z.vrij} van ${z.van} vrij, ${minuten(z.tijd)}` : `Straks vol, ${minuten(z.tijd)}`}</small></span></button>`)}</div>` : nothing}</article>`;
}

/** Hier hoeft geen eenheid heen. Kies zelf wie je belt of een bericht stuurt. */
const belhulp = (x: Spel, i: Incident): TemplateResult => {
  const komt = Object.values(x.zaken[i.zaak].extern).some((q) => q?.gebeld !== undefined);
  return html`<div class="belhulp"><p>${komt ? 'Er is een instantie onderweg.' : 'Hier hoeft geen eigen eenheid heen. Schakel een instantie in en vertel wat je weet.'}</p>${
    komt
      ? nothing
      : html`<div class="opdrachten"><button class="knop groen" ?disabled=${!kanBellen(x, st.ik)} @click=${() => {
          ui.venster = 'bellen';
          ververs();
        }}>${ic.bel} Bel</button><button class="knop" @click=${() => openChat()}>Stuur een bericht</button></div>`
  }</div>`;
};
/** Van deze voertuigen zie je aan de roepnaam al wat het zijn. */
const GEWOON: Nodigrol[] = ['NH', 'AMB', 'TS'];
/** Na een voorstel hoort de lijst weer bovenaan te staan, want daar staat wie is gekozen. */
export const inzetlijst = { omhoog: false };
/** Wat er nog heen moet terwijl daar niemand voor vrij is, en ook niemand voor klaarstaat. */
export function mistNu(x: Spel, i: Incident): Nodigrol[] {
  if (i.status !== 'open' || !i.plek) return [];
  const mijn = mijnTaken(x),
    komt = wachtOp(x, i).flatMap((e) => basisRollen(vast(e.id))),
    vrijeRol = (r: Nodigrol): boolean => x.eenheden.some((e) => heeftRol(vast(e.id), [r]) && vrij(e)),
    gevraagd = x.porto
      .filter((p) => p.incident === i.id && p.rol && p.vraag && p.antwoord === undefined)
      .flatMap((p) => p.hulp?.map((q) => q.rol) ?? [p.rol!])
      .flatMap((rol) => (rol.some((r) => vrijeRol(r)) ? [] : [rol[0]])),
    // Alleen bij een voorstel dat de speler zelf maakte. Anders zou het spel zeggen wat er nodig is.
    l = i.soort && heeftInzet(i.soort) ? uitleg(vlootVoor(x, st.ik), i).flatMap((r) => (r.eenheid ? [] : [r.rol])) : [];
  for (const r of gevraagd) if (!l.includes(r)) l.push(r);
  for (const r of komt) if (l.includes(r)) l.splice(l.indexOf(r), 1);
  return l.filter((r) => mijn.includes(nodigGroep(r)));
}
const kort = (r: Nodigrol): string => klein(isExtra(r) || eigenNaam(r) ? nodigNaam(r) : (KORT[r] ?? ROL[r]));
/** Voor de balk bij een nieuw incident: welke dienst van jou nu niemand vrij heeft. */
export function tekortTekst(x: Spel, id: string): string {
  const i = x.incidenten.find((q) => q.id === id),
    mijn = mijnTaken(x),
    d = i
      ? [...new Set(nietVrijVoor(vlootVoor(x, st.ik), i).map((r) => nodigGroep(r)))].filter((q) => mijn.includes(q))
      : [];
  return `${i && !i.prio ? ', kies nog een prioriteit' : ''}${d.length ? `, geen ${d.map((q) => GROEP[q].toLowerCase()).join(' en ')} vrij` : ''}`;
}
/** Zegt wie er nu niet vrij is, en dat je alvast iemand kunt klaarzetten. */
function nietVrij(x: Spel, i: Incident): TemplateResult | typeof nothing {
  const b = i.status === 'open' ? eerder(x, i) : null;
  if (b && mijnTaken(x).includes(groepVan(vast(b.nu.id))))
    return html`<p class="hint wissel"><span><b>${b.nu.id} kan er eerder zijn:</b> over ${minuten(b.aan)}, in plaats van ${b.wacht.id} over ${minuten(b.was)}.</span><button class="knop groen" @click=${() => stuur({ d: 'wissel', incident: i.id })}>Wissel</button></p>`;
  const mist = [...new Set(mistNu(x, i))],
    om = mist.length ? omleiding(x, i, mist) : null,
    kanLater = x.eenheden.some((e) => heeftRol(vast(e.id), mist) && kanHierna(i, e));
  return mist.length
    ? html`<p class="hint"><b>Nu niet vrij: ${mist.map(kort).join(', ')}.</b>${kanLater ? ' Kies hieronder wie er na zijn melding heen gaat.' : ''}</p>${
        om
          ? html`<p class="hint wissel"><span><b>${om.e.id} is onderweg naar iets minder dringends:</b> ${om.van.soort ? soort(om.van.soort).naam.toLowerCase() : om.van.id}, prioriteit ${om.van.prio}.</span><button class="knop groen" @click=${() => stuur({ d: 'omleid', incident: i.id, eenheid: om.e.id })}>Stuur hierheen</button></p>`
          : nothing
      }`
    : nothing;
}
/** De groep waar het incident bij hoort. */
const hoofdgroep = (i: Incident): Groep | undefined =>
  i.soort ? (isKmsoort(i.soort) ? 'km' : soort(i.soort).dienst) : undefined;
/** Eenheden die nog bezig zijn. Tik erop, dan gaan ze hierna naar dit incident. */
function bezet(x: Spel, i: Incident, d: Groep): TemplateResult[] {
  type Rij = { aan: boolean; v: ReturnType<typeof verwacht> };
  const hoofd = hoofdgroep(i),
    eerst = (a: Rij, b: Rij): number => Number(b.aan) - Number(a.aan) || (a.v?.aan ?? 1e9) - (b.v?.aan ?? 1e9);
  return (
    x.eenheden
      .filter((e) => groepVan(vast(e.id)) === d && magHeen(x, i, e) && (kanHierna(i, e) || wachtOp(x, i).includes(e)))
      .map((e) => ({ e, aan: wachtOp(x, i).includes(e), v: verwacht(x, e, i, undefined, routes) }))
      .sort(eerst)
      // Voor de snelste twee telt de echte route, zodat de tijd niet verspringt als je er een kiest.
      .map((q, n) => (q.aan || (n < 2 && d === hoofd) ? { ...q, v: verwacht(x, q.e, i, routes) } : q))
      .sort(eerst)
      .map(({ e, aan, v }) => {
        const nu = x.incidenten.find((q) => q.id === e.incident),
          al = hierna(x, e).filter((q) => q !== i).length,
          rol = vast(e.id).rol,
          wat = `${GEWOON.includes(rol) ? '' : `${ROL[rol]}. `}${nu?.soort ? soort(nu.soort).naam : STATUS[e.status].naam}`;
        return html`<button class="een bezet" aria-pressed=${aan} title=${aan ? 'Tik om dit weer weg te halen' : 'Laat deze eenheid hierna naar dit incident gaan'} @click=${() => stuur({ d: 'hierna', incident: i.id, eenheid: e.id })}>${statusVlak(e.status, e.id)}<b>${e.id}</b><small>${wat}${al ? `, daarna nog ${al}` : ''}<br />${v ? `Aankomst ${klok(x, x.tijd + v.aan, false)}, vrij over ${minuten(v.vrij)}` : 'Tijd nog niet bekend'}</small><span>${v ? html`<b class="aankomst">± ${minuten(v.aan)}</b>` : nothing}${aan ? 'Komt hierna' : 'Hierna'}</span></button>`;
      })
  );
}
/** Zonder prioriteit kan niemand weg. Bij een brandmelder is er geen gesprek waarin je hem koos, dus dan vraagt het spel er hier om. */
const priovraag = (i: Incident): TemplateResult | typeof nothing =>
  i.prio || i.status !== 'open'
    ? nothing
    : html`<div class="priovraag" role="alert"><b>Kies eerst een prioriteit</b><p>Zonder prioriteit kun je niemand alarmeren. Hoe dringend is het?</p>${prioKeuze(undefined, (p) => stuur({ d: 'form', incident: i.id, veld: { prio: p } }))}</div>`;
/** De inzet in stukken, zodat elke layout ze op zijn eigen plek zet. */
export function inzetDelen(
  x: Spel,
  i: Incident,
): {
  knoppen: TemplateResult;
  alarm: TemplateResult;
  uitleg: TemplateResult | typeof nothing;
  lijst: TemplateResult;
  extra: string | typeof nothing;
} {
  const hoofd = hoofdgroep(i),
    bezig = i.eenheden.length > 0,
    mijn = mijnTaken(x),
    n = i.keuze.filter((q) => mijn.includes(groepVan(vast(q)))).length,
    mist = mistNu(x, i).map(nodigGroep),
    stuurt = mijn.some((t) => t !== 'bel');
  return {
    knoppen: html`${
      !i.soort || i.status !== 'open' || !stuurt
        ? nothing
        : heeftInzet(i.soort)
          ? html`<button data-les="voorstel" class="knop" ?disabled=${!i.plek} @click=${() => {
              inzetlijst.omhoog = true;
              stuur({ d: 'voorstel', incident: i.id });
            }}>Mijn voorstel</button><button class="knop" aria-label="Uitleg bij je voorstel" title="Uitleg bij je voorstel" ?disabled=${!i.plek} @click=${() => {
              ui.venster = 'uitleg';
              ververs();
            }}>${ic.uitleg}</button>`
          : magVoorstel() && !x.les
            ? html`<button class="knop" title="Leg vast wat je bij deze soort wilt sturen" @click=${() => {
                ui.venster = 'uitleg';
                ververs();
              }}>Maak voorstel</button>`
            : nothing
    }<button class="knop" ?disabled=${!i.keuze.length} @click=${() => stuur({ d: 'leeg', incident: i.id })}>Leeg</button>`,
    alarm: html`<button data-les="alarmeer" class="knop groen" ?disabled=${!n || !i.plek || !i.prio} @click=${() => stuur({ d: 'alarmeer', incident: i.id })}>${n && !i.prio ? 'Kies eerst een prioriteit' : `Alarmeer${n ? ` (${n})` : ''}`}</button>`,
    uitleg: html`${voortgangbalk(x, i)}${priovraag(i)}${
      i.status === 'open' && i.soort && soort(i.soort).bel && !bezig
        ? belhulp(x, i)
        : i.status === 'open' && !stuurt
          ? html`<p class="hint">Je collega's sturen de eenheden. Jij vult het incident goed in.</p>`
          : nietVrij(x, i)
    }`,
    extra: bezig ? `${i.eenheden.length} ingezet` : nothing,
    lijst: html`${
      bezig
        ? html`<div class="diensttitel">Ingezet</div>${i.eenheden.map((id) => {
            const e = eenheid(x, id);
            return html`<div class="een ingezet ${e.sa ? 'wil' : ''}">${statusVlak(e.status, e.id)}<button class="naam" @click=${() => openEenheid(id)}>${id}</button><small>${e.sa ? 'Spraakaanvraag' : vast(id).naam}</small><span>${over(x, id)} ${e.sa ? html`<button class="knop groen" @click=${() => stuur({ d: 'kom', eenheid: id })}>Kom maar</button>` : e.mislukt && vanMij(x, id) ? html`<button class="knop groen" @click=${() => stuur({ d: 'opnieuw', incident: i.id, eenheid: id })}>Opnieuw</button>` : e.status === 'VV' || e.status === 'OV' || !vanMij(x, id) ? html`<button class="knop" @click=${() => openChat(id)}>Chat</button>` : html`<button class="knop" @click=${() => stuur({ d: 'terugroep', incident: i.id, eenheid: id })}>Terug</button>`}</span></div>`;
          })}`
        : nothing
    }
      ${[...groepenHier(x)]
        // Wie nog mist, staat bovenaan. Daarna de dienst waar het incident bij hoort.
        .sort(
          (a, b) => Number(mist.includes(b)) - Number(mist.includes(a)) || Number(b === hoofd) - Number(a === hoofd),
        )
        .map((d) => {
          if (!mijn.includes(d))
            return html`<div class="diensttitel ${d}">${GROEP[d]}<span>Doet ${namen(wieDoet(x, d))}</span></div>`;
          const kan = x.eenheden.filter(
              (e) =>
                groepVan(vast(e.id)) === d &&
                magHeen(x, i, e) &&
                (vrij(e) ||
                  i.keuze.includes(e.id) ||
                  (x.opties.azMee && e.status === 'AZ') ||
                  (x.opties.buitenMee && e.status === 'BD' && !e.stuk && !e.oefent && !vast(e.id).weg)),
            ),
            weg = i.plek ? routesVoorLijst(kan, (e) => tijdNaar(x, e, i)) : () => bekendeRoutes,
            tijd = new Map(kan.map((e) => [e, i.plek ? tijdNaar(x, e, i, weg(e)) : 0])),
            l = kan.sort(
              (a, b) => Number(i.keuze.includes(b.id)) - Number(i.keuze.includes(a.id)) || tijd.get(a)! - tijd.get(b)!,
            );
          return html`<div class="diensttitel ${d}">${GROEP[d]}<span>${l.filter(vrij).length} vrij</span></div>${l.map((e, nr) => html`<button class="een" data-les=${d === hoofd && !nr && !i.keuze.length ? 'een' : nothing} aria-pressed=${i.keuze.includes(e.id)} @click=${() => stuur({ d: 'keuze', incident: i.id, eenheid: e.id })}>${statusVlak(e.status, e.id)}<b>${e.id}</b><small>${vast(e.id).naam}${i.soort && VUUR.includes(i.soort) && waterTekst(vast(e.id)) ? html`<br />${waterTekst(vast(e.id))}` : nothing}${!i.keuze.includes(e.id) && kanOok(x, e) ? html`<br />${kanOok(x, e)}` : nothing}</small><span>${i.plek ? `${!e.rit && (e.plek === i.plek || bekendeRoutes(e.plek, i.plek)) ? '' : '± '}${minuten(tijd.get(e)!)}` : ''}</span></button>${i.keuze.includes(e.id) ? bakkeuze(x, e) : nothing}`)}${bezet(x, i, d)}`;
        })}`,
  };
}
function inzet(x: Spel, i: Incident): TemplateResult {
  const d = inzetDelen(x, i);
  return vak(
    '',
    'Inzet',
    html`<div class="inzetknoppen">${d.knoppen}${d.alarm}</div>${d.uitleg}<div class="rol">${d.lijst}</div>`,
    d.extra,
  );
}
export const kladblok = (x: Spel, i: Incident): TemplateResult =>
  html`<div class="rol klad" id="klad">${i.kladblok.map((n) => html`<p class=${n.wie === 'SYS' ? 'sys' : ''}><span>${klok(x, n.t)}</span><span title=${x.plekken[String(Number(n.wie))]?.naam || nothing}>${((opWerkplek() || Object.keys(x.plekken).length > 1) && x.plekken[String(Number(n.wie))]?.naam) || n.wie}</span><span>${n.tekst}</span></p>`)}</div><form class="zeg" @submit=${(
    e: Event,
  ) => {
    e.preventDefault();
    if (ui.notitie.trim()) stuur({ d: 'notitie', incident: i.id, tekst: ui.notitie });
    ui.notitie = '';
    ververs();
  }}><label class="wis" for="notitie">Nieuwe regel</label><input id="notitie" autocomplete="off" maxlength="200" placeholder="Typ een regel" .value=${live(ui.notitie)} @input=${(
    e: Event,
  ) => {
    ui.notitie = (e.target as HTMLInputElement).value;
  }} /><button class="knop" aria-label="Zet in het kladblok">${ic.stuur}</button></form>`;
const klad = (x: Spel, i: Incident): TemplateResult =>
  vak('', 'Kladblok', html`${kladblok(x, i)}`, `${i.kladblok.length} ${i.kladblok.length === 1 ? 'regel' : 'regels'}`);

/** Waarom het voorstel deze eenheden kiest. Is ook te printen of als pdf te bewaren. */
export function uitlegvenster(x: Spel, i: Incident): TemplateResult {
  const u = uitleg(x, i, routes);
  if (!i.soort || !heeftInzet(i.soort)) return html`<div class="uitleg">${vastleggen(i)}</div>`;
  return html`<div class="uitleg"><p>${i.soort ? soort(i.soort).naam : ''}, ${waarTekst(i)}. Berekend om ${klok(x)}.</p><table><thead><tr><th>Nodig</th><th>Voorstel</th><th>Uitrukken</th><th>Rijden</th><th>Samen</th><th>Daarna</th></tr></thead><tbody>${u.map((r) => html`<tr><td>${nodigNaam(r.rol)}</td><td>${r.eenheid ? html`<b>${r.eenheid}</b><br /><small>${vast(r.eenheid).naam}, ${plek(eenheid(x, r.eenheid).plek).plaats}</small>` : vloot().some((v) => v.rol === r.rol) ? 'Niemand vrij' : 'Niet in deze meldkamer'}</td><td>${r.uitruk !== undefined ? duurTekst(r.uitruk) : ''}</td><td>${r.tijd !== undefined ? `${duurTekst(r.tijd - r.uitruk!)}${r.echt ? '' : ' geschat'}` : ''}</td><td>${r.tijd !== undefined ? duurTekst(r.tijd) : ''}</td><td>${r.anders.map((a) => html`<div>${a.id}, ${duurTekst(a.tijd)}</div>`)}</td></tr>`)}</tbody></table>${u.length ? nothing : html`<p>Alles wat bij deze soort hoort, is al ingezet.</p>`}
    <div class="actierij"><button class="knop" @click=${() => window.print()}>${ic.druk} Print of bewaar als pdf</button><button class="knop groen" ?disabled=${i.status !== 'open'} @click=${() => {
      stuur({ d: 'voorstel', incident: i.id });
      ui.venster = '';
      ververs();
    }}>Neem dit voorstel over</button></div>${vastleggen(i)}</div>`;
}
