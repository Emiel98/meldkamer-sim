import type { SpelerInfo } from '../spel/account';
import { euro, weekVan } from '../spel/korps';
import { STANDAARDPLUS, type PlusRegels } from '../spel/plus';
import {
  gestuurd,
  GROOT,
  heeft,
  kanSturen,
  krijgenWeek,
  maakDag,
  magErbij,
  MAXCHAT,
  MAXTEAMS,
  nieuwLid,
  som,
  teamnaam,
  teamrang,
  weekdoel,
  weekstand,
  bijdrage,
  zonderLid,
  zonderSpoor,
  type Team,
  type TeamActie,
  type Teambeeld,
  type Teaminfo,
  type Teamkeer,
  type Teamrang,
} from '../spel/team';
import { chatbericht, type Chatbericht } from '../spel/bericht';
import type { Waar } from '../spel/vrienden';

type Nee = { fout: string };
const nee = (fout: string): Nee => ({ fout }),
  los = (n: number): string =>
    [...crypto.getRandomValues(new Uint8Array(n))].map((b) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b & 31]).join('');

/** Teams, bewaard bij `Zaal`. Eerst wordt alles vastgelegd en dan pas betaald, zodat niemand twee keer iets krijgt. */
export class Teams {
  constructor(
    private st: DurableObjectStorage,
    private d: {
      regels: () => Promise<{ plus?: Partial<PlusRegels> }>;
      accounts: () => Promise<SpelerInfo[]>;
      waar: (ik: string, l: string[]) => Promise<{ waar: Waar }[]>;
      betaal: (s: string, b: number, wat: string, tekst: string) => Promise<void>;
      /** laat wie nu speelt weten dat er iets nieuws is */ sein: (l: string[]) => void;
      /** een bericht op de telefoon van wie nu niet kijkt */ chat: (l: string[], b: Chatbericht) => void;
    },
  ) {}
  private plus = async (): Promise<PlusRegels> => ({ ...STANDAARDPLUS, ...(await this.d.regels()).plus });
  private alle = async (): Promise<Team[]> => [...(await this.st.list<Team>({ prefix: 'team:' })).values()];
  private zet = (t: Team): Promise<void> => this.st.put(`team:${t.id}`, t);
  private async van(s: string): Promise<Team | undefined> {
    const id = await this.st.get<string>(`lid:${s}`);
    return id ? await this.st.get<Team>(`team:${id}`) : undefined;
  }
  /** De accounts van dit team, in één keer opgehaald. */
  private async kent(t: Team, bij: string[] = []): Promise<(s: string) => SpelerInfo | undefined> {
    const m = await this.st.get<SpelerInfo>(
      [...new Set([...t.leden.map((l) => l.s), ...bij])].map((s) => `account:${s}`),
    );
    return (s) => m.get(`account:${s}`);
  }
  /** Ranglijst en open teams. Hooguit één keer per minuut opnieuw, want daar zijn alle accounts voor nodig. */
  private lijst: { op: number; rang: Teamrang[]; open: string[] } | null = null;
  private async rang(): Promise<{ op: number; rang: Teamrang[]; open: string[] }> {
    if (this.lijst && Date.now() - this.lijst.op < 60_000) return this.lijst;
    const l = await this.alle(),
      m = new Map(l.length ? (await this.d.accounts()).map((a) => [a.sleutel, a]) : []);
    return (this.lijst = {
      op: Date.now(),
      rang: teamrang(l, (s) => m.get(s), Date.now()),
      open: l.filter((t) => t.open).map((t) => t.id),
    });
  }

  async beeld(ik: string): Promise<Teambeeld> {
    const nu = Date.now(),
      p = await this.plus();
    if (!p.teamAan) return { nu, aan: false, open: [], rang: [], plaats: 0 };
    const t = await this.van(ik),
      { rang, open } = await this.rang(),
      uit: Teambeeld = {
        nu,
        aan: true,
        open: t ? [] : rang.filter((x) => open.includes(x.id) && x.leden < p.teamMax).slice(0, 12),
        rang: rang.slice(0, 20),
        plaats: t ? rang.findIndex((x) => x.id === t.id) + 1 : 0,
      };
    if (!t) return uit;
    const kent = await this.kent(t),
      waar = await this.d.waar(
        ik,
        t.leden.map((l) => l.s),
      ),
      keer = await this.st.get<Teamkeer>(`keer:${ik}`),
      dag = maakDag(t, kent, p, nu);
    // Vastleggen wat het team vandaag moet doen, zodat het niet verandert als iemand een voertuig koopt.
    if (dag && dag !== t.dag) await this.zet({ ...t, dag });
    return {
      ...uit,
      team: {
        id: t.id,
        naam: t.naam,
        code: t.code,
        open: t.open,
        baas: t.baas,
        chat: t.chat,
        leden: t.leden.map((l, i) => ({
          s: l.s,
          naam: l.naam,
          n: bijdrage(l, kent(l.s), nu),
          waar: l.s === ik ? 'hier' : (waar[i]?.waar ?? 'weg'),
        })),
        week: {
          n: weekstand(t, kent, nu),
          doel: weekdoel(t, p),
          min: p.teamMin,
          geld: p.teamGeld,
          kreeg: keer?.week === weekVan(nu),
        },
        ...(dag && p.inzetAan
          ? {
              dag: {
                g: dag.g,
                nodig: dag.nodig,
                er: gestuurd(dag),
                ik: dag.gaf[ik] ?? { po: 0, br: 0, am: 0 },
                kan: kanSturen(dag, ik, heeft(kent(ik)), p),
                klaar: !!dag.klaar,
                geld: p.inzetGeld,
                elders: keer?.dag === dag.dag && keer.team !== t.id,
              },
            }
          : {}),
      },
    };
  }

  async doe(ik: string, a: TeamActie): Promise<Teambeeld | Nee> {
    const nu = Date.now(),
      p = await this.plus();
    if (!p.teamAan) return nee('Teams staan nu uit.');
    const ikke = await this.st.get<SpelerInfo>(`account:${ik}`),
      t = await this.van(ik);
    if (!ikke) return nee('Open je korps en probeer het opnieuw.');
    if (a.d === 'maak' || a.d === 'code' || a.d === 'erbij') {
      if (t) return nee('Je zit al in een team.');
      const l = await this.alle();
      if (a.d === 'maak') {
        if (l.length >= MAXTEAMS) return nee('Er zijn nu te veel teams.');
        if (this.bezet(l, a.naam)) return nee('Deze teamnaam is al bezet.');
        await this.voegToe(
          {
            id: los(8),
            naam: a.naam,
            code: los(6),
            open: false,
            baas: ik,
            gemaakt: nu,
            leden: [],
            chat: [],
            weg: [],
          },
          ikke,
          nu,
        );
      } else {
        const n = l.find((x) => (a.d === 'code' ? x.code === a.code : x.id === a.id && x.open));
        if (!n) return nee(a.d === 'code' ? 'Er is geen team met deze code.' : 'Dit team is niet meer open.');
        const mis = magErbij(n, ik, p);
        if (mis) return nee(mis);
        await this.voegToe(n, ikke, nu);
        this.d.sein(n.leden.map((x) => x.s));
      }
      this.lijst = null;
      return this.beeld(ik);
    }
    if (!t) return nee('Je zit niet meer in dit team.');
    const baas = t.baas === ik;
    switch (a.d) {
      case 'uit':
        await this.haalWeg(t, ik, nu);
        break;
      case 'zeg': {
        const ander = t.leden.map((x) => x.s).filter((s) => s !== ik);
        await this.zet({
          ...t,
          chat: [...t.chat, { id: los(8), t: nu, s: ik, naam: ikke.naam, tekst: a.tekst }].slice(-MAXCHAT),
        });
        this.d.sein(ander);
        this.d.chat(ander, chatbericht(`${ikke.naam} in ${t.naam}`, a.tekst, '/?open=team', 'team'));
        break;
      }
      case 'regelweg':
        await this.zet({ ...t, chat: t.chat.filter((r) => r.id !== a.id || (r.s !== ik && !baas)) });
        break;
      case 'stuur': {
        const r = await this.stuur(t, ikke, a, p, nu);
        if (r) return r;
        break;
      }
      default: {
        if (!baas) return nee('Dat kan alleen de leider van het team.');
        if (a.d === 'naam') {
          if (this.bezet(await this.alle(), a.naam, t.id)) return nee('Deze teamnaam is al bezet.');
          await this.zet({ ...t, naam: a.naam });
        } else if (a.d === 'open') await this.zet({ ...t, open: a.aan });
        else if (a.d === 'nieuwecode') await this.zet({ ...t, code: los(6) });
        else if (!t.leden.some((x) => x.s === a.s) || a.s === ik) return nee('Deze speler zit niet meer in je team.');
        else if (a.d === 'baas') await this.zet({ ...t, baas: a.s });
        else {
          // Wie eruit is gezet, kent de code nog. Daarom komt er een nieuwe.
          await this.haalWeg({ ...t, code: los(6), weg: [...t.weg, a.s].slice(-50) }, a.s, nu);
        }
        this.lijst = null;
      }
    }
    return this.beeld(ik);
  }
  private bezet = (l: Team[], naam: string, behalve = ''): boolean =>
    l.some((x) => x.id !== behalve && x.naam.toLowerCase() === naam.toLowerCase());
  private async voegToe(t: Team, a: SpelerInfo, nu: number): Promise<void> {
    await this.st.put<unknown>({
      [`team:${t.id}`]: { ...t, leden: [...t.leden, nieuwLid(a, nu)] } satisfies Team,
      [`lid:${a.sleutel}`]: t.id,
    });
  }
  private async haalWeg(t: Team, s: string, nu: number): Promise<void> {
    const n = zonderLid(t, s, await this.kent(t), nu);
    await this.st.delete(`lid:${s}`);
    if (n) await this.zet(n);
    else await this.st.delete(`team:${t.id}`);
    this.lijst = null;
  }
  private async stuur(
    t: Team,
    ik: SpelerInfo,
    a: Extract<TeamActie, { d: 'stuur' }>,
    p: PlusRegels,
    nu: number,
  ): Promise<Nee | null> {
    const s = ik.sleutel,
      d = maakDag(t, await this.kent(t), p, nu),
      keer = await this.st.get<Teamkeer>(`keer:${s}`);
    if (!d || !p.inzetAan) return nee('Er is vandaag geen grote inzet voor je team.');
    if (d.klaar) return nee('De grote inzet van vandaag is al klaar.');
    if (keer?.dag === d.dag && keer.team !== t.id) return nee('Je stuurde vandaag al voertuigen met een ander team.');
    const kan = kanSturen(d, s, heeft(ik), p),
      q = { po: a.po, br: a.br, am: a.am };
    if (som(q) > kan.samen || q.po > kan.po || q.br > kan.br || q.am > kan.am)
      return nee('Zoveel kun je niet meer sturen. Een ander was je voor.');
    const al = d.gaf[s] ?? { po: 0, br: 0, am: 0 },
      n = { ...d, gaf: { ...d.gaf, [s]: { po: al.po + q.po, br: al.br + q.br, am: al.am + q.am } } },
      klaar = som(gestuurd(n)) >= som(n.nodig);
    await this.st.put<unknown>({
      [`team:${t.id}`]: { ...t, dag: { ...n, ...(klaar ? { klaar: nu } : {}) } } satisfies Team,
      [`keer:${s}`]: { ...keer, dag: d.dag, team: t.id } satisfies Teamkeer,
    });
    if (klaar) {
      if (p.inzetGeld)
        await Promise.allSettled(
          Object.keys(n.gaf)
            .filter((x) => x !== '-')
            .map((x) =>
              this.d.betaal(
                x,
                p.inzetGeld,
                'Grote inzet met je team',
                `Jullie hebben de grote inzet gehaald: ${GROOT[d.g].naam.toLowerCase()}. Je krijgt ${euro(p.inzetGeld)}.`,
              ),
            ),
        );
    }
    this.d.sein(t.leden.map((x) => x.s).filter((x) => x !== s));
    return null;
  }
  /** Er is een melding betaald. Is het weekdoel gehaald, dan krijgt iedereen die genoeg deed zijn beloning. */
  async tel(s: string): Promise<void> {
    const t = await this.van(s);
    if (!t) return;
    const nu = Date.now(),
      p = await this.plus(),
      kent = await this.kent(t),
      k = await this.st.get<Teamkeer>(t.leden.map((l) => `keer:${l.s}`)),
      wie = krijgenWeek(t, kent, (x) => k.get(`keer:${x}`), p, nu);
    if (!wie.length) return;
    await this.st.put<unknown>(
      Object.fromEntries(
        wie.map((x) => [`keer:${x}`, { ...k.get(`keer:${x}`), week: weekVan(nu) } satisfies Teamkeer]),
      ),
    );
    if (p.teamGeld)
      await Promise.allSettled(
        wie.map((x) =>
          this.d.betaal(
            x,
            p.teamGeld,
            'Weekdoel van je team',
            `Je team heeft het weekdoel gehaald. Je krijgt ${euro(p.teamGeld)}.`,
          ),
        ),
      );
  }
  /** Een account is verwijderd. */
  async vergeet(s: string): Promise<void> {
    const t = await this.van(s);
    if (t) await this.haalWeg(t, s, Date.now());
    await this.st.delete([`lid:${s}`, `keer:${s}`]);
    for (const x of await this.alle())
      if (x.chat.some((r) => r.s === s) || x.weg.includes(s) || x.dag?.gaf[s]) await this.zet(zonderSpoor(x, s));
  }

  /* ---------- Beheer ---------- */
  async voorBeheer(): Promise<Teaminfo[]> {
    const p = await this.plus(),
      m = new Map((await this.d.accounts()).map((a) => [a.sleutel, a]));
    return (await this.alle())
      .map((t) => ({ ...t, n: weekstand(t, (s) => m.get(s), Date.now()), doel: weekdoel(t, p) }))
      .sort((a, b) => b.n - a.n || a.naam.localeCompare(b.naam, 'nl'));
  }
  /** Geeft wat er in het logboek komt. */
  async beheer(d: {
    id?: unknown;
    doe?: unknown;
    naam?: unknown;
    s?: unknown;
    r?: unknown;
  }): Promise<{ wat: string } | Nee> {
    const t = typeof d.id === 'string' ? await this.st.get<Team>(`team:${d.id}`) : undefined;
    if (!t) return nee('Dit team bestaat niet meer.');
    this.lijst = null;
    switch (d.doe) {
      case 'naam': {
        const naam = teamnaam(d.naam);
        if (!naam) return nee('Een teamnaam heeft 3 tot 24 letters of cijfers.');
        if (this.bezet(await this.alle(), naam, t.id)) return nee('Deze teamnaam is al bezet.');
        await this.zet({ ...t, naam });
        return { wat: `Team ${t.naam} heet nu ${naam}` };
      }
      case 'regelweg': {
        const r = t.chat.find((x) => x.id === d.r);
        if (!r) return nee('Dit bericht is er niet meer.');
        await this.zet({ ...t, chat: t.chat.filter((x) => x !== r) });
        return { wat: `Team ${t.naam}: bericht van ${r.naam} verwijderd` };
      }
      case 'lidweg': {
        const l = t.leden.find((x) => x.s === d.s);
        if (!l) return nee('Deze speler zit niet meer in het team.');
        await this.haalWeg(t, l.s, Date.now());
        return { wat: `Team ${t.naam}: ${l.naam} uit het team gehaald` };
      }
      case 'dag': {
        const { dag: _, ...rest } = t;
        await this.zet(rest);
        return { wat: `Team ${t.naam}: grote inzet van vandaag opnieuw begonnen` };
      }
      case 'wis':
        await this.st.delete([`team:${t.id}`, ...t.leden.map((l) => `lid:${l.s}`)]);
        return { wat: `Team ${t.naam} verwijderd` };
      default:
        return nee('Onbekend');
    }
  }
}
