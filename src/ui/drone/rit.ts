import { isMotor, type Soortig, type Uitvoering } from '../../spel/uitvoering';
import { rollenVan } from '../../spel/meenemen';
import { html, render, svg } from 'lit-html';
import * as T from 'three';
import type { Rit, Rol } from '../../spel/eenheden';
import { vliegt } from '../../spel/eenheden';
import type { LL } from '../../spel/gebied';
import { naarRD, VAK, VAKX, VAKY, vakGoed, vakVan } from '../../spel/rd';
import { RIJWIJZE, wagensoort, type Prio, type Routes } from '../../spel/route';
import { ic } from '../icons';
import { laadMensen, maakFiguur, type Figuur } from './mens';
import {
  bijBaan,
  laadVak,
  lokaal,
  maakBaan,
  stoepstof,
  strook,
  vakstof,
  verkeer,
  wegsoort,
  wegMateriaal,
  zone30,
  rijOffset,
  vrijeVoertuigPlek,
  type VoertuigPlek,
  wegstof,
  type Baan,
  type Nul,
  type Punt3,
  type Vakje,
} from './baan';
import { dienstMag, dienstwagen, flits, laadDienst, rol, spiegeling, type Wagen } from './wagens';
import { nachtgloei } from './autos';
import { dobbel, doek, STIL } from './wereld';

/** Wat het beeld van een rijdend voertuig nodig heeft. */
export interface RitBron {
  id: string;
  rol: Rol;
  type?: Uitvoering;
  routes: Routes;
  nacht: boolean;
  /** 0 is droog, 1 regen, 2 sneeuw */ nat: 0 | 1 | 2;
  tijd: () => number;
  nu: () => {
    ll: LL;
    rit?: Rit;
    prio?: Prio;
    /** zwaailicht aan */ spoed: boolean;
    stand: string;
    waar: string;
    over: string;
  } | null;
  anderen: () => { id: string; rol: Rol; type?: Uitvoering; ll: LL; hoek: number; spoed: boolean; rijdt: boolean }[];
  /** andere voertuigen die nu rijden */ keuze: () => { id: string; tekst: string }[];
  wissel: (id: string) => void;
  dicht: () => void;
  drone: () => (() => void) | null;
  belt: () => { tekst: string; doe: () => void } | null;
  geluid: (o: { sirene: boolean; kmu: number; binnen: boolean } | null) => void;
  stem: () => boolean;
  zetGeluid: (aan: boolean) => void;
}
export interface RitBeeld {
  ververs: () => void;
  stop: () => void;
}
type Zicht = 'achter' | 'cabine' | 'boven';
const ZICHT: [Zicht, string][] = [
  ['achter', 'Achter'],
  ['cabine', 'Cabine'],
  ['boven', 'Boven'],
];
let laatsteZicht: Zicht = 'achter';
const klem = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x));

const ruimStrook = (m: T.Mesh): void => {
  m.removeFromParent();
  m.geometry.dispose();
  for (const q of m.children) if (!q.userData.gedeeld) (q as T.Mesh).geometry.dispose();
};
/** Lucht rondom: overdag wolken, 's nachts sterren en de gloed van de stad. */
const luchtdoek = (nacht: boolean, nat: boolean, onder: string): T.CanvasTexture =>
  doek(1024, 512, (g, w, h) => {
    const v = g.createLinearGradient(0, 0, 0, h);
    v.addColorStop(0, nacht ? '#03060c' : nat ? '#77838d' : '#5f8bb8');
    v.addColorStop(0.36, nacht ? '#0a1220' : nat ? '#929da6' : '#94b1cc');
    v.addColorStop(0.49, onder);
    v.addColorStop(1, onder);
    g.fillStyle = v;
    g.fillRect(0, 0, w, h);
    const r = dobbel(12);
    if (nacht && !nat)
      for (let i = 0; i < 260; i++) {
        g.fillStyle = `rgba(255,255,255,${r() * 0.7})`;
        g.fillRect(r() * w, r() * h * 0.42, 1.3, 1.3);
      }
    for (let i = 0; i < (nat ? 60 : 24); i++) {
      const x = r() * w,
        y = h * (0.12 + r() * 0.31),
        s = 26 + r() * 60;
      for (let k = 0; k < 14; k++) {
        const a = x + (r() - 0.5) * s * 4,
          b = y + (r() - 0.5) * s * 0.36,
          q = s * (0.3 + r() * 0.5);
        for (const d of [-w, 0, w]) {
          const c = g.createRadialGradient(a + d, b, 0, a + d, b, q),
            k2 = nacht ? '40,52,70' : nat ? (r() < 0.5 ? '108,118,126' : '160,168,174') : '255,255,255';
          c.addColorStop(0, `rgba(${k2},${nacht ? 0.1 : 0.17})`);
          c.addColorStop(1, `rgba(${k2},0)`);
          g.fillStyle = c;
          g.save();
          g.translate(0, b);
          g.scale(1, 0.42);
          g.translate(0, -b);
          g.fillRect(a + d - q, b - q, q * 2, q * 2);
          g.restore();
        }
      }
    }
  });
/** Wat de bestuurder om zich heen ziet: dashboard, stuur, stijlen en spiegel. */
function maakCabine(wagen: Soortig, oog: T.Vector3): T.Group {
  const c = new T.Group(),
    zwart = new T.MeshStandardMaterial({ color: '#1b1e21', roughness: 0.85 }),
    doos = (b: number, h: number, l: number, x: number, y: number, z: number, m: T.Material = zwart): T.Mesh => {
      const q = new T.Mesh(new T.BoxGeometry(b, h, l), m);
      q.position.set(oog.x + x, oog.y + y, oog.z + z);
      c.add(q);
      return q;
    },
    scherm = (
      b: number,
      h: number,
      x: number,
      y: number,
      z: number,
      teken: (g: CanvasRenderingContext2D, w: number, h: number) => void,
    ): void => {
      const t = doek(256, Math.round((256 * h) / b), teken),
        q = new T.Mesh(new T.PlaneGeometry(b, h), new T.MeshBasicMaterial({ map: t, toneMapped: false }));
      q.position.set(oog.x + x, oog.y + y, oog.z + z);
      q.rotation.set(0, Math.PI, 0);
      c.add(q);
    };
  const rol = rollenVan(wagen)[0];
  if (isMotor(wagen)) {
    doos(0.8, 0.05, 0.05, 0, -0.5, 0.55);
    doos(0.3, 0.12, 0.1, 0, -0.46, 0.66);
    return c;
  }
  const br = wagensoort(wagen) === 'zwaar' ? 2.3 : ['AMB', 'ZA', 'HG', 'ME', 'AT'].includes(rol) ? 1.9 : 1.64,
    mid = -oog.x,
    kap = br > 1.7 ? null : rol === 'OVD' ? '#b5121b' : rol === 'OVDG' ? '#f0c010' : '#eef0f1';
  const d = doos(br, 0.2, 0.62, mid, -0.55, 0.98);
  d.rotation.x = 0.1;
  doos(br, 0.5, 0.3, mid, -0.84, 0.86);
  const hk = doos(0.42, 0.035, 0.2, 0, -0.325, 0.76);
  hk.rotation.x = 0.1;
  doos(0.31, 0.215, 0.03, mid, -0.36, 0.72);
  scherm(0.28, 0.185, mid, -0.36, 0.7, (g, w, h) => {
    g.fillStyle = '#0e1a22';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#33505f';
    g.lineWidth = 7;
    for (const [a, b, e, f] of [
      [0, 120, 256, 60],
      [90, 0, 130, 180],
      [190, 0, 210, 180],
    ]) {
      g.beginPath();
      g.moveTo(a, b);
      g.lineTo(e, f);
      g.stroke();
    }
    g.strokeStyle = '#3f9bff';
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(125, h);
    g.lineTo(110, 94);
    g.lineTo(256, 60);
    g.stroke();
  });
  doos(0.38, 0.15, 0.04, 0, -0.38, 0.72);
  scherm(0.34, 0.12, 0, -0.375, 0.69, (g, w, h) => {
    g.fillStyle = '#07090b';
    g.fillRect(0, 0, w, h);
    for (const x of [58, 198]) {
      g.strokeStyle = '#cfe0ec';
      g.lineWidth = 4;
      g.beginPath();
      g.arc(x, h * 0.62, 34, 2.4, 7);
      g.stroke();
      g.strokeStyle = '#ff5a3c';
      g.beginPath();
      g.moveTo(x, h * 0.62);
      g.lineTo(x - 18, h * 0.62 - 20);
      g.stroke();
    }
  });
  const st = new T.Group();
  st.name = 'stuur';
  st.add(new T.Mesh(new T.TorusGeometry(0.185, 0.017, 10, 36), zwart));
  for (const a of [0, 2.1, 4.2]) {
    const q = new T.Mesh(new T.BoxGeometry(0.035, 0.18, 0.02), zwart);
    q.position.set(Math.sin(a + Math.PI) * 0.09, Math.cos(a + Math.PI) * 0.09, 0);
    q.rotation.z = -(a + Math.PI);
    st.add(q);
  }
  st.add(new T.Mesh(new T.CylinderGeometry(0.055, 0.055, 0.03, 16).rotateX(Math.PI / 2), zwart));
  const sh = new T.Group();
  sh.add(st);
  sh.rotation.x = 0.42;
  sh.position.set(oog.x, oog.y - 0.44, oog.z + 0.5);
  c.add(sh);
  for (const s of [-1, 1]) {
    const p = doos(0.075, 1.25, 0.09, mid + s * (br / 2 - 0.02), 0.06, 0.98);
    p.rotation.x = -0.62;
    p.rotation.z = s * 0.1;
  }
  doos(br, 0.07, 0.5, mid, 0.42, 0.42, new T.MeshStandardMaterial({ color: '#8b8d8c', roughness: 1 }));
  doos(0.24, 0.07, 0.03, mid, 0.3, 0.62);
  if (kap) {
    const k = doos(
      br * 0.94,
      0.05,
      1.25,
      mid,
      -0.58,
      1.72,
      new T.MeshStandardMaterial({ color: kap, roughness: 0.3, envMapIntensity: 1.1 }),
    );
    k.rotation.x = 0.13;
  }
  return c;
}

/** Haalt de voertuigen op voordat het beeld opengaat. */
export const klaarzetten = (rollen: Soortig[]): Promise<void> => laadDienst(rollen);
export function openRit(el: HTMLElement, o: RitBron): RitBeeld {
  let weg = false,
    gl: T.WebGLRenderer | null = null,
    zicht = laatsteZicht,
    klaar = false,
    fout = '',
    baan: Baan | null = null,
    sleutel = '',
    s = 0,
    kmu = 0,
    waarNu: LL | null = null;
  const d0 = o.nu(),
    nul: Nul = d0 ? naarRD(d0.ll) : [155000, 463000],
    zwaar = wagensoort(o) === 'zwaar',
    heli = vliegt(o);
  const vind = <E extends Element>(q: string): E => el.querySelector<E>(q)!;
  function teken(): void {
    if (weg) return;
    const n = o.nu(),
      b = o.belt(),
      dr = o.drone(),
      pr = n?.prio,
      lijst = o.keuze();
    render(
      html`<header class="dkop"><button class="knop" @click=${o.dicht}>${ic.terug} Terug</button><b>${o.id}<span> ${n?.waar ?? ''}</span></b>${lijst.length > 1 ? html`<select aria-label="Ander voertuig" @change=${(e: Event) => o.wissel((e.target as HTMLSelectElement).value)}>${lijst.map((q) => html`<option value=${q.id} ?selected=${q.id === o.id}>${q.tekst}</option>`)}</select>` : ''}${b ? html`<button class="knop groen" @click=${b.doe}>${ic.bel} ${b.tekst}</button>` : ''}</header>
      <main class="rvlak"><section class="rbeeld" tabindex="0" aria-label="Meerijden met ${o.id}"><canvas role="img" aria-label="Beeld van het rijdende voertuig"></canvas>
        <div class="rmeter"><b class="rkmu">0</b><span>km/u</span><i class="rbord" hidden></i></div>
        <div class="rstand"><div class="rprio p${pr ?? 0} ${n?.spoed ? 'spoed' : ''}"><b>${pr ?? '–'}</b><span>${pr ? `Prioriteit ${pr}` : 'Geen prioriteit'}<small>${n?.rit && pr && !heli ? RIJWIJZE[pr] : (n?.stand ?? '')}</small></span></div>${n?.rit ? html`<p class="rtijd"><b>${n.over}</b><span>tot aankomst</span></p>` : ''}</div>
        <div class="rknoppen"><div class="segment">${ZICHT.map(
          ([k, t]) =>
            html`<button class="knop ${zicht === k ? 'aan' : ''}" aria-pressed=${zicht === k} @click=${() => {
              zicht = laatsteZicht = k;
              draai = 0;
              teken();
            }}>${t}</button>`,
        )}</div><button class="knop ${o.stem() ? 'aan' : ''}" aria-pressed=${o.stem()} @click=${() => {
          o.zetGeluid(!o.stem());
          teken();
        }}>${o.stem() ? 'Geluid aan' : 'Geluid uit'}</button>${dr ? html`<button class="knop groen" @click=${dr}>${ic.drone} Kijk met de drone</button>` : ''}</div>
        ${baan?.nep && n?.rit && klaar ? html`<p class="rmelding" role="status">De echte route komt zo. Tot dan zie je de rechte lijn.</p>` : ''}
        ${klaar && !fout ? '' : html`<div class="dwacht">${fout ? html`<strong>${fout}</strong><button class="knop" @click=${o.dicht}>Terug naar het spel</button>` : html`<strong>Je stapt in bij ${o.id}</strong>${svg`<svg class="rlaad" viewBox="0 0 120 10" width="180" height="15" aria-hidden="true"><path d="M0 5h120" stroke="#6d8aa0" stroke-width="2" stroke-dasharray="10 8"/></svg>`}`}</div>`}
        <p class="rbron">Luchtfoto: <a href="https://www.beeldmateriaal.nl" target="_blank" rel="noopener noreferrer">Beeldmateriaal.nl</a> via PDOK. Gebouwen: <a href="https://3dbag.nl" target="_blank" rel="noopener noreferrer">3DBAG</a>. Route: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a></p></section></main>`,
      el,
    );
  }
  let draai = 0,
    draaiOp = 0,
    kantel = 0;
  teken();
  const vlak = vind<HTMLElement>('.rbeeld'),
    scene = new T.Scene(),
    cam = new T.PerspectiveCamera(58, 1, 0.3, 900),
    nacht = o.nacht,
    lucht = nacht ? '#0a111b' : o.nat ? '#a3adb5' : '#b9c7d2',
    verTe = nacht ? 230 : o.nat ? 260 : 380;
  scene.background = new T.Color(lucht);
  scene.fog = new T.Fog(lucht, verTe * 0.35, verTe);
  scene.add(new T.HemisphereLight(nacht ? '#86a3cc' : '#dfe9f3', nacht ? '#2b2a28' : '#8a867c', nacht ? 2.3 : 1.35));
  const zon = new T.DirectionalLight(nacht ? '#a9c4ee' : '#fff0dc', nacht ? 1.15 : o.nat ? 1.1 : 2.6);
  zon.castShadow = !nacht;
  zon.shadow.mapSize.set(1536, 1536);
  Object.assign(zon.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 170 });
  zon.shadow.bias = -0.0006;
  zon.shadow.normalBias = 0.05;
  scene.add(zon, zon.target);
  const bol = new T.Mesh(
    new T.SphereGeometry(780, 24, 12),
    new T.MeshBasicMaterial({ map: luchtdoek(nacht, !!o.nat, lucht), side: T.BackSide, fog: false, depthWrite: false }),
  );
  bol.renderOrder = -1;
  scene.add(bol);
  const vloer = new T.Mesh(
    new T.PlaneGeometry(3000, 3000),
    new T.MeshStandardMaterial({ color: nacht ? '#20241f' : '#6d7363', roughness: 1 }),
  );
  vloer.rotation.x = -Math.PI / 2;
  vloer.position.y = -0.25;
  scene.add(vloer);
  const w: Wagen = dienstwagen(o, o.id);
  w.g.rotation.order = 'YXZ';
  scene.add(w.g);
  const blauw = new T.PointLight('#3f78ff', 0, 60, 1.6),
    koplamp = new T.SpotLight('#fff0d2', nacht ? 700 : 0, 95, 0.5, 0.8, 1.45),
    straatlicht = new T.PointLight('#ffc98a', 0, 26, 1.4);
  w.g.add(blauw);
  nachtgloei.value = nacht ? 0.035 : 0;
  scene.add(straatlicht);
  koplamp.position.set(0, 1, w.l / 2 - 0.2);
  koplamp.target.position.set(0, -0.6, w.l / 2 + 16);
  w.g.add(koplamp, koplamp.target);
  blauw.position.set(0, w.h + 0.9, 0);
  const gloedkaart = doek(64, 64, (g) => {
      const v = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      v.addColorStop(0, '#fff');
      v.addColorStop(0.3, '#999');
      v.addColorStop(1, '#000');
      g.fillStyle = v;
      g.fillRect(0, 0, 64, 64);
    }),
    lampgloed = new T.SpriteMaterial({
      map: gloedkaart,
      color: '#ffcf90',
      blending: T.AdditiveBlending,
      depthWrite: false,
      transparent: true,
    }),
    stralen = w.lampen.map((p) => {
      const q = new T.Sprite(
        new T.SpriteMaterial({
          map: gloedkaart,
          color: '#4a86ff',
          blending: T.AdditiveBlending,
          depthWrite: false,
          transparent: true,
        }),
      );
      q.position.copy(p);
      q.scale.setScalar(nacht ? 4.3 : 2.3);
      w.g.add(q);
      return q;
    });
  const druk = heli
    ? null
    : verkeer(
        scene,
        nacht ? 9 : 14,
        [...o.id].reduce((a, c) => a + c.charCodeAt(0), 0),
      );

  const delen = w.g.children.filter((q) => !(q as T.Light).isLight),
    cabine = maakCabine(o, w.oog);
  cabine.visible = false;
  w.g.add(cabine);
  const inHuis = (px: number, pz: number): boolean =>
    vakken.get(vakVan(px + nul[0], nul[1] - pz).join(':'))?.bezet(px, pz) ?? false;

  /* Regen of sneeuw om de camera heen. */
  let bui: T.LineSegments | T.Points | null = null;
  if (o.nat && !STIL) {
    const r = dobbel(5),
      n = 700,
      p: number[] = [];
    for (let i = 0; i < n; i++) {
      const x = r() * 40 - 20,
        y = r() * 22,
        z = r() * 40 - 20;
      p.push(x, y, z);
      if (o.nat === 1) p.push(x + 0.05, y + 0.75, z);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    bui =
      o.nat === 1
        ? new T.LineSegments(
            g,
            new T.LineBasicMaterial({ color: '#c9d6e0', transparent: true, opacity: nacht ? 0.16 : 0.3 }),
          )
        : new T.Points(g, new T.PointsMaterial({ color: '#ffffff', size: 0.09, transparent: true, opacity: 0.85 }));
    bui.frustumCulled = false;
    scene.add(bui);
  }

  /* Stukken stad: alleen wat dichtbij is of er zo aankomt. */
  const vakken = new Map<string, Vakje | null>();
  let bezig = 0,
    eersteOp = performance.now(),
    begonnen = false;
  const vanBaan = (x: number, z: number): number => {
    if (!baan) return 99;
    let af = 1e9;
    const van = Math.max(0, Math.floor((s - 400) / 2)),
      tot = Math.min(baan.x.length, Math.ceil((s + 1600) / 2));
    for (let i = van; i < tot - 1; i += 3) {
      const j = Math.min(tot - 1, i + 3),
        dx = baan.x[j] - baan.x[i],
        dz = baan.z[j] - baan.z[i],
        t = klem(((x - baan.x[i]) * dx + (z - baan.z[i]) * dz) / (dx * dx + dz * dz || 1), 0, 1),
        a = (baan.x[i] + t * dx - x) ** 2 + (baan.z[i] + t * dz - z) ** 2;
      if (a < af) af = a;
    }
    return Math.sqrt(af);
  };
  function stukken(): void {
    if (!baan || weg) return;
    const nodig = new Map<string, { x: number; y: number; af: number; fijn: boolean }>(),
      bij = (x: number, z: number, straal: number, tel: number): void => {
        for (const [a, b] of [
          [0, 0],
          [straal, 0],
          [-straal, 0],
          [0, straal],
          [0, -straal],
          [straal * 0.7, straal * 0.7],
          [-straal * 0.7, straal * 0.7],
          [straal * 0.7, -straal * 0.7],
          [-straal * 0.7, -straal * 0.7],
        ]) {
          const [kx, ky] = vakVan(x + a + nul[0], nul[1] - z - b);
          if (!vakGoed(kx, ky)) continue;
          const k = `${kx}:${ky}`,
            af = tel + (a || b ? 160 : 0),
            q = nodig.get(k);
          if (!q || q.af > af) nodig.set(k, { x: kx, y: ky, af, fijn: (q?.fijn ?? false) || (!a && !b) || tel < 200 });
        }
      };
    const p = bijBaan(baan, s);
    bij(p.x, p.z, nacht ? 170 : 230, 0);
    if (kmu > 1)
      for (let m = 120; m <= Math.max(360, kmu * 5.5); m += 110) {
        if (s + m > baan.lang) break;
        const q = bijBaan(baan, s + m);
        bij(q.x, q.z, 105, m);
      }
    for (const [k, v] of vakken)
      if (!nodig.has(k) && v) {
        const [kx, ky] = k.split(':').map(Number),
          x = VAKX + (kx + 0.5) * VAK - nul[0],
          z = nul[1] - (VAKY - (ky + 0.5) * VAK);
        if (Math.hypot(x - p.x, z - p.z) > 520) {
          v.weg();
          vakken.delete(k);
        }
      }
    for (const [k, q] of [...nodig].sort((a, b) => a[1].af - b[1].af)) {
      if (bezig >= 3) break;
      if (vakken.has(k)) continue;
      vakken.set(k, null);
      bezig++;
      void laadVak(q.x, q.y, nul, nacht, { fijn: q.fijn, vanBaan })
        .then((v) => {
          if (weg) {
            v.weg();
            return;
          }
          vakken.set(k, v);
          scene.add(v.g);
        })
        .catch((e: unknown) => {
          console.warn('Vak', e);
          setTimeout(() => vakken.delete(k), 20_000);
        })
        .finally(() => {
          bezig--;
          if (!klaar && [...vakken.values()].filter(Boolean).length >= 2) {
            klaar = true;
            teken();
          }
          stukken();
        });
    }
  }
  /* De eigen weg, in stukken van tachtig meter. */
  const stroken = new Map<number, T.Mesh>(),
    LANG = 80,
    zoneMark = new T.MeshStandardMaterial({
      map: doek(128, 192, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        g.fillStyle = '#f2eee5';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.font = 'bold 100px sans-serif';
        g.fillText('30', w / 2, h / 2);
      }),
      transparent: true,
      depthWrite: false,
      roughness: 1,
      polygonOffset: true,
      polygonOffsetFactor: -4,
    });
  function weglijn(): void {
    if (!baan || heli || baan.nep) return;
    const van = Math.max(0, Math.floor((s - 200) / LANG)),
      tot = Math.min(Math.floor(baan.lang / LANG), Math.floor((s + 620) / LANG));
    for (const [k, m] of stroken)
      if (k < van || k > tot) {
        ruimStrook(m);
        stroken.delete(k);
      }
    for (let k = van; k <= tot; k++) {
      if (stroken.has(k)) continue;
      const p: Punt3[] = [];
      for (let m = 0; m <= LANG; m += 4) p.push(bijBaan(baan, Math.min(baan.lang, k * LANG + m)));
      const breed = (i: number): number => {
          let q = 0;
          for (let j = -2; j <= 2; j++) q += wegsoort(bijBaan(baan!, k * LANG + i * 4 + j * 3).v).b;
          return q / 5;
        },
        m = strook(p, breed, 0.035, wegstof(), (i) => wegMateriaal(p[i].v));
      const mark = bijBaan(baan, k * LANG + 24);
      if (k * LANG + 27 < baan.lang && zone30(mark.v) && zone30(bijBaan(baan, k * LANG + 20).v)) {
        const w = wegsoort(mark.v);
        for (const kant of [1, -1]) {
          const geo = new T.PlaneGeometry(1.7, 2.8);
          geo.rotateX(-Math.PI / 2);
          const bord = new T.Mesh(geo, zoneMark),
            af = kant > 0 ? w.rij : w.tegen;
          bord.position.set(mark.x - mark.dz * af, 0.05, mark.z + mark.dx * af);
          bord.rotation.y = Math.atan2(mark.dx, mark.dz) + (kant > 0 ? Math.PI : 0);
          m.add(bord);
        }
      }
      stroken.set(k, m);
      scene.add(m);
    }
    for (let k = van; k <= tot; k++) {
      const m = stroken.get(k);
      if (!m || m.userData.stoepGecontroleerd) continue;
      const q = bijBaan(baan, k * LANG + LANG / 2),
        vk = vakken.get(vakVan(q.x + nul[0], nul[1] - q.z).join(':'));
      if (!vk) continue;
      m.userData.stoep = false;
      m.userData.stoepGecontroleerd = true;
      const ws = wegsoort(q.v);
      if (vk.huizen < 25 || (ws.soort !== 0 && ws.soort !== 3)) continue;
      m.userData.stoep = true;
      const p: Punt3[] = [];
      for (let i = 0; i <= LANG; i += 4) p.push(bijBaan(baan, Math.min(baan.lang, k * LANG + i)));
      const st = strook(p, (i) => wegsoort(p[i].v).b + 3.6, 0.025, stoepstof()),
        u = st.geometry.getAttribute('uv') as T.BufferAttribute;
      for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * ((ws.b + 3.6) / 7), (u.getY(i) * 12) / 7);
      m.add(st);
      /* Lantaarns langs de eigen weg, om en om. */
      const s0 = vakstof(nacht);
      for (const [i, a] of [
        [0, 12],
        [1, 38],
        [0, 64],
      ]) {
        const q2 = bijBaan(baan, k * LANG + a),
          af = (i ? -1 : 1) * (ws.b / 2 + 1.1),
          lx = q2.x - q2.dz * af,
          lz = q2.z + q2.dx * af,
          zet = (g: T.BufferGeometry, mt: T.Material, y: number, sch = 1): void => {
            const w2 = new T.Mesh(g, mt);
            w2.position.set(lx, y, lz);
            w2.scale.set(sch, 1, sch);
            w2.userData.gedeeld = true;
            m.add(w2);
          };
        zet(s0.paal.g, s0.paal.m, 0);
        if (nacht) {
          zet(s0.schijn.g, s0.schijn.m, 0.07, 19);
          const bl = new T.Sprite(lampgloed);
          bl.position.set(lx, 5.4, lz);
          bl.scale.setScalar(2.4);
          bl.userData.gedeeld = true;
          m.add(bl);
        }
      }
    }
  }
  const wis = (): void => {
    for (const m of stroken.values()) ruimStrook(m);
    stroken.clear();
  };

  /* Andere eenheden in de buurt. */
  const buren = new Map<string, { w: Wagen; x: number; z: number; h: number; spoed: boolean }>();
  function burenBij(): void {
    const l = o.anderen(),
      p = baan ? bijBaan(baan, s) : { x: 0, z: 0 };
    let bijn = 0;
    const zie = new Set<string>();
    for (const e of l) {
      let [x, z] = lokaal(e.ll, nul),
        h = Math.PI - (e.hoek * Math.PI) / 180;
      if (Math.hypot(x - p.x, z - p.z) > 320 || vliegt(e)) continue;
      if (!buren.has(e.id) && !dienstMag(e)) continue;
      if (!e.rijdt && baan) {
        const q = bijBaan(baan, baan.lang);
        if (Math.hypot(q.x - x, q.z - z) < 60) {
          const r = bijBaan(baan, baan.lang + 9 + bijn * 9.5);
          x = r.x - r.dz * (bijn % 2 ? 2.2 : 1);
          z = r.z + r.dx * (bijn % 2 ? 2.2 : 1);
          h = Math.atan2(r.dx, r.dz) + (bijn % 3 === 1 ? 0.16 : 0);
          bijn++;
        }
      } else {
        x += Math.cos(h) * -1.6;
        z += Math.sin(h) * 1.6;
      }
      zie.add(e.id);
      const b = buren.get(e.id);
      if (b) {
        b.x = x;
        b.z = z;
        b.h = h;
        b.spoed = e.spoed;
      } else if (buren.size < 8) {
        const q = dienstwagen(e, e.id);
        q.g.position.set(x, 0.04, z);
        q.g.rotation.y = h;
        scene.add(q.g);
        buren.set(e.id, { w: q, x, z, h, spoed: e.spoed });
      }
    }
    for (const [k, b] of buren)
      if (!zie.has(k)) {
        b.w.g.removeFromParent();
        buren.delete(k);
      }
  }

  /* Mensen op de stoep, alleen in de bebouwde kom. */
  const lopers: { f: Figuur; s: number; kant: 1 | -1; op: 1 | -1; pas: number; snel: number }[] = [];
  if (!heli)
    void laadMensen().then(() => {
      if (weg) return;
      const r = dobbel(77);
      for (let i = 0; i < (nacht ? 3 : 7); i++) {
        const f = maakFiguur({ pak: 'burger', n: i * 5 + 3, vrouw: i % 2 === 0, kind: i === 5 });
        if (!f) return;
        f.g.visible = false;
        scene.add(f.g);
        lopers.push({
          f,
          s: NaN,
          kant: r() < 0.5 ? 1 : -1,
          op: r() < 0.5 ? 1 : -1,
          pas: r() * 6,
          snel: 1.1 + r() * 0.5,
        });
      }
    });
  function loop(dt: number, t: number): void {
    if (!baan) return;
    for (const [i, l] of lopers.entries()) {
      if (Number.isNaN(l.s) || l.s < s - 40 || l.s > s + 260) l.s = s + 35 + ((i * 53 + Math.floor(s)) % 200);
      const m = stroken.get(Math.floor(l.s / LANG)),
        p = bijBaan(baan, l.s),
        ws = wegsoort(p.v),
        af = l.kant * (ws.b / 2 + 0.95 + (i % 3) * 0.22);
      l.f.g.visible = !!m && !!m.userData.stoep && (ws.soort === 0 || ws.soort === 3) && l.s < baan.lang - 20;
      l.s += l.op * l.snel * dt;
      if (!l.f.g.visible) continue;
      l.pas += ((l.snel * dt) / 1.45) * Math.PI * 2;
      l.f.g.position.set(p.x - p.dz * af, 0.03, p.z + p.dx * af);
      l.f.g.rotation.y = Math.atan2(p.dx * l.op, p.dz * l.op);
      l.f.zet('lopen', t, l.pas, 0);
    }
  }

  function volg(): void {
    const n = o.nu();
    if (!n) {
      o.dicht();
      return;
    }
    waarNu = n.ll;
    const echt = n.rit
        ? n.rit.delen.map((d) => (d.los || d.van === d.naar ? '' : o.routes(d.van, d.naar) ? '1' : '0')).join('')
        : '',
      k = n.rit ? `${n.rit.begon}|${n.rit.naar}|${n.rit.delen.length}|${echt}` : 'stil';
    if (k !== sleutel) {
      const was = baan;
      if (n.rit) {
        baan = maakBaan(o.routes, n.rit, nul);
        s = baan.op(o.tijd());
        wis();
      } else if (!was) {
        const [x, z] = lokaal(n.ll, nul);
        baan = {
          x: new Float32Array([x, x]),
          z: new Float32Array([z + 1, z - 1]),
          v: new Float32Array([8, 8]),
          lang: 2,
          nep: true,
          op: () => 1,
        };
        s = 1;
      } else s = Math.max(s, was.lang - 0.5);
      sleutel = k;
    }
    burenBij();
    weglijn();
    stukken();
    teken();
  }

  /* Kijken: slepen draait de camera om het voertuig. */
  let vast: { x: number; y: number } | null = null;
  vlak.addEventListener('pointerdown', (e) => {
    if ((e.target as Element).closest('button,a,select')) return;
    vlak.setPointerCapture(e.pointerId);
    vast = { x: e.clientX, y: e.clientY };
  });
  vlak.addEventListener('pointermove', (e) => {
    if (!vast) return;
    draai -= (e.clientX - vast.x) * 0.006;
    kantel = klem(kantel + (e.clientY - vast.y) * 0.004, -0.25, 0.7);
    vast = { x: e.clientX, y: e.clientY };
    draaiOp = performance.now();
  });
  for (const q of ['pointerup', 'pointercancel'] as const)
    vlak.addEventListener(q, () => {
      vast = null;
    });
  el.addEventListener('keydown', (e) => {
    e.stopPropagation();
    const k = e.key.toLowerCase();
    if (k === 'escape') o.dicht();
    else if (k === 'c') {
      zicht = laatsteZicht = ZICHT[(ZICHT.findIndex(([q]) => q === zicht) + 1) % 3][0];
      teken();
    } else if (k === 'arrowleft' || k === 'arrowright') {
      draai += k === 'arrowleft' ? 0.2 : -0.2;
      draaiOp = performance.now();
    }
  });

  let scherp = 1,
    traag = 0,
    vorig = performance.now(),
    beurt = 0,
    x = 0,
    z = 0,
    hoek = 0,
    eerste = true,
    stuur = 0;
  const maat = (): void => {
      const b = vlak.clientWidth,
        h = vlak.clientHeight;
      if (!b || !h || !gl) return;
      gl.setPixelRatio(Math.min(devicePixelRatio || 1, b < 700 ? 1.6 : 1.5) * scherp);
      gl.setSize(b, h, false);
      cam.aspect = b / h;
      cam.updateProjectionMatrix();
    },
    ro = new ResizeObserver(maat);
  ro.observe(vlak);
  const oogP = new T.Vector3(),
    kijk = new T.Vector3(),
    wilP = new T.Vector3(),
    wilK = new T.Vector3();
  function beeldje(dt: number, tijd: number): void {
    if (!gl || !baan) return;
    const n = o.nu(),
      rijdt = !!n?.rit,
      doel = rijdt ? baan.op(o.tijd()) : s,
      was = s;
    s += Math.abs(doel - s) > 60 ? doel - s : (doel - s) * Math.min(1, dt * 5);
    const vaart = dt ? Math.max(0, (s - was) / dt) : 0;
    const nuT = o.tijd(),
      echt =
        rijdt && !baan.nep
          ? (Math.max(0, baan.op(nuT + 0.6) - baan.op(nuT - 0.6)) / 1.2) * 3.6
          : Math.min(200, vaart * 3.6);
    kmu += (echt - kmu) * Math.min(1, dt * 2.4);
    if (!rijdt && kmu < 1) kmu = 0;
    const p = bijBaan(baan, s),
      q = bijBaan(baan, s + 9),
      rij = heli || baan.nep ? 0 : rijOffset(p.v, !!n?.spoed && rijdt),
      wx = p.x - p.dz * rij,
      wz = p.z + p.dx * rij,
      h = Math.atan2(p.dx + q.dx * 0.35, p.dz + q.dz * 0.35);
    let dh = h - hoek;
    dh = Math.atan2(Math.sin(dh), Math.cos(dh));
    if (eerste) {
      x = wx;
      z = wz;
      hoek = h;
    } else {
      const k = Math.min(1, dt * 7);
      x += (wx - x) * k;
      z += (wz - z) * k;
      hoek += dh * k;
    }
    let bocht = Math.atan2(q.dx, q.dz) - Math.atan2(p.dx, p.dz);
    bocht = Math.atan2(Math.sin(bocht), Math.cos(bocht));
    stuur += (klem(bocht * 0.9, -0.5, 0.5) - stuur) * Math.min(1, dt * 5);
    const y = heli ? (rijdt ? klem(Math.min(s, baan.lang - s) * 0.35, 0, 130) : 0) : 0.04;
    w.g.position.set(x, y + (STIL ? 0 : Math.sin(tijd * 23) * 0.006 * Math.min(1, kmu / 40)), z);
    w.g.rotation.set(
      heli ? klem(kmu / 1600, 0, 0.12) : 0,
      hoek,
      klem(-stuur * Math.min(1, kmu / 60) * (zwaar ? 0.09 : 0.06), -0.06, 0.06),
    );
    rol(w, vaart * dt, stuur);
    const f = flits(w, STIL ? 0.02 : tijd, !!n?.spoed);
    blauw.intensity = f * (nacht ? 260 : 40);
    if (zicht === 'cabine' && !heli) blauw.position.set(0, 1.5, w.l / 2 + 2.5);
    else blauw.position.set(0, w.h + 1.3, 0);
    for (const [i, l] of stralen.entries())
      l.material.opacity = n?.spoed ? (w.zwaai[i % w.zwaai.length].emissiveIntensity > 2 ? 1 : 0.1) : 0;
    // Onder elke lantaarn wordt de wagen even lichter.
    if (nacht && !heli) {
      const m = (((s % 30) + 30) % 30) - 15;
      straatlicht.position.set(
        x - Math.sin(hoek) * m + Math.cos(hoek) * 3.6,
        y + 5.6,
        z - Math.cos(hoek) * m - Math.sin(hoek) * 3.6,
      );
      straatlicht.intensity = 60 * Math.max(0, 1 - Math.abs(m) / 14);
    }
    const bezet: VoertuigPlek[] = [{ x, z, h: hoek, l: w.l, b: w.b }];
    for (const b of buren.values()) {
      const g = b.w.g,
        k = Math.min(1, dt * 2.2);
      g.position.x += (b.x - g.position.x) * k;
      g.position.z += (b.z - g.position.z) * k;
      let r = b.h - g.rotation.y;
      r = Math.atan2(Math.sin(r), Math.cos(r));
      g.rotation.y += r * k;
      const vrij = vrijeVoertuigPlek({ x: g.position.x, z: g.position.z, h: g.rotation.y, l: b.w.l, b: b.w.b }, bezet);
      g.position.x = vrij.x;
      g.position.z = vrij.z;
      bezet.push(vrij);
      flits(b.w, tijd + b.x, b.spoed);
    }
    druk?.(baan, s, vaart, rijdt && n?.spoed ? 1 : 2, dt);
    loop(dt, tijd);
    if (!vast && performance.now() - draaiOp > 5000) {
      draai *= 1 - Math.min(1, dt * 1.5);
      kantel *= 1 - Math.min(1, dt * 1.5);
    }
    const ver = (zwaar ? 13.5 : heli ? 19 : isMotor(o) ? 7 : 9.5) + kmu * 0.018,
      hg = (zwaar ? 5.2 : heli ? 6 : 3.5) + kmu * 0.006;
    const binnen = zicht === 'cabine' && !heli;
    w.g.visible = true;
    for (const c of delen) c.visible = !binnen;
    cabine.visible = binnen;
    if (binnen) {
      const e = w.oog,
        c = Math.cos(hoek),
        sn = Math.sin(hoek);
      wilP.set(x + c * e.x + sn * e.z, y + e.y, z - sn * e.x + c * e.z);
      const a = hoek + draai;
      wilK.set(wilP.x + Math.sin(a) * 20, y + e.y - 1.7 - kantel * 8, wilP.z + Math.cos(a) * 20);
      oogP.copy(wilP);
      kijk.copy(wilK);
      cam.fov = cam.aspect < 1 ? 78 : 62;
      const st = cabine.getObjectByName('stuur');
      if (st) st.rotation.z = -stuur * 3;
    } else if (zicht === 'boven') {
      const a = hoek + draai,
        H = heli ? y + 60 : 62 + kmu * 0.18;
      wilP.set(x - Math.sin(a) * 26, H, z - Math.cos(a) * 26);
      wilK.set(x + Math.sin(a) * 14, y, z + Math.cos(a) * 14);
      cam.fov = 46;
    } else {
      const a = hoek + draai;
      let v = 1;
      if (!heli || y < 14)
        for (const q of [0.35, 0.5, 0.65, 0.8, 0.9, 1])
          if (inHuis(x - Math.sin(a) * ver * q * Math.cos(kantel), z - Math.cos(a) * ver * q * Math.cos(kantel))) {
            v = Math.max(0.3, q - 0.16);
            break;
          }
      wilP.set(
        x - Math.sin(a) * ver * v * Math.cos(kantel),
        y + hg * (0.55 + 0.45 * v) + ver * v * Math.sin(kantel),
        z - Math.cos(a) * ver * v * Math.cos(kantel),
      );
      wilK.set(x + Math.sin(a) * 6, y + w.h * 0.62, z + Math.cos(a) * 6);
      cam.fov = 58;
    }
    if (eerste || zicht === 'cabine') {
      oogP.copy(wilP);
      kijk.copy(wilK);
    } else {
      const k = Math.min(1, dt * (vast ? 14 : 5));
      oogP.lerp(wilP, k);
      kijk.lerp(wilK, Math.min(1, dt * 9));
    }
    eerste = false;
    cam.updateProjectionMatrix();
    cam.position.copy(oogP);
    cam.lookAt(kijk);
    bol.position.copy(oogP);
    vloer.position.x = x;
    vloer.position.z = z;
    zon.position.set(x + 34, y + 62, z + 46);
    zon.target.position.set(x, 0, z);
    zon.target.updateMatrixWorld();
    if (bui) {
      bui.position.set(oogP.x, oogP.y - 9, oogP.z);
      const a = bui.geometry.getAttribute('position') as T.BufferAttribute,
        per = o.nat === 1 ? 2 : 1,
        val = dt * (o.nat === 1 ? 24 : 2.4);
      for (let i = 0; i < a.count; i += per) {
        let v = a.getY(i) - val;
        if (v < 0) v += 22;
        a.setY(i, v);
        if (per === 2) a.setY(i + 1, v + 0.75);
      }
      a.needsUpdate = true;
    }
    gl.render(scene, cam);
    beurt++;
    if (beurt % 8 === 0) {
      const m = vind('.rkmu');
      if (m) m.textContent = String(Math.round(kmu));
      const bd = vind<HTMLElement>('.rbord'),
        mag = !baan.nep && !heli && rijdt ? Math.round(p.v * 3.6) : 0;
      if (bd) {
        bd.hidden = !mag;
        if (mag && bd.textContent !== String(mag)) {
          bd.textContent = String(mag);
          bd.title = `Maximumsnelheid ${mag} km/u`;
        }
      }
      o.geluid(o.stem() && klaar ? { sirene: !!n?.spoed && rijdt && !heli, kmu, binnen: zicht === 'cabine' } : null);
    }
  }
  let tel = 0;
  const klok = window.setInterval(() => {
      if (!document.hidden && ++tel % 1 === 0 && gl) volg();
    }, 500),
    lus = (nu: number): void => {
      if (weg) return;
      const dt = Math.min(0.05, (nu - vorig) / 1000);
      vorig = nu;
      if (!klaar && performance.now() - eersteOp > 9000 && begonnen) {
        klaar = true;
        teken();
      }
      if (!document.hidden && !(window as { stil3d?: boolean }).stil3d) {
        beeldje(dt, nu / 1000);
        traag = traag * 0.96 + dt * 0.04;
        if (klaar && traag > 0.034 && scherp > 0.5) {
          scherp *= 0.8;
          traag = 0.016;
          maat();
        }
      }
      requestAnimationFrame(lus);
    };
  const schuil = (): void => {
    if (document.hidden) o.geluid(null);
  };
  document.addEventListener('visibilitychange', schuil);
  try {
    gl = new T.WebGLRenderer({ canvas: vind('canvas'), antialias: true, powerPreference: 'high-performance' });
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = T.PCFSoftShadowMap;
    gl.toneMapping = T.ACESFilmicToneMapping;
    gl.toneMappingExposure = nacht ? 1.35 : 1;
    scene.environment = spiegeling(gl, nacht);
    scene.environmentIntensity = nacht ? 0.85 : 0.6;
    maat();
    volg();
    begonnen = true;
    eersteOp = performance.now();
    vlak.focus({ preventScroll: true });
    requestAnimationFrame(lus);
  } catch (e) {
    console.warn('Meerijden', e);
    fout = 'Deze browser kan geen 3D-beeld tonen.';
    teken();
  }
  if (location.hostname === 'localhost')
    Object.assign(window, {
      rit: {
        scene,
        cam,
        w,
        lopers,
        stroken,
        get s() {
          return s;
        },
        get baan() {
          return baan;
        },
        vakken,
        buren,
        beeldje,
        volg,
        zet: (k: Zicht) => {
          zicht = k;
          eerste = true;
          teken();
        },
        draai: (a: number, b = 0) => {
          draai = a;
          kantel = b;
          draaiOp = performance.now() + 1e9;
          eerste = true;
        },
        waar: () => waarNu,
        get klaar() {
          return klaar;
        },
      },
    });
  return {
    ververs: () => {
      teken();
    },
    stop: () => {
      if (weg) return;
      weg = true;
      clearInterval(klok);
      document.removeEventListener('visibilitychange', schuil);
      o.geluid(null);
      ro.disconnect();
      for (const v of vakken.values()) v?.weg();
      wis();
      zoneMark.map?.dispose();
      zoneMark.dispose();
      w.g.traverse((q) => {
        const m = q as T.Mesh;
        if (m.material) for (const k of [m.material].flat()) k.dispose();
      });
      scene.environment?.dispose();
      gl?.dispose();
      gl?.forceContextLoss();
      render('', el);
    },
  };
}
