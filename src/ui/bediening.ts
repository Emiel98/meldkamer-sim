import { html, nothing, render, svg, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import {
  BLADEN,
  keurKoppelcode,
  MAXGETYPT,
  rijen,
  type Beeldje,
  type Blad,
  type BladId,
  type Dek,
  type NaarPaneel,
  type Toets,
  type VanPaneel,
} from '../spel/toets';
import { Lijn } from './live';
import './bediening.css';

/** Het bedieningspaneel op een telefoon of tablet: een losse, kleine pagina zonder login. Hij toont wat de pc stuurt en stuurt terug welke knop je indrukt. */
const app = document.getElementById('app')!,
  KEUS = 'meldkamer-paneelkeus';
const D: Record<Beeldje | 'groot' | 'volg', string> = {
  bel: 'M6.500 3.500h3l1.500 4-2 1.500a11 11 0 0 0 6 6l1.500-2 4 1.500v3a2 2 0 0 1-2.200 2A17 17 0 0 1 4.500 5.700a2 2 0 0 1 2-2.200z',
  op: 'M3 14c5-4.500 13-4.500 18 0l-2 3-4-1.500v-2.500a12 12 0 0 0-6 0v2.500L5 17z',
  plek: 'M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',
  vraag: 'M9 9a3 3 0 1 1 4.500 2.600c-1 .6-1.500 1.200-1.500 2.400M12 17.500v.1',
  zeg: 'M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12h5',
  lijst: 'M4 6h16M4 12h16M4 18h10',
  plus: 'M12 5v14M5 12h14',
  pauze: 'M8 5v14M16 5v14',
  speel: 'M7 5v14l12-7z',
  kaart: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',
  wagen:
    'M2 16V8h12v8M14 11h4l3 3v2h-2M6.500 18.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM16.500 18.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  zorg: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
  alarm: 'M6 17V11a6 6 0 0 1 12 0v6M4 20h16M12 2v1.500M3 5l1.500 1.200M21 5l-1.500 1.200',
  ok: 'M5 12l5 5 9-10',
  porto: 'M8 8h8v13H8zM10 8V2M11 12h2M11 16h2',
  klok: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.500 2',
  oog: 'M2 12s3.500-6 10-6 10 6 10 6-3.500 6-10 6S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  geluid: 'M4 9.500v5h4l5 4v-13l-5 4zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11',
  stil: 'M4 9.500v5h4l5 4v-13l-5 4zM16.500 9.500l5 5M21.500 9.500l-5 5',
  terug: 'M20 12H5M11 6l-6 6 6 6',
  leeg: 'M6 6l12 12M18 6L6 18',
  verder: 'M9 5l7 7-7 7',
  gebouw: 'M4 21V5l9-2v18M13 9h7v12M2 21h20M7.500 8h2M7.500 12h2M7.500 16h2',
  mens: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 21c.5-4.500 3.500-7 7.500-7s7 2.500 7.500 7',
  mensen:
    'M9 11.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20a6.500 6.500 0 0 1 13 0M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500a6 6 0 0 1 3.500 5.500',
  adem: 'M3 12h4l2-6 4 12 2.500-6H21',
  hart: 'M12 20S4 15 4 9.500A4 4 0 0 1 12 8a4 4 0 0 1 8 1.500C20 15 12 20 12 20z',
  vuur: 'M12 3c1 4 5 5.500 5 10.500a5 5 0 0 1-10 0C7 11 8.500 10 9 8c1.200.6 2 1.500 2.200 2.800C12.500 9 12.600 6 12 3z',
  schild: 'M12 3l7 2.500V11c0 5-3 8-7 10-4-2-7-5-7-10V5.500zM9 11.500l2.200 2.200L15.200 9.500',
  zon: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M18.700 5.300l-1.400 1.400M6.700 17.300l-1.400 1.400',
  groot: 'M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5',
  volg: 'M4 12a8 8 0 0 1 14-5.300L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.300L4 15M4 20v-5h5',
};
const beeldje = (k: keyof typeof D): TemplateResult =>
  html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${svg`<path d=${D[k] ?? ''}/>`}</svg>`;

type Fase = 'zoekt' | 'los' | 'bezig' | 'aan' | 'elders' | 'dicht' | 'premium';
const p = {
  fase: 'zoekt' as Fase,
  pc: false,
  d: null as Dek | null,
  w: '',
  blad: 'meer' as BladId,
  hand: 0,
  volg: true,
  code: '',
  fout: '',
  druk: '',
  blokje: false,
  /** het typveld staat open; `wacht` is tot wanneer het op de pc mag wachten */ typ: null as null | {
    bij: string;
    t: string;
    wacht: number;
  },
};
let lijn: Lijn<NaarPaneel, VanPaneel> | null = null,
  keer = 0,
  /** keren achter elkaar geen verbinding */ mis = 0,
  poging = 0,
  wegOp = 0,
  drukKlok = 0,
  straks = 0;
try {
  p.volg = localStorage.getItem(KEUS) !== 'nee';
} catch {
  /* geen opslag */
}

async function verbind(): Promise<void> {
  const mijn = ++poging;
  lijn?.sluit();
  lijn = null;
  mis = 0;
  if (p.fase !== 'aan') p.fase = 'zoekt';
  teken();
  const r = await fetch('/api/paneel', { cache: 'no-store' })
    .then((x) => (x.ok ? (x.json() as Promise<{ gekoppeld: boolean }>) : null))
    .catch(() => null);
  if (mijn !== poging) return;
  if (r && !r.gekoppeld) {
    p.fase = 'los';
    p.d = null;
    p.pc = false;
    teken();
    return;
  }
  lijn = new Lijn<NaarPaneel, VanPaneel>(
    '/api/paneel',
    () => {
      p.fase = 'aan';
      mis = 0;
      if (keer++) void nieuweVersie();
      teken();
    },
    (d) => {
      if (d.t === 'pc') {
        p.pc = d.aan;
        if (!d.aan) p.d = null;
      }
      if (d.t === 'dek') {
        if (d.d && d.d.v !== 1) {
          location.reload();
          return;
        }
        p.pc = true;
        p.w = d.w ?? '';
        neem(d.d);
      }
      teken();
    },
    (code) => {
      p.pc = false;
      mis++;
      if (code === 4001) {
        p.fase = 'los';
        p.d = null;
      } else if (code === 4002) p.fase = 'elders';
      else if (code === 4006) p.fase = 'premium';
      else if (code >= 4000) p.fase = 'dicht';
      else p.fase = 'zoekt';
      teken();
    },
  );
}
/** Een nieuw beeld van de pc. Vraagt iets anders je aandacht, dan gaat het blad mee, tenzij je zelf net koos. */
function neem(d: Dek | null): void {
  const oud = p.d;
  p.d = d;
  p.druk = '';
  if (!d) return;
  // De pc bepaalt of er getypt wordt. Net na de tik weet hij het nog niet.
  const veld = d.b[p.blad].typ;
  if (veld) p.typ = { bij: veld, t: p.typ?.bij === veld ? p.typ.t : '', wacht: 0 };
  else if (p.typ && Date.now() > p.typ.wacht) p.typ = null;
  if (p.typ) return;
  if (oud && oud.nu === d.nu) return;
  clearTimeout(straks);
  if (d.nu === 'bel' && navigator.userActivation?.hasBeenActive)
    try {
      navigator.vibrate?.([200, 110, 200]);
    } catch {
      /* dan niet */
    }
  if (!p.volg && oud) return;
  const ga = (): void => {
    if (Date.now() - p.hand > 4000 || d.nu === 'bel' || d.nu === 'vraag') p.blad = d.nu;
    teken();
  };
  if (oud && d.nu === 'meer') straks = window.setTimeout(ga, 3000);
  else ga();
}
async function nieuweVersie(): Promise<void> {
  const mijn = /\/assets\/(paneel-[\w-]+\.js)/.exec(
    document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.src ?? '',
  )?.[1];
  if (!mijn) return;
  try {
    const r = await fetch('/paneel', { cache: 'no-store' }),
      v = r.ok ? /\/assets\/(paneel-[\w-]+\.js)/.exec(await r.text())?.[1] : '';
    if (v && v !== mijn && sessionStorage.getItem('paneelversie') !== v) {
      sessionStorage.setItem('paneelversie', v);
      location.reload();
    }
  } catch {
    /* straks weer */
  }
}
async function koppel(ruw: string): Promise<void> {
  const code = keurKoppelcode(ruw);
  if (!code) {
    p.fout = 'Een code heeft acht tekens.';
    teken();
    return;
  }
  p.fase = 'bezig';
  p.fout = '';
  teken();
  try {
    const r = await fetch('/api/paneel/koppel', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ code }),
      }),
      d = (await r.json().catch(() => ({}))) as { fout?: string };
    if (!r.ok) throw new Error(d.fout ?? 'Koppelen lukt nu niet.');
    p.code = '';
    void verbind();
  } catch (e) {
    p.fase = 'los';
    p.fout = e instanceof TypeError ? 'Er is geen verbinding. Probeer het nog eens.' : (e as Error).message;
    teken();
  }
}
async function ontkoppel(): Promise<void> {
  p.blokje = false;
  poging++;
  lijn?.sluit();
  lijn = null;
  await fetch('/api/paneel/weg', { method: 'POST' }).catch(() => null);
  p.fase = 'los';
  p.d = null;
  teken();
}

/* ---------- Wat je ziet ---------- */
const kies = (b: BladId) => (): void => {
  p.blad = b;
  p.hand = Date.now();
  p.typ = null;
  clearTimeout(straks);
  teken();
};
const drukop = (k: Toets) => (): void => {
  if (k.uit) return;
  try {
    navigator.vibrate?.(14);
  } catch {
    /* dan niet */
  }
  p.druk = k.id;
  clearTimeout(drukKlok);
  drukKlok = window.setTimeout(() => {
    p.druk = '';
    teken();
  }, 900);
  lijn?.stuur({ t: 'druk', id: k.id });
  if (k.typ) {
    p.hand = Date.now();
    // Meteen het veld in beeld, anders opent de telefoon het toetsenbord niet.
    p.typ = { bij: k.typ, t: '', wacht: Date.now() + 2500 };
    teken();
    document.getElementById('typ')?.focus();
    return;
  }
  p.typ = null;
  if (k.ga) {
    p.blad = k.ga;
    clearTimeout(straks);
  }
  teken();
};
let typKlok = 0;
/** Stuurt wat er getypt is, een tel nadat de vingers stilstaan. Zoeken doet de pc. */
const getypt = (e: Event): void => {
  if (!p.typ) return;
  p.typ.t = (e.target as HTMLInputElement).value;
  p.hand = Date.now();
  clearTimeout(typKlok);
  typKlok = window.setTimeout(() => {
    if (p.typ) lijn?.stuur({ t: 'typ', bij: p.typ.bij, tekst: p.typ.t.slice(0, MAXGETYPT) });
  }, 140);
};
const typveld = (b: Blad): TemplateResult =>
  html`<section class="beeld typ"><form @submit=${(e: Event) => {
    e.preventDefault();
    const eerste = b.typ ? b.l.find((k) => k.id.includes(':=')) : undefined;
    if (eerste) drukop(eerste)();
  }}><label for="typ">Typ de soort</label><input id="typ" type="text" maxlength=${MAXGETYPT} autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" .value=${live(p.typ!.t)} @input=${getypt} /></form><p aria-live="polite">${b.typ ? b.klein : 'Een tikfout maakt niet uit.'}</p></section>`;
const lengte = (t: string): string => {
  const w = Math.max(...t.split(/[\s-]/).map((x) => x.length));
  return w > 12 ? 'lang' : w > 9 || t.length > 18 ? 'half' : '';
};
const toets = (k: Toets): TemplateResult =>
  html`<button class="toets ${k.k ?? 'gewoon'} b${k.b ?? 1} h${k.h ?? 1} ${k.rij ? 'rij' : ''} ${lengte(k.t)} ${p.druk === k.id ? 'druk' : ''}" ?disabled=${!!k.uit} @click=${drukop(k)}><i class="lamp ${k.lamp ?? ''}"></i>${k.c ? html`<b class="teken">${k.c}</b>` : k.i ? beeldje(k.i) : nothing}<span>${k.t}</span>${k.s ? html`<small>${k.s}</small>` : nothing}</button>`;
const twee = (n: number): string => String(n).padStart(2, '0'),
  klok = (): string => {
    const d = new Date();
    return `${twee(d.getHours())}:${twee(d.getMinutes())}:${twee(d.getSeconds())}`;
  },
  duur = (t: number): string => {
    const s = Math.max(0, Math.floor((Date.now() - t) / 1000));
    return s >= 3600
      ? `${Math.floor(s / 3600)}:${twee(Math.floor(s / 60) % 60)}:${twee(s % 60)}`
      : `${Math.floor(s / 60)}:${twee(s % 60)}`;
  };
const wissel = (): void => {
  p.volg = !p.volg;
  try {
    localStorage.setItem(KEUS, p.volg ? 'ja' : 'nee');
  } catch {
    /* geen opslag */
  }
  if (p.volg && p.d) p.blad = p.d.nu;
  teken();
};
const vol = (): void => {
  void (
    document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen({ navigationUI: 'hide' })
  ).catch(() => {
    /* kan niet op dit toestel */
  });
};
function kop(): TemplateResult {
  const stand = p.fase !== 'aan' ? ['zoekt', 'Verbinden'] : p.pc ? ['aan', 'Gekoppeld'] : ['weg', 'Je pc is er niet'];
  return html`<header><button class="stand ${stand[0]}" aria-expanded=${p.blokje} @click=${() => {
    p.blokje = !p.blokje;
    teken();
  }}><i></i><span>${stand[1]}${stand[0] === 'aan' ? html`<span class="ruim"> met je pc</span>` : nothing}</span></button><button class="klein ${p.volg ? 'aan' : ''}" aria-pressed=${p.volg} aria-label="Wissel vanzelf van blad" title="Wissel vanzelf van blad" @click=${wissel}>${beeldje('volg')}</button>${document.fullscreenEnabled ? html`<button class="klein" aria-label="Volledig scherm" title="Volledig scherm" @click=${vol}>${beeldje('groot')}</button>` : nothing}<time>${klok()}</time></header>`;
}
const melding = (titel: string, tekst: string, onder: unknown = nothing): TemplateResult =>
  html`<main class="los"><section><h1>${titel}</h1><p>${tekst}</p>${onder}</section></main>`;
function scherm(): TemplateResult {
  if (p.fase === 'los' || p.fase === 'bezig')
    return html`<main class="los"><section><h1>Koppel met je pc</h1><p>Open Meldkamer op je pc en klik bovenin op het telefoontje. Scan de code die daar staat, of typ hem hier.</p><form @submit=${(
      e: Event,
    ) => {
      e.preventDefault();
      void koppel(p.code);
    }}><label for="code">Code van acht tekens</label><input id="code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="10" .value=${p.code} @input=${(
      e: Event,
    ) => {
      p.code = (e.target as HTMLInputElement).value;
    }} />${p.fout ? html`<p class="fout" role="alert">${p.fout}</p>` : nothing}<button class="toets groen" ?disabled=${p.fase === 'bezig'}>${p.fase === 'bezig' ? 'Even wachten' : 'Koppel'}</button></form></section></main>`;
  if (p.fase === 'elders')
    return melding(
      'Dit paneel staat ergens anders open',
      'Er is een ander tabblad op dit toestel.',
      html`<button class="toets groen" @click=${() => void verbind()}>Gebruik dit tabblad</button>`,
    );
  if (p.fase === 'premium')
    return melding(
      'Dit hoort bij premium',
      'Het bedieningspaneel werkt alleen met premium.',
      html`<button class="toets gewoon" @click=${() => void verbind()}>Probeer opnieuw</button>`,
    );
  if (p.fase === 'dicht') return melding('Dit account is geblokkeerd', 'Kijk op je pc voor meer uitleg.');
  const d = p.d,
    b = d?.b[p.blad],
    [titel, uitleg] = d
      ? ['', '']
      : p.fase !== 'aan'
        ? mis > 2
          ? [
              'Er komt geen verbinding',
              'Dit netwerk houdt hem misschien tegen. Probeer een ander wifi-netwerk, of mobiel internet.',
            ]
          : ['Verbinden', 'Dit duurt meestal maar even.']
        : !p.pc
          ? ['Open Meldkamer op je pc', 'Zodra het spel daar openstaat, komen je knoppen hier.']
          : p.w === 'geen'
            ? ['Begin een dienst op je pc', 'Dan komen je knoppen vanzelf in beeld.']
            : p.w === 'premium'
              ? ['Dit hoort bij premium', 'Het bedieningspaneel werkt alleen met premium.']
              : ['Wacht op je pc', 'De knoppen komen eraan.'];
  return html`<main class="paneel ${d && b ? '' : 'stil'} ${p.typ ? 'typt' : ''}">${kop()}${
    p.blokje
      ? html`<div class="blokje"><p>Dit toestel hoort bij je pc.</p><p>${slot && !slot.released ? 'Scherm blijft aan' : 'wakeLock' in navigator ? 'Scherm wakker houden wordt opnieuw geprobeerd.' : 'Deze browser ondersteunt automatisch wakker houden niet.'}</p><button class="toets rood" @click=${() => void ontkoppel()}>Ontkoppel</button><button class="toets gewoon" @click=${() => {
          p.blokje = false;
          teken();
        }}>Sluit</button></div>`
      : nothing
  }
    ${
      d && b
        ? html`${p.typ ? typveld(b) : html`<section class="beeld ${b.toon}" aria-live="polite"><div><span>${b.kop}</span>${b.sinds ? html`<b>${duur(b.sinds)}</b>` : nothing}</div><h1 class=${b.groot.length > 58 ? 'klein' : ''}>${b.groot}</h1>${b.klein ? html`<p>${b.klein}</p>` : nothing}</section>`}
      <div class="inclijst">${d.inc.length ? d.inc.map((k) => html`<button class="inc ${k.lamp ?? ''} ${k.k ?? ''}" @click=${drukop(k)}><b>${k.t}</b><small>${k.s}</small></button>`) : html`<p>Geen open incidenten</p>`}</div>
      <div class="vlak r${Math.max(3, rijen(b.l))}">${p.typ && !b.typ ? nothing : b.l.map(toets)}</div>
      <nav aria-label="Bladen">${BLADEN.map(([k, n]) => html`<button aria-current=${p.blad === k ? 'page' : 'false'} @click=${kies(k)}>${n}${d.tel[k] ? html`<em>${d.tel[k]}</em>` : nothing}</button>`)}</nav>`
        : html`<section class="leeg"><h1>${titel}</h1><p>${uitleg}</p></section>`
    }</main>`;
}
let ruim = false;
function teken(): void {
  if (!ruim) {
    ruim = true;
    app.textContent = '';
  }
  render(scherm(), app);
}

/* ---------- Het toestel ---------- */
let slot: WakeLockSentinel | null = null,
  wachtOpSlot = false,
  probeerNa = 0;
const wilWakker = (): boolean => !document.hidden && (p.fase === 'aan' || p.fase === 'zoekt');
async function wakker(): Promise<void> {
  if (!wilWakker()) {
    if (slot) {
      const oud = slot;
      slot = null;
      await oud.release().catch(() => undefined);
    }
    return;
  }
  if ((slot && !slot.released) || wachtOpSlot || !('wakeLock' in navigator) || Date.now() < probeerNa) return;
  wachtOpSlot = true;
  try {
    const nieuw = await navigator.wakeLock.request('screen');
    if (!wilWakker()) {
      await nieuw.release();
      return;
    }
    slot = nieuw;
    nieuw.addEventListener('release', () => {
      if (slot === nieuw) slot = null;
      probeerNa = Date.now() + 2000;
    });
  } catch {
    probeerNa = Date.now() + 10_000;
  } finally {
    wachtOpSlot = false;
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    wegOp = Date.now();
    void wakker();
    return;
  }
  probeerNa = 0;
  void wakker();
  if (lijn && p.fase !== 'los' && p.fase !== 'elders' && (!lijn.open || Date.now() - wegOp > 15_000)) void verbind();
});
addEventListener('pointerdown', () => void wakker(), { passive: true });
addEventListener('focus', () => {
  probeerNa = 0;
  void wakker();
});
addEventListener('pageshow', () => {
  probeerNa = 0;
  void wakker();
});
setInterval(() => {
  teken();
  void wakker();
}, 1000);
void wakker();
try {
  sessionStorage.removeItem('laadpoging');
} catch {
  /* mag niet, dan niet */
}
/** De code uit de QR staat achter het hekje. Zo gaat hij nooit naar de server mee in het adres. */
const uitQr = (): boolean => {
  const c = keurKoppelcode(location.hash.slice(1));
  if (location.hash) history.replaceState(null, '', location.pathname);
  if (c) void koppel(c);
  return !!c;
};
addEventListener('hashchange', uitQr);
if (!uitQr()) void verbind();
teken();
