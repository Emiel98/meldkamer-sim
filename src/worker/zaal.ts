import { DurableObject } from 'cloudflare:workers';
import { MELDINGEN, WAREN } from '../spel/meldingen';

import type { SpelerInfo } from '../spel/account';
import { GEWOON, kortKorps, type Korps, type Korpskort } from '../spel/korps';
import { NL } from '../spel/nederland';
import { doeRegels, STANDAARDREGELS, type BeheerActie, type Logregel, type RegelActie, type Regels } from '../spel/regels';
import { keurKamer, type Kamer } from '../spel/kamer';
import type { Speler } from './account';
import type { Aanwezig, Dienst, Kort, NaarBeheer, NaarSpeler, Openbaar, VanBeheer, VanSpeler } from '../spel/live';

/** Wat iedereen van een eigen meldkamer ziet in de lijst. */
export interface KamerInfo { id: string; naam: string; uitleg: string; maker: string; eenheden: number; plekken: number; openbaar: boolean; op: number; keer: number }
type Bewaard = KamerInfo & { slot: string };

/** Wie er nu speelt en wie er meekijkt. Standen gaan alleen door als een beheerder echt kijkt; er wordt geen gesprek bewaard. */
type Bij = { r: 'speler'; id: string; naam: string; sinds: number; kort?: Kort } | { r: 'beheer'; kijkt: string | null; toestel: string };
const KOEK = '__Host-meldkamer', DUUR = 180 * 86400, te = new TextEncoder();
const b64 = (b: ArrayBuffer | Uint8Array): string => btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const sha = async (s: string): Promise<string> => b64(await crypto.subtle.digest('SHA-256', te.encode(s)));
const TEKENS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const schoon = (v: unknown): string => (typeof v === 'string' ? v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 40) : '');
const json = (d: unknown, status = 200, extra: Record<string, string> = {}): Response => Response.json(d, { status, headers: { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...extra } });
const toestelVan = (req: Request): string => { const u = req.headers.get('user-agent') ?? ''; return /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows' : /Mac OS/.test(u) ? 'Mac' : /Linux/.test(u) ? 'Linux' : 'Onbekend toestel'; };
const naamVan = (v: unknown): string => (typeof v === 'string' ? v.normalize('NFC').replace(/[^\p{L}\p{N} _.-]/gu, '').trim().slice(0, 24) : '') || 'Centralist';
const isId = (v: unknown): v is string => typeof v === 'string' && /^[\w-]{8,40}$/.test(v);

export class Zaal extends DurableObject<{ OPSLAG: KVNamespace; SPELER: DurableObjectNamespace<Speler> }> {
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

  /* Regels die de beheerder instelt, en het logboek van wat hij deed. */
  private async regels(): Promise<Regels> { return { ...STANDAARDREGELS, ...(await this.ctx.storage.get<Regels>('regels')) }; }
  async regelTekst(): Promise<string> { return JSON.stringify(await this.regels()); }
  private async log(toestel: string, wat: string): Promise<void> { const t = Date.now(); await this.ctx.storage.put(`log:${t}:${b64(crypto.getRandomValues(new Uint8Array(3)))}`, { t, wat: wat.slice(0, 200), toestel } satisfies Logregel); const l = [...(await this.ctx.storage.list({ prefix: 'log:', limit: 700 })).keys()]; if (l.length > 500) await this.ctx.storage.delete(l.slice(0, Math.min(128, l.length - 500))); }
  /** Laat iedereen die nu speelt de regels en zijn korps opnieuw ophalen. */
  private seintje(naam = ''): void { for (const w of this.spelers()) { const x = this.wie(w); if (x?.r === 'speler' && x.id && (!naam || x.naam.toLowerCase() === naam.toLowerCase())) this.stuur(w, { t: 'regels' }); } }

  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url), pad = url.pathname, o = req.headers.get('origin'); if (o ? o !== url.origin : req.method !== 'GET' || req.headers.get('upgrade') === 'websocket') return json({ fout: 'Niet toegestaan' }, 403);
    if (pad === '/api/live') return this.open('speler', { r: 'speler', id: '', naam: '', sinds: Date.now() }, req);
    if (pad === '/api/beheer/in' && req.method === 'POST') {
      const ip = req.headers.get('cf-connecting-ip') ?? 'x', nu = Date.now(), p = this.pogingen.get(ip); if (this.pogingen.size > 500) this.pogingen.clear(); const n = p && p.tot > nu ? p.n + 1 : 1; this.pogingen.set(ip, { n, tot: p && p.tot > nu ? p.tot : nu + 3600_000 }); if (n > 6) return json({ fout: 'Te veel pogingen. Wacht een uur en probeer het opnieuw.' }, 429);
      const d = await req.json().catch(() => null) as { code?: unknown } | null, code = schoon(d?.code), h = await sha(code); if (code.length < 12) return json({ fout: 'Deze code klopt niet of is al gebruikt.' }, 401);
      // Een code werkt één keer. De eerste code zet de eigenaar klaar in KV, volgende codes maakt de beheerder zelf.
      const hier = await this.ctx.storage.get<number>(`code:${h}`), kv = hier === undefined && !(await this.ctx.storage.get(`op:${h}`)) ? await this.env.OPSLAG.get(`beheercode:${h}`) : null; if (!((hier ?? 0) > nu) && !kv) return json({ fout: 'Deze code klopt niet of is al gebruikt.' }, 401);
      await this.ctx.storage.put(`op:${h}`, nu); await this.ctx.storage.delete(`code:${h}`); if (kv) await this.env.OPSLAG.delete(`beheercode:${h}`);
      const t = b64(crypto.getRandomValues(new Uint8Array(32))); await this.ctx.storage.put(`sessie:${await sha(t)}`, nu + DUUR * 1000); this.pogingen.delete(ip); await this.log(toestelVan(req), 'Ingelogd in het beheer'); return json({ ok: true }, 200, { 'set-cookie': `${KOEK}=${t}; Path=/; Max-Age=${DUUR}; HttpOnly; Secure; SameSite=Strict` });
    }
    if (!(await this.mag(req))) return json({ fout: 'Log eerst in als beheerder.' }, 401);
    const toestel = toestelVan(req);
    if (pad === '/api/beheer/log' && req.method === 'GET') return json({ log: [...(await this.ctx.storage.list<Logregel>({ prefix: 'log:', reverse: true, limit: 200 })).values()] });
    if (pad === '/api/beheer/regels' && req.method === 'GET') return json({ regels: await this.regels() });
    if (pad === '/api/beheer/regels' && req.method === 'POST') { const t = await req.text(); if (t.length > 20_000) return json({ fout: 'Dit is te veel.' }, 413); let a: RegelActie; try { a = JSON.parse(t) as RegelActie; } catch { return json({ fout: 'Onleesbaar' }, 400); } const u = doeRegels(await this.regels(), a, NL, GEWOON, Date.now(), b64(crypto.getRandomValues(new Uint8Array(6)))); if ('fout' in u) return json(u, 400); await this.ctx.storage.put('regels', u.r); await this.log(toestel, u.wat); this.seintje(); return json({ regels: u.r, wat: u.wat }); }
    if (pad === '/api/beheer/korps' && req.method === 'POST') {
      const d = await req.json().catch(() => null) as { sleutel?: string; actie?: BeheerActie } | null, a = typeof d?.sleutel === 'string' ? await this.ctx.storage.get<SpelerInfo>(`account:${d.sleutel}`) : undefined; if (!a) return json({ fout: 'Deze speler bestaat niet meer.' }, 404);
      const r = await this.env.SPELER.get(this.env.SPELER.idFromName(a.sleutel)).beheerKorps(d!.actie ? JSON.stringify(d!.actie) : null, await this.regelTekst()); if ('fout' in r) return json(r, 400); const k = r.korps ? JSON.parse(r.korps) as Korps : null; await this.korpsGezien(a.sleutel, k ? kortKorps(k) : null); if (d!.actie) { await this.log(toestel, `${a.naam}: ${r.wat}`); this.seintje(a.naam); } return json({ korps: k, wat: r.wat });
    }
    if (pad === '/api/beheer/ik' && req.method === 'GET') return json({ ok: true });
    if (pad === '/api/beheer/code' && req.method === 'POST') { const code = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => TEKENS[b & 31]).join(''); await this.ctx.storage.put(`code:${await sha(code)}`, Date.now() + 15 * 60_000); await this.log(toestel, 'Code gemaakt voor een ander toestel'); return json({ code: code.replace(/(.{4})(?=.)/g, '$1-') }); }
    if (pad === '/api/beheer/uit' && req.method === 'POST') { const t = req.headers.get('cookie')!.split(/;\s*/).find((c) => c.startsWith(`${KOEK}=`))!.slice(KOEK.length + 1); await this.ctx.storage.delete(`sessie:${await sha(t)}`); await this.log(toestel, 'Uitgelogd'); return json({ ok: true }, 200, { 'set-cookie': `${KOEK}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict` }); }
    if (pad === '/api/beheer/kamers' && req.method === 'GET') return json({ kamers: (await this.kamers()).map(({ slot: _s, ...k }) => k) });
    if (pad === '/api/beheer/kamerweg' && req.method === 'POST') { const d = await req.json().catch(() => null) as { id?: string } | null; const m = typeof d?.id === 'string' ? await this.ctx.storage.get<Bewaard>(`kamer:${d.id}`) : undefined; if (m) { await this.ctx.storage.delete([`kamer:${m.id}`, `kdata:${m.id}`]); await this.log(toestel, `Eigen meldkamer verwijderd: ${m.naam}, van ${m.maker}`); } return json({ ok: true }); }
    if (pad === '/api/beheer/spelers' && req.method === 'GET') return json({ spelers: await this.accounts() });
    if (pad === '/api/beheer/speler' && req.method === 'POST') {
      const d = await req.json().catch(() => null) as { sleutel?: string; doe?: string } | null, a = typeof d?.sleutel === 'string' ? await this.ctx.storage.get<SpelerInfo>(`account:${d.sleutel}`) : undefined; if (!a) return json({ fout: 'Deze speler bestaat niet meer.' }, 404); const s = this.env.SPELER.get(this.env.SPELER.idFromName(a.sleutel));
      if (d!.doe === 'code') { await this.log(toestel, `${a.naam}: nieuwe herstelcode gemaakt`); return json({ code: await s.beheerCode() }); } if (d!.doe === 'dicht' || d!.doe === 'open') { await s.beheerDicht(d!.doe === 'dicht'); await this.ctx.storage.put(`account:${a.sleutel}`, { ...a, dicht: d!.doe === 'dicht' }); await this.log(toestel, `${a.naam}: ${d!.doe === 'dicht' ? 'geblokkeerd' : 'blokkade weggehaald'}`); return json({ ok: true }); }
      if (d!.doe === 'wis') { const k = await s.beheerWis(); await this.wisAccount(a.sleutel, k.sleutel, k.kamer); await this.log(toestel, `${a.naam}: account verwijderd`); return json({ ok: true }); } return json({ fout: 'Onbekende opdracht' }, 400);
    }
    if (pad === '/api/beheer/live') { const r = this.open('beheer', { r: 'beheer', kijkt: null, toestel }, req); if (r.status === 101) { const l = await this.diensten(); for (const b of this.beheer()) this.stuur(b, { t: 'diensten', lijst: l }); this.meld(); } return r; }
    return json({ fout: 'Niet gevonden' }, 404);
  }
  /* Openbare diensten: wie een dienst openzet, staat in de lijst op het beginscherm. */
  async sessie(code: string, x: Openbaar | null): Promise<void> { if (x) await this.ctx.storage.put(`sessie-open:${code}`, { ...x, op: Date.now() }); else await this.ctx.storage.delete(`sessie-open:${code}`); }
  async sessies(): Promise<Openbaar[]> { const uit: Openbaar[] = []; for (const [k, v] of await this.ctx.storage.list<Openbaar & { op: number }>({ prefix: 'sessie-open:', limit: 60 })) if (Date.now() - v.op > 8 * 3600_000) await this.ctx.storage.delete(k); else uit.push({ code: v.code, titel: v.titel, leden: v.leden, kamer: v.kamer }); return uit; }

  /* Eigen meldkamers. Alleen wie de sleutel heeft, kan er een wijzigen. */
  private async kamers(): Promise<Bewaard[]> { return [...(await this.ctx.storage.list<Bewaard>({ prefix: 'kamer:', limit: 500 })).values()].sort((a, b) => b.keer - a.keer || b.op - a.op); }
  async lijstKamers(): Promise<KamerInfo[]> { return (await this.kamers()).filter((k) => k.openbaar).slice(0, 200).map(({ slot: _s, ...k }) => k); }
  async kamer(id: string, tel = false): Promise<Kamer | null> { const k = await this.ctx.storage.get<Kamer>(`kdata:${id}`); if (k && tel) { const m = await this.ctx.storage.get<Bewaard>(`kamer:${id}`); if (m) await this.ctx.storage.put(`kamer:${id}`, { ...m, keer: m.keer + 1 }); } return k ?? null; }
  async bewaarKamer(ruw: unknown, sleutel: string, maker: string, openbaar: boolean): Promise<{ id: string } | { fout: string }> {
    const k = keurKamer(ruw); if ('fout' in k) return k; if (!/^[\w-]{24,80}$/.test(sleutel)) return { fout: 'De sleutel van dit toestel klopt niet.' }; const slot = await sha(sleutel), oud = k.kamer.id === 'nieuw' ? undefined : await this.ctx.storage.get<Bewaard>(`kamer:${k.kamer.id}`); if (oud && oud.slot !== slot) return { fout: 'Deze meldkamer is van iemand anders. Maak eerst een kopie.' };
    if (!oud) { const alle = await this.kamers(); if (alle.length >= 500) return { fout: 'Er zijn nu te veel meldkamers.' }; if (alle.filter((x) => x.slot === slot).length >= 10) return { fout: 'Je hebt al tien meldkamers. Verwijder er eerst een.' }; }
    const id = oud?.id ?? b64(crypto.getRandomValues(new Uint8Array(9))), kamer: Kamer = { ...k.kamer, id }; await this.ctx.storage.put(`kdata:${id}`, kamer); await this.ctx.storage.put(`kamer:${id}`, { id, naam: kamer.naam, uitleg: kamer.uitleg, maker: naamVan(maker), eenheden: kamer.eenheden.length, plekken: kamer.plekken.length, openbaar, op: Date.now(), keer: oud?.keer ?? 0, slot } satisfies Bewaard); return { id };
  }
  async wisKamer(id: string, sleutel: string): Promise<boolean> { const m = await this.ctx.storage.get<Bewaard>(`kamer:${id}`); if (!m || m.slot !== (await sha(sleutel))) return false; await this.ctx.storage.delete([`kamer:${id}`, `kdata:${id}`]); return true; }

  /* Accounts: een lijst voor beheer. De gegevens zelf staan bij de speler, in `Speler`. */
  private async accounts(): Promise<SpelerInfo[]> { return [...(await this.ctx.storage.list<SpelerInfo>({ prefix: 'account:', limit: 1000 })).values()].sort((a, b) => b.gezien - a.gezien); }
  async accountGezien(sleutel: string, x: { naam: string; n: number; gem: number; gemaakt?: number; korps?: Korpskort | null }): Promise<void> { const oud = await this.ctx.storage.get<SpelerInfo>(`account:${sleutel}`), nu = Date.now(), korps = x.korps === undefined ? oud?.korps ?? null : x.korps; if (oud && !x.gemaakt && oud.n === x.n && oud.gem === x.gem && JSON.stringify(oud.korps ?? null) === JSON.stringify(korps) && nu - oud.gezien < 600_000) return; await this.ctx.storage.put(`account:${sleutel}`, { sleutel, naam: x.naam, gemaakt: x.gemaakt ?? oud?.gemaakt ?? nu, gezien: nu, n: x.n, gem: x.gem, dicht: !x.gemaakt && !!oud?.dicht, korps: x.gemaakt ? null : korps } satisfies SpelerInfo); }
  async korpsGezien(sleutel: string, korps: Korpskort | null): Promise<void> { const oud = await this.ctx.storage.get<SpelerInfo>(`account:${sleutel}`); if (oud) await this.ctx.storage.put(`account:${sleutel}`, { ...oud, korps } satisfies SpelerInfo); }
  /** De meldkamer van een korps staat niet in de lijst, maar is wel op te halen met zijn nummer. */
  async zetKorpsKamer(k: Kamer, weg: string): Promise<void> { await this.ctx.storage.put(`kdata:${k.id}`, k); if (weg) await this.ctx.storage.delete(`kdata:${weg}`); }
  async wisAccount(sleutel: string, kamersleutel: string, kamer = ''): Promise<void> { await this.ctx.storage.delete(`account:${sleutel}`); if (kamer) for (const k of (await this.ctx.storage.list({ prefix: `kdata:${kamer.replace(/\d+$/, '')}` })).keys()) await this.ctx.storage.delete(k); if (!kamersleutel) return; for (const k of await this.van(kamersleutel)) await this.ctx.storage.delete([`kamer:${k.id}`, `kdata:${k.id}`]); }
  private async van(sleutel: string): Promise<Bewaard[]> { const slot = await sha(sleutel); return (await this.kamers()).filter((k) => k.slot === slot); }
  async mijnKamers(sleutel: string): Promise<{ id: string; naam: string }[]> { return (await this.van(sleutel)).sort((a, b) => b.op - a.op).map(({ id, naam }) => ({ id, naam })); }
  async verhuisKamers(oud: string, nieuw: string): Promise<number> { const l = await this.van(oud), slot = await sha(nieuw); for (const k of l) await this.ctx.storage.put(`kamer:${k.id}`, { ...k, slot }); return l.length; }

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
      if (q.t === 'kort' && q.kort) { const k = q.kort, g = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0); ws.serializeAttachment({ ...x, kort: { klok: String(k.klok).slice(0, 5), tempo: g(k.tempo), pauze: !!k.pauze, open: g(k.open), wacht: g(k.wacht), gesprek: String(k.gesprek ?? '').slice(0, 60), gem: g(k.gem), klaar: g(k.klaar), samen: g(k.samen), kamer: String(k.kamer ?? '').slice(0, 50) } }); this.meld(); }
      if (q.t === 'stand') for (const b of this.kijkers(x.id)) try { b.send(`{"t":"stand","id":${JSON.stringify(x.id)},"p":${JSON.stringify(q.p)}}`); } catch { /* weg */ }
      if (q.t === 'klaar' && q.dienst && Array.isArray(q.dienst.lijst) && q.dienst.lijst.length) {
        const op = Date.now(), l = q.dienst.lijst.slice(0, 60).map((c) => ({ titel: String(c?.titel ?? '').slice(0, 40), cijfer: Math.max(1, Math.min(10, Number(c?.cijfer) || 1)) })), r: Dienst = { op, naam: x.naam, gem: Math.round((l.reduce((a, c) => a + c.cijfer, 0) / l.length) * 10) / 10, duur: Math.max(0, Math.min(20000, Number(q.dienst.duur) || 0)), drukte: ['rustig', 'normaal', 'druk'].includes(q.dienst.drukte) ? q.dienst.drukte : 'rustig', lijst: l };
        await this.ctx.storage.put(`dienst:${op}:${x.id.slice(0, 8)}`, r); const alle = [...(await this.ctx.storage.list({ prefix: 'dienst:' })).keys()]; if (alle.length > 300) await this.ctx.storage.delete(alle.slice(0, alle.length - 300)); const nieuw = await this.diensten(); for (const b of this.beheer()) this.stuur(b, { t: 'diensten', lijst: nieuw });
      }
      return;
    }
    const q = d as VanBeheer, naar = (id: string, m: NaarSpeler) => { for (const w of this.spelers()) { const y = this.wie(w); if (y?.r === 'speler' && y.id === id) this.stuur(w, m); } };
    if (q.t === 'kijk') { const oud = x.kijkt; ws.serializeAttachment({ r: 'beheer', kijkt: isId(q.id) ? q.id : null, toestel: x.toestel }); if (isId(q.id) && q.id !== oud) await this.log(x.toestel, `Meegekeken met ${this.naamBij(q.id)}`); if (oud) this.telKijkers(oud); if (isId(q.id)) this.telKijkers(q.id); this.meld(); }
    if (q.t === 'bericht' && typeof q.tekst === 'string' && q.tekst.trim()) { const m: NaarSpeler = { t: 'bericht', tekst: q.tekst.trim().slice(0, 200) }; if (q.id) naar(q.id, m); else for (const w of this.spelers()) this.stuur(w, m); await this.log(x.toestel, `Bericht aan ${q.id ? this.naamBij(q.id) : 'iedereen die speelt'}: ${m.tekst}`); }
    if (q.t === 'melding') { const m = MELDINGEN.find((y) => y.id === q.m); if (m && Number.isInteger(q.w) && q.w >= 0 && q.w < WAREN) { naar(q.id, { t: 'melding', m: m.id, w: q.w }); await this.log(x.toestel, `Melding gestuurd naar ${this.naamBij(q.id)}`); } }
  }
  private naamBij(id: string): string { return this.lijst().find((l) => l.id === id)?.naam ?? 'een speler'; }
  webSocketClose(ws: WebSocket): void { this.weg(ws); }
  webSocketError(ws: WebSocket): void { this.weg(ws); }
  private weg(ws: WebSocket): void { const x = this.wie(ws); if (x?.r === 'beheer' && x.kijkt) { ws.serializeAttachment({ r: 'beheer', kijkt: null, toestel: x.toestel }); this.telKijkers(x.kijkt); } if (x?.r === 'speler' && x.id) { ws.serializeAttachment({ ...x, id: '' }); for (const b of this.kijkers(x.id)) this.stuur(b, { t: 'weg', id: x.id }); } this.meld(); }
}
