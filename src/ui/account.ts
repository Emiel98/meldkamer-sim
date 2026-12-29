import { html, nothing, type TemplateResult } from 'lit-html';
import {
  keurBoek,
  MAXBOEK,
  MINWACHTWOORD,
  samenvatting,
  voegSamen,
  welkeDienst,
  type AccountInfo,
  type Dienstcijfer,
} from '../spel/account';
import { STANDAARD } from '../spel/kamer';
import { zetRegels as zet_, type Regels } from '../spel/regels';
import { gebruikEigen } from '../spel/eigen';
import { klok, type Spel } from '../spel/sim';
import { muntenOud } from './munten';
import { premiumblok } from './premium';
import {
  ACCOUNT,
  BEWAAR,
  bewaarKeur,
  BOEK,
  getal,
  HOOFD,
  keur,
  lees,
  MERK,
  opKeur,
  schrijf,
  schrijfBij,
  st,
  venster,
  ververs,
  wisVan,
  zetLayout,
} from './staat';
import {
  acc,
  doe,
  dicht,
  Fout,
  inlogscherm,
  keurWw,
  knop,
  link,
  melding,
  oog,
  open,
  sleutel,
  SYNC,
  veld,
  vormIn,
  vraag,
  type Vorm,
} from './inloggen';
export { acc, inlogscherm, open, sleutel, vraag };
export interface Bewaarde extends Spel {
  code?: string;
  /** wie de samen-dienst leidt */ sid?: string;
  /** laatste versie die dit toestel kent */ basis?: number;
  /** begonnen zonder verbinding */ los?: boolean;
}

/* ---------- Gegevens gelijk houden ---------- */
const DEEL = [
  'layout',
  'hulp',
  'lengte',
  'vaart',
  'zorg',
  'kamer',
  'donker',
  'kleuren',
  'wagenkleur',
  'toetsen',
  'gehaald',
] as const;
const deelVan = (): Record<string, unknown> => Object.fromEntries(DEEL.map((k) => [k, keur[k]]));
export const mijnBoek = (): Dienstcijfer[] => keurBoek(lees(BOEK, { lijst: [] as Dienstcijfer[] }).lijst);
const vuil = (): boolean => lees(SYNC, { keur: false }).keur;
/** Zonder dienst gelden de meldingen van nu. In een dienst hoort de lijst bij de dienst zelf. */
const zetRegels = (r: Regels): void => {
  zet_(r);
  if (!st.s) gebruikEigen(r.eigen);
};
function neemOver(a: AccountInfo): void {
  acc.info = a;
  acc.storing = false;
  zetRegels(a.regels);
  if (a.keur && !vuil())
    for (const k of DEEL) {
      const v = a.keur[k];
      if (v !== null && typeof v === typeof keur[k]) Object.assign(keur, { [k]: v });
    }
  zetLayout();
  keur.niveau = a.niveau?.top ?? keur.niveau;
  keur.naam = a.naam;
  keur.sleutel = a.kamersleutel;
  bewaarKeur(true);
  schrijf('meldkamer-eigen', { lijst: a.kamers });
  schrijf(BOEK, { lijst: voegSamen(a.boek, mijnBoek()) });
}
/** Tijdens een dienst speelt de speler gewoon door; bij het volgende bezoek vraagt het spel om opnieuw in te loggen. */
/** Wie hier uitlogt, krijgt op dit toestel ook geen berichten meer. */
const stopPush = async (server: boolean): Promise<void> => {
  try {
    const s = await (await navigator.serviceWorker?.getRegistration('/'))?.pushManager?.getSubscription();
    if (!s) return;
    if (server)
      await vraag('/api/account/push', { weg: s.endpoint }).catch(() => {
        /* de bezorgdienst meldt het straks zelf */
      });
    await s.unsubscribe();
  } catch {
    /* geen berichten op dit toestel */
  }
};
const uitgelogd = (waarom = 'Je bent niet meer ingelogd. Log opnieuw in om verder te gaan met je account.'): void => {
  if (st.s) {
    acc.storing = true;
    return;
  }
  schrijfBij(MERK, null, '');
  try {
    sessionStorage.setItem('mk-bericht', waarom);
  } catch {
    /* dan zonder bericht */
  }
  void stopPush(false).finally(() => location.reload());
};
/** Is deze fout een verlopen login? Dan gaat de speler terug naar het inlogscherm. */
export const uitgezet = (e: unknown): boolean => {
  const u = e instanceof Fout && e.status === 401;
  if (u) uitgelogd();
  return u;
};
export async function haalAccount(): Promise<void> {
  try {
    const b = sessionStorage.getItem('mk-bericht');
    if (b) {
      acc.bericht = b;
      sessionStorage.removeItem('mk-bericht');
      ververs();
    }
  } catch {
    /* geen opslag */
  }
  if (!ACCOUNT) return;
  try {
    const a = await vraag<AccountInfo>('/api/account'),
      mist = mijnBoek().some((x) => !a.boek.some((y) => y.op === x.op));
    neemOver(a);
    if (vuil() || mist) await stuurKeur();
  } catch (e) {
    if (e instanceof Fout && (e.status === 401 || e.status === 403)) {
      uitgelogd(e.status === 403 ? e.message : undefined);
      return;
    }
    acc.storing = true;
  }
  ververs();
}
/** Prijzen, acties en mededelingen van de beheerder. Tijdens een dienst haalt het spel ze af en toe op. */
export async function ververRegels(ookKorps = false, v = 0): Promise<void> {
  if (!ACCOUNT) return;
  muntenOud();
  try {
    if (ookKorps) {
      const a = await vraag<AccountInfo>(`/api/account?v=${v}`);
      if (acc.info) {
        acc.info.korps = a.korps;
        acc.info.regels = a.regels;
        acc.info.waarschuwing = a.waarschuwing;
        acc.info.premium = a.premium;
      }
      zetRegels(a.regels);
    } else {
      const { regels } = await vraag<{ regels: Regels }>('/api/regels');
      if (acc.info) acc.info.regels = regels;
      zetRegels(regels);
    }
    ververs();
  } catch {
    /* volgende keer beter */
  }
}
let premiumOp = 0;
/** Haalt je einddatum opnieuw op zolang die op het scherm staat: de beheerder kan hem net veranderd hebben. */
export function ververPremium(): void {
  if (!ACCOUNT || !acc.info || Date.now() - premiumOp < 60_000) return;
  premiumOp = Date.now();
  void vraag<AccountInfo>('/api/account')
    .then((a) => {
      if (acc.info) acc.info.premium = a.premium;
      ververs();
    })
    .catch(() => {
      /* volgende keer beter */
    });
}
let keurKlok = 0;
async function stuurKeur(): Promise<void> {
  clearTimeout(keurKlok);
  if (!ACCOUNT) return;
  const stand = JSON.stringify(deelVan());
  try {
    await vraag('/api/account/bewaar', { keur: JSON.parse(stand), boek: mijnBoek() });
    if (stand === JSON.stringify(deelVan())) schrijf(SYNC, { keur: false });
    acc.storing = false;
  } catch (e) {
    if (e instanceof Fout && e.status === 401) uitgelogd();
    acc.storing = true;
  }
}
opKeur(() => {
  if (!ACCOUNT) return;
  schrijf(SYNC, { keur: true });
  clearTimeout(keurKlok);
  keurKlok = window.setTimeout(() => void stuurKeur(), 1500);
});
/** Een waarschuwing van het beheer blijft in beeld tot je zegt dat je hem las. */
export function waarschuwing(): TemplateResult | typeof nothing {
  const w = acc.info?.waarschuwing;
  if (!w) return nothing;
  const klaar = (): void => {
    if (!acc.info) return;
    acc.info.waarschuwing = null;
    ververs();
    void vraag('/api/account/gelezen', { t: w.t })
      .then(() => ververRegels(true))
      .catch(() => {
        /* dan komt hij de volgende keer terug */
      });
  };
  return venster(
    'Waarschuwing van de beheerder',
    klaar,
    html`<p class="waarsch">${w.tekst}</p><p class="klein">Gegeven op ${new Date(w.t).toLocaleString('nl-NL', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}. Houd je hieraan, anders kan je account tijdelijk dicht.</p><div class="actierij los"><button class="knop groen" @click=${klaar}>Ik heb dit gelezen</button></div>`,
  );
}
export function boek(x: Dienstcijfer): void {
  schrijf(BOEK, { lijst: [...mijnBoek(), x].slice(-MAXBOEK) });
  if (ACCOUNT) void stuurKeur();
}

/* ---------- De lopende dienst ---------- */
const pers = async (t: string): Promise<Uint8Array<ArrayBuffer>> =>
  new Uint8Array(
    await new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer(),
  );
const ontpers = async (b: ArrayBuffer): Promise<string> =>
  new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
let versie = 0,
  los = false,
  bezig = false,
  wacht: (() => Promise<void>) | null = null,
  dienstOp = -1e9,
  elders: () => void = () => {};
export const opElders = (f: () => void): void => {
  elders = f;
};
/** Zet de versie erbij, zodat we later weten of dit toestel nog de nieuwste stand heeft. */
export const metVersie = <T extends object>(s: T): T =>
  ACCOUNT ? { ...s, basis: versie, ...(los ? { los } : {}) } : s;
async function post(body: Uint8Array<ArrayBuffer> | null, kop: string): Promise<void> {
  const r = await fetch(`/api/account/dienst?basis=${versie}${kop}`, {
    method: 'POST',
    body,
    keepalive: !body || body.length < 60_000,
  }).catch(() => null);
  if (r?.ok) {
    versie = ((await r.json()) as { versie: number }).versie;
    if (acc.info) acc.info.versie = versie;
    los = false;
    acc.storing = false;
    return;
  }
  if (r?.status === 409) {
    if (los) {
      await neem(false).catch(() => null);
      dienstOp = -1e9;
      return;
    }
    elders();
    return;
  }
  if (r?.status === 401) {
    uitgelogd();
    return;
  }
  acc.storing = true;
}
/** Eén aanvraag tegelijk; de nieuwste stand wacht op zijn beurt. */
function beurt(f: () => Promise<void>): void {
  if (bezig) {
    wacht = f;
    return;
  }
  bezig = true;
  void f().finally(() => {
    bezig = false;
    const w = wacht;
    wacht = null;
    if (w) beurt(w);
  });
}
export function dienstNaarAccount(s: Bewaarde, nu = false): void {
  const t = performance.now();
  if (!ACCOUNT || (!nu && t - dienstOp < 20_000)) return;
  dienstOp = t;
  const tekst = JSON.stringify(s),
    kop = `&klok=${encodeURIComponent(klok(s, s.tijd, false))}&kamer=${encodeURIComponent((s.kamer ?? STANDAARD).naam)}&van=${keur.id}`;
  beurt(async () => post(await pers(tekst), kop));
}
export function dienstVanAccount(): void {
  if (!ACCOUNT) return;
  dienstOp = -1e9;
  if (acc.info) acc.info.dienst = null;
  beurt(() => post(null, ''));
}
async function neem(leeg: boolean): Promise<{ s: Bewaarde; van: string } | null> {
  const r = await fetch(`/api/account/neem?basis=${versie}${leeg ? '&leeg' : ''}`, {
    method: 'POST',
    signal: AbortSignal.timeout(8000),
  });
  if (r.status === 401) uitgelogd();
  if (!r.ok) throw new Fout(r.status, 'Je dienst kon niet worden opgehaald.');
  const b = await r.arrayBuffer();
  versie = Number(r.headers.get('x-versie'));
  los = false;
  if (acc.info) acc.info.versie = versie;
  if (!b.byteLength) return null;
  const s = JSON.parse(await ontpers(b)) as Bewaarde;
  if (s.versie !== 2) throw new Fout(400, 'Deze dienst is van een oudere versie van het spel.');
  return { s, van: r.headers.get('x-van') ?? '' };
}
const hierBewaard = (): Bewaarde | null => {
  const o = lees<Partial<Bewaarde>>(BEWAAR, {});
  return o.versie === 2 && !o.afgelopen ? (o as Bewaarde) : null;
};
/** De dienst die je kunt hervatten, van dit toestel of van een ander. */
export function hervatbaar(): { klok: string; elders: boolean } | null {
  const h = hierBewaard(),
    hier = h && { klok: klok(h, h.tijd, false), elders: false };
  if (!ACCOUNT || !acc.info) return hier;
  const w = welkeDienst(
    h && { basis: h.basis ?? 0, los: !!h.los },
    { versie: acc.info.versie, van: acc.info.dienst?.van ?? null },
    keur.id,
  );
  return w === 'hier' ? hier : w === 'server' ? { klok: acc.info.dienst!.klok, elders: true } : null;
}
export async function hervat(): Promise<Bewaarde | null> {
  const h = hierBewaard();
  if (!ACCOUNT) return h;
  const keus = hervatbaar();
  versie = keus?.elders ? 0 : (h?.basis ?? 0);
  los = false;
  try {
    const r = await neem(false);
    return r && !(h && r.van === keur.id) ? r.s : h;
  } catch (e) {
    if (keus?.elders || !h) throw e;
    los = true;
    return h;
  }
}
/** Een nieuwe dienst vervangt de oude, ook als die nog op een ander toestel loopt. */
export async function nieuweDienst(): Promise<void> {
  if (!ACCOUNT) return;
  versie = acc.info?.versie ?? 0;
  dienstOp = performance.now() - 12_000;
  try {
    await neem(true);
    if (acc.info) acc.info.dienst = null;
  } catch {
    los = true;
  }
}

/* ---------- Inloggen en account maken ---------- */
const beveilig = (e: Event): void => {
  e.preventDefault();
  void doe(async () => {
    const v = acc.vorm;
    if (!acc.ww) throw new Error('Vul je huidige wachtwoord in.');
    if (v === 'wachtwoord') keurWw(acc.nieuw, ACCOUNT);
    const k = await sleutel(ACCOUNT, acc.ww);
    if (v === 'wis') {
      await vraag('/api/account/wis', { sleutel: k });
      await stopPush(false);
      wisVan(ACCOUNT);
      schrijfBij(MERK, null, '');
      location.reload();
      return;
    }
    const r = await vraag<{ herstel?: string }>('/api/account/beveilig', {
      sleutel: k,
      ...(v === 'wachtwoord' ? { nieuw: await sleutel(ACCOUNT, acc.nieuw) } : {}),
    });
    acc.ww = acc.nieuw = '';
    if (r.herstel) {
      acc.herstel = r.herstel;
      acc.vorm = 'code';
    } else {
      acc.vorm = 'ik';
      acc.gelukt = 'Je wachtwoord is gewijzigd. Andere toestellen zijn uitgelogd.';
    }
  });
};
const logUit = (overal: boolean): void =>
  void doe(async () => {
    if (vuil()) await stuurKeur();
    await stopPush(true);
    await vraag('/api/account/uit', { overal });
    wisVan(ACCOUNT);
    schrijfBij(MERK, null, '');
    location.reload();
  });

/* ---------- Schermen ---------- */
export const accountvenster = (): TemplateResult | typeof nothing => {
  if (!acc.vorm) return nothing;
  const [t, x] = vorm(acc.vorm);
  return venster(t, dicht, x);
};
function vorm(v: Exclude<Vorm, ''>): [string, TemplateResult] {
  const terug = html`<button type="button" class="knop" @click=${() => open('ik')}>Terug</button>`;
  switch (v) {
    case 'in':
    case 'maak':
    case 'herstel':
    case 'code':
      return vormIn(v);
    case 'wachtwoord':
      return [
        'Wijzig je wachtwoord',
        html`<form class="account" @submit=${beveilig}><input class="wis" name="gebruiker" autocomplete="username" tabindex="-1" aria-hidden="true" .value=${ACCOUNT} readonly />${veld('Huidig wachtwoord', 'ww', 'current-password')}${veld('Nieuw wachtwoord', 'nieuw', 'new-password', `Minstens ${MINWACHTWOORD} tekens`)}${oog()}${melding()}<div class="opdrachten">${knop('Wijzig wachtwoord')}${terug}</div></form>`,
      ];
    case 'nieuwecode':
      return [
        'Nieuwe herstelcode',
        html`<form class="account" @submit=${beveilig}><p>Je oude herstelcode werkt daarna niet meer.</p>${veld('Wachtwoord', 'ww', 'current-password')}${oog()}${melding()}<div class="opdrachten">${knop('Maak een nieuwe code')}${terug}</div></form>`,
      ];
    case 'wis':
      return [
        'Verwijder je account',
        html`<form class="account" @submit=${beveilig}><p>Je korps, geld, cijfers, instellingen, lopende dienst en eigen meldkamers worden voorgoed verwijderd. Dit kan niet worden teruggedraaid.</p>${veld('Wachtwoord', 'ww', 'current-password')}${oog()}${melding()}<div class="opdrachten">${knop('Verwijder voorgoed', 'rood')}${terug}</div></form>`,
      ];
    default: {
      const s = samenvatting(mijnBoek());
      return [
        `Account van ${ACCOUNT}`,
        html`${melding()}${s.diensten ? html`<div class="stand"><div><b>${s.diensten}</b><small>${s.diensten === 1 ? 'dienst' : 'diensten'}</small></div><div><b>${s.meldingen}</b><small>${s.meldingen === 1 ? 'melding' : 'meldingen'}</small></div><div><b>${getal(s.gem)}</b><small>gemiddeld</small></div><div><b>${getal(s.beste)}</b><small>beste dienst</small></div></div>` : html`<p>Na je eerste dienst staan hier je cijfers.</p>`}
      ${pinblok()}${premiumblok()}<div class="lijstknoppen">${link('Wijzig wachtwoord', 'wachtwoord')}${link('Nieuwe herstelcode', 'nieuwecode')}<a class="knop" href="/meldkamers">Eigen meldkamers</a><button class="knop" ?disabled=${acc.bezig} @click=${() => logUit(false)}>Log uit</button><button class="knop" ?disabled=${acc.bezig} @click=${() => logUit(true)}>Log uit op alle toestellen</button>${link('Verwijder account', 'wis')}</div>`,
      ];
    }
  }
}
if (HOOFD)
  addEventListener('storage', (e) => {
    if (e.key === MERK && !st.s) location.reload();
  });
if (HOOFD)
  addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      if (ACCOUNT && vuil()) void stuurKeur();
    } else if (ACCOUNT && !st.s && !acc.vorm) void haalAccount();
  });
if (HOOFD)
  setInterval(() => {
    if (ACCOUNT && acc.info && !st.s && !acc.vorm && document.visibilityState === 'visible') void ververRegels(true);
  }, 60_000);
export const pinTekst = (p: string): string => p.replace(/^(\d{3})(\d{3})$/, '$1 $2');
/** De service-pin van deze speler, om een beheerder zichtbaar te laten meekijken. */
let pinZeker = false;
export function pinblok(): TemplateResult | typeof nothing {
  const p = acc.info?.pin;
  if (!p) return nothing;
  return html`<div class="pinblok"><div><small>Jouw service-pin</small><b class="pin">${pinTekst(p)}</b></div><p class="klein">Heb je hulp nodig, geef deze pin dan aan een beheerder. Hij kijkt dan met je mee en jij ziet dat. Elke pin werkt één keer; met een nieuwe pin stopt het meekijken. Een beheerder kan ook zonder pin meekijken, bijvoorbeeld bij misbruik. Dat zie je niet.</p><button class="knop ${pinZeker ? 'aan' : ''}" ?disabled=${acc.bezig} @click=${() => {
    if (!pinZeker) {
      pinZeker = true;
      setTimeout(() => {
        pinZeker = false;
        ververs();
      }, 4000);
      ververs();
      return;
    }
    pinZeker = false;
    void doe(async () => {
      const r = await vraag<{ pin: string }>('/api/account/pin', {});
      if (acc.info) acc.info.pin = r.pin;
      acc.gelukt = 'Je hebt een nieuwe service-pin. Wie met de oude meekeek, is gestopt.';
    });
  }}>${pinZeker ? 'Oude pin vervalt. Doorgaan?' : 'Maak een nieuwe pin'}</button></div>`;
}
/** Regel in de instellingen tijdens een dienst. */
export const accountregel = (): TemplateResult =>
  html`<p class="klein">${ACCOUNT ? (acc.storing ? 'Geen verbinding met je account. Je dienst staat wel op dit toestel.' : `Ingelogd als ${ACCOUNT}. Je dienst wordt steeds bewaard, ook voor je andere toestellen.`) : 'Je bent niet ingelogd.'}</p>`;
