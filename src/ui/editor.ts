import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { type Plek } from '../spel/gebied';
import {
  DIENST,
  DIENSTEN,
  ROL,
  ROLDIENST,
  ROLLEN,
  type Rol,
  type Nodigrol,
  type Vast,
  nodigNaam,
} from '../spel/eenheden';
import { CAT, CATS, isKmsoort, SOORTEN, SOORTLIJST, type Cat, type SoortId } from '../spel/meldingen';
import { AFD, AFDELINGEN } from '../spel/zorg';
import { drukteNaar, keurKamer, OPTIES, STANDAARD, type Kamer } from '../spel/kamer';
import { acc, haalAccount } from './account';
import { ic } from './icons';
import { optieVinken, vink } from './instel';
import { vraagServer } from './net';
import { ACCOUNT, bewaarKeur, keur, lees, schrijf, venster, ververs } from './staat';
import type { KamerInfo } from './start';
interface Mijn {
  id: string;
  naam: string;
}
const mijnKamers = (): Mijn[] => lees('meldkamer-eigen', { lijst: [] as Mijn[] }).lijst;

type Tab = 'algemeen' | 'plaatsen' | 'eenheden' | 'inzet' | 'zorg' | 'drukte' | 'regels';
const TABS: [Tab, string][] = [
  ['algemeen', 'Algemeen'],
  ['plaatsen', 'Plaatsen'],
  ['eenheden', 'Eenheden'],
  ['inzet', 'Inzetvoorstel'],
  ['zorg', 'Ziekenhuizen'],
  ['drukte', 'Drukte'],
  ['regels', 'Spelregels'],
];
const ed = {
  lijst: null as KamerInfo[] | null,
  k: null as Kamer | null,
  openbaar: false,
  tab: 'algemeen' as Tab,
  fout: '',
  gelukt: '',
  bezig: false,
  anders: false,
  zoek: '',
  treffers: [] as Plek[],
  zoekt: false,
  soort: 'adres' as Plek['soort'],
  soortId: 'brandwoning' as SoortId,
  plak: '' as '' | 'eenheden' | 'plaatsen',
  plaktekst: '',
  wis: '',
  lokaal: false,
};
const kopie = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T,
  slug = (t: string): string =>
    t
      .normalize('NFD')
      .replace(/[^\w ]/g, '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .slice(0, 16) || 'plek';
const CONCEPT = 'meldkamer-concept';
const zet = (f: (k: Kamer) => void): void => {
  if (!ed.k) return;
  f(ed.k);
  ed.anders = true;
  ed.gelukt = '';
  ed.fout = '';
  schrijf(CONCEPT, { k: ed.k, openbaar: ed.openbaar });
  ververs();
};
const noem = (p: Plek): string => p.naam ?? `${p.straat}, ${p.plaats}`;

export function startEditor(): void {
  document.title = 'Meldkamers';
  void haal();
  void haalAccount();
  addEventListener('beforeunload', (e) => {
    if (ed.k && ed.anders) e.preventDefault();
  });
  const c = lees<{ k?: Kamer; openbaar?: boolean }>(CONCEPT, {});
  if (c.k) {
    ed.k = c.k;
    ed.openbaar = !!c.openbaar;
    ed.anders = true;
  }
  ververs();
}
async function haal(): Promise<void> {
  try {
    ed.lijst = (await vraagServer<{ kamers: KamerInfo[] }>('/api/kamers')).kamers;
  } catch (e) {
    ed.lijst = [];
    ed.fout = e instanceof Error ? e.message : '';
  }
  ververs();
}
async function open(id: string, eigen: boolean): Promise<void> {
  ed.fout = '';
  try {
    const k = (await vraagServer<{ kamer: Kamer }>(`/api/kamer?id=${encodeURIComponent(id)}`)).kamer;
    begin(eigen ? k : { ...k, id: 'nieuw', naam: `${k.naam}, kopie`.slice(0, 50) });
    ed.openbaar = eigen && !!ed.lijst?.find((x) => x.id === id);
    ed.anders = !eigen;
  } catch (e) {
    ed.fout = e instanceof Error ? e.message : '';
    if (eigen) schrijf('meldkamer-eigen', { lijst: mijnKamers().filter((x) => x.id !== id) });
  }
  ververs();
}
function begin(k: Kamer): void {
  ed.k = { ...kopie(k), opties: { ...k.opties } };
  ed.tab = 'algemeen';
  ed.anders = true;
  ed.fout = ed.gelukt = '';
  ed.treffers = [];
  ed.openbaar = false;
  schrijf(CONCEPT, { k: ed.k, openbaar: false });
  ververs();
}
const leeg = (): Kamer => ({
  ...STANDAARD,
  id: 'nieuw',
  naam: '',
  uitleg: '',
  plekken: [],
  eenheden: [],
  inzet: {},
  bedden: {},
  belasting: drukteNaar('normaal'),
  opties: {},
});
function sluit(): void {
  ed.k = null;
  ed.anders = false;
  schrijf(CONCEPT, {});
  void haal();
  ververs();
}
async function bewaar(): Promise<boolean> {
  if (!ed.k || ed.bezig) return false;
  ed.gelukt = '';
  const q = keurKamer(ed.k);
  if ('fout' in q) {
    ed.fout = q.fout;
    ververs();
    return false;
  }
  ed.bezig = true;
  ed.fout = '';
  ververs();
  if (ACCOUNT && !acc.info) await haalAccount();
  try {
    if (ACCOUNT && !acc.info) throw new Error('Geen verbinding met je account. Probeer het zo nog eens.');
    const { id } = await vraagServer<{ id: string }>('/api/kamer', {
      kamer: q.kamer,
      sleutel: keur.sleutel,
      maker: keur.naam || 'Onbekend',
      openbaar: ed.openbaar,
    });
    ed.k.id = id;
    const l: Mijn[] = mijnKamers().filter((x) => x.id !== id);
    schrijf('meldkamer-eigen', { lijst: [{ id, naam: q.kamer.naam }, ...l] });
    ed.anders = false;
    ed.gelukt = 'Bewaard.';
    schrijf(CONCEPT, {});
    return true;
  } catch (e) {
    ed.fout = e instanceof Error ? e.message : 'Bewaren lukte niet.';
    return false;
  } finally {
    ed.bezig = false;
    ververs();
  }
}
const speel = (id: string): void => {
  keur.kamer = id;
  bewaarKeur();
  location.href = '/';
};

/* ---------- Plaatsen zoeken bij het Kadaster ---------- */
interface Doc {
  weergavenaam: string;
  straatnaam?: string;
  woonplaatsnaam?: string;
  centroide_ll: string;
}
async function pdok(q: string, extra: string, rijen: number): Promise<Doc[]> {
  const r = await fetch(
    `https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?q=${encodeURIComponent(q)}&fq=type:weg${extra}&fl=weergavenaam,straatnaam,woonplaatsnaam,centroide_ll&rows=${rijen}`,
    { signal: AbortSignal.timeout(9000) },
  );
  if (!r.ok) throw new Error();
  return ((await r.json()) as { response: { docs: Doc[] } }).response.docs;
}
function vanDoc(d: Doc): Plek | null {
  const m = /POINT\(([\d.]+) ([\d.]+)\)/.exec(d.centroide_ll);
  const [straat, plaats] = [
    d.straatnaam ?? d.weergavenaam.split(',')[0],
    d.woonplaatsnaam ?? d.weergavenaam.split(',').at(-1)!.trim(),
  ];
  return m && straat && plaats
    ? {
        id: '',
        straat,
        plaats,
        ll: [Math.round(Number(m[1]) * 1e5) / 1e5, Math.round(Number(m[2]) * 1e5) / 1e5],
        soort: 'adres',
      }
    : null;
}
const nieuwId = (k: Kamer, p: Plek): string => {
  const b = slug(`${p.plaats.slice(0, 6)}-${p.straat}`);
  let id = b,
    n = 2;
  while (k.plekken.some((x) => x.id === id)) id = `${b}-${n++}`;
  return id;
};
async function zoek(e: Event): Promise<void> {
  e.preventDefault();
  if (ed.zoek.trim().length < 2) return;
  ed.zoekt = true;
  ed.fout = '';
  ververs();
  try {
    ed.treffers = (await pdok(ed.zoek, '', 10)).flatMap((d) => vanDoc(d) ?? []);
    if (!ed.treffers.length) ed.fout = 'Geen straat gevonden. Typ bijvoorbeeld: Biltstraat Utrecht.';
  } catch {
    ed.fout = 'Zoeken lukt nu niet. Probeer het zo nog eens.';
  }
  ed.zoekt = false;
  ververs();
}
async function vul(): Promise<void> {
  const plaats = ed.zoek.trim();
  if (plaats.length < 2 || !ed.k) return;
  ed.zoekt = true;
  ed.fout = '';
  ververs();
  try {
    const l = (await pdok(plaats, `&fq=woonplaatsnaam:${encodeURIComponent(`"${plaats}"`)}`, 60))
      .flatMap((d) => vanDoc(d) ?? [])
      .filter((p) => !ed.k!.plekken.some((x) => x.straat === p.straat && x.plaats === p.plaats));
    if (!l.length) ed.fout = `Geen straten gevonden in ${plaats}. Typ alleen de naam van de plaats.`;
    else
      zet((k) => {
        for (let i = 0; i < 8 && l.length; i++) {
          const p = l.splice(Math.floor(Math.random() * l.length), 1)[0];
          k.plekken.push({ ...p, id: nieuwId(k, p) });
        }
      });
  } catch {
    ed.fout = 'Zoeken lukt nu niet. Probeer het zo nog eens.';
  }
  ed.zoekt = false;
  ververs();
}
const SOORTPLEK: Record<Plek['soort'], string> = {
    adres: 'Straat',
    post: 'Post of kazerne',
    ziekenhuis: 'Ziekenhuis',
    gevangenis: 'Gevangenis',
  },
  KORT: Record<Plek['soort'], string> = { adres: '', post: 'Post', ziekenhuis: 'Ziekenhuis', gevangenis: 'Gevangenis' };
function erbij(p: Plek): void {
  zet((k) => {
    k.plekken.push({
      ...p,
      soort: ed.soort,
      id: nieuwId(k, p),
      ...(ed.soort === 'adres' ? {} : { naam: `${KORT[ed.soort]} ${p.plaats}` }),
    });
  });
  ed.treffers = ed.treffers.filter((x) => x !== p);
}

let kaart: L.Map | null = null,
  laag: L.LayerGroup | null = null,
  vorig = '';
const doek = document.createElement('div');
doek.className = 'leaflet-doek';
function teken(k: Kamer): void {
  requestAnimationFrame(() => {
    if (!doek.isConnected || !doek.clientWidth) return;
    if (!kaart) {
      kaart = L.map(doek, { center: [52.15, 5.4], zoom: 7, attributionControl: true, scrollWheelZoom: false });
      kaart.attributionControl.setPrefix(false);
      L.tileLayer('https://service.pdok.nl/brt/achtergrondkaart/wmts/v2_0/standaard/EPSG:3857/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: 'Kaart: Kadaster, CC BY 4.0',
      }).addTo(kaart);
      laag = L.layerGroup().addTo(kaart);
    }
    const s = k.plekken.map((p) => p.id + p.soort).join();
    if (s === vorig) return;
    vorig = s;
    laag!.clearLayers();
    for (const p of k.plekken) {
      const t = document.createElement('span');
      t.textContent = noem(p);
      L.circleMarker([p.ll[1], p.ll[0]], {
        radius: p.soort === 'adres' ? 5 : 8,
        color: '#14212b',
        weight: 2,
        fillColor:
          p.soort === 'adres'
            ? '#ffa63d'
            : p.soort === 'post'
              ? '#4f9dff'
              : p.soort === 'gevangenis'
                ? '#b98a5a'
                : '#ff6552',
        fillOpacity: 1,
      })
        .bindTooltip(t)
        .addTo(laag!);
    }
    if (k.plekken.length)
      kaart.fitBounds(L.latLngBounds(k.plekken.map((p) => [p.ll[1], p.ll[0]] as [number, number])), {
        padding: [30, 30],
        maxZoom: 13,
      });
  });
}

/* ---------- Onderdelen ---------- */
const invoer = (
  v: string,
  f: (v: string) => void,
  x: { type?: string; naam: string; max?: number; klas?: string },
): TemplateResult =>
  html`<input class=${x.klas ?? ''} type=${x.type ?? 'text'} aria-label=${x.naam} maxlength=${x.max ?? 60} .value=${live(v)} @change=${(e: Event) => f((e.target as HTMLInputElement).value)} />`;
const weg = (naam: string, f: () => void): TemplateResult =>
  html`<button class="knop" aria-label="Verwijder ${naam}" title="Verwijder" @click=${f}>${ic.weg}</button>`;

function plaatsen(k: Kamer): TemplateResult {
  teken(k);
  const tel = (s: Plek['soort']) => k.plekken.filter((p) => p.soort === s).length;
  return html`<div class="tweeluik"><div class="inhoud" style="padding:0"><p>Zoek een echte straat, of vul een hele plaats in één keer. Je hebt minstens acht straten en twee ziekenhuizen nodig. Een gevangenis mag ook, dan kun je verdachten vervoeren.</p>
      <form class="zeg" style="padding:0;border:0" @submit=${zoek}><label class="wis" for="straat">Straat en plaats</label><input id="straat" placeholder="Biltstraat Utrecht" .value=${live(ed.zoek)} @input=${(
        e: Event,
      ) => {
        ed.zoek = (e.target as HTMLInputElement).value;
      }} /><button class="knop groen" ?disabled=${ed.zoekt}>Zoek</button></form>
      <div class="opdrachten"><button class="knop" ?disabled=${ed.zoekt} @click=${vul}>Voeg acht straten uit deze plaats toe</button><button class="knop" @click=${() => {
        ed.plak = 'plaatsen';
        ed.plaktekst = '';
        ververs();
      }}>Lijst plakken</button></div>
      <fieldset><legend>Voeg toe als</legend><div class="segment">${(
        Object.entries(SOORTPLEK) as [Plek['soort'], string][]
      ).map(
        ([s, n]) =>
          html`<button class="knop ${ed.soort === s ? 'aan' : ''}" aria-pressed=${ed.soort === s} @click=${() => {
            ed.soort = s;
            ververs();
          }}>${n}</button>`,
      )}</div></fieldset>
      <div class="treffers">${ed.treffers.map((p) => html`<button @click=${() => erbij(p)}><span>${p.straat}, ${p.plaats}</span>${ic.plus}</button>`)}</div></div>
    <div class="kaartklein">${doek}</div></div>
    <p class="klein">${tel('adres')} ${tel('adres') === 1 ? 'straat' : 'straten'}, ${tel('post')} ${tel('post') === 1 ? 'post' : 'posten'}, ${tel('ziekenhuis')} ${tel('ziekenhuis') === 1 ? 'ziekenhuis' : 'ziekenhuizen'}. Snelwegen herkent het spel aan hun naam, zoals A2 of N225.</p>
    <div class="tabel"><table><thead><tr><th>Straat</th><th>Plaats</th><th>Soort</th><th>Naam</th><th></th></tr></thead><tbody>${k.plekken.map(
      (p, i) =>
        html`<tr><td>${p.straat}</td><td>${p.plaats}</td><td><select aria-label="Soort plaats" @change=${(e: Event) =>
          zet((q) => {
            const s = (e.target as HTMLSelectElement).value as Plek['soort'];
            q.plekken[i] = { ...p, soort: s, ...(s !== 'adres' && !p.naam ? { naam: `${KORT[s]} ${p.plaats}` } : {}) };
          })}>${(Object.entries(SOORTPLEK) as [Plek['soort'], string][]).map(([s, n]) => html`<option value=${s} ?selected=${p.soort === s}>${n}</option>`)}</select></td><td>${
          p.soort === 'adres'
            ? nothing
            : invoer(
                p.naam ?? '',
                (v) =>
                  zet((q) => {
                    q.plekken[i] = { ...p, naam: v.trim() || undefined };
                  }),
                { naam: 'Naam', max: 40 },
              )
        }</td><td>${weg(noem(p), () =>
          zet((q) => {
            q.plekken.splice(i, 1);
            q.eenheden = q.eenheden.map((e) => (e.thuis === p.id ? { ...e, thuis: '' } : e));
          }),
        )}</td></tr>`,
    )}</tbody></table></div>`;
}
const UITRUK: Record<Rol, number> = {
  NH: 10,
  VK: 10,
  HG: 15,
  OVDP: 20,
  TS: 200,
  HW: 60,
  HV: 210,
  WO: 70,
  OVD: 60,
  AMB: 45,
  RR: 30,
  ZA: 60,
  MMT: 150,
  OVDG: 60,
  ME: 240,
  AT: 180,
  HEP: 180,
  WT: 110,
  RB: 120,
  SB: 120,
  GS: 100,
};
const VOOR: Partial<Record<Rol, string>> = { NH: 'PO', VK: 'PO', HG: 'PO', OVDP: 'OVD-P', OVDG: 'OVD-G' };
function nieuweEenheid(k: Kamer, rol: Rol): Vast {
  let n = k.eenheden.filter((e) => e.rol === rol).length + 1,
    id = '';
  do id = `${VOOR[rol] ?? rol} ${String(n++).padStart(2, '0')}${rol === 'VK' ? 'V' : rol === 'HG' ? 'H' : ''}`;
  while (k.eenheden.some((e) => e.id === id));
  const thuis = k.plekken.find((p) => p.soort === (ROLDIENST[rol] === 'po' ? 'adres' : 'post')) ?? k.plekken[0];
  return { id, rol, dienst: ROLDIENST[rol], naam: ROL[rol], thuis: thuis?.id ?? '', uitruk: UITRUK[rol] };
}
function eenheden(k: Kamer): TemplateResult {
  const vast = (i: number, x: Partial<Vast>) =>
    zet((q) => {
      q.eenheden[i] = { ...q.eenheden[i], ...x };
    });
  return html`<p>Minstens twee noodhulpeenheden, twee tankautospuiten en twee ambulances moeten de hele dag dienst hebben.</p>
    <div class="opdrachten"><label class="wis" for="erbij">Nieuwe eenheid</label><select id="erbij" style="width:auto;flex:1 1 220px" @change=${(
      e: Event,
    ) => {
      const s = e.target as HTMLSelectElement,
        r = s.value as Rol;
      s.value = '';
      if (r)
        zet((q) => {
          q.eenheden.push(nieuweEenheid(q, r));
        });
    }}><option value="">Voeg een eenheid toe</option>${DIENSTEN.map((d) => html`<optgroup label=${DIENST[d]}>${ROLLEN.filter((r) => ROLDIENST[r] === d).map((r) => html`<option value=${r}>${ROL[r]}</option>`)}</optgroup>`)}</select><button class="knop" @click=${() => {
      ed.plak = 'eenheden';
      ed.plaktekst = '';
      ververs();
    }}>Lijst plakken</button><button class="knop" ?disabled=${!k.eenheden.length} @click=${() => uitvoer(k)}>Download lijst</button></div>
    <div class="tabel"><table><thead><tr><th>Roepnaam</th><th>Soort</th><th>Naam</th><th>Standplaats</th><th>Uitrukken (s)</th><th>Dienst van</th><th>tot</th><th></th></tr></thead><tbody>${k.eenheden.map(
      (
        x,
        i,
      ) => html`<tr><td>${invoer(x.id, (v) => vast(i, { id: v.trim() }), { naam: 'Roepnaam', max: 14 })}</td><td><select aria-label="Soort" @change=${(
        e: Event,
      ) => {
        const r = (e.target as HTMLSelectElement).value as Rol;
        vast(i, { rol: r, dienst: ROLDIENST[r] });
      }}>${ROLLEN.map((r) => html`<option value=${r} ?selected=${x.rol === r}>${ROL[r]}</option>`)}</select></td><td>${invoer(x.naam, (v) => vast(i, { naam: v }), { naam: 'Naam', max: 40 })}</td><td><select aria-label="Standplaats" @change=${(e: Event) => vast(i, { thuis: (e.target as HTMLSelectElement).value })}><option value="" ?selected=${!k.plekken.some((p) => p.id === x.thuis)}>Kies een plek</option>${k.plekken.map((p) => html`<option value=${p.id} ?selected=${p.id === x.thuis}>${noem(p)}</option>`)}</select></td><td>${invoer(String(x.uitruk), (v) => vast(i, { uitruk: Number(v) || 45 }), { type: 'number', naam: 'Seconden om uit te rukken', klas: 'smalveld' })}</td>
      ${([0, 1] as const).map(
        (n) =>
          html`<td>${invoer(
            x.uren ? String(x.uren[n]) : '',
            (v) => {
              const u: [number, number] = x.uren ? [...x.uren] : [0, 24];
              if (v === '') vast(i, { uren: undefined });
              else {
                u[n] = Math.max(0, Math.min(24, Number(v) || 0));
                vast(i, { uren: u });
              }
            },
            { type: 'number', naam: n ? 'Dienst tot uur' : 'Dienst vanaf uur', klas: 'smalveld' },
          )}</td>`,
      )}<td>${weg(x.id, () =>
        zet((q) => {
          q.eenheden.splice(i, 1);
        }),
      )}</td></tr>`,
    )}</tbody></table></div><p class="klein">Laat de diensttijd leeg voor een eenheid die altijd dienst heeft.</p>`;
}
function inzet(k: Kamer): TemplateResult {
  const rij = k.inzet[ed.soortId] ?? (SOORTEN[ed.soortId].inzet as [Nodigrol, number][]),
    pas = (f: (l: [Nodigrol, number][]) => [Nodigrol, number][]) =>
      zet((q) => {
        q.inzet[ed.soortId] = f(rij.map((x) => [...x] as [Nodigrol, number]));
      });
  return html`<p>Dit stelt het spel voor als je op Voorstel drukt. Wat er echt nodig is, hangt af van de melding.</p><label class="los">Soort melding<select @change=${(
    e: Event,
  ) => {
    ed.soortId = (e.target as HTMLSelectElement).value as SoortId;
    ververs();
  }}>${DIENSTEN.map((d) => html`<optgroup label=${DIENST[d]}>${SOORTLIJST.filter((x) => SOORTEN[x].dienst === d && !isKmsoort(x)).map((x) => html`<option value=${x} ?selected=${x === ed.soortId}>${SOORTEN[x].naam}${k.inzet[x] ? ' (aangepast)' : ''}</option>`)}</optgroup>`)}</select></label>
    <div>${rij.map(([r, n], i) => html`<div class="rolrij"><span>${nodigNaam(r)}${k.eenheden.some((e) => e.rol === r) ? '' : html`<small class="klein">, heb je nog niet</small>`}</span><button class="knop" aria-label="Eén minder" @click=${() => pas((l) => (n > 1 ? l.map((x, j) => (j === i ? [r, n - 1] : x)) : l.filter((_, j) => j !== i)))}>−</button><b>${n}</b><button class="knop" aria-label="Eén meer" @click=${() => pas((l) => l.map((x, j) => (j === i ? [r, Math.min(9, n + 1)] : x)))}>+</button></div>`)}</div>
    <div class="opdrachten"><select aria-label="Voeg toe" style="width:auto;flex:1 1 220px" @change=${(e: Event) => {
      const s = e.target as HTMLSelectElement,
        r = s.value as Nodigrol;
      s.value = '';
      if (r) pas((l) => [...l, [r, 1]]);
    }}><option value="">Voeg een soort eenheid toe</option>${ROLLEN.filter((r) => !rij.some((x) => x[0] === r)).map((r) => html`<option value=${r}>${nodigNaam(r)}</option>`)}</select><button class="knop" ?disabled=${!k.inzet[ed.soortId]} @click=${() =>
      zet((q) => {
        delete q.inzet[ed.soortId];
      })}>Zet terug naar standaard</button></div>`;
}
function zorg(k: Kamer): TemplateResult {
  const zh = k.plekken.filter((p) => p.soort === 'ziekenhuis');
  if (!zh.length) return html`<p>Voeg eerst bij Plaatsen een ziekenhuis toe.</p>`;
  return html`<p>Hoeveel patiënten kan elke afdeling tegelijk aan? Laat leeg als een ziekenhuis de afdeling niet heeft.</p><div class="tabel"><table><thead><tr><th>Afdeling</th>${zh.map((z) => html`<th>${noem(z)}</th>`)}</tr></thead><tbody>${AFDELINGEN.map(
    (a) =>
      html`<tr><td>${AFD[a]}</td>${zh.map(
        (z) =>
          html`<td>${invoer(
            k.bedden[z.id]?.[a] ? String(k.bedden[z.id][a]) : '',
            (v) =>
              zet((q) => {
                const b = { ...q.bedden[z.id] },
                  n = Math.max(0, Math.min(200, Number(v) || 0));
                if (n) b[a] = n;
                else delete b[a];
                q.bedden[z.id] = b;
              }),
            { type: 'number', naam: `${AFD[a]}, ${noem(z)}`, klas: 'smalveld' },
          )}</td>`,
      )}</tr>`,
  )}</tbody></table></div>`;
}
const BLOK: number[] = [0, 6, 12, 18];
function drukte(k: Kamer): TemplateResult {
  const n = (c: Cat, u: number) => {
    const l = k.belasting.filter((b) => b.cat === c),
      e = u + 6;
    let som = 0;
    for (const b of l) {
      const tot = Math.min(24, ...l.filter((x) => x.uur > b.uur).map((x) => x.uur)),
        deel = Math.max(0, Math.min(e, tot) - Math.max(u, b.uur));
      som += (b.aantal * deel) / Math.max(1, tot - b.uur);
    }
    return Math.round(som);
  };
  const dag = CATS.map((c) => BLOK.reduce((a, u) => a + n(c, u), 0));
  return html`<p>Hoeveel meldingen komen er in elk dagdeel?</p><div class="opdrachten">${(
    ['rustig', 'normaal', 'druk'] as const
  ).map(
    (d) =>
      html`<button class="knop" @click=${() =>
        zet((q) => {
          q.belasting = drukteNaar(d);
        })}>${d[0].toUpperCase() + d.slice(1)}</button>`,
  )}</div><div class="tabel"><table><thead><tr><th>Soort</th>${BLOK.map((u) => html`<th>${u}:00 tot ${u + 6}:00</th>`)}<th>Hele dag</th></tr></thead><tbody>${CATS.map(
    (c, i) =>
      html`<tr><td>${CAT[c]}</td>${BLOK.map(
        (u) =>
          html`<td>${invoer(
            String(n(c, u)),
            (v) =>
              zet((q) => {
                const w = BLOK.map((x) => ({
                  cat: c,
                  uur: x,
                  aantal: x === u ? Math.max(0, Math.min(500, Number(v) || 0)) : n(c, x),
                }));
                q.belasting = [...q.belasting.filter((b) => b.cat !== c), ...w];
              }),
            { type: 'number', naam: `${CAT[c]} vanaf ${u} uur`, klas: 'smalveld' },
          )}</td>`,
      )}<td><b>${dag[i]}</b></td></tr>`,
  )}</tbody></table></div><p class="klein">Samen ${dag.reduce((a, b) => a + b, 0)} meldingen per dag.</p>`;
}

/* ---------- Lijsten plakken en downloaden ---------- */
const VELD = {
  eenheden: 'roepnaam;soort;naam;standplaats;uitrukken;van;tot',
  plaatsen: 'straat;plaats;lengtegraad;breedtegraad;soort;naam',
};
function uitvoer(k: Kamer): void {
  const t = [
      VELD.eenheden,
      ...k.eenheden.map((e) =>
        [
          e.id,
          e.rol,
          e.naam,
          noem(k.plekken.find((p) => p.id === e.thuis) ?? ({ straat: '', plaats: '' } as Plek)),
          e.uitruk,
          e.uren?.[0] ?? '',
          e.uren?.[1] ?? '',
        ].join(';'),
      ),
    ].join('\n'),
    a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([`\ufeff${t}`], { type: 'text/csv' }));
  a.download = `${slug(k.naam)}-eenheden.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function plak(): void {
  const rijen = ed.plaktekst
      .replace(/^\ufeff/, '')
      .split(/\r?\n/)
      .map((r) => r.split(/[;\t]/).map((x) => x.trim()))
      .filter((r) => r[0] && !/^(roepnaam|straat)$/i.test(r[0])),
    soort = ed.plak;
  let n = 0,
    mis = 0;
  zet((k) => {
    for (const r of rijen) {
      if (soort === 'plaatsen') {
        const ll: [number, number] = [Number(r[2]?.replace(',', '.')), Number(r[3]?.replace(',', '.'))];
        if (!r[1] || !ll.every(Number.isFinite)) {
          mis++;
          continue;
        }
        const s = (
            /zieken/i.test(r[4] ?? '')
              ? 'ziekenhuis'
              : /gevang/i.test(r[4] ?? '')
                ? 'gevangenis'
                : /post|kazerne/i.test(r[4] ?? '')
                  ? 'post'
                  : 'adres'
          ) as Plek['soort'],
          p: Plek = { id: '', straat: r[0], plaats: r[1], ll, soort: s, ...(r[5] ? { naam: r[5] } : {}) };
        k.plekken.push({ ...p, id: nieuwId(k, p) });
        n++;
      } else {
        const rol = ROLLEN.find((x) => x === r[1]?.toUpperCase() || ROL[x].toLowerCase() === r[1]?.toLowerCase()),
          th = k.plekken.find((p) => [p.id, noem(p), p.straat].some((t) => t.toLowerCase() === r[3]?.toLowerCase()));
        if (!rol) {
          mis++;
          continue;
        }
        const e: Vast = {
          id: r[0].slice(0, 14),
          rol,
          dienst: ROLDIENST[rol],
          naam: r[2] || ROL[rol],
          thuis: th?.id ?? '',
          uitruk: Number(r[4]) || UITRUK[rol],
          ...(r[5] && r[6] ? { uren: [Number(r[5]), Number(r[6])] as [number, number] } : {}),
        };
        k.eenheden = [...k.eenheden.filter((x) => x.id !== e.id), e];
        n++;
      }
    }
  });
  ed.gelukt = `${n} ${n === 1 ? 'regel' : 'regels'} toegevoegd.${mis ? ` ${mis} overgeslagen, daar ontbrak iets.` : ''}`;
  ed.plak = '';
  ververs();
}

export function editor(): TemplateResult {
  const k = ed.k;
  if (!k) return overzicht();
  return html`<main class="editor"><header><h1>${k.naam || 'Nieuwe meldkamer'}</h1><button class="knop" @click=${() => {
    if (!ed.anders || ed.wis === 'concept') {
      ed.wis = '';
      sluit();
    } else {
      ed.wis = 'concept';
      ververs();
    }
  }}>${ed.wis === 'concept' ? 'Weg zonder bewaren?' : html`${ic.terug} Alle meldkamers`}</button></header>
    <section class="vak"><div class="tabrij" role="tablist">${TABS.map(
      ([t, n]) =>
        html`<button role="tab" aria-selected=${ed.tab === t} @click=${() => {
          ed.tab = t;
          ververs();
        }}>${n}</button>`,
    )}</div><div class="inhoud">${
      ed.tab === 'algemeen'
        ? html`<label class="los">Naam<input maxlength="50" placeholder="Bijvoorbeeld Meldkamer Utrecht" .value=${live(k.naam)} @input=${(
            e: Event,
          ) =>
            zet((q) => {
              q.naam = (e.target as HTMLInputElement).value;
            })} /></label><label class="los">Uitleg voor anderen<textarea maxlength="300" .value=${live(k.uitleg)} @input=${(
            e: Event,
          ) =>
            zet((q) => {
              q.uitleg = (e.target as HTMLTextAreaElement).value;
            })}></textarea></label>${vink(
            ed.openbaar,
            'Iedereen mag deze meldkamer spelen',
            'Anderen zien de naam en jouw spelersnaam, en kunnen een kopie maken',
            (v) => {
              ed.openbaar = v;
              ed.anders = true;
            },
          )}<p class="klein">${k.plekken.length} plaatsen en ${k.eenheden.length} eenheden. ${ACCOUNT ? 'Je kunt deze meldkamer wijzigen op elk toestel waar je inlogt.' : 'Alleen op dit toestel kun je deze meldkamer wijzigen. Met een account kan het overal.'}</p>`
        : ed.tab === 'plaatsen'
          ? plaatsen(k)
          : ed.tab === 'eenheden'
            ? eenheden(k)
            : ed.tab === 'inzet'
              ? inzet(k)
              : ed.tab === 'zorg'
                ? zorg(k)
                : ed.tab === 'drukte'
                  ? drukte(k)
                  : optieVinken({ ...OPTIES, ...k.opties }, (o) =>
                      zet((q) => {
                        q.opties = { ...q.opties, ...o };
                      }),
                    )
    }</div></section>
    <div class="bewaarbalk"><p role="status" class=${ed.fout ? 'fout' : ''}>${ed.fout || ed.gelukt || (ed.anders ? 'Nog niet bewaard.' : '')}</p><button class="knop groen" ?disabled=${ed.bezig} @click=${bewaar}>${ed.bezig ? 'Bezig' : 'Bewaar'}</button><button class="knop" ?disabled=${ed.bezig} @click=${async () => {
      if ((ed.anders || k.id === 'nieuw') && !(await bewaar())) return;
      ed.anders = false;
      speel(ed.k!.id);
    }}>Bewaar en speel</button></div></main>
    ${
      ed.plak
        ? venster(
            ed.plak === 'eenheden' ? 'Eenheden plakken' : 'Plaatsen plakken',
            () => {
              ed.plak = '';
            },
            html`<p>Eén regel per ${ed.plak === 'eenheden' ? 'eenheid' : 'plaats'}, met puntkomma's of rechtstreeks uit een spreadsheet:</p><p class="klein">${VELD[ed.plak]}</p><label class="wis" for="plak">Lijst</label><textarea id="plak" style="min-height:180px" .value=${live(ed.plaktekst)} @input=${(
              e: Event,
            ) => {
              ed.plaktekst = (e.target as HTMLTextAreaElement).value;
            }}></textarea><button class="knop groen" @click=${plak}>Voeg toe</button>`,
          )
        : nothing
    }`;
}
function overzicht(): TemplateResult {
  const mijn = mijnKamers(),
    ander = (ed.lijst ?? []).filter((x) => !mijn.some((m) => m.id === x.id));
  return html`<main class="editor"><header><h1>Meldkamers</h1><a class="knop" href="/">${ic.terug} Naar het spel</a></header><p>Maak een meldkamer voor je eigen streek, met echte straten en je eigen eenheden. Of speel er een van iemand anders.</p>${ed.fout ? html`<p class="fout" role="alert">${ed.fout}</p>` : nothing}
    <div class="opdrachten"><button class="knop groen" @click=${() => begin(leeg())}>${ic.plus} Nieuwe meldkamer</button><button class="knop" @click=${() => begin({ ...STANDAARD, id: 'nieuw', naam: 'Mijn meldkamer', uitleg: '' })}>Begin met een kopie van Arnhem en Nijmegen</button></div>
    <section class="vak"><h2>Van jou<span>${mijn.length || ''}</span></h2>${mijn.map(
      (m) =>
        html`<div class="spelerrij"><div><b>${m.naam}</b></div><div class="opdrachten"><button class="knop" @click=${() => open(m.id, true)}>Wijzig</button><button class="knop ${ed.wis === m.id ? 'rood' : ''}" @click=${async () => {
          if (ed.wis !== m.id) {
            ed.wis = m.id;
            ververs();
            return;
          }
          ed.wis = '';
          try {
            await vraagServer('/api/kamer/weg', { id: m.id, sleutel: keur.sleutel });
          } catch (e) {
            ed.fout = e instanceof Error ? e.message : '';
          }
          schrijf('meldkamer-eigen', { lijst: mijnKamers().filter((x) => x.id !== m.id) });
          if (keur.kamer === m.id) {
            keur.kamer = '';
            bewaarKeur();
          }
          ververs();
        }}>${ed.wis === m.id ? 'Echt verwijderen?' : 'Verwijder'}</button></div><button class="knop aan" @click=${() => speel(m.id)}>Speel</button></div>`,
    )}${mijn.length ? nothing : html`<p class="leeg">Je hebt nog geen eigen meldkamer.</p>`}</section>
    <section class="vak"><h2>Van anderen<span>${ander.length || ''}</span></h2>${ander.map((m) => html`<div class="spelerrij"><div><b>${m.naam}</b><small>Door ${m.maker}. ${m.eenheden} eenheden, ${m.plekken} plaatsen, ${m.keer} keer gespeeld${m.uitleg ? html`<br />${m.uitleg}` : nothing}</small></div><button class="knop" @click=${() => open(m.id, false)}>Maak kopie</button><button class="knop aan" @click=${() => speel(m.id)}>Speel</button></div>`)}${ed.lijst === null ? html`<p class="leeg">Laden</p>` : ander.length ? nothing : html`<p class="leeg">Nog niemand heeft een meldkamer gedeeld.</p>`}</section></main>`;
}
