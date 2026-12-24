import type { Geluid } from '../spel/meldingen';
import { haalGeluid, type Geluidsoort } from './opslag';
/** Alle geluiden worden in de browser gemaakt. Een speler kan zijn eigen bestand kiezen. */
let ctx: AudioContext | null = null, uit: GainNode | null = null, bel: number | null = null, sfeer: { stop: () => void } | null = null, sfeerNaam = '';
/** De browser geeft pas geluid na een tik op het scherm. */
export const slaapt = (): boolean => ctx?.state === 'suspended';
/** Voor de eerste tik zwijgt de browser. Tonen die je dan klaarzet, zouden later allemaal tegelijk klinken. */
const stom = (): boolean => navigator.userActivation?.hasBeenActive === false;
export function start(): void { if (!ctx) { try { ctx = new AudioContext(); uit = ctx.createGain(); uit.connect(ctx.destination); } catch { return; } } void ctx.resume(); }
/** Eigen geluiden, eenmaal ingelezen. */
const eigen: Partial<Record<Geluidsoort, AudioBuffer>> = {};
export async function laadEigen(): Promise<void> { if (!ctx) return; for (const k of ['bel', 'porto', 'alarm'] as Geluidsoort[]) { const b = await haalGeluid(k); if (b) try { eigen[k] = await ctx.decodeAudioData(b.slice(0)); } catch { delete eigen[k]; } else delete eigen[k]; } }
let belt: AudioBufferSourceNode | null = null;
function speelEigen(k: Geluidsoort): boolean { const b = eigen[k]; if (!b || !ctx || !uit || stom()) return false; const s = ctx.createBufferSource(); s.buffer = b; s.connect(uit); s.start(0, 0, 6); if (k === 'bel') belt = s; return true; }
export const proef = (k: Geluidsoort): void => { start(); void laadEigen().then(() => { if (k === 'bel') { if (!speelEigen('bel')) { bellen(true); setTimeout(() => bellen(false), 900); } } else if (k === 'porto') porto(true); else alarm(); }); };
export const zet = (aan: boolean): void => { if (uit) uit.gain.value = aan ? 1 : 0; };
function toon(f: number, t: number, d: number, v = 0.08, soort: OscillatorType = 'sine'): void { if (!ctx || !uit || stom()) return; const o = ctx.createOscillator(), g = ctx.createGain(); o.type = soort; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.012); g.gain.setValueAtTime(v, t + d - 0.02); g.gain.linearRampToValueAtTime(0, t + d); o.connect(g).connect(uit); o.start(t); o.stop(t + d + 0.02); }
export function bellen(aan: boolean): void { if (aan && bel === null) { const f = () => { if (!ctx || speelEigen('bel')) return; const t = ctx.currentTime; for (let i = 0; i < 6; i++) toon(i % 2 ? 1020 : 820, t + i * 0.07, 0.065, 0.07, 'triangle'); for (let i = 0; i < 6; i++) toon(i % 2 ? 1020 : 820, t + 0.6 + i * 0.07, 0.065, 0.07, 'triangle'); }; f(); bel = window.setInterval(f, Math.max(2600, (eigen.bel ? Math.min(6, eigen.bel.duration) : 0) * 1000 + 400)); } else if (!aan && bel !== null) { clearInterval(bel); bel = null; try { belt?.stop(); } catch { /* al klaar */ } belt = null; } }
export function porto(vraag: boolean): void { if (!ctx || (vraag && speelEigen('porto'))) return; const t = ctx.currentTime; ruis(0.09, 0.05, 1800); toon(vraag ? 1250 : 980, t + 0.1, 0.09, 0.05); if (vraag) toon(1650, t + 0.21, 0.12, 0.05); }
export function alarm(): void { if (!ctx || speelEigen('alarm')) return; const t = ctx.currentTime; [660, 880, 660, 880].forEach((f, i) => toon(f, t + i * 0.16, 0.15, 0.05, 'triangle')); }
export function mis(): void { if (!ctx) return; const t = ctx.currentTime; [420, 300].forEach((f, i) => toon(f, t + i * 0.22, 0.2, 0.06, 'square')); }
export const klik = (): void => { if (ctx) toon(520, ctx.currentTime, 0.05, 0.05); };
function bron(sec: number): AudioBufferSourceNode { const b = ctx!.createBuffer(1, ctx!.sampleRate * sec, ctx!.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * 0.97 + (Math.random() * 2 - 1) * 0.3; d[i] = l; } const s = ctx!.createBufferSource(); s.buffer = b; return s; }
function ruis(d: number, v: number, f: number): void { if (!ctx || !uit) return; const s = bron(d), g = ctx.createGain(), q = ctx.createBiquadFilter(); q.type = 'bandpass'; q.frequency.value = f; g.gain.value = v * 4; s.connect(q).connect(g).connect(uit); s.start(); }
const KLANK: Record<Geluid, { f: number; v: number; golf: number; tik: number } | null> = { stil: null, vuur: { f: 420, v: 0.12, golf: 0.4, tik: 0.5 }, verkeer: { f: 260, v: 0.2, golf: 0.18, tik: 0 }, wind: { f: 520, v: 0.12, golf: 0.12, tik: 0 }, straat: { f: 340, v: 0.08, golf: 0.2, tik: 0.04 }, water: { f: 700, v: 0.1, golf: 0.5, tik: 0 }, feest: { f: 130, v: 0.12, golf: 2, tik: 0 } };
/** Achtergrond bij de beller. */
export function achtergrond(naam: Geluid | ''): void {
  if (naam === sfeerNaam) return; sfeerNaam = naam; sfeer?.stop(); sfeer = null; const k = naam && KLANK[naam]; if (!k || !ctx || !uit) return;
  const s = bron(4), q = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(); s.loop = true; q.type = naam === 'feest' ? 'lowpass' : 'bandpass'; q.frequency.value = k.f; q.Q.value = 0.6; g.gain.value = k.v; l.frequency.value = k.golf; lg.gain.value = k.v * 0.6; l.connect(lg).connect(g.gain); s.connect(q).connect(g).connect(uit); s.start(); l.start();
  const tik = k.tik ? window.setInterval(() => { if (Math.random() < k.tik) ruis(0.03, 0.05 + Math.random() * 0.06, 1400 + Math.random() * 2500); }, 110) : 0; sfeer = { stop: () => { clearInterval(tik); try { s.stop(); l.stop(); } catch { /* al gestopt */ } } };
}
/** Speelt een zin van de beller af, met de klank van een telefoon. */
let speler: AudioBufferSourceNode | null = null;
export async function zinAf(url: string): Promise<void> {
  if (!ctx || !uit) return; const r = await fetch(url); if (!r.ok) throw new Error(String(r.status)); const b = await ctx.decodeAudioData(await r.arrayBuffer()); stil();
  const s = ctx.createBufferSource(), h = ctx.createBiquadFilter(), l = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; h.type = 'highpass'; h.frequency.value = 280; l.type = 'lowpass'; l.frequency.value = 3600; g.gain.value = 1.5; s.connect(h).connect(l).connect(g).connect(uit); speler = s; s.start();
}
export const stil = (): void => { try { speler?.stop(); } catch { /* al klaar */ } speler = null; if ('speechSynthesis' in window) speechSynthesis.cancel(); };
/** Voorlezen met de Nederlandse stem van het apparaat zelf. */
export function leesVoor(tekst: string, vrouw: boolean, snel: boolean): void {
  if (!('speechSynthesis' in window)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(tekst), nl = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('nl')), pas = nl.filter((v) => (/female|vrouw|colette|fenna|dena|ellen|claire|lotte/i.test(v.name) ? vrouw : /male|man|maarten|arnaud|xander/i.test(v.name) ? !vrouw : true));
  u.lang = 'nl-NL'; const v = pas.find((x) => /natural|online|google/i.test(x.name)) ?? pas[0] ?? nl[0]; if (v) u.voice = v; u.rate = snel ? 1.18 : 1; u.pitch = vrouw ? 1.08 : 0.88; speechSynthesis.speak(u);
}
