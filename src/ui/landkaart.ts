import L from 'leaflet';
import { render, type TemplateResult } from 'lit-html';
import 'leaflet/dist/leaflet.css';
import { Vondstmerk } from './vondst';
import type { LL } from '../spel/gebied';

/** Namen staan alleen in een tooltip, nooit als permanent kaartlabel. */
const naamLabel = (naam: string): HTMLElement => {
  const d = document.createElement('div');
  d.textContent = naam;
  return d;
};

/** De kaart van Nederland, met duizenden punten op één tekenvlak zodat ook een telefoon hem vlot houdt. */
export interface Punt {
  /** even groot als de andere punten, wat het ook is */ gelijk?: boolean;
  ll: LL;
  kleur: string;
  r: number;
  /** licht: ligt buiten je gebied */ licht?: boolean;
  rand?: string;
  titel: string;
  klik: () => void;
}
export interface Merk {
  ll: LL;
  klas: string;
  tekst: string;
  /** icoon in het merk */ beeld?: TemplateResult;
  /** hoger ligt boven andere merken */ hoog?: number;
  klik?: () => void;
}
/** Wat we van Leaflet zelf gebruiken om punten tijdens het zoomen opnieuw te tekenen. */
type Stip = L.CircleMarker & { r0: number; gelijk?: boolean; _radius: number; _project: () => void };
type Tekendoek = { _map?: L.Map; _update: () => void; _updateTransform: (midden: L.LatLng, zoom: number) => void };
export class Landkaart {
  readonly el = document.createElement('div');
  private map?: L.Map;
  private doek?: L.Canvas;
  private punten?: L.FeatureGroup;
  private merken?: L.LayerGroup;
  private sleutel = '';
  private merkSleutel = '';
  private vondst?: Vondstmerk;
  private wens: (() => void) | null = null;
  /** Waar op de lege kaart is getikt. */ opTik: ((ll: LL) => void) | null = null;
  constructor() {
    this.el.className = 'leaflet-doek';
  }
  private maak(): L.Map {
    if (this.map) return this.map;
    if (!this.wens) this.heelNederland();
    const m = (this.map = L.map(this.el, {
      center: [52.15, 5.4],
      zoom: 7,
      zoomSnap: 0.5,
      minZoom: 6.5,
      maxZoom: 17,
      zoomControl: false,
      maxBounds: [
        [49.6, 1.6],
        [54.8, 9],
      ],
      maxBoundsViscosity: 0.6,
    }));
    L.control.zoom({ position: 'topright', zoomInTitle: 'Inzoomen', zoomOutTitle: 'Uitzoomen' }).addTo(m);
    m.attributionControl.setPrefix(false);
    L.tileLayer('https://service.pdok.nl/brt/achtergrondkaart/wmts/v2_0/pastel/EPSG:3857/{z}/{x}/{y}.png', {
      minZoom: 6,
      maxZoom: 19,
      attribution:
        'Kaart: <a href="https://www.kadaster.nl">Kadaster</a>. Posten: © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap-bijdragers</a>',
    }).addTo(m);
    this.doek = L.canvas({ padding: 0.3, tolerance: matchMedia('(pointer: coarse)').matches ? 12 : 3 });
    this.punten = L.featureGroup().addTo(m);
    this.merken = L.layerGroup().addTo(m);
    new ResizeObserver(() => m.invalidateSize({ pan: false })).observe(this.el);
    m.on('zoom zoomend', () => this.maat());
    m.on('click', (e) => this.opTik?.([e.latlng.lng, e.latlng.lat]));
    return m;
  }
  /**
   * Van dichtbij worden de punten groter. Tijdens het zoomen met twee vingers rekt de kaart een oud beeld op.
   * Daarom tekenen we de punten bij elke stap opnieuw, zodat ze scherp en even groot blijven.
   */
  private maat(): void {
    const m = this.map!,
      doek = this.doek as unknown as Tekendoek,
      f = this.factor();
    this.punten?.eachLayer((l) => {
      const c = l as Stip;
      c.options.radius = c._radius = c.gelijk ? this.straal() : c.r0 * f;
      c._project();
    });
    if (!doek._map) return;
    doek._update();
    doek._updateTransform(m.getCenter(), m.getZoom());
  }
  /** Dichtbij zijn punten net zo groot als de tekens van je eigen posten. Van ver worden ze kleiner, anders loopt alles in elkaar. */
  private straal(): number {
    const z = this.map!.getZoom();
    return z < 8.5 ? 4 : z < 9.5 ? 6 : z < 10.5 ? 8 : 10;
  }
  private factor(): number {
    const z = this.map!.getZoom();
    return z < 8.5 ? 1 : z < 10.5 ? 1.4 : z < 12.5 ? 1.9 : 2.4;
  }
  /** Tekent alleen opnieuw als de sleutel verandert. */
  zet(sleutel: string, punten: () => Punt[], merkSleutel: string, merken: () => Merk[]): void {
    if (!this.el.isConnected || !this.el.clientWidth) {
      requestAnimationFrame(() => {
        if (this.el.isConnected && this.el.clientWidth) this.zet(sleutel, punten, merkSleutel, merken);
      });
      return;
    }
    this.maak();
    if (sleutel !== this.sleutel) {
      this.sleutel = sleutel;
      this.punten!.clearLayers();
      const f = this.factor();
      for (const p of punten()) {
        const c = L.circleMarker([p.ll[1], p.ll[0]], {
          renderer: this.doek,
          radius: p.gelijk ? this.straal() : p.r * f,
          weight: p.licht ? 0 : 1.2,
          color: p.rand ?? '#fff',
          fillColor: p.kleur,
          fillOpacity: p.licht ? 0.28 : 0.95,
        }) as Stip;
        c.r0 = p.r;
        c.gelijk = p.gelijk;
        c.on('click', p.klik);
        c.bindTooltip(() => naamLabel(p.titel), { direction: 'top', opacity: 1, permanent: false });
        c.addTo(this.punten!);
      }
    }
    if (merkSleutel !== this.merkSleutel) {
      this.merkSleutel = merkSleutel;
      this.merken!.clearLayers();
      for (const m of merken()) {
        const i = document.createElement('div');
        const vlak = i.appendChild(document.createElement('b'));
        if (m.beeld) render(m.beeld, vlak);
        const k = L.marker([m.ll[1], m.ll[0]], {
          icon: L.divIcon({ className: `m-merk ${m.klas}`, html: i, iconSize: [0, 0] }),
          interactive: !!m.klik || !!m.tekst,
          keyboard: !!m.klik || !!m.tekst,
          bubblingMouseEvents: !m.klik,
          zIndexOffset: m.hoog ?? 0,
        });
        if (m.klik) k.on('click', m.klik);
        if (m.tekst) {
          k.bindTooltip(() => naamLabel(m.tekst), { direction: 'top', offset: [0, -10], opacity: 1, permanent: false });
          // Na klikken blijft de naam niet in beeld als de muis weggaat.
          k.on('mouseout', () => k.closeTooltip());
        }
        k.addTo(this.merken!);
        if (m.tekst) k.getElement()?.setAttribute('aria-label', m.tekst);
      }
    }
    const w = this.wens;
    this.wens = null;
    w?.();
    (this.vondst ??= new Vondstmerk()).teken(this.map!);
  }
  private beweegt = (): boolean => !matchMedia('(prefers-reduced-motion: reduce)').matches;
  private doe(f: () => void): void {
    if (this.map && this.el.isConnected && this.el.clientWidth) {
      this.map.invalidateSize({ pan: false });
      f();
    } else
      this.wens = () => {
        this.map!.invalidateSize({ pan: false });
        f();
      };
  }
  naar(ll: LL, zoom = 13): void {
    this.doe(() => this.map!.setView([ll[1], ll[0]], Math.max(zoom, this.map!.getZoom()), { animate: this.beweegt() }));
  }
  pas(l: LL[], zoom = 13): void {
    if (l.length)
      this.doe(() =>
        this.map!.fitBounds(L.latLngBounds(l.map(([x, y]) => [y, x] as [number, number])), {
          padding: [Math.min(90, this.el.clientWidth / 6), 36],
          maxZoom: zoom,
          animate: false,
        }),
      );
  }
  heelNederland(): void {
    this.doe(() =>
      this.map!.fitBounds(
        [
          [50.75, 3.3],
          [53.55, 7.25],
        ],
        { animate: false },
      ),
    );
  }
}
