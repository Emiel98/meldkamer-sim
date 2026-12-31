import type { Gemoed } from '../spel/meldingen';
import { kiesStem, menselijk, stukken, TOON, type Stem } from '../spel/uitspraak';
import * as geluid from './geluid';
import type { NaarStem, VanStem } from './stemwerker';
import { bewaarKeur, keur, ververs } from './staat';

/**
 * Natuurlijke stemmen voor bellers en eenheden. Ze worden op dit toestel gemaakt, dus het is gratis en er gaat niets naar buiten.
 * Het downloaden gebeurt één keer. Zolang de stemmen er niet zijn, leest de stem van het toestel zelf voor.
 */
export const stemmen = {
  stand: 'uit' as 'uit' | 'laadt' | 'klaar' | 'fout',
  deel: 0,
  fout: '',
  /** rekentijd per seconde spraak */ snel: 0,
  gpu: false,
};
export const STEMMB = 103;
/** Een telefoon of een zuinige verbinding downloadt nooit uit zichzelf. */
export const KLEIN = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900;
const zuinig = (): boolean => !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData,
  BEZIG = 'meldkamer-stem-bezig';
let werker: Worker | null = null,
  getoond = 0;
const naar = (d: NaarStem): void => werker?.postMessage(d);

interface Zin {
  id: string;
  delen: (Float32Array | null)[];
  stem: Stem;
  gemoed: Gemoed;
  /** wordt nu afgespeeld */ speelt?: { soort: geluid.Lijnklank; volgende: number; op: number; klaar?: () => void };
  mis?: boolean;
}
const zinnen = new Map<string, Zin>();
let nu: Zin | null = null;
const sleutelVan = (t: string, s: Stem, g: Gemoed): string => `${s.a}.${s.b}.${s.f}.${g}.${t}`;

/** Zet de stemmen aan en haalt ze zo nodig op. */
export function laadStemmen(): void {
  if (werker || stemmen.stand === 'laadt') return;
  stemmen.stand = 'laadt';
  stemmen.fout = '';
  stemmen.deel = 0;
  try {
    localStorage.setItem(BEZIG, '1');
  } catch {
    /* dan zonder */
  }
  void navigator.storage?.persist?.().catch(() => false);
  try {
    werker = new Worker(new URL('./stemwerker.ts', import.meta.url), { type: 'module' });
  } catch {
    mislukt('Deze browser kan de stemmen niet gebruiken.');
    return;
  }
  werker.onerror = () => mislukt('Deze browser kan de stemmen niet gebruiken.');
  werker.onmessage = (e: MessageEvent<VanStem>) => {
    const d = e.data;
    if (d.t === 'voortgang') {
      stemmen.deel = d.x / d.van;
      if (performance.now() - getoond > 250) {
        getoond = performance.now();
        ververs();
      }
    }
    if (d.t === 'klaar') {
      stemmen.stand = 'klaar';
      stemmen.snel = d.snel;
      stemmen.gpu = d.gpu;
      try {
        localStorage.removeItem(BEZIG);
      } catch {
        /* niet nodig */
      }
      ververs();
    }
    if (d.t === 'fout') mislukt('Downloaden lukte niet. Controleer je verbinding.');
    if (d.t === 'geluid') {
      const z = zinnen.get(d.id);
      if (!z) return;
      z.delen[d.n] = d.w;
      if (z === nu) speelVerder(z);
    }
    if (d.t === 'mis') {
      const z = zinnen.get(d.id);
      if (z) {
        z.mis = true;
        zinnen.delete(d.id);
        if (z === nu) {
          z.speelt?.klaar?.();
          nu = null;
        }
      }
    }
  };
  naar({ t: 'laad' });
  ververs();
}
function mislukt(tekst: string): void {
  werker?.terminate();
  werker = null;
  stemmen.stand = 'fout';
  stemmen.fout = tekst;
  try {
    localStorage.removeItem(BEZIG);
  } catch {
    /* niet nodig */
  }
  ververs();
}
/** Bij het openen. Liep het toestel de vorige keer vast tijdens het laden, dan beginnen we er niet vanzelf weer aan. */
export function beginStemmen(): void {
  if (!keur.voorlezen || keur.stem === 'toestel') return;
  let vast = false;
  try {
    vast = localStorage.getItem(BEZIG) === '1';
    if (vast) localStorage.removeItem(BEZIG);
  } catch {
    /* geen opslag */
  }
  if (vast) {
    stemmen.stand = 'fout';
    stemmen.fout = 'De vorige keer lukte het laden niet. Probeer het opnieuw, of gebruik de stem van je toestel.';
    return;
  }
  if (keur.stem === 'echt' || (!KLEIN && !zuinig())) laadStemmen();
}
export function kiesStemsoort(k: 'echt' | 'toestel'): void {
  keur.stem = k;
  keur.voorlezen = true;
  bewaarKeur();
  if (k === 'echt') laadStemmen();
  else {
    zwijg();
    werker?.terminate();
    werker = null;
    stemmen.stand = 'uit';
    zinnen.clear();
  }
  ververs();
}
export const kanEcht = (): boolean => stemmen.stand === 'klaar' && keur.stem !== 'toestel';
export const stemVoor = kiesStem;

function maak(tekst: string, stem: Stem, gemoed: Gemoed): Zin {
  const id = sleutelVan(tekst, stem, gemoed),
    al = zinnen.get(id);
  if (al) {
    zinnen.delete(id);
    zinnen.set(id, al);
    return al;
  }
  const st = stukken(menselijk(tekst, gemoed)),
    z: Zin = { id, delen: st.map(() => null), stem, gemoed };
  zinnen.set(id, z);
  naar({ t: 'zeg', id, stukken: st, a: stem.a, b: stem.b, f: stem.f, tempo: TOON[gemoed].tempo });
  for (const [k, v] of zinnen) {
    if (zinnen.size <= 40) break;
    if (v !== nu) {
      zinnen.delete(k);
      naar({ t: 'stop', id: k });
    }
  }
  return z;
}
/** Maakt een zin vast klaar, zodat hij straks zonder wachten klinkt. */
export const zetKlaar = (tekst: string, stem: Stem, gemoed: Gemoed): void => {
  if (kanEcht()) maak(tekst, stem, gemoed);
};
export function zeg(tekst: string, stem: Stem, gemoed: Gemoed, soort: geluid.Lijnklank, klaar?: () => void): void {
  zwijg();
  const z = maak(tekst, stem, gemoed);
  nu = z;
  z.speelt = { soort, volgende: 0, op: 0, klaar };
  naar({ t: 'eerst', id: z.id });
  speelVerder(z);
}
/** Speelt opgenomen zinnen af, in plaats van ze op dit toestel te maken. */
export function zegOpname(delen: Float32Array[], soort: geluid.Lijnklank): void {
  zwijg();
  nu = {
    id: '',
    delen,
    stem: { a: 0, b: 0, f: 0, toon: 1 },
    gemoed: 'kalm',
    speelt: { soort, volgende: 0, op: 0 },
  };
  speelVerder(nu);
}
function speelVerder(z: Zin): void {
  const s = z.speelt;
  if (!s) return;
  for (; s.volgende < z.delen.length && z.delen[s.volgende]; s.volgende++) {
    const laatste = s.volgende === z.delen.length - 1,
      t = TOON[z.gemoed];
    s.op = geluid.speel(
      z.delen[s.volgende]!,
      z.stem.toon * t.toon,
      t.hard,
      s.soort,
      s.op,
      laatste
        ? () => {
            if (nu === z) nu = null;
            s.klaar?.();
          }
        : undefined,
    );
  }
}
export const praatNu = (): boolean => !!nu;
export function zwijg(): void {
  if (nu) {
    nu.speelt = undefined;
    nu = null;
  }
  geluid.stil();
}
/** Voor tests: maakt een zin en geeft terug hoe lang dat duurde en wat eruit kwam. */
export async function proefzin(
  tekst: string,
  vrouw: boolean,
  oud: number,
  wie: string,
  gemoed: Gemoed,
): Promise<{ eerste: number; alles: number; delen: Float32Array[] }> {
  const t = performance.now(),
    z = maak(tekst, kiesStem(vrouw, oud, wie), gemoed);
  let eerste = 0;
  while (z.delen.some((d) => !d) && !z.mis) {
    if (!eerste && z.delen[0]) eerste = performance.now() - t;
    await new Promise((r) => setTimeout(r, 5));
  }
  return { eerste: eerste || performance.now() - t, alles: performance.now() - t, delen: z.delen as Float32Array[] };
}
