import { wagensoort } from '../spel/route';
import { html, nothing, type TemplateResult } from 'lit-html';
import { donker, droneBij } from '../spel/drone';
import { vliegt, vast, type Eenheid } from '../spel/eenheden';
import { plekNaam } from '../spel/gebied';
import { gesprekNu, wachtrij, type Incident, type Spel } from '../spel/sim';
import { openDrone, opNeemNu } from './drone';
import type { RitBeeld } from './drone/rit';
import * as geluid from './geluid';
import { ic } from './icons';
import { routes } from './net';
import { heeft } from './premium';
import { oudeVersie } from './versie';
import { BEHEER, bewaarKeur, duurTekst, keur, mijnTaken, naarScherm, st, ui, ververs } from './staat';

/* Meerijden met een voertuig: de knop en het beeld over het hele scherm. Het 3D-deel laadt pas als iemand meerijdt. */
let open: { id: string; el: HTMLElement; beeld: RitBeeld | null } | null = null,
  laatst = -1,
  op = 0;
const RIJDT = new Set(['AR', 'NZ', 'VV', 'VR', 'TR', 'SB', 'AV']);
export const ritOpen = (): boolean => !!open;
export function sluitRit(): void {
  if (!open) return;
  const o = open;
  open = null;
  o.beeld?.stop();
  o.el.remove();
  document.documentElement.classList.remove('metdrone');
  ververs();
}
/** De tijd in het spel, vloeiend tussen twee stappen door. */
const tijd = (): number => {
  const s = st.s;
  if (!s) return 0;
  const nu = performance.now();
  if (s.tijd !== laatst) {
    laatst = s.tijd;
    op = nu;
  }
  return s.tijd + Math.min(1.2, (nu - op) / 1000);
};
const spoed = (x: Spel, e: Eenheid): boolean =>
  e.rit
    ? e.rit.prio === 1 && RIJDT.has(e.status)
    : e.status === 'AV' || (e.status === 'TP' && x.incidenten.find((i) => i.id === e.incident)?.prio === 1);
export const rijden = (x: Spel): Eenheid[] =>
  x.eenheden
    .filter((e) => e.rit && RIJDT.has(e.status) && e.status !== 'AV')
    .sort((a, b) => (a.rit!.prio ?? 9) - (b.rit!.prio ?? 9) || a.id.localeCompare(b.id));
const waar = (x: Spel, e: Eenheid): string => {
  const i = x.incidenten.find((q) => q.id === e.incident);
  return e.rit ? `naar ${plekNaam(e.rit.naar)}` : i?.plek ? `bij ${plekNaam(i.plek)}` : `bij ${plekNaam(e.plek)}`;
};
export function openRit(id: string): void {
  const s = st.s;
  if (!s || BEHEER || !heeft('rit')) return;
  if (open) sluitRit();
  const eerst = s.eenheden.find((e) => e.id === id);
  if (!eerst) return;
  geluid.start();
  ui.venster = '';
  for (const d of document.querySelectorAll<HTMLDialogElement>('dialog[open]')) d.close();
  const el = document.createElement('div');
  el.className = 'dronescherm ritscherm';
  el.tabIndex = -1;
  document.body.appendChild(el);
  document.documentElement.classList.add('metdrone');
  open = { id, el, beeld: null };
  const nu = (): Spel => st.s ?? s,
    een = (): Eenheid | undefined => nu().eenheden.find((e) => e.id === id),
    v = vast(id);
  const STAND: Record<string, string> = {
    AL: 'Rukt uit',
    TP: 'Ter plaatse',
    OP: 'Op de post',
    VR: 'Vrij',
    TR: 'Terug naar de post',
    SB: 'Op de voorpost',
    AZ: 'Bij het ziekenhuis',
    OV: 'Draagt over',
    UG: 'Wacht op een sein',
    AV: 'Volgt een auto',
    BD: 'Buiten dienst',
  };
  el.innerHTML = '<div class="dwacht"><strong>Het voertuig komt eraan</strong></div>';
  void import('./drone/rit')
    .then(async ({ openRit: maak, klaarzetten }) => {
      await klaarzetten([v]);
      if (open?.el !== el) return;
      el.textContent = '';
      const w = s.weer;
      open.beeld = maak(el, {
        id,
        rol: v.rol,
        type: v.type,
        routes,
        nacht: donker(s),
        nat: !w || w.regen <= 0.1 ? 0 : w.temp <= 1 ? 2 : 1,
        tijd,
        nu: () => {
          const e = een();
          if (!e) return null;
          const x = nu(),
            i = x.incidenten.find((q) => q.id === e.incident);
          return {
            ll: e.ll,
            rit: e.rit,
            prio: e.rit?.prio ?? (i?.status === 'open' ? i.prio : undefined),
            spoed: spoed(x, e),
            stand: STAND[e.status] ?? 'Onderweg',
            waar: waar(x, e),
            over: e.rit ? duurTekst(Math.max(0, Math.ceil(e.rit.begon + e.rit.duur - tijd()))) : '',
          };
        },
        anderen: () => {
          const x = nu();
          return x.eenheden
            .filter((e) => e.id !== id && (e.rit || e.status === 'TP' || e.status === 'AV'))
            .map((e) => ({
              id: e.id,
              rol: vast(e.id).rol,
              type: vast(e.id).type,
              ll: e.ll,
              hoek: e.hoek,
              spoed: spoed(x, e),
              rijdt: !!e.rit || e.status === 'AV',
            }));
        },
        keuze: () => {
          const x = nu(),
            l = rijden(x),
            e = een();
          return [...(e && !l.includes(e) ? [e] : []), ...l].map((q) => ({
            id: q.id,
            tekst: `${q.id}${q.rit?.prio ? `, prio ${q.rit.prio}` : ''}`,
          }));
        },
        wissel: (q) => openRit(q),
        dicht: sluitRit,
        drone: () => {
          const x = nu(),
            i = x.incidenten.find((q) => q.id === een()?.incident);
          return i && heeft('drone') && droneBij(x, i)
            ? () => {
                sluitRit();
                openDrone(i);
              }
            : null;
        },
        belt: () => {
          const b = mijnTaken(nu()).includes('bel') && !gesprekNu(nu(), st.ik) ? wachtrij(nu())[0] : undefined;
          return b
            ? {
                tekst: b.lijn === '112' ? '112 belt' : 'Er belt iemand',
                doe: () => {
                  sluitRit();
                  ui.korps = false;
                  opNeemNu(b.id);
                  if (b.lijn !== 'oms') naarScherm(1);
                },
              }
            : null;
        },
        geluid: (g) => geluid.rit(g && { ...g, soort: v.dienst, zwaar: wagensoort(v) === 'zwaar', heli: vliegt(v) }),
        stem: () => keur.ritgeluid && keur.geluid,
        zetGeluid: (aan) => {
          keur.ritgeluid = aan;
          if (aan) {
            keur.geluid = true;
            geluid.start();
            geluid.zet(true);
          }
          bewaarKeur();
        },
      });
      ververs();
    })
    .catch(async (e: unknown) => {
      console.warn('Meerijden', e);
      if (await oudeVersie('rit', id)) return;
      ui.fout = 'Het beeld kon niet laden. Ververs de pagina en probeer het nog eens.';
      sluitRit();
    });
}
/** Elke keer dat het spel het scherm bijwerkt. */
export function werkRitBij(x: Spel | null): void {
  if (!open) return;
  if (!x || x.afgelopen) {
    sluitRit();
    return;
  }
  open.beeld?.ververs();
}
/** Knop bij een eenheid. */
export const ritknopEen = (e: Eenheid): TemplateResult | typeof nothing =>
  BEHEER || !heeft('rit') || !(e.rit || e.status === 'AL' || e.status === 'TP')
    ? nothing
    : html`<button class="knop groen" @click=${() => openRit(e.id)}>${ic.wagen} ${e.rit ? 'Rijd mee' : 'Bekijk in 3D'}</button>`;
/** Knop bij een incident: het eerste voertuig dat onderweg is. */
export const ritknop = (x: Spel, i: Incident): TemplateResult | typeof nothing => {
  const e = BEHEER || !heeft('rit') ? undefined : rijden(x).find((q) => q.incident === i.id);
  return e ? html`<button class="knop" @click=${() => openRit(e.id)}>${ic.wagen} Rijd mee</button>` : nothing;
};
