import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import {
  geldtNog,
  nietGezien,
  vraagtNa,
  WAARTEKST,
  type Uitnodiging,
  type VriendActie,
  type Vriendbeeld,
} from '../spel/vrienden';
import { acc, uitgezet, vraag } from './account';
import { belOpen } from './bel';
import { ic } from './icons';
import { doeMee, openSamen, opPraat, stapOver } from './regie';
import { ACCOUNT, HOOFD, leidt, samen, st, ui, ververs } from './staat';
import { praatknop, praatKreeg, praatNieuw, praatSein, praatvak, toonPraat } from './vriendchat';

/** Vrienden: wie er is, verzoeken, en uitnodigen voor een dienst zonder code over te typen. */
const PAD = '/api/account/vrienden',
  f = {
    r: null as Vriendbeeld | null,
    op: -1e9,
    /** wanneer de lijst binnenkwam */ sinds: 0,
    /** uitnodigingen die al in de balk stonden */ gezien: new Set<string>(),
    naam: '',
    fout: '',
    goed: '',
    bezig: false,
    zeker: '',
    meer: false,
    /** net uitgenodigd, met wanneer */ gevraagd: {} as Record<string, number>,
    straks: '',
  };
/** Een nieuwe lijst. Staat er een uitnodiging in die je nog niet zag, dan komt die alsnog in de balk van je dienst. */
function kreeg(r: Vriendbeeld): void {
  const was = f.r;
  f.r = r;
  f.sinds = performance.now();
  // Is het verzoek of de uitnodiging er niet meer, dan hoort de balk ook weg.
  const b = ui.vriend;
  if (b?.wat === 'vraagt' && !r.in.some((q) => q.naam === b.van)) ui.vriend = null;
  if (b?.wat === 'nodigt' && !geldig().some((q) => q.naam === b.van)) ui.vriend = null;
  // Kwam het seintje niet aan, dan komt een nieuw verzoek hier alsnog in beeld.
  const erbij = was && r.in.find((q) => !was.in.some((o) => o.s === q.s));
  if (erbij && !ui.vriend) ui.vriend = { van: erbij.naam, wat: 'vraagt' };
  const x = nietGezien(geldig(), f.gezien);
  if (x && !ui.vriend) ui.vriend = { van: x.naam, wat: 'nodigt' };
  for (const q of geldig()) if (q.naam === ui.vriend?.van) f.gezien.add(`${q.s}:${q.t}`);
  praatKreeg(r);
}
export const vriendenNu = (): Vriendbeeld | null => f.r;
/** Een bericht sturen of een gesprek openen. Openen gaat op de achtergrond en houdt geen knoppen tegen. */
export async function praatActie(a: Extract<VriendActie, { d: 'zeg' | 'lees' }>): Promise<boolean> {
  if (a.d === 'zeg') return doe(a);
  try {
    kreeg(await vraag<Vriendbeeld>(PAD, a));
    ververs();
    return true;
  } catch (e) {
    uitgezet(e);
    return false;
  }
}
export async function haalVrienden(nu = false): Promise<void> {
  const kijktErnaar = ui.venster === 'samen' || (!st.s && ui.deel === 'samen');
  if (!ACCOUNT || (!nu && performance.now() - f.op < vraagtNa(!!st.s, kijktErnaar, belOpen()))) return;
  f.op = performance.now();
  try {
    kreeg(await vraag<Vriendbeeld>(PAD));
    ververs();
  } catch (e) {
    uitgezet(e);
  }
}
const kijk = (nu: boolean): void => {
  if (document.visibilityState === 'visible' && acc.info && !acc.vorm && !st.s?.les) void haalVrienden(nu);
};
/** Opent een gesprek vanaf een bericht op je telefoon. */
export function openUitPad(q: URLSearchParams): boolean {
  const s = q.get('open') === 'vriend' ? q.get('s') : null;
  if (s) toonPraat(s);
  return !!s;
}
if (HOOFD && ACCOUNT) {
  opPraat(praatSein);
  queueMicrotask(() => {
    if (openUitPad(new URLSearchParams(location.search))) history.replaceState(null, '', location.pathname);
  });
  setInterval(() => kijk(false), 5000);
  // Op de achtergrond mist een toestel het seintje. Kijk dus meteen als iemand terugkomt.
  document.addEventListener('visibilitychange', () => kijk(true));
}
async function doe(a: VriendActie, goed = ''): Promise<boolean> {
  if (f.bezig) return false;
  f.bezig = true;
  f.fout = f.goed = '';
  ververs();
  let ok = true;
  try {
    kreeg(await vraag<Vriendbeeld>(PAD, a));
    f.op = performance.now();
    f.goed = goed;
  } catch (e) {
    ok = false;
    if (!uitgezet(e)) f.fout = e instanceof Error ? e.message : 'Dit lukt nu even niet.';
  }
  f.bezig = false;
  ververs();
  return ok;
}
const geldig = (): Uitnodiging[] => (f.r ? geldtNog(f.r, performance.now() - f.sinds, samen.code) : []);
/** Hoe laat het nu op de server is. */
const nuDaar = (): number => (f.r?.nu ? f.r.nu + performance.now() - f.sinds : Date.now());
const mee = (x: Uitnodiging): void => {
  ui.vriend = null;
  void doe({ d: 'nodigweg', s: x.s }).then(() => {
    if (st.s) stapOver(x.code);
    else doeMee(x.code);
  });
};
const uitleg = (): TemplateResult =>
  html`${f.fout ? html`<p class="fout" role="alert">${f.fout}</p>` : nothing}${f.goed ? html`<p class="goed" role="status">${f.goed}</p>` : nothing}`;
let zekerKlok = 0;
const eerst = (k: string, g: () => void) => (): void => {
  if (f.zeker === k) {
    f.zeker = '';
    g();
  } else {
    f.zeker = k;
    clearTimeout(zekerKlok);
    zekerKlok = window.setTimeout(() => {
      f.zeker = '';
      ververs();
    }, 4000);
  }
  ververs();
};
const sinds = (t: number): string => {
  const m = Math.round((nuDaar() - t) / 60_000);
  return m < 60
    ? `${Math.max(1, m)} min geleden`
    : m < 1440
      ? `${Math.round(m / 60)} uur geleden`
      : m < 2880
        ? 'gisteren'
        : new Date(t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' });
};

/** Wat al in de balk staat, hoeft er niet nog een keer bij. */
const buitenBalk = (): Uitnodiging[] => geldig().filter((x) => ui.vriend?.wat !== 'nodigt' || ui.vriend.van !== x.naam);
/** Uitnodigingen om te spelen staan bovenaan het beginscherm, want die gelden maar even. Een verzoek om vrienden te worden hoort bij Samen. */
export function uitnodigingen(): TemplateResult | typeof nothing {
  void haalVrienden();
  return uitnodigingBijSamen();
}
/** Dezelfde uitnodigingen bij Samen, want daar staat ook het cijfer dat er iets wacht. */
export const uitnodigingBijSamen = (): TemplateResult | typeof nothing => {
  const l = buitenBalk();
  return l.length ? html`<div class="uitnodiging">${l.map(uitnodiging)}</div>` : nothing;
};
const uitnodiging = (x: ReturnType<typeof geldig>[number]): TemplateResult =>
  html`<div><b>${x.naam} nodigt je uit</b><small>${sinds(x.t)}</small><button class="knop groen" ?disabled=${f.bezig} @click=${() => mee(x)}>Doe mee</button><button class="knop" ?disabled=${f.bezig} @click=${() => void doe({ d: 'nodigweg', s: x.s })}>Niet nu</button></div>`;
/** Verzoeken en uitnodigingen die op je wachten. */
export const wachtend = (): number => (f.r?.in.length ?? 0) + geldig().length + praatNieuw();
/** Blok op het beginscherm. */
export function vriendenvak(): TemplateResult | typeof nothing {
  void haalVrienden();
  const r = f.r;
  if (!r) return nothing;
  const gesprek = praatvak(f.bezig, uitleg());
  if (gesprek) return gesprek;
  const hier = r.l.filter((x) => x.waar !== 'weg').length;
  return html`<section class="mee vrienden"><h2>Vrienden${r.l.length ? html`<span>${hier ? `${hier} aanwezig` : 'Niemand aanwezig'}</span>` : nothing}</h2>${uitleg()}
    ${r.in.map((x) => html`<div class="vriend verzoek"><div><b>${x.naam}</b><small>Wil vrienden worden</small></div><button class="knop groen" ?disabled=${f.bezig} @click=${() => void doe({ d: 'ja', s: x.s }, `${x.naam} is nu je vriend.`)}>Ja</button><button class="knop" ?disabled=${f.bezig} @click=${() => void doe({ d: 'nee', s: x.s })}>Nee</button><button class="knop dof ${f.zeker === `b${x.s}` ? 'rood' : ''}" ?disabled=${f.bezig} @click=${eerst(`b${x.s}`, () => void doe({ d: 'nee', s: x.s, blok: true }, `${x.naam} kan je niet meer vragen.`))}>${f.zeker === `b${x.s}` ? 'Zeker?' : 'Nooit meer'}</button></div>`)}
    ${r.l.map((x) => html`<div class="vriend"><i class="stip ${x.waar}" aria-hidden="true"></i><div><b>${x.naam}</b><small>${x.waar === 'weg' ? (x.op ? `Laatst gezien ${sinds(x.op)}` : 'Niet in het spel') : WAARTEKST[x.waar]}</small></div>${f.meer ? html`<button class="knop ${f.zeker === x.s ? 'rood' : ''}" ?disabled=${f.bezig} @click=${eerst(x.s, () => void doe({ d: 'weg', s: x.s }, `${x.naam} is geen vriend meer.`))}>${f.zeker === x.s ? 'Zeker?' : 'Haal weg'}</button>` : praatknop(x.s, x.naam)}</div>`)}
    ${r.uit.map((x) => html`<div class="vriend"><i class="stip weg" aria-hidden="true"></i><div><b>${x.naam}</b><small>Heeft nog niet geantwoord</small></div><button class="knop dof" ?disabled=${f.bezig} @click=${() => void doe({ d: 'weg', s: x.s })}>Trek in</button></div>`)}
    ${r.l.length + r.in.length + r.uit.length ? nothing : html`<p>Vraag iemand op zijn spelnaam. Zegt hij ja, dan zien jullie van elkaar wie er is, en nodig je hem met één tik uit.</p>`}
    <form class="zeg" @submit=${(e: Event) => {
      e.preventDefault();
      const n = f.naam.trim();
      if (n.length >= 3)
        void doe({ d: 'vraag', naam: n }).then((ok) => {
          if (!ok) return;
          f.naam = '';
          f.goed = f.r?.l.some((x) => x.naam.toLowerCase() === n.toLowerCase())
            ? `${n} is nu je vriend.`
            : `Je verzoek is naar ${n} gestuurd.`;
          ververs();
        });
    }}><label class="wis" for="vriend">Spelnaam van een vriend</label><input id="vriend" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="20" placeholder="Spelnaam" .value=${live(f.naam)} @input=${(
      e: Event,
    ) => {
      f.naam = (e.target as HTMLInputElement).value;
      f.fout = f.goed = '';
      ververs();
    }} /><button class="knop" ?disabled=${f.bezig || f.naam.trim().length < 3}>Vraag</button></form>
    <button class="knop dof links" aria-expanded=${f.meer} @click=${() => {
      f.meer = !f.meer;
      ververs();
    }}>${f.meer ? 'Klaar' : 'Beheer je vrienden'}</button>
    ${f.meer ? html`<div class="instel"><label class="vink"><input type="checkbox" .checked=${live(r.zien)} ?disabled=${f.bezig} @change=${() => void doe({ d: 'zet', zien: !r.zien })} /><span>Vrienden zien of ik er ben<small>Zet je dit uit, dan zien zij ook niet wanneer je er was</small></span></label><label class="vink"><input type="checkbox" .checked=${live(r.open)} ?disabled=${f.bezig} @change=${() => void doe({ d: 'zet', open: !r.open })} /><span>Anderen mogen mij vragen<small>Zet je dit uit, dan komt er geen nieuw verzoek binnen</small></span></label></div>${r.blok.map((x) => html`<div class="vriend"><div><b>${x.naam}</b><small>Kan je niet meer vragen</small></div><button class="knop dof" ?disabled=${f.bezig} @click=${() => void doe({ d: 'vrij', s: x.s })}>Sta weer toe</button></div>`)}` : nothing}</section>`;
}
/** In het venster Samen spelen: vrienden uitnodigen voor deze dienst. Loopt er nog geen gezamenlijke dienst, dan begint die vanzelf. */
const stuur = (s: string, naam: string): void => {
  void doe({ d: 'nodig', s, code: samen.code }).then((ok) => {
    if (ok) {
      f.gevraagd[s] = Date.now();
      f.goed = `${naam} krijgt je uitnodiging te zien.`;
      ververs();
    }
  });
};
export function nodigvak(): TemplateResult | typeof nothing {
  if (!ACCOUNT || st.rol === 'venster' || !leidt()) return nothing;
  void haalVrienden();
  const l = (f.r?.l ?? []).filter((x) => !samen.leden.some((q) => q.naam === x.naam));
  if (f.straks && samen.verbonden) {
    const x = l.find((q) => q.s === f.straks);
    f.straks = '';
    if (x) queueMicrotask(() => stuur(x.s, x.naam));
  }
  return html`<div class="ledenlijst vrienden"><h3>Nodig een vriend uit</h3>${uitleg()}${l.map((x) => {
    const al = Date.now() - (f.gevraagd[x.s] ?? 0) < 60_000;
    return html`<div class="vriend"><i class="stip ${x.waar}" aria-hidden="true"></i><div><b>${x.naam}</b><small>${WAARTEKST[x.waar]}</small></div><button class="knop ${x.waar === 'weg' ? '' : 'groen'}" ?disabled=${f.bezig || al || !!f.straks} @click=${() => {
      if (samen.verbonden) stuur(x.s, x.naam);
      else {
        f.straks = x.s;
        if (!samen.code) openSamen(false);
        ververs();
      }
    }}>${al ? 'Uitgenodigd' : f.straks === x.s ? 'Even wachten' : 'Nodig uit'}</button></div>`;
  })}${l.length ? nothing : html`<p class="klein">${f.r?.l.length ? 'Al je vrienden spelen al mee.' : 'Je hebt nog geen vrienden. Je voegt ze toe op het beginscherm, bij Samen.'}</p>`}</div>`;
}
/** Tijdens een dienst, in het venster Samen spelen: schrijven met een vriend. */
export function vriendchats(): TemplateResult | typeof nothing {
  if (!ACCOUNT || !HOOFD) return nothing;
  const r = f.r;
  if (!r?.l.length) return nothing;
  return (
    praatvak(f.bezig, uitleg()) ??
    html`<section class="mee vrienden"><h2>Chat met een vriend</h2>${r.l.map((x) => html`<div class="vriend"><i class="stip ${x.waar}" aria-hidden="true"></i><div><b>${x.naam}</b><small>${WAARTEKST[x.waar]}</small></div>${praatknop(x.s, x.naam)}</div>`)}</section>`
  );
}
const wegUit = (): string =>
  !st.s ? '' : samen.code && !samen.baas ? 'Je gaat dan weg uit deze dienst.' : 'Je eigen dienst wordt bewaard.';
/** Balk tijdens je dienst. Je eigen dienst wordt bewaard als je overstapt. */
export function vriendbalk(): TemplateResult | typeof nothing {
  const v = ui.vriend;
  if (!v) return nothing;
  const weg = (): void => {
      ui.vriend = null;
      ververs();
    },
    sluit = html`<button class="weg altijd" aria-label="Sluit bericht" @click=${weg}>${ic.sluit}</button>`;
  if (v.wat === 'link')
    return html`<div class="hint taak" role="status"><span>Je bent <b>uitgenodigd</b> om mee te spelen. ${wegUit()}</span><button class="nu" @click=${() => {
      ui.vriend = null;
      stapOver(v.code ?? '');
    }}>Doe mee</button>${sluit}</div>`;
  if (v.wat === 'ja')
    return html`<div class="hint taak" role="status"><span><b>${v.van}</b> is nu je vriend.</span>${sluit}</div>`;
  if (v.wat === 'vraagt') {
    const x = f.r?.in.find((q) => q.naam === v.van);
    return html`<div class="hint taak" role="status"><span><b>${v.van}</b> wil vrienden worden.</span>${
      x
        ? html`<button ?disabled=${f.bezig} @click=${() => {
            ui.vriend = null;
            void doe({ d: 'ja', s: x.s });
          }}>Ja</button>`
        : nothing
    }${sluit}</div>`;
  }
  if (v.wat === 'praat')
    return html`<div class="hint taak" role="status"><span><b>${v.van}</b> stuurde je een bericht.</span><button @click=${() => toonPraat(v.s ?? '')}>Lees</button>${sluit}</div>`;
  const x = geldig().find((q) => q.naam === v.van);
  return html`<div class="hint taak" role="status"><span><b>${v.van}</b> nodigt je uit om mee te spelen. ${wegUit()}</span>${x ? html`<button class="nu" ?disabled=${f.bezig} @click=${() => mee(x)}>Doe mee</button>` : nothing}${sluit}</div>`;
}
/** Dezelfde balk op het beginscherm. Hij blijft in beeld, op welk tabblad je ook bent. */
export const beginbalk = (): TemplateResult | typeof nothing =>
  ui.vriend && ui.vriend.wat !== 'link' ? html`<div class="beginbalk">${vriendbalk()}</div>` : nothing;
