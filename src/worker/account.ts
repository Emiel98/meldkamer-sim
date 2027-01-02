import { isVervoer } from '../spel/meer';
import { DurableObject } from 'cloudflare:workers';
import { keurPin } from '../spel/beheerders';
import { gebruikEigen } from '../spel/eigen';
import {
  isDicht,
  keurBoek,
  keurNaam,
  naamSleutel,
  samenvatting,
  voegSamen,
  type AccountInfo,
  type Kopie,
  type Waarschuwing,
  type Dienstcijfer,
  type Dienstkop,
} from '../spel/account';
import {
  betaal,
  boekt,
  cadeaus,
  doeBeheer,
  doeKorps,
  kamerVan,
  korpsIn,
  krijgt,
  kortKorps,
  nieuwePosten,
  bouwt,
  klaarTijden,
  OPLEIDING,
  werkBij,
  ruitersTerug,
  werkgebied,
  werktIn,
  type Korps,
  type KorpsActie,
  type Korpskort,
  type Straat,
  type Spec,
} from '../spel/korps';
import type { Kamer } from '../spel/kamer';
import { NL, type Nederland, type Plaats } from '../spel/nederland';
import {
  heleMunten,
  isRef,
  koop,
  LEGEBEURS,
  munten,
  bestelbaar,
  lever,
  proefKoop,
  schrijf,
  type ArtikelId,
  type Beurs,
} from '../spel/munten';
import { afrondPrijs, besteed, isAfrondRef, vanIncident, seizoenPremium, verdien, type Uitgave } from '../spel/krediet';
import { heeftPremium, hoogsteTempo, premiumMag, type Premium, type Premiumdeel } from '../spel/premium';
import {
  controleer,
  dienstNummer,
  eigenBewijs,
  inOrde,
  LEGECONTROLE,
  magTot,
  metBewijs,
  nieuwBewijs,
  perUurMax,
  type Bewijs,
  type Controle,
  type Reden,
  type Verdenking,
} from '../spel/controle';
import { beginNiveau, niveauInfo, telNiveau, type Niveauinfo, type Niveaustand } from '../spel/niveau';
import {
  keurVriendActie,
  kent as kentVriend,
  krijgtUitnodiging,
  krijgtVraag,
  LEGE,
  MAXVRIENDEN,
  opVolgorde,
  vers,
  vraagMag,
  wordtVriend,
  zonderIemand,
  type Vriend,
  type VriendActie,
  type Vriendbeeld,
  type Vriendenlijst,
} from '../spel/vrienden';
import { kijkBetaling, maakBetaling, stripeSleutel, type Betaalstand, type Betaling, type StripeEnv } from './stripe';
import { praatErbij, praatPad, telNieuw, type Praat, type Praatregel } from '../spel/vriendchat';
import type { Rol } from '../spel/eenheden';
import { basisRollen, type Uitvoering } from '../spel/uitvoering';
import { metPosten, openbaar, regels as regelsNu, zetRegels, type BeheerActie, type Regels } from '../spel/regels';
import { stratenVoor, type StratenEnv } from './straten';
import {
  keurWil,
  MAXMATEN,
  MAXTOESTEL,
  chatbericht,
  telBericht,
  WIL,
  type Chatbericht,
  type Dagtelling,
  type PushStand,
  type Wil,
} from '../spel/bericht';
import { bezorg, keurAbonnement, type Abonnement, type Bericht, type Vapid } from './push';
import { keurKoppelcode } from '../spel/toets';
import { Koppelingen, weiger } from './paneel';
import { toestelVan } from './veilig';
import { keurTeamActie } from '../spel/team';
import type { Zaal } from './zaal';

/**
 * Spelersaccounts. Het wachtwoord komt nooit op de server: de browser maakt er eerst met PBKDF2 een sleutel van,
 * en van die sleutel bewaart de server alleen een hash met zout. Elke speler heeft een eigen object met zijn gegevens.
 */
const KOEK = '__Host-meldkamer-speler',
  PKOEK = '__Host-meldkamer-paneel',
  DUUR = 180 * 86400,
  te = new TextEncoder(),
  MAXDIENST = 500_000,
  MAXSESSIES = 12;
const b64 = (b: ArrayBuffer | Uint8Array): string =>
  btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
const sha = async (s: string): Promise<string> => b64(await crypto.subtle.digest('SHA-256', te.encode(s)));
const los = (n: number): string => b64(crypto.getRandomValues(new Uint8Array(n)));
const gelijk = (a: string, b: string): boolean => {
  const x = te.encode(a),
    y = te.encode(b);
  let v = x.length ^ y.length;
  for (let i = 0; i < x.length; i++) v |= x[i] ^ (y[i] ?? 0);
  return v === 0;
};
const TEKENS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789',
  nieuweCode = (): string =>
    [...crypto.getRandomValues(new Uint8Array(20))]
      .map((b) => TEKENS[b & 31])
      .join('')
      .replace(/(.{5})(?=.)/g, '$1-');
const schoon = (v: unknown): string =>
  typeof v === 'string'
    ? v
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .slice(0, 40)
    : '';

interface Mens {
  naam: string;
  zout: string;
  hash: string;
  herstel: string;
  gemaakt: number;
  kamersleutel: string;
  dicht: boolean;
  /** tijdelijke blokkade tot */ tot?: number;
  reden?: string;
  /** gegeven door het beheer */ premium?: Premium;
  /** soorten avond die het beheer koos */ avond?: string[];
}
interface Stand {
  versie: number;
  dienst: (Dienstkop & { op: number }) | null;
}
interface Nee {
  fout: string;
  status: number;
}
const nee = (fout: string, status: number): Nee => ({ fout, status });
/** Zet de regels van de beheerder klaar voor de berekening die meteen volgt, en geeft de posten die daarbij horen. */
let laatst = { tekst: '', r: null as Regels | null, nl: NL as Nederland };
export function metRegels(tekst: string): Nederland {
  if (tekst !== laatst.tekst) {
    const r = JSON.parse(tekst) as Regels;
    laatst = { tekst, r, nl: metPosten(NL, r) };
  }
  zetRegels(laatst.r);
  gebruikEigen(laatst.r?.eigen);
  return laatst.nl;
}
const dichtNu = (m: Mens): boolean => isDicht(m, Date.now()),
  DICHT = (m: Mens): string =>
    `Dit account is ${m.tot ? `tijdelijk geblokkeerd, tot ${new Date(m.tot).toLocaleString('nl-NL', { timeZone: 'Europe/Amsterdam', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}.` : 'geblokkeerd door de beheerder.'}${m.reden ? ` Reden: ${m.reden}` : ''}`,
  ONJUIST = 'Spelnaam of wachtwoord klopt niet.',
  LEEG: Stand = { versie: 0, dienst: null };

interface Push {
  l: Abonnement[];
  wil: Wil;
  maten: string[];
  dag?: Dagtelling;
  riep?: number;
}
export class Speler extends DurableObject<AccountEnv> {
  /* ---------- Een telefoon als bedieningspaneel ---------- */
  private paneel = new Koppelingen(this.ctx, {
    sha,
    los,
    code: async () => {
      const m = await this.mens();
      return m ? this.env.ZAAL.get(this.env.ZAAL.idFromName('zaal')).koppelcode(naamSleutel(m.naam)) : null;
    },
  });
  /** Alleen de Worker komt hier, met wie het is en zijn sleutel. */
  async fetch(req: Request): Promise<Response> {
    if (req.headers.get('upgrade') !== 'websocket') return new Response('Niet gevonden', { status: 404 });
    const token = req.headers.get('x-token') ?? '';
    if (req.headers.get('x-als') === 'pc') {
      const m = await this.binnen(token);
      return 'fout' in m ? weiger(m.status === 403 ? 4003 : 4001, 'Niet ingelogd') : this.paneel.open('pc', 'pc');
    }
    const m = await this.mens(),
      r = await this.paneel.ken(token);
    return !m || !r
      ? weiger(4001, 'Niet gekoppeld')
      : dichtNu(m)
        ? weiger(4003, 'Geblokkeerd')
        : this.paneel.open('paneel', r.id);
  }
  async webSocketMessage(ws: WebSocket, d: string | ArrayBuffer): Promise<void> {
    await this.paneel.bericht(ws, d);
  }
  async webSocketClose(ws: WebSocket): Promise<void> {
    await this.paneel.weggevallen(ws);
  }
  async webSocketError(ws: WebSocket): Promise<void> {
    await this.paneel.weggevallen(ws);
  }
  async koppelPaneel(toestel: string): Promise<string | null> {
    const m = await this.mens();
    return !m || dichtNu(m) ? null : this.paneel.maak(toestel);
  }
  async kentPaneel(token: string): Promise<boolean> {
    return !!(await this.mens()) && !!(await this.paneel.ken(token));
  }
  async ontkoppelPaneel(token: string): Promise<void> {
    await this.paneel.vergeetToken(token);
  }

  /* ---------- Berichten op je telefoon ---------- */
  private vapid?: Vapid;
  /** Een keuze die er later bij kwam, staat aan tot de speler hem zelf uitzet. */
  private push = async (): Promise<Push> => {
    const p = await this.ctx.storage.get<Push>('push');
    return { l: [], maten: [], ...p, wil: { ...WIL, ...p?.wil } };
  };
  private sleutel = async (): Promise<Vapid> =>
    (this.vapid ??= JSON.parse(await this.env.ZAAL.get(this.env.ZAAL.idFromName('zaal')).vapid()) as Vapid);
  /** Zet de wekker op de eerste opleiding, oefening of uitbreiding die klaar is. */
  private async wek(): Promise<void> {
    const p = await this.push(),
      t = p.l.length && p.wil.les ? klaarTijden(await this.ctx.storage.get<Korps>('korps')) : [];
    if (t.length) await this.ctx.storage.setAlarm(Math.max(Date.now() + 1000, Math.min(...t)));
    else await this.ctx.storage.deleteAlarm();
  }
  /** Met `chat` telt het bericht bij de chats. */
  private async stuurBericht(b: Bericht, chat = ''): Promise<number> {
    const p = await this.push(),
      dag = telBericht(p.dag, Date.now(), chat);
    if (!p.l.length || !dag) return 0;
    await this.ctx.storage.put('push', { ...p, dag });
    const v = await this.sleutel(),
      u = await Promise.all(p.l.map((a) => bezorg(a, b, v)));
    if (u.includes('weg')) {
      const nu = await this.push(),
        weg = new Set(p.l.filter((_, i) => u[i] === 'weg').map((a) => a.endpoint));
      await this.ctx.storage.put('push', { ...nu, l: nu.l.filter((a) => !weg.has(a.endpoint)) });
    }
    return u.filter((x) => x === 'ok').length;
  }
  async alarm(): Promise<void> {
    const k = await this.ctx.storage.get<Korps>('korps'),
      nu = Date.now() + 500;
    if (!k) return;
    const l = k.mensen.filter((m) => m.les && m.les.klaar <= nu),
      q = k.wagens.filter((w) => w.oefen && w.oefen.klaar <= nu),
      bouw = bouwt(k).filter((x) => x.b.klaar <= nu);
    if (l.length || q.length || bouw.length) await this.ctx.storage.put('korps', werkBij(k, nu));
    if (bouw.length)
      await this.stuurBericht({
        titel: 'Uitbreiding klaar',
        tekst: bouw.length === 1 ? 'Een van je posten is uitgebreid.' : `${bouw.length} van je posten zijn uitgebreid.`,
        naar: '/',
        tag: 'bouw',
      });
    if (q.length)
      await this.stuurBericht({
        titel: 'Klaar met oefenen',
        tekst: `${q
          .slice(0, 4)
          .map((w) => w.id)
          .join(', ')} ${q.length === 1 ? 'is' : 'zijn'} weer inzetbaar.`,
        naar: '/',
        tag: 'oefen',
      });
    if (l.length) {
      await this.stuurBericht({
        titel: l.length === 1 ? 'Opleiding klaar' : `${l.length} opleidingen klaar`,
        tekst:
          l.length === 1
            ? `${l[0].naam} is nu ${OPLEIDING[l[0].les!.spec].titel.toLowerCase()}.`
            : l
                .slice(0, 4)
                .map((m) => `${m.naam.split(' ')[0]}: ${OPLEIDING[m.les!.spec].titel.toLowerCase()}`)
                .join(', '),
        naar: '/',
        tag: 'les',
      });
    }
    await this.wek();
  }
  /** Aan, uit, of kiezen waarvoor. Zonder opdracht alleen de stand. */
  async zetPush(
    token: string,
    a: { bij?: Abonnement; weg?: string; wil?: unknown; proef?: boolean },
  ): Promise<PushStand | Nee> {
    const m = await this.binnen(token);
    if ('fout' in m) return m;
    if (this.teVaak()) return nee('Dat gaat te snel. Wacht even.', 429);
    const p = await this.push();
    if (a.bij || a.weg) p.l = p.l.filter((x) => x.endpoint !== (a.bij?.endpoint ?? a.weg));
    if (a.bij) p.l = [...p.l, a.bij].slice(-MAXTOESTEL);
    if (a.wil) p.wil = keurWil(a.wil, p.wil);
    if (a.bij || a.weg || a.wil) {
      await this.ctx.storage.put('push', p);
      await this.wek();
    }
    const n = a.proef
      ? await this.stuurBericht({ titel: 'Meldkamer', tekst: 'Zo ziet een bericht eruit.', naar: '/', tag: 'proef' })
      : undefined;
    return {
      sleutel: (await this.sleutel()).pub,
      wil: p.wil,
      n: (await this.push()).l.length,
      ...(n === undefined ? {} : { proef: n }),
    };
  }
  /** Iemand schreef in een chat terwijl deze speler niet keek. */
  async chatBij(b: Chatbericht): Promise<void> {
    const m = await this.mens();
    if (!m || dichtNu(m) || !(await this.push()).wil.chat) return;
    await this.stuurBericht(b, b.tag);
  }
  /** Wie samen speelt, kent elkaar. Wie uit een dienst is gezet, niet meer. */
  async kent(namen: string[], weg = false): Promise<void> {
    if (!(await this.mens())) return;
    const p = await this.push(),
      l = namen.map(naamSleutel),
      maten = weg
        ? p.maten.filter((x) => !l.includes(x))
        : [...p.maten.filter((x) => !l.includes(x)), ...l].slice(-MAXMATEN);
    if (maten.join() !== p.maten.join()) await this.ctx.storage.put('push', { ...p, maten });
  }
  /** Deze speler begint een dienst met anderen. Zijn eerdere medespelers horen dat, hooguit elke twintig minuten. */
  async roepMaten(code: string): Promise<void> {
    const m = await this.mens(),
      p = await this.push(),
      nu = Date.now();
    if (!m || dichtNu(m) || !p.wil.roep || !p.maten.length || nu - (p.riep ?? 0) < 20 * 60_000) return;
    await this.ctx.storage.put('push', { ...p, riep: nu });
    await Promise.allSettled(
      p.maten.map((x) => this.env.SPELER.get(this.env.SPELER.idFromName(x)).maatBegint(m.naam, code)),
    );
  }
  async maatBegint(naam: string, code: string): Promise<void> {
    const m = await this.mens(),
      p = await this.push();
    if (!m || dichtNu(m) || !p.l.length || !p.wil.maat || !p.maten.includes(naamSleutel(naam))) return;
    await this.stuurBericht({
      titel: `${naam} begint een dienst`,
      tekst: 'Tik om mee te spelen.',
      naar: `/?code=${code}`,
      tag: 'maat',
    });
  }

  /* ---------- Vrienden ---------- */
  private vr = async (): Promise<Vriendenlijst> =>
    vers({ ...LEGE, ...(await this.ctx.storage.get<Vriendenlijst>('vrienden')) }, Date.now());
  private bij = (s: string): DurableObjectStub<Speler> => this.env.SPELER.get(this.env.SPELER.idFromName(s));
  async vrienden(token: string): Promise<{ v: Vriendenlijst; naam: string; nieuw: Record<string, number> } | Nee> {
    const m = await this.binnen(token);
    return 'fout' in m ? m : { v: await this.vr(), naam: m.naam, nieuw: await this.ongelezen() };
  }
  /* Gesprekken met vrienden: per vriend een eigen sleutel, en één telling van wat nog niet is gelezen. */
  private ongelezen = async (): Promise<Record<string, number>> =>
    (await this.ctx.storage.get<Record<string, number>>('praatnieuw')) ?? {};
  private praat = async (s: string): Promise<Praatregel[]> =>
    (await this.ctx.storage.get<Praatregel[]>(`praat:${s}`)) ?? [];
  private async leesPraat(s: string): Promise<void> {
    const n = await this.ongelezen();
    if (n[s]) await this.ctx.storage.put('praatnieuw', telNieuw(n, s, 0));
  }
  /** Wie geen vriend meer is, neemt ook het gesprek mee. */
  private async wisPraat(s: string): Promise<void> {
    await this.ctx.storage.delete(`praat:${s}`);
    await this.leesPraat(s);
  }
  /** Voert uit wat de speler met zijn vrienden doet, en vertelt het de ander. `seint` is wie er iets van in beeld krijgt. */
  async vriendDoe(
    token: string,
    a: VriendActie,
  ): Promise<
    | {
        v: Vriendenlijst;
        naam: string;
        nieuw: Record<string, number>;
        seint?: 'nodigt' | 'vraagt' | 'ja' | 'lijst';
        praat?: Praat;
      }
    | Nee
  > {
    const m = await this.binnen(token);
    if ('fout' in m) return m;
    if (this.teVaak()) return nee('Dat gaat te snel. Wacht even.', 429);
    const nu = Date.now(),
      ik: Vriend = { s: naamSleutel(m.naam), naam: m.naam, t: nu };
    let v = await this.vr(),
      seint: 'nodigt' | 'vraagt' | 'ja' | 'lijst' | undefined,
      praat: Praat | undefined;
    const leg = async (f: (v: Vriendenlijst) => Vriendenlijst): Promise<void> => {
      v = f(await this.vr());
      await this.ctx.storage.put('vrienden', v);
    };
    switch (a.d) {
      case 'zet':
        await leg((q) => ({ ...q, zien: a.zien ?? q.zien, open: a.open ?? q.open }));
        break;
      case 'vraag': {
        const s = naamSleutel(a.naam),
          mis = vraagMag(v, ik.s, s);
        if (mis) return nee(mis, 400);
        const r = await this.bij(s).vriendBij(ik, 'vraag');
        if (r.wat === 'geen') return nee('Deze speler bestaat niet. Kijk of je de naam goed schreef.', 404);
        if (r.wat === 'vol') return nee('Deze speler kan er nu niemand bij hebben.', 400);
        const x: Vriend = { s, naam: r.naam || a.naam, t: nu };
        await leg((q) => (r.wat === 'ja' ? wordtVriend(q, x) : { ...q, uit: [...q.uit.filter((y) => y.s !== s), x] }));
        if (r.wat === 'nieuw') seint = 'vraagt';
        if (r.wat === 'ja') seint = 'ja';
        break;
      }
      case 'ja': {
        const x = v.in.find((y) => y.s === a.s);
        if (!x) return nee('Dit verzoek is er niet meer.', 404);
        if (v.l.length >= MAXVRIENDEN) return nee(`Je hebt al ${MAXVRIENDEN} vrienden. Haal er eerst een weg.`, 400);
        const r = await this.bij(a.s).vriendBij(ik, 'ja');
        await leg((q) => (r.wat === 'ja' ? wordtVriend(q, { ...x, t: nu }) : zonderIemand(q, a.s)));
        if (r.wat !== 'ja') return nee(`${x.naam} heeft het verzoek ingetrokken.`, 404);
        seint = 'ja';
        break;
      }
      case 'nee':
      case 'weg': {
        const x = [...v.l, ...v.in, ...v.uit].find((y) => y.s === a.s);
        await leg((q) => {
          const n = zonderIemand(q, a.s);
          return a.d === 'nee' && a.blok && x
            ? { ...n, blok: [...n.blok.filter((y) => y.s !== a.s), x].slice(-100) }
            : n;
        });
        if (x) await this.bij(a.s).vriendBij(ik, 'weg');
        await this.wisPraat(a.s);
        // Wie weigert, hoeft dat de ander niet te laten merken.
        if (x && a.d === 'weg') seint = 'lijst';
        break;
      }
      case 'vrij':
        await leg((q) => ({ ...q, blok: q.blok.filter((y) => y.s !== a.s) }));
        break;
      case 'nodigweg':
        await leg((q) => ({ ...q, nodig: q.nodig.filter((y) => y.s !== a.s) }));
        break;
      case 'nodig': {
        if (!kentVriend(v.l, a.s)) return nee('Jullie zijn geen vrienden meer.', 400);
        const r = await this.bij(a.s).vriendBij(ik, 'nodig', a.code);
        if (r.wat === 'geen') {
          await leg((q) => zonderIemand(q, a.s));
          return nee('Jullie zijn geen vrienden meer.', 404);
        }
        if (r.wat === 'nieuw') seint = 'nodigt';
        break;
      }
      case 'lees':
        if (!kentVriend(v.l, a.s)) return nee('Jullie zijn geen vrienden meer.', 400);
        await this.leesPraat(a.s);
        praat = { s: a.s, l: await this.praat(a.s) };
        break;
      case 'zeg': {
        if (!kentVriend(v.l, a.s)) return nee('Jullie zijn geen vrienden meer.', 400);
        const r = await this.bij(a.s).vriendBij(ik, 'zeg', a.tekst);
        if (r.wat === 'geen') {
          await leg((q) => zonderIemand(q, a.s));
          await this.wisPraat(a.s);
          return nee('Jullie zijn geen vrienden meer.', 404);
        }
        const l = praatErbij(await this.praat(a.s), { t: nu, x: a.tekst, ik: true });
        await this.ctx.storage.put(`praat:${a.s}`, l);
        await this.leesPraat(a.s);
        praat = { s: a.s, l };
        break;
      }
    }
    return {
      v,
      naam: m.naam,
      nieuw: await this.ongelezen(),
      ...(seint ? { seint } : {}),
      ...(praat ? { praat } : {}),
    };
  }
  /** Een andere speler doet iets met deze speler. Wordt alleen door zijn eigen object aangeroepen, dus `van` klopt altijd. */
  async vriendBij(
    van: Vriend,
    wat: 'vraag' | 'ja' | 'weg' | 'nodig' | 'zeg',
    /** de code van een dienst, of wat hij schrijft */ tekst = '',
  ): Promise<{ wat: 'geen' | 'nieuw' | 'ja' | 'stil' | 'vol'; naam: string }> {
    const m = await this.mens();
    if (!m) return { wat: 'geen', naam: '' };
    const v = await this.vr(),
      leg = (q: Vriendenlijst): Promise<void> => this.ctx.storage.put('vrienden', q),
      uit = (w: 'geen' | 'nieuw' | 'ja' | 'stil' | 'vol') => ({ wat: w, naam: m.naam });
    const roep = async (titel: string, regel: string): Promise<void> => {
      if (!dichtNu(m) && (await this.push()).wil.vriend)
        await this.stuurBericht({ titel, tekst: regel, naar: '/', tag: 'vriend' });
    };
    if (wat === 'weg') {
      const n = zonderIemand(v, van.s);
      if (
        n.l.length !== v.l.length ||
        n.in.length !== v.in.length ||
        n.uit.length !== v.uit.length ||
        n.nodig.length !== v.nodig.length
      )
        await leg(n);
      await this.wisPraat(van.s);
      return uit('stil');
    }
    if (wat === 'zeg') {
      if (!kentVriend(v.l, van.s)) return uit('geen');
      await this.ctx.storage.put(`praat:${van.s}`, praatErbij(await this.praat(van.s), { t: van.t, x: tekst }));
      const n = await this.ongelezen();
      await this.ctx.storage.put('praatnieuw', telNieuw(n, van.s, (n[van.s] ?? 0) + 1));
      this.ctx.waitUntil(this.chatBij(chatbericht(van.naam, tekst, praatPad(van.s), `v-${van.s}`)));
      return uit('nieuw');
    }
    if (wat === 'ja') {
      if (!kentVriend(v.uit, van.s)) return uit('stil');
      if (v.l.length >= MAXVRIENDEN) return uit('vol');
      await leg(wordtVriend(v, van));
      await roep(`${van.naam} is nu je vriend`, 'Je verzoek is aangenomen.');
      return uit('ja');
    }
    if (wat === 'nodig') {
      if (!kentVriend(v.l, van.s)) return uit('geen');
      const n = krijgtUitnodiging(v, { ...van, code: tekst });
      if (!n) return uit('stil');
      await leg(n);
      await roep(`${van.naam} nodigt je uit`, 'Tik om mee te spelen.');
      return uit('nieuw');
    }
    const r = krijgtVraag(v, van);
    if (r.v !== v) await leg(r.v);
    if (r.wat === 'nieuw')
      await roep(`${van.naam} wil vrienden worden`, 'Je vindt het verzoek bij Samen, onder Vrienden.');
    return uit(r.wat);
  }
  /** Wie zijn account verwijdert, verdwijnt ook bij zijn vrienden. */
  private async zegVaarwel(): Promise<void> {
    const m = await this.mens(),
      v = await this.vr();
    if (!m) return;
    const ik: Vriend = { s: naamSleutel(m.naam), naam: m.naam, t: 0 };
    await Promise.allSettled([
      ...[...new Set([...v.l, ...v.in, ...v.uit].map((x) => x.s))].map((s) => this.bij(s).vriendBij(ik, 'weg')),
      ...(await this.push()).maten.map((s) => this.bij(s).kent([m.naam], true)),
    ]);
  }
  private tik = { m: 0, n: 0 };
  private mens = (): Promise<Mens | undefined> => this.ctx.storage.get<Mens>('mens');
  private async nieuweSessie(): Promise<string> {
    const t = los(32),
      nu = Date.now(),
      alle = [...(await this.ctx.storage.list<number>({ prefix: 'sessie:' }))].sort((a, b) => a[1] - b[1]),
      weg = alle.filter(([, tot], i) => tot < nu || i <= alle.length - MAXSESSIES).map(([k]) => k);
    if (weg.length) await this.ctx.storage.delete(weg.slice(0, 128));
    await this.ctx.storage.put(`sessie:${await sha(t)}`, nu + DUUR * 1000);
    return t;
  }
  /** Overal uitloggen: dan komen er ook nergens meer berichten binnen. Een toestel dat weer inlogt, meldt zich opnieuw aan. */
  private async wisSessies(): Promise<void> {
    const p = await this.push();
    if (p.l.length) {
      await this.ctx.storage.put('push', { ...p, l: [] });
      await this.wek();
    }
    await this.paneel.leeg();
    const k = [...(await this.ctx.storage.list({ prefix: 'sessie:' })).keys()];
    if (k.length) await this.ctx.storage.delete(k.slice(0, 128));
  }
  /** Na twaalf keer mis in een kwartier gaat het account even op slot. */
  private async mis(nog = false): Promise<boolean> {
    const nu = Date.now(),
      f = await this.ctx.storage.get<{ n: number; tot: number }>('mis'),
      n = f && f.tot > nu ? f.n : 0;
    if (nog) await this.ctx.storage.put('mis', { n: n + 1, tot: n && f ? f.tot : nu + 15 * 60_000 });
    return n >= 12;
  }
  private async klopt(sleutel: string): Promise<Mens | Nee> {
    const m = await this.mens();
    if (!m) {
      await sha(`x:${sleutel}`);
      return nee(ONJUIST, 401);
    }
    if (await this.mis()) return nee('Te veel pogingen. Wacht een kwartier en probeer het opnieuw.', 429);
    if (!gelijk(await sha(`${m.zout}:${sleutel}`), m.hash)) {
      await this.mis(true);
      return nee(ONJUIST, 401);
    }
    if (dichtNu(m)) return nee(DICHT(m), 403);
    await this.ctx.storage.delete('mis');
    return m;
  }
  /** De naam van wie hier is ingelogd, of `null`. */
  async geldig(token: string): Promise<string | null> {
    const m = await this.binnen(token);
    return 'fout' in m ? null : m.naam;
  }
  /** Elke speler heeft een eigen service-pin. Geeft hij die door, dan kan een beheerder één keer zichtbaar meekijken. */
  private async kijkpin(nieuw = false): Promise<{ pin: string }> {
    const al = nieuw ? undefined : await this.ctx.storage.get<{ pin: string }>('kijkpin');
    if (al) return al;
    let pin: string | null = null;
    while (!pin) pin = keurPin(String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, '0'));
    const n = { pin };
    await this.ctx.storage.put('kijkpin', n);
    return n;
  }
  /** Voor `Zaal`. Met `nieuw` is de vorige pin gebruikt en krijgt de speler een andere. */
  async pinVoorZaal(nieuw = false): Promise<string | null> {
    const m = await this.mens();
    return m && !dichtNu(m) ? (await this.kijkpin(nieuw)).pin : null;
  }
  async nieuwePin(token: string): Promise<{ pin: string } | Nee> {
    const m = await this.binnen(token);
    if ('fout' in m) return m;
    if (this.teVaak()) return nee('Dat gaat te snel. Wacht even.', 429);
    return { pin: (await this.kijkpin(true)).pin };
  }
  private async binnen(token: string): Promise<Mens | Nee> {
    const m = await this.mens();
    if (!m || !(((await this.ctx.storage.get<number>(`sessie:${await sha(token)}`)) ?? 0) > Date.now()))
      return nee('Je bent niet meer ingelogd.', 401);
    return dichtNu(m) ? nee(DICHT(m), 403) : m;
  }

  async maak(naam: string, sleutel: string): Promise<{ token: string; herstel: string; gemaakt: number } | Nee> {
    if (await this.mens()) return nee('Deze spelnaam is al bezet.', 409);
    const zout = los(16),
      herstel = nieuweCode(),
      gemaakt = Date.now();
    const m: Mens = {
      naam,
      zout,
      hash: await sha(`${zout}:${sleutel}`),
      herstel: await sha(schoon(herstel)),
      gemaakt,
      kamersleutel: los(36),
      dicht: false,
    };
    if (await this.mens()) return nee('Deze spelnaam is al bezet.', 409);
    await this.ctx.storage.put('mens', m);
    return { token: await this.nieuweSessie(), herstel, gemaakt };
  }
  async logIn(sleutel: string): Promise<{ token: string; naam: string } | Nee> {
    const m = await this.klopt(sleutel);
    return 'fout' in m ? m : { token: await this.nieuweSessie(), naam: m.naam };
  }
  async herstel(code: string, sleutel: string): Promise<{ token: string; naam: string; herstel: string } | Nee> {
    const m = await this.mens(),
      h = await sha(schoon(code)),
      mis = 'Spelnaam of herstelcode klopt niet.';
    if (!m) return nee(mis, 401);
    if (await this.mis()) return nee('Te veel pogingen. Wacht een kwartier en probeer het opnieuw.', 429);
    if (schoon(code).length !== 20 || !gelijk(h, m.herstel)) {
      await this.mis(true);
      return nee(mis, 401);
    }
    if (dichtNu(m)) return nee(DICHT(m), 403);
    const zout = los(16),
      herstel = nieuweCode();
    await this.ctx.storage.put('mens', {
      ...m,
      zout,
      hash: await sha(`${zout}:${sleutel}`),
      herstel: await sha(schoon(herstel)),
    });
    await this.ctx.storage.delete('mis');
    await this.wisSessies();
    return { token: await this.nieuweSessie(), naam: m.naam, herstel };
  }
  /** Wachtwoord wijzigen of een nieuwe herstelcode. Vraagt altijd eerst het huidige wachtwoord. */
  async beveilig(
    token: string,
    sleutel: string,
    nieuw: string | null,
  ): Promise<{ herstel?: string; token?: string } | Nee> {
    const b = await this.binnen(token);
    if ('fout' in b) return b;
    const m = await this.klopt(sleutel);
    if ('fout' in m) return m.status === 401 ? nee('Je huidige wachtwoord klopt niet.', 400) : m;
    if (nieuw === null) {
      const herstel = nieuweCode();
      await this.ctx.storage.put('mens', { ...m, herstel: await sha(schoon(herstel)) });
      return { herstel };
    }
    const zout = los(16);
    await this.ctx.storage.put('mens', { ...m, zout, hash: await sha(`${zout}:${nieuw}`) });
    await this.wisSessies();
    return { token: await this.nieuweSessie() };
  }
  async logUit(token: string, overal: boolean): Promise<void> {
    if ('fout' in (await this.binnen(token))) return;
    if (overal) await this.wisSessies();
    else await this.ctx.storage.delete(`sessie:${await sha(token)}`);
  }
  async wis(token: string, sleutel: string): Promise<{ kamersleutel: string; kamer: string } | Nee> {
    const b = await this.binnen(token);
    if ('fout' in b) return b;
    const m = await this.klopt(sleutel);
    if ('fout' in m) return m.status === 401 ? nee('Je wachtwoord klopt niet.', 400) : m;
    const kamer = (await this.ctx.storage.get<Korps>('korps'))?.kamer ?? '';
    await this.zegVaarwel();
    await this.paneel.leeg();
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
    return { kamersleutel: m.kamersleutel, kamer };
  }

  async haal(
    token: string,
    regels: string,
  ): Promise<
    (Omit<AccountInfo, 'kamers' | 'keur' | 'korps' | 'regels'> & { keur: string | null; korps: string | null }) | Nee
  > {
    const m = await this.binnen(token);
    if ('fout' in m) return m;
    const s = (await this.ctx.storage.get<Stand>('stand')) ?? LEEG,
      stand = await this.niveau(regels);
    metRegels(regels);
    const niveau = niveauInfo(stand);
    return {
      naam: m.naam,
      keur: (await this.ctx.storage.get<string>('keur')) ?? null,
      boek: (await this.ctx.storage.get<Dienstcijfer[]>('boek')) ?? [],
      kamersleutel: m.kamersleutel,
      pin: (await this.kijkpin()).pin,
      versie: s.versie,
      dienst: s.dienst,
      korps: await this.korpsTekst(regels),
      waarschuwing: (await this.waarsch()).filter((x) => !x.gelezen).map(({ t, tekst }) => ({ t, tekst }))[0] ?? null,
      premium: m.premium ?? null,
      avond: m.avond ?? null,
      niveau,
    };
  }
  async bewaar(
    token: string,
    keur: string | null,
    boek: Dienstcijfer[],
  ): Promise<{ boek: Dienstcijfer[]; naam: string; kamersleutel: string; dienst: boolean } | Nee> {
    const m = await this.binnen(token);
    if ('fout' in m) return m;
    if (this.teVaak()) return nee('Te veel tegelijk. Wacht even.', 429);
    if (keur) await this.ctx.storage.put('keur', keur);
    const oud = (await this.ctx.storage.get<Dienstcijfer[]>('boek')) ?? [],
      nieuw = boek.length ? voegSamen(oud, boek) : oud;
    if (boek.length) await this.ctx.storage.put('boek', nieuw);
    return {
      boek: nieuw,
      naam: m.naam,
      kamersleutel: m.kamersleutel,
      dienst: !!(await this.ctx.storage.get<Stand>('stand'))?.dienst,
    };
  }

  /** Het niveau hoort bij de speler, niet bij het korps. Wie opnieuw begint, houdt het dus. De eerste keer rekent de server het uit met wat er al was. */
  private async niveau(regels: string): Promise<Niveaustand> {
    const heeft = await this.ctx.storage.get<Niveaustand>('niveau');
    if (heeft) return heeft;
    const korps = await this.ctx.storage.get<Korps>('korps'),
      boek = (await this.ctx.storage.get<Dienstcijfer[]>('boek')) ?? [];
    metRegels(regels);
    const nieuw = beginNiveau(korps?.missies ?? 0, boek);
    await this.ctx.storage.put('niveau', nieuw);
    return nieuw;
  }
  /* ---------- Je korps ---------- */
  private async korpsTekst(regels: string): Promise<string | null> {
    const k = await this.ctx.storage.get<Korps>('korps');
    if (!k) return null;
    const nl = metRegels(regels),
      c = cadeaus(k, Date.now()),
      r = ruitersTerug(c ?? k, nl) ?? c;
    if (r) await this.ctx.storage.put('korps', r);
    return JSON.stringify(werkBij(r ?? k, Date.now()));
  }
  /** Voert één keuze uit. De server rekent zelf, dus geld en opleidingen kloppen op elk toestel. */
  async doe(token: string, a: string, regels: string): Promise<{ korps: string; premium?: Premium } | Nee> {
    const m = await this.binnen(token);
    if ('fout' in m) return m;
    if (this.teVaak()) return nee('Dat gaat te snel. Wacht even.', 429);
    const oud = (await this.ctx.storage.get<Korps>('korps')) ?? null,
      nl = metRegels(regels),
      actie = JSON.parse(a) as KorpsActie,
      deel: Premiumdeel | null =
        actie.d === 'auto' && actie.aan
          ? 'onderhoud'
          : actie.d === 'drone' || (actie.d === 'les' && actie.spec === 'drone')
            ? 'drone'
            : actie.d === 'post' && nl.opPost.get(actie.id)?.soort === 'km'
              ? 'kazerne'
              : null;
    if (deel && !premiumMag(regelsNu().premium, deel, m.premium, Date.now())) return nee('Dit hoort bij premium.', 400);
    const u = doeKorps(oud, actie, nl, Date.now(), crypto.getRandomValues(new Uint32Array(1))[0]);
    if ('fout' in u) return nee(u.fout, 400);
    await this.bewaarKopie(oud, u.k ? 'Dagelijks' : 'Voor opnieuw beginnen', !u.k);
    const extra: { munten?: Beurs; mens?: Mens; premium?: Premium } = u.k ? await this.verdiend(u.k, m) : {},
      { premium, ...weg } = extra;
    if (u.k) await this.ctx.storage.put<unknown>({ korps: u.k, ...weg });
    else await this.ctx.storage.delete('korps');
    await this.wek();
    return { korps: JSON.stringify(u.k), ...(premium ? { premium } : {}) };
  }
  /**
   * Betaalt afgeronde meldingen uit, maar niet meer dan er in de tijd van de dienst kunnen zijn.
   * Alleen de eigenaar van een door de server aangemaakte dienst ontvangt salaris.
   */
  async betaalUit(
    token: string,
    dienst: string,
    van: number,
    items: { m: string; c: number; e?: string[]; p?: number; o?: number[] }[],
    regels: string,
  ): Promise<
    | {
        korps: string;
        premium?: Premium;
        erbij: number;
        n: number;
        per: number[];
        niveau: Niveauinfo;
        verdacht: Verdenking[];
      }
    | Nee
  > {
    const m = await this.binnen(token);
    if ('fout' in m) return m;
    if (this.teVaak()) return nee('Dat gaat te snel. Wacht even.', 429);
    const oud = await this.ctx.storage.get<Korps>('korps');
    if (!oud) return nee('Je hebt nog geen korps.', 400);
    const controle = (await this.ctx.storage.get<Controle>('controle')) ?? LEGECONTROLE;
    let bewijs = eigenBewijs(controle, dienst);
    if (!bewijs) return nee('Alleen de eigenaar van deze meldkamer ontvangt salaris.', 403);
    await this.bewaarKopie(oud, 'Dagelijks');
    metRegels(regels);
    const nu = Date.now(),
      tempo = hoogsteTempo(regelsNu().premium, m.premium, nu);
    // Koopt iemand er voertuigen bij, dan komen er ook meer meldingen.
    if (bewijs.eigen) bewijs = { ...bewijs, per: Math.max(bewijs.per, perUurMax(oud.wagens, tempo)) };
    const r = betaal(
      cadeaus(oud, nu) ?? oud,
      dienst,
      van,
      items,
      nu,
      premiumMag(regelsNu().premium, 'onderhoud', m.premium, nu),
      { tot: magTot(bewijs, nu), uur: Math.round(bewijs.per * 1.25), vanaf: bewijs.vanaf },
    );
    const betaald = items.filter((_, i) => r.per[i] >= 0);
    const was = await this.niveau(regels);
    metRegels(regels);
    const stand = items.reduce((a, x, i) => (r.per[i] > 0 && !isVervoer(x.m) ? telNiveau(a, x.c) : a), was);
    const oordeel = controleer(
      controle,
      bewijs,
      {
        totaal: van + items.length,
        betaald,
        laatste: stand.l,
        rollen: oud.wagens.flatMap(basisRollen),
        altijd: regelsNu().acties.flatMap((a) => (a.m ? [a.m] : [])),
      },
      nu,
    );
    const { premium, ...weg } = await this.verdiend(r.k, m);
    await this.ctx.storage.put<unknown>({ korps: r.k, controle: oordeel.c, ...weg });
    if (stand !== was) await this.ctx.storage.put('niveau', stand);
    return {
      korps: JSON.stringify(r.k),
      ...(premium ? { premium } : {}),
      erbij: r.erbij,
      n: r.n,
      per: r.per,
      niveau: niveauInfo(stand),
      verdacht: oordeel.l,
    };
  }
  /** Het beheer keek naar een verdenking en vindt het in orde. */
  async inOrde(redenen: Reden[]): Promise<void> {
    const c = (await this.ctx.storage.get<Controle>('controle')) ?? LEGECONTROLE;
    await this.ctx.storage.put('controle', inOrde(c, redenen, Date.now()));
  }
  /** Er begint een dienst met dit korps. De server geeft hem een nummer en onthoudt wanneer hij begon. */
  async kamerKlaar(
    token: string,
    id: string,
    nr: number,
    dienst: string,
    regels: string,
  ): Promise<{ korps: string; per: number; op: number } | Nee> {
    const m = await this.binnen(token);
    if ('fout' in m) return m;
    const k = await this.ctx.storage.get<Korps>('korps');
    if (!k) return nee('Je hebt nog geen korps.', 400);
    k.kamer = id;
    k.kamernr = nr;
    metRegels(regels);
    const op = Date.now(),
      per = perUurMax(k.wagens, hoogsteTempo(regelsNu().premium, m.premium, op)),
      bewijs: Bewijs = nieuwBewijs({
        id: dienst,
        op,
        per,
        eigen: true,
        rollen: [...new Set(k.wagens.flatMap(basisRollen))],
      }),
      controle = (await this.ctx.storage.get<Controle>('controle')) ?? LEGECONTROLE;
    await this.ctx.storage.put<unknown>({ korps: k, controle: metBewijs(controle, bewijs) });
    return { korps: JSON.stringify(werkBij(k, op)), per, op };
  }

  private teVaak(): boolean {
    const m = Math.floor(Date.now() / 60_000);
    this.tik = this.tik.m === m ? { m, n: this.tik.n + 1 } : { m, n: 1 };
    return this.tik.n > 60;
  }

  /** Bewaart de lopende dienst, ingepakt. Alleen het toestel met de laatste versie mag dat; `null` betekent: dienst klaar. */
  async zetDienst(
    token: string,
    basis: number,
    kop: Dienstkop | null,
    data: Uint8Array | null,
  ): Promise<{ versie: number } | Nee> {
    const m = await this.binnen(token);
    if ('fout' in m) return m;
    if (this.teVaak()) return nee('Te veel tegelijk. Wacht even.', 429);
    const s = (await this.ctx.storage.get<Stand>('stand')) ?? LEEG;
    if (s.versie !== basis) return nee('Je speelt al verder op een ander toestel.', 409);
    const n: Stand = { versie: basis + 1, dienst: kop && data ? { ...kop, op: Date.now() } : null };
    if (n.dienst) await this.ctx.storage.put<unknown>({ stand: n, dienst: data });
    else {
      await this.ctx.storage.put('stand', n);
      await this.ctx.storage.delete('dienst');
    }
    return { versie: n.versie };
  }
  /** Dit toestel neemt de dienst over. Het vorige toestel merkt dat bij de volgende keer bewaren. */
  async neemDienst(
    token: string,
    basis: number,
    leeg: boolean,
  ): Promise<{ versie: number; van: string; data: Uint8Array | null } | Nee> {
    const m = await this.binnen(token);
    if ('fout' in m) return m;
    const s = (await this.ctx.storage.get<Stand>('stand')) ?? LEEG,
      n: Stand = { versie: s.versie + 1, dienst: leeg ? null : s.dienst },
      data = leeg || basis === s.versie ? null : ((await this.ctx.storage.get<Uint8Array>('dienst')) ?? null);
    await this.ctx.storage.put('stand', n);
    if (leeg) await this.ctx.storage.delete('dienst');
    return { versie: n.versie, van: s.dienst?.van ?? '', data };
  }

  /* Alleen voor beheer. De aanroeper heeft al gecontroleerd dat het de beheerder is. */
  async beheerCode(): Promise<string | null> {
    const m = await this.mens();
    if (!m) return null;
    const c = nieuweCode();
    await this.ctx.storage.put('mens', { ...m, herstel: await sha(schoon(c)) });
    await this.ctx.storage.delete('mis');
    return c;
  }
  async beheerDicht(dicht: boolean, tot = 0, reden = ''): Promise<void> {
    const m = await this.mens();
    if (!m) return;
    const { tot: _t, reden: _r, ...rest } = m;
    await this.ctx.storage.put('mens', {
      ...rest,
      dicht,
      ...(dicht && tot ? { tot } : {}),
      ...(dicht && reden ? { reden } : {}),
    });
    if (dicht) this.paneel.dicht(4003, 'Geblokkeerd');
  }
  /** Logt deze speler op elk toestel uit, bijvoorbeeld als iemand anders zijn account gebruikt. */
  async beheerUitlog(): Promise<void> {
    await this.wisSessies();
    this.paneel.dicht(4003, 'Uitgelogd');
  }
  async beheerPremium(p: Premium | null): Promise<void> {
    const m = await this.mens();
    if (!m) return;
    const { premium: _p, ...rest } = m;
    await this.ctx.storage.put('mens', { ...rest, ...(p ? { premium: p } : {}) });
  }
  async beheerAvond(l: string[] | null): Promise<void> {
    const m = await this.mens();
    if (!m) return;
    const { avond: _a, ...rest } = m;
    await this.ctx.storage.put('mens', { ...rest, ...(l ? { avond: l } : {}) });
  }
  /* ---------- Munten ---------- */
  private async beurs(): Promise<Beurs> {
    return (await this.ctx.storage.get<Beurs>('munten')) ?? LEGEBEURS;
  }
  /** De kenmerken gaan niet naar buiten; die zijn alleen om dubbel tellen te voorkomen. */
  private toon = (b: Beurs): Beurs => ({ saldo: b.saldo, log: b.log.map(({ ref: _, ...x }) => x) });
  /** Wat er met dit korps is verdiend aan credits en premium, klaar om samen met het korps te bewaren. */
  private async verdiend(k: Korps, m: Mens): Promise<{ munten?: Beurs; mens?: Mens; premium?: Premium }> {
    const b = await this.beurs(),
      nu = Date.now(),
      n = verdien(b, k, heleMunten(regelsNu().munten), nu),
      p = seizoenPremium(n, m.premium, k, nu),
      munten = p?.beurs ?? n;
    return {
      ...(munten === b ? {} : { munten }),
      ...(p?.premium ? { mens: { ...m, premium: p.premium }, premium: p.premium } : {}),
    };
  }
  async munten(token: string, regels: string): Promise<{ b: Beurs } | Nee> {
    const m = await this.binnen(token);
    if ('fout' in m) return m;
    const k = await this.ctx.storage.get<Korps>('korps');
    metRegels(regels);
    const { premium: _, ...n } = k ? await this.verdiend(k, m) : {};
    if (Object.keys(n).length) await this.ctx.storage.put<unknown>(n);
    return { b: this.toon(n.munten ?? (await this.beurs())) };
  }
  /** Geeft credits uit aan het korps. Credits en korps gaan in één keer weg. */
  async besteed(
    token: string,
    u: Uitgave,
    hoogst: number,
    ref: string,
    regels: string,
  ): Promise<{ b: Beurs; wat: string; korps: string } | Nee> {
    const m = await this.binnen(token);
    if ('fout' in m) return m;
    if (this.teVaak()) return nee('Dat gaat te snel. Wacht even.', 429);
    const oud = await this.ctx.storage.get<Korps>('korps'),
      beurs = await this.beurs();
    if (!oud) return nee('Je hebt nog geen korps.', 400);
    const nl = metRegels(regels),
      nu = Date.now();
    if (u.d === 'mens' && u.spec === 'drone' && !premiumMag(regelsNu().premium, 'drone', m.premium, nu))
      return nee('Dit hoort bij premium.', 400);
    if (
      u.d === 'post' &&
      nl.opPost.get(u.id)?.soort === 'km' &&
      !premiumMag(regelsNu().premium, 'kazerne', m.premium, nu)
    )
      return nee('Dit hoort bij premium.', 400);
    const r = besteed(heleMunten(regelsNu().munten), { beurs, korps: werkBij(oud, nu) }, u, hoogst, nl, nu, ref);
    if ('fout' in r) return nee(r.fout, 400);
    await this.bewaarKopie(oud, 'Dagelijks');
    await this.ctx.storage.put({ munten: r.beurs, korps: r.korps });
    await this.wek();
    return { b: this.toon(r.beurs), wat: r.wat, korps: JSON.stringify(r.korps) };
  }
  /** Betaalt voor het eerder afronden van een melding. Dezelfde melding kost nooit twee keer credits. */
  async betaalAfronden(
    token: string,
    ref: string,
    sec: number,
    hoogst: number,
    regels: string,
  ): Promise<{ b: Beurs; prijs: number } | Nee> {
    const m = await this.binnen(token);
    if ('fout' in m) return m;
    if (this.teVaak()) return nee('Dat gaat te snel. Wacht even.', 429);
    metRegels(regels);
    const nu = Date.now(),
      beurs = await this.beurs(),
      prijs = afrondPrijs(heleMunten(regelsNu().munten), m.premium, sec, nu);
    if (prijs === null) return nee('Eerder afronden kan nu niet.', 400);
    if (!prijs || beurs.log.some((x) => x.ref === ref)) return { b: this.toon(beurs), prijs: 0 };
    if (prijs > hoogst) return nee(`De prijs is veranderd. Het kost nu ${munten(prijs)}.`, 400);
    if (beurs.saldo < prijs) return nee(`Je komt ${munten(prijs - beurs.saldo)} tekort.`, 400);
    const n = schrijf(beurs, -prijs, 'Melding eerder afgerond', nu, ref);
    if ('fout' in n) return nee(n.fout, 400);
    await this.ctx.storage.put('munten', n);
    return { b: this.toon(n), prijs };
  }
  /** De melding was net uit zichzelf klaar: de credits komen terug. Dat kan alleen kort daarna, en niet als er al mee is afgerond. */
  async geefTerug(token: string, ref: string): Promise<{ b: Beurs } | Nee> {
    const m = await this.binnen(token);
    if ('fout' in m) return m;
    const b = await this.beurs(),
      nu = Date.now(),
      x = b.log.find((q) => q.ref === ref);
    if (!x || nu - x.t > 120_000 || b.gehad?.includes(`u-${ref}`)) return { b: this.toon(b) };
    const n = schrijf(
      { ...b, log: b.log.map((q) => (q === x ? { t: q.t, b: q.b, wat: q.wat } : q)) },
      -x.b,
      'Terug, de melding was al klaar',
      nu,
    );
    if ('fout' in n) return nee(n.fout, 400);
    await this.ctx.storage.put('munten', n);
    return { b: this.toon(n) };
  }
  /** Vraagt `Sessie` voor een medespeler: is deze melding betaald, of is het voor hem gratis? */
  async magAfronden(ref: unknown, incident: string, regels: string): Promise<boolean> {
    metRegels(regels);
    const m = await this.mens(),
      prijs = m ? afrondPrijs(heleMunten(regelsNu().munten), m.premium, 1, Date.now()) : null;
    if (prijs === null) return false;
    if (!prijs) return true;
    const b = await this.beurs();
    if (!isAfrondRef(ref) || !vanIncident(ref, incident) || !b.log.some((x) => x.ref === ref)) return false;
    const u = `u-${ref}`,
      over = (b.gehad ?? []).filter((q) => !q.startsWith('u-') || b.log.some((x) => `u-${x.ref}` === q));
    if (!over.includes(u)) await this.ctx.storage.put('munten', { ...b, gehad: [...over, u] });
    return true;
  }
  /** Koopt iets uit de winkel. Credits, korps en premium gaan in één keer weg, zodat er nooit de helft blijft hangen. */
  async koopMunt(
    token: string,
    id: string,
    ref: string,
    regels: string,
  ): Promise<{ b: Beurs; wat: string; korps: string; premium: Premium | null } | Nee> {
    const m = await this.binnen(token);
    if ('fout' in m) return m;
    if (this.teVaak()) return nee('Dat gaat te snel. Wacht even.', 429);
    const korps = await this.ctx.storage.get<Korps>('korps'),
      beurs = await this.beurs();
    if (!korps) return nee('Je hebt nog geen korps.', 400);
    metRegels(regels);
    const r = koop(
      heleMunten(regelsNu().munten),
      id as ArtikelId,
      { beurs, korps, ...(m.premium ? { premium: m.premium } : {}) },
      !!regelsNu().premium?.aan,
      Date.now(),
      ref,
      boekt,
    );
    if ('fout' in r) return nee(r.fout, 400);
    await this.ctx.storage.put({
      munten: r.beurs,
      korps: r.korps,
      ...(r.premium ? { mens: { ...m, premium: r.premium } } : {}),
    });
    return { b: this.toon(r.beurs), wat: r.wat, korps: JSON.stringify(r.korps), premium: r.premium ?? null };
  }
  /** Bestaat er een proefbetaling? Alleen op de testsite: productie heeft `OMGEVING` niet. */
  private proefMag(): boolean {
    return this.env.OMGEVING === 'test';
  }
  /** Doet alsof er voor een pakket of premium is betaald. Er gaat geen echt geld om. */
  async proefbetaling(
    token: string,
    id: string,
    cent: number,
    ref: string,
    regels: string,
  ): Promise<{ b: Beurs; wat: string; premium: Premium | null } | Nee> {
    if (!this.proefMag()) return nee('Proefbetalen kan hier niet.', 404);
    const m = await this.binnen(token);
    if ('fout' in m) return m;
    if (this.teVaak()) return nee('Dat gaat te snel. Wacht even.', 429);
    const beurs = await this.beurs();
    metRegels(regels);
    const r = proefKoop(
      heleMunten(regelsNu().munten),
      id,
      cent,
      { beurs, ...(m.premium ? { premium: m.premium } : {}) },
      !!regelsNu().premium?.aan,
      this.proefMag(),
      Date.now(),
      ref,
    );
    if ('fout' in r) return nee(r.fout, 400);
    await this.ctx.storage.put({ munten: r.beurs, ...(r.premium ? { mens: { ...m, premium: r.premium } } : {}) });
    return { b: this.toon(r.beurs), wat: r.wat, premium: r.premium ?? null };
  }
  /* Betalen bij Stripe, alleen op de testsite. Wat openstaat, blijft bewaard tot Stripe zegt dat het betaald of verlopen is. */
  private betalingen = async (): Promise<Betaling[]> => (await this.ctx.storage.get<Betaling[]>('betaling')) ?? [];
  async wachtBetaling(): Promise<boolean> {
    return (await this.betalingen()).length > 0;
  }
  /** Maakt een betaalpagina bij Stripe en geeft het adres ervan. */
  async bestel(
    token: string,
    id: string,
    cent: number,
    ref: string,
    terug: string,
    regels: string,
  ): Promise<{ url: string } | Nee> {
    const sleutel = stripeSleutel(this.env);
    if (!sleutel) return nee('Betalen kan hier niet.', 404);
    const m = await this.binnen(token);
    if ('fout' in m) return m;
    const l = await this.betalingen(),
      al = l.find((x) => x.ref === ref);
    if (al) return { url: al.url };
    if (l.length >= MAXOPEN) return nee('Je hebt te veel bestellingen open. Probeer het over een half uur.', 429);
    metRegels(regels);
    const nu = Date.now(),
      b = bestelbaar(heleMunten(regelsNu().munten), id, cent, m.premium, !!regelsNu().premium?.aan, nu);
    if ('fout' in b) return nee(b.fout, 400);
    try {
      const s = await maakBetaling(sleutel, b, ref, terug, nu);
      const nog = (await this.betalingen()).filter((x) => x.ref !== ref);
      await this.ctx.storage.put('betaling', [...nog, { ref, ...s, b, t: nu }]);
      return { url: s.url };
    } catch (e) {
      console.error('betaling', e instanceof Error ? e.message : 'mislukt');
      return nee('De betaaldienst antwoordt nu niet. Er is niets betaald.', 502);
    }
  }
  /** Vraagt bij Stripe na wat er is betaald, en levert dat. Saldo, premium en lijst gaan in één keer weg. */
  async betaald(
    token: string,
  ): Promise<{ b: Beurs; klaar: string[]; open: number; premium: Premium | null; nieuw: boolean } | Nee> {
    const m = await this.binnen(token);
    if ('fout' in m) return m;
    const sleutel = stripeSleutel(this.env),
      l = sleutel ? await this.betalingen() : [];
    const stand = new Map<string, Betaalstand>();
    await Promise.all(
      l.map(async (x) => {
        try {
          const s = await kijkBetaling(sleutel!, x);
          stand.set(x.ref, s === 'open' && Date.now() - x.t > MAXWACHT ? 'weg' : s);
        } catch (e) {
          console.error('betaling nakijken', e instanceof Error ? e.message : 'mislukt');
          stand.set(x.ref, 'open');
        }
      }),
    );
    // Tijdens het vragen kan er iets zijn veranderd. Lees daarom alles opnieuw, vlak voor het bewaren.
    const mens = await this.mens(),
      nog = await this.betalingen(),
      oud = await this.beurs();
    if (!mens) return nee('Je bent niet ingelogd.', 401);
    let x: { beurs: Beurs; premium?: Premium } = { beurs: oud, ...(mens.premium ? { premium: mens.premium } : {}) };
    const klaar: string[] = [],
      over: Betaling[] = [];
    let nieuw = false;
    for (const q of nog) {
      const s = stand.get(q.ref) ?? 'open';
      if (s === 'weg') continue;
      const r = s === 'betaald' ? lever(x, q.b, Date.now(), q.ref) : null;
      if (!r || 'fout' in r) {
        over.push(q);
        continue;
      }
      x = { beurs: r.beurs, ...(r.premium ? { premium: r.premium } : {}) };
      klaar.push(r.wat);
      if (q.b.dagen) nieuw = true;
    }
    if (over.length !== nog.length)
      await this.ctx.storage.put({
        munten: x.beurs,
        betaling: over,
        ...(nieuw && x.premium ? { mens: { ...mens, premium: x.premium } } : {}),
      });
    return { b: this.toon(x.beurs), klaar, open: over.length, premium: x.premium ?? null, nieuw };
  }
  async beheerBeurs(): Promise<Beurs> {
    return this.toon(await this.beurs());
  }
  /** Het beheer geeft munten of haalt ze weg. */
  async beheerMunten(n: number, wat: string): Promise<{ b: Beurs } | { fout: string }> {
    const b = schrijf(await this.beurs(), n, wat, Date.now());
    if ('fout' in b) return b;
    await this.ctx.storage.put('munten', b);
    return { b: this.toon(b) };
  }
  async premium(): Promise<Premium | null> {
    return (await this.mens())?.premium ?? null;
  }
  /** Een waarschuwing blijft in beeld tot de speler hem heeft gelezen. */
  async waarschuw(tekst: string, door: string): Promise<number> {
    const l = [...(await this.waarsch()), { t: Date.now(), tekst, door }].slice(-20);
    await this.ctx.storage.put('waarsch', l);
    return l.length;
  }
  async waarsch(): Promise<Waarschuwing[]> {
    return (await this.ctx.storage.get<Waarschuwing[]>('waarsch')) ?? [];
  }
  async gelezen(token: string, t: number): Promise<{ ok: true } | Nee> {
    const m = await this.binnen(token);
    if ('fout' in m) return m;
    const l = await this.waarsch();
    if (l.some((x) => x.t === t && !x.gelezen))
      await this.ctx.storage.put(
        'waarsch',
        l.map((x) => (x.t === t ? { ...x, gelezen: Date.now() } : x)),
      );
    return { ok: true };
  }
  /** Nieuws op het beginscherm van deze speler, zoals een antwoord op een gemeld probleem. */
  /** Een beloning van het spel zelf. Geeft de spelnaam, of niets als er geen korps is. */
  async krijgt(b: number, wat: string, tekst: string): Promise<string> {
    const m = await this.mens(),
      k = await this.ctx.storage.get<Korps>('korps');
    if (!m || !k) return '';
    await this.ctx.storage.put('korps', krijgt(k, Date.now(), wat, b, tekst));
    return m.naam;
  }
  async nieuws(tekst: string, push = ''): Promise<void> {
    const k = await this.ctx.storage.get<Korps>('korps');
    if (k)
      await this.ctx.storage.put('korps', {
        ...k,
        nieuws: [{ t: Date.now(), tekst }, ...(k.nieuws ?? [])].slice(0, 5),
      });
    if (push) await this.stuurBericht({ titel: push, tekst, naar: '/', tag: 'beheer' });
  }
  /** Een geplande avond wordt aangekondigd, bij wie dat wil. */
  async evenement(titel: string, tekst: string): Promise<boolean> {
    const m = await this.mens(),
      p = await this.push();
    if (!m || dichtNu(m) || !p.l.length || !p.wil.avond) return false;
    return (await this.stuurBericht({ titel, tekst, naar: '/', tag: 'avond' })) > 0;
  }

  /* ---------- Reservekopieën ---------- */
  private kopieDag = 0;
  /** Bewaart hoe het korps nu is. Elke dag één keer vanzelf, en altijd vlak voordat er iets groots verandert. */
  private async bewaarKopie(k: Korps | undefined | null, waarom: string, altijd = false): Promise<void> {
    if (!k) return;
    const nu = Date.now(),
      dag = Math.floor(nu / 86_400_000);
    if (!altijd) {
      if (this.kopieDag === dag) return;
      if ((await this.ctx.storage.get<number>('kopiedag')) === dag) {
        this.kopieDag = dag;
        return;
      }
    }
    this.kopieDag = dag;
    const id = `kopie:${String(nu).padStart(14, '0')}`;
    await this.ctx.storage.put<unknown>({ kopiedag: dag, [id]: { t: nu, waarom, k } });
    const l = [...(await this.ctx.storage.list({ prefix: 'kopie:' })).keys()];
    if (l.length > 24) await this.ctx.storage.delete(l.slice(0, l.length - 24));
  }
  async kopieen(): Promise<Kopie[]> {
    return [
      ...(await this.ctx.storage.list<{ t: number; waarom: string; k: Korps }>({ prefix: 'kopie:', reverse: true })),
    ].map(([id, x]) => ({ id: id.slice(6), t: x.t, waarom: x.waarom, kort: kortKorps(x.k) }));
  }
  async maakKopie(waarom: string): Promise<boolean> {
    const k = await this.ctx.storage.get<Korps>('korps');
    await this.bewaarKopie(k, waarom, true);
    return !!k;
  }
  /** Zet het korps terug zoals het was. Wat al is uitbetaald, blijft bekend, zodat een lopende dienst niet twee keer betaalt. */
  async zetKopie(id: string): Promise<{ korps: string; t: number } | null> {
    const x = /^\d{14}$/.test(id) ? await this.ctx.storage.get<{ t: number; k: Korps }>(`kopie:${id}`) : undefined;
    if (!x) return null;
    const nu = await this.ctx.storage.get<Korps>('korps');
    await this.bewaarKopie(nu, 'Voor het terugzetten', true);
    const k: Korps = {
      ...x.k,
      ...(nu ? { betaald: nu.betaald, uur: nu.uur, kamer: nu.kamer, kamernr: Math.max(nu.kamernr, x.k.kamernr) } : {}),
      nieuws: [
        {
          t: Date.now(),
          tekst: `De beheerder zette je korps terug naar ${new Date(x.t).toLocaleString('nl-NL', { timeZone: 'Europe/Amsterdam', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}.`,
        },
      ],
    };
    await this.ctx.storage.put('korps', k);
    await this.wek();
    return { korps: JSON.stringify(k), t: x.t };
  }
  /** Geeft het korps, of verandert het eerst. */
  async beheerKorps(
    a: string | null,
    regels: string,
  ): Promise<{ korps: string | null; wat: string } | { fout: string }> {
    const k = await this.ctx.storage.get<Korps>('korps');
    if (!k) return a ? { fout: 'Deze speler heeft nog geen korps.' } : { korps: null, wat: '' };
    const nl = metRegels(regels);
    if (!a) return { korps: JSON.stringify(werkBij(k, Date.now())), wat: '' };
    const u = doeBeheer(k, JSON.parse(a) as BeheerActie, nl, Date.now());
    if ('fout' in u) return u;
    await this.bewaarKopie(k, 'Voor een wijziging door het beheer', true);
    if (u.k) await this.ctx.storage.put('korps', u.k);
    else await this.ctx.storage.delete('korps');
    await this.wek();
    return { korps: u.k ? JSON.stringify(u.k) : null, wat: u.wat };
  }
  async beheerWis(): Promise<{ sleutel: string; kamer: string }> {
    const m = await this.mens(),
      k = await this.ctx.storage.get<Korps>('korps');
    await this.zegVaarwel();
    await this.paneel.leeg();
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
    return { sleutel: m?.kamersleutel ?? '', kamer: k?.kamer ?? '' };
  }
}

/** Zoveel bestellingen kunnen er tegelijk openstaan, en zo lang wachten we op een bank. */
const MAXOPEN = 8,
  MAXWACHT = 14 * 86400_000;
export interface AccountEnv extends StratenEnv, StripeEnv {
  SPELER: DurableObjectNamespace<Speler>;
  ZAAL: DurableObjectNamespace<Zaal>;
}
type Mag = (soort: 'nieuw' | 'inlog' | 'straten' | 'vriend' | 'praat' | 'team' | 'betaal') => () => Promise<boolean>;
const json = (d: unknown, status = 200, extra: Record<string, string> = {}): Response =>
  Response.json(d, { status, headers: { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...extra } });
const koek = (naam: string, token: string, duur = DUUR, soort = KOEK): Record<string, string> => ({
  'set-cookie': `${soort}=${token ? `${b64(te.encode(naamSleutel(naam)))}.${token}` : ''}; Path=/; Max-Age=${duur}; HttpOnly; Secure; SameSite=Strict`,
});
function leesKoek(req: Request, soort = KOEK): { naam: string; token: string } | null {
  const v = req.headers
      .get('cookie')
      ?.split(/;\s*/)
      .find((c) => c.startsWith(`${soort}=`))
      ?.slice(soort.length + 1),
    m = /^([\w-]{2,120})\.([\w-]{43})$/.exec(v ?? '');
  if (!m) return null;
  try {
    return {
      naam: new TextDecoder().decode(
        Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)),
      ),
      token: m[2],
    };
  } catch {
    return null;
  }
}
const isSleutel = (v: unknown): v is string => typeof v === 'string' && /^[\w-]{43}$/.test(v);
const VREEMD = 'Ongeldige aanvraag.',
  DRUK = 'Te veel pogingen. Wacht een minuut en probeer het opnieuw.';

/** De regels van de beheerder veranderen zelden. Een kwartminuut oud mag, dan hoeft niet elk verzoek langs de zaal. Weet de speler al van een nieuwere versie, dan wordt die meteen opgehaald. */
let bewaard = { tekst: '', op: 0, v: 0 };
export async function haalRegels(env: AccountEnv, minstens = 0): Promise<string> {
  if (!bewaard.tekst || bewaard.v < minstens || Date.now() - bewaard.op > 15_000) {
    const tekst = await env.ZAAL.get(env.ZAAL.idFromName('zaal')).regelTekst();
    bewaard = { tekst, op: Date.now(), v: (JSON.parse(tekst) as Regels).v };
  }
  return bewaard.tekst;
}
const kort = (k: string | null): Korpskort | null => (k ? kortKorps(JSON.parse(k) as Korps) : null);

/** Wie dit verzoek doet, volgens zijn login. Een minuut onthouden, want sommige aanvragen komen vaak. */
const bekend = new Map<string, { naam: string; tot: number }>();
export async function spelerVan(req: Request, env: AccountEnv): Promise<string | null> {
  const k = leesKoek(req);
  if (!k) return null;
  const s = `${k.naam}.${k.token}`,
    nu = Date.now(),
    x = bekend.get(s);
  if (x && x.tot > nu) return x.naam;
  if (bekend.size > 500) for (const [q, v] of bekend) if (v.tot < nu) bekend.delete(q);
  const naam = await env.SPELER.get(env.SPELER.idFromName(naamSleutel(k.naam))).geldig(k.token);
  if (naam) bekend.set(s, { naam, tot: nu + 60_000 });
  else bekend.delete(s);
  return naam;
}
/** Mag deze speler dit onderdeel? Alleen een ja wordt even onthouden, zodat wie net premium kreeg niet hoeft te wachten. */
const premiumTot = new Map<string, number>();
export async function magPremium(env: AccountEnv, naam: string, deel: Premiumdeel): Promise<boolean> {
  const r = (JSON.parse(await haalRegels(env)) as Regels).premium,
    nu = Date.now();
  if (premiumMag(r, deel, null, nu)) return true;
  if ((premiumTot.get(naam) ?? 0) > nu) return true;
  const p = await env.SPELER.get(env.SPELER.idFromName(naamSleutel(naam))).premium();
  if (!heeftPremium(p, nu)) return false;
  if (premiumTot.size > 500) premiumTot.clear();
  premiumTot.set(naam, Math.min(nu + 60_000, p.tot || Infinity));
  return true;
}
/** Alles onder `/api/paneel`. Een paneel heeft een eigen koekje, dat alleen hier werkt en niet bij het account kan. */
export async function paneelApi(
  req: Request,
  env: AccountEnv,
  url: URL,
  mag: () => Promise<boolean>,
): Promise<Response> {
  const speler = (s: string) => env.SPELER.get(env.SPELER.idFromName(naamSleutel(s))),
    zaal = env.ZAAL.get(env.ZAAL.idFromName('zaal')),
    k = leesKoek(req, PKOEK),
    GEEN = 'Een bedieningspaneel hoort bij premium.';
  // Hoort dit toestel bij een account? Een gewone vraag, die ook werkt waar een netwerk live verbindingen tegenhoudt.
  if (url.pathname === '/api/paneel' && req.method === 'GET' && req.headers.get('upgrade') !== 'websocket')
    return json({ gekoppeld: !!k && (await speler(k.naam).kentPaneel(k.token)) });
  if (req.headers.get('origin') !== url.origin) return json({ fout: 'Niet toegestaan' }, 403);
  if (url.pathname === '/api/paneel' && req.headers.get('upgrade') === 'websocket') {
    const pc = url.searchParams.has('pc'),
      w = pc ? leesKoek(req) : k;
    if (!w) return weiger(4001, 'Niet gekoppeld');
    if (!(await magPremium(env, naamSleutel(w.naam), 'paneel'))) return weiger(4006, 'Premium');
    const r = new Request(req.url, req);
    r.headers.set('x-als', pc ? 'pc' : 'paneel');
    r.headers.set('x-token', w.token);
    return speler(w.naam).fetch(r);
  }
  if (req.method !== 'POST') return json({ fout: 'Niet gevonden' }, 404);
  if (url.pathname === '/api/paneel/koppel') {
    if (!(await mag())) return json({ fout: DRUK }, 429);
    const d = await req
        .text()
        .then((t) => (t.length < 200 ? (JSON.parse(t) as { code?: unknown }) : null))
        .catch(() => null),
      code = keurKoppelcode(d?.code);
    if (!code) return json({ fout: 'Een code heeft acht tekens.' }, 400);
    const s = await zaal.neemKoppelcode(code);
    if (!s) return json({ fout: 'Deze code werkt niet meer. Maak op je pc een nieuwe.' }, 404);
    if (!(await magPremium(env, s, 'paneel'))) return json({ fout: GEEN }, 403);
    if (k) await speler(k.naam).ontkoppelPaneel(k.token);
    const u = req.headers.get('user-agent') ?? '',
      soort = toestelVan(req),
      t = await speler(s).koppelPaneel(
        soort === 'Android'
          ? /Mobile/.test(u)
            ? 'Android-telefoon'
            : 'Android-tablet'
          : soort === 'Mac'
            ? 'iPad of Mac'
            : soort,
      );
    return t
      ? json({ ok: true }, 200, koek(s, t, DUUR, PKOEK))
      : json({ fout: 'Dit account kan nu geen toestel koppelen.' }, 403);
  }
  if (url.pathname === '/api/paneel/weg') {
    if (k) await speler(k.naam).ontkoppelPaneel(k.token);
    return json({ ok: true }, 200, koek('', '', 0, PKOEK));
  }
  return json({ fout: 'Niet gevonden' }, 404);
}
/** Haalt adressen of plekken buiten de straten op. Duurt dat te lang of lukt het niet, dan begint de dienst zonder. */
type Ophalen = (l: Plaats[], zaad: number) => Promise<Straat[]>;
const opTijd = (p: Promise<Straat[]>): Promise<Straat[]> =>
  Promise.race([
    p.catch((e: unknown): Straat[] => {
      console.warn('Plekken', String(e));
      return [];
    }),
    new Promise<Straat[]>((k) => setTimeout(() => k([]), 9000)),
  ]);
export async function accountApi(
  req: Request,
  env: AccountEnv,
  url: URL,
  mag: Mag,
  haal: { adressen: Ophalen; buiten: Ophalen },
): Promise<Response> {
  const pad = url.pathname,
    speler = (naam: string) => env.SPELER.get(env.SPELER.idFromName(naamSleutel(naam))),
    zaal = env.ZAAL.get(env.ZAAL.idFromName('zaal')),
    uit = (f: Nee): Response => json({ fout: f.fout }, f.status, f.status === 401 && k ? koek('', '', 0) : {}),
    k = leesKoek(req);
  if (req.method === 'GET' && pad === '/api/account') {
    if (!k) return json({ fout: 'Je bent niet ingelogd.' }, 401);
    const regels = await haalRegels(env, Number(url.searchParams.get('v')) || 0),
      a = await speler(k.naam).haal(k.token, regels);
    if ('fout' in a) return uit(a);
    const s = samenvatting(a.boek);
    await zaal.accountGezien(naamSleutel(k.naam), { naam: a.naam, n: s.diensten, gem: s.gem, korps: kort(a.korps) });
    return json({
      ...a,
      keur: a.keur ? (JSON.parse(a.keur) as Record<string, unknown>) : null,
      korps: a.korps ? (JSON.parse(a.korps) as Korps) : null,
      kamers: await zaal.mijnKamers(a.kamersleutel),
      regels: openbaar(JSON.parse(regels) as Regels, Date.now()),
    } as AccountInfo);
  }
  // Eén manier om de lijst te laten zien: de eigen lijst van de speler, en van `Zaal` wie er is.
  const beeld = async (r: { v: Vriendenlijst; nieuw: Record<string, number>; praat?: Praat }): Promise<Vriendbeeld> => {
    const w = await zaal.waar(
      naamSleutel(k!.naam),
      r.v.l.map((x) => x.s),
    );
    return {
      ...r.v,
      nu: Date.now(),
      l: opVolgorde(r.v.l.map((x, i) => ({ ...x, ...w[i] }))),
      nieuw: r.nieuw,
      ...(r.praat ? { praat: r.praat } : {}),
    };
  };
  if (req.method === 'GET' && pad === '/api/account/vrienden') {
    if (!k) return json({ fout: 'Je bent niet ingelogd.' }, 401);
    const r = await speler(k.naam).vrienden(k.token);
    return 'fout' in r ? uit(r) : json(await beeld(r));
  }
  if (req.method === 'GET' && pad === '/api/account/munten') {
    if (!k) return json({ fout: 'Je bent niet ingelogd.' }, 401);
    const r = await speler(k.naam).munten(k.token, await haalRegels(env));
    if ('fout' in r) return uit(r);
    if (env.OMGEVING !== 'test') return json(r.b);
    const stripe = !!stripeSleutel(env);
    return json({ ...r.b, proef: true, stripe, wacht: stripe && (await speler(k.naam).wachtBetaling()) });
  }
  if (req.method === 'GET' && pad === '/api/account/team') {
    if (!k || !(await speler(k.naam).geldig(k.token))) return json({ fout: 'Je bent niet ingelogd.' }, 401);
    return json(await zaal.team(naamSleutel(k.naam)));
  }
  if (req.method !== 'POST') return json({ fout: 'Niet gevonden' }, 404);
  if (req.headers.get('origin') !== url.origin) return json({ fout: 'Niet toegestaan' }, 403);
  if (pad === '/api/account/dienst') {
    if (!k) return json({ fout: 'Je bent niet ingelogd.' }, 401);
    const basis = Number(url.searchParams.get('basis'));
    if (!Number.isInteger(basis) || basis < 0) return json({ fout: VREEMD }, 400);
    if (Number(req.headers.get('content-length') ?? 0) > MAXDIENST)
      return json({ fout: 'Deze dienst is te groot om te bewaren.' }, 413);
    const b = new Uint8Array(await req.arrayBuffer()),
      t = (n: string, l: number) => (url.searchParams.get(n) ?? '').slice(0, l);
    if (b.length > MAXDIENST) return json({ fout: 'Deze dienst is te groot om te bewaren.' }, 413);
    const r = await speler(k.naam).zetDienst(
      k.token,
      basis,
      b.length
        ? { klok: /^\d\d:\d\d$/.test(t('klok', 5)) ? t('klok', 5) : '', kamer: t('kamer', 50), van: t('van', 40) }
        : null,
      b.length ? b : null,
    );
    return 'fout' in r ? uit(r) : json(r);
  }
  if (pad === '/api/account/neem') {
    if (!k) return json({ fout: 'Je bent niet ingelogd.' }, 401);
    const r = await speler(k.naam).neemDienst(
      k.token,
      Number(url.searchParams.get('basis')) || 0,
      url.searchParams.has('leeg'),
    );
    if ('fout' in r) return uit(r);
    return new Response(r.data as Uint8Array<ArrayBuffer> | null, {
      headers: {
        'content-type': 'application/octet-stream',
        'cache-control': 'no-store',
        'x-versie': String(r.versie),
        'x-van': r.van.replace(/[^\w-]/g, ''),
      },
    });
  }
  const tekst = await req.text();
  if (tekst.length > 60_000) return json({ fout: 'Dit is te veel om te bewaren.' }, 413);
  let d: Record<string, unknown>;
  try {
    d = JSON.parse(tekst || '{}') as Record<string, unknown>;
  } catch {
    return json({ fout: VREEMD }, 400);
  }
  if (!d || typeof d !== 'object') return json({ fout: VREEMD }, 400);
  if (pad === '/api/account/maak') {
    const naam = keurNaam(d.naam);
    if (!naam) return json({ fout: 'Kies een spelnaam van 3 tot 20 letters, cijfers, - of _.' }, 400);
    if (!isSleutel(d.sleutel)) return json({ fout: VREEMD }, 400);
    if (!(await mag('nieuw')())) return json({ fout: DRUK }, 429);
    const r = await speler(naam).maak(naam, d.sleutel);
    if ('fout' in r) return uit(r);
    await zaal.accountGezien(naamSleutel(naam), { naam, gemaakt: r.gemaakt, n: 0, gem: 0 });
    return json({ naam, herstel: r.herstel }, 201, koek(naam, r.token));
  }
  if (pad === '/api/account/in' || pad === '/api/account/herstel') {
    const code = pad.endsWith('herstel');
    if (!(await mag('inlog')())) return json({ fout: DRUK }, 429);
    const naam = typeof d.naam === 'string' ? d.naam.trim().slice(0, 40) : '';
    if (!keurNaam(naam)) return json({ fout: code ? 'Spelnaam of herstelcode klopt niet.' : ONJUIST }, 401);
    if (!isSleutel(d.sleutel)) return json({ fout: VREEMD }, 400);
    const r = code ? await speler(naam).herstel(String(d.code ?? ''), d.sleutel) : await speler(naam).logIn(d.sleutel);
    return 'fout' in r
      ? json({ fout: r.fout }, r.status)
      : json({ naam: r.naam, ...('herstel' in r ? { herstel: r.herstel } : {}) }, 200, koek(naam, r.token));
  }
  if (!k) return json({ fout: 'Je bent niet ingelogd.' }, 401);
  switch (pad) {
    case '/api/account/bewaar': {
      const q = d.keur && typeof d.keur === 'object' ? JSON.stringify(d.keur) : null;
      if (q && q.length > 30_000) return json({ fout: 'Dit is te veel om te bewaren.' }, 413);
      const r = await speler(k.naam).bewaar(k.token, q, keurBoek(d.boek));
      if ('fout' in r) return uit(r);
      if (Array.isArray(d.boek) && d.boek.length) {
        const s = samenvatting(r.boek);
        await zaal.accountGezien(naamSleutel(k.naam), { naam: r.naam, n: s.diensten, gem: s.gem });
      }
      return json({ boek: r.boek });
    }
    // Meldkamers die als gast zijn gemaakt, verhuizen naar het account. Wie de oude sleutel heeft, is de eigenaar.
    case '/api/account/meenemen': {
      const r = await speler(k.naam).bewaar(k.token, null, keurBoek(d.boek));
      if ('fout' in r) return uit(r);
      return json({
        dienst: r.dienst,
        kamers:
          typeof d.oud === 'string' && /^[\w-]{24,80}$/.test(d.oud)
            ? await zaal.verhuisKamers(d.oud, r.kamersleutel)
            : 0,
      });
    }
    case '/api/account/beveilig': {
      if (!isSleutel(d.sleutel) || !(d.nieuw === undefined || isSleutel(d.nieuw))) return json({ fout: VREEMD }, 400);
      if (!(await mag('inlog')())) return json({ fout: DRUK }, 429);
      const r = await speler(k.naam).beveilig(k.token, d.sleutel, d.nieuw ?? null);
      return 'fout' in r ? uit(r) : json({ herstel: r.herstel }, 200, r.token ? koek(k.naam, r.token) : {});
    }
    // Een nieuwe pin stopt wie nu meekijkt. Daarna moet iedereen hem opnieuw vragen.
    case '/api/account/pin': {
      const r = await speler(k.naam).nieuwePin(k.token);
      if ('fout' in r) return uit(r);
      await zaal.stopKijken(r.pin ? k.naam : '');
      return json(r);
    }
    case '/api/account/push': {
      const bij = d.bij ? keurAbonnement(d.bij) : undefined;
      if (bij === null) return json({ fout: 'Deze browser kan geen berichten ontvangen.' }, 400);
      const r = await speler(k.naam).zetPush(k.token, {
        ...(bij ? { bij } : {}),
        ...(typeof d.weg === 'string' ? { weg: d.weg.slice(0, 1000) } : {}),
        ...(d.wil ? { wil: d.wil } : {}),
        proef: d.proef === true,
      });
      return 'fout' in r ? uit(r) : json(r);
    }
    case '/api/account/vrienden': {
      const a = keurVriendActie(d);
      if (!a)
        return json({ fout: d.d === 'vraag' ? 'Een spelnaam heeft 3 tot 20 letters, cijfers, - of _.' : VREEMD }, 400);
      if (!(await mag(a.d === 'zeg' || a.d === 'lees' ? 'praat' : 'vriend')()))
        return json({ fout: 'Dat gaat te snel. Wacht even.' }, 429);
      const r = await speler(k.naam).vriendDoe(k.token, a);
      if ('fout' in r) return uit(r);
      if (a.d === 'zeg') await zaal.seinPraat(a.s, naamSleutel(k.naam), r.naam);
      if (a.d === 'zet' && a.zien !== undefined) await zaal.zetZien(naamSleutel(k.naam), a.zien);
      if (r.seint) await zaal.seinVriend(a.d === 'vraag' ? naamSleutel(a.naam) : 's' in a ? a.s : '', r.naam, r.seint);
      return json(await beeld(r));
    }
    case '/api/account/team': {
      const a = keurTeamActie(d);
      if (!a || 'fout' in a) return json({ fout: a ? a.fout : VREEMD }, 400);
      if (!(await speler(k.naam).geldig(k.token))) return json({ fout: 'Je bent niet ingelogd.' }, 401);
      if (!(await mag('team')())) return json({ fout: 'Dat gaat te snel. Wacht even.' }, 429);
      const r = await zaal.teamDoe(naamSleutel(k.naam), a);
      return 'fout' in r ? json(r, 400) : json(r);
    }
    case '/api/account/munten': {
      if (typeof d.id !== 'string' || !isRef(d.ref)) return json({ fout: VREEMD }, 400);
      const r = await speler(k.naam).koopMunt(k.token, d.id.slice(0, 20), d.ref, await haalRegels(env));
      if ('fout' in r) return uit(r);
      await zaal.korpsGezien(naamSleutel(k.naam), kort(r.korps));
      if (d.id === 'premium' && r.premium) await zaal.premiumGezien(naamSleutel(k.naam), r.premium);
      return json({ ...r.b, wat: r.wat });
    }
    case '/api/account/proefbetaling': {
      if (env.OMGEVING !== 'test') return json({ fout: 'Proefbetalen kan hier niet.' }, 404);
      if (typeof d.id !== 'string' || typeof d.cent !== 'number' || !isRef(d.ref)) return json({ fout: VREEMD }, 400);
      const r = await speler(k.naam).proefbetaling(k.token, d.id.slice(0, 20), d.cent, d.ref, await haalRegels(env));
      if ('fout' in r) return uit(r);
      if (d.id === 'premium' && r.premium) await zaal.premiumGezien(naamSleutel(k.naam), r.premium);
      return json({ ...r.b, wat: r.wat });
    }
    case '/api/account/bestel': {
      if (!stripeSleutel(env)) return json({ fout: 'Betalen kan hier niet.' }, 404);
      if (typeof d.id !== 'string' || typeof d.cent !== 'number' || !isRef(d.ref)) return json({ fout: VREEMD }, 400);
      if (!(await mag('betaal')())) return json({ fout: 'Dat gaat te snel. Wacht even.' }, 429);
      const terug = new URL(req.url).origin,
        r = await speler(k.naam).bestel(k.token, d.id.slice(0, 20), d.cent, d.ref, terug, await haalRegels(env));
      return 'fout' in r ? uit(r) : json(r);
    }
    case '/api/account/betaald': {
      if (!stripeSleutel(env)) return json({ fout: 'Betalen kan hier niet.' }, 404);
      if (!(await mag('betaal')())) return json({ fout: 'Dat gaat te snel. Wacht even.' }, 429);
      const r = await speler(k.naam).betaald(k.token);
      if ('fout' in r) return uit(r);
      if (r.nieuw && r.premium) await zaal.premiumGezien(naamSleutel(k.naam), r.premium);
      return json({ ...r.b, klaar: r.klaar, open: r.open });
    }
    case '/api/account/credits': {
      const a = d.uitgave as (Uitgave | { d: 'afrond'; sec?: unknown } | { d: 'terug' }) | null,
        hoogst = Number(d.prijs);
      if (!a || typeof a !== 'object' || !isRef(d.ref)) return json({ fout: VREEMD }, 400);
      if (a.d === 'terug' || a.d === 'afrond') {
        if (!isAfrondRef(d.ref)) return json({ fout: VREEMD }, 400);
        const sec = a.d === 'afrond' ? Number(a.sec) : 0;
        if (!Number.isFinite(sec) || sec < 0) return json({ fout: VREEMD }, 400);
        const r =
          a.d === 'terug'
            ? await speler(k.naam).geefTerug(k.token, d.ref)
            : await speler(k.naam).betaalAfronden(k.token, d.ref, sec, hoogst || 0, await haalRegels(env));
        return 'fout' in r ? uit(r) : json(r);
      }
      const t = (v: unknown): string => (typeof v === 'string' ? v.slice(0, 40) : ''),
        u: Uitgave | null =
          a.d === 'wagen'
            ? {
                d: 'wagen',
                rol: t(a.rol) as Rol,
                post: t(a.post),
                ...(a.type ? { type: t(a.type) as Uitvoering } : {}),
              }
            : a.d === 'post'
              ? { d: 'post', id: t(a.id) }
              : a.d === 'mens'
                ? { d: 'mens', spec: t(a.spec) as Spec, post: t(a.post) }
                : a.d === 'les'
                  ? { d: 'les', id: t(a.id) }
                  : a.d === 'oefen'
                    ? { d: 'oefen', id: t(a.id) }
                    : a.d === 'bouw'
                      ? { d: 'bouw', id: t(a.id) }
                      : null;
      if (!u || !Number.isInteger(hoogst) || hoogst < 1) return json({ fout: VREEMD }, 400);
      const r = await speler(k.naam).besteed(k.token, u, hoogst, d.ref, await haalRegels(env));
      if ('fout' in r) return uit(r);
      await zaal.korpsGezien(naamSleutel(k.naam), kort(r.korps));
      return json({ b: r.b, wat: r.wat, korps: JSON.parse(r.korps) as Korps });
    }
    case '/api/account/gelezen': {
      const r = await speler(k.naam).gelezen(k.token, Number(d.t) || 0);
      return 'fout' in r ? uit(r) : json(r);
    }
    case '/api/account/uit':
      await speler(k.naam).logUit(k.token, d.overal === true);
      return json({ ok: true }, 200, koek('', '', 0));
    case '/api/account/wis': {
      if (!isSleutel(d.sleutel)) return json({ fout: VREEMD }, 400);
      if (!(await mag('inlog')())) return json({ fout: DRUK }, 429);
      const r = await speler(k.naam).wis(k.token, d.sleutel);
      if ('fout' in r) return uit(r);
      await zaal.wisAccount(naamSleutel(k.naam), r.kamersleutel, r.kamer);
      return json({ ok: true }, 200, koek('', '', 0));
    }
    case '/api/account/korps': {
      const a = d.actie;
      if (!a || typeof a !== 'object') return json({ fout: VREEMD }, 400);
      const r = await speler(k.naam).doe(k.token, JSON.stringify(a), await haalRegels(env));
      if ('fout' in r) return uit(r);
      await zaal.korpsGezien(naamSleutel(k.naam), kort(r.korps === 'null' ? null : r.korps));
      if (r.premium) await zaal.premiumGezien(naamSleutel(k.naam), r.premium);
      return json({ korps: JSON.parse(r.korps) as Korps | null });
    }
    case '/api/account/loon': {
      const items = (Array.isArray(d.items) ? d.items : [])
          .slice(0, 200)
          .map((x: { m?: unknown; c?: unknown; e?: unknown; p?: unknown; o?: unknown } | null) => ({
            m: String(x?.m ?? '').slice(0, 24),
            c: Number(x?.c) || 0,
            ...([1, 2, 3].includes(Number(x?.p)) ? { p: Number(x!.p) } : {}),
            ...(Array.isArray(x?.o)
              ? { o: x.o.slice(0, 3).map((q: unknown) => Math.max(0, Math.min(50, Math.floor(Number(q)) || 0))) }
              : {}),
            e: (Array.isArray(x?.e) ? x.e : [])
              .slice(0, 16)
              .filter((q): q is string => typeof q === 'string' && q.length < 20),
          })),
        van = Number(d.van);
      if (typeof d.dienst !== 'string' || !/^[\w-]{8,40}$/.test(d.dienst) || !Number.isInteger(van) || van < 0)
        return json({ fout: VREEMD }, 400);
      const regels = await haalRegels(env);
      const r = await speler(k.naam).betaalUit(k.token, d.dienst, van, items, regels);
      if ('fout' in r) return uit(r);
      if (r.premium) await zaal.premiumGezien(naamSleutel(k.naam), r.premium);
      if (r.verdacht.length) await zaal.verdenk(naamSleutel(k.naam), r.verdacht);
      if (r.erbij) await zaal.korpsGezien(naamSleutel(k.naam), kort(r.korps));
      return json({ korps: JSON.parse(r.korps) as Korps, erbij: r.erbij, n: r.n, per: r.per, niveau: r.niveau });
    }
    // Maakt van je korps een meldkamer met echte adressen, elke dienst andere. De server bewaart hem, zodat routes en bellers dezelfde plaatsen kennen.
    case '/api/account/start': {
      const regels = await haalRegels(env),
        q = await speler(k.naam).haal(k.token, regels);
      if ('fout' in q) return uit(q);
      const heel = q.korps ? (JSON.parse(q.korps) as Korps) : null;
      if (!heel) return json({ fout: 'Kies eerst een meldkamer en een basis.' }, 400);
      const nl = metRegels(regels),
        waar = werktIn(heel),
        ko = korpsIn(heel, nl, waar),
        nr = ko.kamernr + 1,
        id = `${/^(korps_[\w-]+)_\d+$/.exec(ko.kamer)?.[1] ?? `korps_${los(9)}`}_${nr}`,
        grond = werkgebied(ko, nl),
        zaad = (ko.zaad + nr) >>> 0,
        [adressen, plekken] = await Promise.all([opTijd(haal.adressen(grond, zaad)), opTijd(haal.buiten(grond, zaad))]),
        straten = adressen.length >= 20 ? adressen : await stratenVoor(env, grond, zaad, mag('straten')),
        kamer = kamerVan(ko, nl, [...straten, ...plekken], id, heel.extra?.length ? waar : undefined);
      if ('fout' in kamer) return json(kamer, 400);
      await zaal.zetKorpsKamer(kamer, nr > 3 ? id.replace(/_\d+$/, `_${nr - 3}`) : '');
      const dienst = dienstNummer(id, los(9)),
        r = await speler(k.naam).kamerKlaar(k.token, id, nr, dienst, regels);
      if ('fout' in r) return uit(r);
      await zaal.zetDienst(id, { id: dienst, op: r.op, per: r.per });
      return json({ kamer, dienst, korps: JSON.parse(r.korps) as Korps });
    }
    // Een post die tijdens de dienst is geopend, komt ook in de bewaarde meldkamer. Anders kent de route hem niet.
    case '/api/account/erbij': {
      const regels = await haalRegels(env),
        q = await speler(k.naam).haal(k.token, regels);
      if ('fout' in q) return uit(q);
      const ko = q.korps ? (JSON.parse(q.korps) as Korps) : null,
        nl = metPosten(NL, JSON.parse(regels) as Regels),
        kamer = ko?.kamer ? ((await zaal.kamer(ko.kamer)) as Kamer | null) : null;
      if (!ko || !kamer) return json({ fout: 'Deze dienst bestaat niet meer.' }, 400);
      const p = nieuwePosten(korpsIn(ko, nl, kamer.mk), nl, kamer);
      if (p.length) await zaal.zetKorpsKamer({ ...kamer, plekken: [...kamer.plekken, ...p] }, '');
      return json({ plekken: [...kamer.plekken.filter((x) => x.soort === 'post' || x.soort === 'gevangenis'), ...p] });
    }
    default:
      return json({ fout: 'Niet gevonden' }, 404);
  }
}
