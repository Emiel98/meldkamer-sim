/** Is er niemand vrij voor spoed, dan kan een eenheid die naar iets minder dringends rijdt daarheen. */
import { heeftRol } from '../uitvoering';
import { rollenVan, werkVan } from '../meenemen';
import { rijMaal } from '../bijzonder';
import { kanHeen } from '../vak';
import { type Eenheid, type Nodigrol, vast } from '../eenheden';
import { heeftInzet, soort } from '../meldingen';
import type { Routes } from '../route';
import { alarmeer, hierna, wachtOp } from './alarm';
import { noteer, wieNr } from './basis';
import { klaarEnWeg, magHeen, schatting, tekort, vrij } from './kiezen';
import { los } from './rijden';
import { kanRol } from './rooster';
import type { Incident, Spel } from './types';

/** Wie er bijna is, laat je doorrijden. */
const BIJNA = 90;
/** Wat er volgens de gekozen soort heen moet terwijl er niemand vrij is en ook niemand klaarstaat. */
export function nietVrijVoor(s: Spel, i: Incident): Nodigrol[] {
  // Zonder eigen voorstel zegt het spel niet wat je nodig hebt.
  if (i.status !== 'open' || !i.plek || !i.soort || !heeftInzet(i.soort)) return [];
  const al = [
    ...new Set([...i.eenheden, ...klaarEnWeg(s, i)]),
    ...wachtOp(s, i).map((e) => e.id),
    ...s.eenheden.filter(vrij).map((e) => e.id),
  ].flatMap((x) => werkVan(vast(x)));
  return [
    ...new Set(
      tekort(
        soort(i.soort)
          .inzet.filter(([q]) => kanRol([q]))
          .map(([rol, n]) => ({ rol: [rol], n: n ?? 1 })),
        al,
      ).map((x) => x.rol[0]),
    ),
  ];
}
/** De eenheid die je het best kunt omleiden, met het incident waar hij nu heen rijdt. */
export function omleiding(s: Spel, i: Incident, rollen: Nodigrol[]): { e: Eenheid; van: Incident } | null {
  if (!i.plek || !i.prio || i.prio > 2) return null;
  const { plek, prio } = i;
  const l = s.eenheden.flatMap((e) => {
    const van = s.incidenten.find((x) => x.id === e.incident);
    if (!van || van === i || van.status !== 'open' || !van.prio || van.prio <= prio) return [];
    if (
      !['AL', 'AR'].includes(e.status) ||
      !heeftRol(vast(e.id), rollen) ||
      !kanHeen(vast(e.id), plek) ||
      !magHeen(s, i, e) ||
      hierna(s, e).length
    )
      return [];
    if (e.rit && e.rit.begon + e.rit.duur - s.tijd < BIJNA) return [];
    return [{ e, van, aan: schatting(e, plek, undefined, prio, rijMaal(s, vast(e.id)) * 100) }];
  });
  return l.sort((a, b) => b.van.prio! - a.van.prio! || a.aan - b.aan)[0] ?? null;
}
export function leidOm(s: Spel, r: Routes, i: Incident | undefined, id: string, wie: string): void {
  const e = s.eenheden.find((x) => x.id === id),
    o = i && e ? omleiding(s, i, rollenVan(vast(e.id))) : null,
    van = s.incidenten.find((x) => x.id === e?.incident);
  if (!i || !e || !o || !van || !van.prio || van.prio <= i.prio! || !['AL', 'AR'].includes(e.status)) return;
  noteer(s, van, wieNr(wie), `${e.id} omgeleid naar ${i.id}`);
  los(s, r, van, e);
  // Er is daar nog niemand geweest, dus dat incident wacht weer op een eenheid.
  if (van.terplaatse[e.id] === undefined) van.ingezet = van.ingezet.filter((x) => x !== e.id);
  const keuze = i.keuze.filter((x) => x !== e.id);
  i.keuze = [e.id];
  alarmeer(s, r, i, wie, true);
  i.keuze = keuze;
}
