import { externBij } from '../zorg';
import { noteer, zaakVan } from './basis';
import { aanwezig, nodigNu, tekort } from './kiezen';
import { patienten, patRest } from './patient';
import type { Incident, Spel } from './types';

/**
 * Hoeveel seconden werk er nog is aan een melding die eerder af mag, of `null` als dat niet kan.
 * Het kan pas als alle nodige hulp er is en vaststaat dat er niets meer bij komt.
 */
export function afrondbaar(s: Spel, i: Incident): number | null {
  if (i.status !== 'open' || i.zonder || i.compleet === undefined || i.klaarOp === undefined || s.les) return null;
  const { z, m } = zaakVan(s, i.zaak);
  if (z.zelf || z.vervolg || m.jacht || m.cel || m.rit || m.geen || m.buiten) return null;
  if (tekort(nodigNu(z), aanwezig(s, z)).length || externBij(m).some((x) => z.extern[x]?.er === undefined)) return null;
  for (const p of patienten(s, z.id))
    if (
      p.status === 'plaats' &&
      p.mee &&
      (!p.eenheid || p.bekend === undefined || (p.arts && p.artsOp === undefined) || (p.til && p.tilOp === undefined))
    )
      return null;
  const sec = Math.max(i.klaarOp - s.tijd, patRest(s, z));
  return sec > 0 ? sec : null;
}
/** Het werk is klaar. Wie naar het ziekenhuis moet, wordt daarna gewoon gebracht. */
export function rondAf(s: Spel, i: Incident): void {
  if (afrondbaar(s, i) === null) return;
  for (const x of s.incidenten)
    if (x.zaak === i.zaak && x.status === 'open' && x.klaarOp !== undefined) x.klaarOp = Math.min(x.klaarOp, s.tijd);
  for (const p of patienten(s, i.zaak)) {
    if (p.status !== 'plaats') continue;
    if (p.mee) p.klaar = Math.min(p.klaar ?? s.tijd, s.tijd);
    else p.sinds = s.tijd - 86_400;
  }
  // Wat een eenheid nog wilde vertellen over dat werk, klopt nu niet meer. Vragen blijven staan.
  const nrs = new Set(s.incidenten.filter((x) => x.zaak === i.zaak).map((x) => x.id));
  for (const e of s.eenheden)
    if (e.sa) e.sa = e.sa.filter((q) => q.vraag || q.urgent || q.pat || !q.incident || !nrs.has(q.incident));
  noteer(s, i, 'SYS', 'Werkzaamheden versneld afgerond');
}
