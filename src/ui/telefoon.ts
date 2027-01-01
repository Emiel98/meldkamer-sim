import { volknop } from './vervoer';
import { jaTekst } from '../spel/eenheden';
import { GROEP, groepenHier, groepVan } from '../spel/groep';
import { zaakVan } from '../spel/sim/basis';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { plek } from '../spel/gebied';
import { GLOBAAL, globaleplek, nummerBekend } from '../spel/sim/bellers';
import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { vast, type Spraak } from '../spel/eenheden';
import { soort } from '../spel/meldingen';
import { bekendeInfo } from '../spel/sim/gehoord';
import { gevraagdIn, GROEPEN, vragenIn, type Groep, type Vraag } from '../spel/vragen';
import { EXTERN, type ExternId } from '../spel/zorg';
import {
  adresKeuzes,
  beller,
  gebied,
  gesprekNu,
  nummerVan,
  klok,
  nogOpen,
  kanSturen,
  ietsVrij,
  portoVoor,
  ritKeuze,
  kanBellen,
  teVertellen,
  spoedKeuze,
  uurNu,
  vanAnder,
  wachtrij,
  wieDoet,
  type Gesprek,
  type Incident,
  type Porto,
  type Spel,
  type Voor,
  kiesTekst,
} from '../spel/sim';
import { BUITENVRAAG, BUITENVRAGEN, INFO, INFOS } from '../spel/instantie';
import { namen, type Taak } from '../spel/taken';
import { antwoorden, magAntwoord, openChat } from './chat';
import { ic } from './icons';
import { ergerknop, grootknop, naarOpschalen } from './opschaal';
import { jaagt } from '../spel/bijzonder';
import { kanPraten } from './opname';
import { neemOp, praatAan, praatUit } from './regie';
import type { Actie } from '../spel/sneltoets';
import { opneemtoets, toetsje } from './sneltoetsen';
import {
  BEHEER,
  celKeuze,
  duurTekst,
  mijnTaken,
  naarScherm,
  openEenheid,
  opGsm,
  opWerkplek,
  prioKeuze,
  plekNaam,
  smal,
  st,
  stuur,
  ui,
  vak,
  ververs,
  waarTekst,
  vanMij,
} from './staat';
import { plekKeuze, soortKeuze } from './zoekveld';

export const LIJN = {
  112: '112',
  zorg: 'Zorglijn',
  politie: 'Politielijn',
  oms: 'Brandmelder',
  uit: 'Jij belt',
} as const;
class LocatieKaart extends HTMLElement {
  private kaart?: L.Map;
  private laag?: L.LayerGroup;
  private sleutel = '';
  connectedCallback(): void {
    this.teken();
  }
  disconnectedCallback(): void {
    this.kaart?.remove();
    this.kaart = undefined;
    this.laag = undefined;
    this.sleutel = '';
  }
  static get observedAttributes(): string[] {
    return ['data-punten', 'data-exact'];
  }
  attributeChangedCallback(): void {
    if (this.isConnected) this.teken();
  }
  private teken(): void {
    const sleutel = (this.dataset.punten ?? '') + this.dataset.exact;
    if (sleutel === this.sleutel || !this.dataset.punten) return;
    const punten = JSON.parse(this.dataset.punten) as [number, number][];
    if (!punten.length) return;
    if (!this.kaart) {
      // Zonder zoombeweging: gaat het gesprek intussen weg, dan struikelt Leaflet over een kaart die er niet meer is.
      this.kaart = L.map(this, { zoomControl: false, attributionControl: true, zoomAnimation: false }).setView(
        punten[0],
        14,
      );
      L.tileLayer('https://service.pdok.nl/brt/achtergrondkaart/wmts/v2_0/pastel/EPSG:3857/{z}/{x}/{y}.png', {
        attribution: 'Kadaster, CC BY 4.0',
        maxZoom: 18,
      }).addTo(this.kaart);
      this.kaart.attributionControl.setPrefix(false);
      this.laag = L.layerGroup().addTo(this.kaart);
    }
    this.sleutel = sleutel;
    this.laag!.clearLayers();
    if (this.dataset.exact === 'true') {
      L.marker(punten[0], {
        icon: L.divIcon({
          className: 'incident-locatiepin',
          html: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="42" viewBox="0 0 32 42"><path d="M16 40S2 24 2 16a14 14 0 0 1 28 0C30 24 16 40 16 40Z" fill="#c62828" stroke="white" stroke-width="2"/><circle cx="16" cy="16" r="5" fill="white"/></svg>',
          iconSize: [32, 42],
          iconAnchor: [16, 40],
        }),
        title: 'Exacte incidentlocatie',
      }).addTo(this.laag!);
      this.kaart.setView(punten[0], 17, { animate: false });
      // De pin steekt naar boven uit; op een laag kaartje valt hij anders half weg.
      this.kaart.panBy([0, -18], { animate: false });
    } else {
      const cirkel = L.circle(punten[0], { radius: GLOBAAL, color: '#2879bd', weight: 2, fillOpacity: 0.12 }).addTo(
        this.laag!,
      );
      this.kaart.fitBounds(cirkel.getBounds(), { maxZoom: 14, padding: [12, 12], animate: false });
    }
    requestAnimationFrame(() => this.kaart?.invalidateSize());
  }
}
if (!customElements.get('locatie-kaart')) customElements.define('locatie-kaart', LocatieKaart);

/** Privé locatievenster van de aanname, zonder huisnummer vóór de uitvraag. */
export function locatieVenster(x: Spel, g: Gesprek): TemplateResult | typeof nothing {
  if (g.extern || g.door !== st.ik || g.opgenomen === undefined) return nothing;
  const { w } = zaakVan(x, g.zaak);
  const p = plek(w.plek);
  const exact =
    g.lijn === 'oms' ||
    ((g.gevraagd.includes('adres') || g.gevraagd.includes('paal')) && adresKeuzes(x, g).some((k) => k.plek === w.plek));
  // Voor de uitvraag staat alleen het gebied in de pagina, ook niet verborgen de echte plek.
  const [lng, lat] = exact ? p.ll : globaleplek(x, g);
  return html`<section class="plaatsbalk" aria-label="Locatievenster" aria-live="polite"><div class="plaatstekst"><strong>${exact ? 'Incidentlocatie bekend' : 'Globale locatie van de melding'}</strong><div>${exact ? `${p.straat || gebied(x, g)}${w.nr ? ` ${w.nr}` : ''}, ${p.plaats}` : `Omgeving ${gebied(x, g)}`}</div><small>${exact ? 'Adres opgevraagd' : 'Exacte locatie onbekend. Vraag het adres of de hectometerpaal.'}</small><div>Telefoonnummer: ${nummerBekend(x, g) ? nummerVan(x, g) : 'onbekend'}</div></div><locatie-kaart data-punten=${JSON.stringify([[lat, lng]])} data-exact=${String(exact)}></locatie-kaart></section>`;
}
export const naam = (x: Spel, g: Gesprek): string =>
  g.extern || g.gevraagd.includes('naam') ? beller(x, g).naam : 'Naam onbekend';
export const op = (id: string): void => {
  neemOp(id);
  if (smal.matches) scrollTo({ top: 0 });
  ververs();
};
/** Tijd voor een invoerveld, en terug naar spelseconden. */
export const tijdVeld = (x: Spel, t?: number): string => (t === undefined ? '' : klok(x, t, false));
export const vanTijd = (x: Spel, v: string): number | undefined => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(v);
  if (!m) return undefined;
  let t = x.tijd + Number(m[1]) * 3600 + Number(m[2]) * 60 - uurNu(x) * 3600;
  while (t < x.tijd - 3600) t += 86400;
  return Math.round(t);
};
export const ritVelden = (x: Spel, veld: Voor, zet: (v: Voor) => void, sleutel: string): TemplateResult =>
  html`<label>Bestemming${veld.soort === 'arrestant' ? celKeuze(veld.rit?.naar, (p) => zet({ rit: { ...veld.rit, naar: p } })) : plekKeuze(`r${sleutel}`, veld.rit?.naar, (p) => zet({ rit: { ...veld.rit, naar: p } }), { label: 'Bestemming', leeg: 'Typ een ziekenhuis of straat', zh: true })}</label><label>Ophalen om<input type="time" .value=${live(tijdVeld(x, veld.rit?.op))} @change=${(e: Event) => zet({ rit: { ...veld.rit, op: vanTijd(x, (e.target as HTMLInputElement).value) } })} /></label>`;

export function telefoon(x: Spel): TemplateResult {
  const g = gesprekNu(x, st.ik),
    belt = wachtrij(x),
    wacht = x.gesprekken.filter((q) => q.status === 'wacht'),
    bezig = vanAnder(x, st.ik).filter((q) => mijnTaken(x).includes('bel') || !!q.incident),
    mee =
      g || !mijnTaken(x).includes('bel')
        ? undefined
        : (bezig.find((q) => q.id === ui.lees) ?? bezig.find((q) => `-${q.id}` !== ui.lees));
  const mijnBel = mijnTaken(x).includes('bel'),
    voor = mijnBel ? '' : `Voor ${namen(wieDoet(x, 'bel'))}`;
  const vorige = eerder(x);
  return html`<main class="rooster r1 ${g ? 'belt' : ''}">
    ${vak(
      'wachtrij',
      'Telefoon',
      html`<div class="rol">${g ? html`<div class="oproep nu"><b>${duurTekst(x.tijd - g.opgenomen!)}</b><div>${gebied(x, g)}<small>${g.extern ? `Over ${g.incident ?? 'een incident'}` : naam(x, g)}</small></div><span>In gesprek</span></div>` : nothing}
      ${belt.map((q) => html`<div class="oproep ${q.lijn === '112' ? '' : q.lijn} ${mijnBel ? '' : 'ander'}"><b>${duurTekst(x.tijd - q.begon)}</b><div>${gebied(x, q)}<small>${voor || (q.soort === 'terug' ? 'Belt opnieuw' : LIJN[q.lijn])}${q.lijn === 'oms' ? '' : `, ${nummerBekend(x, q) ? nummerVan(x, q) : 'nummer onbekend'}`}</small></div><button data-les="opnemen" title=${g && q.lijn !== 'oms' ? 'Je beller gaat even in de wacht' : nothing} @click=${() => op(q.id)}>${mijnBel ? (q.lijn === 'oms' ? 'Neem aan' : 'Neem op') : 'Neem over'}</button></div>`)}
      ${wacht.map((q) => html`<div class="oproep pauze"><b>${duurTekst(x.tijd - q.wachtOp!)}</b><div>${gebied(x, q)}<small>${q.extern ? 'In de wacht' : `${naam(x, q)}, in de wacht`}</small></div><button @click=${() => op(q.id)}>Haal terug</button></div>`)}
      ${bezig.map(
        (q) =>
          html`<div class="oproep ander"><b>${duurTekst(x.tijd - q.opgenomen!)}</b><div>${gebied(x, q)}<small>${wie(x, q)} is in gesprek</small></div>${
            g
              ? html`<span></span>`
              : html`<button class="lees" aria-pressed=${q === mee} @click=${() => {
                  ui.lees = q === mee ? `-${q.id}` : q.id;
                  ververs();
                  if (smal.matches && q !== mee)
                    requestAnimationFrame(() =>
                      document.querySelector('.gesprek.leest')?.scrollIntoView({ block: 'start' }),
                    );
                }}>${q === mee ? 'Sluit' : 'Lees mee'}</button>`
          }</div>`,
      )}
      ${!g && !belt.length && !wacht.length && !bezig.length ? html`<p class="leeg">Niemand aan de lijn.</p>` : nothing}</div>
      <div class="actierij"><button data-les="telefoon" class="knop" @click=${() => {
        ui.venster = 'bellen';
        ververs();
      }}>${ic.bel} Telefoon</button></div>`,
      belt.length || nothing,
    )}
    ${portofoon(x)}
    ${g ? gesprek(x, g) : mee ? meelezen(x, mee) : opGsm() ? (vorige.length ? vak('gesprek', 'Eerdere gesprekken', html`<div class="rol">${vorige}</div>`) : nothing) : vak('gesprek', 'Gesprek', html`<div class="rol">${belt.length ? (!mijnBel ? html`<p class="leeg">Er belt iemand. ${namen(wieDoet(x, 'bel'))} ${wieDoet(x, 'bel').length > 1 ? 'doen' : 'doet'} de telefoon.</p>` : html`<p class="leeg">De telefoon gaat. Neem de bovenste beller eerst${opneemtoets()}.</p>`) : wacht.length ? html`<p class="leeg">Er staat iemand in de wacht. Haal de beller links terug.</p>` : html`<p class="leeg">Geen gesprek. Nieuwe bellers komen links binnen.</p>`}${eerder(x)}</div>`)}
    ${g?.extern ? buitenvragen(x, g, g.extern) : opGsm() && !g ? nothing : vak('uitvraag', 'Vragen', vragenlijst(x, g, mee), g && !g.extern ? `${bekendeInfo(x, g).size} bekend` : mee && !mee.extern ? `${bekendeInfo(x, mee).size} bekend bij ${wie(x, mee)}` : nothing)}
  </main>`;
}

/** Op de werkplek is een tabblad smal. Daar staat het eerste woord. */
const KORT: Record<Groep, string> = {
  begin: 'Begin',
  brand: 'Brand',
  gewond: 'Gewond',
  politie: 'Politie',
  verkeer: 'Verkeer',
  zorg: 'Zorg',
  zeg: 'Zeg',
};
/** De vragen in tabbladen, één per onderwerp. Een groen getal telt wat er al gevraagd is. Wie meeleest, ziet dat ook. */
export function vragenlijst(x: Spel, g?: Gesprek, mee?: Gesprek): TemplateResult {
  const gesprek = g ?? mee,
    gevraagd = gesprek ? [...bekendeInfo(x, gesprek)] : [];
  const tab = ([groep, titel]: [Groep, string]): TemplateResult => {
    const nu = ui.vraaggroep === groep,
      n = gevraagdIn(groep, gevraagd);
    const kies = (): void => {
      ui.vraaggroep = groep;
      ververs();
    };
    return html`<button role="tab" class="knop ${nu ? 'aan' : ''}" aria-selected=${nu} aria-label="${titel}${n ? `, ${n} bekend` : ''}" title=${titel} @click=${kies}><span class="voluit">${titel}</span><span class="kort">${KORT[groep]}</span>${n ? html`<em title="${n} bekend">${n}</em>` : nothing}</button>`;
  };
  const vraag = (v: Vraag, i: number): TemplateResult => {
    const uit = !g || g.bezig || !!g.extern;
    return html`<button data-les="vraag-${v.id}" class="knop ${gevraagd.includes(v.id) ? 'klaar' : ''}" ?disabled=${uit} title=${gevraagd.includes(v.id) ? `Informatie bekend. Vraag eventueel opnieuw: ${v.zin}` : v.zin} @click=${() => stuur({ d: 'vraag', id: v.id })}>${g && i < 6 ? toetsje(`vraag${i + 1}` as Actie) : nothing}${v.kort}</button>`;
  };
  const titel = GROEPEN.find(([k]) => k === ui.vraaggroep)?.[1] ?? '';
  return html`<div class="vraagtabs" role="tablist" aria-label="Onderwerpen">${GROEPEN.map(tab)}</div>
    <div class="rol" role="tabpanel" aria-label=${titel}><div class="vraaggroep"><div class="vragen">${vragenIn(ui.vraaggroep).map(vraag)}</div></div></div>`;
}
/** De laatste gesprekken. */
export const eerder = (x: Spel): TemplateResult[] =>
  [...x.gesprekken]
    .reverse()
    .filter((q) => !q.chat && (q.status === 'klaar' || q.status === 'gemist'))
    .slice(0, 10)
    .map(
      (q) =>
        html`<div class="oproep oud"><b>${klok(x, q.begon, false)}</b><div>${gebied(x, q)}<small>${q.status === 'gemist' ? 'Niet opgenomen' : q.lijn === 'oms' ? 'Brandmelder' : `${LIJN[q.lijn]}${q.extern ? '' : `, ${naam(x, q)}`}, ${duurTekst(q.einde! - q.opgenomen!)}`}</small></div><span></span></div>`,
    );
export const wie = (x: Spel, g: Gesprek): string => x.plekken[g.door ?? '1']?.naam || 'Collega';
/** Het gesprek van een medespeler, zonder knoppen om iets te zeggen. */
function meelezen(x: Spel, g: Gesprek): TemplateResult {
  const inc = g.incident ? x.incidenten.find((i) => i.id === g.incident) : undefined,
    veld: Voor = inc ?? g.voor,
    over = [
      veld.soort ? soort(veld.soort).naam : '',
      veld.plek ? `${plekNaam(veld.plek)}${veld.nr ? `, ${veld.nr}` : ''}` : '',
      veld.prio ? `prioriteit ${veld.prio}` : '',
    ].filter(Boolean);
  return html`<section class="vak gesprek leest"><div class="lijnkop ander"><div><strong>${g.extern || g.gevraagd.includes('naam') ? beller(x, g).naam : g.lijn === 'zorg' || g.lijn === 'politie' ? LIJN[g.lijn] : '112-beller'}</strong>Gesprek van ${wie(x, g)}, je leest mee</div><b>${duurTekst(x.tijd - g.opgenomen!)}</b></div>
    ${locatieVenster(x, g)}
    <div class="regels" id="regels" aria-live="polite">${g.regels.map((r) => html`<p class="regel ${r.w}">${r.t}</p>`)}${g.bezig ? html`<p class="regel b typt">…</p>` : nothing}</div>
    <div class="meld"><div class="heel">${inc ? `Incident ${inc.id}` : 'Nog geen incident'}${over.length ? `: ${over.join(', ')}` : ''}</div>${
      inc && !BEHEER
        ? html`<div class="heel doe"><button class="knop aan" @click=${() => {
            stuur({ d: 'kies', incident: inc.id });
            naarScherm(2);
          }}>${inc.ingezet.length ? 'Bekijk de inzet' : 'Kies eenheden'}</button></div>`
        : nothing
    }</div></section>`;
}

type Wil = { e: Spel['eenheden'][number]; q: Spraak };
/** Wie iets wil zeggen, dringend eerst, en de laatste berichten. */
export function portoNu(x: Spel): { mijn: Taak[]; wil: Wil[]; berichten: Porto[]; open: Porto[] } {
  const mijn = mijnTaken(x),
    wil = x.eenheden
      .flatMap((e) => (e.sa?.length ? [{ e, q: e.sa.find((s) => s.urgent) ?? e.sa[0] }] : []))
      .filter(({ e }) => (ui.porto ? groepVan(vast(e.id)) === ui.porto : mijn.includes(groepVan(vast(e.id)))))
      .sort((a, b) => Number(b.q.urgent) - Number(a.q.urgent) || a.q.t - b.q.t),
    alle = [...x.porto]
      .reverse()
      .filter((p) => (ui.porto ? groepVan(vast(p.eenheid)) === ui.porto : portoVoor(p, mijn))),
    wacht = (p: Porto): boolean => !!p.vraag && p.antwoord === undefined,
    // Wat nog op jouw antwoord wacht, blijft bovenaan staan.
    berichten = [...alle.filter(wacht), ...alle.filter((p) => !wacht(p))].slice(0, 30),
    open = x.porto.filter((p) => p.vraag && p.antwoord === undefined);
  return { mijn, wil, berichten, open };
}
export const portolijst = (
  x: Spel,
  wil: Wil[],
  berichten: Porto[],
  mijn = mijnTaken(x),
): TemplateResult => html`${wil.map(({ e, q }) => {
  const i = x.incidenten.find((k) => k.id === q.incident);
  return html`<div class="wil ${q.urgent ? 'dringend' : ''}"><div><b>${e.id}</b><small>${q.urgent ? 'Dringende spraakaanvraag' : 'Spraakaanvraag'}${i?.soort ? `, ${soort(i.soort).naam.toLowerCase()}` : ''}</small></div><button data-les="kom" class="knop groen" @click=${() => stuur({ d: 'kom', eenheid: e.id })}>Kom maar</button></div>`;
})}
      ${berichten.map((p) => bericht(x, p))}${berichten.length || wil.length ? nothing : html`<p class="leeg">${mijn.some((t) => t !== 'bel') || ui.porto ? 'Nog geen berichten van eenheden.' : "De porto is voor je collega's. Tik op een dienst om mee te luisteren."}</p>`}`;
function portofoon(x: Spel): TemplateResult {
  const { mijn, wil, berichten, open } = portoNu(x),
    // Bij de aanname staat er niets open: dat doet een collega.
    vanMij = wil.length + open.filter((p) => portoVoor(p, mijn)).length;
  return vak(
    'portovak',
    'Portofoon',
    html`<div class="groepen ${groepenHier(x).length > 3 ? 'vier' : ''}">${groepenHier(x).map((d) => {
      const n =
        x.eenheden.filter((e) => e.sa?.length && groepVan(vast(e.id)) === d).length +
        open.filter((p) => groepVan(vast(p.eenheid)) === d).length;
      return html`<button class="groep ${d} ${n && mijn.includes(d) ? 'wacht' : ''} ${mijn.includes(d) ? '' : 'ander'}" aria-pressed=${ui.porto === d} @click=${() => {
        ui.porto = ui.porto === d ? '' : d;
        ververs();
      }}><b>${GROEP[d]}</b><small>${mijn.includes(d) ? (n ? `${n} open` : 'Rustig') : namen(wieDoet(x, d))}</small></button>`;
    })}</div>
    <div class="rol">${portolijst(x, wil, berichten)}</div>${BEHEER ? nothing : html`<div class="actierij"><button class="knop" @click=${() => openChat()}>${ic.stuur} Chat met eenheden en instanties</button></div>`}`,
    vanMij ? `${vanMij} open` : nothing,
  );
}
function bericht(x: Spel, p: Porto): TemplateResult {
  const wacht = p.vraag && p.antwoord === undefined,
    i = x.incidenten.find((k) => k.id === p.incident && k.status !== 'gesloten'),
    naar = () => {
      if (i) stuur({ d: 'kies', incident: i.id });
      // Op een telefoon kan de lijst nog openstaan, of een ander deel van dit incident.
      ui.inclijst = false;
      naarScherm(2);
    };
  return html`<article class="bericht ${p.dienst} ${p.van === 'm' ? 'zelf' : ''} ${wacht ? 'vraagt' : ''}"><header><button class="naam" @click=${() => openEenheid(p.eenheid)}>${p.van === 'm' ? html`${opWerkplek() && (p.door ?? '1') === st.ik ? 'Jij' : x.plekken[p.door ?? '1']?.naam || 'Jij'} aan <span>${p.eenheid}</span>` : p.eenheid}</button>${klok(x, p.t, false)}</header>${p.tekst}${
    wacht
      ? html`<div class="knoppen" data-les="begrepen">
    ${ergerknop(p, i)}${
      p.soort === 'bestemming'
        ? html`<button class="knop groen" @click=${() => {
            ui.pat = p.pat ?? '';
            naarScherm(5);
            ververs();
          }}>Kies ziekenhuis</button>`
        : i && kanSturen(p, mijnTaken(x))
          ? ietsVrij(x, i, p, (id) => vanMij(x, id))
            ? html`<button class="knop groen" @click=${() => {
                stuur({ d: 'voorstel', incident: i.id, rol: p.rol, bericht: p.id });
                ui.inctel = 'inzet';
                naar();
              }}>Kies ${kiesTekst(p)}</button>`
            : html`<button class="knop" title="Zet bij het incident iemand klaar met Hierna" @click=${() => {
                ui.inctel = 'inzet';
                naar();
              }}>Nu niemand vrij, bekijk inzet</button>`
          : p.extern && i
            ? html`<button class="knop groen" ?disabled=${!kanBellen(x, st.ik)} @click=${() => {
                stuur({ d: 'porto', id: p.id });
                stuur({ d: 'bel', wie: p.extern as ExternId, incident: i.id });
                naarScherm(1);
              }}>Bel ${EXTERN[p.extern as ExternId].bel}</button>`
            : p.soort === 'cel' || p.soort === 'bed'
              ? volknop(x, p)
              : grootknop(p, i)
    }
    ${p.soort === 'bestemming' ? nothing : html`<button class="knop ${p.rol || p.extern || p.soort === 'cel' || p.soort === 'bed' || grootknop(p, i) !== nothing ? '' : 'groen'}" @click=${() => stuur({ d: 'porto', id: p.id })}>${jaTekst(p)}</button>`}${i && jaagt(x, i) ? html`<button class="knop" @click=${() => naarOpschalen(i)}>Bekijk achtervolging</button>` : i && !p.rol && p.soort !== 'bestemming' && p.soort !== 'cel' && p.soort !== 'bed' ? html`<button class="knop" @click=${naar}>Naar incident</button>` : nothing}</div>`
      : magAntwoord(x, p)
        ? html`<div class="knoppen" data-les="begrepen">${antwoorden(p)}<button class="knop" @click=${() => openChat(p.eenheid)}>Vraag iets</button></div>`
        : nothing
  }</article>`;
}

/** Vasthouden om te praten; ook met de spatiebalk. */
export const praatknop = (klas: string, uit = false, tekst = 'Houd vast en praat'): TemplateResult | typeof nothing =>
  !kanPraten
    ? nothing
    : html`<button type="button" class="${klas} ${ui.neemt ? 'neemt' : ''}" ?disabled=${uit} aria-label="Houd vast en praat" @pointerdown=${(
        e: PointerEvent,
      ) => {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        praatAan(e);
      }} @pointerup=${praatUit} @pointercancel=${praatUit} @contextmenu=${(e: Event) => e.preventDefault()} @keydown=${(
        e: KeyboardEvent,
      ) => {
        if (e.key === ' ' && !e.repeat) praatAan(e);
      }} @keyup=${(e: KeyboardEvent) => {
        if (e.key === ' ') void praatUit();
      }}>${ic.mic}<span>${ui.neemt ? 'Laat los om te sturen' : tekst}</span></button>`;
export const zegbalk = (): TemplateResult =>
  html`<form class="zeg" @submit=${(e: Event) => {
    e.preventDefault();
    const t = ui.tekst.trim();
    if (!t) return;
    ui.tekst = '';
    ui.fout = '';
    stuur({ d: 'zeg', tekst: t });
    ververs();
  }}><label class="wis" for="zeg">Wat wil je zeggen?</label><input id="zeg" autocomplete="off" maxlength="300" placeholder="Typ wat je wilt zeggen" .value=${live(ui.tekst)} @input=${(
    e: Event,
  ) => {
    ui.tekst = (e.target as HTMLInputElement).value;
  }} /><button class="knop" aria-label="Zeg dit">${ic.stuur}</button>${praatknop(`knop groen praat`)}</form>`;
const invoer = (x: Spel, g: Gesprek) => {
  const inc = g.incident ? x.incidenten.find((i) => i.id === g.incident) : undefined,
    veld: Voor = inc ?? g.voor;
  return {
    inc,
    veld,
    zet: (v: Voor): void => stuur(inc ? { d: 'form', incident: inc.id, veld: v } : { d: 'voor', veld: v }),
  };
};
/** Wat je met één tik uit het gesprek overneemt. */
export function overnemen(x: Spel, g: Gesprek): TemplateResult | typeof nothing {
  const { veld, zet } = invoer(x, g),
    alle = adresKeuzes(x, g),
    // Is de enige plek al overgenomen en is er geen nummer, zoals op een snelweg, dan valt er niets meer te kiezen.
    keuzes = alle.some((k) => veld.plek !== k.plek || (k.nr && veld.nr !== k.nr)) ? alle : [],
    rit = ritKeuze(x, g),
    ritOver = rit && ((rit.naar && veld.rit?.naar !== rit.naar) || (rit.op !== undefined && veld.rit?.op !== rit.op));
  if (!(keuzes.length && (!veld.plek || !veld.nr)) && !(spoedKeuze(x, g) && veld.soort !== 'huisarts') && !ritOver)
    return nothing;
  return html`${keuzes.length && (!veld.plek || !veld.nr) ? html`<div class="heel">Neem over: ${keuzes.map((k) => html`<button data-les="neemover" class="chip ${veld.plek === k.plek ? 'gekozen' : ''}" @click=${() => zet({ plek: k.plek, nr: k.nr })}>${k.tekst}</button>`)}</div>` : nothing}
      ${spoedKeuze(x, g) && veld.soort !== 'huisarts' ? html`<div class="heel">Neem over: <button class="chip" @click=${() => zet({ soort: 'huisarts' })}>${soort('huisarts').naam}</button></div>` : nothing}
      ${ritOver ? html`<div class="heel">Neem over: <button class="chip" @click=${() => zet({ rit: { ...veld.rit, ...rit }, ...(veld.soort ? {} : { soort: g.lijn === 'politie' ? 'arrestant' : 'vervoer' }) })}>${[rit!.naar ? `naar ${plekNaam(rit!.naar)}` : '', rit!.op !== undefined ? `om ${klok(x, rit!.op, false)}` : ''].filter(Boolean).join(', ')}</button></div>` : nothing}`;
}
/** Belt iemand over iets wat al loopt? Alle open incidenten staan in de lijst, het nieuwste eerst. */
const koppelkeuze = (open: Incident[]): TemplateResult =>
  html`<select class="koppel" aria-label="Koppel aan een incident dat al loopt" @change=${(e: Event) => {
    const v = (e.target as HTMLSelectElement).value;
    if (v) stuur({ d: 'koppel', incident: v });
  }}><option value="">Koppel aan een incident</option>${[...open].reverse().map((i) => html`<option value=${i.id}>${i.soort ? soort(i.soort).naam : 'Soort onbekend'}, ${waarTekst(i)}</option>`)}</select>`;
/** Wat de beller vertelt, zet je hier in het incident. `los`: wat je kunt overnemen, staat al ergens anders. */
export function invulvelden(x: Spel, g: Gesprek, los = false): TemplateResult {
  const { inc, veld, zet } = invoer(x, g),
    open = x.incidenten.filter((i) => i.status !== 'gesloten'),
    isRit = veld.soort === 'vervoer' || veld.soort === 'arrestant' || !!ritKeuze(x, g);
  return html`<div class="meld">
      ${los ? nothing : overnemen(x, g)}
      <label data-les="plaats">Plaats${plekKeuze(`gp${g.id}`, veld.plek, (p, nr) => zet({ plek: p, ...(nr ? { nr } : {}) }), { nr: veld.nr })}</label><label data-les="soort">Soort${soortKeuze(`g${g.id}`, veld.soort, (k) => zet({ soort: k }))}</label><div class="veld" data-les="prio">Prioriteit${prioKeuze(veld.prio, (p) => zet({ prio: p }))}</div>${isRit ? ritVelden(x, veld, zet, g.id) : nothing}
      <div class="heel doe">${
        inc
          ? mijnTaken(x).every((t) => t === 'bel')
            ? html`<p class="mededeling" role="status">Incident ${inc.id} doorgezet naar uitgifte. Blijf aan de lijn.</p>`
            : html`<button class="knop aan" @click=${() => {
                stuur({ d: 'kies', incident: inc.id });
                naarScherm(2);
              }}>${inc.ingezet.length ? 'Bekijk de inzet' : 'Kies eenheden'}</button>`
          : html`<button data-les="maak" class="knop groen" ?disabled=${!veld.plek || !veld.soort} @click=${() => {
              stuur({ d: 'maak' });
              ui.incTab = 'gegevens';
              if (mijnTaken(x).some((t) => t !== 'bel')) naarScherm(2);
            }}>${ic.plus} Maak incident</button>${open.length ? koppelkeuze(open) : nothing}`
      }</div></div>`;
}
/** Zet de beller in de wacht. Daarna kun je zelf iemand bellen. */
export const wachtknop = (g: Gesprek): TemplateResult | typeof nothing =>
  BEHEER || g.extern
    ? nothing
    : html`<button class="knop" aria-label="Zet de beller in de wacht" title="De beller blijft aan de lijn. Bel intussen iemand anders." @click=${() => stuur({ d: 'wacht' })}>${ic.pauze} Wacht</button>`;
/** Heb je intussen een instantie gebeld, dan vertel je dat hier met één tik. */
export const vertelknoppen = (x: Spel, g: Gesprek): TemplateResult | typeof nothing => {
  const l = BEHEER ? [] : teVertellen(x, g);
  return l.length
    ? html`<div class="vertel">${l.map((q) => html`<button class="knop groen" ?disabled=${g.bezig} title=${q.zin} @click=${() => stuur({ d: 'vertel', wie: q.wie })}>${ic.stuur} Vertel dat ${EXTERN[q.wie].bel} komt</button>`)}</div>`
    : nothing;
};
function gesprek(x: Spel, g: Gesprek): TemplateResult {
  const inc = g.incident ? x.incidenten.find((i) => i.id === g.incident) : undefined;
  return html`<section class="vak gesprek"><div class="lijnkop ${g.lijn}"><div><strong>${g.extern || g.gevraagd.includes('naam') ? beller(x, g).naam : g.lijn === 'zorg' || g.lijn === 'politie' ? LIJN[g.lijn] : '112-beller'}</strong>${inc ? `Incident ${inc.id}` : 'Nog geen incident'}</div><b>${duurTekst(x.tijd - g.opgenomen!)}</b>${wachtknop(g)}<button data-les="ophangen" class="knop rood" @click=${() => stuur({ d: 'ophangen' })}>${ic.op} Ophangen</button></div>
    ${locatieVenster(x, g)}
    <div class="regels" id="regels" aria-live="polite">${g.regels.map((r) => html`<p class="regel ${r.w}">${r.t}</p>`)}${g.bezig || ui.hoort ? html`<p class="regel ${ui.hoort ? 'j' : 'b typt'}">…</p>` : nothing}</div>
    ${ui.fout ? html`<p class="fout" role="alert">${ui.fout}</p>` : nothing}
    ${vertelknoppen(x, g)}
    ${g.extern ? html`<div class="meld"><div class="heel">${inc ? `${inc.id}, ${inc.soort ? soort(inc.soort).naam : 'soort onbekend'}, ${waarTekst(inc)}` : ''}</div></div>` : invulvelden(x, g)}
    ${BEHEER ? nothing : zegbalk()}</section>`;
}

/** Aan de lijn met een instantie: wat je kunt vertellen en vragen. */
export function buitenlijst(x: Spel, g: Gesprek, k: ExternId): TemplateResult {
  const s = x.zaken[g.zaak].extern[k],
    mist = s?.af ? [] : nogOpen(x, g);
  return html`<div class="rol"><div class="vraaggroep"><h3>Geef door</h3><div class="vragen">${INFOS.map((q) => html`<button class="knop ${s?.info?.includes(q) ? 'klaar' : mist[0] === q ? 'aan' : ''}" ?disabled=${g.bezig} title=${INFO[q].vraag} @click=${() => stuur({ d: 'geefdoor', wat: q })}>${INFO[q].kort}</button>`)}</div></div><div class="vraaggroep"><h3>Vraag</h3><div class="vragen">${BUITENVRAGEN.map((q) => html`<button class="knop" ?disabled=${g.bezig} title=${BUITENVRAAG[q].zin} @click=${() => stuur({ d: 'vraagbuiten', wat: q })}>${BUITENVRAAG[q].kort}</button>`)}</div></div></div>`;
}
function buitenvragen(x: Spel, g: Gesprek, k: ExternId): TemplateResult {
  const s = x.zaken[g.zaak].extern[k],
    mist = s?.af ? [] : nogOpen(x, g);
  return vak(
    'uitvraag',
    beller(x, g).naam,
    buitenlijst(x, g, k),
    s?.komt !== undefined
      ? `Komt om ${klok(x, s.komt, false)}`
      : mist.length
        ? `Wil nog ${mist.length} ${mist.length === 1 ? 'ding' : 'dingen'} weten`
        : nothing,
  );
}
