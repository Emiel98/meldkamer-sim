import { html, nothing, svg, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { munten, prijsTekst, type Bestelling, type Beurs } from '../spel/munten';
import { acc, haalAccount, uitgezet, vraag } from './account';
import { ic } from './icons';
import { venster, ververs } from './staat';

/**
 * Betalen naspelen in dezelfde stappen als echt, alleen op de testsite.
 * De banken zijn verzonnen en er staan geen logo's in: het mag nooit op een echte betaalpagina lijken.
 * Vraag hier ook nooit om een rekeningnummer, pincode of wachtwoord.
 */
const BANKEN = ['Proefbank', 'Bank Noord', 'Bank Zuid', 'Dijkbank', 'Molenbank', 'Polderbank'],
  STAPPEN = ['Bestelling', 'Bank', 'Goedkeuren', 'Klaar'];
type Stap = 'bestel' | 'bank' | 'keur' | 'bezig' | 'klaar' | 'mis';
const NR: Record<Stap, number> = { bestel: 0, bank: 1, keur: 2, bezig: 2, klaar: 3, mis: 3 };
let kassa: {
  b: Bestelling;
  /** ligt vast per bestelling, dus dezelfde betaling telt nooit twee keer */ ref: string;
  stap: Stap;
  bank: string;
  zoek: string;
  fout: string;
  beurs: (b: Beurs) => void;
  saldo: number;
} | null = null;
let code = { n: 0, d: '' };
export const kassaOpen = (): boolean => !!kassa;
export function openKassa(b: Bestelling, beurs: (b: Beurs) => void): void {
  kassa = { b, ref: crypto.randomUUID(), stap: 'bestel', bank: '', zoek: '', fout: '', beurs, saldo: 0 };
  ververs();
  if (!code.n)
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
    q.beurs(b);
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
export function kassavenster(): TemplateResult | typeof nothing {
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
        return html`${som}<p class="goed" role="status">Betaald. ${q.b.dagen ? (tot ? `Je hebt premium tot en met ${new Date(tot).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' })}.` : 'Je hebt nu premium.') : `Je hebt nu ${munten(q.saldo)}.`}</p><div class="kassaknop">${knop('Terug naar het spel', sluit, 'groen')}</div>`;
      default:
        return html`${som}<p class="fout" role="alert">${q.fout} Er is niets betaald.</p><div class="kassaknop">${knop('Sluit', sluit)}${knop('Probeer opnieuw', naar('bank'), 'groen')}</div>`;
    }
  };
  return venster(
    'Proefbetaling',
    sluit,
    html`<ol class="kassastap">${STAPPEN.map((x, i) => html`<li class=${i < NR[q.stap] ? 'af' : i === NR[q.stap] ? 'nu' : ''} aria-current=${i === NR[q.stap] ? 'step' : 'false'}>${x}</li>`)}</ol><p class="kassaproef">Dit is een proef. Er gaat geen echt geld af.</p>${inhoud()}`,
  );
}
