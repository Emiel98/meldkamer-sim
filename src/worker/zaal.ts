import { DurableObject } from 'cloudflare:workers';
import { MELDINGEN } from '../spel/meldingen';
import type { Aanwezig, Dienst, Kort, NaarBeheer, NaarSpeler, VanBeheer, VanSpeler } from '../spel/live';

/** Wie er nu speelt en wie er meekijkt. Standen gaan alleen door als een beheerder echt kijkt; er wordt geen gesprek bewaard. */
type Bij = { r: 'speler'; id: string; naam: string; sinds: number; kort?: Kort } | { r: 'beheer'; kijkt: string | null };
const KOEK = '__Host-meldkamer', DUUR = 180 * 86400, te = new TextEncoder();
const b64 = (b: ArrayBuffer | Uint8Array): string => btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const sha = async (s: string): Promise<string> => b64(await crypto.subtle.digest('SHA-256', te.encode(s)));
const TEKENS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const schoon = (v: unknown): string => (typeof v === 'string' ? v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 40) : '');
const json = (d: unknown, status = 200, extra: Record<string, string> = {}): Response => Response.json(d, { status, headers: { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...extra } });
const naamVan = (v: unknown): string => (typeof v === 'string' ? v.normalize('NFC').replace(/[^\p{L}\p{N} _.-]/gu, '').trim().slice(0, 24) : '') || 'Centralist';
const isId = (v: unknown): v is string => typeof v === 'string' && /^[\w-]{8,40}$/.test(v);

export class Zaal extends DurableObject<{ OPSLAG: KVNamespace }> {
  private pogingen = new Map<string, { n: number; tot: number }>();
  private wie = (ws: WebSocket): Bij | null => ws.deserializeAttachment() as Bij | null;
  private spelers = (): WebSocket[] => this.ctx.getWebSockets('speler');
  private beheer = (): WebSocket[] => this.ctx.getWebSockets('beheer');
  private stuur(ws: WebSocket, d: NaarBeheer | NaarSpeler): void { try { ws.send(JSON.stringify(d)); } catch { /* al weg */ } }
  private kijkers = (id: string): WebSocket[] => this.beheer().filter((b) => { const x = this.wie(b); return x?.r === 'beheer' && x.kijkt === id; });
  private lijst(): Aanwezig[] { return this.spelers().flatMap((w) => { const x = this.wie(w); return x?.r === 'speler' && x.id ? [{ id: x.id, naam: x.naam, sinds: x.sinds, kort: x.kort, kijkers: this.kijkers(x.id).length }] : []; }); }
  private meld(): void { const b = this.beheer(); if (b.length) { const d: NaarBeheer = { t: 'lijst', spelers: this.lijst() }; for (const w of b) this.stuur(w, d); } }
  private telKijkers(id: string): void { for (const w of this.spelers()) { const x = this.wie(w); if (x?.r === 'speler' && x.id === id) this.stuur(w, { t: 'kijkers', n: this.kijkers(id).length }); } }
  private async mag(req: Request): Promise<boolean> { const t = req.headers.get('cookie')?.split(/;\s*/).find((c) => c.startsWith(`${KOEK}=`))?.slice(KOEK.length + 1); return !!t && ((await this.ctx.storage.get<number>(`sessie:${await sha(t)}`)) ?? 0) > Date.now(); }
  private async diensten(): Promise<Dienst[]> { return [...(await this.ctx.storage.list<Dienst>({ prefix: 'dienst:', reverse: true, limit: 60 })).values()]; }

  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url), pad = url.pathname, o = req.headers.get('origin'); if (o ? o !== url.origin : req.method !== 'GET' || req.headers.get('upgrade') === 'websocket') return json({ fout: 'Niet toegestaan' }, 403);
    if (pad === '/api/live') return this.open('speler', { r: 'speler', id: '', naam: '', sinds: Date.now() }, req);
    if (pad === '/api/beheer/in' && req.method === 'POST') {
      const ip = req.headers.get('cf-connecting-ip') ?? 'x', nu = Date.now(), p = this.pogingen.get(ip); if (this.pogingen.size > 500) this.pogingen.clear(); const n = p && p.tot > nu ? p.n + 1 : 1; this.pogingen.set(ip, { n, tot: p && p.tot > nu ? p.tot : nu + 3600_000 }); if (n > 6) return json({ fout: 'Te veel pogingen. Wacht een uur en probeer het opnieuw.' }, 429);
      const d = await req.json().catch(() => null) as { code?: unknown } | null, code = schoon(d?.code), h = await sha(code); if (code.length < 12) return json({ fout: 'Deze code klopt niet of is al gebruikt.' }, 401);
      // Een code werkt één keer. De eerste code zet de eigenaar klaar in KV, volgende codes maakt de beheerder zelf.
      const hier = await this.ctx.storage.get<number>(`code:${h}`), kv = hier === undefined && !(await this.ctx.storage.get(`op:${h}`)) ? await this.env.OPSLAG.get(`beheercode:${h}`) : null; if (!((hier ?? 0) > nu) && !kv) return json({ fout: 'Deze code klopt niet of is al gebruikt.' }, 401);
      await this.ctx.storage.put(`op:${h}`, nu); await this.ctx.storage.delete(`code:${h}`); if (kv) await this.env.OPSLAG.delete(`beheercode:${h}`);
      const t = b64(crypto.getRandomValues(new Uint8Array(32))); await this.ctx.storage.put(`sessie:${await sha(t)}`, nu + DUUR * 1000); this.pogingen.delete(ip); return json({ ok: true }, 200, { 'set-cookie': `${KOEK}=${t}; Path=/; Max-Age=${DUUR}; HttpOnly; Secure; SameSite=Strict` });
    }
    if (!(await this.mag(req))) return json({ fout: 'Log eerst in als beheerder.' }, 401);
    if (pad === '/api/beheer/ik' && req.method === 'GET') return json({ ok: true });
    if (pad === '/api/beheer/code' && req.method === 'POST') { const code = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => TEKENS[b & 31]).join(''); await this.ctx.storage.put(`code:${await sha(code)}`, Date.now() + 15 * 60_000); return json({ code: code.replace(/(.{4})(?=.)/g, '$1-') }); }
    if (pad === '/api/beheer/uit' && req.method === 'POST') { const t = req.headers.get('cookie')!.split(/;\s*/).find((c) => c.startsWith(`${KOEK}=`))!.slice(KOEK.length + 1); await this.ctx.storage.delete(`sessie:${await sha(t)}`); return json({ ok: true }, 200, { 'set-cookie': `${KOEK}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict` }); }
    if (pad === '/api/beheer/live') { const r = this.open('beheer', { r: 'beheer', kijkt: null }, req); if (r.status === 101) { const l = await this.diensten(); for (const b of this.beheer()) this.stuur(b, { t: 'diensten', lijst: l }); this.meld(); } return r; }
    return json({ fout: 'Niet gevonden' }, 404);
  }
  private open(soort: 'speler' | 'beheer', bij: Bij, req: Request): Response {
    if (req.headers.get('upgrade') !== 'websocket') return json({ fout: 'Alleen voor een live verbinding' }, 426); if (this.ctx.getWebSockets(soort).length >= (soort === 'speler' ? 200 : 20)) return json({ fout: 'Het is te druk' }, 503);
    const { 0: klant, 1: server } = new WebSocketPair(); this.ctx.acceptWebSocket(server, [soort]); server.serializeAttachment(bij); return new Response(null, { status: 101, webSocket: klant });
  }
  async webSocketMessage(ws: WebSocket, ruw: string | ArrayBuffer): Promise<void> {
    if (typeof ruw !== 'string' || ruw.length > 600_000) return; const x = this.wie(ws); let d: VanSpeler | VanBeheer; try { d = JSON.parse(ruw) as typeof d; } catch { return; } if (!x || !d || typeof d !== 'object') return;
    if (x.r === 'speler') {
      const q = d as VanSpeler;
      if (q.t === 'ik' && isId(q.id)) { for (const w of this.spelers()) { const y = this.wie(w); if (w !== ws && y?.r === 'speler' && y.id === q.id) w.close(4001, 'Ergens anders geopend'); } ws.serializeAttachment({ ...x, id: q.id, naam: naamVan(q.naam) }); this.stuur(ws, { t: 'kijkers', n: this.kijkers(q.id).length }); this.meld(); }
      if (!x.id) return;
      if (q.t === 'kort' && q.kort) { const k = q.kort, g = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0); ws.serializeAttachment({ ...x, kort: { klok: String(k.klok).slice(0, 5), tempo: g(k.tempo), pauze: !!k.pauze, open: g(k.open), wacht: g(k.wacht), gesprek: String(k.gesprek ?? '').slice(0, 60), gem: g(k.gem), klaar: g(k.klaar) } }); this.meld(); }
      if (q.t === 'stand') for (const b of this.kijkers(x.id)) try { b.send(`{"t":"stand","id":${JSON.stringify(x.id)},"s":${JSON.stringify(q.s)}}`); } catch { /* weg */ }
      if (q.t === 'klaar' && q.dienst && Array.isArray(q.dienst.lijst) && q.dienst.lijst.length) {
        const op = Date.now(), l = q.dienst.lijst.slice(0, 60).map((c) => ({ titel: String(c?.titel ?? '').slice(0, 40), cijfer: Math.max(1, Math.min(10, Number(c?.cijfer) || 1)) })), r: Dienst = { op, naam: x.naam, gem: Math.round((l.reduce((a, c) => a + c.cijfer, 0) / l.length) * 10) / 10, duur: Math.max(0, Math.min(20000, Number(q.dienst.duur) || 0)), drukte: ['rustig', 'normaal', 'druk'].includes(q.dienst.drukte) ? q.dienst.drukte : 'rustig', lijst: l };
        await this.ctx.storage.put(`dienst:${op}:${x.id.slice(0, 8)}`, r); const alle = [...(await this.ctx.storage.list({ prefix: 'dienst:' })).keys()]; if (alle.length > 300) await this.ctx.storage.delete(alle.slice(0, alle.length - 300)); const nieuw = await this.diensten(); for (const b of this.beheer()) this.stuur(b, { t: 'diensten', lijst: nieuw });
      }
      return;
    }
    const q = d as VanBeheer, naar = (id: string, m: NaarSpeler) => { for (const w of this.spelers()) { const y = this.wie(w); if (y?.r === 'speler' && y.id === id) this.stuur(w, m); } };
    if (q.t === 'kijk') { const oud = x.kijkt; ws.serializeAttachment({ r: 'beheer', kijkt: isId(q.id) ? q.id : null }); if (oud) this.telKijkers(oud); if (isId(q.id)) this.telKijkers(q.id); this.meld(); }
    if (q.t === 'bericht' && typeof q.tekst === 'string' && q.tekst.trim()) naar(q.id, { t: 'bericht', tekst: q.tekst.trim().slice(0, 200) });
    if (q.t === 'melding') { const m = MELDINGEN.find((y) => y.id === q.m); if (m?.waar[q.w]) naar(q.id, { t: 'melding', m: m.id, w: q.w }); }
  }
  webSocketClose(ws: WebSocket): void { this.weg(ws); }
  webSocketError(ws: WebSocket): void { this.weg(ws); }
  private weg(ws: WebSocket): void { const x = this.wie(ws); if (x?.r === 'beheer' && x.kijkt) { ws.serializeAttachment({ r: 'beheer', kijkt: null }); this.telKijkers(x.kijkt); } if (x?.r === 'speler' && x.id) { ws.serializeAttachment({ ...x, id: '' }); for (const b of this.kijkers(x.id)) this.stuur(b, { t: 'weg', id: x.id }); } this.meld(); }
}
