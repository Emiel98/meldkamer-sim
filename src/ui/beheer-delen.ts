export { openStuur, stuurvenster } from './beheer-stuur';
import { BOUWBIJ, delenBij, trapMax } from '../spel/bouw';
import { plus } from '../spel/regels';
import { bouwt, partnerMist, zorgVoor } from '../spel/korps';
import { dienstAan, ELKE, type Elke, ELKENAAM } from '../spel/dienstaan';
import { klein } from '../spel/namen';
import { type Wijziging } from '../spel/instellingen';
import { HANG } from '../spel/aanhanger';
import { VAK, VAKKEN, type Vak } from '../spel/vak';
import { avondbeheer, spelerAvond } from './beheer-avond';
import { seizoenbeheer } from './beheer-seizoen';
import { linkbeheer } from './beheer-links';
import { teambeheer } from './beheer-team';
import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { pastSoort, SPELERSOORT, type SpelerInfo, type Spelersoort } from '../spel/account';
import { DIENST, DIENSTEN, ROL, ROLDIENST, type Dienst, type Rol } from '../spel/eenheden';
import { afstandM, type LL } from '../spel/gebied';
import {
  bemanning,
  euro,
  gebiedenVan,
  meldkamersVan,
  GEWOON,
  magOp,
  isVoor,
  OPLEIDING,
  POSTSOORT,
  SPECS,
  WAGEN,
  wagenNaam,
  type Korps,
  type Spec,
  pastBij,
} from '../spel/korps';
import { MELDINGEN, soort } from '../spel/meldingen';
import type { Post, Postsoort } from '../spel/nederland';
import { overzicht as meldingenVan } from '../spel/voorwaarden';
import {
  ACTIE,
  DRONESOORT,
  DRONESOORTEN,
  loopt,
  STANDAARDBEGIN,
  standaardGratis,
  WAGENSOORTEN,
  type Wagensoortnaam,
  STANDAARDDRONE,
  STANDAARDREGELS,
  STANDAARDMIS,
  STANDAARDTEVEEL,
  STANDAARDBLIJFT,
  type Actie,
  type Actiesoort,
  type BeheerActie,
  type RegelActie,
  type Regels,
  LOKAALPRIJS,
  SCHOOLPRIJS,
} from '../spel/regels';
import { REDEN } from '../spel/controle';
import {
  beheer,
  haalAccounts,
  haalTeams,
  haalLog,
  haalProblemen,
  isOpen,
  kijk,
  wilKijken,
  mag,
  stuurBericht,
  uitgelogd,
  LATENLOS,
  zetBeheerregels,
  type Tab,
} from './beheer';
import { fotovenster } from './beheer-foto';
import { kijkkeuze, pinvenster, haalBeheerders, toegang, toegangscherm } from './beheer-toegang';
import { cijfers, evenementen, reservekopieen, toezicht, haalCijfers, haalStatus, inbox, status } from './beheer-meer';
import { bewerk, bewerkt, meldingvorm, merk, nieuweMelding } from './beheer-melding';
import { inzetbeheer } from './beheer-inzet';
import { ergerbeheer } from './beheer-erger';
import { allesbeheer } from './beheer-alles';
import { extrabeheer, postbeheer, loonbeheer, voertuigbeheer } from './beheer-extra';
import { realismebeheer } from './beheer-realisme';
import { testcentrum } from './beheer-test';
import { groeibeheer } from './beheer-groei';
import { weekopdrachten } from './beheer-week';
import { premium, premiumgeven } from './beheer-premium';
import { beheerkop, tabbladen, telefoonmenu, zichtbaar, zijmenu } from './beheer-menu';
import { heeftPremium } from '../spel/premium';
import { ic } from './icons';
import { LAAG, laadNL, mensen, norm } from './korps';
import { Landkaart, type Merk } from './landkaart';
import { vraagServer } from './net';
import { cijferKlas, getal, segment, venster, ververs } from './staat';
import { waterTekst } from '../spel/tank';
import { EIGEN, type Eigen, EIGENEN, eigenPost, isEigen } from '../spel/diensten';
import { eigenVan, isUitvoering, UITVOERING, uitvoeringenVan, type Uitvoering } from '../spel/uitvoering';
import { tekening } from './voertuig';

export { toegangscherm };
export const datum = (t: number): string =>
  new Date(t).toLocaleString('nl-NL', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
export const klik = (f: () => void) => (): void => {
  f();
  ververs();
};
/** `zeker` onthoudt welke knop één keer is ingedrukt; pas de tweede keer gebeurt het echt. */
const v = {
  zoek: '',
  /** filter en lengte van de spelerslijst */ wie: 'alle' as Spelersoort,
  tot: 40,
  orde: 'gezien' as 'gezien' | 'geld' | 'cijfer',
  speler: '',
  korps: null as Korps | null,
  laadt: false,
  bedrag: '',
  reden: '',
  zeker: '',
  herstel: '',
  blad: 'kort' as Blad,
  wijzig: '',
  kdienst: '' as '' | Dienst | Eigen,
  geef: {} as Record<string, string>,
  nieuwePost: '',
  postzoek: '',
  filter: 'alle' as 'alle' | 'bij' | 'weg',
  post: null as null | { soort: Postsoort; naam: string; straat: string; ll: LL | null },
  posten: false,
  prijs: null as Record<string, string> | null,
  drone: null as Record<string, string> | null,
  droneAan: null as boolean | null,
  begin: null as Record<string, string> | null,
  mzoek: '',
  meigen: false,
  mdienst: '' as '' | Elke,
  actie: null as null | { soort: Actiesoort; naam: string; x: string; m: string; van: string; tot: string },
  tekst: '',
  uren: 24,
  direct: '',
  meerDiensten: false,
};
const land = new Landkaart(),
  postkaart = new Landkaart();
let zekerKlok = 0;
export const eerst = (wat: string, f: () => void) => (): void => {
  if (v.zeker === wat) {
    v.zeker = '';
    f();
  } else {
    v.zeker = wat;
    clearTimeout(zekerKlok);
    zekerKlok = window.setTimeout(() => {
      v.zeker = '';
      ververs();
    }, 5000);
  }
  ververs();
};
export const zeker = (wat: string): boolean => v.zeker === wat;
export async function doe(f: () => Promise<string>): Promise<boolean> {
  if (beheer.bezig) return false;
  beheer.bezig = true;
  beheer.fout = beheer.goed = '';
  ververs();
  let ok = true;
  try {
    beheer.goed = await f();
  } catch (e) {
    ok = false;
    beheer.fout = e instanceof Error ? e.message : 'Dit lukt nu even niet.';
    if (beheer.fout.startsWith('Log eerst in')) uitgelogd();
  }
  beheer.bezig = false;
  ververs();
  return ok;
}
const punt = (t: string): string => (/[.!?]$/.test(t) ? t : `${t}.`);
/** Wat er op het punt staat te veranderen. Het beheer kijkt het na voordat het voor iedereen geldt. */
let na: { l: Wijziging[]; ja: boolean; klaar: (goed: boolean) => void } | null = null;
const kijkNa = (l: Wijziging[]): Promise<boolean> =>
  new Promise((klaar) => {
    na = {
      // Wat op een typefout lijkt, staat bovenaan.
      l: [...l].sort((a, b) => Number(!!b.opvallend) - Number(!!a.opvallend)),
      ja: false,
      klaar: (goed) => {
        na = null;
        ververs();
        klaar(goed);
      },
    };
    ververs();
  });
function navenster(): TemplateResult | typeof nothing {
  if (!na) return nothing;
  const x = na,
    vreemd = x.l.filter((q) => q.opvallend).length;
  return venster(
    'Klopt dit?',
    () => x.klaar(false),
    html`<p>Dit geldt straks voor alle spelers, ook in een dienst die al loopt.</p>
      <ul class="nakijken">${x.l.map((q) => html`<li class=${q.opvallend ? 'vreemd' : ''}><span>${q.naam}${q.opvallend ? html`<em>Groot verschil</em>` : nothing}</span><span><s>${q.oud}</s><b><span class="wis">wordt </span>${q.nu}</b></span></li>`)}</ul>
      ${
        vreemd
          ? html`<label class="vink"><input type="checkbox" .checked=${live(x.ja)} @change=${(e: Event) => {
              x.ja = (e.target as HTMLInputElement).checked;
              ververs();
            }} /><span>Dit is geen typefout<small>${vreemd === 1 ? 'Eén getal wijkt' : `${vreemd} getallen wijken`} veel af van eerst en van de standaard</small></span></label>`
          : nothing
      }
      <div class="actierij los"><button class="knop" @click=${() => x.klaar(false)}>Terug</button><button class="knop groen" ?disabled=${!!vreemd && !x.ja} @click=${() => x.klaar(true)}>Bewaar</button></div>`,
  );
}
interface Bewaard {
  regels: Regels;
  wat: string;
  terug: string;
}
const neemOver = (r: Bewaard): string => {
  zetBeheerregels(r.regels);
  beheer.terug = r.terug;
  return punt(r.wat);
};
/** Bewaart een regel. Verandert er een instelling, dan komt eerst het overzicht van wat er verandert. */
export async function regel(a: RegelActie): Promise<boolean> {
  let l: Wijziging[] = [];
  const kan = await doe(async () => {
    l = (await vraagServer<{ wijzigingen: Wijziging[] }>('/api/beheer/regels', { ...a, proef: true })).wijzigingen;
    return '';
  });
  if (!kan || (l.length && !(await kijkNa(l)))) return false;
  return doe(async () => {
    const wat = neemOver(await vraagServer<Bewaard>('/api/beheer/regels', { ...a, gezien: true }));
    if (a.d === 'gewoon') vulOpnieuw();
    return wat;
  });
}
/** De bladen vullen zich opnieuw met wat er nu geldt. */
const vulOpnieuw = (): void => {
  v.prijs = v.begin = v.drone = null;
  for (const los of LATENLOS) los();
};
const draaiTerug = (): void =>
  void doe(async () => {
    const wat = neemOver(await vraagServer<Bewaard>('/api/beheer/regelsterug', {}));
    vulOpnieuw();
    return wat;
  });
export const melding = (): TemplateResult =>
  html`${beheer.fout ? html`<p class="fout" role="alert">${beheer.fout}</p>` : nothing}${beheer.goed ? html`<p class="goed" role="status">${beheer.goed}</p>` : nothing}${
    beheer.goed && beheer.terug
      ? html`<p class="in0"><button class="knop" ?disabled=${beheer.bezig} @click=${draaiTerug}>Draai deze wijziging terug</button></p>`
      : nothing
  }`;
/** Op het blad met alle instellingen kan het later ook nog. */
export const terugblok = (): TemplateResult | typeof nothing =>
  beheer.terug
    ? html`<section class="vak"><h2>Laatste wijziging</h2><div class="blok"><p>${punt(beheer.terug)}</p><button class="knop" ?disabled=${beheer.bezig} @click=${draaiTerug}>Draai terug</button></div></section>`
    : nothing;
const cijfer = (c: number): TemplateResult =>
    c ? html`<span class="cijfer ${cijferKlas(c)}">${getal(c)}</span>` : html`<span></span>`,
  leeg = (t: string): TemplateResult => html`<p class="leeg">${t}</p>`;
const weiger = html`<p class="klein">Dit mag je wel bekijken, maar niet wijzigen.</p>`;
const speelt = (naam: string) => beheer.spelers.find((p) => p.naam.toLowerCase() === naam.toLowerCase());
export function naarTab(t: Tab): void {
  beheer.tab = t;
  beheer.fout = beheer.goed = v.zeker = '';
  v.speler = '';
  if (t === 'spelers' || t === 'kaart' || t === 'nu' || t === 'premium') void haalAccounts();
  if (t === 'log') void haalLog();
  if (t === 'inbox') {
    void haalProblemen();
    void haalAccounts();
  }
  if (t === 'cijfers') void haalCijfers();
  if (t === 'status') void haalStatus();
  if (t === 'teams') void haalTeams();
  if (t === 'toegang' && beheer.ik?.hoofd) void haalBeheerders();
  scrollTo({ top: 0 });
  ververs();
}

export function beheerraam(): TemplateResult {
  const t = zichtbaar(beheer.tab) ? beheer.tab : 'nu',
    wacht = beheer.kijkt ? beheer.spelers.find((p) => p.id === beheer.kijkt) : undefined;
  return html`<div class="beheerraam">${beheerkop()}${zijmenu(t)}<div class="bhoofd">${tabbladen(t)}<main class="beheerin ${v.speler || t === 'inzet' ? 'breed' : t === 'kaart' ? 'vol' : ''}">${wacht ? html`<p class="hint">Wacht op het beeld van ${wacht.naam}<button @click=${() => kijk(null)}>Stop</button></p>` : beheer.gestuurd ? html`<p class="hint">${beheer.gestuurd}</p>` : nothing}${v.speler ? spelerpagina() : t === 'nu' ? overzicht() : t === 'inbox' ? inbox() : t === 'cijfers' ? cijfers() : t === 'status' ? status() : t === 'evenementen' ? evenementen() : t === 'week' ? weekopdrachten() : t === 'premium' ? premium() : t === 'spelers' ? spelers() : t === 'kaart' ? kaart() : t === 'posten' ? postbeheer(posten) : t === 'prijzen' ? prijzen() : t === 'begin' ? begin() : t === 'groei' ? groeibeheer() : t === 'erger' ? ergerbeheer() : t === 'realisme' ? realismebeheer() : t === 'voertuigen' ? voertuigbeheer(drone) : t === 'diensten' || t === 'rijden' || t === 'opleiding' || t === 'verloop' ? extrabeheer(t) : t === 'salaris' ? loonbeheer(() => prijzen(true)) : t === 'avond' ? avondbeheer() : t === 'seizoen' ? seizoenbeheer() : t === 'inzet' ? inzetbeheer() : t === 'meldingen' ? (bewerkt() ? meldingvorm() : meldingenlijst()) : t === 'acties' ? acties() : t === 'berichten' ? berichten() : t === 'teams' ? teambeheer() : t === 'test' ? testcentrum() : t === 'alles' ? allesbeheer() : t === 'log' ? logboek() : toegang()}</main></div>${telefoonmenu(t)}</div>${beheer.kiest ? kijkkeuze() : nothing}${beheer.kiest ? kijkkeuze() : beheer.pin ? pinvenster() : nothing}${fotovenster()}${navenster()}
    ${
      beheer.open
        ? venster(
            `Dienst van ${beheer.open.naam}`,
            () => {
              beheer.open = null;
            },
            html`${beheer.open.lijst.map((c) => html`<div class="spelerrij"><div><b>${c.titel}</b></div>${cijfer(c.cijfer)}</div>`)}`,
          )
        : nothing
    }`;
}

/* ---------- Overzicht ---------- */
const nuLijst = (): TemplateResult =>
  html`<section class="vak"><h2>Nu aan het spelen<span>${isOpen() ? beheer.spelers.length : 'Geen verbinding'}</span></h2>${beheer.spelers.map((p) => html`<div class="spelerrij"><div><b>${p.naam}</b>${p.kort?.rol ? html`<span class="kan">${p.kort.rol}</span>` : nothing}<small>${p.kort ? `${p.kort.klok}${p.kort.vaart === 0 ? ', geen nieuwe meldingen' : p.kort.gesprek ? `, in gesprek met ${p.kort.gesprek}` : ''}. ${p.kort.open} open, ${p.kort.klaar} afgerond${p.kort.samen > 1 && p.bij === undefined ? `, met ${p.kort.samen} spelers` : ''}.${p.bij ? ` Speelt mee met ${p.bij}.` : ''} ${p.kort.kamer}` : 'Net begonnen'}</small></div>${cijfer(p.kort?.gem ?? 0)}${mag('meekijken') ? html`<button class="knop aan" @click=${() => wilKijken(p.id)}>${ic.oog} Kijk mee</button>` : html`<span></span>`}</div>`)}${beheer.spelers.length ? nothing : leeg('Er speelt nu niemand. Zodra iemand een dienst begint, zie je die hier.')}</section>`;
/** Spelers bij wie de server iets vond dat niet kan kloppen. */
function verdachten(): TemplateResult | typeof nothing {
  const l = beheer.accounts.filter((a) => a.verdacht?.length);
  if (!l.length || !mag('spelers')) return nothing;
  return html`<section class="vak"><h2>Na te kijken<span>${l.length}</span></h2>${l.map(
    (a) =>
      html`<button class="spelerrij" @click=${() => {
        openSpeler(a.sleutel);
        naarBlad('streng')();
      }}><div><b>${a.naam}</b><small>${a.verdacht!.map((x) => REDEN[x.reden]).join('. ')}</small></div><span></span>${ic.verder}</button>`,
  )}</section>`;
}
function overzicht(): TemplateResult {
  const dag = new Date().toDateString(),
    k = beheer.accounts.filter((a) => a.korps),
    nu = Date.now(),
    l = beheer.regels.acties.filter((a) => loopt(a, nu)),
    d = beheer.diensten.slice(0, v.meerDiensten ? 60 : 8);
  return html`<h2>Overzicht</h2>${melding()}<section class="stand"><div><b>${beheer.spelers.length}</b><small>nu aan het spelen</small></div><div><b>${beheer.accounts.length}</b><small>${beheer.accounts.length === 1 ? 'account' : 'accounts'}</small></div><div><b>${k.length}</b><small>${k.length === 1 ? 'korps' : 'korpsen'}</small></div><div><b>${beheer.diensten.filter((x) => new Date(x.op).toDateString() === dag).length}</b><small>diensten vandaag</small></div></section>
    ${verdachten()}${nuLijst()}${l.length ? html`<section class="vak"><h2>Acties die nu lopen<span>${l.length}</span></h2>${l.map(actierij)}</section>` : nothing}
    <section class="vak"><h2>Laatste diensten<span>${beheer.diensten.length || ''}</span></h2>${d.map(
      (x) =>
        html`<button class="spelerrij" @click=${klik(() => {
          beheer.open = x;
        })}><div><b>${x.naam}</b><small>${datum(x.op)}. ${x.lijst.length} ${x.lijst.length === 1 ? 'melding' : 'meldingen'}</small></div>${cijfer(x.gem)}</button>`,
    )}${beheer.diensten.length ? nothing : leeg('Nog geen afgeronde diensten.')}${
      beheer.diensten.length > d.length
        ? html`<button class="doerij" @click=${klik(() => {
            v.meerDiensten = true;
          })}>Toon alle ${beheer.diensten.length} diensten</button>`
        : nothing
    }</section>`;
}

/* ---------- Spelers ---------- */
function spelers(): TemplateResult {
  const z = v.zoek.trim().toLowerCase(),
    nu = Date.now(),
    hoort =
      (w: Spelersoort) =>
      (a: SpelerInfo): boolean =>
        pastSoort(a, w, nu, !!speelt(a.naam)),
    l = beheer.accounts
      .filter((a) => (!z || a.sleutel.includes(z) || a.korps?.basis.toLowerCase().includes(z)) && hoort(v.wie)(a))
      .sort((a, b) =>
        v.orde === 'geld'
          ? (b.korps?.geld ?? -1) - (a.korps?.geld ?? -1)
          : v.orde === 'cijfer'
            ? b.gem - a.gem
            : b.gezien - a.gezien,
      );
  const soorten = (Object.keys(SPELERSOORT) as Spelersoort[])
    .map((w) => [w, beheer.accounts.filter(hoort(w)).length] as const)
    .filter(([w, n]) => w === 'alle' || w === v.wie || n);
  return html`<h2>Spelers</h2>${melding()}<label class="zoekveld">${ic.zoek}<span class="wis">Zoek een speler</span><input type="search" autocomplete="off" placeholder="Zoek op spelnaam of basis" .value=${live(v.zoek)} @input=${(
    e: Event,
  ) => {
    v.zoek = (e.target as HTMLInputElement).value;
    v.tot = 40;
    ververs();
  }} /></label>${
    soorten.length > 1
      ? html`<div class="filterrij" role="group" aria-label="Welke spelers">${soorten.map(
          ([w, n]) =>
            html`<button class="chip ${v.wie === w ? 'gekozen' : ''}" aria-pressed=${v.wie === w} @click=${klik(() => {
              v.wie = w;
              v.tot = 40;
            })}>${SPELERSOORT[w]} <b>${n}</b></button>`,
        )}</div>`
      : nothing
  }${segment(
    'Zet bovenaan',
    [
      ['gezien', 'Laatst gezien'],
      ['geld', 'Meeste geld'],
      ['cijfer', 'Hoogste cijfer'],
    ],
    v.orde,
    (x) => {
      v.orde = x;
    },
  )}
    <section class="vak">${l.slice(0, v.tot).map((a) => html`<button class="spelerrij" @click=${() => openSpeler(a.sleutel)}><div><b>${a.naam}</b>${speelt(a.naam) ? html` <span class="kan speelt">Speelt nu</span>` : nothing}${a.dicht ? html` <span class="kan dicht">${a.tot ? `Dicht tot ${datum(a.tot)}` : 'Geblokkeerd'}</span>` : nothing}${heeftPremium(a.premium, Date.now()) ? html` <span class="kan premium">Premium</span>` : nothing}${a.verdacht?.length ? html` <span class="kan dicht">Na te kijken</span>` : nothing}${a.waarsch ? html` <span class="kan">${a.waarsch} ${a.waarsch === 1 ? 'waarschuwing' : 'waarschuwingen'}</span>` : nothing}<small>${a.korps ? `Korps ${a.korps.basis}, ${euro(a.korps.geld)}, ${a.korps.wagens} voertuigen, ${mensen(a.korps.mensen)}` : 'Nog geen korps'}. Gezien ${datum(a.gezien)}</small></div>${cijfer(a.gem)}${ic.verder}</button>`)}${l.length ? nothing : leeg(z || v.wie !== 'alle' ? 'Geen speler gevonden.' : 'Nog niemand heeft een account.')}${
      l.length > v.tot
        ? html`<button class="knop meer" @click=${klik(() => {
            v.tot += 80;
          })}>Toon meer, nog ${l.length - v.tot}</button>`
        : nothing
    }</section>`;
}
/** Vanuit het zoeken: de lijst met meldingen, met alleen deze in beeld. */
export function toonMelding(naam: string): void {
  Object.assign(v, { mzoek: naam, mdienst: '', meigen: false });
  naarTab('meldingen');
}
export function openSpeler(sleutel: string): void {
  Object.assign(v, {
    speler: sleutel,
    korps: null,
    laadt: true,
    bedrag: '',
    reden: '',
    zeker: '',
    herstel: '',
    blad: 'kort',
    wijzig: '',
    kdienst: '',
    geef: {},
    nieuwePost: '',
  });
  beheer.fout = beheer.goed = '';
  scrollTo({ top: 0 });
  ververs();
  void vraagServer<{ korps: Korps | null }>('/api/beheer/korps', { sleutel })
    .then((r) => {
      if (v.speler === sleutel) v.korps = r.korps;
    })
    .catch((e: unknown) => {
      beheer.fout = e instanceof Error ? e.message : '';
    })
    .finally(() => {
      v.laadt = false;
      ververs();
    });
}
const pas = (a: BeheerActie): Promise<boolean> =>
  doe(async () => {
    const r = await vraagServer<{ korps: Korps | null; wat: string }>('/api/beheer/korps', {
      sleutel: v.speler,
      actie: a,
    });
    v.korps = r.korps;
    void haalAccounts();
    return punt(r.wat);
  });
const metAccount = (a: SpelerInfo, wat: 'code' | 'wis'): Promise<boolean> =>
  doe(async () => {
    const r = await vraagServer<{ code?: string }>('/api/beheer/speler', { sleutel: a.sleutel, doe: wat });
    v.herstel = r.code ?? '';
    await haalAccounts();
    if (wat === 'wis') {
      v.speler = '';
      return `Het account van ${a.naam} is verwijderd.`;
    }
    return 'Er is een nieuwe herstelcode.';
  });
/** De pagina van één speler, verdeeld over tabbladen. Een beheerder ziet alleen wat hij mag. */
type Blad = 'kort' | 'korps' | 'premium' | 'streng' | 'herstel';
const BLADEN: [Blad, string, () => boolean][] = [
  ['kort', 'Overzicht', () => true],
  ['korps', 'Korps', () => !!v.korps],
  ['premium', 'Premium en credits', () => mag('premium')],
  ['streng', 'Waarschuwen', () => mag('spelers')],
  ['herstel', 'Herstellen', () => mag('spelers') || mag('wissen')],
];
const naarBlad = (b: Blad) =>
  klik(() => {
    v.blad = b;
    v.wijzig = v.zeker = '';
    beheer.fout = beheer.goed = '';
    scrollTo({ top: 0 });
  });
function spelerpagina(): TemplateResult {
  const a = beheer.accounts.find((x) => x.sleutel === v.speler),
    terug = html`<button class="knop dof links" @click=${klik(() => {
      v.speler = '';
      beheer.fout = beheer.goed = '';
    })}>${ic.terug} Alle spelers</button>`;
  if (!a) return html`${terug}${melding()}${leeg('Deze speler bestaat niet meer.')}`;
  const p = speelt(a.naam),
    k = v.korps,
    n = laadNL(),
    l = BLADEN.filter(([, , ja]) => ja()),
    b = l.some(([x]) => x === v.blad) ? v.blad : 'kort';
  return html`${terug}<div class="tabkop"><div class="spelernaam"><h2>${a.naam}</h2>${p ? html`<span class="kan speelt">Speelt nu</span>` : nothing}${a.dicht ? html`<span class="kan dicht">Geblokkeerd</span>` : nothing}${heeftPremium(a.premium, Date.now()) ? html`<span class="kan premium">Premium</span>` : nothing}</div>${p && mag('meekijken') ? html`<button class="knop aan" @click=${() => wilKijken(p.id)}>${ic.oog} Kijk mee</button>` : nothing}</div>
    <nav class="bladen" aria-label="Onderdelen van deze speler">${l.map(([x, naam]) => html`<button aria-current=${b === x ? 'page' : 'false'} @click=${naarBlad(x)}>${naam}</button>`)}</nav>${melding()}
    ${b === 'premium' ? premiumgeven(a) : b === 'streng' ? toezicht(a) : b === 'herstel' ? herstel(a, k) : v.laadt || (k && !n) ? leeg('Het korps wordt opgehaald') : b === 'korps' ? korpsblad(k!, n!) : kortblad(a, k, n, !!p)}`;
}
function kortblad(a: SpelerInfo, k: Korps | null, n: ReturnType<typeof laadNL>, p: boolean): TemplateResult {
  const nu = Date.now(),
    b = Number(v.bedrag.replace(/[^\d]/g, '')),
    geef = (x: number) => () =>
      void pas({ d: 'geld', b: x, reden: v.reden }).then((ok) => {
        if (ok) {
          v.bedrag = v.reden = '';
          ververs();
        }
      }),
    d = beheer.diensten.filter((x) => x.naam.toLowerCase() === a.naam.toLowerCase()).slice(0, 6),
    bez = k ? bemanning(k) : null;
  const rij = (naam: string, tekst: string, naar: Blad): TemplateResult =>
    BLADEN.find(([x]) => x === naar)![2]()
      ? html`<button class="doerij feitrij" @click=${naarBlad(naar)}><span>${naam}</span><b>${tekst}</b>${ic.verder}</button>`
      : html`<div class="doerij feitrij"><span>${naam}</span><b>${tekst}</b><i></i></div>`;
  return html`${k && bez ? html`<section class="stand"><div><b>${euro(k.geld)}</b><small>te besteden</small></div><div><b>${euro(k.verdiend)}</b><small>ooit verdiend</small></div><div><b>${k.missies}</b><small>${k.missies === 1 ? 'melding' : 'meldingen'} betaald</small></div><div><b>${a.gem ? getal(a.gem) : '-'}</b><small>gemiddeld cijfer</small></div></section>` : html`<p class="in0">${p ? 'Deze speler heeft nog geen eigen korps, maar speelt nu wel mee met een ander.' : 'Deze speler heeft nog geen korps gekozen.'}</p>`}
    <div class="tweekolom"><div><section class="vak"><h2>In het kort</h2>${
      k && n && bez
        ? html`${rij(
            'Korps',
            `${k.basis.naam}, ${meldkamersVan(k)
              .map((i) => n.mk[i].naam)
              .join(', ')}`,
            'korps',
          )}${rij('Voertuigen', ((m) => (!k.wagens.length ? 'Geen' : m ? `${k.wagens.length}, ${m} niet klaar` : `${k.wagens.length}, allemaal klaar`))([...bez.values()].filter((x) => x.mist).length), 'korps')}${rij('Mensen', String(k.mensen.length), 'korps')}`
        : nothing
    }${rij('Premium', heeftPremium(a.premium, nu) ? (a.premium!.tot ? `Tot en met ${new Date(a.premium!.tot).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' })}` : 'Zonder einddatum') : 'Geen', 'premium')}${rij('Waarschuwingen', String(a.waarsch ?? 0), 'streng')}${a.verdacht?.length ? rij('Controle', 'Na te kijken', 'streng') : nothing}${rij('Geblokkeerd', a.dicht ? (a.tot ? `Tot ${datum(a.tot)}` : 'Voorgoed') : 'Nee', 'streng')}
      <div class="doerij feitrij"><span>Laatst gezien</span><b>${datum(a.gezien)}</b><i></i></div><div class="doerij feitrij"><span>Account sinds</span><b>${new Date(a.gemaakt).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' })}</b><i></i></div></section></div>
    <div>${
      k && mag('spelers')
        ? html`<section class="vak"><h2>Geld geven of afnemen</h2><form class="blok" @submit=${(e: Event) => e.preventDefault()}><label class="naamveld">Bedrag<input inputmode="numeric" autocomplete="off" placeholder="Bijvoorbeeld 5000" .value=${live(v.bedrag)} @input=${(
            e: Event,
          ) => {
            v.bedrag = (e.target as HTMLInputElement).value;
            ververs();
          }} /></label><label class="naamveld">Reden, de speler ziet dit<input maxlength="80" autocomplete="off" .value=${live(v.reden)} @input=${(
            e: Event,
          ) => {
            v.reden = (e.target as HTMLInputElement).value;
          }} /></label><div class="opdrachten"><button class="knop groen" ?disabled=${!b || beheer.bezig} @click=${geef(b)}>Geef ${b ? euro(b) : 'geld'}</button><button class="knop" ?disabled=${!b || beheer.bezig} @click=${geef(-b)}>Neem ${b ? euro(b) : 'geld'} af</button></div></form></section>`
        : nothing
    }
      ${spelerAvond(a)}<section class="vak"><h2>Laatste diensten<span>${a.n ? `${a.n} in totaal` : ''}</span></h2>${d.map(
        (x) =>
          html`<button class="spelerrij" @click=${klik(() => {
            beheer.open = x;
          })}><div><b>${datum(x.op)}</b><small>${x.lijst.length} ${x.lijst.length === 1 ? 'melding' : 'meldingen'}</small></div>${cijfer(x.gem)}${ic.verder}</button>`,
      )}${d.length ? nothing : leeg(a.n ? 'Geen van de laatste diensten is van deze speler.' : 'Nog geen dienst afgerond.')}</section></div></div>`;
}
/** Alle posten met hun voertuigen en mensen. De knoppen om iets te veranderen staan er pas als je bij een post op Aanpassen tikt. */
function korpsblad(k: Korps, n: NonNullable<ReturnType<typeof laadNL>>): TemplateResult {
  const bez = bemanning(k),
    les = k.mensen.filter((m) => m.les).length,
    kan = mag('spelers'),
    gebied = gebiedenVan(k, n),
    kies = (id: string, opties: [string, string][], leegtekst: string) =>
      html`<select aria-label=${leegtekst} @change=${(e: Event) => {
        v.geef[id] = (e.target as HTMLSelectElement).value;
        ververs();
      }}><option value="" ?selected=${!v.geef[id]}>${leegtekst}</option>${opties.map(([w, t]) => html`<option value=${w} ?selected=${v.geef[id] === w}>${t}</option>`)}</select>`;
  const weg = (id: string, a: BeheerActie, wat: string, tekst = 'Weg') =>
    html`<button class="knop klein2 links ${v.zeker === id ? 'rood' : ''}" aria-label="${tekst}: ${wat}" ?disabled=${beheer.bezig} @click=${eerst(id, () => void pas(a))}>${v.zeker === id ? 'Zeker?' : tekst}</button>`;
  const posten = k.posten.map((id) => {
      const p = n.opPost.get(id)!;
      return {
        id,
        p,
        d: eigenPost(p.soort) ?? POSTSOORT[p.soort].d,
        w: k.wagens.filter((x) => x.post === id),
        m: k.mensen.filter((x) => x.post === id),
      };
    }),
    // Ook een dienst zonder post staat erbij, anders kan het beheer er hier geen geven.
    per = ELKE.filter((d) => dienstAan(d) || posten.some((x) => x.d === d)),
    dienst = per.find((d) => d === v.kdienst) ?? '',
    rijk = n.post
      .filter((p) => !k.posten.includes(p.id) && (p.soort === 'he' || gebied.includes(p.regio)))
      .filter((p) => !dienst || (eigenPost(p.soort) ?? POSTSOORT[p.soort].d) === dienst)
      .map((p) => ({ p, d: Math.min(...[k, ...(k.extra ?? [])].map((x) => afstandM(p.ll, x.basis.ll))) }))
      .sort((x, y) => x.d - y.d)
      .map((x) => x.p)
      .slice(0, 60);
  return html`${kan ? nothing : weiger}${
    per.length > 1
      ? segment<'' | Dienst | Eigen>(
          'Welke dienst?',
          [['', 'Alles'], ...per.map((d): ['' | Dienst | Eigen, string] => [d, ELKENAAM[d]])],
          dienst,
          (x) => {
            v.kdienst = x;
            v.wijzig = v.nieuwePost = '';
          },
          true,
        )
      : nothing
  }
    ${dienst && !posten.some((x) => x.d === dienst) ? leeg(`Deze speler heeft nog geen post van ${ELKENAAM[dienst]}.${kan && rijk.length ? ' Geef er hieronder een.' : ''}`) : nothing}
    ${posten
      .filter((x) => !dienst || x.d === dienst)
      .map(({ id, p, d, w, m }) => {
        const open = kan && v.wijzig === id,
          mis = w.filter((x) => bez.get(x.id)?.mist).length;
        return html`<section class="vak postvak"><h2 class="d ${d}">${p.naam}<span>${k.vak?.[id] ? `${VAK[k.vak[id]].naam}, ` : ''}${w.length} ${w.length === 1 ? 'voertuig' : 'voertuigen'}${mis ? `, ${mis} niet klaar` : ''}, ${mensen(m.length)}</span>${
          kan
            ? html`<button class="knop klein2 ${open ? 'aan' : ''}" aria-expanded=${open} @click=${klik(() => {
                v.wijzig = open ? '' : id;
                v.zeker = '';
              })}>${open ? 'Klaar' : 'Aanpassen'}</button>`
            : nothing
        }</h2>
        ${w.length ? html`<h3>Voertuigen</h3><div class="kvakken">${w.map((x) => html`<div class="kvak">${tekening(x.rol, x.type)}<span><b>${x.id}</b><small>${wagenNaam(x)}${x.hang ? ` met ${klein(HANG[x.hang].naam)}` : ''}${waterTekst(x) ? `, ${waterTekst(x)}` : ''}</small>${bez.get(x.id)?.mist ? html`<small class="mist">${bez.get(x.id)!.mist}</small>` : nothing}</span>${open ? weg(`w${x.id}`, { d: 'wagenweg', id: x.id }, x.id) : nothing}</div>`)}</div>` : nothing}
        ${m.length ? html`<h3>Mensen</h3><div class="kvakken">${m.map((x) => html`<div class="kvak"><span><b>${x.naam}</b><small>${x.les ? `Op opleiding: ${klein(OPLEIDING[x.les.spec].naam)}` : x.spec.length ? x.spec.map((s) => OPLEIDING[s].titel).join(', ') : 'Basisopleiding'}</small></span>${open ? weg(`m${x.id}`, { d: 'mensweg', id: x.id }, x.naam) : nothing}</div>`)}</div>` : nothing}${!w.length && !m.length ? leeg('Deze post is leeg.') : nothing}
        ${
          open
            ? html`<div class="geefrij">${kies(
                `w${id}`,
                (Object.keys(WAGEN) as Rol[])
                  .flatMap((r) => [
                    { rol: r },
                    ...uitvoeringenVan(r)
                      .filter((u) => !UITVOERING[u].bak)
                      .map((type) => ({ rol: r, type })),
                  ])
                  .filter((x) => magOp(x, p.soort))
                  .map((x): [string, string] =>
                    'type' in x ? [`${x.rol}:${x.type}`, UITVOERING[x.type].naam] : [x.rol, ROL[x.rol]],
                  ),
                'Kies een voertuig',
              )}<button class="knop" ?disabled=${!v.geef[`w${id}`] || beheer.bezig} @click=${() => {
                const [rol, type] = v.geef[`w${id}`].split(':') as [Rol, Uitvoering?];
                pas({ d: 'wagen', rol, ...(type ? { type } : {}), post: id });
              }}>Geef</button>${kies(`m${id}`, [['-', 'Basisopleiding'], ...SPECS.filter((s) => isVoor(s, POSTSOORT[p.soort].d) && pastBij(s, eigenPost(p.soort))).map((s) => [s, OPLEIDING[s].titel] as [string, string])], 'Kies een persoon')}<button class="knop" ?disabled=${!v.geef[`m${id}`] || beheer.bezig} @click=${() => pas({ d: 'mens', dienst: POSTSOORT[p.soort].d, ...(v.geef[`m${id}`] === '-' ? {} : { spec: v.geef[`m${id}`] as Spec }), post: id })}>Geef</button></div>${!w.length && !m.length && k.posten.length > 1 ? html`<div class="blok">${weg(`p${id}`, { d: 'postweg', id }, p.naam, 'Haal deze post weg')}</div>` : nothing}${
                p.soort === 'he' || isEigen(p.soort)
                  ? nothing
                  : html`<div class="blok">${segment<Vak | ''>(
                      'Specialisatie',
                      [['', 'Geen specialisatie'], ...VAKKEN.map((x) => [x, VAK[x].naam] as [Vak, string])],
                      k.vak?.[id] ?? '',
                      (x) => {
                        if (x !== (k.vak?.[id] ?? '')) void pas({ d: 'vak', id, vak: x || null });
                      },
                    )}</div>`
              }${
                plus().bouwAan && delenBij(p.soort).length
                  ? html`<h3>Uitbreidingen</h3><div class="geefrij bouwgeef">${delenBij(p.soort).map(
                      (x) =>
                        html`<label>${BOUWBIJ[p.soort][x]}<select .value=${live(String(k.bouw?.[id]?.[x] ?? 0))} ?disabled=${beheer.bezig} @change=${(
                          e: Event,
                        ) => {
                          void pas({ d: 'bouw', id, deel: x, n: Number((e.target as HTMLSelectElement).value) });
                        }}>${Array.from({ length: trapMax(x) + 1 }, (_, i) => html`<option value=${i} ?selected=${(k.bouw?.[id]?.[x] ?? 0) === i}>${i ? `${i} van ${trapMax(x)}` : 'Geen'}</option>`)}</select></label>`,
                    )}</div>`
                  : nothing
              }`
            : nothing
        }</section>`;
      })}
    ${
      !kan
        ? nothing
        : html`<section class="vak"><h2>Post geven</h2><div class="blok"><div class="geefrij los3"><select aria-label="Kies een post" @change=${(
            e: Event,
          ) => {
            v.nieuwePost = (e.target as HTMLSelectElement).value;
            ververs();
          }}><option value="" ?selected=${!v.nieuwePost}>${rijk.length ? 'Kies een post in de buurt' : 'Geen post meer in dit gebied'}</option>${rijk.map((p) => html`<option value=${p.id} ?selected=${v.nieuwePost === p.id}>${p.naam}, ${p.plaats}</option>`)}</select><button class="knop" ?disabled=${!v.nieuwePost || beheer.bezig} @click=${() =>
            pas({ d: 'post', id: v.nieuwePost }).then(() => {
              v.nieuwePost = '';
              ververs();
            })}>Geef deze post</button></div></div></section>
    <section class="vak"><h2>Meldkamers<span>${meldkamersVan(k).length} van ${n.mk.length}</span></h2><div class="blok"><p>${meldkamersVan(
      k,
    )
      .map((i) => n.mk[i].naam)
      .join(', ')}</p>${segment<number>(
      'Alle meldkamers samen in één dienst',
      [
        [1, 'Mag deze speler kiezen'],
        [0, 'Mag niet'],
      ],
      k.samen || beheer.regels.gebied?.samen ? 1 : 0,
      (x) => {
        if (!beheer.regels.gebied?.samen && !!x !== !!k.samen) void pas({ d: 'mksamen', aan: !!x });
      },
    )}${beheer.regels.gebied?.samen ? html`<p class="klein">Dit staat nu voor iedereen open, bij Groei onder Meldkamers kopen.</p>` : nothing}</div>${
      meldkamersVan(k).length < n.mk.length
        ? html`<div class="blok"><button class="knop links" ?disabled=${beheer.bezig} @click=${() => pas({ d: 'mkgratis', aan: true })}>Geef een gratis meldkamer naar keuze</button>${k.gratis.mk ? html`<p class="klein">${k.gratis.mk === 1 ? 'Er staat er één klaar' : `Er staan er ${k.gratis.mk} klaar`} die de speler nog moet kiezen.</p><button class="knop links" ?disabled=${beheer.bezig} @click=${() => pas({ d: 'mkgratis', aan: false })}>Neem dat terug</button>` : nothing}</div><div class="blok"><p>Of geef er zelf een:</p><div class="geefrij los3"><select aria-label="Kies een meldkamer" @change=${(
            e: Event,
          ) => {
            v.geef.mk = (e.target as HTMLSelectElement).value;
            ververs();
          }}><option value="" ?selected=${!v.geef.mk}>Kies een meldkamer</option>${n.mk.map((m, i) => (meldkamersVan(k).includes(i) ? nothing : html`<option value=${i} ?selected=${v.geef.mk === String(i)}>${m.naam}</option>`))}</select><button class="knop" ?disabled=${!v.geef.mk || beheer.bezig} @click=${() =>
            pas({ d: 'gebied', mk: Number(v.geef.mk) }).then(() => {
              v.geef.mk = '';
              ververs();
            })}>Geef deze meldkamer</button></div><p class="klein">De speler betaalt niets en krijgt de posten die bij het kopen horen.</p></div>`
        : nothing
    }</section>
    <section class="vak"><h2>Samenwerking met ziekenhuizen<span>${k.partner?.length ?? 0}</span></h2>${(k.partner ?? []).map((id) => html`<div class="blok"><p>${n.zorg.find((z) => z.id === id)?.naam ?? id}</p>${weg(`z${id}`, { d: 'partner', id, aan: false }, n.zorg.find((z) => z.id === id)?.naam ?? id, 'Stop deze samenwerking')}</div>`)}<div class="blok"><div class="geefrij los3"><select aria-label="Kies een ziekenhuis" @change=${(
      e: Event,
    ) => {
      v.geef.partner = (e.target as HTMLSelectElement).value;
      ververs();
    }}><option value="" ?selected=${!v.geef.partner}>Kies een ziekenhuis in de buurt</option>${zorgVoor(k, n)
      .filter((z) => !partnerMist(k, n, z.id))
      .map(
        (z) => html`<option value=${z.id} ?selected=${v.geef.partner === z.id}>${z.naam}, ${z.plaats}</option>`,
      )}</select><button class="knop" ?disabled=${!v.geef.partner || beheer.bezig} @click=${() =>
      pas({ d: 'partner', id: v.geef.partner, aan: true }).then(() => {
        v.geef.partner = '';
        ververs();
      })}>Geef samenwerking</button></div></div></section>
    ${
      bouwt(k).length
        ? html`<section class="vak"><h2>In aanbouw<span>${bouwt(k).length} bezig</span></h2><div class="blok"><p>${bouwt(
            k,
          )
            .map((x) => `${BOUWBIJ[n.opPost.get(x.id)!.soort][x.b.deel]} op ${n.opPost.get(x.id)!.naam}`)
            .join(
              ', ',
            )}</p><button class="knop links" ?disabled=${beheer.bezig} @click=${() => pas({ d: 'bouwklaar' })}>Maak ${bouwt(k).length === 1 ? 'deze uitbreiding' : 'alle uitbreidingen'} meteen klaar</button></div></section>`
        : nothing
    }
    ${les ? html`<section class="vak"><h2>Opleidingen<span>${les} bezig</span></h2><div class="blok"><button class="knop links" ?disabled=${beheer.bezig} @click=${() => pas({ d: 'lesklaar' })}>Rond ${les} ${les === 1 ? 'opleiding' : 'opleidingen'} af</button></div></section>` : nothing}`
    }`;
}
function herstel(a: SpelerInfo, k: Korps | null): TemplateResult {
  return html`${
    mag('spelers')
      ? html`${reservekopieen(a, (q) => {
          v.korps = q;
        })}<section class="vak"><h2>Wachtwoord kwijt</h2><div class="blok">${v.herstel ? html`<p>Geef deze code alleen aan de speler zelf. Daarmee kiest hij of zij een nieuw wachtwoord. Je ziet de code één keer.</p><div class="codevak"><b class="code lang">${v.herstel}</b></div>` : html`<p>Met een herstelcode kiest de speler zelf een nieuw wachtwoord.</p>`}<button class="knop links ${v.zeker === 'code' ? 'aan' : ''}" ?disabled=${beheer.bezig} @click=${eerst('code', () => void metAccount(a, 'code'))}>${v.zeker === 'code' ? 'De oude code vervalt. Doorgaan?' : 'Maak een herstelcode'}</button></div></section>`
      : nothing
  }
    <section class="vak"><h2>Opnieuw beginnen of verwijderen</h2>${mag('spelers') && k ? html`<div class="blok"><p>Het korps gaat weg en de speler kiest een nieuwe basis. Het account blijft, en er komt eerst een reservekopie.</p><button class="knop links ${v.zeker === 'opnieuw' ? 'rood' : ''}" ?disabled=${beheer.bezig} @click=${eerst('opnieuw', () => void pas({ d: 'opnieuw' }))}>${v.zeker === 'opnieuw' ? 'Het hele korps gaat weg. Zeker?' : 'Laat opnieuw beginnen'}</button></div>` : nothing}${mag('wissen') ? html`<div class="blok"><p>Het account en alles wat erbij hoort gaan weg, ook de reservekopieën. Dit is niet terug te draaien.</p><button class="knop links ${v.zeker === 'wis' ? 'rood' : ''}" ?disabled=${beheer.bezig} @click=${eerst('wis', () => void metAccount(a, 'wis'))}>${v.zeker === 'wis' ? 'Echt alles verwijderen?' : 'Verwijder account'}</button></div>` : nothing}</section>`;
}

/* ---------- Kaart ---------- */
function kaart(): TemplateResult {
  const n = laadNL(),
    l = beheer.accounts.filter((a) => a.korps);
  if (!n) return leeg('De kaart wordt geladen');
  queueMicrotask(() => {
    const per = new Map<string, SpelerInfo[]>();
    for (const a of l) {
      const s = String(a.korps!.ll);
      per.set(s, [...(per.get(s) ?? []), a]);
    }
    const merken: Merk[] = [...per.values()].map((g) => ({
      ll: g[0].korps!.ll,
      klas: `korps ${g.some((a) => speelt(a.naam)) ? 'speelt' : ''}`,
      tekst: g.length > 3 ? `${g.length} spelers` : g.map((a) => a.naam).join(', '),
      klik: () => {
        if (g.length === 1) openSpeler(g[0].sleutel);
        else {
          v.zoek = g[0].korps!.basis;
          naarTab('spelers');
        }
      },
    }));
    land.zet(
      `beheer${v.posten}${beheer.regels.v}`,
      () =>
        v.posten
          ? n.post.map((p) => ({
              ll: p.ll,
              kleur: LAAG[p.soort].kleur,
              r: 3.2,
              titel: `${p.naam}, ${p.plaats}`,
              klik: () => {},
            }))
          : [],
      merken.map((m) => m.klas + m.tekst).join('|'),
      () => merken,
    );
  });
  return html`<div class="kaarttab beheerkaart"><div class="kaartvlak">${land.el}<label class="kaartvink"><input type="checkbox" .checked=${live(v.posten)} @change=${klik(
    () => {
      v.posten = !v.posten;
    },
  )} />Toon ook alle posten</label></div><aside class="kaartpaneel"><h2>Korpsen</h2><p>${l.length ? 'Een groen punt speelt nu. Tik op een korps om het te bekijken.' : 'Zodra een speler een basis kiest, zie je het korps hier.'}</p>${l.map((a) => html`<button class="doerij" @click=${() => openSpeler(a.sleutel)}><span>${a.naam}${speelt(a.naam) ? html` <span class="kan speelt">Speelt nu</span>` : nothing}<small>${a.korps!.basis}, meldkamer ${n.mk[a.korps!.mk].naam}</small></span>${ic.verder}</button>`)}</aside></div>`;
}

/* ---------- Posten ---------- */
function posten(): TemplateResult {
  const n = laadNL();
  if (!n) return leeg('De posten worden geladen');
  const r = beheer.regels,
    bij = new Set(r.bij.map((p) => p.id)),
    weg = new Set(r.weg),
    q = norm(v.postzoek),
    alle = [...n.opPost.values()],
    l = alle
      .filter(
        (p) =>
          (v.filter === 'alle' ? !!q : v.filter === 'bij' ? bij.has(p.id) : weg.has(p.id)) &&
          (!q || norm(`${p.naam} ${p.plaats} ${p.straat}`).includes(q)),
      )
      .sort((a, b) => a.plaats.localeCompare(b.plaats)),
    f = v.post;
  if (f)
    queueMicrotask(() => {
      postkaart.opTik = (ll) => {
        if (v.post) {
          v.post.ll = ll;
          ververs();
        }
      };
      postkaart.zet(
        `post${f.soort}${r.v}`,
        () =>
          n.post
            .filter((p) => p.soort === f.soort)
            .map((p) => ({
              ll: p.ll,
              kleur: LAAG[p.soort].kleur,
              r: 3.5,
              titel: `${p.naam}, ${p.plaats}`,
              klik: () => {},
            })),
        String(f.ll),
        () => (f.ll ? [{ ll: f.ll, klas: 'basis', tekst: f.naam || 'Nieuwe post' }] : []),
      );
    });
  return html`<div class="tabkop"><h2>Posten</h2><button class="knop ${f ? '' : 'groen'}" @click=${klik(() => {
    v.post = f ? null : { soort: 'br', naam: '', straat: '', ll: null };
    beheer.fout = beheer.goed = '';
  })}>${f ? 'Toch niet' : html`${ic.plus} Nieuwe post`}</button></div>${melding()}
    ${
      f
        ? html`<section class="vak"><h2>Nieuwe post</h2><div class="blok">${segment(
            'Wat voor post is het?',
            (Object.keys(POSTSOORT) as Postsoort[]).map((s) => [
              s,
              s === 'he' ? 'Helikopter' : isEigen(s) ? EIGEN[s].naam : DIENST[POSTSOORT[s].d],
            ]),
            f.soort,
            (s) => {
              f.soort = s;
            },
          )}<label class="naamveld">Naam<input maxlength="60" autocomplete="off" placeholder="Bijvoorbeeld Kazerne Elst" .value=${live(f.naam)} @input=${(
            e: Event,
          ) => {
            f.naam = (e.target as HTMLInputElement).value;
            ververs();
          }} /></label><label class="naamveld">Straat<input maxlength="40" autocomplete="off" .value=${live(f.straat)} @input=${(
            e: Event,
          ) => {
            f.straat = (e.target as HTMLInputElement).value;
          }} /></label><p>${f.ll ? 'De groene ruit is de plek. Tik ergens anders om hem te verplaatsen.' : 'Zoom in en tik op de kaart waar de post staat.'}</p><div class="kaartvlak postkaart">${postkaart.el}</div><button class="knop groen groot" ?disabled=${!f.ll || f.naam.trim().length < 3 || beheer.bezig} @click=${() =>
            regel({ d: 'post', soort: f.soort, naam: f.naam, straat: f.straat, ll: f.ll as [number, number] }).then(
              (ok) => {
                if (ok) {
                  v.post = null;
                  v.filter = 'bij';
                  v.postzoek = '';
                  ververs();
                }
              },
            )}>Voeg toe</button></div></section>`
        : nothing
    }
    <label class="zoekveld">${ic.zoek}<span class="wis">Zoek een post</span><input type="search" autocomplete="off" placeholder="Zoek op naam, straat of plaats" .value=${live(v.postzoek)} @input=${(
      e: Event,
    ) => {
      v.postzoek = (e.target as HTMLInputElement).value;
      ververs();
    }} /></label>${segment(
      'Welke posten?',
      [
        ['alle', 'Allemaal'],
        ['bij', `Toegevoegd ${r.bij.length || ''}`],
        ['weg', `Verborgen ${r.weg.length || ''}`],
      ],
      v.filter,
      (x) => {
        v.filter = x;
      },
    )}
    <section class="vak">${l.slice(0, 60).map((p) => postrij(p, weg.has(p.id), bij.has(p.id)))}${l.length > 60 ? leeg(`Nog ${l.length - 60} posten. Zoek preciezer.`) : l.length ? nothing : leeg(v.filter === 'alle' && !q ? `Er staan ${n.post.length.toLocaleString('nl-NL')} posten in het spel. Typ een naam of plaats.` : v.filter === 'bij' && !q ? 'Je hebt nog geen posten toegevoegd.' : v.filter === 'weg' && !q ? 'Je hebt geen posten verborgen.' : 'Niets gevonden.')}</section><p class="klein">Een verborgen post kan niemand meer openen. Wie hem al had, houdt hem.</p>`;
}
const postrij = (p: Post, weg: boolean, bij: boolean): TemplateResult =>
  html`<div class="spelerrij"><div class="metstip"><i class="stip" style="background:${LAAG[p.soort].kleur}"></i><span><b>${p.naam}</b><small>${[p.straat, p.plaats].filter(Boolean).join(', ')}${bij ? '. Door jou toegevoegd' : ''}${weg ? '. Verborgen' : ''}</small></span></div><span></span><button class="knop" ?disabled=${beheer.bezig} @click=${() => regel({ d: 'verberg', id: p.id, weg: !weg })}>${weg ? 'Toon weer' : 'Verberg'}</button></div>`;

/* ---------- Prijzen ---------- */
const PCT: [string, string, string][] = [
    ['loon', 'Salaris per melding', '100% is standaard. Met 150% verdient iedereen anderhalf keer zoveel.'],
    ['lestijd', 'Duur van opleidingen', '100% is standaard. Met 50% is elke opleiding twee keer zo snel klaar.'],
    ['mis1', 'Prioriteit één ernaast', 'Zoveel salaris loopt een speler mis, bijvoorbeeld bij 2 in plaats van 1.'],
    ['mis2', 'Prioriteit twee ernaast', 'Bij 3 in plaats van 1, of andersom.'],
  ],
  BLIJFT =
    'Zoveel salaris blijft altijd over, hoeveel eenheden er ook te veel waren. Bij 0% kan een melding niets opleveren.',
  PROCENT = [...PCT.map(([k]) => k), 'blijft'];
const uitRegels = (r: Regels): Record<string, string> =>
  Object.fromEntries(
    [
      ...Object.entries(GEWOON.wagen).map(([k, b]) => [`w.${k}`, r.wagen[k as Rol] ?? b]),
      ...Object.entries(GEWOON.post).map(([k, b]) => [`p.${k}`, r.post[k as Postsoort] ?? b]),
      ...Object.entries(GEWOON.les).map(([k, b]) => [`l.${k}`, r.les[k as Spec] ?? b]),
      ...SPECS.map((s) => [`t.${s}`, r.lesMinuten?.[s] ?? 0]),
      ['lokaalPrijs', r.lokaalPrijs ?? LOKAALPRIJS],
      ['lokaalCapaciteit', r.lokaalCapaciteit ?? 5],
      ['schoolMaximum', r.schoolMaximum ?? 5],
      ['sollicitatieMinuten', r.sollicitatieMinuten ?? 180],
      ...DIENSTEN.map((d) => [`s.${d}`, r.schoolPrijs?.[d] ?? SCHOOLPRIJS]),
      ['mens', r.mens],
      ['loon', r.loon],
      ['lestijd', r.lestijd],
      ...DIENSTEN.map((d) => [`e.${d}`, (r.teveel ?? STANDAARDTEVEEL)[d]]),
      ['mis1', (r.mis ?? STANDAARDMIS)[0]],
      ['mis2', (r.mis ?? STANDAARDMIS)[1]],
      ['blijft', r.blijft ?? STANDAARDBLIJFT],
    ].map(([k, b]) => [k, String(b)]),
  );
const GEWONE = {
    lokaalPrijs: LOKAALPRIJS,
    lokaalCapaciteit: 5,
    schoolMaximum: 5,
    sollicitatieMinuten: 180,
    mens: 1000,
    loon: 100,
    lestijd: 100,
    mis1: STANDAARDMIS[0],
    mis2: STANDAARDMIS[1],
    blijft: STANDAARDBLIJFT,
  } as Record<string, number>,
  gewoonVan = (k: string): number =>
    k.startsWith('w.')
      ? GEWOON.wagen[k.slice(2) as Rol]
      : k.startsWith('p.')
        ? GEWOON.post[k.slice(2) as Postsoort]
        : k.startsWith('l.')
          ? GEWOON.les[k.slice(2) as Spec]
          : k.startsWith('t.')
            ? 0
            : k.startsWith('e.')
              ? STANDAARDTEVEEL[k.slice(2) as Dienst]
              : k.startsWith('s.')
                ? SCHOOLPRIJS
                : GEWONE[k];
/** Prijzen en het algemene salaris staan op twee tabbladen, maar worden samen bewaard. */
function prijzen(loon = false): TemplateResult {
  const p = (v.prijs ??= uitRegels(beheer.regels)),
    nu = uitRegels(beheer.regels),
    anders = Object.keys(p).filter((k) => p[k] !== nu[k]).length,
    deel = (b: string) =>
      Object.fromEntries(
        Object.entries(p)
          .filter(([k]) => k.startsWith(b))
          .map(([k, x]) => [k.slice(2), x]),
      );
  const veld = (k: string, naam: string, uitleg = '') =>
    html`<label class="prijsveld ${p[k] !== nu[k] ? 'anders' : ''}"><span>${naam}<small>${uitleg}${!['sollicitatieMinuten', 'lokaalCapaciteit', 'schoolMaximum'].includes(k) && !k.startsWith('t.') && Number(p[k]) !== gewoonVan(k) ? `${uitleg ? ' ' : ''}Standaard ${PROCENT.includes(k) ? `${gewoonVan(k)}%` : euro(gewoonVan(k))}` : ''}</small></span><input inputmode="numeric" autocomplete="off" .value=${live(p[k])} @input=${(
      e: Event,
    ) => {
      p[k] = (e.target as HTMLInputElement).value.replace(/[^\d]/g, '');
      ververs();
    }} /></label>`;
  const lesveld = (s: Spec): TemplateResult =>
    html`${veld(`l.${s}`, `Opleiding: ${klein(OPLEIDING[s].naam)}`)}${veld(`t.${s}`, 'Duur in minuten', `0 = standaard (${OPLEIDING[s].duur / 60} minuten). De algemene duurfactor blijft gelden.`)}`;
  const procent = (l: string[]): TemplateResult[] =>
    PCT.filter(([k]) => l.includes(k)).map(([k, naam, u]) => veld(k, `${naam}, in %`, u));
  const salaris =
    (): TemplateResult => html`<h2>Salaris en aftrek</h2>${melding()}<p class="in0">Een wijziging geldt meteen voor iedereen.</p><div class="vakken"><section class="vak"><h2>Salaris</h2>${procent(['loon', 'mis1', 'mis2'])}</section>
    <section class="vak"><h2>Te veel eenheden</h2><p class="in2">Komt er meer ter plaatse dan nodig is, dan gaat dit bedrag per extra eenheid van het salaris voor die melding af. Bij 0 kost het niets.</p>${DIENSTEN.map((d) => veld(`e.${d}`, `${DIENST[d]} te veel, per eenheid`))}${veld('blijft', 'Salaris dat minstens overblijft, in %', BLIJFT)}</section></div>`;
  const kosten =
    (): TemplateResult => html`<h2>Prijzen</h2>${melding()}<p class="in0">Een wijziging geldt meteen voor iedereen. Wat iemand al kocht, verandert niet.</p><div class="vakken"><section class="vak"><h2>Personeel en opleiding</h2>${veld('mens', 'Iemand aannemen', 'Met een specialisatie komt daar de prijs van de opleiding bij, keer 1,3.')}${procent(['lestijd'])}${veld('lokaalPrijs', 'Prijs extra leslokaal')}${veld('lokaalCapaciteit', 'Leerlingen per leslokaal')}${veld('schoolMaximum', 'Maximum leslokalen per centrum')}${veld('sollicitatieMinuten', 'Verversing specialistisch personeel, in minuten', 'Standaard 180 minuten. Basis blijft altijd beschikbaar.')}</section>
    ${DIENSTEN.map((d) => html`<section class="vak"><h2 class="d ${d}">${DIENST[d]}</h2>${veld(`s.${d}`, 'Aankoopprijs opleidingscentrum')}${(Object.keys(POSTSOORT) as Postsoort[]).filter((s) => POSTSOORT[s].d === d).map((s) => veld(`p.${s}`, POSTSOORT[s].naam))}${(Object.keys(WAGEN) as Rol[]).filter((r) => ROLDIENST[r] === d).map((r) => veld(`w.${r}`, ROL[r]))}${SPECS.filter((s) => OPLEIDING[s].d === d && !OPLEIDING[s].alle).map(lesveld)}</section>`)}
    <section class="vak"><h2>Voor alle diensten</h2>${SPECS.filter((s) => OPLEIDING[s].alle).map(lesveld)}</section></div>`;
  return html`${loon ? salaris() : kosten()}
    <div class="bewaarbalk"><button class="knop groen groot" ?disabled=${!anders || beheer.bezig} @click=${() =>
      regel({
        d: 'prijzen',
        wagen: deel('w.'),
        post: deel('p.'),
        les: deel('l.'),
        lesMinuten: deel('t.'),
        schoolPrijs: deel('s.'),
        teveel: deel('e.'),
        lokaalPrijs: p.lokaalPrijs,
        lokaalCapaciteit: p.lokaalCapaciteit,
        schoolMaximum: p.schoolMaximum,
        sollicitatieMinuten: p.sollicitatieMinuten,
        mens: p.mens,
        loon: p.loon,
        lestijd: p.lestijd,
        mis1: p.mis1,
        mis2: p.mis2,
        blijft: p.blijft,
      }).then((ok) => {
        if (ok) v.prijs = null;
        scrollTo({ top: 0 });
        ververs();
      })}>${anders ? `Bewaar ${anders} ${anders === 1 ? 'wijziging' : 'wijzigingen'}` : 'Niets gewijzigd'}</button>${
      anders
        ? html`<button class="knop" @click=${klik(() => {
            v.prijs = null;
          })}>Maak ongedaan</button>`
        : html`<button class="knop" ?disabled=${Object.keys(p).every((k) => Number(p[k]) === gewoonVan(k))} @click=${klik(
            () => {
              v.prijs = Object.fromEntries(Object.keys(p).map((k) => [k, String(gewoonVan(k))]));
            },
          )}>Zet alles op standaard</button>`
    }</div>`;
}

/* ---------- Begin van een speler ---------- */
const uitBegin = (r: Regels): Record<string, string> => {
  const b = r.begin ?? STANDAARDBEGIN;
  return {
    start: String(r.start),
    wagens: String(b.wagens),
    po: String(b.mensen.po),
    br: String(b.mensen.br),
    am: String(b.mensen.am),
    posten: String(b.posten),
    drone: b.drone ? '1' : '',
    welkom: b.welkom,
    ...Object.fromEntries((Object.keys(WAGEN) as Rol[]).map((k) => [`v.${k}`, String(b.vanaf[k] ?? 0)])),
    ...Object.fromEntries(WAGENSOORTEN.map((w) => [`g.${w}`, (b.gratis?.[w] ?? standaardGratis(w)) ? '1' : ''])),
  };
};
/** Welke voertuigen een speler gratis mag kiezen, per dienst. */
function gratiskeuze(p: Record<string, string>, nu: Record<string, string>): TemplateResult {
  const naam = (w: Wagensoortnaam): string => (isUitvoering(w) ? UITVOERING[w].naam : ROL[w]),
    eigen = (w: Wagensoortnaam): Eigen | undefined =>
      isUitvoering(w) ? eigenVan({ rol: UITVOERING[w].rol, type: w }) : undefined,
    dienst = (w: Wagensoortnaam): Dienst => ROLDIENST[isUitvoering(w) ? UITVOERING[w].rol : w],
    vakken: [string, string, Wagensoortnaam[]][] = [
      ...DIENSTEN.map((d): [string, string, Wagensoortnaam[]] => [
        d,
        DIENST[d],
        WAGENSOORTEN.filter((w) => dienst(w) === d && !eigen(w)),
      ]),
      ...EIGENEN.map((e): [string, string, Wagensoortnaam[]] => [
        e,
        EIGEN[e].naam,
        WAGENSOORTEN.filter((w) => eigen(w) === e),
      ]),
    ];
  return html`<section class="vak"><h2>Welke voertuigen mogen gratis?<span>${WAGENSOORTEN.filter((w) => p[`g.${w}`]).length} van ${WAGENSOORTEN.length}</span></h2><p class="in2">Wat uit staat, moet een speler kopen. Dit geldt ook voor gratis voertuigen die iemand nog te goed heeft.</p>${vakken.map(
    ([d, titel, l]) => {
      const alles = l.every((w) => p[`g.${w}`]);
      return html`<div class="gratisvak"><div class="gratiskop"><h3 class="d ${d}">${titel}</h3><button class="knop" aria-label="${titel}: zet alles ${alles ? 'uit' : 'aan'}" @click=${klik(
        () => {
          for (const w of l) p[`g.${w}`] = alles ? '' : '1';
        },
      )}>${alles ? 'Alles uit' : 'Alles aan'}</button></div><div class="gratislijst">${l.map(
        (w) =>
          html`<label class="vink ${p[`g.${w}`] !== nu[`g.${w}`] ? 'anders' : ''}"><input type="checkbox" .checked=${live(!!p[`g.${w}`])} @change=${klik(
            () => {
              p[`g.${w}`] = p[`g.${w}`] ? '' : '1';
            },
          )} /><span>${naam(w)}</span></label>`,
      )}</div></div>`;
    },
  )}</section>`;
}
function begin(): TemplateResult {
  const nu = uitBegin(beheer.regels),
    gewoon = uitBegin(STANDAARDREGELS),
    p = (v.begin ??= { ...nu }),
    anders = Object.keys(p).filter((k) => p[k] !== nu[k]).length;
  const veld = (k: string, naam: string, uitleg = '') =>
    html`<label class="prijsveld ${p[k] !== nu[k] ? 'anders' : ''}"><span>${naam}<small>${uitleg}${p[k] !== gewoon[k] ? ` Standaard ${k === 'start' ? euro(Number(gewoon[k])) : gewoon[k]}.` : ''}</small></span><input inputmode="numeric" autocomplete="off" .value=${live(p[k])} @input=${(
      e: Event,
    ) => {
      p[k] = (e.target as HTMLInputElement).value.replace(/[^\d]/g, '');
      ververs();
    }} /></label>`;
  return html`<h2>Begin van een speler</h2>${melding()}<p class="in0">Dit krijgt iedereen die een nieuw korps begint. Wie al een korps heeft, houdt wat hij heeft.</p>
    <section class="vak"><h2>Wat krijgt een speler?</h2>${veld('start', 'Geld, in euro', 'Om zelf iets van te kopen.')}${veld('wagens', 'Gratis voertuigen', 'De speler kiest ze zelf uit wat hieronder aan staat.')}${veld('posten', 'Gratis extra posten', 'Bovenop het politiebureau, de kazerne en de ambulancepost die iedereen krijgt. Een helikopterbasis telt niet mee.')}<div class="blok"><label class="vink"><input type="checkbox" .checked=${live(!!p.drone)} @change=${klik(
      () => {
        p.drone = p.drone ? '' : '1';
      },
    )} /><span>Eigen drone<small>Hij vliegt pas als iemand de opleiding tot piloot heeft.</small></span></label></div></section>
    ${gratiskeuze(p, nu)}
    <section class="vak"><h2>Gratis mensen</h2>${DIENSTEN.map((d) => veld(d, DIENST[d], d === 'br' ? 'Een tankautospuit heeft vier mensen nodig.' : d === 'po' ? 'Een noodhulpauto heeft twee mensen nodig.' : 'Een ambulance heeft twee mensen nodig.'))}</section>
    <section class="vak"><h2>Wat mag een speler al?</h2><p class="in2">Vul in na hoeveel betaalde meldingen een voertuig vrijkomt. Bij 0 mag het meteen. Dit geldt voor iedereen, maar wie een voertuig al heeft, houdt het.</p>${(Object.keys(WAGEN) as Rol[]).map((r) => veld(`v.${r}`, ROL[r], DIENST[ROLDIENST[r]] + '.'))}</section>
    <section class="vak"><h2>Welkomstbericht</h2><div class="blok"><label class="naamveld">Dit staat klaar in een nieuw korps<textarea rows="3" maxlength="300" placeholder="Bijvoorbeeld: welkom! Begin rustig en vraag altijd eerst het adres." .value=${live(p.welkom)} @input=${(
      e: Event,
    ) => {
      p.welkom = (e.target as HTMLTextAreaElement).value;
      ververs();
    }}></textarea></label></div></section>
    <div class="bewaarbalk"><button class="knop groen groot" ?disabled=${!anders || beheer.bezig} @click=${() =>
      regel({
        d: 'begin',
        start: p.start,
        wagens: p.wagens,
        posten: p.posten,
        mensen: { po: p.po, br: p.br, am: p.am },
        drone: !!p.drone,
        welkom: p.welkom,
        gratis: Object.fromEntries(WAGENSOORTEN.map((w) => [w, !!p[`g.${w}`]])),
        vanaf: Object.fromEntries((Object.keys(WAGEN) as Rol[]).map((k) => [k, p[`v.${k}`]])),
      }).then((ok) => {
        if (ok) v.begin = null;
        scrollTo({ top: 0 });
        ververs();
      })}>${anders ? `Bewaar ${anders} ${anders === 1 ? 'wijziging' : 'wijzigingen'}` : 'Niets gewijzigd'}</button>${
      anders
        ? html`<button class="knop" @click=${klik(() => {
            v.begin = null;
          })}>Maak ongedaan</button>`
        : html`<button class="knop" ?disabled=${Object.keys(p).every((k) => p[k] === gewoon[k])} @click=${klik(() => {
            v.begin = { ...gewoon };
          })}>Zet alles op standaard</button>`
    }</div>`;
}

/* ---------- Drone ---------- */
const uitDrone = (r: Regels): Record<string, string> => {
  const d = r.drone ?? STANDAARDDRONE;
  return Object.fromEntries(
    [
      ...DRONESOORTEN.map((k) => [k, d.procent[k]]),
      ['minuut', d.minuut],
      ['eigen', d.eigen],
      ['regio', d.regio],
      ['prijs', d.prijs],
    ].map(([k, n]) => [k, String(n)]),
  );
};
function drone(): TemplateResult {
  const nu = uitDrone(beheer.regels),
    gewoon = uitDrone({ ...beheer.regels, drone: STANDAARDDRONE }),
    p = (v.drone ??= { ...nu }),
    was = (beheer.regels.drone ?? STANDAARDDRONE).aan,
    aan = v.droneAan ?? was,
    anders = Object.keys(p).filter((k) => p[k] !== nu[k]).length + Number(aan !== was);
  const veld = (k: string, naam: string, uitleg: string) =>
    html`<label class="prijsveld ${p[k] !== nu[k] ? 'anders' : ''}"><span>${naam}<small>${uitleg}${p[k] !== gewoon[k] ? ` Standaard ${gewoon[k]}.` : ''}</small></span><input inputmode="numeric" autocomplete="off" .value=${live(p[k])} @input=${(
      e: Event,
    ) => {
      p[k] = (e.target as HTMLInputElement).value.replace(/[^\d]/g, '');
      ververs();
    }} /></label>`;
  const UIT: Record<string, string> = {
    brand: 'Woningbrand, bedrijf, schuur, schoorsteen.',
    buiten: 'Natuurbrand, vreugdevuur, container.',
    zoek: 'Vermiste mensen en gevluchte verdachten.',
    weg: 'Aanrijding, kettingbotsing, gekantelde vrachtwagen.',
  };
  return html`<h2>Drone</h2>${melding()}<p class="in0">Kijkt niemand op tijd mee met de drone, dan doen de eenheden het zelf. Hier kies je hoeveel langer dat duurt. Een wijziging geldt vanaf het volgende incident.</p>
    <section class="vak"><h2>Extra tijd zonder hulp, in %</h2>${DRONESOORTEN.map((k) => veld(k, DRONESOORT[k], UIT[k]))}</section>
    <section class="vak"><h2>Tijden, in seconden</h2>${veld('minuut', 'Tijd om te reageren', 'Zo lang wachten de eenheden op een actie. Elke actie begint opnieuw.')}${veld('regio', 'Drone van de regio', 'Zo lang na de eerste eenheid is hij er.')}${veld('eigen', 'Eigen drone van een korps', 'Zo lang na de eerste eenheid is hij er.')}</section>
    <section class="vak"><h2>Kopen</h2>${veld('prijs', 'Prijs van een eigen drone, in euro', 'De opleiding tot piloot staat bij Prijzen, onder Politie.')}<div class="blok"><label class="vink"><input type="checkbox" .checked=${live(aan)} @change=${klik(
      () => {
        v.droneAan = !aan;
      },
    )} /><span>Drones vliegen<small>Zet je dit uit, dan komt er nergens een drone en duurt niets langer.</small></span></label></div></section>
    <div class="bewaarbalk"><button class="knop groen groot" ?disabled=${!anders || beheer.bezig} @click=${() =>
      regel({
        d: 'drone',
        aan,
        procent: Object.fromEntries(DRONESOORTEN.map((k) => [k, p[k]])),
        minuut: p.minuut,
        eigen: p.eigen,
        regio: p.regio,
        prijs: p.prijs,
      }).then((ok) => {
        if (ok) {
          v.drone = null;
          v.droneAan = null;
        }
        scrollTo({ top: 0 });
        ververs();
      })}>${anders ? `Bewaar ${anders} ${anders === 1 ? 'wijziging' : 'wijzigingen'}` : 'Niets gewijzigd'}</button>${
      anders
        ? html`<button class="knop" @click=${klik(() => {
            v.drone = null;
            v.droneAan = null;
          })}>Maak ongedaan</button>`
        : html`<button class="knop" ?disabled=${aan && Object.keys(p).every((k) => p[k] === gewoon[k])} @click=${klik(
            () => {
              v.drone = { ...gewoon };
              v.droneAan = true;
            },
          )}>Zet alles op standaard</button>`
    }</div>`;
}

/* ---------- Meldingen: wat ze opleveren en wat een speler moet doen ---------- */
function meldingenlijst(): TemplateResult {
  const alle = meldingenVan(),
    q = norm(v.mzoek.trim()),
    eigen = new Set((beheer.regels.eigen ?? []).map((e) => e.id)),
    l = alle.filter(
      (m) =>
        (!v.meigen || eigen.has(m.id)) &&
        (!v.mdienst || m.groep === v.mdienst) &&
        (!q || norm(`${m.naam} ${m.opening} ${m.eis.join(' ')}`).includes(q)),
    );
  return html`<div class="tabkop"><h2>Meldingen</h2><button class="knop groen" @click=${() => nieuweMelding()}>${ic.plus} Nieuwe melding</button></div>${melding()}<p class="in0">Alle ${alle.length} soorten meldingen. Het bedrag is met de prijzen en acties van nu. Bij een 7,5 krijgt een speler het gewone salaris, bij een 10 anderhalf keer zoveel. Onder een 3 krijgt hij niets.</p>
    <label class="zoekveld">${ic.zoek}<span class="wis">Zoek een melding</span><input type="search" autocomplete="off" placeholder="Zoek op naam of voorwaarde" .value=${live(v.mzoek)} @input=${(
      e: Event,
    ) => {
      v.mzoek = (e.target as HTMLInputElement).value;
      ververs();
    }} /></label>${segment(
      'Welke dienst?',
      [['', 'Alle'], ...ELKE.map((d) => [d, ELKENAAM[d]] as ['' | Elke, string])],
      v.mdienst,
      (x) => {
        v.mdienst = x;
      },
    )}${
      eigen.size
        ? html`<label class="vink"><input type="checkbox" .checked=${live(v.meigen)} @change=${klik(() => {
            v.meigen = !v.meigen;
          })} /><span>Alleen wat jij maakte of veranderde<small>${eigen.size} ${eigen.size === 1 ? 'melding' : 'meldingen'}</small></span></label>`
        : nothing
    }
    <section class="vak meldinglijst">${l.map((m) => html`<details><summary><span><b class="d ${m.groep}">${m.naam}</b>${m.uit && !eigen.has(m.id) ? html` <span class="kan dicht">Uit</span>` : merk(m.id)}<small>Prio ${m.prio}. ${m.opening}</small></span><strong>${euro(m.max)}<small>bij een ${m.top === 10 ? '10' : getal(m.top)}</small></strong></summary><div class="eisen"><h3>Nodig voor 100%</h3><ul>${m.eis.map((x) => html`<li>${x}</li>`)}</ul>${m.extra.length ? html`<h3>Helpt ook</h3><ul>${m.extra.map((x) => html`<li>${x}</li>`)}</ul>` : nothing}<p>${euro(m.vol)} bij een 7,5 en ${euro(m.krap)} bij een 5,5.</p>${m.id === 'achtervolging' ? nothing : html`<button class="knop" @click=${() => bewerk(m.id)}>Pas deze melding aan</button>`}</div></details>`)}${l.length ? nothing : leeg('Geen melding gevonden.')}</section>`;
}

/* ---------- Acties ---------- */
export const veldtijd = (t: number): string => {
  const d = new Date(t - new Date(t).getTimezoneOffset() * 60_000);
  return d.toISOString().slice(0, 16);
};
export const om = (dagen: number, uur: number, min = 0): number => {
  const d = new Date();
  d.setDate(d.getDate() + dagen);
  d.setHours(uur, min, 0, 0);
  return d.getTime();
};
const groot = () =>
  MELDINGEN.filter((m) => !m.rit && !m.geen)
    .map((m) => ({
      id: m.id,
      naam: m.titel ?? soort(m.soort[0]).naam,
      n: [...m.nodig, ...(m.later?.nodig ?? [])].reduce((a, x) => a + x.n, 0),
    }))
    .sort((a, b) => b.n - a.n || a.naam.localeCompare(b.naam));
function voorbeelden(): [string, () => void][] {
  const nu = Date.now(),
    dag = new Date().getDay(),
    wk = dag === 6 || dag === 0 || (dag === 5 && new Date().getHours() >= 18),
    zet =
      (soort_: Actiesoort, naam: string, van: number, tot: number, x = ACTIE[soort_].begin, m = '') =>
      () => {
        v.actie = { soort: soort_, naam, x: String(x), m, van: veldtijd(van), tot: veldtijd(tot) };
      },
    avond = om(0, 20) > nu ? 0 : 1;
  return [
    [
      'Dubbel salaris in het weekend',
      zet('salaris', 'Dubbel salaris', wk ? nu : om((5 - dag + 7) % 7, 18), om((7 - dag) % 7, 23, 59)),
    ],
    [
      'Vandaag 20% korting',
      zet('korting', 'Koopjesdag', nu, om(0, 23, 59) - nu > 3600_000 ? om(0, 23, 59) : om(1, 23, 59)),
    ],
    ['Opleidingen in de helft van de tijd', zet('opleiding', 'Snel opgeleid', nu, om(1, 23, 59))],
    [
      'Grote melding in de avond',
      zet('ramp', 'Alarm in het hele land', om(avond, 20), om(avond, 22), 200, groot()[0].id),
    ],
    ['€ 5.000 voor iedereen', zet('cadeau', 'Cadeau van de beheerder', nu, nu + 7 * 86400_000)],
  ];
}
const actierij = (a: Actie): TemplateResult => {
  const nu = Date.now();
  return html`<div class="spelerrij"><div><b>${a.naam}</b><small>${ACTIE[a.soort].naam}${a.soort === 'cadeau' ? `, ${euro(a.x)}` : `, ${a.x}%`}${
    a.m
      ? `, ${
          groot()
            .find((g) => g.id === a.m)
            ?.naam.toLowerCase() ?? ''
        }`
      : ''
  }. ${a.van > nu ? `Van ${datum(a.van)} tot ` : a.tot > nu ? 'Loopt tot ' : 'Was tot '}${datum(a.tot)}</small></div><span></span>${a.tot > nu ? html`<button class="knop ${v.zeker === a.id ? 'rood' : ''}" ?disabled=${beheer.bezig} @click=${eerst(a.id, () => void regel({ d: 'actieweg', id: a.id }))}>${v.zeker === a.id ? 'Zeker?' : a.van > nu ? 'Haal weg' : 'Stop'}</button>` : html`<span></span>`}</div>`;
};
function acties(): TemplateResult {
  const nu = Date.now(),
    l = beheer.regels.acties,
    groep = (t: string, x: Actie[]) =>
      x.length ? html`<section class="vak"><h2>${t}<span>${x.length}</span></h2>${x.map(actierij)}</section>` : nothing,
    f = v.actie,
    e = f && ACTIE[f.soort],
    veld = (k: 'naam' | 'x' | 'van' | 'tot', naam: string, soort_ = 'text') =>
      html`<label class="naamveld">${naam}<input type=${soort_} inputmode=${k === 'x' ? 'numeric' : nothing} maxlength="60" autocomplete="off" .value=${live(f![k])} @input=${(
        q: Event,
      ) => {
        f![k] = (q.target as HTMLInputElement).value;
        ververs();
      }} /></label>`;
  return html`<div class="tabkop"><h2>Acties</h2>${
    f
      ? html`<button class="knop" @click=${klik(() => {
          v.actie = null;
          beheer.fout = '';
        })}>Toch niet</button>`
      : nothing
  }</div>${melding()}
    ${
      f && e
        ? html`<section class="vak"><h2>Nieuwe actie</h2><div class="blok"><label class="naamveld">Wat voor actie?<select @change=${(
            q: Event,
          ) => {
            f.soort = (q.target as HTMLSelectElement).value as Actiesoort;
            f.x = String(ACTIE[f.soort].begin);
            f.m = f.soort === 'ramp' ? groot()[0].id : '';
            ververs();
          }}>${(Object.keys(ACTIE) as Actiesoort[]).map((s) => html`<option value=${s} ?selected=${s === f.soort}>${ACTIE[s].naam}</option>`)}</select></label>${veld('naam', 'Naam, spelers zien deze')}${veld('x', `Hoeveel: ${e.eenheid}, van ${e.min.toLocaleString('nl-NL')} tot ${e.max.toLocaleString('nl-NL')}`)}
      ${
        f.soort === 'ramp'
          ? html`<label class="naamveld">Welke melding?<select @change=${(q: Event) => {
              f.m = (q.target as HTMLSelectElement).value;
            }}>${groot().map((g) => html`<option value=${g.id} ?selected=${g.id === f.m}>${g.naam}, ${g.n} ${g.n === 1 ? 'eenheid' : 'eenheden'}</option>`)}</select></label><p class="klein">Iedereen krijgt hem één keer per dienst. Wie er niet genoeg voertuigen voor heeft, slaat hem over. Een kleinere melding bereikt dus meer spelers.</p>`
          : nothing
      }<div class="tweevak">${veld('van', 'Begint', 'datetime-local')}${veld('tot', 'Eindigt', 'datetime-local')}</div><button class="knop groen groot" ?disabled=${beheer.bezig} @click=${() =>
        regel({
          d: 'actie',
          actie: {
            soort: f.soort,
            naam: f.naam,
            x: Number(f.x),
            m: f.m,
            van: Math.max(new Date(f.van).getTime(), Date.now() - 60_000),
            tot: new Date(f.tot).getTime(),
          },
        }).then((ok) => {
          if (ok) {
            v.actie = null;
            ververs();
          }
        })}>Zet klaar</button></div></section>`
        : html`<section class="vak"><h2>Nieuwe actie</h2>${voorbeelden().map(
            ([t, zet]) =>
              html`<button class="doerij" @click=${klik(() => {
                zet();
                beheer.fout = beheer.goed = '';
              })}>${t}${ic.verder}</button>`,
          )}</section>`
    }
    ${groep(
      'Loopt nu',
      l.filter((a) => loopt(a, nu)),
    )}${groep(
      'Gepland',
      l.filter((a) => a.van > nu),
    )}${groep(
      'Voorbij',
      l
        .filter((a) => a.tot <= nu)
        .slice(-10)
        .reverse(),
    )}`;
}

/* ---------- Berichten, meldkamers en logboek ---------- */
function berichten(): TemplateResult {
  const b = beheer.regels.bericht,
    n = beheer.spelers.length;
  return html`<h2>Berichten en links</h2>${melding()}
    ${linkbeheer()}
    <section class="vak"><h2>Op het beginscherm</h2><div class="blok">${b && b.tot > Date.now() ? html`<p class="mededeling">${b.tekst}</p><p class="klein">Staat er tot ${datum(b.tot)}.</p><button class="knop links" ?disabled=${beheer.bezig} @click=${() => regel({ d: 'bericht', tekst: '', uren: 1 })}>Haal dit bericht weg</button>` : nothing}<label class="naamveld">${b && b.tot > Date.now() ? 'Vervang door' : 'Bericht voor alle spelers'}<textarea rows="3" maxlength="300" .value=${live(v.tekst)} @input=${(
      e: Event,
    ) => {
      v.tekst = (e.target as HTMLTextAreaElement).value;
      ververs();
    }}></textarea></label>${segment(
      'Hoe lang blijft het staan?',
      [
        [6, '6 uur'],
        [24, '1 dag'],
        [72, '3 dagen'],
        [168, '1 week'],
      ],
      v.uren,
      (x) => {
        v.uren = x;
      },
    )}<button class="knop groen groot" ?disabled=${!v.tekst.trim() || beheer.bezig} @click=${() =>
      regel({ d: 'bericht', tekst: v.tekst, uren: v.uren }).then((ok) => {
        if (ok) {
          v.tekst = '';
          ververs();
        }
      })}>Plaats bericht</button></div></section>
    <section class="vak"><h2>Meteen in beeld<span>${n} ${n === 1 ? 'speler' : 'spelers'} bezig</span></h2><form class="blok" @submit=${(
      e: Event,
    ) => {
      e.preventDefault();
      if (!v.direct.trim() || !n) return;
      stuurBericht('', v.direct);
      v.direct = '';
      beheer.fout = '';
      beheer.goed = `Bericht gestuurd aan ${n} ${n === 1 ? 'speler' : 'spelers'}.`;
      ververs();
    }}><label class="naamveld">Bericht voor iedereen die nu speelt<input maxlength="200" autocomplete="off" .value=${live(v.direct)} @input=${(
      e: Event,
    ) => {
      v.direct = (e.target as HTMLInputElement).value;
      ververs();
    }} /></label><button class="knop groen groot" ?disabled=${!v.direct.trim() || !n}>${n ? 'Stuur nu' : 'Er speelt nu niemand'}</button></form></section>`;
}
function logboek(): TemplateResult {
  return html`<h2>Logboek</h2>${melding()}<section class="vak"><h2>Wat er in het beheer is gedaan</h2>${beheer.log.map((l) => html`<div class="doerij"><span>${l.wat}<small>${datum(l.t)}${l.wie ? `, door ${l.wie}` : ''}${l.toestel ? `, op ${l.toestel}` : ''}</small></span></div>`)}${beheer.log.length ? nothing : leeg('Hier komt te staan wat je in het beheer doet.')}</section>`;
}
