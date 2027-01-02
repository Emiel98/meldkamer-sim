import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import type { SpelerInfo } from '../spel/account';
import {
  dagenOver,
  heeftPremium,
  PREMIUMDEEL,
  PREMIUMDELEN,
  TEMPI,
  volledig,
  type PremiumRegels,
} from '../spel/premium';
import { beheer, haalAccounts, mag, LATENLOS } from './beheer';
import { doe, eerst, klik, melding, openSpeler, regel, zeker } from './beheer-delen';
import { muntbeheer, muntengeven } from './beheer-munten';
import { ic } from './icons';
import { vraagServer } from './net';
import { segment, ververs } from './staat';

/** Premium in het beheer: wat erbij hoort, wie het heeft, en het geven aan één speler. Betalen zit er niet in. */
const dag = (t: number): string =>
    new Date(t).toLocaleDateString('nl-NL', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }),
  einde = (tot: number): string => (tot ? `Tot en met ${dag(tot)}` : 'Zonder einddatum'),
  twee = (n: number): string => String(n).padStart(2, '0');
let f: PremiumRegels | null = null;
LATENLOS.push(() => {
  f = null;
});
export function premium(): TemplateResult {
  const nu = volledig(beheer.regels.premium),
    w = (f ??= structuredClone(nu)),
    anders = JSON.stringify(w) !== JSON.stringify(nu),
    t = Date.now(),
    heeft = beheer.accounts
      .filter((a) => heeftPremium(a.premium, t))
      .sort((a, b) => (a.premium!.tot || Infinity) - (b.premium!.tot || Infinity)),
    was = beheer.accounts.filter((a) => a.premium && !heeftPremium(a.premium, t)),
    zonder = beheer.accounts.length - heeft.length;
  const rij = (a: SpelerInfo): TemplateResult =>
    html`<button class="spelerrij" @click=${() => openSpeler(a.sleutel)}><div><b>${a.naam}</b><small>${heeftPremium(a.premium, t) ? einde(a.premium!.tot) : `Liep tot en met ${dag(a.premium!.tot)}`}</small></div><span></span>${ic.verder}</button>`;
  return html`<h2>Premium en credits</h2>${melding()}<p class="in0">${nu.aan ? 'Het verschil staat aan. Wat hieronder is aangevinkt, is alleen voor spelers met premium.' : 'Het verschil staat uit. Iedereen heeft nu alles, ook zonder premium.'}</p>
    <section class="vak"><h2>Wat hoort bij premium?</h2><div class="blok">${segment<number>(
      'Verschil tussen gratis en premium',
      [
        [0, 'Uit, iedereen heeft alles'],
        [1, 'Aan'],
      ],
      w.aan ? 1 : 0,
      (x) => {
        w.aan = x === 1;
      },
    )}
      ${PREMIUMDELEN.map(
        (d) =>
          html`<label class="vink"><input type="checkbox" .checked=${live(w.deel[d])} @change=${klik(() => {
            w.deel[d] = !w.deel[d];
          })} /><span>${PREMIUMDEEL[d].naam}<small>${PREMIUMDEEL[d].uitleg}</small></span></label>`,
      )}
      ${
        w.deel.tempo
          ? segment<number>(
              'Hoogste snelheid zonder premium',
              TEMPI.map((x): [number, string] => [x, `${x}x`]),
              w.max,
              (x) => {
                w.max = x;
              },
            )
          : nothing
      }
      ${w.aan && !nu.aan && zonder > 0 ? html`<p class="hintje">${zonder === 1 ? 'Eén speler heeft' : `${zonder} spelers hebben`} nog geen premium en ${zonder === 1 ? 'raakt' : 'raken'} dit kwijt, ook in een dienst die nu loopt. Vertel het vooraf bij Berichten, of geef ${zonder === 1 ? 'die speler' : 'die spelers'} eerst premium.</p>` : nothing}
      <button class="knop groen groot" ?disabled=${!anders || beheer.bezig} @click=${() =>
        void regel({ d: 'premium', ...w }).then((ok) => {
          if (ok) {
            f = null;
            ververs();
          }
        })}>Bewaar</button></div></section>
    <section class="vak"><h2>Wie heeft premium?<span>${heeft.length}</span></h2>${heeft.map(rij)}${heeft.length ? nothing : html`<p class="leeg">Nog niemand. Je geeft het bij Spelers, op de pagina van een speler.</p>`}</section>
    ${was.length ? html`<section class="vak"><h2>Afgelopen<span>${was.length}</span></h2>${was.map(rij)}</section>` : nothing}
    <p class="klein">Speelt iemand samen, dan tellen de snelheid en de drone van wie de dienst begon. Meekijken kan daarna alleen wie zelf premium heeft.</p>${muntbeheer()}`;
}

/* ---------- Bij één speler ---------- */
type Keus = 'maand' | 'kwartaal' | 'jaar' | 'altijd' | 'zelf';
const g = { wie: '', keus: '' as Keus | '', dag: '' },
  KEUS: [Keus, string][] = [
    ['maand', '1 maand'],
    ['kwartaal', '3 maanden'],
    ['jaar', '1 jaar'],
    ['altijd', 'Zonder einde'],
    ['zelf', 'Kies een dag'],
  ];
/** Telt maanden erbij vanaf nu, of vanaf het einde als er al premium loopt. Valt de dag weg, dan wordt het de laatste van die maand. */
function plusMaanden(van: number, n: number): number {
  const d = new Date(van),
    dg = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  d.setDate(Math.min(dg, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  d.setHours(23, 59, 59, 0);
  return d.getTime();
}
export function premiumgeven(a: SpelerInfo): TemplateResult | typeof nothing {
  if (!mag('premium')) return nothing;
  if (g.wie !== a.sleutel) Object.assign(g, { wie: a.sleutel, keus: '', dag: '' });
  const nu = Date.now(),
    p = heeftPremium(a.premium, nu) ? a.premium : null,
    start = p?.tot || nu,
    eigen = /^\d{4}-\d\d-\d\d$/.test(g.dag) ? new Date(`${g.dag}T23:59:59`).getTime() : NaN;
  const tot =
      g.keus === 'altijd'
        ? 0
        : !g.keus || g.keus === 'zelf'
          ? eigen
          : plusMaanden(start, g.keus === 'maand' ? 1 : g.keus === 'kwartaal' ? 3 : 12),
    goed = tot === 0 || tot > nu,
    morgen = new Date(nu);
  const stuur = (t: number | null, klaar: string): void =>
    void doe(async () => {
      await vraagServer('/api/beheer/speler', { sleutel: a.sleutel, doe: 'premium', tot: t });
      await haalAccounts();
      Object.assign(g, { keus: '', dag: '' });
      return klaar;
    });
  return html`<section class="vak"><h2>Premium<span>${p ? einde(p.tot) : a.premium ? `Liep tot en met ${dag(a.premium.tot)}` : 'Geen'}</span></h2><div class="blok">${segment<
    Keus | ''
  >(p?.tot ? 'Hoe lang erbij?' : 'Hoe lang?', KEUS, g.keus, (x) => {
    g.keus = x;
  })}
    ${
      g.keus === 'zelf'
        ? html`<label class="naamveld">Laatste dag<input type="date" min="${morgen.getFullYear()}-${twee(morgen.getMonth() + 1)}-${twee(morgen.getDate())}" .value=${live(g.dag)} @input=${(
            e: Event,
          ) => {
            g.dag = (e.target as HTMLInputElement).value;
            ververs();
          }} /></label>`
        : nothing
    }
    <p>${p ? `Nu: ${p.tot ? `tot en met ${dag(p.tot)}, ${dagenOver(p.tot, nu)}` : 'zonder einde'}. ` : ''}${!g.keus ? (p ? 'Kies wat je wilt veranderen.' : 'Kies hoe lang.') : !goed ? 'Kies de laatste dag.' : tot ? `${p ? 'Wordt' : 'Loopt dan'} tot en met ${dag(tot)}.` : 'Loopt dan door tot jij het stopt.'} ${beheer.regels.premium?.aan ? '' : 'Het verschil staat nu nog uit, dus de speler merkt pas iets als je dat bij Premium aanzet.'}</p>
    <div class="opdrachten"><button class="knop groen" ?disabled=${beheer.bezig || !goed} @click=${() => stuur(tot, `${a.naam} heeft premium${tot ? ` tot en met ${dag(tot)}` : ', zonder einddatum'}.`)}>${p ? 'Verander' : 'Geef premium'}</button>${p ? html`<button class="knop ${zeker('pweg') ? 'rood' : ''}" ?disabled=${beheer.bezig} @click=${eerst('pweg', () => stuur(null, `${a.naam} heeft geen premium meer.`))}>${zeker('pweg') ? 'Zeker?' : 'Stop premium'}</button>` : nothing}</div></div></section>${muntengeven(a)}`;
}
