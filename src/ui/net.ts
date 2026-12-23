import { bouw, decodeer, type Route, type RouteData, type Routes } from '../spel/route';

/** Routes over echte wegen, van de server. Zolang een route er nog niet is, rekent het spel met een schatting. */
const klaar = new Map<string, Route>(), bezig = new Set<string>(), mislukt = new Map<string, number>();
let bijNieuw: () => void = () => {};
export const opRoute = (f: () => void): void => { bijNieuw = f; };
export const routes: Routes = (van, naar) => {
  const k = `${van}>${naar}`, r = klaar.get(k); if (r) return r;
  if (!bezig.has(k) && (mislukt.get(k) ?? 0) < Date.now()) {
    bezig.add(k);
    fetch(`/api/route?van=${van}&naar=${naar}`).then(async (x) => { if (!x.ok) throw new Error(String(x.status)); const d = await x.json() as RouteData; klaar.set(k, bouw(decodeer(d.lijn), d.sec)); bijNieuw(); }).catch(() => { mislukt.set(k, Date.now() + 60000); }).finally(() => bezig.delete(k));
  }
  return null;
};

export interface Status { stem: boolean }
export const haalStatus = (): Promise<Status> => fetch('/api/status').then((r) => (r.ok ? r.json() as Promise<Status> : { stem: false })).catch(() => ({ stem: false }));

export async function vraagBeller(b: unknown): Promise<{ tekst: string; vragen: string[]; stem?: string }> {
  const r = await fetch('/api/bel', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b), signal: AbortSignal.timeout(15000) }), d = await r.json() as { fout?: string; tekst: string; vragen: string[]; stem?: string };
  if (!r.ok) throw new Error(d.fout ?? 'De beller is niet te verstaan.'); return d;
}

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
