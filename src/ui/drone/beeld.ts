import { type Uitvoering } from '../../spel/uitvoering';
import { html, render, svg } from 'lit-html';
import * as T from 'three';
import { VONDST, type Drone } from '../../spel/drone';
import type { Rol } from '../../spel/eenheden';
import { DICHT } from '../../spel/rd';
import { ic } from '../icons';
import { duurTekst } from '../staat';
import { laadMensen } from './mens';
import { laadPlek } from './plek';
import { laadDienst, spiegeling } from './wagens';
import { laadAutos } from './autos';
import { bouwToneel, schuur, type Doel, type Los, type Toneel } from './toneel';
import { MAAT, STIL } from './wereld';

/** Wat het dronebeeld van het spel nodig heeft. */
export interface Bron {
  /** het beeld komt van de politiehelikopter: die hangt hoog en zoomt in */ heli: boolean;
  adres: (wat: string) => string;
  m: string;
  waar: string;
  nacht: boolean;
  wind: number;
  /** de drone zoals hij nu in het spel staat, of niets als het incident dicht is */ drone: () => Drone | undefined;
  /** seconden tot de eenheden het zelf doen */ rest: () => number;
  tijd: () => number;
  eenheid: () => string;
  wagens: () => { id: string; rol: Rol; type?: Uitvoering }[];
  porto: () => { wie: string; jij: boolean; tekst: string }[];
  stuur: (wat: 'kijk' | 'vlieg' | 'meld' | 'stuk', x?: string) => void;
  dicht: () => void;
  /** er belt iemand terwijl je vliegt */ belt: () => { tekst: string; doe: () => void } | null;
}
export interface Beeld {
  ververs: () => void;
  stop: () => void;
}
const klem = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x)),
  GRENS = DICHT / 2 - 14;
const knopje = (d: unknown) =>
  svg`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

export function openBeeld(el: HTMLElement, o: Bron): Beeld {
  const wie = o.heli ? 'helikopter' : 'drone',
    dichter = o.heli ? 'Zoom in' : 'Vlieg lager',
    /** hoger kan niet; de helikopter ziet een groter gebied */ TOP = o.heli ? 125 : 95;
  let weg = false,
    t: Toneel | null = null,
    gl: T.WebGLRenderer | null = null,
    warm = false,
    licht = false,
    doel: Doel | null = null,
    tekst = '',
    knoppen: 'doel' | 'klaar' | '' = '',
    uitTot = 0,
    laden = 0,
    fout = '',
    gemeld = 0,
    dagen = o.nacht;
  const gedaan = new Set<string>();
  let stand: Drone['stand'] | '' = '';
  const v = { x: 0, z: 0, h: 60, hoek: 0, kantel: 0.5 },
    g = { ...v },
    cam = new T.PerspectiveCamera(38, 1, 1.5, 560),
    vol = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const vind = <E extends Element>(q: string): E => el.querySelector<E>(q)!,
    actief = (): void => {
      const nu = performance.now();
      if (nu - gemeld > 9000) {
        gemeld = nu;
        o.stuur('vlieg');
      }
    };
  const zetBeeld = (x: boolean): void => {
      warm = x;
      t?.w.zetBeeld(x);
      na.uniforms.warm.value = x ? 1 : 0;
      actief();
      teken_();
    },
    zeg = (x: string): void => {
      doel = null;
      tekst = x;
      knoppen = '';
      uitTot = performance.now() + 2800;
      teken_();
    };
  const geef = (): void => {
    if (!doel) return;
    const d = doel;
    doel = null;
    tekst = '';
    knoppen = '';
    o.stuur('meld', d.id);
    ververs();
  };
  /** Alles om het beeld heen. */
  function teken_(): void {
    if (weg) return;
    const d = o.drone(),
      n = d?.gezien.length ?? 0,
      tot = d?.wat.length ?? 0,
      rest = o.rest(),
      bezig = d?.stand === 'wacht' || d?.stand === 'kijkt',
      b = o.belt();
    render(
      html`<header class="dkop"><button class="knop" @click=${o.dicht}>${ic.terug} Terug</button><b>${o.heli ? 'Politiehelikopter' : 'Drone'}<span> boven ${o.waar}</span></b>${b ? html`<button class="knop groen" @click=${b.doe}>${ic.bel} ${b.tekst}</button>` : ''}</header>
      <main class="dvlak"><section class="dbeeld" tabindex="0" aria-label="Livebeeld van de ${wie}"><canvas role="img" aria-label="Beeld van bovenaf op het incident"></canvas>
        <div class="dhud"><div><b class="dlive">${o.waar}</b><span class="dhoog"></span></div><div><b class="daccu"></b><span>Wind ${Math.round(o.wind)} km/u</span></div></div>
        <svg class="dkruis" viewBox="0 0 44 44" fill="none" stroke="#fff" stroke-width="1.6" aria-hidden="true"><path d="M2 12V2h10M32 2h10v10M42 32v10H32M12 42H2V32M22 17v10M17 22h10"/></svg><div class="dmerken"></div>
        <div class="dknoppen"><button aria-label=${o.heli ? 'Inzoomen' : 'Lager vliegen'} @click=${() => hoog(0.75)}>${knopje(svg`<path d="M12 4v16M4 12h16"/>`)}</button><button aria-label=${o.heli ? 'Uitzoomen' : 'Hoger vliegen'} @click=${() => hoog(1.33)}>${knopje(svg`<path d="M4 12h16"/>`)}</button><button aria-label="Kwartslag draaien" @click=${() => {
          g.hoek += Math.PI / 4;
          actief();
        }}>${knopje(svg`<path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5"/>`)}</button><button aria-label="Camera kantelen" @click=${() => {
          g.kantel = g.kantel > 0.7 ? 0.02 : g.kantel < 0.2 ? 0.42 : 0.86;
          actief();
        }}>${knopje(svg`<path d="M4 20 20 8M4 20h16M13 20a9 9 0 0 0-2-5"/>`)}</button></div>
        <div class="dkaart" role="status" ?hidden=${!tekst}><p>${tekst}</p>${
          knoppen === 'doel'
            ? html`<div><button class="knop groen" @click=${geef}>Geef door aan ${o.eenheid()}</button><button class="knop" @click=${() => {
                doel = null;
                tekst = '';
                knoppen = '';
                teken_();
              }}>Niet nu</button></div>`
            : knoppen === 'klaar'
              ? html`<div><button class="knop groen" @click=${o.dicht}>Terug naar het spel</button><button class="knop" @click=${() => {
                  tekst = '';
                  knoppen = '';
                  teken_();
                }}>Verder kijken</button></div>`
              : ''
        }</div>
        ${t ? '' : html`<div class="dwacht">${fout ? html`<strong>${fout}</strong><button class="knop" @click=${o.dicht}>Terug naar het spel</button>` : html`<strong>De ${wie} ${o.heli ? 'zoekt boven' : 'vliegt naar'} ${o.waar}</strong><progress max="1" .value=${laden}></progress>`}</div>`}</section>
      <aside class="dzij"><div class="dstand"><button class="knop ${warm ? '' : 'aan'}" aria-pressed=${!warm} @click=${() => zetBeeld(false)}>Kleur</button><button class="knop ${warm ? 'aan' : ''}" aria-pressed=${warm} @click=${() => zetBeeld(true)}>Warmte</button>${
        dagen
          ? html`<button class="knop ${licht ? 'aan' : ''}" aria-pressed=${licht} @click=${() => {
              licht = !licht;
              actief();
              teken_();
            }}>Zoeklicht</button>`
          : ''
      }</div>
        <p class="dtijd ${bezig && !fout && rest < 20 ? 'haast' : ''}">${bezig && !fout ? html`<b>${duurTekst(Math.ceil(rest))}</b><span>${o.heli ? 'Zoek mee en geef door wat je ziet, anders zoeken zij zelf verder' : d!.procent ? `Doe iets met de drone, anders doen zij het zelf en duurt het ${d!.procent}% langer` : 'Doe iets met de drone, anders doen zij het zelf'}</span>` : html`<span>${!d ? 'Dit incident is klaar.' : d.stand === 'af' ? 'Alles is doorgegeven.' : 'Je eenheden doen het nu zelf.'}</span>`}</p>
        <h2>Porto<span>${n} van ${tot} gevonden</span></h2><div class="dporto" aria-live="polite">${o.porto().map((p) => html`<p class=${p.jij ? 'jij' : ''}><b>${p.wie}</b>${p.tekst}</p>`)}</div>
        <p class="dvoet">Luchtfoto: <a href="https://www.beeldmateriaal.nl" target="_blank" rel="noopener noreferrer">Beeldmateriaal.nl</a> via PDOK. Gebouwen: ${t && bron === 'geschat' ? 'BAG' : html`<a href="https://3dbag.nl" target="_blank" rel="noopener noreferrer">3DBAG</a>`}. Beide bewerkt. De straat is echt, wat er gebeurt is verzonnen.</p></aside></main>`,
      el,
    );
  }
  let bron = '';
  let merkt = '-';
  const merken = (): void => {
    if (!t) return;
    const d = o.drone(),
      l = t.doelen.filter((x) => x === doel || d?.gezien.includes(x.id)),
      wat = l.map((x) => `${x.id}${d?.gezien.includes(x.id) ? '+' : ''}`).join();
    if (wat === merkt) return;
    merkt = wat;
    vind('.dmerken').replaceChildren(
      ...l.map((x) => {
        const m = document.createElement('i');
        m.className = `dmerk ${d?.gezien.includes(x.id) ? 'klaar' : ''}`;
        m.dataset.p = String(t!.doelen.indexOf(x));
        return m;
      }),
      ...t.namen.map((x, i) => {
        const m = document.createElement('i');
        m.className = 'dstraat';
        m.hidden = true;
        m.textContent = x.tekst;
        m.dataset.n = String(i);
        return m;
      }),
    );
  };

  /* Laatste stap: gewoon beeld krijgt wat ruis van een camera, warmtebeeld een kleurenschaal. */
  const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }),
    na = new T.ShaderMaterial({
      depthTest: false,
      uniforms: {
        b: { value: rt.texture },
        warm: { value: 0 },
        t: { value: 0 },
        m: { value: new T.Vector2() },
        nacht: { value: o.nacht ? 1 : 0 },
      },
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `varying vec2 u;uniform sampler2D b;uniform float warm,t,nacht;uniform vec2 m;float r(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t)*43758.5);}
vec3 kl(float v){v=clamp(v,0.,1.);vec3 c=mix(vec3(.02,.012,.07),vec3(.13,.05,.33),smoothstep(0.,.27,v));c=mix(c,vec3(.52,.11,.42),smoothstep(.27,.5,v));c=mix(c,vec3(.93,.36,.15),smoothstep(.5,.7,v));c=mix(c,vec3(1.,.74,.2),smoothstep(.7,.86,v));return mix(c,vec3(1.,.98,.88),smoothstep(.86,1.,v));}
vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){float rand=smoothstep(1.05,.35,length(u-.5)*1.25);if(warm>.5){vec2 q=m/2.2,p=(floor(u*q)+.5)/q,e=1./q;float v=texture2D(b,p).r*.4+(texture2D(b,p+vec2(e.x,0)).r+texture2D(b,p-vec2(e.x,0)).r+texture2D(b,p+vec2(0,e.y)).r+texture2D(b,p-vec2(0,e.y)).r)*.15;v+=(r(floor(u*q))-.5)*.022;gl_FragColor=vec4(kl(v),1.);return;}
vec3 c=film(texture2D(b,u).rgb*(1.+nacht*.5));c=pow(c,vec3(1./2.2));c+=(r(u*m)-.5)*(.028+nacht*.035);gl_FragColor=vec4(c*mix(.72,1.,rand),1.);}`,
    }),
    nascene = new T.Scene();
  nascene.add(new T.Mesh(new T.PlaneGeometry(2, 2), na));

  /* Vliegen: de drone gaat met wat vaart naar waar je hem heen stuurt. */
  const hoog = (f: number): void => {
      g.h = klem(g.h * f, 15, TOP);
      actief();
    },
    schuif = (dx: number, dy: number): void => {
      const m = (2 * Math.tan((cam.fov * Math.PI) / 360) * v.h) / (vlak?.clientHeight || 1),
        c = Math.cos(v.hoek),
        s = Math.sin(v.hoek);
      g.x = klem(g.x - (dx * c + dy * s) * m, -GRENS, GRENS);
      g.z = klem(g.z - (-dx * s + dy * c) * m, -GRENS, GRENS);
      actief();
    };
  teken_();
  const vlak = vind<HTMLElement>('.dbeeld'),
    vast = new Map<number, { x: number; y: number }>();
  let gesleept = 0,
    knijp = 0,
    draaide = 0;
  const paar = (): [number, number] => {
    const [a, b] = [...vast.values()];
    return [Math.hypot(a.x - b.x, a.y - b.y), Math.atan2(b.y - a.y, b.x - a.x)];
  };
  vlak.addEventListener('pointerdown', (e) => {
    if ((e.target as Element).closest('button,a,.dkaart')) return;
    vlak.setPointerCapture(e.pointerId);
    vast.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (vast.size === 1) gesleept = 0;
    else [knijp, draaide] = paar();
  });
  vlak.addEventListener('pointermove', (e) => {
    const p = vast.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x,
      dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    gesleept += Math.abs(dx) + Math.abs(dy);
    if (vast.size === 1) {
      if (gesleept > 7) schuif(dx, dy);
    } else if (vast.size === 2) {
      const [l, h] = paar();
      hoog(knijp / Math.max(20, l));
      const q = h - draaide;
      if (Math.abs(q) < 3) g.hoek += q;
      [knijp, draaide] = [l, h];
    }
  });
  const los = (e: PointerEvent): void => {
    if (vast.delete(e.pointerId) && !vast.size && gesleept < 8 && e.type === 'pointerup') tik(e.clientX, e.clientY);
  };
  vlak.addEventListener('pointerup', los);
  vlak.addEventListener('pointercancel', los);
  vlak.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      hoog(Math.exp(e.deltaY * 0.0011));
    },
    { passive: false },
  );
  const v3 = new T.Vector3(),
    scherm = (p: T.Vector3): [number, number, boolean] => {
      v3.copy(p).project(cam);
      return [((v3.x + 1) / 2) * vlak.clientWidth, ((1 - v3.y) / 2) * vlak.clientHeight, v3.z < 1];
    };
  function tik(cx: number, cy: number): void {
    if (!t) return;
    actief();
    const w = t.w,
      b = vlak.getBoundingClientRect(),
      x = cx - b.left,
      y = cy - b.top,
      ver = (p: T.Vector3): number => {
        const [a, c, z] = scherm(p);
        return z ? Math.hypot(a - x, c - y) : 1e9;
      },
      ruim = klem(30 + 700 / v.h, 38, 64),
      d = o.drone();
    const l = t.doelen
        .filter((q) => !d?.gezien.includes(q.id) && w.zie(cam.position, q.p))
        .map((q) => [ver(q.p), q] as const)
        .sort((p, q) => p[0] - q[0])[0],
      ander: Los[] = [...t.loos, ...t.eigen],
      e = ander.map((q) => [ver(q.g.position), q] as const).sort((p, q) => p[0] - q[0])[0],
      eigen = !!e && t.eigen.includes(e[1]);
    if (e && e[0] < 30 && !(l && l[0] < e[0]))
      return zeg(
        warm || e[1].zichtbaar || eigen || !o.nacht
          ? e[1].tekst
          : 'In het donker is dit niet goed te zien. Probeer warmtebeeld.',
      );
    if (!l || l[0] > ruim) return zeg('Hier zie je niets bijzonders.');
    const q = l[1],
      f = VONDST[q.id],
      verlicht = licht && Math.hypot(q.p.x - v.x, q.p.z - v.z) < v.h * 0.2,
      zicht = !o.nacht && (f.gewoon || f.koud || !['dak', 'fles', 'smeult', 'motor'].includes(q.id));
    if (f.koud && !verlicht && (warm || (o.nacht ? v.h > 34 : v.h > 60)))
      return zeg(
        warm
          ? 'Hier ligt iets kouds. Kijk eens met gewoon beeld, van dichtbij.'
          : o.nacht
            ? `Hier is iets. ${dichter} of zet het zoeklicht aan.`
            : `Hier is iets. ${dichter} om het goed te zien.`,
      );
    if (!f.koud && !warm && !verlicht && !zicht)
      return zeg(
        o.nacht
          ? 'In het donker is dit niet goed te zien. Probeer warmtebeeld.'
          : 'Dit is zo niet goed te zien. Probeer warmtebeeld.',
      );
    if (!d || d.stand === 'zelf' || d.stand === 'af') return zeg(`${f.naam}. Je eenheden weten het al.`);
    doel = q;
    tekst = `${f.naam}.`;
    knoppen = 'doel';
    uitTot = 0;
    teken_();
    merken();
  }
  const toets = new Set<string>();
  el.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if ((e.target as Element).closest?.('button,a') && (e.key === 'Enter' || e.key === ' ')) return;
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'q', 'e'].includes(k)) {
      toets.add(k);
      e.preventDefault();
    } else if (k === '+' || k === '=') hoog(0.85);
    else if (k === '-') hoog(1.18);
    else if (k === 'w') zetBeeld(!warm);
    else if (k === 'escape') o.dicht();
    else if (k === 'enter' || k === ' ') {
      const b = vlak.getBoundingClientRect();
      tik(b.left + b.width / 2, b.top + b.height / 2);
      e.preventDefault();
    }
  });
  el.addEventListener('keyup', (e) => {
    toets.delete(e.key.toLowerCase());
  });
  const leeg = (): void => toets.clear();
  addEventListener('blur', leeg);

  let scherp = 1,
    traag = 0,
    vorig = performance.now(),
    beurt = 0;
  const maat = (): void => {
      const b = vlak.clientWidth,
        h = vlak.clientHeight,
        p = Math.min(devicePixelRatio || 1, b < 700 ? 1.6 : 1.5) * scherp;
      if (!b || !h || !gl) return;
      gl.setPixelRatio(p);
      gl.setSize(b, h, false);
      rt.setSize(Math.round(b * p), Math.round(h * p));
      na.uniforms.m.value.set(b, h);
      cam.aspect = b / h;
      cam.fov = b < h ? 46 : 38;
      cam.updateProjectionMatrix();
      MAAT.value = (h * p) / Math.tan((cam.fov * Math.PI) / 360) / 2;
    },
    ro = new ResizeObserver(maat);
  ro.observe(vlak);
  function beeldje(dt: number, tijd: number): void {
    if (!t || !gl) return;
    const k = 1 - Math.exp(-dt * 3.2),
      s = dt * vlak.clientHeight * 0.55,
      w = t.w;
    if (toets.has('arrowup')) schuif(0, s);
    if (toets.has('arrowdown')) schuif(0, -s);
    if (toets.has('arrowleft')) schuif(s, 0);
    if (toets.has('arrowright')) schuif(-s, 0);
    if (toets.has('q')) g.hoek += dt;
    if (toets.has('e')) g.hoek -= dt;
    for (const q of ['x', 'z', 'h', 'hoek', 'kantel'] as const) v[q] += (g[q] - v[q]) * k;
    const z = STIL ? 0 : 0.4 + Math.min(1.4, o.wind / 30),
      wx = (Math.sin(tijd * 0.7) * 0.22 + Math.sin(tijd * 1.9) * 0.07) * z,
      wz = (Math.cos(tijd * 0.6) * 0.22 + Math.sin(tijd * 2.3) * 0.06) * z,
      uit = Math.tan(v.kantel) * v.h;
    cam.position.set(v.x + Math.sin(v.hoek) * uit + wx, v.h, v.z + Math.cos(v.hoek) * uit + wz);
    cam.up.set(-Math.sin(v.hoek), 0, -Math.cos(v.hoek));
    cam.lookAt(v.x + wx * 0.8, 0, v.z + wz * 0.8);
    cam.updateMatrixWorld();
    t.lamp.position.copy(cam.position);
    t.lamp.target.position.set(v.x, 0, v.z);
    t.lamp.target.updateMatrixWorld();
    t.lamp.intensity = licht ? 11 * v.h : 0;
    w.stap(dt);
    na.uniforms.t.value = STIL ? 0 : tijd % 10;
    gl.setRenderTarget(rt);
    gl.render(w.scene, cam);
    gl.setRenderTarget(null);
    gl.render(nascene, vol);
    beurt++;
    for (const m of vind('.dmerken').children as unknown as HTMLElement[]) {
      const p = m.dataset.n ? t.namen[Number(m.dataset.n)].p : t.doelen[Number(m.dataset.p)].p,
        [a, b, zie] = scherm(p);
      m.style.transform = `translate(${a.toFixed(1)}px,${b.toFixed(1)}px)`;
      m.hidden = !zie;
      if (beurt % 12 === 0 || !m.style.opacity)
        m.style.opacity = w.zie(cam.position, p) ? '1' : m.dataset.n ? '0' : '.35';
    }
    if (beurt % 6 === 0) {
      vind('.dhoog').textContent = o.heli
        ? `Zoom ${(TOP / v.h).toFixed(1).replace('.', ',')}x`
        : `${Math.round(v.h)} meter hoog`;
      const d = o.drone();
      vind('.daccu').textContent =
        `${o.heli ? 'Brandstof' : 'Accu'} ${Math.round(klem(100 - ((o.tijd() - (d?.op ?? o.tijd())) / (o.heli ? 5400 : 1500)) * 100, 6, 100))}%`;
    }
    if (uitTot && performance.now() > uitTot) {
      uitTot = 0;
      tekst = '';
      teken_();
      merken();
    }
  }
  function ververs(): void {
    if (weg) return;
    const d = o.drone();
    if (t) {
      t.wagens(o.wagens());
      if (d)
        for (const q of t.doelen)
          if (d.gezien.includes(q.id) && !gedaan.has(q.id)) {
            gedaan.add(q.id);
            q.doe();
          }
      const nu = d?.stand ?? '';
      if (nu !== stand) {
        if (nu === 'af' && stand) {
          tekst = `Je hebt alles gevonden. ${o.heli ? 'Je eenheden zijn nu sneller klaar.' : 'Je eenheden werken nu verder zonder tijd te verliezen.'}`;
          knoppen = 'klaar';
          uitTot = 0;
          doel = null;
        } else if ((nu === 'zelf' || !nu) && stand) {
          tekst = nu ? 'Het duurde te lang. Je eenheden pakken het zelf op.' : 'Dit incident is klaar.';
          knoppen = 'klaar';
          uitTot = 0;
          doel = null;
        }
        stand = nu;
      }
    }
    teken_();
    merken();
  }
  const lus = (nu: number): void => {
    if (weg) return;
    const dt = Math.min(0.05, (nu - vorig) / 1000);
    vorig = nu;
    if (!document.hidden && !(window as { stil3d?: boolean }).stil3d) {
      beeldje(dt, nu / 1000);
      traag = traag * 0.96 + dt * 0.04;
      if (traag > 0.034 && scherp > 0.5) {
        scherp *= 0.8;
        traag = 0.016;
        maat();
      }
    }
    requestAnimationFrame(lus);
  };
  void (async (): Promise<void> => {
    const d0 = o.drone();
    if (!d0) {
      fout = 'Dit incident is al klaar.';
      teken_();
      return;
    }
    o.stuur('kijk');
    gemeld = performance.now();
    try {
      gl = new T.WebGLRenderer({ canvas: vind('canvas'), antialias: false, powerPreference: 'high-performance' });
    } catch {
      fout = 'Deze browser kan geen 3D-beeld tonen. Je eenheden pakken het zelf op.';
      o.stuur('stuk');
      teken_();
      return;
    }
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = T.PCFSoftShadowMap;
    try {
      const [p] = await Promise.all([
        laadPlek(o.adres, d0.soort === 'brand' ? schuur(d0.zaad) : [], (x) => {
          laden = x;
          o.stuur('vlieg');
          teken_();
        }),
        laadMensen(),
        laadDienst(o.wagens()),
        ...(['kantelwagen'].includes(o.m) ? [laadAutos(['vracht'])] : []),
      ]);
      if (weg) return;
      bron = p.data.bron;
      t = bouwToneel(p, d0, { m: o.m, nacht: o.nacht, wind: o.wind });
      t.w.zetSpiegel(spiegeling(gl, o.nacht));
    } catch (e) {
      console.warn('Drone', e);
      fout = e instanceof Error && /\.$/.test(e.message) ? e.message : `Het beeld van de ${wie} kwam niet binnen.`;
      o.stuur('stuk');
      teken_();
      return;
    }
    Object.assign(v, t.begin);
    Object.assign(g, t.begin);
    if (o.heli) v.h = g.h = 95;
    dagen = o.nacht;
    stand = o.drone()?.stand ?? '';
    maat();
    ververs();
    beeldje(0.001, 0);
    vlak.focus({ preventScroll: true });
    requestAnimationFrame(lus);
    if (location.hostname === 'localhost')
      Object.assign(window, {
        drone: {
          t,
          v,
          g,
          cam,
          tik,
          scherm,
          beeldje,
          zetBeeld,
          licht: (x: boolean) => {
            licht = x;
            teken_();
          },
          naar: (q: object) => {
            Object.assign(v, q);
            Object.assign(g, q);
          },
        },
      });
  })();
  return {
    ververs,
    stop: () => {
      if (weg) return;
      weg = true;
      ro.disconnect();
      removeEventListener('blur', leeg);
      if (t)
        t.w.scene.traverse((x) => {
          const m = x as T.Mesh;
          m.geometry?.dispose();
          for (const q of [m.material].flat())
            if (q) {
              for (const y of Object.values(q))
                if (y instanceof T.Texture && !(y instanceof T.CanvasTexture && y.wrapS === T.RepeatWrapping))
                  y.dispose();
              q.dispose();
            }
        });
      rt.dispose();
      na.dispose();
      gl?.dispose();
      gl?.forceContextLoss();
      render('', el);
    },
  };
}
