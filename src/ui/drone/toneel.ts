import { type Uitvoering } from '../../spel/uitvoering';
import * as T from 'three';
import { dienstMag } from './wagens';
import { BLUST, type Drone, type VondstId } from '../../spel/drone';
import { rechtuit, ROLDIENST, type Rol } from '../../spel/eenheden';
import { DICHT, type DronePlek } from '../../spel/rd';
import { binnen, bouwStraat, midden, omvang, vlakHoogte, type Deel, type Plek, type Punt, type Straat } from './plek';
import { mensenKlaar } from './mens';
import { bomen, dobbel, doek, STIL, type Mens } from './wereld';

/* Wat er op deze plek gebeurt. Waar alles staat, volgt uit de echte straat en uit `zaad`, dus elke medespeler ziet hetzelfde. */
export interface Doel {
  id: VondstId;
  p: T.Vector3;
  /** de eenheden doen er iets mee */ doe: () => void;
}
export interface Los {
  g: T.Object3D;
  tekst: string;
  zichtbaar?: boolean;
}
export interface Toneel {
  w: Straat;
  doelen: Doel[];
  loos: Los[];
  eigen: Los[];
  lamp: T.SpotLight;
  namen: { p: T.Vector3; tekst: string }[];
  begin: { x: number; z: number; h: number; hoek: number; kantel: number };
  /** nieuwe voertuigen die ter plaatse komen */ wagens: (l: { id: string; rol: Rol; type?: Uitvoering }[]) => void;
}
type Weg = DronePlek['wegen'][number];
interface OpWeg {
  x: number;
  z: number;
  /** richting van de weg */ hoek: number;
  af: number;
  weg: Weg;
  op: number;
}
const RAND = DICHT / 2 - 9;

/** Een schuur, voor een plek waar geen enkel gebouw staat. */
export const schuur = (zaad: number): Deel[] => {
  const r = dobbel(zaad),
    x = 12 + r() * 8,
    z = -14 - r() * 8;
  return [
    { p: [x, z, x + 14, z, x + 14, z - 5, x, z - 5], h: [3.4, 3.4, 6.6, 6.6], g: 1 },
    { p: [x, z - 5, x + 14, z - 5, x + 14, z - 10, x, z - 10], h: [6.6, 6.6, 3.4, 3.4], g: 1 },
  ];
};

export function bouwToneel(plek: Plek, d: Drone, o: { m: string; nacht: boolean; wind: number }): Toneel {
  const r = dobbel(d.zaad),
    R = (a: number, b: number): number => a + r() * (b - a),
    V = (x: number, y: number, z: number): T.Vector3 => new T.Vector3(x, y, z),
    kies = <X>(l: X[]): X | undefined => l[Math.floor(r() * l.length)];
  /* De echte omgeving: waar kun je staan, en waar loopt de weg? */
  const wegen = plek.data.wegen,
    rij = wegen.filter((w) => w.s !== 'p'),
    vak = plek.delen.map((q) => {
      let a = 1e9,
        b = 1e9,
        c = -1e9,
        e = -1e9;
      for (let i = 0; i < q.p.length; i += 2) {
        a = Math.min(a, q.p[i]);
        c = Math.max(c, q.p[i]);
        b = Math.min(b, q.p[i + 1]);
        e = Math.max(e, q.p[i + 1]);
      }
      return { q, a, b, c, e };
    });
  const nat = (plek.data.water ?? []).map((p) => {
      let a = 1e9,
        b = 1e9,
        c = -1e9,
        e = -1e9;
      for (let i = 0; i < p.length; i += 2) {
        a = Math.min(a, p[i]);
        c = Math.max(c, p[i]);
        b = Math.min(b, p[i + 1]);
        e = Math.max(e, p[i + 1]);
      }
      return { p, a, b, c, e };
    }),
    droog = (x: number, z: number): boolean =>
      !nat.some(
        (v) => x > v.a - 1 && x < v.c + 1 && z > v.b - 1 && z < v.e + 1 && (binnen(v.p, x, z) || rand(v.p, x, z) < 0.8),
      );
  const vrij = (x: number, z: number, m = 0.6): boolean =>
    Math.max(Math.abs(x), Math.abs(z)) < RAND &&
    droog(x, z) &&
    !vak.some(
      (v) => x > v.a - m && x < v.c + m && z > v.b - m && z < v.e + m && (binnen(v.q.p, x, z) || rand(v.q.p, x, z) < m),
    );
  const rand = (p: number[], x: number, z: number): number => {
    let af = 1e9;
    for (let i = 0; i < p.length; i += 2) {
      const j = (i + 2) % p.length,
        dx = p[j] - p[i],
        dz = p[j + 1] - p[i + 1],
        t = Math.max(0, Math.min(1, ((x - p[i]) * dx + (z - p[i + 1]) * dz) / (dx * dx + dz * dz || 1)));
      af = Math.min(af, Math.hypot(x - p[i] - t * dx, z - p[i + 1] - t * dz));
    }
    return af;
  };
  const naarWeg = (x: number, z: number, l = rij): OpWeg | null => {
    let b: OpWeg | null = null;
    for (const w of l) {
      let op = 0;
      for (let i = 0; i + 3 < w.p.length; i += 2) {
        const dx = w.p[i + 2] - w.p[i],
          dz = w.p[i + 3] - w.p[i + 1],
          n = Math.hypot(dx, dz) || 1,
          t = Math.max(0, Math.min(1, ((x - w.p[i]) * dx + (z - w.p[i + 1]) * dz) / (n * n))),
          px = w.p[i] + t * dx,
          pz = w.p[i + 1] + t * dz,
          af = Math.hypot(x - px, z - pz);
        if ((!b || af < b.af) && Math.max(Math.abs(px), Math.abs(pz)) < RAND)
          b = { x: px, z: pz, hoek: Math.atan2(dx, dz), af, weg: w, op: op + t * n };
        op += n;
      }
    }
    return b;
  };
  /** Een plek verderop langs dezelfde weg; houdt de weg op, dan rechtdoor. */
  const langs = (q: OpWeg, m: number): OpWeg => {
    const p = q.weg.p;
    let op = q.op + m;
    const n = p.length;
    for (let i = 0; i + 3 < n; i += 2) {
      const dx = p[i + 2] - p[i],
        dz = p[i + 3] - p[i + 1],
        l = Math.hypot(dx, dz) || 1;
      if (op <= l || i + 5 >= n) {
        if (i === 0 && op < 0)
          return { ...q, x: p[0] + (dx / l) * op, z: p[1] + (dz / l) * op, hoek: Math.atan2(dx, dz), op: q.op + m };
        const t = op / l;
        return { ...q, x: p[i] + dx * t, z: p[i + 1] + dz * t, hoek: Math.atan2(dx, dz), op: q.op + m };
      }
      op -= l;
    }
    return q;
  };
  const naastWeg = (q: OpWeg, m: number): Punt => [q.x + Math.cos(q.hoek) * m, q.z - Math.sin(q.hoek) * m];
  /** Staat er geen gebouw tussen deze plek en de weg waar de eenheden staan? */
  const open = (x: number, z: number): boolean => {
    const q = naarWeg(0, 0);
    return (
      !q || Array.from({ length: 12 }, (_, i) => i / 12).every((k) => vrij(x + (q.x - x) * k, z + (q.z - z) * k, 0.3))
    );
  };
  /** Zoekt een vrije plek op afstand van een punt. */
  const plaats = (
    x: number,
    z: number,
    van: number,
    tot: number,
    goed: (x: number, z: number) => boolean = () => true,
    m = 1.2,
  ): Punt => {
    let nood: Punt | null = null;
    for (let i = 0; i < 260; i++) {
      const a = r() * 6.283,
        l = van + r() * (tot - van),
        px = x + Math.sin(a) * l,
        pz = z + Math.cos(a) * l;
      if (!vrij(px, pz, m)) continue;
      nood ??= [px, pz];
      if (goed(px, pz)) return [px, pz];
    }
    if (nood) return nood;
    const w = naarWeg(x, z, wegen);
    return w ? [w.x, w.z] : [Math.max(-RAND, Math.min(RAND, x + van)), Math.max(-RAND, Math.min(RAND, z))];
  };
  const CEL = 2,
    N = Math.ceil(DICHT / CEL),
    dicht = new Uint8Array(N * N);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++)
      dicht[y * N + x] = vrij((x + 0.5) * CEL - DICHT / 2, (y + 0.5) * CEL - DICHT / 2, 0.5) ? 0 : 1;
  /** Loopt om de gebouwen heen. */
  const pad = (van: Punt, naar: Punt): Punt[] => {
    const cel = ([x, z]: Punt): number =>
        Math.max(0, Math.min(N - 1, Math.floor((z + DICHT / 2) / CEL))) * N +
        Math.max(0, Math.min(N - 1, Math.floor((x + DICHT / 2) / CEL))),
      a = cel(naar),
      b = cel(van),
      uit = new Int32Array(N * N).fill(-1),
      rijtje = [a];
    uit[a] = a;
    for (let i = 0; i < rijtje.length && uit[b] < 0; i++) {
      const c = rijtje[i],
        x = c % N,
        y = (c - x) / N;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [1, 1],
        [-1, 1],
        [1, -1],
        [-1, -1],
      ]) {
        const nx = x + dx,
          ny = y + dy,
          q = ny * N + nx;
        if (
          nx < 0 ||
          ny < 0 ||
          nx >= N ||
          ny >= N ||
          uit[q] >= 0 ||
          (dicht[q] && q !== b) ||
          (dx && dy && (dicht[y * N + nx] || dicht[ny * N + x]))
        )
          continue;
        uit[q] = c;
        rijtje.push(q);
      }
    }
    if (uit[b] < 0) return [naar];
    const l: Punt[] = [];
    for (let c = b, i = 0; c !== a && i < 400; i++) {
      c = uit[c];
      l.push([((c % N) + 0.5) * CEL - DICHT / 2, (Math.floor(c / N) + 0.5) * CEL - DICHT / 2]);
    }
    l[l.length ? l.length - 1 : 0] = naar;
    return l.filter((_, i) => i % 2 || i === l.length - 1);
  };

  /* Het pand dat brandt: dicht bij de weg van de melding, en groot genoeg. */
  const panden = new Map<number, Deel[]>();
  for (const q of plek.delen) panden.set(q.g, [...(panden.get(q.g) ?? []), q]);
  const lijst = [...panden]
    .map(([g, l]) => {
      let opp = 0,
        x = 0,
        z = 0;
      for (const q of l) {
        const a = Math.abs(omvang(q.p)),
          [mx, mz] = midden(q.p);
        opp += a;
        x += mx * a;
        z += mz * a;
      }
      return { g, l, opp, x: x / opp, z: z / opp, h: Math.max(...l.flatMap((q) => q.h)) };
    })
    .filter((q) => Math.hypot(q.x, q.z) < 60);
  const groot = o.m === 'bedrijf' || o.m === 'omsecht',
    klein = o.m === 'schuur',
    pand =
      d.soort === 'brand'
        ? (lijst
            .filter((q) => (klein ? q.opp > 14 && q.opp < 220 : q.opp > 34 && q.h > 3.8))
            .map((q) => ({
              q,
              s:
                Math.hypot(q.x, q.z) * 0.6 +
                (naarWeg(q.x, q.z)?.af ?? 30) * 1.3 -
                (groot ? Math.min(40, q.opp / 12) : 0) -
                (klein && q.h < 5 ? 25 : 0) +
                r() * 6,
            }))
            .sort((a, b) => a.s - b.s)[0]?.q ?? lijst.sort((a, b) => b.opp - a.opp)[0])
        : undefined;
  const w = bouwStraat(plek, o.nacht, pand?.g ?? -1),
    s = w.scene,
    straat = naarWeg(pand?.x ?? 0, pand?.z ?? 0) ??
      naarWeg(pand?.x ?? 0, pand?.z ?? 0, wegen) ?? {
        x: (pand?.x ?? 0) * 0.3,
        z: (pand?.z ?? 0) + 16,
        hoek: Math.PI / 2,
        af: 16,
        weg: { n: '', s: 'r' as const, p: [-70, (pand?.z ?? 0) + 16, 70, (pand?.z ?? 0) + 16] },
        op: 70,
      };
  const wind = V(0.5, 0, -0.42)
      .applyAxisAngle(V(0, 1, 0), r() * 6.283)
      .multiplyScalar(0.6 + Math.min(1.4, o.wind / 40)),
    doelen: Doel[] = [],
    loos: Los[] = [],
    blauw = '#1b2a44',
    mens = (p: Punt, burger = false): Mens => {
      const kl = ['#5c4a3a', '#39506b', '#6a3440', '#4d5a45', '#767d85', '#2e2e34'];
      return burger
        ? w.mens(p[0], p[1], kies(kl)!, kies(['#5b4636', '#caa46a', '#2b211a'])!, { burger: true })
        : w.mens(p[0], p[1]);
    };
  const naar = (m: Mens, p: Punt, bij?: Punt): void => {
      m.userData.weg = pad([m.position.x, m.position.z], p);
      if (bij) {
        m.userData.kijk = bij;
        m.userData.houding = 'hurk';
      }
    },
    koel = (i: number, u: Record<string, T.IUniform>, wacht: number): void => {
      let t = -wacht;
      w.stappen.push((dt) => {
        t += dt;
        if (t < 0) return;
        u.aan.value = Math.min(1, u.aan.value + dt);
        if (t > 2) w.graad.value[i] = Math.max(0.02, w.graad.value[i] - dt * 0.06);
      });
    };

  let hart: Punt = [straat.x, straat.z];
  /* Voertuigen staan achter elkaar op de echte weg. */
  // Wie er nog niet is, doet ook nog niets: de brandweer blust pas als zij er zijn, en de politie zoekt pas als zij er is.
  const er = { ploeg: false },
    straks: (() => void)[] = [],
    pas = (f: () => void): void => {
      if (er.ploeg) f();
      else straks.push(f);
    },
    past = (rol: Rol): boolean =>
      d.soort === 'brand' || d.soort === 'buiten'
        ? BLUST.includes(rol)
        : ROLDIENST[rol] === 'po' || (d.soort === 'weg' && BLUST.includes(rol));
  const staan = new Map<string, T.Group>(),
    wegpunt: OpWeg = d.soort === 'weg' ? langs(straat, 16) : straat;
  let beurt = 0;
  const wagens = (l: { id: string; rol: Rol; type?: Uitvoering }[]): void => {
    if (!er.ploeg && l.some((q) => past(q.rol))) {
      er.ploeg = true;
      for (const f of straks.splice(0)) f();
    }
    for (const auto of l) {
      const { id, rol } = auto;
      if (staan.has(id) || staan.size > 11 || rechtuit(auto) || !dienstMag(auto)) continue;
      const n = beurt++,
        q = langs(wegpunt, d.soort === 'weg' ? n * 9.5 : (n % 2 ? -1 : 1) * Math.ceil(n / 2) * 10.5),
        [x, z] = naastWeg(q, n % 2 ? 1.1 : -1.1),
        h = q.hoek + (n % 3 === 1 ? 0.12 : 0),
        g = w.dienst(auto, id, x, z, h + (n % 2 ? Math.PI : 0));
      staan.set(id, g);
      if (['AMB', 'ZA', 'RR', 'OVDG'].includes(rol))
        for (let i = 0; i < (rol === 'AMB' || rol === 'ZA' ? 2 : 1); i++) {
          const p = naastWeg(langs(q, 4.4 + i * 1.1), (n % 2 ? 1 : -1) * (i ? 2.4 : 3));
          if (vrij(...p, 0.3)) {
            const m = w.mens(p[0], p[1], '#e8d21a', '#5b4636', { pak: 'ambulance' });
            m.userData.kijk = hart;
          }
        }
    }
    if (w.warm.value) w.zetBeeld(true);
  };
  const ploeg: Mens[] = [],
    brandweer = d.soort === 'brand' || d.soort === 'buiten',
    po = (p: Punt): Mens => w.mens(p[0], p[1], blauw, blauw, { pak: 'politie', helm: r2++ % 2 === 0 });
  let r2 = 0;
  for (let i = 0; i < 4; i++) {
    const p = naastWeg(langs(straat, (i - 1.5) * 4 + 2), i % 2 ? 3 : -3);
    const m = brandweer ? mens(p) : po(p);
    m.visible = false;
    pas(() => {
      m.visible = true;
    });
    ploeg.push(m);
  }

  const roet = (sterk: number): T.CanvasTexture => {
    const t = doek(512, 512, (g) => {
      const v = g.createRadialGradient(256, 256, 40, 256, 256, 254);
      v.addColorStop(0, `rgba(8,7,7,${sterk})`);
      v.addColorStop(0.55, `rgba(14,12,11,${sterk * 0.97})`);
      v.addColorStop(0.78, `rgba(24,19,16,${sterk * 0.65})`);
      v.addColorStop(1, 'rgba(24,19,16,0)');
      g.fillStyle = v;
      g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 80; i++) {
        g.strokeStyle = `rgba(${40 + r() * 40},${30 + r() * 20},26,.5)`;
        g.lineWidth = 2 + r() * 7;
        g.beginPath();
        const x = 110 + r() * 290,
          y = 110 + r() * 290;
        g.moveTo(x, y);
        g.lineTo(x + R(-40, 40), y + R(-50, 50));
        g.stroke();
      }
    });
    t.wrapS = t.wrapT = T.ClampToEdgeWrapping;
    return t;
  };
  const sintel = (): T.CanvasTexture => {
    const t = doek(256, 256, (g) => {
      g.fillStyle = '#000';
      g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 150; i++) {
        const a = r() * 6.28,
          l = 16 + r() * 62,
          x = 128 + Math.cos(a) * l,
          y = 128 + Math.sin(a) * l,
          q = 2 + r() * 8,
          v = g.createRadialGradient(x, y, 0, x, y, q);
        v.addColorStop(0, '#ff9a30');
        v.addColorStop(1, '#5a120000');
        g.fillStyle = v;
        g.fillRect(x - q, y - q, q * 2, q * 2);
      }
    });
    t.wrapS = t.wrapT = T.ClampToEdgeWrapping;
    return t;
  };
  const brandplek = (): T.MeshStandardMaterial =>
    new T.MeshStandardMaterial({
      map: roet(1),
      emissiveMap: sintel(),
      emissive: '#ff7a20',
      emissiveIntensity: 2.4,
      transparent: true,
      roughness: 1,
      side: T.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      depthWrite: false,
    });
  const vuur = (p: T.Vector3, breed: number, rook = 130): void => {
    const l = new T.PointLight('#ff8a35', 200, 46, 2);
    l.position.set(p.x, p.y + 4, p.z);
    s.add(l);
    w.stappen.push((_, t) => {
      l.intensity = STIL ? 200 : 190 + Math.sin(t * 11) * 30 + Math.sin(t * 23.7) * 22;
    });
    w.wolk(140, 'vlam', { van: p.clone().add(V(0, 0.4, 0)), breed: new T.Vector2(breed, breed * 0.75), wind });
    w.wolk(rook, 'rook', { van: p.clone().add(V(0, 0.6, 0)), breed: new T.Vector2(breed * 0.8, breed * 0.6), wind });
    w.heet(p.x, p.y, p.z, breed * 0.85, 0.75);
  };

  let hoek = 0;
  if (d.soort === 'brand' && pand) {
    /* Zoek het grootste dakvlak, en brand daar. */
    const dakpunten = (l: Deel[]): T.Vector3[] =>
      l.flatMap((q) => {
        const u: T.Vector3[] = [];
        let a = 1e9,
          b = 1e9,
          c = -1e9,
          e = -1e9;
        for (let i = 0; i < q.p.length; i += 2) {
          a = Math.min(a, q.p[i]);
          c = Math.max(c, q.p[i]);
          b = Math.min(b, q.p[i + 1]);
          e = Math.max(e, q.p[i + 1]);
        }
        for (let x = a + 0.5; x < c; x += 1)
          for (let z = b + 0.5; z < e; z += 1)
            if (binnen(q.p, x, z) && rand(q.p, x, z) > 0.4) u.push(V(x, vlakHoogte(q, x, z), z));
        return u;
      });
    const punten = dakpunten(pand.l),
      top = Math.max(...punten.map((p) => p.y), 3),
      hoog = punten.filter((p) => p.y > top - 3.2),
      b =
        (hoog.length ? hoog : punten)
          .map((p) => ({ p, s: Math.hypot(p.x - pand.x, p.z - pand.z) - Math.min(6, Math.sqrt(pand.opp) / 4) * r() }))
          .sort((x, y) => x.s - y.s)[0]?.p ?? V(pand.x, pand.h, pand.z),
      breed = Math.max(3, Math.min(6.4, Math.sqrt(pand.opp) * 0.55)),
      klein_ = o.m === 'schoorsteen';
    w.opDak(brandplek(), b.x, b.z, breed * (klein_ ? 1.1 : 2.1));
    vuur(b, klein_ ? 1.6 : breed, klein_ ? 80 : 140);
    hart = [pand.x, pand.z];
    hoek = Math.atan2(straat.x - pand.x, straat.z - pand.z);
    // Wie blust, staat aan de straatkant. Een hoogwerker is er niet altijd, dus het water komt van de grond.
    const spuit = ploeg[0],
      tweede = ploeg[1],
      van = (m: Mens): T.Vector3 => V(m.position.x, 1.4, m.position.z),
      n = V(b.x - straat.x, 0, b.z - straat.z).normalize(),
      sta = plaats(straat.x + n.x * 4.6, straat.z + n.z * 4.6, 0, 3, undefined, 0.7);
    spuit.position.set(sta[0], 0, sta[1]);
    for (const m of [spuit, tweede]) {
      m.userData.houding = 'slang';
      m.userData.kijk = [b.x, b.z];
    }
    const stroom = w.wolk(170, 'water', { van: van(spuit), naar: b.clone().add(V(0, 0.5, 0)), boog: 3.2, aan: 0 });
    pas(() => {
      stroom.aan.value = 1;
    });
    for (const id of d.wat) {
      if (id === 'dak') {
        const buur = dakpunten(
            plek.delen.filter((q) => {
              const [x, z] = midden(q.p);
              return Math.hypot(x - b.x, z - b.z) < 26 && Math.max(...q.h) > 2.4;
            }),
          ),
          afst = (p: T.Vector3): number => Math.hypot(p.x - b.x, p.z - b.z),
          l = buur.filter((p) => afst(p) > breed + 1.6 && afst(p) < breed + 7),
          p = (
            kies(l) ??
            buur.sort((x, y) => Math.abs(afst(x) - 7) - Math.abs(afst(y) - 7))[0] ??
            b.clone().add(V(4, 0, 0))
          ).clone(),
          i = w.heet(p.x, p.y, p.z, 2.5, 0.62),
          u = w.wolk(150, 'water', { van: van(tweede), naar: p, boog: 3, aan: 0 });
        p.y += 0.1;
        doelen.push({ id, p, doe: () => koel(i, u, 1.6) });
      }
      if (id === 'fles' || id === 'mens') {
        const achter = (x: number, z: number): boolean =>
            (x - pand.x) * (straat.x - pand.x) + (z - pand.z) * (straat.z - pand.z) < 0,
          muur = (x: number, z: number): number => Math.min(...pand.l.map((q) => rand(q.p, x, z))),
          bereik = Math.sqrt(pand.opp) * 0.9 + 12,
          [min, max] = id === 'fles' ? [0.7, 2] : [3.4, 9],
          [x, z] = plaats(
            pand.x,
            pand.z,
            1,
            bereik,
            (a, c) => achter(a, c) && muur(a, c) > min && muur(a, c) < max,
            id === 'fles' ? 0.6 : 1.3,
          );
        if (id === 'fles') {
          const f = new T.Mesh(
            new T.CylinderGeometry(0.26, 0.26, 0.8, 14),
            new T.MeshStandardMaterial({ color: '#c46a1a', roughness: 0.5 }),
          );
          f.position.set(x, 0.42, z);
          f.castShadow = true;
          w.zet(f, 0.5);
          const i = w.heet(x, 0.5, z, 1.1, 0.8),
            sta2 = plaats(x, z, 8, 13, (a, c) => Math.hypot(a - x, c - z) > 8, 0.8),
            u = w.wolk(110, 'water', { van: V(sta2[0], 1.4, sta2[1]), naar: V(x, 0.5, z), boog: 2, aan: 0 });
          doelen.push({
            id,
            p: V(x, 0.6, z),
            doe: () => {
              const m = ploeg[2],
                p = pad([m.position.x, m.position.z], sta2);
              m.userData.weg = p;
              m.userData.houding = 'slang';
              m.userData.kijk = [x, z];
              koel(i, u, 2 + p.length * 1.6);
            },
          });
        } else {
          const m = w.mens(x, z, '#c9ced3', '#6a523f', { burger: true, houding: 'lig' });
          m.rotation.set(0, r() * 6, Math.PI / 2);
          m.position.y = 0.3;
          const q = V(-1, 0, 0).applyAxisAngle(V(0, 1, 0), m.rotation.y);
          doelen.push({
            id,
            p: V(x + q.x * 0.7, 0.5, z + q.z * 0.7),
            doe: () => {
              naar(ploeg[3], [x + 0.8, z + 1.2], [x, z]);
              naar(ploeg[2].userData.weg.length ? ploeg[1] : ploeg[2], [x - 1.4, z + 0.5], [x, z]);
            },
          });
        }
      }
    }
    if (o.m !== 'schuur') {
      const q = langs(straat, -17),
        c = naastWeg(q, 5);
      for (let i = 0; i < 5; i++) {
        const p: Punt = [c[0] + R(-2, 2), c[1] + R(-2, 2)];
        if (vrij(...p, 0.4))
          loos.push({ g: mens(p, true), tekst: 'Dat zijn bewoners. Zij staan veilig.', zichtbaar: true });
      }
    }
  } else if (d.soort === 'buiten') {
    const op =
        o.m === 'container'
          ? plaats(straat.x, straat.z, 5, 9, (x, z) => (naarWeg(x, z)?.af ?? 9) > 3.6, 1.6)
          : plaats(
              straat.x,
              straat.z,
              9,
              34,
              (x, z) => (naarWeg(x, z, wegen)?.af ?? 9) > 7 && vrij(x, z, 5) && open(x, z),
              3,
            ),
      breed = o.m === 'container' ? 2.2 : o.m === 'natuur' ? 6.4 : 4.6,
      p = V(op[0], 0.1, op[1]);
    if (o.m === 'container') w.doos(2.4, 1.3, 1.5, '#2f3a40', p.x, 0, p.z, 0.6).rotation.y = r() * 3;
    else if (o.m === 'vreugdevuur')
      for (let i = 0; i < 22; i++) {
        const b = w.doos(
          R(1.4, 2.6),
          0.14,
          0.9,
          kies(['#6a4f38', '#3b2c20', '#7d6247'])!,
          p.x + R(-1.6, 1.6),
          R(0, 1.6),
          p.z + R(-1.6, 1.6),
          0.7,
        );
        b.rotation.set(R(-0.5, 0.5), r() * 3, R(-0.5, 0.5));
      }
    const vlek = (x: number, z: number, m: number, mat: T.Material): void => {
      const q = w.overdag(new T.Mesh(new T.PlaneGeometry(m, m), mat));
      q.rotation.x = -Math.PI / 2;
      q.position.set(x, 0.07, z);
      q.renderOrder = 1;
      s.add(q);
    };
    vlek(p.x, p.z, breed * 2.3, brandplek());
    if (o.m === 'natuur')
      for (let i = 0; i < 4; i++) {
        const a = Math.atan2(wind.x, wind.z) + (i - 1.5) * 0.5,
          x = p.x + Math.sin(a) * 6.4,
          z = p.z + Math.cos(a) * 6.4;
        if (vrij(x, z)) {
          vlek(x, z, 7, brandplek());
          w.wolk(60, 'vlam', { van: V(x, 0.3, z), breed: new T.Vector2(3.4, 2.4), wind });
        }
      }
    vuur(p, breed, o.m === 'container' ? 90 : 150);
    hart = op;
    hoek = Math.atan2(straat.x - op[0], straat.z - op[1]);
    const n = Math.atan2(wind.x, wind.z),
      sta = plaats((op[0] * 2 + straat.x) / 3, (op[1] * 2 + straat.z) / 3, 0, 4, undefined, 0.7);
    ploeg[0].position.set(sta[0], 0, sta[1]);
    ploeg[0].userData.houding = 'slang';
    ploeg[0].userData.kijk = op;
    const stroom = w.wolk(150, 'water', {
      van: V(sta[0], 1.4, sta[1]),
      naar: p.clone().add(V(0, 0.8, 0)),
      boog: 1.8,
      aan: 0,
    });
    pas(() => {
      stroom.aan.value = 1;
    });
    for (const id of d.wat) {
      if (id === 'smeult') {
        const [x, z] = plaats(
            op[0],
            op[1],
            breed + 7,
            breed + 16,
            (a, c) => (a - op[0]) * wind.x + (c - op[1]) * wind.z < 4,
            2,
          ),
          i = w.heet(x, 0, z, 2.1, 0.55),
          q = plaats(x, z, 6, 9, undefined, 0.7),
          u = w.wolk(100, 'water', { van: V(q[0], 1.4, q[1]), naar: V(x, 0.2, z), boog: 1.6, aan: 0 });
        vlek(
          x,
          z,
          4,
          new T.MeshStandardMaterial({ map: roet(0.6), transparent: true, roughness: 1, depthWrite: false }),
        );
        doelen.push({
          id,
          p: V(x, 0.2, z),
          doe: () => {
            const m = ploeg[1],
              l = pad([m.position.x, m.position.z], q);
            m.userData.weg = l;
            m.userData.houding = 'slang';
            m.userData.kijk = [x, z];
            koel(i, u, 1.5 + l.length * 1.6);
          },
        });
      }
      if (id === 'rook') {
        const x0 = op[0] + Math.sin(n) * (breed + 7),
          z0 = op[1] + Math.cos(n) * (breed + 7),
          [x, z] = plaats(x0, z0, 0, 5, undefined, 0.8),
          m = w.mens(x, z, '#39506b', '#2b211a', { burger: true });
        m.rotation.y = r() * 6;
        doelen.push({
          id,
          p: V(x, 1, z),
          doe: () => {
            naar(ploeg[2], [x + 1, z + 0.6]);
            naar(ploeg[3], [x - 1, z + 0.4]);
            ploeg[2].userData.kijk = ploeg[3].userData.kijk = [x, z];
          },
        });
      }
    }
  } else if (d.soort === 'weg') {
    const lak = ['#8c1f1f', '#c9cdd0', '#27405e', '#4a5157', '#5d7a93'],
      n = o.m === 'ketting' ? 5 : o.m === 'motor' ? 1 : 2;
    let heetst: T.Vector3 | null = null;
    for (let i = 0; i < n; i++) {
      const q = langs(straat, -i * 5.4 - (i > 2 ? 3 : 0)),
        [x, z] = naastWeg(q, R(-1.4, 1.4));
      w.auto(x, z, q.hoek + R(-0.9, 0.9), lak[(i + Math.floor(d.zaad)) % 5], { warm: true });
      if (i === n - 1) heetst = V(x, 0.9, z);
    }
    if (o.m === 'kantelwagen') {
      const q = langs(straat, 7);
      w.vracht('vracht', q.x, 1.25, q.z, q.hoek + 0.35, '#e6e8ea', Math.PI / 2);
    }
    if (o.m === 'bus') {
      const q = langs(straat, 9);
      w.vracht('stadsbus', q.x, 0, q.z, q.hoek + 0.2, '#3a7d44');
    }
    if (o.m === 'motor') {
      const q = langs(straat, 5);
      w.vracht('motor', q.x, 0.22, q.z, q.hoek + 1, '#1d2125', 1.35);
    }
    for (let i = 0; i < 26; i++) {
      const q = langs(straat, R(-14, 10)),
        [x, z] = naastWeg(q, R(-3, 3));
      w.doos(R(0.08, 0.35), 0.05, R(0.08, 0.3), kies(['#d9dde0', '#1c2125', '#8c1f1f'])!, x, 0, z, 0.2);
    }
    hart = [straat.x, straat.z];
    for (const id of d.wat) {
      if (id === 'berm') {
        const kant = r() < 0.5 ? 1 : -1;
        let p: Punt = [0, 0];
        for (let i = 0; i < 40; i++) {
          const q = langs(straat, R(-24, 14));
          p = naastWeg(q, (i < 20 ? kant : -kant) * R(9, 17));
          if (vrij(...p, 1.2) && (naarWeg(p[0], p[1])?.af ?? 9) > 6) break;
        }
        const m = w.mens(p[0], p[1], '#39414a', '#5b4636', { burger: true, houding: 'lig' });
        m.rotation.set(0, r() * 6, Math.PI / 2);
        m.position.y = 0.3;
        const v = V(-1, 0, 0).applyAxisAngle(V(0, 1, 0), m.rotation.y);
        doelen.push({
          id,
          p: V(p[0] + v.x * 0.7, 0.5, p[1] + v.z * 0.7),
          doe: () => {
            naar(ploeg[0], [p[0] + 0.9, p[1] + 1.1], p);
            naar(ploeg[1], [p[0] - 1.3, p[1] + 0.6], p);
          },
        });
      }
      if (id === 'motor' && heetst) {
        const p = heetst.clone(),
          i = w.heet(p.x, p.y, p.z, 1.7, 0.45);
        doelen.push({
          id,
          p,
          doe: () => {
            const m = ploeg[2];
            naar(m, [p.x + 2.2, p.z + 1.4]);
            w.stappen.push((dt) => {
              if (!m.userData.weg.length) w.graad.value[i] = Math.max(0.05, w.graad.value[i] - dt * 0.05);
            });
          },
        });
      }
    }
  } else {
    /* Zoeken: eerst een spoor langs de weg, verderop zit iemand. */
    const spoorweg = naarWeg(0, 0) ?? straat,
      sp = langs(spoorweg, (r() < 0.5 ? 1 : -1) * R(15, 30)),
      kant = r() < 0.5 ? 1 : -1,
      s0 = naastWeg(sp, kant * 3.9),
      spoor: Punt = vrij(...s0, 0.5)
        ? s0
        : vrij(...naastWeg(sp, -kant * 3.9), 0.5)
          ? naastWeg(sp, -kant * 3.9)
          : naastWeg(sp, kant * 2.4),
      muurAf = (x: number, z: number): number =>
        Math.min(
          ...vak.map((v) => (x > v.a - 9 && x < v.c + 9 && z > v.b - 9 && z < v.e + 9 ? rand(v.q.p, x, z) : 9)),
          9,
        );
    const zit = plaats(
      spoor[0],
      spoor[1],
      26,
      56,
      (x, z) => Math.hypot(x, z) > 24 && (naarWeg(x, z, wegen)?.af ?? 20) > 8 && muurAf(x, z) > 1.4 && muurAf(x, z) < 7,
      1.2,
    );
    for (const id of d.wat) {
      if (id === 'rollator' || id === 'step' || id === 'tas') {
        const g = new T.Group(),
          l = { roughness: 0.4 };
        if (id === 'tas') {
          w.doos(0.7, 0.4, 0.42, '#2f5d8a', 0, 0, 0, 0.17, g);
          w.doos(0.5, 0.1, 0.06, '#16191c', 0, 0.42, 0, 0.17, g);
        } else if (id === 'step') {
          w.doos(0.14, 0.06, 0.8, '#d94f8a', 0, 0.06, 0, 0.17, g, l);
          w.doos(0.05, 0.05, 0.8, '#d9dde0', 0, 0.06, 0.75, 0.17, g, l);
          w.doos(0.5, 0.05, 0.05, '#16191c', 0, 0.06, 1.12, 0.17, g);
        } else {
          const kl = '#a32632';
          w.doos(0.5, 0.1, 0.36, '#2a2f34', 0, 0.55, 0, 0.16, g);
          w.doos(0.46, 0.22, 0.3, '#c8ccd0', 0, 0.3, 0.02, 0.16, g, l);
          for (const q of [-0.29, 0.29]) {
            w.doos(0.05, 0.9, 0.05, kl, q, 0.05, -0.26, 0.16, g, l);
            w.doos(0.05, 0.62, 0.05, kl, q, 0.05, 0.28, 0.16, g, l);
            w.doos(0.05, 0.05, 0.6, kl, q, 0.6, 0, 0.16, g, l);
            w.doos(0.05, 0.05, 0.3, '#16191c', q, 0.93, -0.34, 0.16, g);
          }
        }
        g.position.set(spoor[0], 0, spoor[1]);
        g.rotation.y = r() * 6;
        g.scale.setScalar(1.3);
        s.add(g);
        doelen.push({
          id,
          p: V(spoor[0], 0.6, spoor[1]),
          doe: () => {
            naar(ploeg[0], [spoor[0] + 1.3, spoor[1] + 0.6]);
            naar(ploeg[1], [spoor[0] - 1.2, spoor[1] + 0.8]);
          },
        });
      } else {
        const m = w.mens(
            zit[0],
            zit[1],
            id === 'kind' ? '#b8553f' : id === 'verstopt' ? '#1d2125' : '#2d3640',
            id === 'zit' ? '#8a7a68' : '#5b4636',
            { burger: true, houding: 'zit', kind: id === 'kind' },
          ),
          q = id === 'kind' ? 0.72 : 1.12,
          hk = r() * 6;
        if (mensenKlaar()) m.rotation.y = hk;
        else {
          m.scale.set(q, q * 0.72, q);
          m.rotation.set(0.05, hk, 0.12);
          const been = new T.Mesh(
            new T.CapsuleGeometry(0.15, 0.7, 4, 8),
            new T.MeshStandardMaterial({ color: '#232a31' }),
          );
          been.rotation.x = Math.PI / 2;
          been.position.set(0.05, 0.2, 0.6);
          w.zet(been, 0.7, m);
        }
        doelen.push({
          id,
          p: V(zit[0], 0.8, zit[1]),
          doe: () => {
            naar(ploeg[0], [zit[0] + 1, zit[1] + 0.6], zit);
            naar(ploeg[1], [zit[0] - 1.3, zit[1] + 0.5]);
            naar(ploeg[2], [zit[0], zit[1] + 1.8]);
            ploeg[1].userData.kijk = ploeg[2].userData.kijk = zit;
          },
        });
      }
    }
    const p = naarWeg(-spoor[0], -spoor[1]) ?? spoorweg,
      warm = naastWeg(p, 2.2);
    loos.push({
      g: w.auto(warm[0], warm[1], p.hoek, '#7d868d', { warm: true }),
      tekst: 'Deze auto is net geparkeerd. De motor is nog warm.',
    });
    const dier = (kat: boolean): { g: T.Group; beweeg: (dt: number, loopt: boolean) => void } => {
      const g = new T.Group(),
        vacht = new T.MeshStandardMaterial({ color: kat ? '#34302d' : '#9a6534' }),
        donker = new T.MeshStandardMaterial({ color: kat ? '#211e1d' : '#38251b' }),
        neus = new T.MeshStandardMaterial({ color: '#181719' });
      const bol = (
        ouder: T.Group,
        mat: T.MeshStandardMaterial,
        x: number,
        y: number,
        z: number,
        bx: number,
        by: number,
        bz: number,
      ): T.Mesh => {
        const m = new T.Mesh(new T.SphereGeometry(1, 10, 8), mat);
        m.position.set(x, y, z);
        m.scale.set(bx, by, bz);
        m.castShadow = m.receiveShadow = true;
        w.zet(m, 0.85, ouder);
        return m;
      };
      bol(g, vacht, 0, 0.43, 0, 0.16, 0.19, 0.38);
      bol(g, donker, 0, 0.51, -0.02, 0.145, 0.135, 0.3);
      bol(g, vacht, 0, 0.49, 0.25, 0.16, 0.21, 0.18);
      bol(g, vacht, 0, 0.68, 0.37, 0.135, 0.14, 0.15);
      bol(g, donker, 0, 0.64, 0.49, 0.1, 0.08, kat ? 0.065 : 0.15);
      bol(g, neus, 0, 0.67, kat ? 0.55 : 0.62, 0.055, 0.035, 0.035);
      const poten: T.Group[] = [];
      for (const kant of [-1, 1]) {
        bol(g, neus, kant * 0.1, 0.72, 0.45, 0.023, 0.024, 0.022);
        const oor = new T.Mesh(new T.ConeGeometry(0.085, 0.2, 6), donker);
        oor.position.set(kant * 0.115, kat ? 0.82 : 0.72, 0.31);
        oor.rotation.z = kant * (kat ? -0.18 : -2.35);
        w.zet(oor, 0.75, g);
        for (const z of [-0.24, 0.24]) {
          const poot = new T.Group();
          poot.position.set(kant * 0.11, 0.4, z);
          g.add(poot);
          bol(poot, vacht, 0, -0.12, 0, 0.065, 0.15, 0.07);
          bol(poot, donker, 0, -0.29, 0.015, 0.047, 0.13, 0.05);
          bol(poot, donker, 0, -0.37, 0.055, 0.065, 0.04, 0.095);
          poten.push(poot);
        }
      }
      const staart = new T.Group();
      staart.position.set(0, 0.45, -0.32);
      g.add(staart);
      const boog = new T.CatmullRomCurve3([
        new T.Vector3(0, 0, 0),
        new T.Vector3(0, 0.03, -0.15),
        new T.Vector3(0, kat ? 0.34 : 0.13, -0.31),
        new T.Vector3(0, kat ? 0.48 : 0.24, -0.36),
      ]);
      w.zet(new T.Mesh(new T.TubeGeometry(boog, 8, 0.036, 6, false), donker), 0.72, staart);
      if (kat) g.scale.setScalar(0.52);
      s.add(g);
      let tijd = 0;
      return {
        g,
        beweeg: (dt, loopt) => {
          tijd += dt;
          poten.forEach((poot, i) => {
            poot.rotation.x = loopt ? Math.sin(tijd * 12 + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.46 : 0;
          });
          staart.rotation.y = Math.sin(tijd * (loopt ? 5 : 2)) * 0.42;
        },
      };
    };
    const buur = mens(naastWeg(langs(spoorweg, -34), 3), true),
      hond = dier(false),
      lus = [-34, -12, 10, 32, 10, -12].map((m) => naastWeg(langs(spoorweg, m), 3));
    hond.g.position.copy(buur.position);
    hond.g.position.x -= 0.9;
    hond.g.position.z += 0.9;
    w.stappen.push((dt) => {
      if (!buur.userData.weg.length) buur.userData.weg.push(...lus.map((q) => [...q] as Punt));
      const dx = buur.position.x - 0.9 - hond.g.position.x,
        dz = buur.position.z + 0.9 - hond.g.position.z,
        k = Math.min(1, dt * 3),
        loopt = Math.hypot(dx, dz) > 0.04;
      hond.g.position.x += dx * k;
      hond.g.position.z += dz * k;
      if (loopt) {
        const hoek = Math.atan2(dx, dz) - hond.g.rotation.y;
        hond.g.rotation.y += Math.atan2(Math.sin(hoek), Math.cos(hoek)) * k;
      }
      hond.beweeg(dt, loopt);
    });
    for (const g of [buur, hond.g]) loos.push({ g, tekst: 'Dat is iemand die zijn hond uitlaat.' });
    const kat = dier(true),
      kp = plaats(0, 0, 14, 50, (x, z) => Math.hypot(x - zit[0], z - zit[1]) > 14, 0.6);
    kat.g.position.set(kp[0], 0, kp[1]);
    w.stappen.push((dt) => kat.beweeg(dt, false));
    loos.push({ g: kat.g, tekst: 'Dat is een kat. Zoek verder.' });
  }

  /* Wat er bij elk soort incident bij kan komen. */
  const bezet = (x: number, z: number): boolean => doelen.some((q) => Math.hypot(q.p.x - x, q.p.z - z) < 9),
    los = (van: number, tot: number, bijWeg: boolean, m = 1.2): Punt =>
      plaats(
        hart[0],
        hart[1],
        van,
        tot,
        (x, z) => !bezet(x, z) && open(x, z) && (naarWeg(x, z, wegen)?.af ?? 9) > 3.4 === !bijWeg,
        m,
      ),
    eropaf = (p: Punt, n = 2): (() => void) => {
      const m = ploeg[2 + (doelen.length % 2)] ?? ploeg[0];
      return () => naar(m, [p[0] + n * 0.7, p[1] + n * 0.6]);
    };
  for (const id of d.wat) {
    if (doelen.some((q) => q.id === id)) continue;
    if (id === 'zwaait' || id === 'getuige' || id === 'dwaalt') {
      const p = id === 'dwaalt' ? los(22, 40, false) : id === 'getuige' ? los(16, 38, true) : los(13, 26, false),
        m = w.mens(p[0], p[1], id === 'dwaalt' ? '#6a3440' : '#c9a23a', '#3b2c20', {
          burger: true,
          houding: id === 'dwaalt' ? 'zit' : 'wijs',
        });
      if (id === 'dwaalt') m.rotation.y = r() * 6;
      else m.userData.kijk = hart;
      doelen.push({ id, p: V(p[0], id === 'dwaalt' ? 0.8 : 1.2, p[1]), doe: eropaf(p) });
    } else if (id === 'kijkers') {
      const p = los(8, 17, true),
        l: Mens[] = [];
      for (let i = 0; i < 4; i++) {
        const q: Punt = [p[0] + R(-1.5, 1.5), p[1] + R(-1.5, 1.5)];
        if (!i || vrij(...q, 0.4)) l.push(mens(i ? q : p, true));
      }
      for (const m of l) m.userData.kijk = hart;
      const weg: Punt = [p[0] + (p[0] - hart[0]) * 0.9, p[1] + (p[1] - hart[1]) * 0.9],
        komt = eropaf(p);
      doelen.push({
        id,
        p: V(p[0], 1, p[1]),
        doe: () => {
          komt();
          for (const m of l) naar(m, [weg[0] + R(-1.5, 1.5), weg[1] + R(-1.5, 1.5)]);
        },
      });
    } else if (id === 'wagen') {
      const q = langs(straat, (r() < 0.5 ? 1 : -1) * R(24, 32));
      w.auto(q.x, q.z, q.hoek + R(0.5, 0.9), '#d6b22c');
      doelen.push({ id, p: V(q.x, 1, q.z), doe: eropaf([q.x, q.z], 3) });
    } else if (id === 'lek') {
      const q = langs(straat, R(3, 9)),
        [x, z] = naastWeg(q, R(-1, 1)),
        plas = w.overdag(
          new T.Mesh(
            new T.CircleGeometry(1.1, 28),
            new T.MeshStandardMaterial({
              color: '#17131f',
              roughness: 0.08,
              metalness: 0.5,
              transparent: true,
              opacity: 0.86,
              depthWrite: false,
            }),
          ),
        );
      plas.rotation.x = -Math.PI / 2;
      plas.scale.set(1.5, 0.8, 1);
      plas.position.set(x, 0.09, z);
      plas.renderOrder = 2;
      s.add(plas);
      doelen.push({ id, p: V(x, 0.2, z), doe: eropaf([x, z]) });
    } else if (id === 'jas' || id === 'fiets' || id === 'jerrycan') {
      const p = id === 'jerrycan' ? los(12, 26, false, 0.6) : los(12, 38, r() < 0.5, 0.6),
        g = new T.Group(),
        l = { roughness: 0.5 };
      if (id === 'jas') {
        w.doos(0.75, 0.1, 0.85, '#2f7d5a', 0, 0.02, 0, 0.17, g);
        w.doos(0.3, 0.09, 0.8, '#2f7d5a', 0.52, 0.02, 0.1, 0.17, g).rotation.y = 0.5;
        w.doos(0.3, 0.09, 0.8, '#286b4d', -0.52, 0.02, 0.1, 0.17, g).rotation.y = -0.7;
      } else if (id === 'jerrycan') {
        w.doos(0.42, 0.55, 0.24, '#c3261f', 0, 0.02, 0, 0.17, g, l);
        w.doos(0.24, 0.07, 0.07, '#8f1a15', 0, 0.62, 0, 0.17, g, l);
      } else {
        for (const x of [-0.55, 0.55]) {
          const wiel = new T.Mesh(
            new T.TorusGeometry(0.34, 0.035, 8, 26),
            new T.MeshStandardMaterial({ color: '#16191c', roughness: 0.7 }),
          );
          wiel.rotation.x = Math.PI / 2;
          wiel.position.set(x, 0.08, 0);
          w.zet(wiel, 0.17, g);
        }
        w.doos(1, 0.06, 0.06, '#2670d8', 0, 0.07, -0.18, 0.17, g, l);
        w.doos(0.06, 0.06, 0.6, '#2670d8', 0.36, 0.07, -0.22, 0.17, g, l);
        w.doos(0.06, 0.06, 0.6, '#2670d8', -0.2, 0.07, -0.22, 0.17, g, l);
      }
      g.position.set(p[0], 0, p[1]);
      g.rotation.y = r() * 6;
      g.scale.setScalar(1.3);
      s.add(g);
      doelen.push({ id, p: V(p[0], 0.4, p[1]), doe: eropaf(p, 1.6) });
    }
  }

  for (const m of ploeg) m.userData.kijk ??= hart;
  for (const l of loos)
    if (l.tekst.startsWith('Dat zijn bewoners')) {
      (l.g as Mens).userData.kijk = hart;
      if (l.g.id % 3 === 0) (l.g as Mens).userData.houding = 'armenover';
      else if (l.g.id % 3 === 1) (l.g as Mens).userData.houding = 'wijs';
    }

  /* Straatlantaarns en straatnamen op de echte wegen. */
  if (o.nacht) {
    const al: Punt[] = [];
    for (const g of rij) {
      let l = 0;
      for (let i = 0; i + 3 < g.p.length; i += 2) l += Math.hypot(g.p[i + 2] - g.p[i], g.p[i + 3] - g.p[i + 1]);
      const q0: OpWeg = { x: g.p[0], z: g.p[1], hoek: 0, af: 0, weg: g, op: 0 };
      for (let m = 8; m < l && al.length < 26; m += 24) {
        const q = langs(q0, m),
          [x, z] = naastWeg(q, (al.length % 2 ? 1 : -1) * 3.6);
        if (!vrij(x, z, 0.4) || al.some((a) => Math.hypot(a[0] - x, a[1] - z) < 16)) continue;
        al.push([x, z]);
        w.doos(0.12, 5, 0.12, '#4a5259', x, 0, z, 0.18);
        w.doos(0.7, 0.12, 0.3, '#d9d2b8', x, 5, z, 0.4, s, { emissive: '#ffdf9a', emissiveIntensity: 2.4 });
        w.gloed(x, 0.12, z, 12, '#ffbe74', 0.26);
      }
    }
  }
  const namen: Toneel['namen'] = [];
  for (const g of wegen)
    if (g.n)
      for (let i = 0; i + 3 < g.p.length; i += 2) {
        const x = (g.p[i] + g.p[i + 2]) / 2,
          z = (g.p[i + 1] + g.p[i + 3]) / 2;
        if (
          Math.max(Math.abs(x), Math.abs(z)) < DICHT / 2 &&
          namen.length < 14 &&
          !namen.some((q) => q.tekst === g.n && Math.hypot(q.p.x - x, q.p.z - z) < 48)
        )
          namen.push({ p: V(x, 0.2, z), tekst: g.n });
      }
  if (plek.data.bomen?.length) {
    const b = dobbel(9),
      l: [number, number, number][] = [];
    for (let i = 0; i + 1 < plek.data.bomen.length && l.length < 90; i += 2) {
      const [x, z] = [plek.data.bomen[i], plek.data.bomen[i + 1]];
      if (Math.max(Math.abs(x), Math.abs(z)) < DICHT / 2 && vrij(x, z, 0.8) && Math.hypot(x - hart[0], z - hart[1]) > 5)
        l.push([x, z, 6 + b() * 5]);
    }
    if (l.length) bomen(w, b, l);
  }
  for (const q of doelen) {
    const f = q.doe;
    q.doe = () => pas(f);
  }
  const lamp = new T.SpotLight('#eaf2ff', 0, 150, 0.17, 0.55, 1.4);
  s.add(lamp, lamp.target);
  s.updateMatrixWorld(true);
  const x = (hart[0] * 2 + straat.x) / 3,
    z = (hart[1] * 2 + straat.z) / 3;
  return {
    w,
    doelen: d.wat.flatMap((id) => doelen.filter((q) => q.id === id)),
    loos,
    eigen: ploeg.map((g) => ({ g, tekst: 'Dat zijn je eigen eenheden.' })),
    lamp,
    namen,
    wagens,
    begin: { x, z, h: d.soort === 'zoek' ? 54 : 46, hoek, kantel: d.soort === 'zoek' ? 0.36 : 0.6 },
  };
}
