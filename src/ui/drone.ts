import { html, nothing, type TemplateResult } from 'lit-html';
import { droneBij, dronesNu, droneRest, donker, type Drone } from '../spel/drone';
import { plus } from '../spel/regels';
import { vast } from '../spel/eenheden';
import { plek } from '../spel/gebied';
import { melding, wortel } from '../spel/meldingen';
import { eenheid, gesprekNu, wachtrij, type Incident, type Spel } from '../spel/sim';
import type { Beeld } from './drone/beeld';
import { ic } from './icons';
import { heeft } from './premium';
import { oudeVersie } from './versie';
import { BEHEER, duurTekst, mijnTaken, naarScherm, st, stuur, ui, ververs } from './staat';

/* De drone in het spel: de knop, de balk met de minuut, en het beeld over het hele scherm. Het 3D-deel laadt pas als iemand kijkt. */
let open: { zaak: string; incident: string; el: HTMLElement; beeld: Beeld | null } | null = null,
  neem: (id: string) => void = () => {};
/** Hoe een telefoontje wordt opgenomen, vanuit de regie. */
export const opNeem = (f: (id: string) => void): void => {
    neem = f;
  },
  opNeemNu = (id: string): void => neem(id);
export const droneOpen = (): boolean => !!open;
export function sluitDrone(): void {
  if (!open) return;
  const o = open;
  open = null;
  o.beeld?.stop();
  o.el.remove();
  document.documentElement.classList.remove('metdrone');
  ververs();
}
/** De drone hoort bij premium, de politiehelikopter alleen als het beheer dat zo instelt. */
const magZien = (d: Drone | undefined): d is Drone =>
  !!d && (d.heli ? !plus().heliPremium || heeft('drone') : heeft('drone'));
export function openDrone(i: Incident): void {
  const s = st.s;
  if (!s || BEHEER || !i.plek || open || !magZien(droneBij(s, i))) return;
  ui.venster = '';
  const zaak = i.zaak,
    id = i.id,
    z = s.zaken[zaak],
    p = plek(i.plek),
    heli = !!z.drone?.heli,
    kamer = s.kamer?.id,
    el = document.createElement('div');
  el.className = 'dronescherm';
  el.tabIndex = -1;
  document.body.appendChild(el);
  document.documentElement.classList.add('metdrone');
  open = { zaak, incident: id, el, beeld: null };
  const nu = (): Spel => st.s ?? s,
    inc = (): Incident | undefined => nu().incidenten.find((x) => x.id === id && x.status === 'open'),
    drone = () => (inc() ? nu().zaken[zaak]?.drone : undefined),
    er = () =>
      nu()
        .incidenten.filter((x) => x.zaak === zaak)
        .flatMap((x) => x.eenheden)
        .filter((e) => eenheid(nu(), e).status === 'TP' && !(heli && vast(e).rol === 'HEP'));
  let laatst = '';
  void import('./drone/beeld')
    .then(({ openBeeld }) => {
      if (open?.el !== el) return;
      open.beeld = openBeeld(el, {
        heli,
        m: wortel(melding(z.m)),
        waar: `${metLid(p.straat)} in ${p.plaats}`,
        nacht: donker(s),
        wind: s.weer?.wind ?? 12,
        adres: (wat) =>
          `/api/drone?plek=${encodeURIComponent(p.id)}&wat=${wat}${kamer && kamer !== 'gelderland' ? `&kamer=${encodeURIComponent(kamer)}` : ''}`,
        drone,
        rest: () => {
          const d = drone();
          return d ? droneRest(nu(), d) : 0;
        },
        tijd: () => nu().tijd,
        eenheid: () => (laatst = er()[0] ?? laatst) || 'je eenheden',
        wagens: () => er().map((e) => ({ id: e, rol: vast(e).rol, type: vast(e).type })),
        porto: () =>
          nu()
            .porto.filter((q) => q.incident === id)
            .slice(-7)
            .reverse()
            .map((q) => ({
              wie: q.van === 'm' ? `Jij aan ${q.eenheid}` : q.eenheid,
              jij: q.van === 'm',
              tekst: q.tekst,
            })),
        stuur: (wat, x) => stuur({ d: 'drone', incident: id, wat, ...(x ? { x } : {}) }),
        dicht: sluitDrone,
        belt: () => {
          const b = mijnTaken(nu()).includes('bel') && !gesprekNu(nu(), st.ik) ? wachtrij(nu())[0] : undefined;
          return b
            ? {
                tekst: b.lijn === '112' ? '112 belt' : 'Er belt iemand',
                doe: () => {
                  sluitDrone();
                  ui.korps = false;
                  neem(b.id);
                  if (b.lijn !== 'oms') naarScherm(1);
                },
              }
            : null;
        },
      });
      ververs();
    })
    .catch(async (e: unknown) => {
      console.warn('Drone', e);
      if (await oudeVersie('drone', id)) return;
      stuur({ d: 'drone', incident: id, wat: 'stuk' });
      ui.fout = `Het beeld van de ${heli ? 'helikopter' : 'drone'} kon niet laden. Je eenheden pakken het zelf op.`;
      sluitDrone();
    });
}
/** Elke keer dat het spel het scherm bijwerkt. */
export function werkDroneBij(x: Spel | null): void {
  if (!open) return;
  if (!x || x.afgelopen) {
    sluitDrone();
    return;
  }
  open.beeld?.ververs();
}
/** De straatnaam met het goede lidwoord: de Hopstraat, het Zwanenplein, De Dam. */
export const metLid = (straat: string): string =>
  /^(de|het|'t|den|op|aan|in|onder|achter|bij)\s/i.test(straat)
    ? straat
    : `${/(plein|pad|erf|park|hof|bos|veld|eiland|kwartier)$/i.test(straat) ? 'het' : 'de'} ${straat}`;
/** Balk bovenin zolang er een drone wacht, met de tijd die je nog hebt. */
export function dronebalk(x: Spel): TemplateResult | null {
  if (BEHEER) return null;
  const l = dronesNu(x).filter((y) => magZien(y.d)),
    q = l[0];
  if (!q || !q.i.plek) return null;
  const rest = droneRest(x, q.d),
    p = plek(q.i.plek),
    n = l.length,
    heli = q.d.heli;
  return html`<div class="hint dronehint ${rest < 20 ? 'haast' : ''}" role="status">${heli ? ic.heli : ic.drone}<span>${heli ? 'Politiehelikopter' : 'Drone'} boven ${metLid(p.straat)} in ${p.plaats}. Nog <b>${duurTekst(Math.ceil(rest))}</b>, daarna doen zij het zelf${q.d.procent ? ` en duurt het ${q.d.procent}% langer` : ''}.${n > 1 ? ` Er ${n === 2 ? 'wacht nog een beeld' : `wachten nog ${n - 1} beelden`}.` : ''}</span><button class="nu" @click=${() => openDrone(q.i)}>Kijk mee</button></div>`;
}
/** Knop bij het incident zelf. */
export const droneknop = (x: Spel, i: Incident): TemplateResult | typeof nothing => {
  const d = BEHEER ? undefined : droneBij(x, i);
  return magZien(d)
    ? html`<button class="knop groen" @click=${() => openDrone(i)}>${d.heli ? ic.heli : ic.drone} ${d.heli ? 'Helikopter' : 'Drone'}, ${duurTekst(Math.ceil(droneRest(x, d)))}</button>`
    : nothing;
};
