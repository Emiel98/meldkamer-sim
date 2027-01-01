/** Twee incidenten die over hetzelfde gaan, worden er één. */
import { afstandM, plek } from '../gebied';
import { plus } from '../regels';
import type { Routes } from '../route';
import { EERST, eenheid, noteer, wieNr } from './basis';
import { wordtEcht } from './gesprek';
import { vertrek } from './rijden';
import { aankomst } from './stap';
import type { Incident, Spel } from './types';

const gewoon = (s: Spel, i: Incident): boolean =>
  i.status === 'open' &&
  !!i.plek &&
  i.soort !== 'vervoer' &&
  i.soort !== 'arrestant' &&
  !s.zaken[i.zaak]?.vervoer &&
  !s.zaken[i.zaak].vervolg &&
  !s.jachten?.some((j) => j.incident === i.id);
/** Waar je dit incident mee kunt samenvoegen. Kijkt alleen naar wat is ingevuld, dus het verklapt niet of het klopt. */
export const samenMet = (s: Spel, i: Incident): Incident[] =>
  gewoon(s, i)
    ? s.incidenten.filter(
        (j) => j !== i && gewoon(s, j) && afstandM(plek(i.plek!).ll, plek(j.plek!).ll) <= plus().samenMeter,
      )
    : [];
const eerst = (...l: (number | undefined)[]): number | undefined => {
  const g = l.filter((x) => x !== undefined);
  return g.length ? Math.min(...g) : undefined;
};
const allebei = <T>(a: T[], b: T[]): T[] => [...new Set([...a, ...b])];

/** Wat bij `j` hoorde, gaat naar `i`. Daarna bestaat `j` niet meer. */
export function voegSamen(s: Spel, r: Routes, i: Incident, j: Incident, wie = EERST): boolean {
  if (!samenMet(s, i).includes(j)) return false;
  const nr = wieNr(wie);
  if (i.zaak !== j.zaak && !s.zaken[i.zaak].zelf && !s.zaken[j.zaak].zelf) {
    noteer(s, i, 'SYS', `${j.id} is niet samengevoegd. Volgens de bellers gaat het daar om iets anders.`);
    return false;
  }
  // Maakte je er een zelf, zonder beller? Dan geldt wat de beller van de ander vertelt.
  let nieuw = false;
  if (i.zaak !== j.zaak) {
    const weg = s.zaken[i.zaak].zelf ? i.zaak : j.zaak,
      blijft = weg === i.zaak ? j.zaak : i.zaak;
    for (const g of s.gesprekken) if (g.zaak === weg) g.zaak = blijft;
    if (weg === i.zaak) wordtEcht(s, i, blijft);
    else {
      delete s.zaken[weg];
      nieuw = true;
    }
  }

  const zelfdePlek = i.plek === j.plek,
    mee = j.eenheden.filter((x) => !i.eenheden.includes(x)),
    n = i.alarmen.length;
  i.soort ??= j.soort;
  i.prio ??= j.prio;
  if (zelfdePlek) i.nr ||= j.nr;
  i.gemaakt = Math.min(i.gemaakt, j.gemaakt);
  i.alarm = eerst(i.alarm, j.alarm);
  i.alarmPrio ??= j.alarmPrio;
  i.aankomstPrio ??= j.aankomstPrio;
  i.gevaren = allebei(i.gevaren, j.gevaren);
  i.eenheden = allebei(i.eenheden, j.eenheden);
  i.ingezet = allebei(i.ingezet, j.ingezet);
  i.keuze = allebei(i.keuze, j.keuze).filter((x) => !i.eenheden.includes(x));
  i.alarmen = [...i.alarmen, ...j.alarmen.map((a) => ({ ...a, nr: a.nr + n }))];
  i.taken = [...i.taken, ...j.taken.map((t) => ({ ...t, alarm: t.alarm + n }))];
  i.kladblok = [...i.kladblok, ...j.kladblok].sort((a, b) => a.t - b.t);
  i.overbodig += j.overbodig;
  i.gebrieft ||= j.gebrieft;
  i.schaal = Math.max(i.schaal ?? 0, j.schaal ?? 0) || undefined;
  i.grip = Math.max(i.grip ?? 0, j.grip ?? 0) || undefined;
  i.alert = eerst(i.alert, j.alert);
  if (zelfdePlek) i.ugs ??= j.ugs;
  i.uitval ??= j.uitval;
  // Is alle hulp er? Dat kijkt het spel zo opnieuw na, nu voor iedereen samen.
  if (i.compleet === undefined && zelfdePlek && !nieuw) {
    i.compleet = j.compleet;
    i.klaarOp = j.klaarOp;
    i.hulp = j.hulp;
    i.steun = j.steun;
  }

  for (const e of s.eenheden) {
    if (e.incident === j.id) e.incident = i.id;
    for (const q of e.sa ?? []) if (q.incident === j.id) q.incident = i.id;
    if (e.hierna) {
      const gezien = new Set<string>();
      e.hierna = e.hierna
        .map((q) => (q.i === j.id ? { ...q, i: i.id } : q))
        .filter((q) => !gezien.has(q.i) && !!gezien.add(q.i));
    }
  }
  for (const l of [s.gesprekken, s.porto, s.straks, s.log])
    for (const x of l) if (x.incident === j.id) x.incident = i.id;
  for (const k of Object.keys(s.actief)) if (s.actief[k] === j.id) s.actief[k] = i.id;
  s.incidenten = s.incidenten.filter((x) => x !== j);
  noteer(s, i, nr, `Samengevoegd met ${j.id}`);

  if (zelfdePlek && !nieuw) i.terplaatse = { ...j.terplaatse, ...i.terplaatse };
  else
    for (const e of mee.map((x) => eenheid(s, x)))
      if (zelfdePlek) {
        if (e.status === 'TP') aankomst(s, i, e);
      } else if (e.status === 'AR' || e.status === 'TP') {
        e.status = 'AR';
        vertrek(s, r, e, i.plek!, i.prio ?? 2);
      }
  return true;
}
