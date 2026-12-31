import { isMaat } from '../spel/ergermaat';
import { wijzigingen } from '../spel/instellingen';
import { MEERSTRATEN } from '../spel/straatzoek';
import type { Plek } from '../spel/gebied';
import { type Fout, keurVersie, telFout, verseFouten } from '../spel/fouten';
import type { Waar } from '../spel/vrienden';
import { DurableObject } from 'cloudflare:workers';
import { stuurbaar, WAREN } from '../spel/meldingen';

import { kamerVanDienst, REDEN, samenVerdacht, type Verdenking } from '../spel/controle';
import { fotoSoort, MAXFOTO } from '../spel/namen';
import { isDicht, naamSleutel, ranglijst, type Ranglijst, type SpelerInfo } from '../spel/account';
import { GEWOON, kortKorps, type Korps, type Korpskort } from '../spel/korps';
import { NL } from '../spel/nederland';
import {
  bewaarFotos,
  doeRegels,
  heliBijPremium,
  nieuwePrijzen,
  STANDAARDREGELS,
  type BeheerActie,
  type Logregel,
  type RegelActie,
  type Regels,
} from '../spel/regels';
import { keurKamer, type Kamer } from '../spel/kamer';
import { magDit, type Recht } from '../spel/beheerders';
import type { TeamActie, Teambeeld } from '../spel/team';
import { Teams } from './teams';
import type { Speler } from './account';
import type { Sessie } from './sessie';
import { nieuweVapid, type Vapid } from './push';
import { Rem, toestelVan } from './veilig';
import { Beheerders, type Wie } from './beheerders';
import { munten } from '../spel/munten';
import { heeftPremium, keurTot, type Premium } from '../spel/premium';
import { netjes, STAND, type MijnProbleem, type Probleem, type Stand } from '../spel/probleem';
import { dagUur, legeDag, spelcijfers, telMinuten, type Dagtel } from '../spel/cijfers';
import { gebruikEigen } from '../spel/eigen';
import { eventBekend, eventTekst, type Evenement } from '../spel/event';
import type { Systeemstatus } from '../spel/status';
import { controleer, verbruikVan, type StatusEnv } from './status';
import type { Teller } from './index';
import type { Aanwezig, Dienst, Kort, NaarBeheer, NaarSpeler, Openbaar, VanBeheer, VanSpeler } from '../spel/live';

/** Wat iedereen van een eigen meldkamer ziet in de lijst. */
export interface KamerInfo {
  id: string;
  naam: string;
  uitleg: string;
  maker: string;
  eenheden: number;
  plekken: number;
  openbaar: boolean;
  op: number;
  keer: number;
}
type Bewaard = KamerInfo & { slot: string };

/** Wie er nu speelt en wie er meekijkt. Standen gaan alleen door als een beheerder echt kijkt; er wordt geen gesprek bewaard. */
type Bij =
  | {
      r: 'speler';
      id: string;
      naam: string;
      /** spelnaam van het account; die bepaalt hoe iemand heet, niet zijn browser */ acc?: string;
      sinds: number;
      kort?: Kort;
      /** wanneer de speeltijd voor het laatst is geteld */ telOp?: number;
      code?: string;
      gast?: boolean;
      /** wat deze speler het laatst hoorde over wie er kijkt */ tel?: string;
    }
  | {
      r: 'beheer';
      kijkt: string | null;
      /** kijkt zonder pin; de speler krijgt dat niet te zien */ stil?: boolean;
      toestel: string;
      /** wie er is ingelogd; ontbreekt bij een verbinding van voor de accounts */ ik?: Wie;
    };
const te = new TextEncoder();
const b64 = (b: ArrayBuffer | Uint8Array): string =>
  btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
const sha = async (s: string): Promise<string> => b64(await crypto.subtle.digest('SHA-256', te.encode(s)));
const json = (d: unknown, status = 200, extra: Record<string, string> = {}): Response =>
  Response.json(d, { status, headers: { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...extra } });
const naamVan = (v: unknown): string =>
  (typeof v === 'string'
    ? v
        .normalize('NFC')
        .replace(/[^\p{L}\p{N} _.-]/gu, '')
        .trim()
        .slice(0, 24)
    : '') || 'Centralist';
const isId = (v: unknown): v is string => typeof v === 'string' && /^[\w-]{8,40}$/.test(v);

/** Een eigen foto van een voertuig. */
interface Foto {
  b: Uint8Array;
  soort: string;
  t: number;
}
/** De regels van voor de laatste wijziging, zolang er daarna niets anders veranderde. */
interface Terugweg {
  r: Regels;
  v: number;
  wat: string;
  recht: Recht;
}

interface ZaalEnv extends StatusEnv {
  /** staat alleen aan bij de testomgeving */ OMGEVING?: string;
  SPELER: DurableObjectNamespace<Speler>;
  SESSIE: DurableObjectNamespace<Sessie>;
  TELLER: DurableObjectNamespace<Teller>;
}
export class Zaal extends DurableObject<ZaalEnv> {
  private poort = new Beheerders(
    this.ctx.storage,
    this.env.OPSLAG,
    (sleutel) => {
      for (const w of this.beheer()) {
        const x = this.wie(w);
        if (x?.r === 'beheer' && x.ik?.sleutel === sleutel) w.close(4001, 'Log opnieuw in');
      }
    },
    (wie, wat) => this.log('', wat, wie),
  );
  private teams = new Teams(this.ctx.storage, {
    regels: () => this.regels(),
    accounts: () => this.accounts(),
    waar: (ik, l) => this.waar(ik, l),
    betaal: async (s, b, wat, tekst) => {
      const r = await this.env.SPELER.get(this.env.SPELER.idFromName(s)).krijgt(b, wat, tekst);
      if (r) await this.seintje(r);
    },
    sein: (l) => {
      for (const w of this.spelers()) {
        const x = this.wie(w);
        if (x?.r === 'speler' && x.id && x.acc && l.includes(naamSleutel(x.acc))) this.stuur(w, { t: 'team' });
      }
    },
  });
  async team(ik: string): Promise<Teambeeld> {
    return this.teams.beeld(ik);
  }
  async teamDoe(ik: string, a: TeamActie): Promise<Teambeeld | { fout: string }> {
    return this.teams.doe(ik, a);
  }
  private rem = new Rem(120);
  private wie = (ws: WebSocket): Bij | null => ws.deserializeAttachment() as Bij | null;
  private spelers = (): WebSocket[] => this.ctx.getWebSockets('speler');
  private beheer = (): WebSocket[] => this.ctx.getWebSockets('beheer');
  private stuur(ws: WebSocket, d: NaarBeheer | NaarSpeler): void {
    try {
      ws.send(JSON.stringify(d));
    } catch {
      /* al weg */
    }
  }
  /** Wie er naar deze speler kijkt. Met `stil` alleen wie dat ongezien doet, of juist niet. */
  private kijkers = (id: string, stil?: boolean): WebSocket[] =>
    this.beheer().filter((b) => {
      const x = this.wie(b);
      return x?.r === 'beheer' && x.kijkt === id && (stil === undefined || !!x.stil === stil);
    });
  private lijst(): Aanwezig[] {
    return this.spelers().flatMap((w) => {
      const x = this.wie(w);
      return x?.r === 'speler' && x.id
        ? [
            {
              id: x.id,
              naam: x.naam,
              sinds: x.sinds,
              kort: x.kort,
              kijkers: this.kijkers(x.id).length,
              ...(x.gast ? { bij: this.leidt(x.code)?.naam ?? '' } : {}),
            },
          ]
        : [];
    });
  }
  /** Wie de dienst met deze code leidt. */
  private leidt(code?: string): Extract<Bij, { r: 'speler' }> | undefined {
    if (code)
      for (const w of this.spelers()) {
        const x = this.wie(w);
        if (x?.r === 'speler' && x.id && x.code === code && !x.gast) return x;
      }
    return undefined;
  }
  private meld(): void {
    const b = this.beheer();
    if (b.length) {
      const d: NaarBeheer = { t: 'lijst', spelers: this.lijst() };
      for (const w of b) this.stuur(w, d);
    }
  }
  /** Wie er naar deze speler kijkt, en wie dat doet via een ander in dezelfde dienst. */
  private tel(x: Extract<Bij, { r: 'speler' }>): { n: number; mee: number; stil: number } {
    const n = this.kijkers(x.id, false).length;
    let mee = 0;
    if (x.code)
      for (const w of this.spelers()) {
        const y = this.wie(w);
        if (y?.r === 'speler' && y.id && y.id !== x.id && y.code === x.code) mee += this.kijkers(y.id, false).length;
      }
    return { n, mee, stil: this.kijkers(x.id, true).length };
  }
  private telKijkers(): void {
    for (const w of this.spelers()) {
      const x = this.wie(w);
      if (x?.r !== 'speler' || !x.id) continue;
      const t = this.tel(x),
        k = `${t.n}.${t.mee}.${t.stil}`;
      if ((x.tel ?? '0.0.0') !== k) {
        w.serializeAttachment({ ...x, tel: k });
        this.stuur(w, { t: 'kijkers', ...t });
      }
    }
  }
  private async diensten(): Promise<Dienst[]> {
    return [...(await this.ctx.storage.list<Dienst>({ prefix: 'dienst:', reverse: true, limit: 60 })).values()];
  }

  /* Regels die de beheerder instelt, en het logboek van wat hij deed. */
  private async regels(): Promise<Regels> {
    return heliBijPremium(nieuwePrijzen({ ...STANDAARDREGELS, ...(await this.ctx.storage.get<Regels>('regels')) }));
  }
  /** Is de laatste wijziging van de regels nog terug te draaien? Dan staat hier wat dat was. */
  private async kanTerug(): Promise<string> {
    const x = await this.ctx.storage.get<Terugweg>('regels-terug');
    return x && x.v === (await this.regels()).v ? x.wat : '';
  }
  private async bewaarRegels(r: Regels, wat: string, log: (wat: string) => Promise<void>): Promise<Response> {
    await this.ctx.storage.put('regels', r);
    await this.zetWekker(r);
    await log(wat);
    await this.seintje();
    return json({ regels: r, wat, terug: await this.kanTerug() });
  }
  /** Een plaatje van een voertuig, voor iedereen. */
  async wagenfoto(id: string): Promise<{ b: Uint8Array; soort: string } | null> {
    const f = await this.ctx.storage.get<Foto>(`foto:${id}`);
    return f ? { b: f.b, soort: f.soort } : null;
  }
  /** Bewaart een foto onder het nummer van zijn inhoud, en ruimt op wat nergens meer staat. Leeg als het geen foto is. */
  private async bergFoto(tekst: string): Promise<string> {
    let b: Uint8Array;
    try {
      b = Uint8Array.from(atob(String((JSON.parse(tekst) as { data?: unknown }).data)), (c) => c.charCodeAt(0));
    } catch {
      return '';
    }
    const soort = fotoSoort(b);
    if (!soort || b.length > MAXFOTO) return '';
    const id = [...new Uint8Array(await crypto.subtle.digest('SHA-256', b as BufferSource))]
        .slice(0, 12)
        .map((x) => x.toString(16).padStart(2, '0'))
        .join(''),
      nu = Date.now(),
      // Ook wat nog terug te draaien is, blijft staan.
      nodig = new Set([
        id,
        ...Object.values((await this.regels()).fotos ?? {}),
        ...Object.values((await this.regels()).fotosOud ?? {}),
        ...Object.values((await this.ctx.storage.get<Terugweg>('regels-terug'))?.r.fotos ?? {}),
      ]);
    for (const [k, f] of await this.ctx.storage.list<Foto>({ prefix: 'foto:' }))
      if (!nodig.has(k.slice(5)) && nu - f.t > 86400_000) await this.ctx.storage.delete(k);
    await this.ctx.storage.put(`foto:${id}`, { b, soort, t: nu } satisfies Foto);
    return id;
  }
  async regelTekst(): Promise<string> {
    return JSON.stringify(await this.regels());
  }
  private async log(toestel: string, wat: string, wie = ''): Promise<void> {
    const t = Date.now();
    await this.ctx.storage.put(`log:${t}:${b64(crypto.getRandomValues(new Uint8Array(3)))}`, {
      t,
      wat: wat.slice(0, 200),
      toestel,
      ...(wie ? { wie } : {}),
    } satisfies Logregel);
    const l = [...(await this.ctx.storage.list({ prefix: 'log:', limit: 700 })).keys()];
    if (l.length > 500) await this.ctx.storage.delete(l.slice(0, Math.min(128, l.length - 500)));
  }
  /** Laat iedereen die nu speelt de regels en zijn korps opnieuw ophalen. */
  private async seintje(naam = ''): Promise<void> {
    const { v } = await this.regels();
    for (const w of this.spelers()) {
      const x = this.wie(w);
      if (x?.r === 'speler' && x.id && (!naam || x.naam.toLowerCase() === naam.toLowerCase()))
        this.stuur(w, { t: 'regels', v });
    }
  }

  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url),
      pad = url.pathname,
      o = req.headers.get('origin');
    if (o ? o !== url.origin : req.method !== 'GET' || req.headers.get('upgrade') === 'websocket')
      return json({ fout: 'Niet toegestaan' }, 403);
    if (pad === '/api/live') {
      // De naam komt van de server zelf, die net het account controleerde.
      const acc = decodeURIComponent(req.headers.get('x-speler') ?? '');
      if (!acc) return json({ fout: 'Log eerst in.' }, 401);
      const van = this.spelers().filter((w) => {
        const x = this.wie(w);
        return x?.r === 'speler' && x.acc === acc;
      });
      if (van.length >= 6) van[0].close(4001, 'Te veel vensters');
      return this.open('speler', { r: 'speler', id: '', naam: '', acc, sinds: Date.now() }, req);
    }
    const toegang = pad.startsWith('/api/beheer/') ? await this.poort.api(req, pad.slice(12)) : null;
    if (toegang) return toegang;
    const ik = await this.poort.wie(req);
    if (!ik) return json({ fout: 'Log eerst in als beheerder.' }, 401);
    const mag = (r: Recht): boolean => magDit(ik, r),
      MAGNIET = json({ fout: 'Dit mag je niet. Vraag het aan de hoofdbeheerder.' }, 403),
      log = (wat: string): Promise<void> => this.log(toestelVan(req), wat, ik.naam);
    if (pad === '/api/beheer/log' && req.method === 'GET')
      return !ik.hoofd
        ? MAGNIET
        : json({
            log: [...(await this.ctx.storage.list<Logregel>({ prefix: 'log:', reverse: true, limit: 200 })).values()],
          });
    if (pad === '/api/beheer/wagenfoto' && req.method === 'POST') {
      if (!mag('regels')) return MAGNIET;
      const t = await req.text();
      if (t.length > MAXFOTO * 1.4) return json({ fout: 'Deze foto is te groot.' }, 413);
      const id = await this.bergFoto(t);
      return id ? json({ id }) : json({ fout: 'Dit is geen foto die het spel kan tonen.' }, 400);
    }
    if (pad === '/api/beheer/regels' && req.method === 'GET')
      return json({ regels: await this.regels(), terug: await this.kanTerug() });
    if (pad === '/api/beheer/regels' && req.method === 'POST') {
      const t = await req.text();
      if (t.length > 40_000) return json({ fout: 'Dit is te veel.' }, 413);
      let a: RegelActie & { proef?: unknown; gezien?: unknown };
      try {
        a = JSON.parse(t) as typeof a;
      } catch {
        return json({ fout: 'Onleesbaar' }, 400);
      }
      const recht: Recht =
          a?.d === 'bericht' || a?.d === 'links'
            ? 'berichten'
            : a?.d === 'premium' || a?.d === 'munten' || (a?.d === 'gewoon' && /^(premium|munten)/.test(String(a.id)))
              ? 'premium'
              : 'regels',
        oud = await this.regels();
      if (!mag(recht)) return MAGNIET;
      const u = doeRegels(oud, a, NL, GEWOON, Date.now(), b64(crypto.getRandomValues(new Uint8Array(6))));
      if ('fout' in u) return json(u, 400);
      if (a.d === 'foto' && a.foto && !(await this.ctx.storage.get(`foto:${String(a.foto)}`)))
        return json({ fout: 'Deze foto is niet bewaard. Kies hem opnieuw.' }, 400);
      const anders = wijzigingen(oud, u.r, GEWOON);
      // Eerst laten zien wat er verandert. Zonder dat bewaart de server geen getal dat op een typefout lijkt.
      if (a.proef) return json({ wijzigingen: anders });
      if (!a.gezien && anders.some((x) => x.opvallend))
        return json({ fout: 'Kijk deze wijziging eerst na.', wijzigingen: anders }, 409);
      if (anders.length)
        await this.ctx.storage.put('regels-terug', { r: oud, v: u.r.v, wat: u.wat, recht } satisfies Terugweg);
      else await this.ctx.storage.delete('regels-terug');
      return this.bewaarRegels(u.r, u.wat, log);
    }
    if (pad === '/api/beheer/regelsterug' && req.method === 'POST') {
      const x = await this.ctx.storage.get<Terugweg>('regels-terug'),
        nu = await this.regels();
      if (!x || x.v !== nu.v) return json({ fout: 'Er is intussen iets anders veranderd. Zet het zelf terug.' }, 409);
      if (!mag(x.recht)) return MAGNIET;
      await this.ctx.storage.delete('regels-terug');
      return this.bewaarRegels({ ...bewaarFotos(nu, x.r), v: nu.v + 1 }, `Teruggedraaid: ${x.wat}`, log);
    }
    if (pad === '/api/beheer/korps' && req.method === 'POST') {
      const d = (await req.json().catch(() => null)) as { sleutel?: string; actie?: BeheerActie } | null,
        a = typeof d?.sleutel === 'string' ? await this.ctx.storage.get<SpelerInfo>(`account:${d.sleutel}`) : undefined;
      if (!a) return json({ fout: 'Deze speler bestaat niet meer.' }, 404);
      if (d!.actie && !mag('spelers')) return MAGNIET;
      const r = await this.env.SPELER.get(this.env.SPELER.idFromName(a.sleutel)).beheerKorps(
        d!.actie ? JSON.stringify(d!.actie) : null,
        await this.regelTekst(),
      );
      if ('fout' in r) return json(r, 400);
      const k = r.korps ? (JSON.parse(r.korps) as Korps) : null;
      await this.korpsGezien(a.sleutel, k ? kortKorps(k) : null);
      if (d!.actie) {
        await log(`${a.naam}: ${r.wat}`);
        await this.seintje(a.naam);
      }
      return json({ korps: k, wat: r.wat });
    }
    if (pad === '/api/beheer/teams' && req.method === 'GET')
      return mag('spelers') ? json({ teams: await this.teams.voorBeheer() }) : MAGNIET;
    if (pad === '/api/beheer/teams' && req.method === 'POST') {
      const d = (await req.json().catch(() => null)) as Parameters<Teams['beheer']>[0] | null;
      if (!mag(d?.doe === 'wis' ? 'wissen' : 'spelers')) return MAGNIET;
      const r = await this.teams.beheer(d ?? {});
      if ('fout' in r) return json(r, 400);
      await log(r.wat);
      return json({ teams: await this.teams.voorBeheer(), wat: r.wat });
    }
    if (pad === '/api/beheer/kamers' && req.method === 'GET')
      return json({ kamers: (await this.kamers()).map(({ slot: _s, ...k }) => k) });
    if (pad === '/api/beheer/kamerweg' && req.method === 'POST') {
      if (!mag('wissen')) return MAGNIET;
      const d = (await req.json().catch(() => null)) as { id?: string } | null;
      const m = typeof d?.id === 'string' ? await this.ctx.storage.get<Bewaard>(`kamer:${d.id}`) : undefined;
      if (m) {
        await this.ctx.storage.delete([`kamer:${m.id}`, `kdata:${m.id}`]);
        await log(`Eigen meldkamer verwijderd: ${m.naam}, van ${m.maker}`);
      }
      return json({ ok: true });
    }
    if (pad === '/api/beheer/spelers' && req.method === 'GET') return json({ spelers: await this.accounts() });
    if (pad === '/api/beheer/speler' && req.method === 'POST') {
      const d = (await req.json().catch(() => null)) as {
          sleutel?: string;
          doe?: string;
          tekst?: string;
          uren?: number;
          id?: string;
          tot?: unknown;
          aantal?: unknown;
        } | null,
        a = typeof d?.sleutel === 'string' ? await this.ctx.storage.get<SpelerInfo>(`account:${d.sleutel}`) : undefined;
      if (!a) return json({ fout: 'Deze speler bestaat niet meer.' }, 404);
      if (
        !mag(
          d!.doe === 'wis' ? 'wissen' : ['premium', 'munten', 'beurs'].includes(d!.doe ?? '') ? 'premium' : 'spelers',
        )
      )
        return MAGNIET;
      const s = this.env.SPELER.get(this.env.SPELER.idFromName(a.sleutel));
      if (d!.doe === 'code') {
        await log(`${a.naam}: nieuwe herstelcode gemaakt`);
        return json({ code: await s.beheerCode() });
      }
      if (d!.doe === 'uitlog') {
        await s.beheerUitlog();
        for (const w of this.spelers()) {
          const x = this.wie(w);
          if (x?.r === 'speler' && x.acc === a.naam) w.close(4001, 'Uitgelogd');
        }
        await log(`${a.naam}: overal uitgelogd`);
        return json({ ok: true });
      }
      if (d!.doe === 'dicht' || d!.doe === 'open') {
        const dicht = d!.doe === 'dicht',
          uren = Math.max(0, Math.min(8760, Number(d!.uren) || 0)),
          reden = netjes(d!.tekst, 160).replace(/\n/g, ' '),
          tot = dicht && uren ? Date.now() + uren * 3600_000 : 0,
          { tot: _t, reden: _r, ...rest } = a;
        await s.beheerDicht(dicht, tot, reden);
        await this.ctx.storage.put(`account:${a.sleutel}`, {
          ...rest,
          dicht,
          ...(tot ? { tot } : {}),
          ...(dicht && reden ? { reden } : {}),
        } satisfies SpelerInfo);
        if (dicht)
          for (const w of this.spelers()) {
            const x = this.wie(w);
            if (x?.r === 'speler' && x.acc === a.naam) {
              if (x.code && /^[A-HJ-NP-Z2-9]{5}$/.test(x.code))
                await this.env.SESSIE.get(this.env.SESSIE.idFromName(x.code)).blokkeer(a.naam);
              w.close(4001, 'Geblokkeerd');
            }
          }
        await log(
          `${a.naam}: ${dicht ? `${uren ? `${uren} uur ` : ''}geblokkeerd${reden ? `, ${reden}` : ''}` : 'blokkade weggehaald'}`,
        );
        return json({ ok: true });
      }
      if (d!.doe === 'premium') {
        const nu = Date.now(),
          weg = d!.tot === null,
          tot = weg ? null : keurTot(d!.tot, nu);
        if (!weg && tot === null) return json({ fout: 'Kies een dag die nog moet komen.' }, 400);
        const { premium: had, ...rest } = a,
          was = heeftPremium(had, nu) ? had : null;
        if (weg && !was) return json({ fout: 'Deze speler heeft geen premium.' }, 400);
        const p: Premium | null = weg ? null : { sinds: was?.sinds ?? nu, tot: tot! },
          eind = tot
            ? ` tot en met ${new Date(tot).toLocaleDateString('nl-NL', { timeZone: 'Europe/Amsterdam', day: 'numeric', month: 'long', year: 'numeric' })}`
            : '';
        await s.beheerPremium(p);
        await this.ctx.storage.put(`account:${a.sleutel}`, {
          ...rest,
          ...(p ? { premium: p } : {}),
        } satisfies SpelerInfo);
        await s.nieuws(
          weg ? 'De beheerder heeft je premium gestopt.' : `Je hebt premium${eind}.`,
          weg ? '' : 'Je hebt premium',
        );
        await log(`${a.naam}: ${weg ? 'premium gestopt' : `premium${eind || ' zonder einddatum'}`}`);
        await this.seintje(a.naam);
        return json({ ok: true });
      }
      if (d!.doe === 'beurs') return json({ munten: await s.beheerBeurs() });
      if (d!.doe === 'munten') {
        const n = Math.round(Number(d!.aantal)),
          reden = netjes(d!.tekst, 60).replace(/\n/g, ' '),
          u = await s.beheerMunten(n, reden || (n > 0 ? 'Van de beheerder' : 'Weggehaald door de beheerder'));
        if ('fout' in u) return json(u, 400);
        if (n > 0 && (await this.regels()).munten?.aan)
          await s.nieuws(`Je kreeg ${munten(n)} van de beheerder${reden ? `: ${reden}` : '.'}`, 'Je kreeg credits');
        await log(`${a.naam}: ${munten(Math.abs(n))} ${n > 0 ? 'gegeven' : 'weggehaald'}${reden ? `, ${reden}` : ''}`);
        await this.seintje(a.naam);
        return json({ munten: u.b });
      }
      if (d!.doe === 'inorde') {
        if (!a.verdacht?.length) return json({ fout: 'Hier staat niets meer open.' }, 400);
        const { verdacht, ...rest } = a;
        await s.inOrde(verdacht.map((x) => x.reden));
        await this.ctx.storage.put(`account:${a.sleutel}`, rest satisfies SpelerInfo);
        await log(`${a.naam}: nagekeken en in orde, ${verdacht.map((x) => REDEN[x.reden].toLowerCase()).join(', ')}`);
        return json({ ok: true });
      }
      if (d!.doe === 'waarschuw') {
        const t = netjes(d!.tekst, 300);
        if (t.length < 5) return json({ fout: 'Schrijf waarvoor je waarschuwt.' }, 400);
        const n = await s.waarschuw(t, ik.naam);
        await this.ctx.storage.put(`account:${a.sleutel}`, { ...a, waarsch: n } satisfies SpelerInfo);
        await log(`${a.naam}: gewaarschuwd, ${t}`);
        await this.seintje(a.naam);
        return json({ ok: true });
      }
      if (d!.doe === 'dossier') return json({ waarsch: await s.waarsch(), kopie: await s.kopieen() });
      if (d!.doe === 'kopie') {
        if (!(await s.maakKopie(`Gemaakt door ${ik.naam}`)))
          return json({ fout: 'Deze speler heeft geen korps om te bewaren.' }, 400);
        await log(`${a.naam}: reservekopie gemaakt`);
        return json({ kopie: await s.kopieen() });
      }
      if (d!.doe === 'terug') {
        const r = await s.zetKopie(String(d!.id ?? ''));
        if (!r) return json({ fout: 'Deze reservekopie bestaat niet meer.' }, 404);
        const k = JSON.parse(r.korps) as Korps;
        await this.korpsGezien(a.sleutel, kortKorps(k));
        await log(
          `${a.naam}: korps teruggezet naar ${new Date(r.t).toLocaleString('nl-NL', { timeZone: 'Europe/Amsterdam' })}`,
        );
        await this.seintje(a.naam);
        return json({ korps: k, kopie: await s.kopieen() });
      }
      if (d!.doe === 'wis') {
        const k = await s.beheerWis();
        await this.wisAccount(a.sleutel, k.sleutel, k.kamer);
        await log(`${a.naam}: account verwijderd`);
        return json({ ok: true });
      }
      return json({ fout: 'Onbekende opdracht' }, 400);
    }
    if (pad === '/api/beheer/problemen' && req.method === 'GET')
      return mag('problemen') ? json({ lijst: await this.problemen() }) : MAGNIET;
    if (pad === '/api/beheer/problemen' && req.method === 'POST') {
      if (!mag('problemen')) return MAGNIET;
      const d = (await req.json().catch(() => null)) as {
          id?: string;
          stand?: Stand;
          antwoord?: string;
          notitie?: string;
          weg?: boolean;
        } | null,
        p =
          typeof d?.id === 'string' && /^[\w-]{8,40}$/.test(d.id)
            ? await this.ctx.storage.get<Probleem>(`prob:${d.id}`)
            : undefined;
      if (!p) return json({ fout: 'Dit probleem bestaat niet meer.' }, 404);
      if (d!.weg) {
        await this.ctx.storage.delete(`prob:${p.id}`);
        await log(`Probleem van ${p.wie} verwijderd`);
      } else {
        const stand = typeof d!.stand === 'string' && Object.hasOwn(STAND, d!.stand) ? d!.stand : p.stand,
          antwoord = d!.antwoord === undefined ? p.antwoord : netjes(d!.antwoord, 400),
          notitie = d!.notitie === undefined ? p.notitie : netjes(d!.notitie, 400),
          { antwoord: _a, notitie: _n, ...rest } = p;
        await this.ctx.storage.put(`prob:${p.id}`, {
          ...rest,
          stand,
          door: ik.naam,
          bij: Date.now(),
          ...(antwoord ? { antwoord } : {}),
          ...(notitie ? { notitie } : {}),
        } satisfies Probleem);
        if (antwoord && antwoord !== p.antwoord) {
          await this.env.SPELER.get(this.env.SPELER.idFromName(naamSleutel(p.wie))).nieuws(
            `Antwoord op je gemelde probleem: ${antwoord}`,
            'Antwoord van de beheerder',
          );
          await this.seintje(p.wie);
        }
        if (stand !== p.stand || antwoord !== p.antwoord)
          await log(
            `Probleem van ${p.wie}: ${antwoord !== p.antwoord ? 'beantwoord, ' : ''}${STAND[stand].toLowerCase()}`,
          );
      }
      await this.telProblemen();
      return json({ lijst: await this.problemen() });
    }
    if (pad === '/api/beheer/cijfers' && req.method === 'GET') {
      if (!mag('cijfers')) return MAGNIET;
      const n = [7, 30, 90].find((x) => String(x) === url.searchParams.get('dagen')) ?? 30;
      return json({
        cijfers: spelcijfers(
          [...(await this.ctx.storage.list<Dagtel>({ prefix: 'tel:' })).values()],
          await this.accounts(),
          [...(await this.ctx.storage.list<Dienst>({ prefix: 'dienst:' })).values()],
          Date.now(),
          n,
        ),
      });
    }
    if (pad === '/api/beheer/status' && req.method === 'GET') {
      if (!mag('cijfers')) return MAGNIET;
      if (!this.status || Date.now() - this.status.op > 15_000) this.status = await this.maakStatus();
      return json({ status: this.status });
    }
    if (pad === '/api/beheer/fouten' && req.method === 'POST') {
      if (!mag('problemen')) return MAGNIET;
      await this.ctx.storage.delete('fouten');
      await log('Lijst met fouten leeggemaakt');
      if (this.status) this.status.fouten = [];
      return json({ ok: true });
    }
    if (pad === '/api/beheer/live') {
      const r = this.open('beheer', { r: 'beheer', kijkt: null, toestel: toestelVan(req), ik }, req);
      if (r.status === 101) {
        const l = await this.diensten();
        for (const b of this.beheer()) this.stuur(b, { t: 'diensten', lijst: l });
        this.meld();
        await this.telProblemen();
      }
      return r;
    }
    return json({ fout: 'Niet gevonden' }, 404);
  }
  /* Systeemstatus: alles van buiten in één keer nagekeken. */
  private status?: Systeemstatus;
  private async maakStatus(): Promise<Systeemstatus> {
    const t = (n: string) => this.env.TELLER.get(this.env.TELLER.idFromName(n)),
      [controles, v, b, a, versie, fouten] = await Promise.all([
        controleer(this.env),
        t('buiten')
          .vul()
          .catch(() => null),
        t('alles')
          .verbruik()
          .catch(() => null),
        this.accounts(),
        this.env.ASSETS.fetch(new Request('https://meldkamer/versie.json'))
          .then(async (r) => (r.ok ? keurVersie(await r.json()) : null))
          .catch(() => null),
        this.ctx.storage.get<Fout[]>('fouten'),
      ]);
    return {
      op: Date.now(),
      controles,
      vulling: v ? { klaar: v.klaar, mist: v.mist, totaal: v.totaal } : null,
      verbruik: b ? verbruikVan(b.tel, b.max) : [],
      accounts: a.length,
      spelen: this.lijst().length,
      versie,
      test: this.env.OMGEVING === 'test',
      fouten: fouten ?? [],
    };
  }

  /* Hoeveel er wordt gespeeld, per dag en per uur. */
  private async telDag(op: number, f: (d: Dagtel, uur: number) => void): Promise<void> {
    const { dag, uur } = dagUur(op),
      k = `tel:${dag}`,
      al = await this.ctx.storage.get<Dagtel>(k),
      d = al ?? legeDag(dag);
    f(d, uur);
    await this.ctx.storage.put(k, d);
    if (!al) {
      const f = await this.ctx.storage.get<Fout[]>('fouten');
      if (f) await this.ctx.storage.put('fouten', verseFouten(f, op));
      const l = [...(await this.ctx.storage.list({ prefix: 'tel:' })).keys()];
      if (l.length > 120) await this.ctx.storage.delete(l.slice(0, l.length - 120));
    }
  }
  /** Wie speelt, telt elke vijf minuten mee. Zo schrijft de server weinig. */
  private async telSpeler(x: Extract<Bij, { r: 'speler' }>, stopt: boolean): Promise<number | undefined> {
    const nu = Date.now();
    if (!x.acc || (!x.telOp && stopt)) return x.telOp;
    if (!x.telOp) {
      await this.telDag(nu, (d, u) => {
        d.begin++;
        telMinuten(d, naamSleutel(x.acc!), u, 0);
      });
      return nu;
    }
    const min = (nu - x.telOp) / 60_000;
    if (!stopt && min < 5) return x.telOp;
    if (min >= 0.5)
      await this.telDag(nu, (d, u) => {
        telMinuten(d, naamSleutel(x.acc!), u, min);
      });
    return nu;
  }

  /* Geplande avonden: de wekker gaat als er een moet worden aangekondigd. */
  private async zetWekker(r: Regels): Promise<void> {
    const nu = Date.now(),
      l = await this.teMelden(r, nu + 400 * 86400_000),
      t = Math.min(...l.map((e) => e.van - e.vooraf * 3600_000));
    if (l.length) await this.ctx.storage.setAlarm(Math.max(nu + 1000, t));
    else await this.ctx.storage.deleteAlarm();
  }
  private async teMelden(r: Regels, nu: number): Promise<Evenement[]> {
    const al = (await this.ctx.storage.get<string[]>('gemeld')) ?? [];
    return (r.events ?? []).filter(
      (e) => e.push && e.tot > Date.now() && !al.includes(e.id) && nu >= e.van - e.vooraf * 3600_000,
    );
  }
  async alarm(): Promise<void> {
    const r = await this.regels(),
      nu = Date.now(),
      e = (await this.teMelden(r, nu + 2000))[0];
    if (e && eventBekend(e, nu + 2000)) {
      // Honderd spelers per keer, zodat het ook bij veel spelers goed gaat.
      const stand = (await this.ctx.storage.get<{ id: string; na: string }>('meldt')) ?? { id: e.id, na: '' },
        alle = (await this.accounts()).map((a) => a.sleutel).sort(),
        l = alle.filter((x) => stand.id !== e.id || x > stand.na).slice(0, 100),
        wanneer =
          e.van > nu + 60_000
            ? new Date(e.van).toLocaleString('nl-NL', {
                timeZone: 'Europe/Amsterdam',
                weekday: 'long',
                hour: '2-digit',
                minute: '2-digit',
              })
            : 'Nu';
      await Promise.allSettled(
        l.map((x) =>
          this.env.SPELER.get(this.env.SPELER.idFromName(x)).evenement(
            e.naam,
            `${wanneer}. ${e.tekst || eventTekst(e)}`,
          ),
        ),
      );
      if (l.length === 100) {
        await this.ctx.storage.put('meldt', { id: e.id, na: l[99] });
        await this.ctx.storage.setAlarm(nu + 2000);
        return;
      }
      await this.ctx.storage.delete('meldt');
      await this.ctx.storage.put(
        'gemeld',
        [...((await this.ctx.storage.get<string[]>('gemeld')) ?? []), e.id].slice(-40),
      );
      await this.seintje();
    }
    await this.zetWekker(r);
  }

  /* Problemen die spelers melden, voor de inbox van het beheer. De oudste vallen eraf. */
  private async problemen(): Promise<Probleem[]> {
    return [...(await this.ctx.storage.list<Probleem>({ prefix: 'prob:', reverse: true, limit: 400 })).values()];
  }
  async meldProbleem(wie: string, t: string): Promise<void> {
    const op = Date.now(),
      id = `${op}-${b64(crypto.getRandomValues(new Uint8Array(4))).replace(/[^\w]/g, 'x')}`;
    await this.ctx.storage.put(`prob:${id}`, {
      ...(JSON.parse(t) as Pick<Probleem, 'soort' | 'tekst' | 'feiten'>),
      id,
      op,
      wie,
      stand: 'nieuw',
    } satisfies Probleem);
    const l = [...(await this.ctx.storage.list({ prefix: 'prob:', limit: 500 })).keys()];
    if (l.length > 400) await this.ctx.storage.delete(l.slice(0, Math.min(128, l.length - 400)));
    await this.telProblemen();
  }
  /** Een fout op het scherm van een speler. Er komt nooit bij te staan van wie. */
  async meldFout(tekst: string, versie: string): Promise<void> {
    const l = (await this.ctx.storage.get<Fout[]>('fouten')) ?? [];
    await this.ctx.storage.put('fouten', telFout(l, { tekst, versie }, Date.now()));
  }
  /** Zegt tegen het beheer hoeveel er nog niet is bekeken. */
  private async telProblemen(): Promise<void> {
    const b = this.beheer();
    if (!b.length) return;
    const nieuw = (await this.problemen()).filter((p) => p.stand === 'nieuw').length;
    for (const w of b) {
      const x = this.wie(w);
      if (x?.r === 'beheer' && x.ik && magDit(x.ik, 'problemen')) this.stuur(w, { t: 'problemen', nieuw });
    }
  }
  async mijnProblemen(wie: string): Promise<MijnProbleem[]> {
    const s = naamSleutel(wie);
    return (await this.problemen())
      .filter((p) => naamSleutel(p.wie) === s)
      .slice(0, 8)
      .map(({ id, op, soort, tekst, stand, antwoord }) => ({
        id,
        op,
        soort,
        tekst,
        stand,
        ...(antwoord ? { antwoord } : {}),
      }));
  }
  /* Openbare diensten: wie een dienst openzet, staat in de lijst op het beginscherm. */
  async sessie(code: string, x: Openbaar | null): Promise<void> {
    if (x) await this.ctx.storage.put(`sessie-open:${code}`, { ...x, op: Date.now() });
    else await this.ctx.storage.delete(`sessie-open:${code}`);
  }
  async sessies(): Promise<Openbaar[]> {
    const uit: Openbaar[] = [];
    for (const [k, v] of await this.ctx.storage.list<Openbaar & { op: number }>({ prefix: 'sessie-open:', limit: 60 }))
      if (Date.now() - v.op > 8 * 3600_000) await this.ctx.storage.delete(k);
      else uit.push({ code: v.code, titel: v.titel, leden: v.leden, kamer: v.kamer });
    return uit;
  }

  /* Eigen meldkamers. Alleen wie de sleutel heeft, kan er een wijzigen. */
  private async kamers(): Promise<Bewaard[]> {
    return [...(await this.ctx.storage.list<Bewaard>({ prefix: 'kamer:', limit: 500 })).values()].sort(
      (a, b) => b.keer - a.keer || b.op - a.op,
    );
  }
  async lijstKamers(): Promise<KamerInfo[]> {
    return (await this.kamers())
      .filter((k) => k.openbaar)
      .slice(0, 200)
      .map(({ slot: _s, ...k }) => k);
  }
  async kamer(id: string, tel = false): Promise<Kamer | null> {
    const k = await this.ctx.storage.get<Kamer>(`kdata:${id}`);
    if (k && tel) {
      const m = await this.ctx.storage.get<Bewaard>(`kamer:${id}`);
      if (m) await this.ctx.storage.put(`kamer:${id}`, { ...m, keer: m.keer + 1 });
    }
    return k ?? null;
  }
  /** Zet gevonden huisnummers bij een zelfgemaakte meldkamer. De rest blijft zoals de maker hem bewaarde. */
  async zetNummers(id: string, nrs: Record<string, string[]>): Promise<void> {
    const k = await this.ctx.storage.get<Kamer>(`kdata:${id}`);
    if (k)
      await this.ctx.storage.put(`kdata:${id}`, {
        ...k,
        plekken: k.plekken.map((p) => (nrs[p.id] && !p.nrs?.length ? { ...p, nrs: nrs[p.id] } : p)),
      });
  }
  async bewaarKamer(
    ruw: unknown,
    sleutel: string,
    maker: string,
    openbaar: boolean,
  ): Promise<{ id: string } | { fout: string }> {
    const k = keurKamer(ruw);
    if ('fout' in k) return k;
    if (!/^[\w-]{24,80}$/.test(sleutel)) return { fout: 'De sleutel van dit toestel klopt niet.' };
    const slot = await sha(sleutel),
      oud = k.kamer.id === 'nieuw' ? undefined : await this.ctx.storage.get<Bewaard>(`kamer:${k.kamer.id}`);
    if (oud && oud.slot !== slot) return { fout: 'Deze meldkamer is van iemand anders. Maak eerst een kopie.' };
    if (!oud) {
      const alle = await this.kamers();
      if (alle.length >= 500) return { fout: 'Er zijn nu te veel meldkamers.' };
      if (alle.filter((x) => x.slot === slot).length >= 10)
        return { fout: 'Je hebt al tien meldkamers. Verwijder er eerst een.' };
    }
    const id = oud?.id ?? b64(crypto.getRandomValues(new Uint8Array(9))),
      kamer: Kamer = { ...k.kamer, id };
    await this.ctx.storage.put(`kdata:${id}`, kamer);
    await this.ctx.storage.put(`kamer:${id}`, {
      id,
      naam: kamer.naam,
      uitleg: kamer.uitleg,
      maker: naamVan(maker),
      eenheden: kamer.eenheden.length,
      plekken: kamer.plekken.length,
      openbaar,
      op: Date.now(),
      keer: oud?.keer ?? 0,
      slot,
    } satisfies Bewaard);
    return { id };
  }
  async wisKamer(id: string, sleutel: string): Promise<boolean> {
    const m = await this.ctx.storage.get<Bewaard>(`kamer:${id}`);
    if (!m || m.slot !== (await sha(sleutel))) return false;
    await this.ctx.storage.delete([`kamer:${id}`, `kdata:${id}`]);
    return true;
  }

  /* Accounts: een lijst voor beheer. De gegevens zelf staan bij de speler, in `Speler`. */
  private async accounts(): Promise<SpelerInfo[]> {
    const nu = Date.now();
    return [...(await this.ctx.storage.list<SpelerInfo>({ prefix: 'account:', limit: 1000 })).values()]
      .map((a) => (a.dicht && !isDicht(a, nu) ? { ...a, dicht: false, tot: undefined, reden: undefined } : a))
      .sort((a, b) => b.gezien - a.gezien);
  }
  async accountGezien(
    sleutel: string,
    x: { naam: string; n: number; gem: number; gemaakt?: number; korps?: Korpskort | null },
  ): Promise<void> {
    const oud = await this.ctx.storage.get<SpelerInfo>(`account:${sleutel}`),
      nu = Date.now(),
      korps = x.korps === undefined ? (oud?.korps ?? null) : x.korps;
    if (
      oud &&
      !x.gemaakt &&
      oud.n === x.n &&
      oud.gem === x.gem &&
      JSON.stringify(oud.korps ?? null) === JSON.stringify(korps) &&
      nu - oud.gezien < 600_000
    )
      return;
    await this.ctx.storage.put(`account:${sleutel}`, {
      sleutel,
      naam: x.naam,
      gemaakt: x.gemaakt ?? oud?.gemaakt ?? nu,
      gezien: nu,
      n: x.n,
      gem: x.gem,
      dicht: !x.gemaakt && !!oud?.dicht,
      ...(oud?.stil ? { stil: true } : {}),
      ...(!x.gemaakt && oud?.premium ? { premium: oud.premium } : {}),
      ...(!x.gemaakt && oud?.tot ? { tot: oud.tot } : {}),
      ...(!x.gemaakt && oud?.reden ? { reden: oud.reden } : {}),
      ...(!x.gemaakt && oud?.waarsch ? { waarsch: oud.waarsch } : {}),
      ...(!x.gemaakt && oud?.verdacht ? { verdacht: oud.verdacht } : {}),
      korps: x.gemaakt ? null : korps,
    } satisfies SpelerInfo);
  }
  /** Een speler kocht premium met munten. */
  async premiumGezien(sleutel: string, premium: Premium): Promise<void> {
    const oud = await this.ctx.storage.get<SpelerInfo>(`account:${sleutel}`);
    if (oud) await this.ctx.storage.put(`account:${sleutel}`, { ...oud, premium } satisfies SpelerInfo);
  }
  async korpsGezien(sleutel: string, korps: Korpskort | null): Promise<void> {
    const oud = await this.ctx.storage.get<SpelerInfo>(`account:${sleutel}`);
    if (!oud) return;
    await this.ctx.storage.put(`account:${sleutel}`, { ...oud, korps } satisfies SpelerInfo);
    if (korps) await this.teams.tel(sleutel);
  }
  /** De sleutel waarmee berichten worden ondertekend. Eén keer gemaakt, en hij verlaat de server nooit. */
  private sleutel?: Promise<Vapid>;
  /** Een code om een telefoon te koppelen: drie minuten geldig, één keer te gebruiken, en één per speler. */
  async koppelcode(s: string): Promise<{ code: string; tot: number }> {
    const nu = Date.now(),
      weg = [...(await this.ctx.storage.list<{ s: string; tot: number }>({ prefix: 'koppel:' }))]
        .filter(([, x]) => x.tot < nu || x.s === s)
        .map(([k]) => k);
    if (weg.length) await this.ctx.storage.delete(weg.slice(0, 128));
    const code = [...crypto.getRandomValues(new Uint8Array(8))]
        .map((b) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b & 31])
        .join(''),
      tot = nu + 180_000;
    await this.ctx.storage.put(`koppel:${code}`, { s, tot });
    return { code, tot };
  }
  async neemKoppelcode(code: string): Promise<string | null> {
    const k = `koppel:${code}`,
      x = await this.ctx.storage.get<{ s: string; tot: number }>(k);
    if (!x) return null;
    await this.ctx.storage.delete(k);
    return x.tot > Date.now() ? x.s : null;
  }
  async vapid(): Promise<string> {
    return JSON.stringify(
      await (this.sleutel ??= (async () => {
        const oud = await this.ctx.storage.get<Vapid>('vapid');
        if (oud) return oud;
        const v = await nieuweVapid();
        await this.ctx.storage.put('vapid', v);
        return v;
      })()),
    );
  }
  async ranglijst(ik: string): Promise<Ranglijst> {
    return ranglijst(await this.accounts(), ik, Date.now());
  }
  async zetStil(ik: string, stil: boolean): Promise<void> {
    const a = await this.ctx.storage.get<SpelerInfo>(`account:${ik}`);
    if (a) await this.ctx.storage.put(`account:${ik}`, { ...a, stil } satisfies SpelerInfo);
  }
  /** De meldkamer van een korps staat niet in de lijst, maar is wel op te halen met zijn nummer. */
  async zetKorpsKamer(k: Kamer, weg: string): Promise<void> {
    await this.ctx.storage.put(`kdata:${k.id}`, k);
    if (weg) await this.ctx.storage.delete([`kdata:${weg}`, `loopt:${weg}`]);
  }
  /** Een straat die een speler opzocht, zodat ook de routes hem kennen. */
  async voegPlek(id: string, p: Plek): Promise<boolean> {
    const k = await this.ctx.storage.get<Kamer>(`kdata:${id}`);
    if (!k) return false;
    if (k.plekken.some((x) => x.id === p.id)) return true;
    if (k.plekken.filter((x) => x.bij).length >= MEERSTRATEN) return false;
    await this.ctx.storage.put(`kdata:${id}`, { ...k, plekken: [...k.plekken, p] });
    return true;
  }
  /** De dienst die in deze meldkamer loopt, zodat ook wie meespeelt betaald krijgt vanaf het moment dat hij instapt. */
  async zetDienst(kamer: string, d: { id: string; op: number; per: number }): Promise<void> {
    await this.ctx.storage.put(`loopt:${kamer}`, d);
  }
  async dienst(id: string): Promise<{ op: number; per: number } | null> {
    const k = kamerVanDienst(id),
      d = k ? await this.ctx.storage.get<{ id: string; op: number; per: number }>(`loopt:${k}`) : undefined;
    return d?.id === id ? { op: d.op, per: d.per } : null;
  }
  /** Er klopt iets niet. Deze speler staat niet op de ranglijst tot het beheer ernaar keek. */
  async verdenk(sleutel: string, l: Verdenking[]): Promise<void> {
    const a = await this.ctx.storage.get<SpelerInfo>(`account:${sleutel}`);
    if (!a) return;
    const nieuw = l.filter((x) => !a.verdacht?.some((o) => o.reden === x.reden && x.t - o.t < 600_000));
    if (nieuw.length)
      await this.ctx.storage.put(`account:${sleutel}`, {
        ...a,
        verdacht: samenVerdacht(a.verdacht, nieuw),
      } satisfies SpelerInfo);
  }
  /* ---------- Vrienden: wie er nu is ---------- */
  /** Vraagt een speler dit, dan is hij zelf op het beginscherm of in het spel. Wie dat niet laat zien, is voor anderen altijd weg. */
  async waar(ik: string, l: string[]): Promise<{ waar: Waar; op?: number }[]> {
    const nu = Date.now(),
      leeft = new Map<string, Waar>();
    for (const w of this.spelers()) {
      const x = this.wie(w);
      if (x?.r === 'speler' && x.id && x.acc)
        leeft.set(x.acc.normalize('NFC').toLowerCase(), x.code ? 'samen' : 'speelt');
    }
    if (nu - ((await this.ctx.storage.get<number>(`hier:${ik}`)) ?? 0) > 60_000)
      await this.ctx.storage.put(`hier:${ik}`, nu);
    if (!l.length) return [];
    const s = l.slice(0, 60),
      [hier, stil, acc] = await Promise.all([
        this.ctx.storage.get<number>(s.map((x) => `hier:${x}`)),
        this.ctx.storage.get<true>(s.map((x) => `onzien:${x}`)),
        this.ctx.storage.get<SpelerInfo>(s.map((x) => `account:${x}`)),
      ]);
    return s.map((x) => {
      if (stil.has(`onzien:${x}`)) return { waar: 'weg' };
      const op = Math.max(hier.get(`hier:${x}`) ?? 0, acc.get(`account:${x}`)?.gezien ?? 0);
      return {
        waar: leeft.get(x) ?? (nu - (hier.get(`hier:${x}`) ?? 0) < 130_000 ? 'hier' : 'weg'),
        ...(op ? { op } : {}),
      };
    });
  }
  async zetZien(ik: string, zien: boolean): Promise<void> {
    if (zien) await this.ctx.storage.delete(`onzien:${ik}`);
    else await this.ctx.storage.put(`onzien:${ik}`, true);
  }
  /** Zet een uitnodiging of verzoek in beeld bij iemand die nu speelt. */
  async seinVriend(naar: string, van: string, wat: 'nodigt' | 'vraagt'): Promise<void> {
    for (const w of this.spelers()) {
      const x = this.wie(w);
      if (x?.r === 'speler' && x.id && x.acc && x.acc.normalize('NFC').toLowerCase() === naar)
        this.stuur(w, { t: 'vriend', van, wat });
    }
  }
  /** Wie zijn account verwijdert, verdwijnt ook uit de gemelde problemen, de afgeronde diensten en de cijfers per dag. De aantallen blijven kloppen. */
  private async vergeet(sleutel: string): Promise<void> {
    const st = this.ctx.storage,
      weg = [
        ...[...(await st.list<Probleem>({ prefix: 'prob:' }))].filter(([, p]) => naamSleutel(p.wie) === sleutel),
        ...[...(await st.list<Dienst>({ prefix: 'dienst:' }))].filter(([, d]) => naamSleutel(d.naam) === sleutel),
      ].map(([k]) => k);
    for (let n = 0; n < weg.length; n += 128) await st.delete(weg.slice(n, n + 128));
    const wie = `weg-${b64(crypto.getRandomValues(new Uint8Array(6)))}`;
    for (const [k, d] of await st.list<Dagtel>({ prefix: 'tel:' }))
      if (d.wie.includes(sleutel)) await st.put(k, { ...d, wie: d.wie.map((x) => (x === sleutel ? wie : x)) });
    if (weg.length) await this.telProblemen();
  }
  async wisAccount(sleutel: string, kamersleutel: string, kamer = ''): Promise<void> {
    await this.ctx.storage.delete([`account:${sleutel}`, `hier:${sleutel}`, `onzien:${sleutel}`]);
    await this.vergeet(sleutel);
    await this.teams.vergeet(sleutel);
    if (kamer)
      for (const k of (await this.ctx.storage.list({ prefix: `kdata:${kamer.replace(/\d+$/, '')}` })).keys())
        await this.ctx.storage.delete(k);
    if (!kamersleutel) return;
    for (const k of await this.van(kamersleutel)) await this.ctx.storage.delete([`kamer:${k.id}`, `kdata:${k.id}`]);
  }
  private async van(sleutel: string): Promise<Bewaard[]> {
    const slot = await sha(sleutel);
    return (await this.kamers()).filter((k) => k.slot === slot);
  }
  async mijnKamers(sleutel: string): Promise<{ id: string; naam: string }[]> {
    return (await this.van(sleutel)).sort((a, b) => b.op - a.op).map(({ id, naam }) => ({ id, naam }));
  }
  async verhuisKamers(oud: string, nieuw: string): Promise<number> {
    const l = await this.van(oud),
      slot = await sha(nieuw);
    for (const k of l) await this.ctx.storage.put(`kamer:${k.id}`, { ...k, slot });
    return l.length;
  }

  private open(soort: 'speler' | 'beheer', bij: Bij, req: Request): Response {
    if (req.headers.get('upgrade') !== 'websocket') return json({ fout: 'Alleen voor een live verbinding' }, 426);
    if (this.ctx.getWebSockets(soort).length >= (soort === 'speler' ? 200 : 20))
      return json({ fout: 'Het is te druk' }, 503);
    const { 0: klant, 1: server } = new WebSocketPair();
    this.ctx.acceptWebSocket(server, [soort]);
    server.serializeAttachment(bij);
    return new Response(null, { status: 101, webSocket: klant });
  }
  async webSocketMessage(ws: WebSocket, ruw: string | ArrayBuffer): Promise<void> {
    if (this.rem.teVeel(ws) || typeof ruw !== 'string' || ruw.length > 600_000) return;
    const x = this.wie(ws);
    let d: VanSpeler | VanBeheer;
    try {
      d = JSON.parse(ruw) as typeof d;
    } catch {
      return;
    }
    if (!x || !d || typeof d !== 'object') return;
    if (x.r === 'speler') {
      const q = d as VanSpeler;
      if (q.t === 'ik' && isId(q.id)) {
        for (const w of this.spelers()) {
          const y = this.wie(w);
          if (w !== ws && y?.r === 'speler' && y.id === q.id) w.close(4001, 'Ergens anders geopend');
        }
        ws.serializeAttachment({ ...x, id: q.id, naam: x.acc ?? naamVan(q.naam) });
        this.stuur(ws, { t: 'kijkers', n: 0 });
        this.telKijkers();
        this.meld();
      }
      if (!x.id) return;
      if (q.t === 'kort' && q.kort) {
        const telOp = await this.telSpeler(x, false),
          les = typeof q.kort.les === 'string' && /^[a-z]{2,20}$/.test(q.kort.les) ? q.kort.les : undefined;
        if (les === 'klaar' && x.kort?.les !== 'klaar')
          await this.telDag(Date.now(), (d) => {
            const l = (d.les ??= { klaar: 0, weg: {} });
            l.klaar++;
          });
        const k = q.kort,
          g = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
        ws.serializeAttachment({
          ...x,
          telOp,
          code: typeof q.code === 'string' ? q.code.slice(0, 5) : undefined,
          gast: q.gast === true || undefined,
          kort: {
            klok: String(k.klok).slice(0, 5),
            vaart: g(k.vaart),
            open: g(k.open),
            wacht: g(k.wacht),
            gesprek: String(k.gesprek ?? '').slice(0, 60),
            gem: g(k.gem),
            klaar: g(k.klaar),
            samen: g(k.samen),
            kamer: String(k.kamer ?? '').slice(0, 50),
            ...(k.rol ? { rol: String(k.rol).slice(0, 80) } : {}),
            ...(les ? { les } : {}),
          },
        });
        this.telKijkers();
        this.meld();
      }
      if (q.t === 'stand')
        for (const b of this.kijkers(x.id))
          try {
            b.send(
              `{"t":"stand","id":${JSON.stringify(x.id)},"p":${JSON.stringify(q.p)}${typeof q.ik === 'string' ? `,"ik":${JSON.stringify(q.ik.slice(0, 40))}` : ''}}`,
            );
          } catch {
            /* weg */
          }
      if (q.t === 'klaar' && q.dienst && Array.isArray(q.dienst.lijst) && q.dienst.lijst.length) {
        const op = Date.now(),
          l = q.dienst.lijst.slice(0, 60).map((c) => ({
            titel: String(c?.titel ?? '').slice(0, 40),
            cijfer: Math.max(1, Math.min(10, Number(c?.cijfer) || 1)),
          })),
          r: Dienst = {
            op,
            naam: x.naam,
            gem: Math.round((l.reduce((a, c) => a + c.cijfer, 0) / l.length) * 10) / 10,
            duur: Math.max(0, Math.min(20000, Number(q.dienst.duur) || 0)),
            drukte: ['rustig', 'normaal', 'druk'].includes(q.dienst.drukte) ? q.dienst.drukte : 'rustig',
            lijst: l,
          };
        await this.ctx.storage.put(`dienst:${op}:${x.id.slice(0, 8)}`, r);
        const alle = [...(await this.ctx.storage.list({ prefix: 'dienst:' })).keys()];
        if (alle.length > 300) await this.ctx.storage.delete(alle.slice(0, alle.length - 300));
        const nieuw = await this.diensten();
        for (const b of this.beheer()) this.stuur(b, { t: 'diensten', lijst: nieuw });
      }
      return;
    }
    // De rechten van dat moment tellen; verandert de hoofdbeheerder ze, dan wordt deze verbinding verbroken.
    if (!x.ik) {
      ws.close(4001, 'Log opnieuw in');
      return;
    }
    const ik = x.ik,
      q = d as VanBeheer,
      naar = (id: string, m: NaarSpeler) => {
        for (const w of this.spelers()) {
          const y = this.wie(w);
          if (y?.r === 'speler' && y.id === id) this.stuur(w, m);
        }
      };
    if (q.t === 'kijk' && (q.id === null || magDit(ik, 'meekijken'))) {
      const stil = q.stil === true;
      if (stil && !magDit(ik, 'ongezien')) return;
      const al = x.kijkt === q.id && !!x.stil === stil;
      // Zichtbaar meekijken kan alleen met de service-pin van deze speler. Een pin werkt één keer: wie opnieuw begint, vraagt een nieuwe.
      if (isId(q.id) && !stil && !al) {
        const y = this.spelers()
            .map(this.wie)
            .find((z) => z?.r === 'speler' && z.id === q.id),
          acc = y?.r === 'speler' ? y.acc : undefined;
        if (!acc) {
          this.stuur(ws, { t: 'weg', id: q.id });
          return;
        }
        const speler = this.env.SPELER.get(this.env.SPELER.idFromName(naamSleutel(acc))),
          echt = await speler.pinVoorZaal();
        if (!echt) {
          this.stuur(ws, { t: 'weg', id: q.id });
          return;
        }
        const p = q.pin ? await this.poort.pinKlopt(q.pin, ik, echt) : 'nodig';
        if (p !== 'ok') {
          this.stuur(ws, { t: 'pin', id: q.id, wat: p });
          if (p === 'nodig') naar(q.id, { t: 'pin', pin: echt, wie: ik.naam });
          return;
        }
        naar(q.id, { t: 'pin', pin: '', wie: ik.naam, nieuw: (await speler.pinVoorZaal(true)) ?? undefined });
      }
      const oud = x.kijkt;
      ws.serializeAttachment({
        r: 'beheer',
        kijkt: isId(q.id) ? q.id : null,
        stil: isId(q.id) && stil,
        toestel: x.toestel,
        ik,
      });
      if (isId(q.id) && (q.id !== oud || !al))
        await this.log(x.toestel, `${stil ? 'Ongezien meegekeken' : 'Meegekeken'} met ${this.naamBij(q.id)}`, ik.naam);
      this.telKijkers();
      this.meld();
    }
    if ((q.t === 'bericht' || q.t === 'melding') && !magDit(ik, 'berichten')) return;
    if (q.t === 'bericht' && typeof q.tekst === 'string' && q.tekst.trim()) {
      const m: NaarSpeler = { t: 'bericht', tekst: q.tekst.trim().slice(0, 200) };
      if (q.id) naar(q.id, m);
      else for (const w of this.spelers()) this.stuur(w, m);
      await this.log(
        x.toestel,
        `Bericht aan ${q.id ? this.naamBij(q.id) : 'iedereen die speelt'}: ${m.tekst}`,
        ik.naam,
      );
    }
    if (q.t === 'melding') {
      const { eigen } = await this.regels();
      gebruikEigen(eigen);
      const m = stuurbaar().find((y) => y.id === q.m);
      if (m && Number.isInteger(q.w) && q.w >= 0 && q.w < WAREN) {
        const s = this.spelers()
          .map(this.wie)
          .find((y) => y?.r === 'speler' && y.id === q.id);
        naar(s?.r === 'speler' && s.gast ? (this.leidt(s.code)?.id ?? '') : q.id, {
          t: 'melding',
          m: m.id,
          w: q.w,
          ...(isMaat(q.e) && m.erger ? { e: q.e } : {}),
        });
        await this.log(x.toestel, `Melding gestuurd naar ${this.naamBij(q.id)}`, ik.naam);
      }
    }
  }
  /** De speler maakte een nieuwe pin: wie met een pin meekijkt, ziet meteen niets meer. */
  async stopKijken(naam: string): Promise<void> {
    const ids = new Set(
      this.spelers().flatMap((w) => {
        const x = this.wie(w);
        return x?.r === 'speler' && x.acc && naamSleutel(x.acc) === naamSleutel(naam) ? [x.id] : [];
      }),
    );
    for (const b of this.beheer()) {
      const x = this.wie(b);
      if (x?.r === 'beheer' && x.kijkt && !x.stil && ids.has(x.kijkt)) {
        b.serializeAttachment({ ...x, kijkt: null });
        this.stuur(b, { t: 'pin', id: x.kijkt, wat: 'nodig' });
      }
    }
    this.telKijkers();
    this.meld();
  }
  private naamBij(id: string): string {
    return this.lijst().find((l) => l.id === id)?.naam ?? 'een speler';
  }
  async webSocketClose(ws: WebSocket): Promise<void> {
    await this.weg(ws);
  }
  async webSocketError(ws: WebSocket): Promise<void> {
    await this.weg(ws);
  }
  private async weg(ws: WebSocket): Promise<void> {
    const x = this.wie(ws);
    if (x?.r === 'beheer' && x.kijkt) {
      ws.serializeAttachment({ ...x, kijkt: null });
    }
    if (x?.r === 'speler' && x.id) {
      ws.serializeAttachment({ ...x, id: '' });
      for (const b of this.kijkers(x.id)) this.stuur(b, { t: 'weg', id: x.id });
    }
    this.telKijkers();
    this.meld();
    if (x?.r === 'speler' && x.telOp) {
      await this.telSpeler(x, true);
      const stap = x.kort?.les;
      if (stap && stap !== 'klaar')
        await this.telDag(Date.now(), (d) => {
          const l = (d.les ??= { klaar: 0, weg: {} });
          l.weg[stap] = (l.weg[stap] ?? 0) + 1;
        });
    }
  }
}
