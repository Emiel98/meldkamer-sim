import { type Eigen, eigenBijId } from '../spel/diensten';
import { groepVan } from '../spel/groep';
import { isMotor, rijdtAls, type Uitvoering, vaart } from '../spel/uitvoering';
import { wagensoort } from '../spel/route';
import L from 'leaflet';
import { html, nothing, render } from 'lit-html';
import 'leaflet/dist/leaflet.css';
import './kaart-labels.css';
import { afstandM, type LL, plek, plekken, plekNaam } from '../spel/gebied';
import { kamerNu } from '../spel/kamer';
import { type Dienst, type Eenheid, STATUS, vliegt, vast, type Rol } from '../spel/eenheden';
import { incidentNu, type Actie, type Spel } from '../spel/sim';
import { soort } from '../spel/meldingen';
import { jaagt } from '../spel/bijzonder';
import { routes } from './net';
import { nogTeRijden } from '../spel/route';
import type { Dekking, Tijdklas } from '../spel/dekking';
import { ic } from './icons';
import { Vondstmerk } from './vondst';
import { openEenheid, st, statusKleur, wagenStreep } from './staat';

/** Tekst van spelers komt nooit als opmaak op de kaart. */
const esc = (t: string): string => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const DEKKLEUR: Record<Tijdklas, string> = { op: '#2bab5b', net: '#ff9d1f', laat: '#e0301e' };
const KLEUR = { po: '#2670d8', br: '#e0301e', am: '#e0a800' };
const achtergrond = (lucht: boolean): L.TileLayer =>
  lucht
    ? L.tileLayer('https://service.pdok.nl/hwh/luchtfotorgb/wmts/v1_0/Actueel_orthoHR/EPSG:3857/{z}/{x}/{y}.jpeg', {
        maxZoom: 19,
        attribution: 'Luchtfoto: <a href="https://www.beeldmateriaal.nl">Beeldmateriaal.nl</a>, CC BY 4.0',
      })
    : L.tileLayer('https://service.pdok.nl/brt/achtergrondkaart/wmts/v2_0/pastel/EPSG:3857/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: 'Kaart: <a href="https://www.kadaster.nl">Kadaster</a>, CC BY 4.0',
      });
/** Een voertuig van boven, met de neus omhoog. */
const LIJF: Record<string, [kleur: string, streep: string]> = {
  po: ['#f4f6f7', '#1d55b8'],
  br: ['#d3202a', '#ffffff'],
  am: ['#f6cc1b', '#1d55b8'],
};
const vanBoven = (v: { rol: Rol; type?: Uitvoering }, d: string, hoek: number, spoed: boolean): string => {
  const [k, s] = LIJF[d] ?? LIJF.po,
    g = Math.round(hoek / 4) * 4;
  if (vliegt(v))
    return `<svg class="kv" viewBox="-20 -20 40 40" width="40" height="40" style="transform:rotate(${g}deg)"><path d="M-17-14 17 10M17-14-17 10" stroke="#14212b" stroke-width="2.4"/><path d="M0-14c5 0 6 5 6 10s-3 9-4 10L1 17h-2L-2 6C-3 5-6 1-6-4s1-10 6-10z" fill="${k}" stroke="#14212b" stroke-width="1.6"/><path d="M-4-8a8 6 0 0 1 8 0l-1 4h-6z" fill="#22303b"/><path d="M-5 15h10" stroke="#c9301c" stroke-width="2.6"/></svg>`;
  if (vaart(v))
    return `<svg class="kv ${spoed ? 'spoed' : ''}" viewBox="-20 -20 40 40" width="40" height="40" style="transform:rotate(${g}deg)"><path d="M0-17C7-10 8-4 8 2V14q0 2-2 2H-6q-2 0-2-2V2C-8-4-7-10 0-17z" fill="#e2661a" stroke="#14212b" stroke-width="1.6"/><path d="M0-12C4-7 5-3 5 2v10H-5V2c0-5 1-9 5-14z" fill="#f4f6f7"/><path d="M-4-2q4-3 8 0v6h-8z" fill="#22303b"/></svg>`;
  const { rol } = v,
    motor = isMotor(v),
    lang =
      wagensoort(v) === 'zwaar'
        ? 17
        : ['AMB', 'ZA', 'HG', 'ME', 'AT'].includes(rol) && rijdtAls(v) !== 'licht'
          ? 15
          : motor
            ? 9
            : 12.5,
    b = motor ? 3.4 : lang > 16 ? 7 : 6.4;
  return `<svg class="kv ${spoed ? 'spoed' : ''}" viewBox="-20 -20 40 40" width="40" height="40" style="transform:rotate(${g}deg)"><rect x="${-b}" y="${-lang}" width="${b * 2}" height="${lang * 2}" rx="${motor ? 3 : 3.6}" fill="${k}" stroke="#14212b" stroke-width="1.6"/>${motor ? '<circle r="3" cy="1" fill="#14212b"/>' : `<path d="M${-b + 1.4} ${-lang + 6.4}q${b - 1.4}-3 ${b * 2 - 2.8} 0l-1 ${4}h${-(b * 2 - 4.8)}z" fill="#22303b"/><path d="M${-b + 1.2} 2v${lang - 5}M${b - 1.2} 2v${lang - 5}" stroke="${s}" stroke-width="1.8"/>`}<g class="zw"><rect x="${-b + 1.6}" y="-2.6" width="${b - 1.8}" height="3" rx="1" fill="#2f7bff"/><rect x="0.2" y="-2.6" width="${b - 1.8}" height="3" rx="1" fill="#2f7bff"/></g></svg>`;
};

/** Staat deze eenheid op zijn eigen post? Dan tekent de kaart de post, en geen losse auto. */
export const binnen = (e: Eenheid): boolean =>
  !e.rit && e.plek === vast(e.id).thuis && ['OP', 'VR', 'AL', 'TR'].includes(e.status);
/** Ligt een post bij een ziekenhuis, dan staat zijn teken ernaast in plaats van eroverheen. */
const bijHuis = (ll: LL): boolean => plekken().some((h) => h.soort === 'ziekenhuis' && afstandM(h.ll, ll) < 450);
export const POSTTEKEN: Record<Dienst, [teken: keyof typeof ic, naam: string]> = {
  po: ['schild', 'Politiebureau'],
  br: ['vuur', 'Brandweerkazerne'],
  am: ['zorg', 'Ambulancepost'],
};

export const EIGENTEKEN: Record<Eigen, [teken: keyof typeof ic, naam: string]> = {
  km: ['schild', 'Marechaussee'],
  rw: ['kegel', 'Steunpunt'],
  rd: ['boei', 'Reddingsstation'],
  df: ['ster', 'Defensie'],
};

export class Kaart {
  readonly el = document.createElement('div');
  private map?: L.Map;
  private een = new Map<string, L.Marker>();
  private inc = new Map<string, L.Marker>();
  private post = new Map<string, L.Marker>();
  private postbeeld = new Map<string, string>();
  private lijst = document.createElement('div');
  private jacht = new Map<string, L.Marker>();
  private lijnen = new Map<string, L.Polyline>();
  private randen = new Map<string, L.Polyline>();
  private wacht?: ResizeObserver;
  private vast?: L.LayerGroup;
  private onder?: L.TileLayer;
  private onderLucht = false;
  private kamer = '';
  private laatst = '';
  private vondst?: Vondstmerk;
  constructor(
    private klein: boolean,
    private stuur: (a: Actie) => void,
    private nacht: () => boolean,
    private lucht: () => boolean = () => false,
  ) {
    this.el.className = `leaflet-doek${klein ? ' kleinkaart' : ''}`;
  }
  private maak(): void {
    const m = (this.map = L.map(this.el, {
      center: this.midden(),
      zoom: this.klein ? 10 : 12,
      minZoom: 9,
      maxZoom: 18,
      zoomControl: false,
      attributionControl: !this.klein,
      ...(this.klein
        ? { dragging: false, scrollWheelZoom: false, doubleClickZoom: false, touchZoom: false, keyboard: false }
        : {}),
    }));
    if (!this.klein) {
      L.control.zoom({ position: 'topright', zoomInTitle: 'Inzoomen', zoomOutTitle: 'Uitzoomen' }).addTo(m);
      m.attributionControl.setPrefix(false);
    }
    this.onder = achtergrond((this.onderLucht = this.lucht())).addTo(m);
    this.vast = L.layerGroup().addTo(m);
    this.wacht = new ResizeObserver(() => {
      if (!this.el.clientWidth) return;
      const c = this.vorig;
      m.invalidateSize({ pan: false });
      if (c) m.setView(c.m, c.z, { animate: false });
    });
    m.on('moveend', () => {
      if (this.el.clientWidth) this.vorig = { m: m.getCenter(), z: m.getZoom() };
    });
    m.on('click', (e) => this.opTik?.([e.latlng.lng, e.latlng.lat]));
    this.wacht.observe(this.el);
  }
  private wil: { plek: string; zoom: number } | null = null;
  private flits?: L.Marker;
  private flitsWeg = 0;
  /** Wijs een plek aan. Is de kaart nog niet in beeld, dan gebeurt het zodra hij er is. */
  wijs(plekId: string): void {
    this.wil = { plek: plekId, zoom: 16 };
  }
  private wijsNu(m: L.Map): void {
    const w = this.wil!,
      p = plek(w.plek).ll;
    this.wil = null;
    m.setView([p[1], p[0]], w.zoom, { animate: false });
    this.flits?.remove();
    clearTimeout(this.flitsWeg);
    const f = (this.flits = L.marker([p[1], p[0]], {
      icon: L.divIcon({ className: 'k-flits', html: '<i></i>', iconSize: [0, 0] }),
      interactive: false,
      keyboard: false,
      zIndexOffset: 900,
    }).addTo(m));
    this.flitsWeg = window.setTimeout(() => f.remove(), 5000);
  }
  naar(plekId: string, zoom = 14): void {
    const p = plek(plekId).ll;
    this.map?.setView([p[1], p[0]], zoom, { animate: !matchMedia('(prefers-reduced-motion: reduce)').matches });
  }
  private midden(): [number, number] {
    const k = kamerNu();
    return [k.midden[1], k.midden[0]];
  }
  alles(): void {
    this.map?.setView(this.midden(), this.klein ? 10 : 12);
  }
  /** Posten en ziekenhuizen van de meldkamer waarin je speelt. */
  private gebouwen(): void {
    const k = kamerNu(),
      sl = `${k.id}|${k.plekken.length}`;
    if (this.kamer === sl) return;
    const ander = !!this.kamer && this.kamer.split('|')[0] !== k.id;
    this.kamer = sl;
    this.vast!.clearLayers();
    this.post.clear();
    this.postbeeld.clear();
    if (ander) this.alles();
    for (const z of plekken())
      if (z.soort !== 'adres' && !z.id.startsWith('buur-')) {
        const k = L.marker([z.ll[1], z.ll[0]], {
          icon: L.divIcon({
            className:
              z.soort === 'post'
                ? `k-post${bijHuis(z.ll) ? ' naast' : ''}`
                : z.soort === 'gevangenis'
                  ? 'k-zh k-cel'
                  : 'k-zh',
            html:
              z.soort === 'post'
                ? ''
                : this.klein
                  ? '<b></b>'
                  : `<b>${z.soort === 'gevangenis' ? 'G' : 'H'}</b><span>${esc(plekNaam(z.id))}</span>`,
            iconSize: [0, 0],
          }),
          interactive: !this.klein,
          keyboard: !this.klein,
          zIndexOffset: z.soort === 'post' ? 400 : 0,
        }).addTo(this.vast!);
        if (z.soort === 'post') this.zetPost(z.id, k);
        else if (!this.klein) k.getElement()?.setAttribute('aria-label', plekNaam(z.id));
      }
  }
  private zetPost(id: string, k: L.Marker): void {
    this.post.set(id, k);
    if (this.klein) return;
    const p = L.popup({ className: 'k-lijst', closeButton: false, offset: [0, -12], minWidth: 220, maxWidth: 280 });
    k.bindPopup(p.setContent(this.lijst));
    k.on('popupopen', () => {
      this.openPost = id;
      if (st.s) this.posten(st.s, this.filter);
      p.update();
    });
    k.on('popupclose', () => {
      if (this.openPost === id) this.openPost = '';
    });
  }
  private openPost = '';
  private filter = new Set<string>();
  /** Bureaus, kazernes en ambulanceposten, met hoeveel eenheden er nu binnen staan. Een tik laat zien welke. */
  private posten(s: Spel, filter: Set<string>): void {
    this.filter = filter;
    const nu = incidentNu(s, st.ik);
    for (const [id, k] of this.post) {
      const el = k.getElement();
      if (!el) continue;
      const hier = s.eenheden.filter((e) => vast(e.id).thuis === id),
        diensten = [...new Set(hier.map((e) => vast(e.id).dienst))],
        groepen = [...new Set(hier.map((e) => groepVan(vast(e.id))))],
        // Een post zonder voertuigen krijgt het teken dat bij het gebouw hoort.
        dienst: Dienst | undefined =
          diensten.length === 1 ? diensten[0] : !hier.length && plek(id).politie ? 'po' : undefined,
        er = hier.filter(binnen),
        wacht = er.filter((e) => e.status === 'AL').length,
        gekozen = er.some((e) => nu?.keuze.includes(e.id)),
        roept = er.some((e) => e.sa?.length),
        weg = groepen.length > 0 && groepen.every((d) => filter.has(d)),
        beeld = [dienst, er.length, wacht, gekozen, roept, weg].join();
      if (this.postbeeld.get(id) !== beeld) {
        this.postbeeld.set(id, beeld);
        el.style.display = weg ? 'none' : '';
        const eigen = plek(id).kmar ? 'km' : eigenBijId(id),
          [teken, soort] = eigen ? EIGENTEKEN[eigen] : dienst ? POSTTEKEN[dienst] : (['gebouw', 'Post'] as const),
          kleur = eigen ?? dienst ?? '',
          naam = plekNaam(id);
        el.setAttribute(
          'aria-label',
          `${naam.startsWith(soort) ? '' : `${soort} `}${naam}, ${er.length} ${er.length === 1 ? 'eenheid' : 'eenheden'} binnen`,
        );
        render(
          this.klein
            ? html`<b class=${kleur}></b>`
            : html`<b class="${kleur} ${er.length ? '' : 'leeg'} ${gekozen ? 'kz' : ''}">${ic[teken]}</b><i class="${wacht ? 'al' : ''} ${roept ? 'sa' : ''}">${er.length}</i><span>${naam}</span>`,
          el,
        );
      }
      if (this.openPost === id) this.binnenlijst(id, hier, nu?.keuze ?? []);
    }
  }
  private binnenlijst(id: string, hier: Eenheid[], keuze: string[]): void {
    const er = hier.filter(binnen),
      uit = hier.length - er.length;
    render(
      html`<b>${plekNaam(id)}</b>${er.map(
        (e) =>
          html`<button class=${keuze.includes(e.id) ? 'aan' : ''} @click=${() => {
            const i = this.actief;
            if (i && this.kiest && e.status !== 'AL') this.stuur({ d: 'keuze', incident: i, eenheid: e.id });
            else openEenheid(e.id);
          }}><em style="background:${statusKleur(e.status)}">${e.status}</em><strong>${e.id}</strong><small>${e.status === 'AL' ? STATUS.AL.naam : vast(e.id).naam}</small></button>`,
      )}${er.length ? nothing : html`<p>Er staat nu niemand binnen.</p>`}${uit ? html`<p>${uit} ${uit === 1 ? 'eenheid is' : 'eenheden zijn'} op pad of buiten dienst</p>` : nothing}`,
      this.lijst,
    );
  }
  private dekvlak?: L.LayerGroup;
  private dekdoek?: L.Canvas;
  private dekSleutel = '';
  /** Kleurt vakken op de kaart: op tijd, net te laat of te laat. Zonder vakken gaat de laag weg. */
  dek(sleutel: string, vakken: () => Dekking['vakken']): void {
    if (!this.map || this.dekSleutel === sleutel) return;
    this.dekSleutel = sleutel;
    this.dekvlak?.remove();
    this.dekvlak = undefined;
    if (!sleutel) return;
    this.dekdoek ??= L.canvas({ padding: 0.3 });
    const g = L.layerGroup();
    for (const v of vakken())
      L.rectangle(
        [
          [v.zw[1], v.zw[0]],
          [v.no[1], v.no[0]],
        ],
        {
          renderer: this.dekdoek,
          stroke: false,
          fillColor: DEKKLEUR[v.k],
          fillOpacity: v.k === 'op' ? 0.26 : 0.42,
          interactive: false,
        },
      ).addTo(g);
    this.dekvlak = g.addTo(this.map);
  }
  private rondevlak?: L.LayerGroup;
  private rondeSleutel = '';
  /** Wat er met een tik op een lege plek van de kaart gebeurt, bij het tekenen van een route. */
  opTik: ((ll: [number, number]) => void) | null = null;
  /** Een punt van de route is versleept naar een andere plek. */
  opSleep: ((n: number, ll: [number, number]) => void) | null = null;
  /** Tekent een surveillanceroute met genummerde punten. `lijnen` zijn de stukken van punt naar punt, met als laatste de weg terug naar het begin. Zonder punten gaat hij weg. */
  ronde(
    punten: [number, number][],
    lijnen: { l: [number, number][]; weg: boolean }[],
    tekent: boolean,
    keer = 0,
  ): void {
    const m = this.map,
      sleutel = JSON.stringify([keer, punten, tekent, lijnen.map((x) => x.weg)]);
    if (!m) return;
    this.el.classList.toggle('tekent', tekent);
    if (this.rondeSleutel === sleutel) return;
    this.rondeSleutel = sleutel;
    this.rondevlak?.remove();
    this.rondevlak = undefined;
    if (!punten.length) return;
    const g = L.layerGroup(),
      draai = ([x, y]: [number, number]): [number, number] => [y, x];
    // De weg terug ligt onderop, zodat je de route zelf altijd ziet.
    for (const [n, x] of [...lijnen.entries()].reverse()) {
      const terug = n === lijnen.length - 1;
      if (x.weg)
        L.polyline(x.l.map(draai), { color: '#fff', weight: terug ? 5 : 8, opacity: 0.75, interactive: false }).addTo(
          g,
        );
      L.polyline(x.l.map(draai), {
        color: KLEUR.po,
        weight: terug ? 3 : 5,
        opacity: x.weg ? 1 : 0.6,
        ...(terug || !x.weg ? { dashArray: '9 8' } : {}),
        interactive: false,
      }).addTo(g);
    }
    for (const [n, p] of punten.entries()) {
      const k = L.marker(draai(p), {
        icon: L.divIcon({ className: 'k-ronde', html: `<b>${n + 1}</b>`, iconSize: [0, 0] }),
        interactive: tekent,
        draggable: tekent,
        keyboard: false,
        zIndexOffset: 900,
      }).addTo(g);
      if (tekent)
        k.on('dragend', () => {
          const q = k.getLatLng();
          this.opSleep?.(n, [q.lng, q.lat]);
        });
    }
    this.rondevlak = g.addTo(m);
  }
  /** Zet alle punten in beeld. */
  omvat(punten: [number, number][]): void {
    if (punten.length)
      this.map?.fitBounds(L.latLngBounds(punten.map(([x, y]) => [y, x])), { padding: [60, 60], maxZoom: 15 });
  }
  teken(s: Spel, filter: Set<string>): void {
    if (!this.el.isConnected || !this.el.clientWidth) return;
    if (!this.map) this.maak();
    const m = this.map!,
      nu = incidentNu(s, st.ik),
      maat = m.getSize();
    if (maat.x !== this.el.clientWidth || maat.y !== this.el.clientHeight) {
      const c = this.vorig;
      m.invalidateSize({ pan: false });
      if (c) m.setView(c.m, c.z, { animate: false });
    }
    this.gebouwen();
    this.posten(s, filter);
    if (!this.klein) (this.vondst ??= new Vondstmerk()).teken(m);
    for (const e of s.eenheden) {
      const v = vast(e.id),
        dienst = Object.hasOwn(KLEUR, v.dienst) ? v.dienst : 'po',
        zie =
          !filter.has(groepVan(v)) &&
          e.status !== 'BD' &&
          !(binnen(e) && this.post.has(e.plek)) &&
          (!this.klein || e.status !== 'OP');
      let k = this.een.get(e.id);
      if (!zie) {
        k?.remove();
        this.een.delete(e.id);
        continue;
      }
      const gekozen = nu?.keuze.includes(e.id) ?? false,
        html = this.klein
          ? `<i class="${dienst}"></i>`
          : `${e.status === 'OP' ? `<i class="${dienst} ${vliegt(v) ? 'heli' : ''}"></i>` : vanBoven(v, dienst, Number(e.hoek) || 0, e.rit?.prio === 1 && ['AR', 'NZ', 'VV'].includes(e.status))}<small class="k-status ${gekozen ? 'gekozen' : ''} ${e.sa ? 'spraak' : ''}" style="--k:${esc(statusKleur(e.status))}"></small><span style="--k:${esc(statusKleur(e.status))}" class="${gekozen ? 'kz' : ''} ${e.sa ? 'sa' : ''}">${esc(e.id)}<em style="background:${esc(statusKleur(e.status))}${esc(wagenStreep(e.id))}" class="${wagenStreep(e.id) ? 'streep' : ''}">${esc(e.status)}</em></span>`;
      if (!k) {
        k = L.marker([e.ll[1], e.ll[0]], {
          icon: L.divIcon({ className: 'k-een', html, iconSize: [0, 0] }),
          interactive: !this.klein,
          keyboard: !this.klein,
        }).addTo(m);
        if (!this.klein) k.getElement()?.setAttribute('aria-label', `${e.id}, ${v.naam}`);
        k.on('click', () => {
          const i = this.actief;
          if (i && this.kiest) this.stuur({ d: 'keuze', incident: i, eenheid: e.id });
          else openEenheid(e.id);
        });
        this.een.set(e.id, k);
      } else {
        k.setLatLng([e.ll[1], e.ll[0]]);
        const el = k.getElement();
        if (el && el.dataset.h !== html) {
          el.innerHTML = html;
          el.dataset.h = html;
        }
      }
      const el = k.getElement();
      if (el) {
        el.classList.toggle('post', e.status === 'OP');
        el.style.zIndex = String(e.incident ? 700 : e.status === 'OP' ? 300 : 500);
      }
    }
    const open = s.incidenten.filter((i) => i.status !== 'gesloten' && i.plek && !jaagt(s, i));
    for (const [id, k] of this.inc)
      if (!open.some((i) => i.id === id)) {
        k.remove();
        this.inc.delete(id);
      }
    for (const i of open) {
      const p = plek(i.plek!).ll,
        html = `<b class="p${Number(i.prio ?? 2)} ${i.id === nu?.id ? 'nu' : ''}">${Number(i.prio) || '?'}</b>${this.klein ? '' : `<span>${esc(i.soort ? soort(i.soort).naam : 'Incident')}</span>`}`;
      let k = this.inc.get(i.id);
      if (!k) {
        k = L.marker([p[1], p[0]], {
          icon: L.divIcon({ className: 'k-inc', html, iconSize: [0, 0] }),
          zIndexOffset: 1000,
          interactive: !this.klein,
        }).addTo(m);
        if (!this.klein) k.getElement()?.setAttribute('aria-label', `Incident ${i.id}`);
        k.on('click', () => this.stuur({ d: 'kies', incident: i.id }));
        this.inc.set(i.id, k);
      } else {
        k.setLatLng([p[1], p[0]]);
        const el = k.getElement();
        if (el && el.dataset.h !== html) {
          el.innerHTML = html;
          el.dataset.h = html;
        }
      }
    }
    const los = (s.jachten ?? []).filter((j) => !j.uit);
    for (const [id, k] of this.jacht)
      if (!los.some((j) => j.id === id)) {
        k.remove();
        this.jacht.delete(id);
      }
    for (const j of los) {
      const html = `<i style="transform:rotate(${Number(j.hoek) || 0}deg)"></i>${this.klein ? '' : `<span>${esc(j.kenteken)}<em>${Number(j.snel) || 0} km/u</em></span>`}`;
      let k = this.jacht.get(j.id);
      if (!k) {
        k = L.marker([j.ll[1], j.ll[0]], {
          icon: L.divIcon({ className: 'k-jacht', html, iconSize: [0, 0] }),
          zIndexOffset: 2000,
          interactive: !this.klein,
        }).addTo(m);
        if (!this.klein) k.getElement()?.setAttribute('aria-label', `${j.auto}, ${j.kenteken}, achtervolging`);
        k.on('click', () => this.stuur({ d: 'kies', incident: j.incident }));
        this.jacht.set(j.id, k);
      } else {
        k.setLatLng([j.ll[1], j.ll[0]]);
        const el = k.getElement();
        if (el && el.dataset.h !== html) {
          el.innerHTML = html;
          el.dataset.h = html;
        }
      }
      if (!this.klein)
        k.getElement()?.setAttribute('title', `${j.auto} · ${j.kenteken} · ${Math.max(0, Number(j.snel) || 0)} km/u`);
      // De auto blijft in beeld zolang je dit incident bekijkt.
      if (!this.klein && nu?.id === j.incident && !m.getBounds().pad(-0.18).contains([j.ll[1], j.ll[0]]))
        m.panTo([j.ll[1], j.ll[0]], { animate: true });
    }
    this.actief = nu?.id;
    this.kiest = nu?.status === 'open' && !nu.ingezet.length;
    this.el.classList.toggle('donker', this.nacht());
    this.el.classList.toggle('luchtfoto', this.lucht());
    if (this.lucht() !== this.onderLucht) {
      this.onder?.remove();
      this.onder = achtergrond((this.onderLucht = this.lucht())).addTo(m);
      this.onder.bringToBack();
    }
    const rijdt = this.klein
      ? []
      : s.eenheden.filter(
          (e) =>
            e.rit && (e.status === 'AR' || e.status === 'NZ' || e.status === 'VV') && !filter.has(groepVan(vast(e.id))),
        );
    for (const [id, l] of this.lijnen)
      if (!rijdt.some((e) => e.id === id)) {
        l.remove();
        this.lijnen.delete(id);
        this.randen.get(id)?.remove();
        this.randen.delete(id);
      }
    for (const e of rijdt) {
      const d = e.rit!.delen[e.rit!.delen.length - 1];
      if (d.los) {
        const pt: [number, number][] = [
            [e.ll[1], e.ll[0]],
            [plek(d.naar).ll[1], plek(d.naar).ll[0]],
          ],
          o = this.lijnen.get(e.id);
        if (o) o.setLatLngs(pt);
        else
          this.lijnen.set(
            e.id,
            L.polyline(pt, { color: KLEUR.am, weight: 3, dashArray: '8 8', interactive: false }).addTo(m),
          );
        continue;
      }
      const w = nogTeRijden(routes, e.rit!, s.tijd);
      if (w.length < 2) {
        this.lijnen.get(e.id)?.remove();
        this.lijnen.delete(e.id);
        this.randen.get(e.id)?.remove();
        this.randen.delete(e.id);
        continue;
      }
      const rest: [number, number][] = w.map(([x, y]) => [y, x]);
      let l = this.lijnen.get(e.id);
      if (!l) {
        this.randen.set(
          e.id,
          L.polyline(rest, { color: '#ffffff', weight: 9, opacity: 0.9, interactive: false }).addTo(m),
        );
        l = L.polyline(rest, { color: KLEUR[vast(e.id).dienst], weight: 5, interactive: false }).addTo(m);
        this.lijnen.set(e.id, l);
      } else {
        l.setLatLngs(rest);
        this.randen.get(e.id)?.setLatLngs(rest);
      }
    }
    const sleutel = nu?.plek && !jaagt(s, nu) ? `${nu.id}${nu.plek}` : nu ? this.laatst : '';
    if (!this.klein && sleutel && sleutel !== this.laatst) this.naar(nu!.plek!);
    this.laatst = sleutel;
    if (this.wil) this.wijsNu(m);
    this.vorig = { m: m.getCenter(), z: m.getZoom() };
  }
  /** midden en schaal van zojuist, want bij een andere maat schuift de kaart anders weg */
  private vorig?: { m: L.LatLng; z: number };
  private actief?: string;
  private kiest = false;
}
