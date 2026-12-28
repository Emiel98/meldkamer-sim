import { html, nothing, render, type TemplateResult } from 'lit-html';
import './werkplek.css';
import {
  allesVol,
  looptAf,
  vanAnder,
  gebied,
  gesprekNu,
  incidentNu,
  punten,
  stap,
  uurNu,
  wachtrij,
  type Cijfer,
  type Spel,
  zaakVan,
} from '../spel/sim';
import { balk } from './balk';
import { beheer, beheerscherm, kijkbalk, startBeheer } from './beheer';
import { salaris, euro } from '../spel/korps';
import { acc, pinTekst, waarschuwing } from './account';
import { editor, startEditor } from './editor';
import { eenheidvenster, overzicht } from './eenheden';
import { ic } from './icons';
import { vast } from '../spel/eenheden';
import { incidenten, inzetlijst, sluitvenster, uitlegvenster } from './incident';
import { instellingen, layoutkeuze, schermenvenster, stopvenster, vraagStop, vraagtLayout } from './instel';
import { beginStemmen, proefzin, STEMMB, stemmen } from './spraak';
import { kaart, tekenKaart } from './kaartscherm';
import { opRoute, routes } from './net';
import { korpsNu, korpsscherm } from './korps';
import { NIEUWS, nieuwvenster, weervenster } from './opschaal';
import { oordeel } from './oordeel';
import { paneel, samenvenster } from './paneel';
import { metStappen, niveaubericht, stappenbalk } from './niveau';
import { beginToetsen, metToetsen } from './sneltoetsen';
import { betaaldVoor, extraVoor, klaarMelden, naarBegin, neemOp, opVriend, start, voerUit } from './regie';
import { inLes, lesbalk, wijsAan } from './les';
import * as geluid from './geluid';
import { gaVerder, beginscherm, rapport, wachtOpSamen } from './start';
import { kijkVersie, verversPagina, weerOpen } from './versie';
import { alsWeg } from './live';
import {
  aanDeWand,
  opGsm,
  kiesLayout,
  mijnTaken,
  ruim,
  zetLayout,
  BEHEER,
  ACCOUNT,
  cijferKlas,
  duurTekst,
  EDITOR,
  getal,
  HOOFD,
  keur,
  bewaarKeur,
  leidt,
  naarScherm,
  opTeken,
  samen,
  SCHERMEN,
  smal,
  st,
  stuur,
  ui,
  VENSTER,
  venster,
  ververs,
  type Scherm,
} from './staat';
import { openChat } from './chat';
import { beginBord, koppelvak } from './bord';
import { stopBewerken, toestelvenster } from './toestel';
import { portoNu, telefoon } from './telefoon';
import { dronebalk, droneOpen, openDrone, opNeem, werkDroneBij } from './drone';
import { openRit, ritOpen, werkRitBij } from './rit';
import { gesprekGsm, incidentenGsm, luisterTerug, terugknop, toestelBij, vult } from './gsm';
import { werkplek } from './werkplek';
import { zorg } from './zorg';
import { groeitoast } from './groei';
import { weektoast } from './weekopdrachten';
import { haalVrienden, vriendbalk } from './vrienden';
import { eretoast } from './eretekens';
import { openProbleem, probleemOpen, probleemvenster } from './probleem';
import { sluitVoorstel, voorstelbewerken, voorstelOpen } from './voorstel';

const app = document.getElementById('app')!;

/** Een dienst stopt pas als alles is afgerond. */
function nogOpen(x: Spel): string {
  const n = x.incidenten.filter((i) => i.status !== 'gesloten').length;
  return n
    ? `Rond ${n === 1 ? 'het incident af dat' : `de ${n} incidenten af die`} nog ${n === 1 ? 'openstaat' : 'openstaan'}, dan zit je dienst erop.`
    : 'Je dienst zit er bijna op.';
}
const gezienIncident = new Set<string>();
function hintbalk(x: Spel): TemplateResult {
  /** Op een telefoon vult een gesprek het scherm. Op een computer blijft de balk staan, anders verspringt alles als je opneemt. */
  const vol = opGsm() && !!gesprekNu(x, st.ik);
  if (ui.leiding)
    return html`<div class="hint leiding" role="alert"><b>Beheerder:</b> ${ui.leiding}<button class="weg altijd" aria-label="Sluit bericht" @click=${() => {
      ui.leiding = '';
      ververs();
    }}>${ic.sluit}</button></div>`;
  if (BEHEER) return html`<div class="wis"></div>`;
  if (ui.pinvraag)
    return html`<div class="hint leiding" role="alert"><span>Beheerder ${ui.pinvraag.wie} wil met je meekijken. Vind je dat goed? Geef dan je service-pin door: <b class="pin">${pinTekst(ui.pinvraag.pin)}</b></span><button class="weg altijd" aria-label="Sluit" @click=${() => {
      ui.pinvraag = null;
      ververs();
    }}>${ic.sluit}</button></div>`;
  if (ui.vriend && HOOFD) return vriendbalk() as TemplateResult;
  if (inLes(x))
    return lesbalk(x, () => {
      stuur({ d: 'stop' });
      klaarMelden();
      naarBegin();
    });
  if (samen.nieuws)
    return html`<div class="hint taak" role="status"><span>${samen.nieuws}</span><button @click=${() => {
      samen.nieuws = '';
      ui.venster = 'samen';
      ververs();
    }}>Bekijk</button><button class="weg altijd" aria-label="Sluit bericht" @click=${() => {
      samen.nieuws = '';
      ververs();
    }}>${ic.sluit}</button></div>`;
  if (ui.versie && HOOFD && !gesprekNu(x, st.ik))
    return html`<div class="hint taak" role="status"><span>Er is een nieuwe versie van het spel. Je dienst gaat na het verversen meteen verder.</span><button @click=${verversPagina}>Ververs nu</button></div>`;
  if (HOOFD && keur.geluid && geluid.slaapt())
    return html`<div class="hint" role="status"><span>Tik ergens op het scherm, dan hoor je het geluid weer.</span></div>`;
  if (samen.code && mijnTaken(x).some((t) => t !== 'bel')) {
    const sleutel = (p: { id: string; t: number }): string => `${x.nr ?? ''}:${p.id}:${p.t}`;
    const nieuw = punten(x, st.ik).find((p) => p.id.startsWith('le') && p.incident && !gezienIncident.has(sleutel(p)));
    if (nieuw && !vol)
      return html`<div class="hint taak" role="status"><span><b>Nieuw incident ${nieuw.incident}</b> · ${nieuw.sub}</span><button @click=${() => {
        gezienIncident.add(sleutel(nieuw));
        stuur({ d: 'kies', incident: nieuw.incident! });
        naarScherm(2);
      }}>Bekijk incident</button><button class="weg altijd" aria-label="Sluit bericht" @click=${() => {
        gezienIncident.add(sleutel(nieuw));
        ververs();
      }}>${ic.sluit}</button></div>`;
  }
  const mis = x.eenheden.find((e) => e.mislukt && e.incident && mijnTaken(x).includes(vast(e.id).dienst));
  if (mis && !vol)
    return html`<div class="hint taak mis" role="alert"><span><b>${mis.id} kreeg het alarm niet.</b> Dit voertuig rijdt nog niet.</span><button @click=${() => stuur({ d: 'opnieuw', incident: mis.incident!, eenheid: mis.id })}>Alarmeer opnieuw</button></div>`;
  const vliegt = gesprekNu(x, st.ik) && !samen.code ? null : dronebalk(x);
  if (vliegt) return vliegt;
  if (looptAf(x) && !vol)
    return html`<div class="hint stil"><span>Er komen geen nieuwe meldingen meer. ${nogOpen(x)}</span>${leidt() ? html`<button class="nu" @click=${() => stuur({ d: 'langer', x: 0 })}>Speel door</button><button @click=${() => stuur({ d: 'langer', x: 3600 })}>Nog een uur</button>${HOOFD ? html`<button @click=${vraagStop}>Beëindig dienst</button>` : nothing}` : nothing}</div>`;
  if (samen.stil)
    return html`<div class="hint">${samen.van || 'De leider'} is even weg. Duurt het langer, dan neemt een ander zolang waar.</div>`;
  if (x.vaart === 0 && !vol)
    return html`<div class="hint stil"><span>${x.stilTot !== undefined ? `Nieuwe meldingen staan op pauze, nog ${duurTekst(Math.max(0, x.stilTot - x.tijd))}.` : x.stilDoor && x.stilDoor !== st.ik && x.plekken[x.stilDoor] ? `${x.plekken[x.stilDoor].naam} zette nieuwe meldingen op pauze. Wat al loopt, gaat door.` : 'Nieuwe meldingen staan op pauze. Wat al loopt, gaat door.'}</span>${x.stilTot !== undefined ? nothing : html`<span>Vanzelf weer aan na</span>${[5, 15, 30].map((m) => html`<button @click=${() => stuur({ d: 'stil', aan: true, duur: m * 60 })}>${m} min</button>`)}`}<button class="nu" @click=${() => stuur({ d: 'stil', aan: false })}>Weer meldingen</button></div>`;
  if (!vol && vraagtLayout())
    return html`<div class="hint taak keus" role="status"><span><b>Hoe wil je je scherm?</b> ${matchMedia('(max-width: 900px)').matches ? 'Je kunt kiezen uit de gewone indeling en een die lijkt op de schermen in een echte meldkamer.' : 'Nu speel je met tabbladen. Je kunt ook alles tegelijk in beeld zetten, zoals aan een bureau in een echte meldkamer.'}</span><button @click=${() => {
      ui.venster = 'layout';
      ververs();
    }}>Laat het verschil zien</button><button class="tweede" @click=${() => kiesLayout('klassiek')}>Zo laten</button></div>`;
  const gehaald = vol ? null : niveaubericht(metToetsen());
  if (gehaald) return gehaald;
  if (allesVol(x) && !metStappen() && !vol && !wachtrij(x).length)
    return html`<div class="hint" role="status">Al je diensten hebben het druk. Een nieuwe melding komt pas als er iets klaar is.</div>`;
  if (HOOFD && !keur.stem && stemmen.stand === 'uit' && !vol)
    return html`<div class="hint taak" role="status"><span>Nieuw: bellers en eenheden met een natuurlijke stem. Eén keer ${STEMMB} MB ophalen.</span><button @click=${() => {
      ui.venster = 'instel';
      ui.instelTab = 'jij';
      ververs();
    }}>Bekijk</button><button class="weg altijd" aria-label="Sluit" @click=${() => {
      keur.stem = 'toestel';
      bewaarKeur();
      ververs();
    }}>${ic.sluit}</button></div>`;
  if (HOOFD && x.feest && !vol && uurNu(x) < 0.05)
    return html`<div class="hint taak" role="status"><span>Gelukkig nieuwjaar! Nu wordt het het drukst.</span></div>`;
  if (HOOFD && keur.nieuws !== NIEUWS && !vol) {
    const weg = (): void => {
      keur.nieuws = NIEUWS;
      bewaarKeur();
    };
    return html`<div class="hint taak" role="status"><span>Er is nieuws: je kunt er een meldkamer bij kopen.</span><button @click=${() => {
      weg();
      ui.venster = 'nieuw';
      ververs();
    }}>Bekijk</button><button class="weg altijd" aria-label="Sluit" @click=${() => {
      weg();
      ververs();
    }}>${ic.sluit}</button></div>`;
  }
  if (metStappen() && !(opGsm() && ui.scherm === 1 && gesprekNu(x, st.ik) && wachtrij(x).length)) return stappenbalk(x);
  return html`<div class="wis"></div>`;
}
function belbalk(x: Spel): TemplateResult | typeof nothing {
  if ((!HOOFD && !BEHEER) || (ui.scherm === 1 && !ui.korps)) return nothing;
  const g = gesprekNu(x, st.ik),
    b = mijnTaken(x).includes('bel') ? (wachtrij(x)[0] ?? x.gesprekken.find((q) => q.status === 'wacht')) : undefined;
  if (g) {
    const r = g.regels.findLast((q) => q.w === 'b');
    return html`<div class="belbalk"><b>${duurTekst(x.tijd - g.opgenomen!)}</b><p>${r?.t ?? 'In gesprek'}</p><button class="knop" @click=${() => naarScherm(1)}>Naar gesprek</button><button class="knop rood" aria-label="Ophangen" @click=${() => stuur({ d: 'ophangen' })}>${ic.op}</button></div>`;
  }
  // Op een telefoon staat de porto ook onderin, zodra een eenheid iets wil zeggen.
  const wil = smal.matches && HOOFD ? portoNu(x).wil[0] : undefined,
    kom = wil
      ? html`<button class="knop kom" @click=${() => {
          stuur({ d: 'kom', eenheid: wil.e.id });
          naarScherm(1);
        }}>${ic.porto} ${b ? wil.e.id : 'Kom maar'}</button>`
      : nothing;
  if (!b && wil)
    return html`<div class="belbalk porto"><b>${wil.e.id}</b><p>${wil.q.urgent ? 'heeft een dringende spraakaanvraag' : 'wil iets zeggen'}</p>${kom}</div>`;
  return b
    ? html`<div class="belbalk gaat"><b>${b.lijn === 'zorg' ? 'Zorglijn' : b.lijn === 'politie' ? 'Politielijn' : b.lijn === 'oms' ? 'Brandmelder' : '112'}</b><p>${b.lijn === 'oms' ? '' : 'Beller uit '}${gebied(x, b)}${b.status === 'wacht' ? ' staat in de wacht' : ''}</p><button class="knop groen" @click=${() => {
        ui.korps = false;
        neemOp(b.id);
        if (b.lijn !== 'oms') naarScherm(1);
      }}>${ic.bel} ${b.status === 'wacht' ? 'Haal terug' : b.lijn === 'oms' ? 'Neem aan' : 'Neem op'}</button>${kom}</div>`
    : nothing;
}
function dialoog(x: Spel): TemplateResult | typeof nothing {
  const dicht = () => {
      ui.venster = '';
      ui.fout = '';
    },
    i = incidentNu(x, st.ik);
  if (ui.oordeel)
    return venster(
      'Zo ging het',
      () => {
        ui.oordeel = null;
      },
      html`${oordeel(ui.oordeel, undefined, !opGsm())}${
        BEHEER
          ? nothing
          : html`<div class="actierij los"><button class="knop" @click=${() => {
              const c = ui.oordeel;
              ui.oordeel = null;
              openProbleem(x.incidenten.find((q) => q.zaak === c?.zaak)?.id ?? '', 'cijfer');
            }}>${ic.vlag} Klopt dit niet? Meld het</button></div>`
      }`,
    );
  if (HOOFD && acc.info?.waarschuwing) return waarschuwing();
  if (probleemOpen()) return probleemvenster();
  if (voorstelOpen()) return venster('Jouw inzetvoorstel', sluitVoorstel, voorstelbewerken());
  switch (ui.venster) {
    case 'instel':
      return venster('Instellingen', dicht, instellingen(x));
    case 'schermen':
      return venster('Schermen verdelen', dicht, schermenvenster());
    case 'samen':
      return venster('Samen spelen', dicht, samenvenster(x));
    case 'bellen':
      return venster(
        'Telefoon',
        () => {
          stopBewerken();
          dicht();
        },
        toestelvenster(x, () => openChat()),
        true,
      );
    case 'eenheid':
      return venster(ui.eenheid, dicht, eenheidvenster(x, ui.eenheid));
    case 'layout':
      return venster(
        'Hoe wil je je scherm?',
        dicht,
        html`<p>Het spel blijft hetzelfde, alleen de indeling verandert. Je kunt altijd wisselen bij Instellingen.</p>${layoutkeuze()}`,
      );
    case 'weer':
      return venster('Weer en avond', dicht, weervenster(x));
    case 'paneel':
      return venster('Koppel je telefoon', dicht, koppelvak());
    case 'nieuw':
      return venster(
        'Nieuw in Meldkamer',
        dicht,
        nieuwvenster(() => {
          dicht();
          ververs();
        }),
      );
    case 'sluiten':
      return i && i.status !== 'gesloten' ? venster('Incident sluiten?', dicht, sluitvenster(i, dicht)) : nothing;
    case 'stoppen':
      return venster('Dienst beëindigen?', dicht, stopvenster(x, dicht));
    case 'uitleg':
      return i ? venster('Uitleg bij het voorstel', dicht, uitlegvenster(x, i), true) : nothing;
    default:
      return nothing;
  }
}

function loon(x: Spel, c: Cijfer): TemplateResult | string | typeof nothing {
  if (x.loon && !samen.baas) return ' Salaris voor de eigenaar van de meldkamer.';
  const b =
    x.loon && acc.info?.korps
      ? (betaaldVoor(x, x.cijfers.indexOf(c)) ?? salaris(x.zaken[c.zaak]?.m ?? '', c.cijfer, undefined, c.prio))
      : 0;
  const bij = extraVoor(x, x.cijfers.indexOf(c));
  return b
    ? html` <b class="plus">+${euro(b)}</b>${bij ? html`<br /><b class="plus">+${euro(bij)}</b> voor een weekopdracht` : nothing}`
    : x.loon && acc.info?.korps
      ? ' Geen salaris.'
      : nothing;
}
const toast = (x: Spel): TemplateResult | typeof nothing =>
  ui.toast && !ui.oordeel && (HOOFD || VENSTER === 2) && !(opGsm() && gesprekNu(x, st.ik))
    ? html`<div class="toast" role="status"><span class="cijfer ${cijferKlas(ui.toast.cijfer)}">${getal(ui.toast.cijfer)}</span><div>${ui.toast.verhaal}${loon(x, ui.toast)}<br /><button @click=${() => {
        ui.oordeel = ui.toast;
        ui.toast = null;
        ververs();
      }}>Bekijk waarom</button></div></div>`
    : ui.ere.length && !ui.oordeel && HOOFD
      ? eretoast()
      : ui.weekklaar.length && !ui.oordeel && HOOFD
        ? weektoast()
        : ui.trede && !ui.oordeel && HOOFD
          ? groeitoast(acc.info?.korps)
          : nothing;
opNeem(neemOp);
let regelTel = '',
  rijTel = '',
  keuzeTel = '',
  kladTel = '',
  chatTel = 0;
let praatTel = '';
/** Op een smal scherm schuiven de tabbladen met vragen. Het gekozen tabblad komt vanzelf in beeld, ook als het spel zelf wisselt. */
let tabWas = '';
function toonTabblad(): void {
  const nu = document.querySelector<HTMLElement>('.vraagtabs [aria-selected="true"]'),
    rij = nu?.parentElement;
  if (!nu || !rij) {
    tabWas = '';
    return;
  }
  if (tabWas === ui.vraaggroep) return;
  tabWas = ui.vraaggroep;
  rij.scrollLeft = nu.offsetLeft - rij.offsetLeft - (rij.clientWidth - nu.offsetWidth) / 2;
}
function toon(): void {
  teken();
  toestelBij(st.s);
  terugknop(st.s);
}
function teken(): void {
  if (ritOpen()) {
    werkRitBij(st.s);
    if (ritOpen()) return;
  }
  if (droneOpen()) {
    werkDroneBij(st.s);
    if (droneOpen()) return;
  }
  if (EDITOR) {
    render(
      ACCOUNT
        ? editor()
        : html`<main class="korpsin smalvak"><h2>Eigen meldkamers</h2><p>Log eerst in, dan staan je meldkamers op elk toestel.</p><a class="knop groen" href="/">Naar het beginscherm</a></main>`,
      app,
    );
    modaal();
    return;
  }
  if (BEHEER && (!st.s || !beheer.kijkt)) {
    render(beheerscherm(), app);
    modaal();
    return;
  }
  const x = st.s;
  if (!x) {
    render(
      HOOFD
        ? st.rol === 'gast'
          ? wachtOpSamen()
          : beginscherm()
        : html`<p class="laadt">${ui.geenHoofd ? 'Open eerst het spel in het hoofdvenster en begin een dienst.' : 'Wacht op het hoofdvenster'}</p>`,
      app,
    );
    modaal();
    return;
  }
  if (x.afgelopen) {
    render(
      HOOFD ? rapport(x) : html`<p class="laadt">De dienst zit erop. Je rapport staat in het hoofdvenster.</p>`,
      app,
    );
    return;
  }
  if (straks && HOOFD) setTimeout(heropen, 0);
  const balkje = belbalk(x),
    korps = ui.korps && HOOFD ? korpsNu() : null;
  if (korps) {
    const terug = (): void => {
      ui.korps = false;
      ververs();
    };
    render(
      html`${korpsscherm(korps, { begin: html`<h3>Je dienst loopt</h3><p>Koop je nu een voertuig met genoeg mensen erbij, dan doet het meteen mee. Wat je verkoopt, verplaatst of naar een opleiding stuurt, rijdt deze dienst nog gewoon mee.</p><button class="knop groen groot" @click=${terug}>Terug naar je dienst</button>` }, terug)}${balkje === nothing ? nothing : html`<div class="korpsbel">${balkje}</div>`}`,
      app,
    );
    modaal();
    return;
  }
  const wand = aanDeWand(),
    gsm = opGsm();
  if (wand) {
    render(html`${werkplek(x, hintbalk(x))}${toast(x)}${dialoog(x)}`, app);
  } else
    render(
      html`<div class="tafel ${balkje === nothing ? '' : 'heeftbel'} ${BEHEER ? 'meekijk' : ''} ${ui.paneel ? 'metpaneel' : ''} ${gsm && vult(x) ? 'vult' : ''}">${BEHEER ? kijkbalk() : nothing}${balk(x)}${hintbalk(x)}<div class="werk">${ui.scherm === 1 ? (gsm && gesprekNu(x, st.ik) ? gesprekGsm(x, gesprekNu(x, st.ik)!) : telefoon(x)) : ui.scherm === 2 ? (gsm ? incidentenGsm(x) : incidenten(x)) : ui.scherm === 3 ? kaart(x) : ui.scherm === 4 ? overzicht(x) : zorg(x)}${ui.paneel ? paneel(x) : nothing}</div>${balkje}</div>
    ${toast(x)}${dialoog(x)}`,
      app,
    );
  modaal();
  toonTabblad();
  if (!wand && !gsm) verstelTabbladen();
  if (wand || ui.scherm === 3) tekenKaart(x);
  if (x.les) wijsAan(x);
  const r = document.getElementById('regels'),
    g = gesprekNu(x, st.ik) ?? vanAnder(x, st.ik).find((q) => q.id === ui.lees) ?? vanAnder(x, st.ik)[0],
    t = g && r ? `${g.id}|${g.regels.length}|${g.bezig}|${r.clientHeight}` : '';
  if (r && t !== regelTel) r.scrollTop = r.scrollHeight;
  regelTel = t;
  const i = incidentNu(x, st.ik),
    gekozen = i ? `${i.id}|${i.keuze.join()}` : '';
  // Pas als de lijst in beeld is, telt een ander incident als getoond.
  const rij = gsm ? null : document.querySelector('tr.kies.nu');
  if (rij && i && i.id !== rijTel) rij.scrollIntoView({ block: 'nearest' });
  rijTel = rij && i ? i.id : '';
  if (inzetlijst.omhoog && gekozen !== keuzeTel) {
    document.querySelector('button.een')?.closest('.rol')?.scrollTo({ top: 0 });
    inzetlijst.omhoog = false;
  }
  keuzeTel = gekozen;
  const k = document.getElementById('klad'),
    n = i ? `${i.id}${i.kladblok.length}` : '';
  if (k && n !== kladTel) k.scrollTop = k.scrollHeight;
  kladTel = n;
  const c = document.getElementById('chat');
  if (c && chatTel !== samen.praat.length) c.scrollTop = c.scrollHeight;
  chatTel = c ? samen.praat.length : -1;
  const q = document.getElementById('chatregels'),
    nq = q ? `${ui.chat}${q.childElementCount}` : '';
  if (q && nq !== praatTel) q.scrollTop = q.scrollHeight;
  praatTel = nq;
}
/** Ververste het spel omdat een beeld niet laadde, dan gaat dat beeld weer open zodra de dienst loopt. */
let straks = weerOpen();
const heropen = (): void => {
  const x = st.s;
  if (!straks || !x || x.afgelopen) return;
  const w = straks;
  straks = null;
  if (w.wat === 'rit') openRit(w.id);
  else {
    const i = x.incidenten.find((q) => q.id === w.id);
    if (i) openDrone(i);
  }
};
function modaal(): void {
  const d = app.querySelector('dialog');
  if (d && !d.open) d.showModal();
}

/** Opent het spel. `deur.ts` roept dit aan zodra je bent ingelogd. */
export function open(): void {
  app.textContent = '';
  opTeken(toon);
  luisterTerug();
  document.addEventListener('visibilitychange', ververs);
  opRoute(ververs);
  opVriend(() => void haalVrienden(true));
  toon();
  try {
    sessionStorage.removeItem('laadpoging');
  } catch {
    /* mag niet, dan niet */
  }
  zetLayout();
  smal.addEventListener('change', ververs);
  ruim.addEventListener('change', ververs);
  alsWeg(() => void kijkVersie());
  if (EDITOR) {
    if (ACCOUNT) startEditor();
  } else if (BEHEER) void startBeheer();
  else {
    if (HOOFD) {
      beginStemmen();
      beginBord();
    }
    beginToetsen();
    start(gaVerder);
    if (VENSTER) document.title = `Meldkamer, ${SCHERMEN[VENSTER as Scherm] ?? 'scherm'}`;
  }
}
if (import.meta.env.DEV || location.hostname === 'localhost')
  Object.assign(window, {
    mk: {
      get s() {
        return st.s;
      },
      st,
      rit: openRit,
      samen,
      spraak: { stemmen, proefzin },
      voerUit: (a: Parameters<typeof voerUit>[0]) => voerUit(a, st.ik),
      waar: (s: Spel, z: { id: string }) => {
        const { m, w } = zaakVan(s, z.id);
        return { ...w, soort: m.soort[0], prio: m.prio };
      },
      versnel: (sec: number) => {
        for (let i = 0; i < sec; i++) if (st.s) stap(st.s, 1, routes);
      },
    },
  });

/** Handmatig aanpassen van de rastergrenzen in de klassieke tabbladen. */
function verstelTabbladen(): void {
  const grid = app.querySelector<HTMLElement>('.werk > .rooster');
  if (!grid || matchMedia('(max-width: 920px)').matches || getComputedStyle(grid).display !== 'grid') return;
  const key =
    'meldkamer-raster-' + grid.className.match(/\br[1-5]\b/)?.[0] + (grid.closest('.metpaneel') ? '-paneel' : '');
  type As = 'x' | 'y';
  const tracks = (as: As): number[] =>
    (as === 'x' ? getComputedStyle(grid).gridTemplateColumns : getComputedStyle(grid).gridTemplateRows)
      .split(/\s+/)
      .map(parseFloat)
      .filter(Number.isFinite);
  const zet = (as: As, maten: number[]): void => {
    const totaal = maten.reduce((a, b) => a + b, 0);
    if (totaal > 0)
      grid.style[as === 'x' ? 'gridTemplateColumns' : 'gridTemplateRows'] = maten
        .map((n) => 'minmax(0,' + (n / totaal) * 100 + 'fr)')
        .join(' ');
  };
  if (grid.dataset.verstel !== key) {
    grid.dataset.verstel = key;
    grid.style.position = 'relative';
    grid.style.gridTemplateColumns = '';
    grid.style.gridTemplateRows = '';
    try {
      const bewaard = JSON.parse(localStorage.getItem(key) || '{}');
      for (const as of ['x', 'y'] as const)
        if (
          Array.isArray(bewaard[as]) &&
          bewaard[as].length === tracks(as).length &&
          bewaard[as].every((n: unknown) => typeof n === 'number' && Number.isFinite(n) && n > 0)
        )
          zet(as, bewaard[as]);
    } catch {
      /* Opslag is optioneel. */
    }
  }
  let laag = grid.querySelector<HTMLElement>(':scope > .rastergrepen');
  if (!laag) {
    laag = document.createElement('div');
    laag.className = 'rastergrepen';
    laag.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:20';
    grid.appendChild(laag);
  }
  if (laag.dataset.sleept || laag.contains(document.activeElement)) return;
  laag.replaceChildren();
  const stijl = getComputedStyle(grid);
  const bewaar = (): void => {
    try {
      localStorage.setItem(key, JSON.stringify({ x: tracks('x'), y: tracks('y') }));
    } catch {}
  };
  for (const as of ['x', 'y'] as const) {
    const maten = tracks(as);
    const gap = parseFloat(as === 'x' ? stijl.columnGap : stijl.rowGap) || 0;
    let grens = parseFloat(as === 'x' ? stijl.paddingLeft : stijl.paddingTop) || 0;
    for (let i = 0; i < maten.length - 1; i++) {
      grens += maten[i];
      const knop = document.createElement('button');
      knop.type = 'button';
      knop.title =
        as === 'x' ? 'Sleep om vakken breder of smaller te maken' : 'Sleep om vakken hoger of lager te maken';
      knop.setAttribute('aria-label', knop.title);
      knop.style.cssText =
        'position:absolute;pointer-events:auto;touch-action:none;border:0;padding:0;min-height:0;min-width:0;background:#6da9d2;opacity:0;transition:opacity .15s;' +
        (as === 'x'
          ? 'top:0;bottom:0;width:8px;cursor:col-resize;left:'
          : 'left:0;right:0;height:8px;cursor:row-resize;top:') +
        (grens + gap / 2 - 4) +
        'px';
      // In het telefoontabblad scheidt de horizontale grens uitsluitend telefoon en portofoon.
      // De gesprek- en vragenpanelen lopen over beide rijen door.
      if (as === 'y' && grid.classList.contains('r1')) {
        knop.style.right = 'auto';
        knop.style.left = (parseFloat(stijl.paddingLeft) || 0) + 'px';
        knop.style.width = tracks('x')[0] + 'px';
        knop.style.height = '4px';
        knop.style.top = grens + gap / 2 - 2 + 'px';
      }
      knop.onmouseenter = knop.onfocus = () => {
        knop.style.opacity = '1';
      };
      knop.onmouseleave = knop.onblur = () => {
        if (!laag.dataset.sleept) knop.style.opacity = '0';
      };
      const schuif = (begin: number[], delta: number): void => {
        const min = Math.min(120, (begin[i] + begin[i + 1]) / 3);
        delta = Math.max(min - begin[i], Math.min(begin[i + 1] - min, delta));
        const nieuw = [...begin];
        nieuw[i] += delta;
        nieuw[i + 1] -= delta;
        zet(as, nieuw);
        knop.style[as === 'x' ? 'left' : 'top'] =
          nieuw.slice(0, i + 1).reduce((a, b) => a + b, 0) +
          gap * (i + 0.5) +
          (parseFloat(as === 'x' ? stijl.paddingLeft : stijl.paddingTop) || 0) -
          (as === 'y' && grid.classList.contains('r1') ? 2 : 4) +
          'px';
      };
      knop.onpointerdown = (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        knop.setPointerCapture(e.pointerId);
        laag.dataset.sleept = '1';
        const begin = tracks(as),
          start = as === 'x' ? e.clientX : e.clientY;
        knop.onpointermove = (ev) => schuif(begin, (as === 'x' ? ev.clientX : ev.clientY) - start);
        const stop = (ev: PointerEvent): void => {
          if (ev.type === 'pointercancel') zet(as, begin);
          else bewaar();
          delete laag.dataset.sleept;
          knop.onpointermove = null;
          knop.blur();
          verstelTabbladen();
        };
        knop.onpointerup = knop.onpointercancel = stop;
      };
      knop.onkeydown = (e) => {
        const d =
          as === 'x'
            ? e.key === 'ArrowLeft'
              ? -1
              : e.key === 'ArrowRight'
                ? 1
                : 0
            : e.key === 'ArrowUp'
              ? -1
              : e.key === 'ArrowDown'
                ? 1
                : 0;
        if (d) {
          e.preventDefault();
          schuif(tracks(as), d * 16);
          bewaar();
        }
      };
      laag.appendChild(knop);
      grens += gap;
    }
  }
  const herstel = document.createElement('button');
  herstel.type = 'button';
  herstel.textContent = 'Herstel indeling';
  herstel.title = 'Herstel standaardafmetingen';
  herstel.style.cssText =
    'position:absolute;right:8px;top:8px;pointer-events:auto;font-size:12px;padding:4px 8px;background:var(--kop);color:white;opacity:0';
  herstel.onmouseenter = herstel.onfocus = () => {
    herstel.style.opacity = '1';
  };
  herstel.onmouseleave = herstel.onblur = () => {
    herstel.style.opacity = '0';
  };
  herstel.onclick = () => {
    try {
      localStorage.removeItem(key);
    } catch {}
    grid.style.gridTemplateColumns = '';
    grid.style.gridTemplateRows = '';
    herstel.blur();
    verstelTabbladen();
  };
  laag.appendChild(herstel);
}
