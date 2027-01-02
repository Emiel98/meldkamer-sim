import { html, nothing, type TemplateResult } from 'lit-html';
import {
  ARTIKELEN,
  artikelTekst,
  bestellijst,
  heleMunten,
  munten,
  naarWaarde,
  prijsTekst,
  teKoop,
  voordeel,
  type ArtikelId,
  type Beurs,
  type Muntregels,
} from '../spel/munten';
import { regels } from '../spel/regels';
import { acc, haalAccount, uitgezet, vraag } from './account';
import { ic } from './icons';
import { betaalNa, kassaOpen, kassavenster, opBeurs, openKassa } from './kassa';
import { venster, ververs } from './staat';

/** Je credits: hoeveel je hebt, wat je ervoor kunt krijgen en waar ze bleven. In de code heten ze munten. */
const PAD = '/api/account/munten',
  f = { b: null as Beurs | null, op: 0, goed: '', log: false, keus: '', proef: false, stripe: false };
/** De credits, als ze aanstaan. */
export const credits = (): Muntregels | null => {
  const r = heleMunten(regels().munten);
  return r.aan ? r : null;
};
async function haal(): Promise<void> {
  if (performance.now() - f.op < 60_000 && f.op) return;
  f.op = performance.now();
  try {
    const { proef, stripe, wacht, ...b } = await vraag<Beurs & { proef?: boolean; stripe?: boolean; wacht?: boolean }>(
      PAD,
    );
    f.b = b;
    f.proef = !!proef;
    f.stripe = !!stripe;
    if (wacht) void betaalNa();
  } catch (e) {
    uitgezet(e);
  }
  ververs();
}
/** Er is iets veranderd, bijvoorbeeld omdat het beheer credits gaf. */
export const muntenOud = (): void => {
  f.op = 0;
};

opBeurs((b) => {
  f.b = b;
});

/* ---------- Betalen ---------- */
interface Betaling {
  kop: string;
  /** wat je krijgt, in een korte zin */ tekst: string;
  /** hoogste prijs die je goedkeurt; nul is gratis */ prijs: number;
  /** wat er op de knop staat */ knop: string;
  ref: string;
  /** betaalt bij de server en geeft de nieuwe stand; `null` als er niets meer te betalen was */
  doe: (ref: string) => Promise<Beurs | null>;
}
let vraagt: (Betaling & { bezig: boolean; fout: string }) | null = null;
/** Vraagt altijd eerst of je het zeker weet. Het kenmerk ligt al vast, dus twee keer tikken kost nooit twee keer credits. */
export function vraagCredits(b: Omit<Betaling, 'ref'> & { ref?: string }): void {
  vraagt = { ref: crypto.randomUUID(), ...b, bezig: false, fout: '' };
  f.goed = '';
  muntenOud();
  void haal();
  ververs();
}
export const creditsOpen = (): boolean => !!vraagt || kassaOpen();
const dicht = (): void => {
  if (!vraagt?.bezig) vraagt = null;
};
async function betaal(): Promise<void> {
  const v = vraagt;
  if (!v || v.bezig) return;
  v.bezig = true;
  v.fout = '';
  ververs();
  try {
    const b = await v.doe(v.ref);
    if (b) f.b = b;
    vraagt = null;
  } catch (e) {
    v.bezig = false;
    if (uitgezet(e)) vraagt = null;
    else v.fout = e instanceof Error ? e.message : 'Dit lukt nu even niet.';
  }
  ververs();
}
export function creditvenster(): TemplateResult | typeof nothing {
  const v = vraagt;
  if (!v) return kassavenster();
  const s = f.b?.saldo,
    mist = s === undefined ? 0 : v.prijs - s;
  return venster(
    v.kop,
    dicht,
    html`<p>${v.tekst}</p>${v.prijs ? html`<dl class="creditsom"><div><dt>Prijs</dt><dd>${munten(v.prijs)}</dd></div><div><dt>Je hebt</dt><dd>${s === undefined ? '' : munten(s)}</dd></div><div class="over"><dt>${mist > 0 ? 'Je komt tekort' : 'Daarna heb je nog'}</dt><dd>${s === undefined ? '' : munten(Math.abs(mist))}</dd></div></dl>` : html`<p>Dit is voor jou gratis.</p>`}${v.fout ? html`<p class="fout" role="alert">${v.fout}</p>` : nothing}<div class="actierij los"><button class="knop" ?disabled=${v.bezig} @click=${() => {
      dicht();
      ververs();
    }}>Toch niet</button><button class="knop groen" ?disabled=${v.bezig || (v.prijs > 0 && (s === undefined || mist > 0))} @click=${() => void betaal()}>${v.knop}</button></div>`,
  );
}

/** Een knop met het bedrag. Hij blijft ook werken als je te weinig hebt: het venster zegt dan hoeveel je mist. */
export const creditknop = (prijs: number, wat: string, doe: () => void, uit = false): TemplateResult =>
  html`<button class="knop creditknop" ?disabled=${uit} aria-label="${wat} voor ${munten(prijs)}" title=${munten(prijs)} @click=${doe}>${ic.credit}${prijs.toLocaleString('nl-NL')}</button>`;
/** Je saldo bovenin, naast het geld van je korps. */
export function creditsaldo(naar: () => void): TemplateResult | typeof nothing {
  if (!credits() || !acc.info?.korps) return nothing;
  void haal();
  return html`<button class="geld credit" title="Naar je credits" aria-label="Je credits${f.b ? `: ${f.b.saldo}` : ''}" @click=${naar}>${ic.credit}<b>${f.b ? f.b.saldo.toLocaleString('nl-NL') : ''}</b></button>`;
}
const koop = (k: ArtikelId, r: Muntregels): void => {
  const { prijs, n } = r.artikel[k],
    wat = artikelTekst(k, n);
  vraagCredits({
    kop: 'Betalen met credits',
    tekst: `${wat}.`,
    prijs,
    knop: 'Koop',
    doe: async (ref) => {
      const b = await vraag<Beurs & { wat: string }>(PAD, { id: k, ref });
      f.goed = `Gekocht: ${b.wat}.`;
      void haalAccount();
      return b;
    },
  });
};
const dag = (t: number): string =>
  new Date(t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', timeZone: 'Europe/Amsterdam' });
/** Wat er aan credits bij kwam, voor in een bericht. */
export function erbij(k: 'bijWeek' | 'bijTrede', n: number): TemplateResult | typeof nothing {
  const v = credits()?.veld,
    x = v?.verdienAan ? v[k] * n : 0;
  return x ? html` <b class="plus">+${munten(x)}</b>` : nothing;
}
const zin = (l: string[]): string => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} en ${l[l.length - 1]}`);
/** Hoe je aan credits komt, in één zin. */
function verdienTekst(r: Muntregels): string {
  const v = r.veld,
    l = v.verdienAan
      ? [
          ...(v.bijWeek ? [`${v.bijWeek} voor elke weekopdracht`] : []),
          ...(v.bijTrede ? [`${v.bijTrede} voor elke nieuwe trede van je korps`] : []),
        ]
      : [];
  return l.length ? `Je krijgt ${zin(l)}.` : 'Credits krijg je van de beheerder.';
}
/** Kies een pakket credits of premium, met de prijs in echt geld. Zonder betaaldienst kun je alleen kijken, of op de testsite een betaling naspelen. */
export function bestelvak(): TemplateResult | typeof nothing {
  const r = credits();
  if (!r || !acc.info?.korps) return nothing;
  const l = bestellijst(r, !!regels().premium?.aan);
  if (!l.length) return nothing;
  const b = l.find((x) => x.id === f.keus) ?? l[Math.min(1, l.length - 1)],
    proef = f.proef && !!r.veld.proefAan;
  return html`<section class="vak los2 bestelvak"><h2>${l.some((x) => x.dagen) ? 'Credits en premium' : 'Credits'} bestellen</h2><p class="in2">${proef ? (f.stripe ? 'Dit is de testsite. Je betaalt met nepgeld op de pagina van Stripe.' : 'Dit is de testsite. Je speelt het betalen na, er gaat geen echt geld af.') : 'Kies wat je wilt bestellen.'}</p><div class="pakketten" role="radiogroup" aria-label="Pakket">${l.map(
    (x, i) =>
      html`<button role="radio" aria-checked=${x === b} @click=${() => {
        f.keus = x.id;
        ververs();
      }}><span class="pakketteken">${x.dagen ? ic.ster : ic.credit}</span><span><b>${x.naam}</b>${x.munten && voordeel(r.pakket, i) ? html`<small>${voordeel(r.pakket, i)}% extra</small>` : nothing}</span><em>${prijsTekst(x.cent)}</em></button>`,
  )}</div><div class="in2 bestel"><button class="knop groen groot" ?disabled=${!proef} @click=${() => {
    openKassa(b, f.stripe);
  }}>Bestel ${b.dagen ? 'premium' : b.naam} voor ${prijsTekst(b.cent)}</button>${proef ? nothing : html`<p>Bestellen kan nog niet. Je kunt hier vast zien wat het gaat kosten.</p>`}</div></section>`;
}
/** Nul is iets dat geen credits kostte, zoals premium voor geld. */
export const bijAf = (b: number): string => (b ? `${b > 0 ? '+' : '−'}${Math.abs(b).toLocaleString('nl-NL')}` : '');
export function muntvak(): TemplateResult | typeof nothing {
  const r = credits();
  if (!r || !acc.info?.korps) return nothing;
  void haal();
  const l = ARTIKELEN.filter((k) => !naarWaarde(k) && teKoop(r, k, !!regels().premium?.aan)),
    ook = [
      ...(r.artikel.voertuig.aan ? ['voertuigen'] : []),
      ...(r.artikel.post.aan ? ['posten'] : []),
      ...(r.veld.mensAan ? ['mensen met een opleiding'] : []),
    ];
  return html`<section class="vak los2 muntvak"><h2>Credits<span>${f.b ? munten(f.b.saldo) : ''}</span></h2><p class="in2">${verdienTekst(r)}${ook.length ? ` Je betaalt er ook ${zin(ook)} mee. Kijk daar bij de knop met ` : ''}${ook.length ? html`<span class="creditteken">${ic.credit}</span>.` : nothing}</p>${l.map(
    (k) =>
      html`<div class="muntrij"><span><b>${artikelTekst(k, r.artikel[k].n)}</b></span>${creditknop(r.artikel[k].prijs, artikelTekst(k, r.artikel[k].n), () => koop(k, r))}</div>`,
  )}${f.goed ? html`<p class="goed" role="status">${f.goed}</p>` : nothing}${
    f.b?.log.length
      ? html`<button class="doerij" aria-expanded=${f.log} @click=${() => {
          f.log = !f.log;
          ververs();
        }}><span>Erbij en eraf</span>${ic.verder}</button>${f.log ? f.b.log.slice(0, 20).map((x) => html`<div class="doerij"><span>${x.wat}<small>${dag(x.t)}</small></span><em class=${x.b > 0 ? 'plus' : ''}>${bijAf(x.b)}</em></div>`) : nothing}`
      : nothing
  }</section>`;
}
