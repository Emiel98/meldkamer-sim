import {
  keurBeheernaam,
  keurRechten,
  oudeRechten,
  type BeheerderInfo,
  type Ik,
  type IkAntwoord,
  type Recht,
} from '../spel/beheerders';
import { bezoeker, klopteCode, nieuwGeheim, toestelVan } from './veilig';

/**
 * Inloggen in het beheer. Eén hoofdbeheerder maakt accounts voor anderen en geeft ze een uitnodiging waarmee ze zelf een wachtwoord kiezen.
 * Net als bij spelers komt het wachtwoord nooit op de server, alleen de sleutel die de browser ervan maakt.
 */
const KOEK = '__Host-meldkamer',
  /** na een maand log je opnieuw in */ DUUR = 30 * 86400,
  KWARTIER = 15 * 60_000,
  te = new TextEncoder(),
  TEKENS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789',
  WEEK = 7 * 86400_000;
const b64 = (b: ArrayBuffer | Uint8Array): string =>
    btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, ''),
  los = (n: number): string => b64(crypto.getRandomValues(new Uint8Array(n)));
const sha = async (s: string): Promise<string> => b64(await crypto.subtle.digest('SHA-256', te.encode(s))),
  schoon = (v: unknown): string =>
    typeof v === 'string'
      ? v
          .toUpperCase()
          .replace(/[^A-Z0-9]/g, '')
          .slice(0, 40)
      : '';
const gelijk = (a: string, b: string): boolean => {
  const x = te.encode(a),
    y = te.encode(b);
  let v = x.length ^ y.length;
  for (let i = 0; i < x.length; i++) v |= x[i] ^ (y[i] ?? 0);
  return v === 0;
};
const nieuweCode = (): string =>
    [...crypto.getRandomValues(new Uint8Array(20))]
      .map((b) => TEKENS[b & 31])
      .join('')
      .replace(/(.{5})(?=.)/g, '$1-'),
  isSleutel = (v: unknown): v is string => typeof v === 'string' && /^[\w-]{43}$/.test(v);
const json = (d: unknown, status = 200, extra: Record<string, string> = {}): Response =>
    Response.json(d, {
      status,
      headers: { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...extra },
    }),
  nee = (fout: string, status = 400): Response => json({ fout }, status);
const koek = (t: string): Record<string, string> => ({
    'set-cookie': `${KOEK}=${t}; Path=/; Max-Age=${t ? DUUR : 0}; HttpOnly; Secure; SameSite=Strict`,
  }),
  /** De sessie van een beheerder uit zijn koek, nog niet gecontroleerd. */ tokenVan = (req: Request): string =>
    req.headers
      .get('cookie')
      ?.split(/;\s*/)
      .find((c) => c.startsWith(`${KOEK}=`))
      ?.slice(KOEK.length + 1) ?? '';
const bekend = new Map<string, { wie: string; tot: number }>();
/** Wie is ingelogd als beheerder, om buiten `/api/beheer/` iets op te halen dat alleen na inloggen mag. Een ja geldt een minuut. */
export async function beheerderVan(
  req: Request,
  zaal: { fetch(r: Request): Promise<Response> },
): Promise<string | null> {
  const t = tokenVan(req),
    nu = Date.now(),
    x = bekend.get(t);
  if (!isSleutel(t)) return null;
  if (x && x.tot > nu) return x.wie;
  bekend.delete(t);
  const r = await zaal.fetch(new Request(new URL('/api/beheer/ik', req.url), { headers: { cookie: `${KOEK}=${t}` } })),
    d = r.ok ? ((await r.json()) as IkAntwoord) : null;
  if (!d?.in) return null;
  if (bekend.size > 100) bekend.clear();
  // Met een spatie, want die kan niet in de naam van een speler.
  const wie = `beheer ${d.naam}`;
  bekend.set(t, { wie, tot: nu + 60_000 });
  return wie;
}
interface Beheerder {
  /** 2 zodra de rechten zijn gekozen uit de lijst van nu */ rv?: 2;
  sleutel: string;
  naam: string;
  hoofd: boolean;
  rechten: Recht[];
  zout: string;
  /** leeg zolang er nog geen wachtwoord is gekozen */ hash: string;
  /** alleen de hoofdbeheerder heeft een herstelcode */ herstel: string;
  gemaakt: number;
  gezien: number;
  dicht: boolean;
}
const bij = (b: Beheerder): Beheerder => (b.rv ? b : { ...b, rv: 2, rechten: oudeRechten(b.rechten) });
type Sessie = number | { tot: number; wie: string };
/** De tweede stap: een app op je telefoon maakt elke halve minuut een nieuwe code. `laatst` is de tijdstap van de laatst gebruikte code. */
interface Tweede {
  geheim: string;
  aan: boolean;
  laatst: number;
}
export interface Wie extends Ik {
  sleutel: string;
}
const ONJUIST = 'Naam of wachtwoord klopt niet.',
  DRUK = 'Te veel pogingen. Wacht een kwartier en probeer het opnieuw.',
  CODEFOUT = 'Deze code klopt niet, is al gebruikt of is verlopen.',
  VREEMD = 'Ongeldige aanvraag.',
  KLEIN = 'Kies een naam van 3 tot 20 letters, cijfers, - of _.';

export class Beheerders {
  /** `weg` verbreekt de live verbindingen van een beheerder, `log` schrijft in het logboek. */
  constructor(
    private st: DurableObjectStorage,
    private kv: KVNamespace,
    private weg: (sleutel: string) => void,
    private log: (wie: string, wat: string) => Promise<void>,
  ) {}
  private haal = async (sleutel: string): Promise<Beheerder | undefined> => {
    const b = await this.st.get<Beheerder>(`beheerder:${sleutel}`);
    return b && bij(b);
  };
  private zet = (b: Beheerder): Promise<void> => this.st.put(`beheerder:${b.sleutel}`, b);
  private async alle(): Promise<Beheerder[]> {
    return [...(await this.st.list<Beheerder>({ prefix: 'beheerder:', limit: 100 })).values()].map(bij);
  }
  private hoofd = async (): Promise<Beheerder | undefined> => (await this.alle()).find((b) => b.hoofd);
  /** Te vaak geprobeerd, per bezoeker en per account. Staat in de opslag, zodat het ook na een herstart geldt. Geeft `true` als het even niet meer mag. */
  private async teVaak(k: string, max: number, tel = true, duur = KWARTIER): Promise<boolean> {
    const nu = Date.now(),
      s = `poging:${k}`,
      p = await this.st.get<{ n: number; tot: number }>(s),
      loopt = !!p && p.tot > nu,
      n = (loopt ? p.n : 0) + (tel ? 1 : 0);
    if (!tel) return n >= max;
    await this.st.put(s, { n, tot: loopt ? p.tot : nu + duur });
    if (n === 1)
      for (const [o, v] of await this.st.list<{ tot: number }>({ prefix: 'poging:', limit: 200 }))
        if (v.tot < nu) await this.st.delete(o);
    return n > max;
  }
  private tweede = (wie: string): Promise<Tweede | undefined> => this.st.get<Tweede>(`twee:${wie}`);
  /** Zelfde account: hooguit acht keer mis per bezoeker en veertig keer in totaal. Zo kan een vreemde de echte beheerder niet zomaar buitensluiten. */
  private async slot(wie: string, ip: string): Promise<boolean> {
    return (await this.teVaak(`naam:${wie}`, 40, false)) || (await this.teVaak(`naam:${wie}:${ip}`, 8, false));
  }
  private async mis(b: { sleutel: string; naam: string }, ip: string): Promise<void> {
    await this.teVaak(`naam:${b.sleutel}`, 40);
    await this.teVaak(`naam:${b.sleutel}:${ip}`, 8);
    if (await this.teVaak(`naam:${b.sleutel}:${ip}`, 8, false))
      await this.log(b.naam, 'Acht keer verkeerd ingelogd, een kwartier op slot');
  }
  private async nieuweSessie(wie: string): Promise<Record<string, string>> {
    const t = los(32),
      nu = Date.now();
    for (const [k, s] of await this.st.list<Sessie>({ prefix: 'sessie:', limit: 500 }))
      if ((typeof s === 'number' ? s : s.tot) < nu) await this.st.delete(k);
    await this.st.put(`sessie:${await sha(t)}`, { tot: nu + DUUR * 1000, wie } satisfies Sessie);
    return koek(t);
  }
  private async sluitSessies(wie: string | null, behalve = ''): Promise<void> {
    for (const [k, s] of await this.st.list<Sessie>({ prefix: 'sessie:', limit: 1000 }))
      if (k !== behalve && (typeof s === 'number' ? wie === null : s.wie === wie)) await this.st.delete(k);
    if (wie) this.weg(wie);
  }
  /** Een code die de eigenaar zelf in KV heeft klaargezet. Werkt één keer, en is de laatste weg terug als alles kwijt is. */
  private async kvCode(h: string): Promise<boolean> {
    return !(await this.st.get(`op:${h}`)) && !!(await this.kv.get(`beheercode:${h}`));
  }
  private async gebruikKv(h: string): Promise<void> {
    await this.st.put(`op:${h}`, Date.now());
    await this.kv.delete(`beheercode:${h}`);
  }

  async wie(req: Request): Promise<Wie | null> {
    const t = tokenVan(req);
    if (!t) return null;
    const s = await this.st.get<Sessie>(`sessie:${await sha(t)}`);
    if (!s || typeof s === 'number' || s.tot < Date.now()) return null;
    const b = await this.haal(s.wie);
    if (!b || b.dicht || !b.hash) return null;
    if (s.tot > Date.now() + DUUR * 1000)
      await this.st.put(`sessie:${await sha(t)}`, { ...s, tot: Date.now() + DUUR * 1000 });
    if (Date.now() - b.gezien > 300_000) await this.zet({ ...b, gezien: Date.now() });
    return { sleutel: b.sleutel, naam: b.naam, hoofd: b.hoofd, rechten: b.rechten };
  }
  /** Toestel dat nog met een losse code is ingelogd, van voor er accounts waren. */
  private async oud(req: Request): Promise<boolean> {
    const t = tokenVan(req),
      s = t ? await this.st.get<Sessie>(`sessie:${await sha(t)}`) : undefined;
    return typeof s === 'number' && s > Date.now();
  }
  /** Controleert de service-pin die een speler doorgaf. Vijf keer fout is een kwartier wachten; dat staat in de opslag, zodat het ook na een herstart geldt. */
  async pinKlopt(getypt: unknown, wie: Wie, echt: string): Promise<'ok' | 'fout' | 'druk'> {
    const k = `pinmis:${wie.sleutel}`,
      nu = Date.now(),
      m = await this.st.get<{ n: number; tot: number }>(k),
      n = m && m.tot > nu ? m.n : 0;
    if (n >= 5) return 'druk';
    if (typeof getypt !== 'string' || !gelijk(getypt.replace(/\s/g, '').slice(0, 12), echt)) {
      await this.st.put(k, { n: n + 1, tot: n && m ? m.tot : nu + KWARTIER });
      if (n + 1 >= 5) await this.log(wie.naam, 'Vijf keer een verkeerde service-pin');
      return n + 1 >= 5 ? 'druk' : 'fout';
    }
    await this.st.delete(k);
    return 'ok';
  }
  /** Alles over inloggen en accounts. Geeft `null` als het pad hier niet hoort. */
  async api(req: Request, pad: string): Promise<Response | null> {
    const ik = await this.wie(req);
    if (pad === 'ik' && req.method === 'GET') {
      if (ik)
        return json({
          in: true,
          naam: ik.naam,
          hoofd: ik.hoofd,
          rechten: ik.rechten,
          twee: !!(await this.tweede(ik.sleutel))?.aan,
        } satisfies IkAntwoord);
      const begin = !(await this.hoofd());
      return json({ in: false, begin, oud: begin && (await this.oud(req)) } satisfies IkAntwoord);
    }
    if (pad === 'beheerders' && req.method === 'GET')
      return ik?.hoofd
        ? json({
            beheerders: (await this.alle())
              .map((b): BeheerderInfo => ({
                sleutel: b.sleutel,
                naam: b.naam,
                hoofd: b.hoofd,
                rechten: b.rechten,
                gemaakt: b.gemaakt,
                gezien: b.gezien,
                dicht: b.dicht,
                wacht: !b.hash,
              }))
              .sort((a, b) => Number(b.hoofd) - Number(a.hoofd) || a.naam.localeCompare(b.naam)),
          })
        : nee(ik ? 'Dit mag alleen de hoofdbeheerder.' : 'Log eerst in als beheerder.', ik ? 403 : 401);
    if (
      req.method !== 'POST' ||
      ![
        'in',
        'begin',
        'herstel',
        'uitnodiging',
        'aannemen',
        'uit',
        'wachtwoord',
        'herstelcode',
        'tweede',
        'beheerder',
      ].includes(pad)
    )
      return null;
    const tekst = await req.text();
    if (tekst.length > 4000) return nee(VREEMD, 413);
    let d: Record<string, unknown>;
    try {
      d = JSON.parse(tekst || '{}') as typeof d;
    } catch {
      return nee(VREEMD);
    }
    if (!d || typeof d !== 'object') return nee(VREEMD);
    const ip = bezoeker(req.headers.get('cf-connecting-ip')),
      naam = typeof d.naam === 'string' ? d.naam.trim().normalize('NFC').slice(0, 40) : '',
      code = schoon(d.code),
      h = await sha(code),
      nu = Date.now();
    switch (pad) {
      case 'in': {
        if (!isSleutel(d.sleutel)) return nee(VREEMD);
        const b = await this.haal(naam.toLowerCase());
        if ((await this.teVaak(`ip:${ip}`, 20)) || (b && (await this.slot(b.sleutel, ip)))) return nee(DRUK, 429);
        const klopt = gelijk(await sha(`${b?.zout ?? 'x'}:${d.sleutel}`), b?.hash || 'geen');
        if (!b || !klopt) {
          if (b) await this.mis(b, ip);
          return nee(ONJUIST, 401);
        }
        if (b.dicht) return nee('Dit account is geblokkeerd door de hoofdbeheerder.', 403);
        const tw = await this.tweede(b.sleutel);
        if (tw?.aan) {
          if (!d.tweede) return json({ tweede: true });
          const k2 = `tweede:${b.sleutel}`;
          if (await this.teVaak(k2, 10, false))
            return nee(
              'Te vaak een verkeerde code. Probeer het over een paar uur opnieuw, of gebruik je herstelcode.',
              429,
            );
          const stap = await klopteCode(tw.geheim, d.tweede, nu, tw.laatst);
          if (stap === null) {
            await this.teVaak(k2, 10, true, 6 * 3600_000);
            await this.log(b.naam, `Goed wachtwoord, maar een verkeerde code uit de app, op ${toestelVan(req)}`);
            return nee('Deze code klopt niet. Wacht op de volgende code en probeer het nog eens.', 401);
          }
          await this.st.put(`twee:${b.sleutel}`, { ...tw, laatst: stap });
          await this.st.delete(`poging:${k2}`);
        }
        await this.st.delete(`poging:naam:${b.sleutel}:${ip}`);
        await this.log(b.naam, `Ingelogd op ${toestelVan(req)}`);
        return json({ ok: true }, 200, await this.nieuweSessie(b.sleutel));
      }
      // Het hoofdaccount maken kan één keer: met een code van de eigenaar, of op een toestel dat al in het beheer zat.
      case 'begin': {
        if (await this.hoofd()) return nee('Er is al een hoofdbeheerder. Log in met naam en wachtwoord.', 409);
        const n = keurBeheernaam(naam);
        if (!n) return nee(KLEIN);
        if (!isSleutel(d.sleutel)) return nee(VREEMD);
        const oud = await this.oud(req);
        if (!oud) {
          if (await this.teVaak(`code:${ip}`, 6)) return nee(DRUK, 429);
          if (code.length < 12 || !(await this.kvCode(h))) return nee(CODEFOUT, 401);
        }
        const zout = los(16),
          herstel = nieuweCode(),
          b: Beheerder = {
            sleutel: n.toLowerCase(),
            naam: n,
            hoofd: true,
            rechten: [],
            zout,
            hash: await sha(`${zout}:${d.sleutel}`),
            herstel: await sha(schoon(herstel)),
            gemaakt: nu,
            gezien: nu,
            dicht: false,
          };
        if (await this.hoofd()) return nee('Er is al een hoofdbeheerder.', 409);
        await this.zet(b);
        if (!oud) await this.gebruikKv(h);
        await this.sluitSessies(null);
        await this.log(n, 'Hoofdaccount gemaakt');
        return json({ herstel }, 201, await this.nieuweSessie(b.sleutel));
      }
      case 'herstel': {
        if (!isSleutel(d.sleutel)) return nee(VREEMD);
        if (await this.teVaak(`code:${ip}`, 6)) return nee(DRUK, 429);
        const b = await this.haal(naam.toLowerCase()),
          eigen = !!b?.hoofd && code.length === 20 && gelijk(h, b.herstel),
          kv = !eigen && !!b?.hoofd && code.length >= 12 && (await this.kvCode(h));
        if (!b || (!eigen && !kv))
          return nee(
            'Naam of herstelcode klopt niet. Ben je geen hoofdbeheerder? Vraag dan een nieuwe uitnodiging.',
            401,
          );
        const zout = los(16),
          herstel = nieuweCode();
        await this.zet({ ...b, zout, hash: await sha(`${zout}:${d.sleutel}`), herstel: await sha(schoon(herstel)) });
        if (kv) await this.gebruikKv(h);
        await this.st.delete(`twee:${b.sleutel}`);
        await this.sluitSessies(b.sleutel);
        await this.log(b.naam, 'Nieuw wachtwoord gekozen met de herstelcode');
        return json({ herstel }, 200, await this.nieuweSessie(b.sleutel));
      }
      case 'uitnodiging':
      case 'aannemen': {
        if (await this.teVaak(`code:${ip}`, 12)) return nee(DRUK, 429);
        const u = await this.st.get<{ wie: string; tot: number }>(`uitnodiging:${h}`),
          b = u && u.tot > nu ? await this.haal(u.wie) : undefined;
        if (!b || b.hoofd) return nee(CODEFOUT, 401);
        if (pad === 'uitnodiging') return json({ naam: b.naam });
        if (!isSleutel(d.sleutel)) return nee(VREEMD);
        if (b.dicht) return nee('Dit account is geblokkeerd door de hoofdbeheerder.', 403);
        await this.st.delete([`uitnodiging:${h}`, `twee:${b.sleutel}`]);
        const zout = los(16);
        await this.zet({ ...b, zout, hash: await sha(`${zout}:${d.sleutel}`), gezien: nu });
        await this.sluitSessies(b.sleutel);
        await this.log(b.naam, 'Uitnodiging aangenomen en wachtwoord gekozen');
        return json({ ok: true }, 200, await this.nieuweSessie(b.sleutel));
      }
      case 'uit': {
        const t = tokenVan(req);
        if (ik && d.overal === true) {
          await this.sluitSessies(ik.sleutel);
          await this.log(ik.naam, 'Uitgelogd op alle toestellen');
        } else {
          if (t) await this.st.delete(`sessie:${await sha(t)}`);
          if (ik) await this.log(ik.naam, 'Uitgelogd');
        }
        return json({ ok: true }, 200, koek(''));
      }
    }
    if (!ik) return nee('Log eerst in als beheerder.', 401);
    const zelf = (await this.haal(ik.sleutel))!,
      klopt = async (v: unknown): Promise<boolean> => {
        if (!isSleutel(v) || (await this.slot(ik.sleutel, ip))) return false;
        if (gelijk(await sha(`${zelf.zout}:${v}`), zelf.hash)) return true;
        await this.mis(zelf, ip);
        return false;
      };
    // Inloggen in twee stappen. Aanzetten kan pas met een goede code uit de app, zodat niemand zichzelf buitensluit.
    if (pad === 'tweede') {
      const tw = await this.tweede(ik.sleutel),
        s = `twee:${ik.sleutel}`;
      if (d.doe === 'begin') {
        if (tw?.aan) return nee('Dit staat al aan.', 409);
        if (!(await klopt(d.sleutel))) return nee('Je wachtwoord klopt niet.');
        const geheim = nieuwGeheim();
        await this.st.put(s, { geheim, aan: false, laatst: 0 } satisfies Tweede);
        return json({
          geheim,
          link: `otpauth://totp/${encodeURIComponent('Meldkamer beheer')}:${encodeURIComponent(ik.naam)}?secret=${geheim}&issuer=${encodeURIComponent('Meldkamer beheer')}`,
        });
      }
      if (d.doe === 'aan') {
        if (!tw || tw.aan) return nee('Begin opnieuw.', 409);
        if (await this.slot(ik.sleutel, ip)) return nee(DRUK, 429);
        const stap = await klopteCode(tw.geheim, d.code, nu, tw.laatst);
        if (stap === null) {
          await this.mis(zelf, ip);
          return nee('Deze code klopt niet. Wacht op de volgende code en probeer het nog eens.');
        }
        await this.st.put(s, { ...tw, aan: true, laatst: stap });
        await this.log(ik.naam, 'Inloggen in twee stappen aangezet');
        return json({ ok: true });
      }
      if (d.doe === 'uit') {
        if (!(await klopt(d.sleutel))) return nee('Je wachtwoord klopt niet.');
        await this.st.delete(s);
        await this.log(ik.naam, 'Inloggen in twee stappen uitgezet');
        return json({ ok: true });
      }
      return nee('Onbekende opdracht.');
    }
    if (pad === 'wachtwoord') {
      if (!isSleutel(d.nieuw)) return nee(VREEMD);
      if (!(await klopt(d.oud))) return nee('Je huidige wachtwoord klopt niet.');
      const zout = los(16);
      await this.zet({ ...zelf, zout, hash: await sha(`${zout}:${d.nieuw}`) });
      await this.sluitSessies(ik.sleutel);
      await this.log(ik.naam, 'Wachtwoord gewijzigd');
      return json({ ok: true }, 200, await this.nieuweSessie(ik.sleutel));
    }
    if (!ik.hoofd) return nee('Dit mag alleen de hoofdbeheerder.', 403);
    if (pad === 'herstelcode') {
      if (!(await klopt(d.sleutel))) return nee('Je wachtwoord klopt niet.');
      const herstel = nieuweCode();
      await this.zet({ ...zelf, herstel: await sha(schoon(herstel)) });
      await this.log(ik.naam, 'Nieuwe herstelcode gemaakt');
      return json({ herstel });
    }
    const nodig = async (wie: string): Promise<string> => {
      for (const [k, u] of await this.st.list<{ wie: string; tot: number }>({ prefix: 'uitnodiging:' }))
        if (u.wie === wie || u.tot < nu) await this.st.delete(k);
      const c = nieuweCode();
      await this.st.put(`uitnodiging:${await sha(schoon(c))}`, { wie, tot: nu + WEEK });
      return c;
    };
    if (d.doe === 'maak') {
      const n = keurBeheernaam(naam);
      if (!n) return nee(KLEIN);
      if (await this.haal(n.toLowerCase())) return nee('Er is al een beheerder met deze naam.', 409);
      if ((await this.alle()).length >= 50) return nee('Er zijn al vijftig beheerders.');
      await this.zet({
        sleutel: n.toLowerCase(),
        naam: n,
        hoofd: false,
        rv: 2,
        rechten: keurRechten(d.rechten),
        zout: '',
        hash: '',
        herstel: '',
        gemaakt: nu,
        gezien: 0,
        dicht: false,
      });
      await this.log(ik.naam, `Beheerder toegevoegd: ${n}`);
      return json({ code: await nodig(n.toLowerCase()) }, 201);
    }
    const b = typeof d.sleutel === 'string' ? await this.haal(d.sleutel) : undefined;
    if (!b) return nee('Deze beheerder bestaat niet meer.', 404);
    if (b.hoofd) return nee('Het hoofdaccount kun je hier niet wijzigen.');
    switch (d.doe) {
      case 'rechten':
        await this.zet({ ...b, rv: 2, rechten: keurRechten(d.rechten) });
        this.weg(b.sleutel);
        await this.log(ik.naam, `Rechten van ${b.naam} gewijzigd`);
        return json({ ok: true });
      case 'dicht':
      case 'open':
        await this.zet({ ...b, dicht: d.doe === 'dicht' });
        if (d.doe === 'dicht') await this.sluitSessies(b.sleutel);
        await this.log(ik.naam, `${b.naam} ${d.doe === 'dicht' ? 'geblokkeerd' : 'mag weer inloggen'}`);
        return json({ ok: true });
      // Een nieuwe uitnodiging is ook de weg terug voor wie zijn wachtwoord kwijt is. Het oude wachtwoord vervalt meteen.
      case 'code':
        await this.st.delete(`twee:${b.sleutel}`);
        await this.zet({ ...b, zout: '', hash: '' });
        await this.sluitSessies(b.sleutel);
        await this.log(ik.naam, `Nieuwe uitnodiging voor ${b.naam}`);
        return json({ code: await nodig(b.sleutel) });
      case 'weg':
        await this.st.delete([`beheerder:${b.sleutel}`, `twee:${b.sleutel}`]);
        for (const k of (await this.st.list({ prefix: `kijk:${b.sleutel}:` })).keys()) await this.st.delete(k);
        await this.sluitSessies(b.sleutel);
        for (const [k, u] of await this.st.list<{ wie: string }>({ prefix: 'uitnodiging:' }))
          if (u.wie === b.sleutel) await this.st.delete(k);
        await this.log(ik.naam, `Beheerder verwijderd: ${b.naam}`);
        return json({ ok: true });
      default:
        return nee('Onbekende opdracht.');
    }
  }
}
