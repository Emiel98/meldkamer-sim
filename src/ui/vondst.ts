import L from 'leaflet';
import { html, nothing, render, type TemplateResult } from 'lit-html';
import type { Korps, KorpsActie } from '../spel/korps';
import { regels } from '../spel/regels';
import { beloning, opKaart, opKaartVanaf, type Periode } from '../spel/seizoen';
import { haalAccount } from './account';
import { BEHEER } from './basis';
import { seizoenpenning } from './eretekens';
import { acc, vraag } from './inloggen';
import { ui, ververs } from './staat';

/** Wat er bij een seizoensactie op de kaart ligt. Alleen de server telt het erbij. */
let bezig = false,
  na = 0,
  wekker = 0;
const wek = (ms: number): void => {
  clearTimeout(wekker);
  wekker = window.setTimeout(ververs, Math.min(ms, 2 ** 31 - 1));
};
const ligt = (): Periode | null => {
  const k = acc.info?.korps,
    nu = Date.now();
  if (BEHEER || !k || bezig || nu < na) return null;
  const t = opKaartVanaf(k, regels(), nu);
  // De kaart van je korps tekent niet uit zichzelf opnieuw.
  if (t !== null && t > nu) wek(t - nu + 500);
  return opKaart(k, regels(), nu);
};
async function raap(p: Periode): Promise<void> {
  if (bezig) return;
  bezig = true;
  ververs();
  try {
    const a: KorpsActie = { d: 'raap' },
      { korps } = await vraag<{ korps: Korps }>('/api/account/korps', { actie: a }),
      klaar = !!korps.seizoen?.ere[p.sleutel];
    if (acc.info) acc.info.korps = korps;
    ui.vondst = { p, n: korps.seizoen?.n[p.sleutel] ?? 0 };
    clearTimeout(weg);
    weg = window.setTimeout(sluit, klaar ? 14_000 : 6000);
    if (klaar) void haalAccount();
  } catch {
    // Al gepakt in een ander venster, of even geen verbinding.
    na = Date.now() + 30_000;
    void haalAccount();
  }
  bezig = false;
  ververs();
}
let weg = 0;
const sluit = (): void => {
  ui.vondst = null;
  ververs();
};
/** Melding als je net iets van de kaart pakte. */
export function vondsttoast(): TemplateResult | typeof nothing {
  const v = ui.vondst,
    e = v && acc.info?.korps?.seizoen?.ere[v.p.sleutel];
  if (!v) return nothing;
  return html`<div class="toast" role="status">${seizoenpenning(v.p.s.beeld, true)}<div><b>${e ? `Alle ${v.p.s.ding} gevonden` : 'Gevonden!'}</b><br />${e ? `Je hebt het ereteken ${e.naam}${beloning(e) ? ` en je krijgt ${beloning(e)}` : ''}.` : `Je hebt nu ${v.n} van de ${v.p.s.doel} ${v.p.s.ding}.`}${e ? html`<br /><button @click=${sluit}>Sluit</button>` : nothing}</div></div>`;
}

/** Een plek in beeld waar geen knop of voertuig staat. `null` als er iets over de kaart heen ligt. */
function plekVrij(m: L.Map): L.LatLng | null {
  const el = m.getContainer(),
    r = el.getBoundingClientRect(),
    bezet = [...el.querySelectorAll('.leaflet-marker-icon')].map((x) => x.getBoundingClientRect());
  let best: L.LatLng | null = null,
    ver = 0;
  for (let i = 0; i < 24; i++) {
    const x = r.width * (0.14 + Math.random() * 0.72),
      y = r.height * (0.14 + Math.random() * 0.72),
      vrij = [-30, 30].every((d) => el.contains(document.elementFromPoint(r.left + x + d, r.top + y + d))),
      d = Math.min(200, ...bezet.map((b) => Math.hypot(b.left - r.left - x, b.top - r.top - y)));
    if (vrij && d > ver) {
      ver = d;
      best = m.containerPointToLatLng([x, y]);
    }
  }
  return best;
}
/** Het merk op één kaart. Het blijft liggen als je schuift, en verhuist pas als het lang uit beeld is. */
export class Vondstmerk {
  private merk: L.Marker | null = null;
  private sleutel = '';
  private gezien = 0;
  teken(m: L.Map): void {
    const p = ligt(),
      nu = Date.now();
    if (this.merk && m.getBounds().contains(this.merk.getLatLng())) this.gezien = nu;
    if (this.merk && (!p || p.sleutel !== this.sleutel || nu - this.gezien > 45_000)) {
      this.merk.remove();
      this.merk = null;
    }
    if (!p || this.merk) return;
    const ll = plekVrij(m);
    if (!ll) {
      wek(3000);
      return;
    }
    this.sleutel = p.sleutel;
    this.gezien = nu;
    const i = document.createElement('div');
    render(seizoenpenning(p.s.beeld, true), i);
    const naam = `Pak van de kaart: ${p.s.ding}`;
    this.merk = L.marker(ll, {
      icon: L.divIcon({ className: 'k-vondst', html: i, iconSize: [0, 0] }),
      title: naam,
      zIndexOffset: 800,
      bubblingMouseEvents: false,
    }).addTo(m);
    this.merk.on('click', () => void raap(p));
    this.merk.getElement()?.setAttribute('aria-label', naam);
  }
}
