import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { plek, ZIEKENHUIZEN, ZIEKENHUISNAAM } from '../spel/gebied';
import { STATUS, vast } from '../spel/eenheden';
import { incidentNu, type Actie, type Spel } from '../spel/sim';
import { soort } from '../spel/meldingen';
import { routes } from './net';

const WMS = 'https://service.pdok.nl/brt/topraster/wms/v1_0', KLEUR = { po: '#2670d8', br: '#e0301e', am: '#e0a800' };
const topo = (kaart: L.Map): L.LayerGroup => L.layerGroup([rustig(11), ...([['top100raster', 12, 12], ['top50raster', 13, 13], ['top25raster', 14, 18]] as const).map(([layers, minZoom, maxZoom]) => L.tileLayer.wms(WMS, { layers, format: 'image/png', version: '1.3.0', tileSize: 512, minZoom, maxZoom, attribution: 'Kaart: <a href="https://www.kadaster.nl">Kadaster</a>, CC BY 4.0' }))]).addTo(kaart);
const rustig = (maxZoom = 19): L.TileLayer => L.tileLayer('https://service.pdok.nl/brt/achtergrondkaart/wmts/v2_0/standaard/EPSG:3857/{z}/{x}/{y}.png', { maxZoom, attribution: 'Kaart: <a href="https://www.kadaster.nl">Kadaster</a>, CC BY 4.0' });

export class Kaart {
  readonly el = document.createElement('div');
  private map?: L.Map; private laag?: L.LayerGroup | L.TileLayer; private een = new Map<string, L.Marker>(); private inc = new Map<string, L.Marker>(); private lijnen = new Map<string, L.Polyline>(); private wacht?: ResizeObserver; private laatst = '';
  soort: 'topo' | 'rustig' = 'topo';
  constructor(private klein: boolean, private stuur: (a: Actie) => void) { this.el.className = 'leaflet-doek'; }
  private maak(): void {
    const m = this.map = L.map(this.el, { center: [51.915, 5.865], zoom: this.klein ? 10 : 12, minZoom: 9, maxZoom: 18, zoomControl: false, attributionControl: !this.klein, ...(this.klein ? { dragging: false, scrollWheelZoom: false, doubleClickZoom: false, touchZoom: false, keyboard: false } : {}), maxBounds: [[51.6, 5.3], [52.2, 6.4]] });
    if (!this.klein) { L.control.zoom({ position: 'topright', zoomInTitle: 'Inzoomen', zoomOutTitle: 'Uitzoomen' }).addTo(m); m.attributionControl.setPrefix(false); }
    this.laag = topo(m); for (const z of ZIEKENHUIZEN) L.marker([z.ll[1], z.ll[0]], { icon: L.divIcon({ className: 'k-zh', html: this.klein ? '<b></b>' : `<b>H</b><span>${ZIEKENHUISNAAM[z.id]}</span>`, iconSize: [0, 0] }), interactive: false, keyboard: false }).addTo(m);
    this.wacht = new ResizeObserver(() => m.invalidateSize({ pan: false })); this.wacht.observe(this.el);
  }
  wissel(): void { if (!this.map) return; this.laag?.remove(); this.soort = this.soort === 'topo' ? 'rustig' : 'topo'; this.laag = this.soort === 'topo' ? topo(this.map) : rustig().addTo(this.map); }
  naar(plekId: string, zoom = 14): void { const p = plek(plekId).ll; this.map?.setView([p[1], p[0]], zoom, { animate: !matchMedia('(prefers-reduced-motion: reduce)').matches }); }
  alles(): void { this.map?.setView([51.915, 5.865], this.klein ? 10 : 12); }
  teken(s: Spel, filter: Set<string>): void {
    if (!this.el.isConnected || !this.el.clientWidth) return; if (!this.map) this.maak(); const m = this.map!, nu = incidentNu(s);
    for (const e of s.eenheden) {
      const v = vast(e.id), zie = !filter.has(v.dienst) && (!this.klein || e.status !== 'OP'); let k = this.een.get(e.id);
      if (!zie) { k?.remove(); this.een.delete(e.id); continue; }
      const gekozen = nu?.keuze.includes(e.id) ?? false, html = this.klein ? `<i class="${v.dienst}"></i>` : `<i class="${v.dienst}"></i><span class="${gekozen ? 'kz' : ''}">${e.id}<em style="background:${STATUS[e.status].kleur}">${e.status}</em></span>`;
      if (!k) { k = L.marker([e.ll[1], e.ll[0]], { icon: L.divIcon({ className: 'k-een', html, iconSize: [0, 0] }), title: `${e.id}, ${v.naam}`, interactive: !this.klein, keyboard: !this.klein }).addTo(m); k.on('click', () => { const i = this.actief; if (i) this.stuur({ d: 'keuze', incident: i, eenheid: e.id }); }); this.een.set(e.id, k); }
      else { k.setLatLng([e.ll[1], e.ll[0]]); const el = k.getElement(); if (el && el.dataset.h !== html) { el.innerHTML = html; el.dataset.h = html; } }
      const el = k.getElement(); if (el) { el.classList.toggle('post', e.status === 'OP'); el.style.zIndex = String(e.incident ? 700 : e.status === 'OP' ? 300 : 500); }
    }
    const open = s.incidenten.filter((i) => i.status !== 'gesloten' && i.plek); for (const [id, k] of this.inc) if (!open.some((i) => i.id === id)) { k.remove(); this.inc.delete(id); }
    for (const i of open) {
      const p = plek(i.plek!).ll, html = `<b class="p${i.prio ?? 2} ${i.id === nu?.id ? 'nu' : ''}">${i.prio ?? '?'}</b>${this.klein ? '' : `<span>${i.soort ? soort(i.soort).naam : 'Incident'}</span>`}`; let k = this.inc.get(i.id);
      if (!k) { k = L.marker([p[1], p[0]], { icon: L.divIcon({ className: 'k-inc', html, iconSize: [0, 0] }), zIndexOffset: 1000, title: `Incident ${i.id}`, interactive: !this.klein }).addTo(m); k.on('click', () => this.stuur({ d: 'kies', incident: i.id })); this.inc.set(i.id, k); }
      else { k.setLatLng([p[1], p[0]]); const el = k.getElement(); if (el && el.dataset.h !== html) { el.innerHTML = html; el.dataset.h = html; } }
    }
    this.actief = nu?.id;
    const rijdt = this.klein ? [] : s.eenheden.filter((e) => e.rit && (e.status === 'AR' || e.status === 'NZ') && !filter.has(vast(e.id).dienst)); for (const [id, l] of this.lijnen) if (!rijdt.some((e) => e.id === id)) { l.remove(); this.lijnen.delete(id); }
    for (const e of rijdt) {
      const d = e.rit!.delen[e.rit!.delen.length - 1], r = d.van === d.naar ? null : routes(d.van, d.naar); if (!r) continue;
      const na = r.punten.map(([x, y]) => [y, x] as [number, number]), pts = d.b < d.a ? [...na].reverse() : na; let i0 = 0, best = Infinity; pts.forEach(([y, x], j) => { const q = (x - e.ll[0]) ** 2 + (y - e.ll[1]) ** 2; if (q < best) { best = q; i0 = j; } });
      const rest: [number, number][] = [[e.ll[1], e.ll[0]], ...pts.slice(i0 + 1)]; let l = this.lijnen.get(e.id); if (!l) { l = L.polyline(rest, { color: KLEUR[vast(e.id).dienst], weight: 5, opacity: 0.85, interactive: false }).addTo(m); this.lijnen.set(e.id, l); } else l.setLatLngs(rest);
    }
    const sleutel = nu?.plek ? `${nu.id}${nu.plek}` : ''; if (!this.klein && sleutel && sleutel !== this.laatst) this.naar(nu!.plek!); this.laatst = sleutel;
  }
  private actief?: string;
}
