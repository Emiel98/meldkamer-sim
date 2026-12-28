/** Verdachten naar het bureau of de gevangenis brengen. */
import { type Eenheid, type Rol, vast } from '../eenheden';
import { plekNaam } from '../gebied';
import { melding, type Melding, soort, type Waar } from '../meldingen';
import type { Prio, Routes } from '../route';
import { eenheid, id, noteer, zaakVan } from './basis';
import { bureauVoor, inCel } from './cel';
import { nieuwIncident } from './gesprek';
import { praat, zend } from './porto';
import { los, naarHuis, vertrek } from './rijden';
import { klaar } from './stap';
import type { Afloop, Incident, Spel, Zaak } from './types';

export const CELROL: Rol[] = ['NH', 'VK'];
/** Hoeveel verdachten er mee moeten. Kwam de politie te laat, dan kan hij al weg zijn. */
export const pakAantal = (m: Melding, hoe: Afloop = 'goed'): number =>
  !m.verdacht ? 0 : hoe === 'goed' ? m.verdacht.n : (m.verdacht.pak?.[hoe] ?? m.verdacht.n);
/** Zegt een eenheid bij aankomst dat hij de verdachte heeft, terwijl die al weg is? Dan klopt die zin niet. */
export const eersteVan = (m: Melding, hoe?: Afloop): string =>
  m.verdacht && hoe && !pakAantal(m, hoe) && /aangehouden|overgenomen|klemgereden/i.test(m.eerste)
    ? 'De verdachte is al weg. Wij zoeken in de omgeving en praten met de melder.'
    : m.eerste;

/** De eenheid rijdt met de verdachte weg. Hij blijft bij het incident horen tot de verdachte is overgedragen. */
function metVerdachte(s: Spel, r: Routes, i: Incident, e: Eenheid, naar: string, prio: Prio): void {
  const b = s.zaken[i.zaak].boef!;
  b.eenheid = e.id;
  b.weg = s.tijd;
  i.rit = { ...i.rit, naar };
  e.incident = i.id;
  e.status = 'VV';
  e.tot = undefined;
  vertrek(s, r, e, naar, prio);
  if (e.rit!.duur < 5) e.rit!.duur = 5;
  noteer(s, i, 'SYS', `${e.id} rijdt met de verdachte naar ${plekNaam(naar)}`);
}

/** Na een aanhouding maakt de eenheid zelf een vervolgmelding. Geeft het bureau, of niets als er geen bureau is. */
export function maakVervolg(s: Spel, r: Routes, i: Incident, e: Eenheid, m: Melding): string | undefined {
  const { kies: naar, dichtst, vol } = bureauVoor(s, e.ll);
  if (!naar) return undefined;
  const zid = id(s, 'z'),
    oud = zaakVan(s, i.zaak).w;
  s.zaken[zid] = {
    id: zid,
    m: 'vervolg',
    w: 0,
    begon: s.tijd,
    gemist: 0,
    extra: [],
    extern: {},
    geweest: [],
    vervolg: i.id,
    waar: { ...oud, naar: naar.id },
    boef: { wie: m.verdacht!.wie },
  };
  const n = nieuwIncident(s, zid, e.id, e.id, { plek: i.plek, nr: i.nr, soort: 'arrestant', prio: 2 }, false);
  n.ingezet.push(e.id);
  n.eenheden.push(e.id);
  n.gevaren = i.gevaren.filter((x) => x === 'wapens' || x === 'agressie');
  i.eenheden = i.eenheden.filter((x) => x !== e.id);
  for (const t of i.taken) if (t.eenheid === e.id) t.weg = true;
  noteer(s, i, 'SYS', `${e.id} maakte vervolgmelding ${n.id}`);
  noteer(s, n, e.id, `Vervolg op ${i.id}, ${i.soort ? soort(i.soort).naam.toLowerCase() : 'incident'}`);
  noteer(s, n, e.id, `Verdachte: ${m.verdacht!.wie}`);
  metVerdachte(s, r, n, e, naar.id, 2);
  if (vol)
    praat(s, e, `Alle bureaus zitten vol. Wij wachten bij ${plekNaam(naar.id)} tot er een cel vrij is.`, {
      incident: n.id,
    });
  else if (naar.id !== dichtst!.id)
    praat(s, e, `${plekNaam(dichtst!.id)} zit vol. Wij rijden door naar ${plekNaam(naar.id)}.`, { incident: n.id });
  return naar.id;
}

/** Verdachte ophalen op de afgesproken tijd, en wegbrengen naar wat in de papieren staat. */
export function haalOp(s: Spel, r: Routes, z: Zaak, w: Waar, incs: Incident[]): void {
  const b = (z.boef ??= { wie: '' });
  if (b.weg !== undefined) return;
  const i = incs.find((x) => x.eenheden.some((q) => eenheid(s, q).status === 'TP' && CELROL.includes(vast(q).rol)));
  if (!i) {
    b.sinds = undefined;
    return;
  }
  const e = eenheid(
    s,
    i.eenheden.find((q) => eenheid(s, q).status === 'TP' && CELROL.includes(vast(q).rol))!,
  );
  if (b.sinds === undefined) {
    b.sinds = s.tijd;
    b.eenheid = e.id;
  }
  if (s.tijd < Math.max(b.sinds + 150, (i.rit?.op ?? z.op ?? 0) - 60, (z.op ?? 0) - 60)) return;
  if (i.rit?.naar && i.rit.naar !== w.naar && !z.fout) {
    z.fout = i.rit.naar;
    praat(s, e, `Volgens de papieren moet hij naar ${plekNaam(w.naar!)}. Wij rijden daarheen.`, { incident: i.id });
  }
  i.compleet ??= s.tijd;
  metVerdachte(s, r, i, e, w.naar!, i.prio ?? 3);
}

/** Een vervolgmelding sluit zichzelf. */
export function zelfDicht(s: Spel, i: Incident, tekst: string): void {
  if (i.status === 'gesloten') return;
  i.status = 'gesloten';
  i.gesloten = s.tijd;
  i.keuze = [];
  s.zaken[i.zaak].klaar = true;
  noteer(s, i, 'SYS', tekst);
  for (const k of Object.keys(s.actief))
    if (s.actief[k] === i.id) s.actief[k] = s.incidenten.find((x) => x.status !== 'gesloten')?.id;
}

export function afgeleverd(s: Spel, r: Routes, e: Eenheid, i: Incident | undefined): void {
  const waar = plekNaam(e.plek);
  zend(s, e, { tekst: `Verdachte overgedragen bij ${waar}. Wij zijn weer vrij.`, incident: i?.id }, 1);
  if (!i) {
    naarHuis(s, r, e);
    return;
  }
  const z = s.zaken[i.zaak];
  if (z.boef) z.boef.over = s.tijd;
  if (z.vervolg) {
    inCel(s, e.plek, i);
    los(s, r, i, e);
    zelfDicht(s, i, `Verdachte zit in de cel bij ${waar}. Incident gesloten`);
  } else if (i.status === 'open') klaar(s, r, i, melding(z.m));
  else los(s, r, i, e);
}
