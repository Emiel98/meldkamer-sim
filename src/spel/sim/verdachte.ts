/** Verdachten naar het bureau of de gevangenis brengen. */
import { uitCel, vervoerKlaar, vraagCel } from './vervoer';
import { type Eenheid, eigenVloot, type Rol, vast, type Vast } from '../eenheden';
import { plekNaam } from '../gebied';
import { melding, type Melding, soort, type Waar } from '../meldingen';
import type { Prio, Routes } from '../route';
import { eenheid, id, noteer, zaakVan } from './basis';
import { bureauVoor, inCel } from './cel';
import { nieuwIncident } from './gesprek';
import { praat, zend } from './porto';
import { los, naarHuis, vertrek } from './rijden';
import { klaar } from './stap';
import { nodigNu } from './kiezen';
import { celPlek } from '../meenemen';
import type { Afloop, Incident, Spel, Zaak } from './types';

export const CELROL: Rol[] = ['NH', 'VK'];
/** Kan er een verdachte mee? Heeft een korps alleen motoren, dan regelen die het vervoer zelf. */
export const neemtMee = (v: Vast): boolean =>
  celPlek(v) > 0 || (CELROL.includes(v.rol) && !eigenVloot().some((x) => celPlek(x) > 0));
/** Verdeelt de verdachten over wie er is. Een bus neemt er meer tegelijk mee. */
export function verdeel(l: Eenheid[], n: number): { e: Eenheid; n: number }[] {
  const uit: { e: Eenheid; n: number }[] = [];
  let over = n;
  for (const e of [...l].sort((a, b) => celPlek(vast(b.id)) - celPlek(vast(a.id)))) {
    if (over < 1) break;
    const k = Math.min(over, Math.max(1, celPlek(vast(e.id))));
    uit.push({ e, n: k });
    over -= k;
  }
  return uit;
}
/** Zijn er alleen agenten die niemand mee kunnen nemen, dan vraagt de eerste om een auto. */
export function vraagAuto(s: Spel, i: Incident, z: Zaak, m: Melding, er: Eenheid[]): void {
  if (z.celauto || !er.length || (!m.cel && !pakAantal(m, z.hoe))) return;
  const po = er.filter((e) => CELROL.includes(vast(e.id).rol));
  if (!po.length) return;
  const plekken = i.eenheden.reduce((a, x) => a + celPlek(vast(x)), 0),
    wil = m.cel ? 1 : pakAantal(m, z.hoe),
    nodig = nodigNu(z)
      .filter((x) => x.rol.includes('NH') && x.rol[0] !== 'KM')
      .reduce((a, x) => a + x.n, 0),
    niemand = !er.some((e) => neemtMee(vast(e.id))) && !i.eenheden.some((x) => neemtMee(vast(x)));
  // Wie al nodig is en nog moet komen, neemt er ook een mee.
  const mist = wil - Math.max(plekken, nodig);
  if (!niemand && (mist < 1 || !eigenVloot().some((v) => celPlek(v) > 0 && !i.eenheden.includes(v.id)))) return;
  z.celauto = true;
  z.extra.push({ rol: ['NH'], n: nodig + Math.max(1, mist) });
  praat(
    s,
    po[0],
    niemand
      ? 'Een verdachte kan bij ons niet mee. Graag een politieauto.'
      : `Wij hebben ${wil} verdachten en er ${plekken === 1 ? 'kan er één' : `kunnen er ${plekken}`} mee. Graag nog een politieauto.`,
    { vraag: true, incident: i.id, rol: ['NH'] },
  );
}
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
export function maakVervolg(s: Spel, r: Routes, i: Incident, e: Eenheid, m: Melding, n = 1): string | undefined {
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
    boef: { wie: m.verdacht!.wie, ...(n > 1 ? { n } : {}) },
  };
  const v = nieuwIncident(s, zid, e.id, e.id, { plek: i.plek, nr: i.nr, soort: 'arrestant', prio: 2 }, false);
  v.ingezet.push(e.id);
  v.eenheden.push(e.id);
  v.gevaren = i.gevaren.filter((x) => x === 'wapens' || x === 'agressie');
  i.eenheden = i.eenheden.filter((x) => x !== e.id);
  for (const t of i.taken) if (t.eenheid === e.id) t.weg = true;
  noteer(s, i, 'SYS', `${e.id} maakte vervolgmelding ${v.id}`);
  noteer(s, v, e.id, `Vervolg op ${i.id}, ${i.soort ? soort(i.soort).naam.toLowerCase() : 'incident'}`);
  noteer(s, v, e.id, `${n > 1 ? `${n} verdachten` : 'Verdachte'}: ${m.verdacht!.wie}`);
  metVerdachte(s, r, v, e, naar.id, 2);
  if (vol)
    vraagCel(
      s,
      e,
      v,
      `Alle bureaus zitten vol. Wij rijden naar ${plekNaam(naar.id)}. Moeten wij daar wachten op een cel?`,
    );
  else if (naar.id !== dichtst!.id)
    praat(s, e, `${plekNaam(dichtst!.id)} zit vol. Wij rijden door naar ${plekNaam(naar.id)}.`, { incident: v.id });
  return naar.id;
}

/** Verdachte ophalen op de afgesproken tijd, en wegbrengen naar wat in de papieren staat. */
export function haalOp(s: Spel, r: Routes, z: Zaak, w: Waar, incs: Incident[]): void {
  const b = (z.boef ??= { wie: '' });
  if (b.weg !== undefined) return;
  const i = incs.find((x) => x.eenheden.some((q) => eenheid(s, q).status === 'TP' && neemtMee(vast(q))));
  if (!i) {
    const j = incs.find((x) => x.eenheden.length);
    if (j)
      vraagAuto(
        s,
        j,
        z,
        melding(z.m),
        incs.flatMap((x) => x.eenheden.map((q) => eenheid(s, q))).filter((e) => e.status === 'TP'),
      );
    b.sinds = undefined;
    return;
  }
  const e = eenheid(
    s,
    i.eenheden.find((q) => eenheid(s, q).status === 'TP' && neemtMee(vast(q)))!,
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
  if (z.vervoer) uitCel(s, z, e);
  metVerdachte(s, r, i, e, w.naar!, i.prio ?? 3);
}

/** Een vervolgmelding sluit zichzelf. Wie er nog bij staat of onderweg is, gaat terug. */
export function zelfDicht(s: Spel, r: Routes, i: Incident, tekst: string): void {
  if (i.status === 'gesloten') return;
  for (const e of i.eenheden.map((x) => eenheid(s, x)))
    if (['AL', 'AR', 'UG', 'AV', 'TP'].includes(e.status)) los(s, r, i, e);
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
  zend(
    s,
    e,
    {
      tekst: `${i && (s.zaken[i.zaak]?.boef?.n ?? 1) > 1 ? 'Verdachten' : 'Verdachte'} overgedragen bij ${waar}. Wij zijn weer vrij.`,
      incident: i?.id,
    },
    1,
  );
  if (!i) {
    naarHuis(s, r, e);
    return;
  }
  const z = s.zaken[i.zaak];
  if (z.boef) z.boef.over = s.tijd;
  if (z.vervolg) {
    inCel(s, e.plek, i);
    los(s, r, i, e);
    zelfDicht(s, r, i, `Verdachte zit in de cel bij ${waar}. Incident gesloten`);
  } else if (z.vervoer) vervoerKlaar(s, r, z, e);
  else if (i.status === 'open') klaar(s, r, i, melding(z.m));
  else los(s, r, i, e);
}
