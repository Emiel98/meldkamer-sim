import { html, nothing, type TemplateResult } from 'lit-html';
import {
  ARTIKELEN,
  artikelTekst,
  heleMunten,
  munten,
  prijsTekst,
  teKoop,
  type ArtikelId,
  type Beurs,
} from '../spel/munten';
import { regels } from '../spel/regels';
import { acc, haalAccount, uitgezet, vraag } from './account';
import { ic } from './icons';
import { ververs } from './staat';

/** Je munten: hoeveel je hebt, wat je ervoor kunt krijgen en waar ze bleven. */
const PAD = '/api/account/munten',
  f = {
    b: null as Beurs | null,
    op: 0,
    bezig: false,
    zeker: '' as ArtikelId | '',
    fout: '',
    goed: '',
    log: false,
  };
async function haal(): Promise<void> {
  if (performance.now() - f.op < 60_000 && f.op) return;
  f.op = performance.now();
  try {
    f.b = await vraag<Beurs>(PAD);
  } catch (e) {
    uitgezet(e);
  }
  ververs();
}
/** Er is iets veranderd, bijvoorbeeld omdat het beheer munten gaf. */
export const muntenOud = (): void => {
  f.op = 0;
};
async function koop(k: ArtikelId): Promise<void> {
  if (f.bezig) return;
  f.bezig = true;
  f.fout = f.goed = '';
  ververs();
  try {
    const r = await vraag<Beurs & { wat: string }>(PAD, { id: k, ref: crypto.randomUUID() });
    f.b = r;
    f.goed = `Gekocht: ${r.wat}.`;
    await haalAccount();
  } catch (e) {
    if (!uitgezet(e)) f.fout = e instanceof Error ? e.message : 'Dit lukt nu even niet.';
  }
  f.bezig = false;
  f.zeker = '';
  ververs();
}
const dag = (t: number): string =>
  new Date(t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', timeZone: 'Europe/Amsterdam' });
export function muntvak(): TemplateResult | typeof nothing {
  const r = heleMunten(regels().munten);
  if (!r.aan || !acc.info?.korps) return nothing;
  void haal();
  const s = f.b?.saldo ?? 0,
    l = ARTIKELEN.filter((k) => teKoop(r, k, !!regels().premium?.aan));
  return html`<section class="vak los2 muntvak"><h2>Munten<span>${f.b ? munten(s) : ''}</span></h2>${l.map((k) => {
    const x = r.artikel[k],
      mist = x.prijs - s,
      zeker = f.zeker === k;
    return html`<div class="muntrij"><span><b>${artikelTekst(k, x.n)}</b><small>${mist > 0 && f.b ? `Nog ${munten(mist)} nodig` : munten(x.prijs)}</small></span><button class="knop ${zeker ? 'groen' : ''}" ?disabled=${f.bezig || !f.b || mist > 0} @click=${() => {
      f.fout = f.goed = '';
      if (zeker) void koop(k);
      else {
        f.zeker = k;
        ververs();
      }
    }}>${zeker ? 'Zeker weten?' : 'Koop'}</button></div>`;
  })}${l.length ? nothing : html`<p class="in2">Er is nu niets te koop.</p>`}${f.fout ? html`<p class="fout" role="alert">${f.fout}</p>` : nothing}${f.goed ? html`<p class="goed" role="status">${f.goed}</p>` : nothing}<p class="in2 klein">${r.kopen ? `Munten kosten echt geld, vanaf ${prijsTekst(Math.min(...r.pakket.map((p) => p.cent)))}.` : 'Munten krijg je van de beheerder. Je kunt ze niet kopen.'}</p>${
    f.b?.log.length
      ? html`<button class="doerij" aria-expanded=${f.log} @click=${() => {
          f.log = !f.log;
          ververs();
        }}><span>Erbij en eraf</span>${ic.verder}</button>${f.log ? f.b.log.slice(0, 20).map((x) => html`<div class="doerij"><span>${x.wat}<small>${dag(x.t)}</small></span><em class=${x.b > 0 ? 'plus' : ''}>${x.b > 0 ? '+' : '−'}${Math.abs(x.b).toLocaleString('nl-NL')}</em></div>`) : nothing}`
      : nothing
  }</section>`;
}
