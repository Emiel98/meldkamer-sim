import { DurableObject } from 'cloudflare:workers';
import { LEIDERACTIES, MAXLEDEN, type Lid, type NaarLid, type Praatje, type VanLid } from '../spel/live';
import { keurTaken, oudeWerkplek, taakTekst, TAKEN, type Taak } from '../spel/taken';
import type { Zaal } from './zaal';

/** Eén dienst met meer spelers. De browser van de leider rekent; dit doorgeefluik weet alleen wie er is. */
interface Wie { id: string; wie: string; naam: string; taken: Taak[]; /** de leider koos deze taken */ vast?: boolean; sinds: number }
interface Info { titel: string; openbaar: boolean; kamer: string; leider: string }
const schoon = (v: unknown, n: number, anders = ''): string => (typeof v === 'string' ? v.normalize('NFC').replace(/[^\p{L}\p{N}\p{P}\p{Zs}+=]/gu, '').replace(/[<>]/g, '').trim().slice(0, n) : '') || anders;
const isId = (v: unknown): v is string => typeof v === 'string' && /^[\w-]{8,40}$/.test(v);

export class Sessie extends DurableObject<{ ZAAL: DurableObjectNamespace<Zaal> }> {
  private wie = (ws: WebSocket): Wie | null => ws.deserializeAttachment() as Wie | null;
  private alle = (): [WebSocket, Wie][] => this.ctx.getWebSockets().flatMap((w) => { const x = this.wie(w); return x?.wie ? [[w, x] as [WebSocket, Wie]] : []; });
  private stuur(ws: WebSocket, d: NaarLid): void { try { ws.send(JSON.stringify(d)); } catch { /* al weg */ } }
  private naarAllen(d: NaarLid, behalve?: WebSocket): void { const t = JSON.stringify(d); for (const [w] of this.alle()) if (w !== behalve) try { w.send(t); } catch { /* al weg */ } }
  private info = (): Promise<Info | undefined> => this.ctx.storage.get<Info>('info');
  private leden(i: Info): Lid[] { return this.alle().map(([, x]) => ({ wie: x.wie, naam: x.naam, rol: taakTekst(x.taken ?? TAKEN), taken: x.taken ?? TAKEN, leider: x.id === i.leider, ...(x.vast && x.id !== i.leider ? { vast: true } : {}) })).sort((a, b) => a.wie.localeCompare(b.wie)); }
  private praat(p: Omit<Praatje, 't'>): void { this.naarAllen({ t: 'chat', p: { ...p, t: Date.now() } }); }
  private async meld(i: Info | undefined): Promise<void> { const n = this.alle().length, code = await this.ctx.storage.get<string>('code'); if (code) await this.env.ZAAL.get(this.env.ZAAL.idFromName('zaal')).sessie(code, i?.openbaar && n ? { code, titel: i.titel, leden: n, kamer: i.kamer } : null); }

  async fetch(req: Request): Promise<Response> {
    if (req.headers.get('upgrade') !== 'websocket') return Response.json({ bestaat: !!(await this.info()) && this.alle().length > 0 }); const code = new URL(req.url).searchParams.get('code')!; await this.ctx.storage.put('code', code);
    if (this.ctx.getWebSockets().length > MAXLEDEN + 4) return new Response('Vol', { status: 503 }); const { 0: klant, 1: server } = new WebSocketPair(); this.ctx.acceptWebSocket(server); return new Response(null, { status: 101, webSocket: klant });
  }
  async webSocketMessage(ws: WebSocket, ruw: string | ArrayBuffer): Promise<void> {
    if (typeof ruw !== 'string' || ruw.length > 900_000) return; let d: VanLid; try { d = JSON.parse(ruw) as VanLid; } catch { return; } if (!d || typeof d !== 'object') return; let x = this.wie(ws), i = await this.info();
    if (d.t === 'hoi') {
      if (x || !isId(d.id)) return; const anderen = this.alle();
      if (d.maak && !anderen.length) { i = { titel: schoon(d.maak.titel, 40, 'Dienst'), openbaar: !!d.maak.openbaar, kamer: schoon(d.maak.kamer, 50), leider: d.id }; await this.ctx.storage.put('info', i); }
      if (!i || (!anderen.length && i.leider !== d.id)) { this.stuur(ws, { t: 'fout', tekst: 'Deze dienst bestaat niet meer. Controleer de code.' }); ws.close(4004, 'Bestaat niet'); return; }
      for (const [w, y] of anderen) if (y.id === d.id) { w.serializeAttachment(null); w.close(4001, 'Ergens anders geopend'); }
      const bezet = new Set(this.alle().map(([, y]) => y.wie)), eigen = await this.ctx.storage.get<string>(`plek:${d.id}`), wie = eigen && !bezet.has(eigen) ? eigen : ['1', '2', '3', '4', '5', '6'].find((n) => !bezet.has(n)); if (!wie) { this.stuur(ws, { t: 'fout', tekst: 'Deze dienst is vol.' }); ws.close(4003, 'Vol'); return; }
      const terug = anderen.some(([, y]) => y.id === d.id) || eigen === wie; const taak = await this.ctx.storage.get<Pick<Wie, 'taken' | 'vast'>>(`taak:${d.id}`); x = { id: d.id, wie, naam: schoon(d.naam, 24, `Speler ${wie}`), taken: taak?.taken ?? TAKEN, ...(taak?.vast ? { vast: true } : {}), sinds: Date.now() }; ws.serializeAttachment(x); await this.ctx.storage.put(`plek:${d.id}`, wie); if (i.leider === d.id) await this.ctx.storage.deleteAlarm();
      const leden = this.leden(i); this.stuur(ws, { t: 'welkom', ik: wie, leider: i.leider === d.id, code: (await this.ctx.storage.get<string>('code')) ?? '', titel: i.titel, openbaar: i.openbaar, leden }); this.naarAllen({ t: 'leden', leden, openbaar: i.openbaar }, ws); if (!terug && this.alle().length > 1) this.praat({ naam: '', tekst: `${x.naam} doet mee`, systeem: true }); this.vraagVol(i); await this.meld(i); return;
    }
    if (!x || !i) return; const leider = x.id === i.leider;
    if (d.t === 'stand' && leider) { const t = `{"t":"stand","p":${JSON.stringify(d.p)}}`; for (const [w] of this.alle()) if (w !== ws) try { w.send(t); } catch { /* weg */ } }
    if (d.t === 'actie' && !leider && d.a && typeof d.a === 'object' && !LEIDERACTIES.includes(d.a.d)) { const l = this.leider(i); if (l) this.stuur(l, { t: 'actie', a: d.a, wie: x.wie }); }
    if (d.t === 'vol') this.vraagVol(i);
    if (d.t === 'chat') { const tekst = schoon(d.tekst, 240); if (tekst) this.praat({ naam: x.naam, wie: x.wie, tekst }); }
    if (d.t === 'rol') {
      // De leider kiest voor iedereen. Koos hij voor jou, dan kun je het zelf niet meer veranderen.
      const doel = d.wie === undefined || d.wie === x.wie ? ([ws, x] as [WebSocket, Wie]) : this.alle().find(([, y]) => y.wie === d.wie); if (!doel) return; const ander = doel[1].id !== x.id; if (ander && !leider) return; if (!leider && x.vast) { this.stuur(ws, { t: 'fout', tekst: 'De leider kiest wat jij doet.' }); return; }
      const taken = Array.isArray(d.taken) ? keurTaken(d.taken) : oudeWerkplek((d as { rol?: unknown }).rol); if (!taken) return; const n: Wie = { ...doel[1], taken: d.vrij ? doel[1].taken : taken, vast: ander ? !d.vrij : false }; doel[0].serializeAttachment(n); await this.ctx.storage.put(`taak:${n.id}`, { taken: n.taken, vast: n.vast }); this.naarAllen({ t: 'leden', leden: this.leden(i), openbaar: i.openbaar }); return;
    }
    if (d.t === 'openbaar' && leider) { i.openbaar = !!d.aan; await this.ctx.storage.put('info', i); this.naarAllen({ t: 'leden', leden: this.leden(i), openbaar: i.openbaar }); await this.meld(i); }
    if (d.t === 'eruit' && leider) for (const [w, y] of this.alle()) if (y.wie === d.wie && y.id !== x.id) { this.stuur(w, { t: 'fout', tekst: 'De leider heeft je uit de dienst gehaald.' }); w.close(4005, 'Verwijderd'); }
  }
  private leider(i: Info): WebSocket | undefined { return this.alle().find(([, y]) => y.id === i.leider)?.[0]; }
  private vraagVol(i: Info): void { const l = this.leider(i); if (l && this.alle().length > 1) this.stuur(l, { t: 'vol' }); }
  async webSocketClose(ws: WebSocket): Promise<void> { await this.weg(ws); }
  async webSocketError(ws: WebSocket): Promise<void> { await this.weg(ws); }
  private async weg(ws: WebSocket): Promise<void> {
    const x = this.wie(ws); if (!x) return; ws.serializeAttachment(null); const i = await this.info(); if (!i) return; const over = this.alle();
    if (over.length) { this.naarAllen({ t: 'leden', leden: this.leden(i), openbaar: i.openbaar }); this.praat({ naam: '', tekst: `${x.naam} is weg`, systeem: true }); }
    // De leider krijgt even de tijd om terug te komen, bijvoorbeeld na verversen.
    if (x.id === i.leider) await this.ctx.storage.setAlarm(Date.now() + (over.length ? 9000 : 6 * 3600_000)); await this.meld(i);
  }
  async alarm(): Promise<void> {
    const i = await this.info(); if (!i) return; const l = this.alle(); if (!l.length) { await this.meld(undefined); await this.ctx.storage.deleteAll(); return; } if (this.leider(i)) return;
    const [w, x] = l.sort((a, b) => a[1].sinds - b[1].sinds)[0]; i.leider = x.id; await this.ctx.storage.put('info', i); this.stuur(w, { t: 'leider' }); this.naarAllen({ t: 'leden', leden: this.leden(i), openbaar: i.openbaar }); this.praat({ naam: '', tekst: `${x.naam} leidt nu de dienst`, systeem: true }); await this.meld(i);
  }
}
