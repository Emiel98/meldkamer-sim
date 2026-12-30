import { vaart } from '../uitvoering';
import { vrij } from './kiezen';
/** Vertrekken, omkeren en weer naar huis. */
import { rijMaal } from '../bijzonder';
import { rechtuit, vliegt, type Eenheid, vast } from '../eenheden';
import { plek } from '../gebied';
import { omleiden, type Prio, duur as ritDuur, rest as ritRest, type Routes, VAART, wagensoort } from '../route';
import { logt, noteer } from './basis';
import { praat } from './porto';
import { rust } from './rooster';
import type { Incident, Spel } from './types';

export function vertrek(s: Spel, r: Routes, e: Eenheid, naar: string, prio: Prio): void {
  const v = vast(e.id),
    recht = rechtuit(v),
    delen = recht
      ? [{ van: e.plek, naar, a: 0, b: 1, los: e.ll, ...(vliegt(v) ? {} : { v: VAART }) }]
      : e.rit
        ? omleiden(r, e.rit, s.tijd, naar)
        : [{ van: e.plek, naar, a: 0, b: 1 }];
  const soort = wagensoort(vast(e.id));
  e.rit = {
    delen,
    naar,
    begon: s.tijd,
    duur: ritDuur(r, delen, recht ? 1 : rijMaal(s, vast(e.id)), { prio, soort }),
    prio,
    ...(soort === 'licht' ? {} : { soort }),
  };
  e.tot = undefined;
  e.geweest = true;
}

/** Is de echte route intussen bekend, of is het weer omgeslagen? Dan klopt de rijtijd van bij het vertrek niet meer, en zou de eenheid veel te hard of te zacht gaan. */
export function herijk(s: Spel, r: Routes, e: Eenheid): void {
  const rit = e.rit!,
    nu = ritDuur(r, rit.delen, rechtuit(vast(e.id)) ? 1 : rijMaal(s, vast(e.id)), rit);
  if (!rit.duur || !nu || Math.abs(nu / rit.duur - 1) < 0.02) return;
  const f = Math.min(1, Math.max(0, (s.tijd - rit.begon) / rit.duur));
  if (f >= 1) return;
  const verschil = (1 - f) * (nu - rit.duur);
  rit.duur = nu;
  rit.begon = s.tijd - f * nu;
  if (
    e.status === 'AR' &&
    e.incident &&
    verschil >= 120 &&
    !e.sa?.some((q) => q.incident === e.incident && q.tekst.startsWith('Onze aanrijtijd'))
  ) {
    praat(s, e, `Onze aanrijtijd is langer geworden. Nog ongeveer ${over(s, e)} minuten.`, {
      incident: e.incident,
      over: 'sitrep',
    });
  }
}

/** Andere prioriteit tijdens de rit: de eenheid blijft waar hij is en rijdt vanaf hier sneller of langzamer. */
export function anderePrio(s: Spel, r: Routes, e: Eenheid, prio: Prio): boolean {
  const rit = e.rit;
  if (!rit || rit.prio === prio || rechtuit(vast(e.id))) return false;
  rit.delen = ritRest(r, rit, s.tijd);
  rit.begon = s.tijd;
  rit.prio = prio;
  rit.duur = ritDuur(r, rit.delen, rijMaal(s, vast(e.id)), rit);
  if (e.status === 'AR' && e.incident) {
    praat(
      s,
      e,
      `Wij ${vliegt(vast(e.id)) ? 'vliegen' : vaart(vast(e.id)) ? 'varen' : 'rijden'} nu met prioriteit ${prio}${prio === 1 && !rechtuit(vast(e.id)) ? ' met zwaailicht en sirene' : ''}. Verwachte aanrijtijd: ongeveer ${over(s, e)} minuten.`,
      { incident: e.incident },
    );
  }
  return true;
}

export function naarHuis(s: Spel, r: Routes, e: Eenheid): void {
  e.incident = undefined;
  e.tot = undefined;
  e.pat = undefined;
  e.volgrit = undefined;
  e.mislukt = undefined;
  if (e.sa) e.sa = e.sa.filter((q) => q.soort === 'uitmelden');
  if (!e.sa?.length) e.sa = undefined;
  const v = vast(e.id),
    t = e.voorpost ?? v.thuis;
  if (!e.rit && e.plek === t) {
    e.status = e.voorpost ? 'SB' : rust(v);
    return;
  }
  if (e.surv && !e.voorpost) {
    e.status = 'VR';
    e.survOp = s.tijd + 20;
    if (!e.rit) return;
  }
  e.status = e.voorpost ? 'SB' : v.dienst === 'po' ? 'VR' : 'TR';
  vertrek(s, r, e, t, 3);
}

export function los(s: Spel, r: Routes, i: Incident, e: Eenheid): void {
  i.eenheden = i.eenheden.filter((x) => x !== e.id);
  for (const t of i.taken) if (t.eenheid === e.id) t.weg = true;
  for (const p of s.patienten)
    if (p.eenheid === e.id && p.status === 'plaats') {
      p.eenheid = undefined;
      p.sinds = undefined;
    }
  naarHuis(s, r, e);
}

export const buiten = (s: Spel, e: Eenheid): void => {
  e.status = 'BD';
  e.rit = undefined;
  e.voorpost = undefined;
  e.sa = undefined;
  e.plek = vast(e.id).thuis;
  e.ll = plek(e.plek).ll;
  logt(s, e.id, 'Buiten dienst', { eenheid: e.id });
};

/** Een voertuig dat gaat oefenen, gaat buiten dienst zodra het vrij is. */
export function gaOefenen(s: Spel, e: Eenheid): void {
  if (!e.oefent || !vrij(e) || e.incident || e.hierna?.length) return;
  e.surv = e.ronde = undefined;
  buiten(s, e);
  for (const i of s.incidenten) i.keuze = i.keuze.filter((x) => x !== e.id);
}

export const over = (s: Spel, e: Eenheid): number =>
  e.rit ? Math.max(0, Math.ceil((e.rit.begon + e.rit.duur - s.tijd) / 60)) : 0;

/** Een voertuig dat te lang geen onderhoud kreeg, valt onderweg stil. Een kwartier later is het weer gemaakt. */
export function valtStil(s: Spel, r: Routes, e: Eenheid, i: Incident): void {
  const v = vast(e.id);
  i.uitval ??= { t: s.tijd, er: e.rit ? e.rit.begon + e.rit.duur : s.tijd };
  los(s, r, i, e);
  e.status = 'BD';
  e.rit = undefined;
  e.pech = undefined;
  e.voorpost = undefined;
  e.surv = undefined;
  e.ronde = undefined;
  e.rondeNr = undefined;
  e.hierna = undefined;
  e.stuk = s.tijd + 900;
  noteer(s, i, 'SYS', `${e.id} staat stil met pech`);
  praat(s, e, 'Wij staan stil met pech en komen er niet. Stuur alsjeblieft een ander.', {
    vraag: true,
    urgent: true,
    incident: i.id,
    rol: [v.rol],
  });
}
