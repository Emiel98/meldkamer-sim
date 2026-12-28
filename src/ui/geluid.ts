import type { Geluid } from '../spel/meldingen';
import { haalGeluid, type Geluidsoort } from './opslag';
/** Alle geluiden worden in de browser gemaakt. Een speler kan zijn eigen bestand kiezen. */
let ctx: AudioContext | null = null,
  uit: GainNode | null = null,
  hoofd: GainNode | null = null,
  telefoon: GainNode | null = null,
  radio: GainNode | null = null,
  bel: number | null = null,
  sfeer: { stop: () => void } | null = null,
  sfeerNaam = '';
/** De browser geeft pas geluid na een tik op het scherm. */
export const slaapt = (): boolean => ctx?.state === 'suspended';
/** Voor de eerste tik zwijgt de browser. Tonen die je dan klaarzet, zouden later allemaal tegelijk klinken. */
const stom = (): boolean => navigator.userActivation?.hasBeenActive === false;
export function start(): void {
  if (!ctx) {
    try {
      ctx = new AudioContext();
      uit = ctx.createGain();
      hoofd = ctx.createGain();
      telefoon = ctx.createGain();
      radio = ctx.createGain();
      uit.connect(hoofd);
      telefoon.connect(hoofd);
      radio.connect(hoofd);
      hoofd.connect(ctx.destination);
    } catch {
      return;
    }
  }
  void ctx.resume();
}
/** Eigen geluiden, eenmaal ingelezen. */
const eigen: Partial<Record<Geluidsoort, AudioBuffer>> = {};
export async function laadEigen(): Promise<void> {
  if (!ctx) return;
  for (const k of ['bel', 'porto', 'alarm'] as Geluidsoort[]) {
    const b = await haalGeluid(k);
    if (b)
      try {
        eigen[k] = await ctx.decodeAudioData(b.slice(0));
      } catch {
        delete eigen[k];
      }
    else delete eigen[k];
  }
}
let belt: AudioBufferSourceNode | null = null;
function speelEigen(k: Geluidsoort): boolean {
  const b = eigen[k];
  if (!b || !ctx || !uit || stom()) return false;
  const s = ctx.createBufferSource();
  s.buffer = b;
  s.connect(uit);
  s.start(0, 0, 6);
  if (k === 'bel') belt = s;
  return true;
}
export const proef = (k: Geluidsoort): void => {
  start();
  void laadEigen().then(() => {
    if (k === 'bel') {
      if (!speelEigen('bel')) {
        bellen(true);
        setTimeout(() => bellen(false), 900);
      }
    } else if (k === 'porto') porto(true);
    else alarm();
  });
};
export const zet = (aan: boolean): void => {
  if (hoofd) hoofd.gain.value = aan ? 1 : 0;
};
export function volumes(tel: number, porto: number, effecten: number): void {
  const begrens = (v: number) => (Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 1);
  if (telefoon) telefoon.gain.value = begrens(tel);
  if (radio) radio.gain.value = begrens(porto);
  if (uit) uit.gain.value = begrens(effecten);
  toestelVolume = begrens(tel);
  toestelPortoVolume = begrens(porto);
}
let toestelVolume = 1;
let toestelPortoVolume = 1;
export const toestelPraat = (): boolean => 'speechSynthesis' in window && speechSynthesis.speaking;
function toon(f: number, t: number, d: number, v = 0.08, soort: OscillatorType = 'sine'): void {
  if (!ctx || !uit || stom()) return;
  const o = ctx.createOscillator(),
    g = ctx.createGain();
  o.type = soort;
  o.frequency.value = f;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + 0.012);
  g.gain.setValueAtTime(v, t + d - 0.02);
  g.gain.linearRampToValueAtTime(0, t + d);
  o.connect(g).connect(uit);
  o.start(t);
  o.stop(t + d + 0.02);
}
/** De tonen van een druktoets. */
export function druktoets(c: string): void {
  start();
  if (!ctx) return;
  const i = '123456789*0#'.indexOf(c);
  if (i < 0) return;
  const t = ctx.currentTime;
  toon([697, 770, 852, 941][Math.floor(i / 3)], t, 0.12, 0.05);
  toon([1209, 1336, 1477][i % 3], t, 0.12, 0.05);
}
export function bellen(aan: boolean): void {
  if (aan && bel === null) {
    const f = () => {
      if (!ctx || speelEigen('bel')) return;
      const t = ctx.currentTime;
      for (let i = 0; i < 6; i++) toon(i % 2 ? 1020 : 820, t + i * 0.07, 0.065, 0.07, 'triangle');
      for (let i = 0; i < 6; i++) toon(i % 2 ? 1020 : 820, t + 0.6 + i * 0.07, 0.065, 0.07, 'triangle');
    };
    f();
    bel = window.setInterval(f, Math.max(2600, (eigen.bel ? Math.min(6, eigen.bel.duration) : 0) * 1000 + 400));
  } else if (!aan && bel !== null) {
    clearInterval(bel);
    bel = null;
    try {
      belt?.stop();
    } catch {
      /* al klaar */
    }
    belt = null;
  }
}
export function porto(vraag: boolean): void {
  if (!ctx || (vraag && speelEigen('porto'))) return;
  const t = ctx.currentTime;
  ruis(0.09, 0.05, 1800);
  toon(vraag ? 1250 : 980, t + 0.1, 0.09, 0.05);
  if (vraag) toon(1650, t + 0.21, 0.12, 0.05);
}
export function alarm(): void {
  if (!ctx || speelEigen('alarm')) return;
  const t = ctx.currentTime;
  [660, 880, 660, 880].forEach((f, i) => toon(f, t + i * 0.16, 0.15, 0.05, 'triangle'));
}
export function mis(): void {
  if (!ctx) return;
  const t = ctx.currentTime;
  [420, 300].forEach((f, i) => toon(f, t + i * 0.22, 0.2, 0.06, 'square'));
}
export const klik = (): void => {
  if (ctx) toon(520, ctx.currentTime, 0.05, 0.05);
};
function bron(sec: number): AudioBufferSourceNode {
  const b = ctx!.createBuffer(1, ctx!.sampleRate * sec, ctx!.sampleRate),
    d = b.getChannelData(0);
  let l = 0;
  for (let i = 0; i < d.length; i++) {
    l = l * 0.97 + (Math.random() * 2 - 1) * 0.3;
    d[i] = l;
  }
  const s = ctx!.createBufferSource();
  s.buffer = b;
  return s;
}
function ruis(d: number, v: number, f: number): void {
  if (!ctx || !uit) return;
  const s = bron(d),
    g = ctx.createGain(),
    q = ctx.createBiquadFilter();
  q.type = 'bandpass';
  q.frequency.value = f;
  g.gain.value = v * 4;
  s.connect(q).connect(g).connect(uit);
  s.start();
}
const KLANK: Record<Geluid, { f: number; v: number; golf: number; tik: number } | null> = {
  stil: null,
  vuur: { f: 420, v: 0.12, golf: 0.4, tik: 0.5 },
  verkeer: { f: 260, v: 0.2, golf: 0.18, tik: 0 },
  wind: { f: 520, v: 0.12, golf: 0.12, tik: 0 },
  straat: { f: 340, v: 0.08, golf: 0.2, tik: 0.04 },
  water: { f: 700, v: 0.1, golf: 0.5, tik: 0 },
  feest: { f: 130, v: 0.12, golf: 2, tik: 0 },
  vuurwerk: { f: 180, v: 0.1, golf: 0.3, tik: 0.2 },
};
/** Vuurwerk in de verte: een doffe knal, en soms geknetter erna. */
export function knal(hard = 1): void {
  if (!ctx || !uit || stom()) return;
  const t = ctx.currentTime,
    v = hard * (0.012 + Math.random() * 0.03),
    o = ctx.createOscillator(),
    g = ctx.createGain(),
    f = 70 + Math.random() * 60;
  o.frequency.setValueAtTime(f * 1.8, t);
  o.frequency.exponentialRampToValueAtTime(f * 0.6, t + 0.18);
  g.gain.setValueAtTime(v * 1.6, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
  o.connect(g).connect(uit);
  o.start(t);
  o.stop(t + 0.32);
  ruis(0.12, v * 0.5, 300 + Math.random() * 500);
  if (Math.random() < 0.35)
    for (let n = 0; n < 7; n++)
      setTimeout(() => ruis(0.02, v * 0.35, 2500 + Math.random() * 3000), 260 + n * 45 + Math.random() * 60);
}
/** Achtergrond bij de beller. */
export function achtergrond(naam: Geluid | ''): void {
  if (naam === sfeerNaam) return;
  sfeerNaam = naam;
  sfeer?.stop();
  sfeer = null;
  const k = naam && KLANK[naam];
  if (!k || !ctx || !uit) return;
  const s = bron(4),
    q = ctx.createBiquadFilter(),
    g = ctx.createGain(),
    l = ctx.createOscillator(),
    lg = ctx.createGain();
  s.loop = true;
  q.type = naam === 'feest' ? 'lowpass' : 'bandpass';
  q.frequency.value = k.f;
  q.Q.value = 0.6;
  g.gain.value = k.v;
  l.frequency.value = k.golf;
  lg.gain.value = k.v * 0.6;
  l.connect(lg).connect(g.gain);
  s.connect(q).connect(g).connect(uit);
  s.start();
  l.start();
  const tik = k.tik
    ? window.setInterval(() => {
        if (Math.random() < k.tik)
          if (naam === 'vuurwerk' && Math.random() < 0.3) knal(2.5);
          else ruis(0.03, 0.05 + Math.random() * 0.06, 1400 + Math.random() * 2500);
      }, 110)
    : 0;
  sfeer = {
    stop: () => {
      clearInterval(tik);
      try {
        s.stop();
        l.stop();
      } catch {
        /* al gestopt */
      }
    },
  };
}
/* ---------- Meerijden: motor en sirene ---------- */
interface Ritklank {
  motor: OscillatorNode;
  laag: OscillatorNode;
  mv: GainNode;
  wind: GainNode;
  s: OscillatorNode;
  sv: GainNode;
  dof: BiquadFilterNode;
  klok: number;
  hoog: boolean;
  stop: () => void;
}
let klank: Ritklank | null = null;
/** Twee tonen om en om, zoals een tweetonige hoorn. Elke dienst heeft een eigen toonhoogte. */
const HOORN = { po: [435, 580], am: [450, 600], br: [375, 500] };
export function rit(
  o: { sirene: boolean; kmu: number; binnen: boolean; soort: 'po' | 'br' | 'am'; zwaar: boolean; heli: boolean } | null,
): void {
  if (!o || !ctx || !uit || stom()) {
    klank?.stop();
    klank = null;
    return;
  }
  const t = ctx.currentTime;
  if (!klank) {
    const c = ctx,
      maak = (soort: OscillatorType, f: number): OscillatorNode => {
        const q = c.createOscillator();
        q.type = soort;
        q.frequency.value = f;
        q.start();
        return q;
      },
      vol = (naar: AudioNode): GainNode => {
        const g = c.createGain();
        g.gain.value = 0;
        g.connect(naar);
        return g;
      },
      dof = c.createBiquadFilter();
    dof.type = 'lowpass';
    dof.frequency.value = 5200;
    dof.connect(uit);
    const laag2 = c.createBiquadFilter();
    laag2.type = 'lowpass';
    laag2.frequency.value = 340;
    const mv = vol(dof),
      wind = vol(dof),
      sv = vol(dof),
      motor = maak('sawtooth', 42),
      laag = maak('square', 21),
      s = maak('square', 435),
      vorm = c.createBiquadFilter(),
      lucht = bron(4),
      wf = c.createBiquadFilter();
    vorm.type = 'bandpass';
    vorm.frequency.value = 900;
    vorm.Q.value = 0.7;
    motor.connect(laag2);
    laag.connect(laag2);
    laag2.connect(mv);
    s.connect(vorm).connect(sv);
    lucht.loop = true;
    wf.type = 'bandpass';
    wf.frequency.value = 480;
    wf.Q.value = 0.4;
    lucht.connect(wf).connect(wind);
    lucht.start();
    klank = {
      motor,
      laag,
      mv,
      wind,
      s,
      sv,
      dof,
      klok: 0,
      hoog: false,
      stop: () => {
        for (const q of [motor, laag, s, lucht])
          try {
            q.stop();
          } catch {
            /* al gestopt */
          }
        dof.disconnect();
      },
    };
  }
  const k = klank,
    toeren =
      (o.zwaar ? 30 : 42) + ((o.kmu % (o.zwaar ? 26 : 38)) / (o.zwaar ? 26 : 38)) * (o.zwaar ? 34 : 52) + o.kmu * 0.14,
    naar = (p: AudioParam, v: number, d = 0.25): void => {
      p.setTargetAtTime(v, t, d);
    };
  naar(k.motor.frequency, o.heli ? 23 : toeren);
  naar(k.laag.frequency, o.heli ? 11.5 : toeren / 2);
  naar(k.mv.gain, (o.heli ? 0.3 : 0.1 + Math.min(0.1, o.kmu / 900)) * (o.binnen ? 0.8 : 1));
  naar(k.wind.gain, Math.min(0.34, (o.kmu / 130) ** 2 * 0.3));
  naar(k.dof.frequency, o.binnen ? 1300 : 5200);
  naar(k.sv.gain, o.sirene ? (o.binnen ? 0.05 : 0.075) : 0, 0.06);
  if (o.sirene && t > k.klok) {
    const [a, b] = HOORN[o.soort];
    let q = Math.max(t, k.klok);
    for (let i = 0; i < 4; i++) {
      k.hoog = !k.hoog;
      k.s.frequency.setValueAtTime(k.hoog ? b : a, q);
      q += 0.52;
    }
    k.klok = q - 0.4;
  }
}
/** Hoe een stem klinkt: door de telefoon of over de portofoon. */
export type Lijnklank = 'telefoon' | 'porto';
let spreekt: AudioBufferSourceNode[] = [],
  kraak: AudioBufferSourceNode | null = null,
  vervorm: WaveShaperNode | null = null;
/** Speelt een stuk spraak af na wat al klaarstaat. Geeft terug wanneer het volgende stuk mag beginnen. */
export function speel(
  w: Float32Array,
  toon: number,
  hard: number,
  soort: Lijnklank,
  na: number,
  klaar?: () => void,
): number {
  if (!ctx || !uit) {
    klaar?.();
    return 0;
  }
  const b = ctx.createBuffer(1, w.length, 44100);
  b.copyToChannel(w as Float32Array<ArrayBuffer>, 0);
  const s = ctx.createBufferSource(),
    h = ctx.createBiquadFilter(),
    l = ctx.createBiquadFilter(),
    k = ctx.createDynamicsCompressor(),
    g = ctx.createGain(),
    porto = soort === 'porto';
  s.buffer = b;
  s.playbackRate.value = toon;
  h.type = 'highpass';
  h.frequency.value = porto ? 420 : 190;
  l.type = 'lowpass';
  l.frequency.value = porto ? 2900 : 5200;
  k.threshold.value = porto ? -32 : -24;
  k.ratio.value = porto ? 8 : 3;
  g.gain.value = hard * (porto ? 0.8 : 1.25);
  let eind: AudioNode = l;
  s.connect(h).connect(l);
  if (porto) {
    if (!vervorm || vervorm.context !== ctx) {
      vervorm = ctx.createWaveShaper();
      const c = new Float32Array(257);
      for (let i = 0; i < 257; i++) c[i] = Math.tanh(((i - 128) / 128) * 2.6);
      vervorm.curve = c;
    }
    const v = ctx.createWaveShaper();
    v.curve = vervorm.curve;
    l.connect(v);
    eind = v;
  }
  eind
    .connect(k)
    .connect(g)
    .connect((porto ? radio : telefoon) ?? uit);
  const op = Math.max(ctx.currentTime + 0.02, na),
    duur = b.duration / toon;
  s.start(op);
  spreekt.push(s);
  if (porto && !kraak) {
    kraak = bron(2);
    kraak.loop = true;
    const q = ctx.createBiquadFilter(),
      n = ctx.createGain();
    q.type = 'bandpass';
    q.frequency.value = 1700;
    n.gain.value = 0.035;
    kraak
      .connect(q)
      .connect(n)
      .connect(radio ?? uit);
    kraak.start(op);
  }
  s.onended = () => {
    spreekt = spreekt.filter((x) => x !== s);
    if (klaar) {
      if (!spreekt.length) stopKraak();
      klaar();
    }
  };
  return op + duur + (porto ? 0.08 : 0.14 + Math.random() * 0.16);
}
const stopKraak = (): void => {
  try {
    kraak?.stop();
  } catch {
    /* al klaar */
  }
  kraak = null;
};
export const stil = (): void => {
  for (const s of spreekt) {
    s.onended = null;
    try {
      s.stop();
    } catch {
      /* al klaar */
    }
  }
  spreekt = [];
  stopKraak();
  if ('speechSynthesis' in window) speechSynthesis.cancel();
};
/** Voorlezen met de Nederlandse stem van het apparaat zelf. */
export function leesVoor(tekst: string, vrouw: boolean, snel: boolean, soort: Lijnklank = 'telefoon'): void {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(tekst),
    nl = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('nl')),
    pas = nl.filter((v) =>
      /female|vrouw|colette|fenna|dena|ellen|claire|lotte/i.test(v.name)
        ? vrouw
        : /male|man|maarten|arnaud|xander/i.test(v.name)
          ? !vrouw
          : true,
    );
  u.lang = 'nl-NL';
  u.volume = soort === 'porto' ? toestelPortoVolume : toestelVolume;
  const v =
    pas.find((x) => /natural/i.test(x.name)) ??
    nl.find((x) => /natural/i.test(x.name)) ??
    pas.find((x) => /online|google|enhanced|premium/i.test(x.name)) ??
    pas[0] ??
    nl[0];
  if (v) u.voice = v;
  u.rate = snel ? 1.18 : 1;
  u.pitch = vrouw ? 1.08 : 0.88;
  speechSynthesis.speak(u);
}
