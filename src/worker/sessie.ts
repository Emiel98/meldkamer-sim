import { DurableObject } from 'cloudflare:workers';
import { LEIDERACTIES, MAXLEDEN, type Lid, type NaarLid, type Praatje, type VanLid } from '../spel/live';
import { keurTaken, oudeWerkplek, taakTekst, TAKEN, type Taak } from '../spel/taken';
import { type Geheim, splits } from '../spel/geheim';
import { chatbericht, NETWEG } from '../spel/bericht';
import { Rem } from './veilig';
import { naamSleutel } from '../spel/account';
import type { Speler } from './account';
import { premiumMag } from '../spel/premium';
import type { Regels } from '../spel/regels';
import type { Zaal } from './zaal';

/** Eén dienst met meer spelers. De browser van de leider rekent; dit doorgeefluik weet alleen wie er is. */
interface Wie {
  id: string;
  wie: string;
  naam: string;
  taken: Taak[];
  /** de leider koos deze taken */ vast?: boolean;
  sinds: number;
}
interface Info {
  titel: string;
  openbaar: boolean;
  kamer: string;
  /** wiens browser nu rekent */ leider: string;
  /** van wie de dienst is; die leidt altijd als hij er is */ baas?: string;
  van?: string;
}
const schoon = (v: unknown, n: number, anders = ''): string =>
  (typeof v === 'string'
    ? v
        .normalize('NFC')
        .replace(/[^\p{L}\p{N}\p{P}\p{Zs}+=]/gu, '')
        .replace(/[<>]/g, '')
        .trim()
        .slice(0, n)
    : '') || anders;
const isId = (v: unknown): v is string => typeof v === 'string' && /^[\w-]{8,40}$/.test(v);

export class Sessie extends DurableObject<{
  ZAAL: DurableObjectNamespace<Zaal>;
  SPELER: DurableObjectNamespace<Speler>;
}> {
  private speler = (naam: string) => this.env.SPELER.get(this.env.SPELER.idFromName(naamSleutel(naam)));
  private rem = new Rem(250);
  /** Spelnaam van het account achter deze verbinding. */
  private acc = (ws: WebSocket): string => {
    const t = this.ctx.getTags(ws).find((x) => x.startsWith('n:'));
    return t ? decodeURIComponent(t.slice(2)) : '';
  };
  private wie = (ws: WebSocket): Wie | null => ws.deserializeAttachment() as Wie | null;
  private alle = (): [WebSocket, Wie][] =>
    this.ctx.getWebSockets().flatMap((w) => {
      const x = this.wie(w);
      return x?.wie ? [[w, x] as [WebSocket, Wie]] : [];
    });
  private stuur(ws: WebSocket, d: NaarLid): void {
    try {
      ws.send(JSON.stringify(d));
    } catch {
      /* al weg */
    }
  }
  private naarAllen(d: NaarLid, behalve?: WebSocket): void {
    const t = JSON.stringify(d);
    for (const [w] of this.alle())
      if (w !== behalve)
        try {
          w.send(t);
        } catch {
          /* al weg */
        }
  }
  /** Diensten van voor `baas` horen bij wie als eerste binnenkwam, op plek 1. */
  private info = async (): Promise<Info | undefined> => {
    const i = await this.ctx.storage.get<Info>('info');
    if (i && !i.baas) {
      const p = [...(await this.ctx.storage.list<string>({ prefix: 'plek:' })).entries()].filter(([, v]) => v === '1');
      if (p.length === 1) {
        i.baas = p[0][0].slice(5);
        await this.ctx.storage.put('info', i);
      }
    }
    return i;
  };
  private baas = (i: Info): string => i.baas ?? i.leider;
  private ledenlijst = (i: Info): NaarLid => ({ t: 'leden', leden: this.leden(i), openbaar: i.openbaar, van: i.van });
  private leden(i: Info): Lid[] {
    return this.alle()
      .map(([, x]) => ({
        wie: x.wie,
        naam: x.naam,
        rol: taakTekst(x.taken ?? TAKEN),
        taken: x.taken ?? TAKEN,
        leider: x.id === i.leider,
        baas: x.id === this.baas(i),
        ...(x.vast && x.id !== this.baas(i) ? { vast: true } : {}),
      }))
      .sort((a, b) => a.wie.localeCompare(b.wie));
  }
  private praat(p: Omit<Praatje, 't'>): void {
    this.naarAllen({ t: 'chat', p: { ...p, t: Date.now() } });
  }
  /** De chat gaat ook naar de telefoon van wie niet kijkt of net wegviel. `Zaal` weet wie er kijkt. */
  private async chatBuiten(ik: string, naam: string, tekst: string): Promise<void> {
    const nu = Date.now(),
      weg = [...(await this.ctx.storage.list<number>({ prefix: 'net:' })).entries()],
      l = [
        ...this.alle().map(([w]) => naamSleutel(this.acc(w))),
        ...weg.filter(([, t]) => nu - t < NETWEG).map(([k]) => k.slice(4)),
      ].filter((s) => s && s !== ik),
      code = (await this.ctx.storage.get<string>('code')) ?? '';
    if (l.length)
      await this.env.ZAAL.get(this.env.ZAAL.idFromName('zaal')).chatBij(
        l,
        chatbericht(naam, tekst, `/?code=${code}`, code),
      );
  }
  /** Wat er nog moet gebeuren in deze dienst. Medespelers krijgen dit niet, alleen wie het rekenen overneemt. */
  private geheim: Map<string, unknown> | null = null;
  private laadGeheim = async (): Promise<Map<string, unknown>> =>
    (this.geheim ??= new Map(
      [...(await this.ctx.storage.list({ prefix: 'geheim:' })).entries()].map(([k, v]) => [k.slice(7), v]),
    ));
  private async bewaarGeheim(l: Geheim, vol: boolean): Promise<void> {
    const g = await this.laadGeheim();
    if (vol) {
      const nu = new Set(l.filter(([, v]) => v !== null).map(([k]) => k));
      l = [...l, ...[...g.keys()].filter((k) => !nu.has(k)).map((k): [string, null] => [k, null])];
    }
    // Alleen wat echt anders is, gaat naar de opslag.
    for (const [k, v] of l)
      if (v === null || v === undefined) {
        if (g.delete(k)) void this.ctx.storage.delete(`geheim:${k}`);
      } else if (JSON.stringify(g.get(k)) !== JSON.stringify(v)) {
        g.set(k, v);
        void this.ctx.storage.put(`geheim:${k}`, v);
      }
  }
  private async meld(i: Info | undefined): Promise<void> {
    const n = this.alle().length,
      code = await this.ctx.storage.get<string>('code');
    if (code)
      await this.env.ZAAL.get(this.env.ZAAL.idFromName('zaal')).sessie(
        code,
        i?.openbaar && n ? { code, titel: i.titel, leden: n, kamer: i.kamer } : null,
      );
  }

  async fetch(req: Request): Promise<Response> {
    if (req.headers.get('upgrade') !== 'websocket')
      return Response.json({ bestaat: !!(await this.info()) && this.alle().length > 0 });
    const code = new URL(req.url).searchParams.get('code')!;
    await this.ctx.storage.put('code', code);
    if (this.ctx.getWebSockets().length > MAXLEDEN + 4) return new Response('Vol', { status: 503 });
    const { 0: klant, 1: server } = new WebSocketPair();
    this.ctx.acceptWebSocket(server, [`n:${req.headers.get('x-speler') ?? ''}`]);
    return new Response(null, { status: 101, webSocket: klant });
  }
  async webSocketMessage(ws: WebSocket, ruw: string | ArrayBuffer): Promise<void> {
    if (this.rem.teVeel(ws) || typeof ruw !== 'string' || ruw.length > 900_000) return;
    let d: VanLid;
    try {
      d = JSON.parse(ruw) as VanLid;
    } catch {
      return;
    }
    if (!d || typeof d !== 'object') return;
    let x = this.wie(ws),
      i = await this.info();
    if (d.t === 'hoi') {
      if (x || !isId(d.id)) return;
      const anderen = this.alle();
      if (d.maak && !anderen.length) {
        i = {
          titel: schoon(d.maak.titel, 40, 'Dienst'),
          openbaar: !!d.maak.openbaar,
          kamer: schoon(d.maak.kamer, 50),
          leider: d.id,
          baas: d.id,
        };
        await this.ctx.storage.put('info', i);
      }
      // Een plek hoort bij het account dat hem kreeg. Met alleen het nummer van een ander kom je er niet op.
      const acc = this.acc(ws),
        van = await this.ctx.storage.get<string>(`van:${d.id}`);
      if (van !== undefined && van !== acc) {
        this.stuur(ws, { t: 'fout', tekst: 'Deze plek is van een andere speler.' });
        ws.close(4004, 'Niet van jou');
        return;
      }
      // Wie er al bij was, mag terug, ook als hij na een storing als eerste weer binnen is.
      const eigen = await this.ctx.storage.get<string>(`plek:${d.id}`);
      if (!i || (!anderen.length && !eigen && i.leider !== d.id)) {
        this.stuur(ws, { t: 'fout', tekst: 'Deze dienst bestaat niet meer. Controleer de code.' });
        ws.close(4004, 'Bestaat niet');
        return;
      }
      for (const [w, y] of anderen)
        if (y.id === d.id) {
          w.serializeAttachment(null);
          w.close(4001, 'Ergens anders geopend');
        }
      const bezet = new Set(this.alle().map(([, y]) => y.wie)),
        wie =
          eigen && !bezet.has(eigen)
            ? eigen
            : Array.from({ length: MAXLEDEN }, (_, n) => String(n + 1)).find((n) => !bezet.has(n));
      if (!wie) {
        this.stuur(ws, { t: 'fout', tekst: 'Deze dienst is vol.' });
        ws.close(4003, 'Vol');
        return;
      }
      const terug = anderen.some(([, y]) => y.id === d.id) || eigen === wie;
      const taak = await this.ctx.storage.get<Pick<Wie, 'taken' | 'vast'>>(`taak:${d.id}`);
      x = {
        id: d.id,
        wie,
        naam: acc || schoon(d.naam, 24, `Speler ${wie}`),
        taken: taak?.taken ?? TAKEN,
        ...(taak?.vast ? { vast: true } : {}),
        sinds: Date.now(),
      };
      ws.serializeAttachment(x);
      if (acc) await this.ctx.storage.delete(`net:${naamSleutel(acc)}`);
      await this.ctx.storage.put({ [`plek:${d.id}`]: wie, [`van:${d.id}`]: acc });
      if (this.baas(i) === d.id) i.van = x.naam;
      if (this.baas(i) === d.id && d.heeft && !this.leider(i)) i.leider = d.id;
      await this.ctx.storage.put('info', i);
      if (this.leider(i)) await this.ctx.storage.deleteAlarm();
      else await this.ctx.storage.setAlarm(Date.now() + 12000);
      const leden = this.leden(i);
      this.stuur(ws, {
        t: 'welkom',
        ik: wie,
        leider: i.leider === d.id,
        baas: this.baas(i) === d.id,
        van: i.van,
        code: (await this.ctx.storage.get<string>('code')) ?? '',
        titel: i.titel,
        openbaar: i.openbaar,
        leden,
        ...(i.leider === d.id ? { geheim: [...(await this.laadGeheim())] } : {}),
      });
      this.naarAllen(this.ledenlijst(i), ws);
      if (!terug && this.alle().length > 1) this.praat({ naam: '', tekst: `${x.naam} doet mee`, systeem: true });
      this.vraagVol(i);
      await this.meld(i);
      if (acc && !terug) {
        const bij = [
            ...new Set(
              this.alle().flatMap(([w]) => (w !== ws && this.acc(w) && this.acc(w) !== acc ? [this.acc(w)] : [])),
            ),
          ],
          code = (await this.ctx.storage.get<string>('code')) ?? '';
        this.ctx.waitUntil(
          Promise.allSettled(
            bij.length
              ? [this.speler(acc).kent(bij), ...bij.map((n) => this.speler(n).kent([acc]))]
              : d.maak
                ? [this.speler(acc).roepMaten(code)]
                : [],
          ),
        );
      }
      return;
    }
    if (!x || !i) return;
    const leider = x.id === i.leider,
      baas = x.id === this.baas(i);
    // De baas is terug en heeft de stand van wie waarnam: vanaf nu rekent zijn browser weer.
    if (d.t === 'leid' && baas && !leider) {
      const oud = this.leider(i);
      i.leider = x.id;
      await this.ctx.storage.put('info', i);
      await this.ctx.storage.deleteAlarm();
      const leden = this.leden(i);
      if (oud)
        this.stuur(oud, {
          t: 'welkom',
          ik: this.wie(oud)!.wie,
          leider: false,
          baas: false,
          van: i.van,
          code: (await this.ctx.storage.get<string>('code')) ?? '',
          titel: i.titel,
          openbaar: i.openbaar,
          leden,
        });
      this.stuur(ws, { t: 'leider', geheim: [...(await this.laadGeheim())] });
      this.naarAllen(this.ledenlijst(i));
      this.praat({ naam: '', tekst: `${x.naam} leidt de dienst weer`, systeem: true });
      this.vraagVol(i);
      await this.meld(i);
      return;
    }
    if (d.t === 'dicht' && baas) {
      for (const [w, y] of this.alle())
        if (y.id !== x.id) {
          this.stuur(w, { t: 'fout', tekst: `${x.naam} is gestopt met deze dienst.` });
          w.serializeAttachment(null);
          w.close(4005, 'Gestopt');
        }
      await this.meld(undefined);
      ws.serializeAttachment(null);
      await this.ctx.storage.deleteAlarm();
      this.geheim = null;
      await this.ctx.storage.deleteAll();
      return;
    }
    if (d.t === 'stand' && leider) {
      const deel = splits(d.p);
      if (!deel) return;
      await this.bewaarGeheim(deel.geheim, !!d.p.vol);
      const t = JSON.stringify({ t: 'stand', p: deel.open } satisfies NaarLid);
      for (const [w] of this.alle())
        if (w !== ws)
          try {
            w.send(t);
          } catch {
            /* weg */
          }
    }
    if (d.t === 'actie' && !leider && d.a && typeof d.a === 'object' && !LEIDERACTIES.includes(d.a.d)) {
      const l = this.leider(i);
      if (l) {
        if (d.a.d === 'sluit') {
          const regels = JSON.parse(await this.env.ZAAL.get(this.env.ZAAL.idFromName('zaal')).regelTekst()) as Regels;
          const naam = this.acc(ws);
          const p = naam ? await this.speler(naam).premium() : null;
          d.a = { ...d.a, premiumSluiten: premiumMag(regels.premium, 'sluiten', p, Date.now()) };
        }
        if (d.a.d === 'afrond') {
          const naam = this.acc(ws),
            regels = await this.env.ZAAL.get(this.env.ZAAL.idFromName('zaal')).regelTekst(),
            mag = !!naam && (await this.speler(naam).magAfronden(d.a.ref, String(d.a.incident), regels));
          d.a = { d: 'afrond', incident: String(d.a.incident), mag };
        }
        this.stuur(l, { t: 'actie', a: d.a, wie: x.wie });
      }
    }
    if (d.t === 'vol') this.vraagVol(i);
    if (d.t === 'chat') {
      const tekst = schoon(d.tekst, 240);
      if (tekst) {
        this.praat({ naam: x.naam, wie: x.wie, tekst });
        this.ctx.waitUntil(this.chatBuiten(naamSleutel(this.acc(ws)), x.naam, tekst));
      }
    }
    if (d.t === 'rol') {
      // De baas kiest voor iedereen. Koos hij voor jou, dan kun je het zelf niet meer veranderen.
      const doel =
        d.wie === undefined || d.wie === x.wie
          ? ([ws, x] as [WebSocket, Wie])
          : this.alle().find(([, y]) => y.wie === d.wie);
      if (!doel) return;
      const ander = doel[1].id !== x.id;
      if (ander && !baas) return;
      if (!baas && x.vast) {
        this.stuur(ws, { t: 'fout', tekst: `${i.van ?? 'De leider'} kiest wat jij doet.` });
        return;
      }
      const taken = Array.isArray(d.taken) ? keurTaken(d.taken) : oudeWerkplek((d as { rol?: unknown }).rol);
      if (!taken) return;
      const n: Wie = { ...doel[1], taken: d.vrij ? doel[1].taken : taken, vast: ander ? !d.vrij : false };
      doel[0].serializeAttachment(n);
      await this.ctx.storage.put(`taak:${n.id}`, { taken: n.taken, vast: n.vast });
      this.naarAllen(this.ledenlijst(i));
      return;
    }
    if (d.t === 'openbaar' && baas) {
      i.openbaar = !!d.aan;
      await this.ctx.storage.put('info', i);
      this.naarAllen(this.ledenlijst(i));
      await this.meld(i);
    }
    if (d.t === 'eruit' && baas)
      for (const [w, y] of this.alle())
        if (y.wie === d.wie && y.id !== x.id) {
          const a = this.acc(ws),
            b = this.acc(w);
          if (a && b)
            this.ctx.waitUntil(Promise.allSettled([this.speler(a).kent([b], true), this.speler(b).kent([a], true)]));
          this.stuur(w, { t: 'fout', tekst: `${x.naam} heeft je uit de dienst gehaald.` });
          w.close(4005, 'Verwijderd');
        }
  }
  /** Een geblokkeerde speler gaat er meteen uit. */
  async blokkeer(naam: string): Promise<void> {
    for (const w of this.ctx.getWebSockets())
      if (this.acc(w) === naam) {
        this.stuur(w, { t: 'fout', tekst: 'Je account is geblokkeerd door de beheerder.' });
        w.close(4005, 'Geblokkeerd');
      }
  }
  private leider(i: Info): WebSocket | undefined {
    return this.alle().find(([, y]) => y.id === i.leider)?.[0];
  }
  private vraagVol(i: Info): void {
    const l = this.leider(i);
    if (l && this.alle().length > 1) this.stuur(l, { t: 'vol' });
  }
  async webSocketClose(ws: WebSocket, code: number): Promise<void> {
    // 1001 is een gesloten venster, 1006 een verbroken verbinding. Wie zelf stopt of eruit is gezet, heeft een andere code.
    await this.weg(ws, code === 1001 || code === 1006);
  }
  async webSocketError(ws: WebSocket): Promise<void> {
    await this.weg(ws, true);
  }
  private async weg(ws: WebSocket, viel = false): Promise<void> {
    const x = this.wie(ws);
    if (!x) return;
    ws.serializeAttachment(null);
    const i = await this.info();
    if (!i) return;
    const acc = naamSleutel(this.acc(ws));
    if (viel && acc) await this.ctx.storage.put(`net:${acc}`, Date.now());
    const over = this.alle();
    if (over.length) {
      this.naarAllen(this.ledenlijst(i));
      this.praat({ naam: '', tekst: `${x.naam} is weg`, systeem: true });
    }
    // De leider krijgt even de tijd om terug te komen, bijvoorbeeld na verversen.
    if (x.id === i.leider) await this.ctx.storage.setAlarm(Date.now() + (over.length ? 9000 : 6 * 3600_000));
    await this.meld(i);
  }
  async alarm(): Promise<void> {
    const i = await this.info();
    if (!i) return;
    const l = this.alle();
    if (!l.length) {
      await this.meld(undefined);
      this.geheim = null;
      await this.ctx.storage.deleteAll();
      return;
    }
    if (this.leider(i)) return;
    const [w, x] = l.find(([, y]) => y.id === this.baas(i)) ?? l.sort((a, b) => a[1].sinds - b[1].sinds)[0];
    i.leider = x.id;
    await this.ctx.storage.put('info', i);
    this.stuur(w, { t: 'leider', geheim: [...(await this.laadGeheim())] });
    this.naarAllen(this.ledenlijst(i));
    this.praat({
      naam: '',
      tekst:
        x.id === this.baas(i)
          ? `${x.naam} leidt de dienst weer`
          : `${x.naam} neemt waar tot ${i.van ?? 'de leider'} terug is`,
      systeem: true,
    });
    await this.meld(i);
  }
}
