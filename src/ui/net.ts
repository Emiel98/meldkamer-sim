import { bouw, decodeer, type Route, type RouteData, type Routes } from '../spel/route';

/** Routes over echte wegen, van de server. Zolang een route er nog niet is, rekent het spel met een schatting. */
const klaar = new Map<string, Route>(), bezig = new Set<string>(), mislukt = new Map<string, number>();
let bijNieuw: () => void = () => {}, kamer = '';
/** Een eigen meldkamer heeft eigen plaatsen, dus ook eigen routes. */
export const routesVoor = (id: string): void => { if (id !== kamer) { kamer = id; klaar.clear(); mislukt.clear(); } };
export const opRoute = (f: () => void): void => { bijNieuw = f; };
export const routes: Routes = (van, naar) => {
  const k = `${van}>${naar}`, r = klaar.get(k); if (r) return r; if (van === naar || van.startsWith('buur-') || naar.startsWith('buur-')) return null;
  // Niet te veel tegelijk, de routedienst is openbaar.
  if (bezig.size < 6 && !bezig.has(k) && (mislukt.get(k) ?? 0) < Date.now()) {
    bezig.add(k);
    const hier = kamer; fetch(`/api/route?van=${encodeURIComponent(van)}&naar=${encodeURIComponent(naar)}&v=2${kamer ? `&kamer=${encodeURIComponent(kamer)}` : ''}`).then(async (x) => { if (!x.ok) throw new Error(String(x.status)); const d = await x.json() as RouteData; if (hier !== kamer) return; klaar.set(k, bouw(decodeer(d.lijn), d.sec, false, d.s, d.l, d.r)); bijNieuw(); }).catch(() => { mislukt.set(k, Date.now() + 60000); }).finally(() => bezig.delete(k));
  }
  return null;
};

export interface Status { stem: boolean }
export const haalStatus = (): Promise<Status> => fetch('/api/status').then((r) => (r.ok ? r.json() as Promise<Status> : { stem: false })).catch(() => ({ stem: false }));

export async function vraagBeller(b: unknown): Promise<{ tekst: string; vragen: string[]; stem?: string }> {
  const r = await fetch('/api/bel', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b), signal: AbortSignal.timeout(15000) }), d = await r.json() as { fout?: string; tekst: string; vragen: string[]; stem?: string };
  if (!r.ok) throw new Error(d.fout ?? 'De beller is niet te verstaan.'); return d;
}

/** Antwoord van een eenheid of instantie op eigen tekst. */
export async function vraagPraat(b: unknown): Promise<{ tekst: string; vragen: string[]; af?: boolean }> { const r = await fetch('/api/praat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b), signal: AbortSignal.timeout(12000) }), d = await r.json() as { fout?: string; tekst: string; vragen: string[]; af?: boolean }; if (!r.ok) throw new Error(d.fout ?? 'Er komt geen antwoord.'); return d; }

/** Opnemen zolang de knop is ingedrukt. */
export class Opname {
  private rec: MediaRecorder | null = null; private stroom: MediaStream | null = null; private delen: Blob[] = []; private los = false;
  async begin(): Promise<void> {
    this.los = false; const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } });
    if (this.los) { st.getTracks().forEach((t) => t.stop()); return; }
    this.stroom = st; const soort = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find((t) => MediaRecorder.isTypeSupported(t));
    this.delen = []; this.rec = new MediaRecorder(st, { ...(soort ? { mimeType: soort } : {}), audioBitsPerSecond: 32000 }); this.rec.ondataavailable = (e) => this.delen.push(e.data); this.rec.start();
  }
  async eind(): Promise<string> {
    this.los = true; const rec = this.rec; this.rec = null; if (!rec) return '';
    await new Promise<void>((k) => { rec.onstop = () => k(); rec.stop(); }); this.stroom?.getTracks().forEach((t) => t.stop());
    const b = new Blob(this.delen, { type: rec.mimeType }); if (b.size < 800) return '';
    const r = await fetch('/api/hoor', { method: 'POST', headers: { 'content-type': rec.mimeType || 'audio/webm' }, body: b, signal: AbortSignal.timeout(20000) }), d = await r.json() as { fout?: string; tekst?: string }; if (!r.ok) throw new Error(d.fout ?? 'Ik kon je niet verstaan.'); return d.tekst ?? '';
  }
}

/** Vraagt de server iets en geeft een nette fout terug als het misgaat. */
export async function vraagServer<T>(pad: string, body?: unknown): Promise<T> {
  const r = await fetch(pad, body === undefined ? {} : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null), d = (await r?.json().catch(() => null)) as (T & { fout?: string }) | null; if (!r?.ok || !d) throw new Error(d?.fout ?? 'Dit lukt nu even niet. Probeer het zo nog eens.'); return d;
}
