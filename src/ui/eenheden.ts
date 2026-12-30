import { GROEP, groepenHier, groepVan } from '../spel/groep';
import { meeTekst } from '../spel/meenemen';
import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { STATUS, vast, vliegt, type Eenheid } from '../spel/eenheden';
import { RIJWIJZE } from '../spel/route';
import { soort } from '../spel/meldingen';
import { SURVROLLEN } from '../spel/bijzonder';
import { plek } from '../spel/gebied';
import { hierna, incidentNu, kanHierna, klok, verwacht, vrij, wieDoet, type Opdracht, type Spel } from '../spel/sim';
import { namen } from '../spel/taken';
import { schuim, waterTekst } from '../spel/tank';
import { plus } from '../spel/regels';
import { wagenNaam } from '../spel/korps';
import { rondesHier } from './rondes';
import { patient } from './incident';
import { acc } from './account';
import { antwoorden, magAntwoord, openChat, vragenknoppen } from './chat';
import { bakkeuze } from './bak';
import { ic } from './icons';
import { plekKeuze } from './zoekveld';
import { openWagens } from './korps';
import {
  HOOFD,
  naarScherm,
  openEenheid,
  over,
  plekNaam,
  segment,
  st,
  statusKleur,
  statusVlak,
  stuur,
  ui,
  vak,
  ververs,
  waarTekst,
  vanMij,
} from './staat';

const past = (e: Eenheid): boolean =>
  !vast(e.id).weg &&
  (ui.stand === 'alle' ||
    (ui.stand === 'vrij' ? vrij(e) : ui.stand === 'sa' ? !!e.sa || !!e.mislukt : !vrij(e) && e.status !== 'BD'));
/** Politie die rondjes kan rijden. */
const kanSurv = (e: Eenheid): boolean => SURVROLLEN.includes(vast(e.id).rol) && e.status !== 'BD';
/** Statusoverzicht: alle eenheden per dienst en per post. */
export function overzicht(x: Spel): TemplateResult {
  const groepen = groepenHier(x),
    surv = x.eenheden.filter((e) => kanSurv(e) && vanMij(x, e.id)),
    rijdt = surv.length > 0 && surv.every((e) => e.surv),
    tel = {
      alle: x.eenheden.filter((e) => !vast(e.id).weg).length,
      bezig: x.eenheden.filter((e) => !vrij(e) && e.status !== 'BD').length,
      vrij: x.eenheden.filter(vrij).length,
      sa: x.eenheden.filter((e) => e.sa || e.mislukt).length,
    };
  return html`<main class="rooster r4 ${groepen.length > 3 ? 'vier' : ''}"><div class="kiesrij">${segment(
    'Toon eenheden',
    [
      ['alle', `Alle (${tel.alle})`],
      ['bezig', `Bezig (${tel.bezig})`],
      ['vrij', `Vrij (${tel.vrij})`],
      ['sa', `Vraagt aandacht (${tel.sa})`],
    ],
    ui.stand,
    (v) => {
      ui.stand = v;
    },
    true,
  )}${surv.length ? html`<button class="knop ${rijdt ? 'aan' : ''}" aria-pressed=${rijdt} title="Rondjes rijden in de buurt van de post, zodat ze eerder ter plaatse zijn" @click=${() => stuur({ d: 'surveilleer', eenheid: 'po', aan: !rijdt })}>${rijdt ? 'Politie surveilleert' : 'Laat politie surveilleren'}</button>` : nothing}${HOOFD && x.loon && acc.info?.korps ? html`<button class="knop groen" @click=${openWagens}>${ic.plus} Koop voertuigen</button>` : nothing}</div>
    ${groepen.map((d) => {
      const l = x.eenheden.filter((e) => groepVan(vast(e.id)) === d && past(e)),
        posten = [...new Set(l.map((e) => vast(e.id).thuis))];
      return vak(
        `kolom ${d}`,
        GROEP[d],
        html`<div class="rol">${posten.map((p) => html`<h3 class="post">${plek(p).soort === 'adres' ? `${plek(p).plaats}, ${plek(p).straat}` : plekNaam(p)}</h3><div class="tegels">${l.filter((e) => vast(e.id).thuis === p).map((e) => tegel(x, e))}</div>`)}${l.length ? nothing : html`<p class="leeg">Geen eenheden in deze lijst.</p>`}</div>`,
        `${l.filter(vrij).length} vrij`,
      );
    })}</main>`;
}
export function tegel(x: Spel, e: Eenheid): TemplateResult {
  const i = x.incidenten.find((q) => q.id === e.incident),
    sub = e.sa
      ? e.sa.some((q) => q.urgent)
        ? 'Dringende spraakaanvraag'
        : 'Spraakaanvraag'
      : e.mislukt
        ? 'Alarmering mislukt'
        : (e.status === 'VV' || e.status === 'NZ') && e.rit
          ? `Naar ${plekNaam(e.rit.naar)}`
          : i
            ? waarTekst(i)
            : e.status === 'NZ' && e.rit
              ? `Naar ${plekNaam(e.rit.naar)}`
              : e.surv && vrij(e)
                ? e.ronde
                  ? `Route ${x.rondes?.find((r) => r.id === e.ronde)?.naam ?? ''}`
                  : 'Surveilleert'
                : e.status === 'SB'
                  ? `Voorpost ${plekNaam(e.voorpost ?? e.plek)}`
                  : e.stuk
                    ? 'In de garage'
                    : STATUS[e.status].naam;
  return html`<button class="tegel ${e.sa ? 'wil' : ''} ${e.mislukt ? 'mis' : ''} ${e.status === 'BD' ? 'uit' : ''}" style="--k:${statusKleur(e.status)}" @click=${() => openEenheid(e.id)}>${statusVlak(e.status, e.id)}<b>${e.id}</b><span>${over(x, e.id)}</span><small>${sub}</small></button>`;
}

/** Alles wat je met één eenheid kunt doen, vooral over de porto. */
export function eenheidvenster(x: Spel, id: string): TemplateResult {
  const e = x.eenheden.find((q) => q.id === id);
  if (!e) return html`<p>Deze eenheid is er niet meer.</p>`;
  const v = vast(id),
    i = x.incidenten.find((q) => q.id === e.incident),
    nu = incidentNu(x, st.ik),
    p = x.patienten.find((q) => q.id === e.pat && ['plaats', 'onderweg'].includes(q.status)),
    uit = e.status === 'BD',
    mijn = vanMij(x, id),
    berichten = x.porto.filter((q) => q.eenheid === id).slice(-6),
    antw = berichten.findLast((q) => magAntwoord(x, q));
  const doe = (wat: Opdracht) => () => stuur({ d: 'opdracht', eenheid: id, wat });
  return html`<div class="eenkop">${statusVlak(e.status, e.id)}<div><b>${v.naam}</b><small>${wagenNaam(v)}, standplaats ${plekNaam(v.thuis)}${v.uren ? `. Dienst van ${v.uren[0]}:00 tot ${v.uren[1] % 24}:00` : ''}</small></div></div>
    <p>${e.stuk ? `Staat in de garage, nog ${Math.max(1, Math.round((e.stuk - x.tijd) / 60))} min` : STATUS[e.status].naam}${e.rit ? `, over ${over(x, id) || `${Math.max(1, Math.round((e.rit.begon + e.rit.duur - x.tijd) / 60))} min`} bij ${plekNaam(e.rit.naar)}${e.kmu ? `. Rijdt nu ${e.kmu} km/u${e.rit.prio && !vliegt(v.rol) ? `, ${RIJWIJZE[e.rit.prio].toLowerCase()}` : ''}` : ''}` : `, ${plekNaam(e.plek)}`}${
      i
        ? html`. Incident <button class="koppeling" @click=${() => {
            stuur({ d: 'kies', incident: i.id });
            ui.venster = '';
            naarScherm(2);
          }}>${i.id}, ${i.soort ? soort(i.soort).naam : 'soort onbekend'}</button>`
        : nothing
    }${waterTekst(v) ? html`. ${plus().stofAan && schuim(v) ? 'Water en schuim' : 'Water'}: ${waterTekst(v)}` : nothing}${meeTekst(v) ? html`. Kan mee: ${meeTekst(v).toLowerCase()}` : nothing}</p>
    ${hierna(x, e).length ? html`<p>Daarna: ${hierna(x, e).map((q, n) => html`${n ? ', ' : ''}${q.id}, ${q.soort ? soort(q.soort).naam.toLowerCase() : 'soort onbekend'}${((w) => (w ? `, aankomst rond ${klok(x, x.tijd + w.aan, false)}` : ''))(verwacht(x, e, q))}${mijn ? html` <button class="koppeling" @click=${() => stuur({ d: 'hierna', incident: q.id, eenheid: id })}>Haal weg</button>` : nothing}`)}</p>` : nothing}
    ${e.sa ? html`<div class="wil ${e.sa.some((q) => q.urgent) ? 'dringend' : ''}"><div><b>Wil iets zeggen</b><small>${e.sa.length > 1 ? `${e.sa.length} berichten` : 'Eén bericht'}</small></div><button class="knop groen" @click=${() => stuur({ d: 'kom', eenheid: id })}>Kom maar</button></div>` : nothing}
    ${berichten.length ? html`<div class="gesprekje">${berichten.map((q) => html`<p class="regel ${q.van === 'm' ? 'j' : 'b'}"><small>${klok(x, q.t, false)}</small>${q.tekst}</p>`)}</div>` : nothing}
    ${
      uit
        ? nothing
        : html`<h3>Over de porto</h3>${antw ? html`<div class="opdrachten">${antwoorden(antw)}</div>` : nothing}${vragenknoppen(e)}
      <form class="zeg" @submit=${(ev: Event) => {
        ev.preventDefault();
        if (ui.portotekst.trim()) stuur({ d: 'vrijuit', eenheid: id, tekst: ui.portotekst });
        ui.portotekst = '';
        ververs();
      }}><label class="wis" for="vrijuit">Eigen bericht</label><input id="vrijuit" autocomplete="off" maxlength="160" placeholder="Typ een eigen bericht" .value=${live(ui.portotekst)} @input=${(
        ev: Event,
      ) => {
        ui.portotekst = (ev.target as HTMLInputElement).value;
      }} /><button class="knop" aria-label="Verstuur bericht">${ic.stuur}</button></form><button class="knop" @click=${() => openChat(id)}>Open de chat ernaast</button>`
    }
    ${p && p.code !== 'RIT' ? html`<h3>Patiënt</h3>${patient(x, p)}` : nothing}
    ${
      mijn
        ? html`<h3>Sturen</h3>${bakkeuze(x, e)}<div class="opdrachten">
      ${nu?.status === 'open' && nu.plek && (vrij(e) || nu.keuze.includes(id)) ? html`<button class="knop ${nu.keuze.includes(id) ? 'aan' : ''}" @click=${() => stuur({ d: 'keuze', incident: nu.id, eenheid: id })}>${nu.keuze.includes(id) ? `Gekozen voor ${nu.id}` : `Kies voor ${nu.id}`}</button>` : nothing}
      ${nu && (kanHierna(nu, e) || hierna(x, e).includes(nu)) ? html`<button class="knop ${hierna(x, e).includes(nu) ? 'aan' : ''}" @click=${() => stuur({ d: 'hierna', incident: nu.id, eenheid: id })}>${hierna(x, e).includes(nu) ? `Gaat hierna naar ${nu.id}` : `Stuur hierna naar ${nu.id}`}</button>` : nothing}
      ${i && ['AL', 'AR', 'TP'].includes(e.status) ? html`<button class="knop" @click=${() => stuur({ d: 'terugroep', incident: i.id, eenheid: id })}>Roep terug</button>` : nothing}
      ${e.mislukt && i ? html`<button class="knop groen" @click=${() => stuur({ d: 'opnieuw', incident: i.id, eenheid: id })}>Alarmeer opnieuw</button>` : nothing}
      ${kanSurv(e) ? html`<button class="knop ${e.surv ? 'aan' : ''}" aria-pressed=${!!e.surv} @click=${() => stuur({ d: 'surveilleer', eenheid: id, aan: !e.surv })}>${e.surv ? 'Stop met surveilleren' : 'Surveilleer in deze buurt'}</button>${rondesHier(x).map((r) => (e.ronde === r.id ? nothing : html`<button class="knop" @click=${() => stuur({ d: 'surveilleer', eenheid: id, aan: true, ronde: r.id })}>Rijd route ${r.naam}</button>`))}` : nothing}
      ${vrij(e) && !e.surv && (e.voorpost || e.plek !== v.thuis) ? html`<button class="knop" @click=${doe('post')}>Terug naar post</button>` : nothing}
      ${vrij(e) ? html`<button class="knop" @click=${doe('uit')}>Uit dienst</button>` : uit ? html`<button class="knop" @click=${doe('in')}>Vraag in dienst</button>` : nothing}
      ${uit || vrij(e) ? nothing : html`<button class="knop dof" title="Alleen als een eenheid vastzit" @click=${doe('terugzet')}>Zet met de hand terug</button>`}</div>
    ${vrij(e) ? html`<label class="los">Stuur naar een voorpost${plekKeuze(`v${id}`, e.voorpost, (q) => stuur({ d: 'voorpost', eenheid: id, plek: q }), { label: 'Voorpost', posten: true })}</label>` : nothing}`
        : html`<p class="klein">${namen(wieDoet(x, groepVan(v)))} stuurt dit voertuig. Je kunt het wel iets vragen.</p>`
    }`;
}
