import { MAXGETYPT, type NaarPaneel, type NaarPc, type Paneeltoestel, type VanPaneel, type VanPc } from '../spel/toets';
import { Rem } from './veilig';

/**
 * Een telefoon of tablet als bedieningspaneel naast de pc. Dit deel hoort bij het object van één speler en geeft alleen door:
 * de pc stuurt wat er op de knoppen staat, het paneel stuurt terug welke knop is ingedrukt. De sleutel van een paneel geeft
 * geen toegang tot het account, en van die sleutel bewaren we alleen een hash.
 */
const HOUDBAAR = 30 * 86_400_000,
  MAXPANEEL = 4,
  V = 'paneel:';
interface Rij {
  id: string;
  naam: string;
  sinds: number;
  /** werkt tot; schuift op bij gebruik */ tot: number;
}
interface Wie {
  als: 'pc' | 'paneel';
  id: string;
}
/** Een duidelijk nee. Een code vanaf 4000 betekent dat de browser het niet opnieuw probeert. */
export function weiger(code: number, tekst: string): Response {
  const { 0: klant, 1: server } = new WebSocketPair();
  server.accept();
  server.close(code, tekst);
  return new Response(null, { status: 101, webSocket: klant });
}

export class Koppelingen {
  private rem = new Rem(150);
  private codeOp = 0;
  constructor(
    private ctx: DurableObjectState,
    private hulp: {
      sha: (s: string) => Promise<string>;
      los: (n: number) => string;
      code: () => Promise<{ code: string; tot: number } | null>;
    },
  ) {}
  private rijen = async (): Promise<[string, Rij][]> => [...(await this.ctx.storage.list<Rij>({ prefix: V }))];
  private wie = (ws: WebSocket): Wie | null => ws.deserializeAttachment() as Wie | null;
  private van = (als: Wie['als'], behalve?: WebSocket): WebSocket[] =>
    this.ctx.getWebSockets(als).filter((w) => w !== behalve && !!this.wie(w));
  private stuur(l: WebSocket[], d: NaarPc | NaarPaneel | string): void {
    const t = typeof d === 'string' ? d : JSON.stringify(d);
    for (const w of l)
      try {
        w.send(t);
      } catch {
        /* al weg */
      }
  }
  private sluit(l: WebSocket[], code: number, tekst: string): void {
    for (const w of l) {
      w.serializeAttachment(null);
      try {
        w.close(code, tekst);
      } catch {
        /* al weg */
      }
    }
  }
  private async vertel(vers = false, behalve?: WebSocket): Promise<void> {
    const pc = this.van('pc', behalve);
    if (!pc.length) return;
    const aan = new Set(this.van('paneel', behalve).map((w) => this.wie(w)!.id));
    this.stuur(pc, {
      t: 'toestellen',
      l: (await this.rijen())
        .map(([, r]): Paneeltoestel => ({ id: r.id, naam: r.naam, sinds: r.sinds, aan: aan.has(r.id) }))
        .sort((a, b) => a.sinds - b.sinds),
      ...(vers ? { vers: true as const } : {}),
    });
  }

  /** Een nieuw toestel erbij. Het oudste valt af als er te veel zijn. */
  async maak(naam: string): Promise<string> {
    const nu = Date.now(),
      t = this.hulp.los(32),
      alle = (await this.rijen()).sort((a, b) => a[1].sinds - b[1].sinds),
      oud = alle.filter(([, r], n) => r.tot < nu || n <= alle.length - MAXPANEEL);
    for (const [k, r] of oud) {
      await this.ctx.storage.delete(k);
      this.sluit(
        this.van('paneel').filter((w) => this.wie(w)!.id === r.id),
        4001,
        'Ontkoppeld',
      );
    }
    await this.ctx.storage.put(`${V}${await this.hulp.sha(t)}`, {
      id: this.hulp.los(6),
      naam,
      sinds: nu,
      tot: nu + HOUDBAAR,
    } satisfies Rij);
    await this.vertel();
    return t;
  }
  async ken(token: string): Promise<Rij | null> {
    const k = `${V}${await this.hulp.sha(token)}`,
      r = await this.ctx.storage.get<Rij>(k),
      nu = Date.now();
    if (!r) return null;
    if (r.tot < nu) {
      await this.ctx.storage.delete(k);
      return null;
    }
    if (r.tot - nu < HOUDBAAR - 86_400_000) await this.ctx.storage.put(k, { ...r, tot: nu + HOUDBAAR });
    return r;
  }
  async weg(id: string): Promise<void> {
    for (const [k, r] of await this.rijen()) if (r.id === id) await this.ctx.storage.delete(k);
    this.sluit(
      this.van('paneel').filter((w) => this.wie(w)!.id === id),
      4001,
      'Ontkoppeld',
    );
    await this.vertel();
  }
  async vergeetToken(token: string): Promise<void> {
    const r = await this.ken(token);
    if (r) await this.weg(r.id);
  }
  /** Overal uitloggen ontkoppelt ook alle toestellen. */
  async leeg(): Promise<void> {
    const k = (await this.rijen()).map(([x]) => x);
    if (k.length) await this.ctx.storage.delete(k);
    this.dicht(4001, 'Ontkoppeld');
  }
  dicht(code: number, tekst: string): void {
    this.sluit([...this.van('pc'), ...this.van('paneel')], code, tekst);
  }

  async open(als: Wie['als'], id: string): Promise<Response> {
    const { 0: klant, 1: server } = new WebSocketPair(); // Eén pc-venster en één tabblad per toestel tegelijk: het nieuwste telt.
    this.sluit(
      this.van(als).filter((w) => als === 'pc' || this.wie(w)!.id === id),
      4002,
      'Ergens anders geopend',
    );
    this.ctx.acceptWebSocket(server, [als]);
    server.serializeAttachment({ als, id } satisfies Wie);
    if (als === 'pc') this.stuur(this.van('paneel'), { t: 'pc', aan: true });
    else this.stuur([server], { t: 'pc', aan: this.van('pc').length > 0 });
    await this.vertel(true);
    return new Response(null, { status: 101, webSocket: klant });
  }
  async bericht(ws: WebSocket, ruw: string | ArrayBuffer): Promise<void> {
    const w = this.wie(ws);
    if (!w || this.rem.teVeel(ws) || typeof ruw !== 'string' || ruw.length > 40_000) return;
    let d: VanPc | VanPaneel;
    try {
      d = JSON.parse(ruw) as VanPc | VanPaneel;
    } catch {
      return;
    }
    if (!d || typeof d !== 'object') return;
    if (w.als === 'paneel') {
      if (d.t === 'druk' && typeof d.id === 'string' && d.id.length <= 90)
        this.stuur(this.van('pc'), { t: 'druk', id: d.id });
      if (
        d.t === 'typ' &&
        typeof d.bij === 'string' &&
        d.bij.length <= 40 &&
        typeof d.tekst === 'string' &&
        d.tekst.length <= MAXGETYPT
      )
        this.stuur(this.van('pc'), { t: 'typ', bij: d.bij, tekst: d.tekst });
      return;
    }
    if (d.t === 'dek') this.stuur(this.van('paneel'), ruw);
    else if (d.t === 'weg' && typeof d.id === 'string') await this.weg(d.id);
    else if (d.t === 'code') {
      const nu = Date.now();
      if (nu - this.codeOp < 1500) return;
      this.codeOp = nu;
      const c = await this.hulp.code();
      this.stuur(
        [ws],
        c ? { t: 'code', ...c } : { t: 'fout', tekst: 'Je maakte te veel codes. Probeer het later weer.' },
      );
    }
  }
  async weggevallen(ws: WebSocket): Promise<void> {
    const w = this.wie(ws);
    if (!w) return;
    ws.serializeAttachment(null);
    if (w.als === 'pc') {
      if (!this.van('pc', ws).length) this.stuur(this.van('paneel'), { t: 'pc', aan: false });
    } else await this.vertel(false, ws);
  }
}
