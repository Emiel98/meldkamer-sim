import { html, nothing, svg, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { munten, prijsTekst, type Bestelling, type Beurs } from '../spel/munten';
import { acc, haalAccount, uitgezet, vraag } from './account';
import { ic } from './icons';
import { ACCOUNT, HOOFD, venster, ververs } from './staat';

/**
 * Betalen op de testsite. Staat er een testsleutel van Stripe klaar, dan gaat de speler naar de pagina van Stripe en terug.
 * Zo niet, dan spelen we het betalen hier na, in dezelfde stappen.
 * De banken zijn verzonnen en er staan geen logo's in: het mag nooit op een echte betaalpagina lijken.
 * Vraag hier ook nooit om een rekeningnummer, pincode of wachtwoord.
 */
const BANKEN = ['Proefbank', 'Bank Noord', 'Bank Zuid', 'Dijkbank', 'Molenbank', 'Polderbank'],
  STAPPEN = ['Bestelling', 'Bank', 'Goedkeuren', 'Klaar'];
type Stap = 'stripe' | 'bestel' | 'bank' | 'keur' | 'bezig' | 'klaar' | 'mis';
const NR: Record<Stap, number> = { stripe: 0, bestel: 0, bank: 1, keur: 2, bezig: 2, klaar: 3, mis: 3 };
let kassa: {
  b: Bestelling;
  /** ligt vast per bestelling, dus dezelfde betaling telt nooit twee keer */ ref: string;
  stap: Stap;
  bank: string;
  zoek: string;
  fout: string;
  saldo: number;
} | null = null;
let nieuweBeurs: (b: Beurs) => void = () => {};
export const opBeurs = (f: (b: Beurs) => void): void => {
  nieuweBeurs = f;
};
let code = { n: 0, d: '' };
export const kassaOpen = (): boolean => !!kassa || !!terug;
export function openKassa(b: Bestelling, stripe: boolean): void {
  kassa = { b, ref: crypto.randomUUID(), stap: stripe ? 'stripe' : 'bestel', bank: '', zoek: '', fout: '', saldo: 0 };
  ververs();
  if (!code.n && !stripe)
    void import('uqr').then(({ encode }) => {
      const q = encode('Dit is een proefbetaling. Er gaat geen echt geld af.', { ecc: 'M', border: 2 });
      code = {
        n: q.size,
        d: q.data.flatMap((rij, y) => rij.map((v, x) => (v ? `M${x} ${y}h1v1h-1z` : ''))).join(''),
      };
      ververs();
    });
}
async function keurGoed(): Promise<void> {
  const q = kassa;
  if (q?.stap !== 'keur') return;
  q.stap = 'bezig';
  ververs();
  try {
    // Een echte betaling duurt ook even.
    await new Promise((r) => setTimeout(r, 1200));
    const b = await vraag<Beurs>('/api/account/proefbetaling', { id: q.b.id, cent: q.b.cent, ref: q.ref });
    nieuweBeurs(b);
    q.saldo = b.saldo;
    await haalAccount();
    q.stap = 'klaar';
  } catch (e) {
    q.stap = 'mis';
    if (uitgezet(e)) kassa = null;
    else q.fout = e instanceof Error ? e.message : 'De betaling is mislukt.';
  }
  ververs();
}

/* ---------- Betalen bij Stripe ---------- */
interface Uitkomst extends Beurs {
  /** wat er net is geleverd */ klaar: string[];
  /** wat nog niet is betaald */ open: number;
}
let terug: { stand: 'bezig' | 'klaar' | 'wacht' | 'nee' | 'mis'; klaar: string[]; saldo: number; fout: string } | null =
    null,
  kijkt = false;
/** Opent de pagina van Stripe. De dienst wordt bewaard en gaat daarna verder. */
async function naarStripe(): Promise<void> {
  const q = kassa;
  if (q?.stap !== 'stripe' || kijkt) return;
  kijkt = true;
  q.fout = '';
  ververs();
  try {
    const { url } = await vraag<{ url: string }>('/api/account/bestel', { id: q.b.id, cent: q.b.cent, ref: q.ref });
    if (!url.startsWith('https://checkout.stripe.com/')) throw new Error('Dit lukt nu even niet.');
    location.assign(url);
    return;
  } catch (e) {
    kijkt = false;
    if (uitgezet(e)) kassa = null;
    else q.fout = e instanceof Error ? e.message : 'Dit lukt nu even niet.';
  }
  ververs();
}
const wacht = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
/** Vraagt de server of er is betaald. Dat gebeurt ook later nog, voor wie het spel sloot op de pagina van Stripe. */
export async function betaalNa(): Promise<Uitkomst | null> {
  const u = await vraag<Uitkomst>('/api/account/betaald', {});
  nieuweBeurs({ saldo: u.saldo, log: u.log });
  if (u.klaar.length) {
    await haalAccount();
    // Het scherm vraagt soms twee keer tegelijk na. Wie het antwoord krijgt, zet het in het venster dat er al staat.
    terug = Object.assign(terug ?? { fout: '' }, {
      stand: 'klaar' as const,
      klaar: [...(terug?.klaar ?? []), ...u.klaar],
      saldo: u.saldo,
    });
  }
  ververs();
  return u;
}
const isKlaar = (q: NonNullable<typeof terug>): boolean => q.stand === 'klaar';
/** Terug van Stripe. Bij een bank kan het even duren voordat de betaling er is, dus we vragen het een paar keer. */
async function kijkTerug(afgebroken: boolean): Promise<void> {
  kassa = null;
  const q = (terug = { stand: 'bezig', klaar: [], saldo: 0, fout: '' } as NonNullable<typeof terug>);
  ververs();
  try {
    for (let i = 0; i < (afgebroken ? 1 : 5); i++) {
      if (i) await wacht(2500);
      const u = await betaalNa();
      if (isKlaar(q) || !u?.open) break;
    }
    if (!isKlaar(q)) q.stand = afgebroken ? 'nee' : 'wacht';
  } catch (e) {
    if (uitgezet(e)) terug = null;
    if (!isKlaar(q)) {
      q.stand = 'mis';
      q.fout = e instanceof Error ? e.message : 'Dit lukt nu even niet.';
    }
  }
  ververs();
}
function terugvenster(q: NonNullable<typeof terug>): TemplateResult {
  const tot = acc.info?.premium?.tot,
    sluit = (): void => {
      if (q.stand !== 'bezig') terug = null;
    },
    tekst =
      q.stand === 'bezig'
        ? html`<p class="kassawacht" role="status">We kijken of je betaling er is</p>`
        : q.stand === 'klaar'
          ? html`<p class="goed" role="status">Betaald: ${q.klaar.join(', ')}. Je hebt nu ${munten(q.saldo)}${tot ? ` en premium tot en met ${datum(tot)}` : ''}.</p>`
          : q.stand === 'wacht'
            ? html`<p role="status">Je betaling is nog niet bevestigd. Zodra dat gebeurt, komt je bestelling vanzelf in het spel. Je hoeft hier niet op te wachten.</p>`
            : q.stand === 'nee'
              ? html`<p role="status">Je hebt niet betaald. Er is niets veranderd.</p>`
              : html`<p class="fout" role="alert">${q.fout} Heb je betaald, dan komt je bestelling later vanzelf in het spel.</p>`;
  return venster(
    'Proefbetaling',
    sluit,
    html`<p class="kassaproef">Dit is een proef. Er gaat geen echt geld af.</p>${tekst}<div class="kassaknop"><button class="knop groen" ?disabled=${q.stand === 'bezig'} @click=${() => {
      sluit();
      ververs();
    }}>Terug naar het spel</button></div>`,
  );
}
const datum = (t: number): string =>
  new Date(t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
if (HOOFD && ACCOUNT) {
  const b = new URLSearchParams(location.search).get('betaald');
  if (b) {
    history.replaceState(null, '', location.pathname);
    queueMicrotask(() => void kijkTerug(b !== 'ja'));
  }
  // Met de terugknop van de browser staat het oude scherm er weer, zonder de pagina opnieuw te laden.
  addEventListener('pageshow', (e) => {
    if (!e.persisted || !kijkt) return;
    kijkt = false;
    void kijkTerug(true);
  });
}
export function kassavenster(): TemplateResult | typeof nothing {
  if (terug) return terugvenster(terug);
  const q = kassa;
  if (!q) return nothing;
  const naar =
      (s: Stap, fout = '') =>
      (): void => {
        q.stap = s;
        q.fout = fout;
      },
    sluit = (): void => {
      if (q.stap !== 'bezig') kassa = null;
    },
    knop = (tekst: string, doe: () => void, soort = '', uit = false): TemplateResult =>
      html`<button class="knop ${soort}" ?disabled=${uit} @click=${() => {
        doe();
        ververs();
      }}>${tekst}</button>`,
    som = html`<dl class="creditsom"><div><dt>Je bestelt</dt><dd>${q.b.naam}</dd></div><div><dt>Aan</dt><dd>Meldkamer</dd></div><div class="over"><dt>Prijs</dt><dd>${prijsTekst(q.b.cent)}</dd></div></dl>`,
    tot = acc.info?.premium?.tot;
  const inhoud = (): TemplateResult => {
    switch (q.stap) {
      case 'stripe':
        return html`${som}<p>Je betaalt op de pagina van Stripe en komt daarna terug in het spel.</p>${q.fout ? html`<p class="fout" role="alert">${q.fout}</p>` : nothing}<div class="kassaknop">${knop('Annuleer', sluit, '', kijkt)}${knop(kijkt ? 'Stripe openen' : 'Naar betalen', () => void naarStripe(), 'groen', kijkt)}</div>`;
      case 'bestel':
        return html`${som}<div class="kassaknop">${knop('Annuleer', sluit)}${knop('Naar betalen', naar('bank'), 'groen')}</div>`;
      case 'bank': {
        const l = BANKEN.filter((x) => x.toLowerCase().includes(q.zoek.trim().toLowerCase()));
        return html`<div class="kassabank"><div class="kassaqr"><b>Scan met je bank-app</b>${code.n ? html`<svg viewBox="0 0 ${code.n} ${code.n}" role="img" aria-label="Voorbeeld van een QR-code">${svg`<path d=${code.d} />`}</svg>` : nothing}<strong>${prijsTekst(q.b.cent)}</strong><small>Dit is een voorbeeld. Scannen hoeft niet.</small>${knop(
          'Doe alsof ik scan',
          () => {
            q.bank = 'Proefbank';
            q.stap = 'keur';
          },
        )}</div><div class="kassalijst"><b>Kies je bank</b><label class="zoekbank">${ic.zoek}<input type="search" placeholder="Zoek je bank" aria-label="Zoek je bank" autocomplete="off" .value=${live(q.zoek)} @input=${(
          e: Event,
        ) => {
          q.zoek = (e.target as HTMLInputElement).value;
          ververs();
        }} /></label><div class="banken" role="radiogroup" aria-label="Bank">${l.map(
          (x) =>
            html`<button role="radio" aria-checked=${x === q.bank} @click=${() => {
              q.bank = x;
              ververs();
            }}><span>${x}</span><i></i></button>`,
        )}${l.length ? nothing : html`<p>Geen bank gevonden.</p>`}</div></div></div><div class="kassaknop">${knop('Terug', naar('bestel'))}${knop('Verder', naar('keur'), 'groen', !q.bank)}</div>`;
      }
      case 'keur':
        return html`<div class="bankapp"><b>${q.bank}</b><p>Wil je deze betaling goedkeuren?</p><strong>${prijsTekst(q.b.cent)}</strong><dl><div><dt>Aan</dt><dd>Meldkamer</dd></div><div><dt>Voor</dt><dd>${q.b.naam}</dd></div><div><dt>Van</dt><dd>Je proefrekening</dd></div></dl></div><div class="kassaknop">${knop('Weiger', naar('mis', 'Je hebt de betaling geweigerd.'))}${knop('Keur goed', () => void keurGoed(), 'groen')}</div><button class="koppeling storing" @click=${() => {
          naar('mis', 'Er ging iets mis bij de bank.')();
          ververs();
        }}>Speel een storing bij de bank na</button>`;
      case 'bezig':
        return html`<p class="kassawacht" role="status">${q.bank} verwerkt je betaling</p>`;
      case 'klaar':
        return html`${som}<p class="goed" role="status">Betaald. ${q.b.dagen ? (tot ? `Je hebt premium tot en met ${datum(tot)}.` : 'Je hebt nu premium.') : `Je hebt nu ${munten(q.saldo)}.`}</p><div class="kassaknop">${knop('Terug naar het spel', sluit, 'groen')}</div>`;
      default:
        return html`${som}<p class="fout" role="alert">${q.fout} Er is niets betaald.</p><div class="kassaknop">${knop('Sluit', sluit)}${knop('Probeer opnieuw', naar('bank'), 'groen')}</div>`;
    }
  };
  return venster(
    'Proefbetaling',
    sluit,
    html`${q.stap === 'stripe' ? nothing : html`<ol class="kassastap">${STAPPEN.map((x, i) => html`<li class=${i < NR[q.stap] ? 'af' : i === NR[q.stap] ? 'nu' : ''} aria-current=${i === NR[q.stap] ? 'step' : 'false'}>${x}</li>`)}</ol>`}<p class="kassaproef">Dit is een proef. Er gaat geen echt geld af.</p>${inhoud()}`,
  );
}
