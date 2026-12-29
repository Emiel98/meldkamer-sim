import { gebruikEigen, type EigenMelding } from './eigen';
import { gebruik, kamerNu } from './kamer';
import { KMKAMER } from './kmproef';
import { isKm, melding, type Melding } from './meldingen';
import {
  kanRol,
  adresKeuzes,
  doe,
  gesprekNu,
  incidentNu,
  nieuwSpel,
  punten,
  stap,
  uitleg,
  zaakVan,
  ziekenhuisKeuzes,
  type Incident,
  type Spel,
} from './sim';
import { sleutelVan } from './meldingen';
import { regels, STANDAARDERGER, zetRegels } from './regels';
import { schat, type Routes } from './route';
import type { ExternId } from './zorg';

/** Speelt een melding na zoals een goede centralist dat doet, in de vaste meldkamer. Zo weet het beheer dat een eigen melding goed kan aflopen. */
const R: Routes = (a, b) => schat(a, b);
export interface Proef {
  /** eenheden die er meer waren dan nodig */ over?: number[];
  cijfer: number;
  goed: string[];
  beter: string[];
  verhaal: string;
  /** speeltijd in seconden */ duur: number;
  /** toen was alle hulp ter plaatse */ er?: number;
}
function regel(s: Spel, i: Incident): void {
  for (const e of s.eenheden) {
    if (e.sa) doe(s, { d: 'kom', eenheid: e.id }, R);
    if (e.mislukt && e.incident) doe(s, { d: 'opnieuw', incident: e.incident, eenheid: e.id }, R);
  }
  const b = s.gesprekken.find((x) => x.status === 'belt');
  if (b) {
    doe(s, { d: 'neemop', id: b.id }, R);
    doe(s, { d: 'koppel', incident: i.id }, R);
    doe(s, { d: 'ophangen' }, R);
  }
  for (const p of s.porto.filter((x) => x.vraag && x.antwoord === undefined)) {
    const van = p.incident ?? i.id;
    if (p.soort === 'schaal' && p.x) doe(s, { d: 'schaal', incident: van, x: p.x }, R);
    if (p.soort === 'erger' && p.x) doe(s, { d: 'form', incident: van, veld: { prio: p.x as 1 | 2 } }, R);
    if (p.soort === 'grip' && p.x) doe(s, { d: 'grip', incident: van, x: p.x }, R);
    if (p.soort === 'alert') doe(s, { d: 'waarschuw', incident: van, soort: 'nl' }, R);
    if (p.soort === 'mee') doe(s, { d: 'mee', incident: van }, R);
    if (p.rol) {
      doe(s, { d: 'voorstel', incident: van, rol: p.rol }, R);
      doe(s, { d: 'alarmeer', incident: van }, R);
    }
    if (p.extern && !gesprekNu(s)) {
      doe(s, { d: 'bel', wie: p.extern as ExternId, incident: van }, R);
      doe(s, { d: 'geefdoor' }, R);
      doe(s, { d: 'ophangen' }, R);
    }
    doe(s, { d: 'porto', id: p.id }, R);
  }
  for (const p of s.patienten)
    if (p.status === 'plaats' && p.gemeld && p.mee && !p.naar) {
      const k = ziekenhuisKeuzes(s, p).find((x) => x.kan);
      if (k) doe(s, { d: 'bestemming', pat: p.id, plek: k.plek.id }, R);
    }
}
export const proefMelding = (e: EigenMelding): Proef | { fout: string } => speelNa(e.id, [e]);
/** Speelt een melding na zoals hij nu in het spel zit, met wat het beheer eraan veranderde. */
export const proefId = (id: string, eigen: EigenMelding[] = []): Proef | { fout: string } => speelNa(id, eigen);
/** Welke meldingen zo na te spelen zijn: waar iemand voor moet rijden, zonder gepland vervoer, brandmelder of lastige beller. */
export const proefbaar = (m: Melding): boolean =>
  m.nodig.length > 0 && !m.rit && !m.lastig && !m.geen && !m.vergist && m.lijn !== 'oms';
function speelNa(mid: string, eigen: EigenMelding[]): Proef | { fout: string } {
  // Kan hij erger worden, dan gebeurt dat hier altijd. Ook dan moet hij goed kunnen aflopen.
  const was = regels(),
    kamer = kamerNu();
  gebruikEigen(eigen);
  // Wat voor de marechaussee is, kan alleen in een meldkamer met een kazerne.
  const km = isKm(melding(mid));
  const s = nieuwSpel(
    {
      ...(km ? { kamer: KMKAMER } : {}),
      duur: 1e8,
      drukte: 'rustig',
      eigen,
      opties: { pager: false, uitmelden: false, meldt: 0, weer: false },
    },
    5,
  );
  try {
    // Een melding moet altijd goed kunnen aflopen, ook als het beheer het spel strenger of soepeler zette.
    zetRegels({ ...was, realisme: undefined, erger: { ...STANDAARDERGER, ...was.erger, aan: true, kans: 100 } });
    s.vaart = 0;
    s.rooster = [{ t: 1, m: mid, w: 47 }];
    s.gepland = 1e9;
    for (let t = 0; t < 6; t++) stap(s, 1, R);
    const g = s.gesprekken[0];
    if (!g) return { fout: 'De beller komt niet binnen.' };
    const { m } = zaakVan(s, g.zaak);
    if (!m.nodig.every((x) => kanRol(x.rol)))
      return { fout: 'Een van de voertuigen bestaat niet in de proefmeldkamer.' };
    doe(s, { d: 'neemop', id: g.id }, R);
    for (const v of ['adres', 'plaats', ...sleutelVan(m), ...(m.zeg ?? [])]) {
      doe(s, { d: 'vraag', id: v }, R);
      for (let t = 0; t < 3; t++) stap(s, 1, R);
    }
    const k = adresKeuzes(s, g)[0];
    if (!k) return { fout: 'Uit het antwoord op Adres is geen adres te halen.' };
    doe(s, { d: 'voor', veld: { plek: k.plek, nr: k.nr, soort: m.soort[0], prio: m.prio } }, R);
    doe(s, { d: 'maak' }, R);
    const i = incidentNu(s);
    if (!i) return { fout: 'Er kan geen incident van worden gemaakt.' };
    for (const x of m.nodig) {
      const u = uitleg(s, i, R, x.rol)[0],
        l = [...(u?.eenheid ? [u.eenheid] : []), ...(u?.anders ?? []).map((q) => q.id)]
          .filter((q) => !i.keuze.includes(q))
          .slice(0, x.n);
      for (const q of l) doe(s, { d: 'keuze', incident: i.id, eenheid: q }, R);
    }
    doe(s, { d: 'alarmeer', incident: i.id }, R);
    doe(s, { d: 'ophangen' }, R);
    for (let t = 0; t < 9000 && i.status !== 'afgehandeld'; t++) {
      stap(s, 1, R);
      if (t % 5 === 0) regel(s, i);
    }
    if (i.status !== 'afgehandeld')
      return { fout: `Deze melding loopt niet af. ${punten(s)[0]?.sub ?? 'Er mist iets'}.` };
    doe(s, { d: 'sluit', incident: i.id }, R);
    const c = s.cijfers[0];
    return c
      ? {
          cijfer: c.cijfer,
          goed: c.goed,
          beter: c.beter,
          verhaal: c.verhaal,
          duur: Math.round(s.tijd),
          er: i.compleet,
          over: c.over,
        }
      : { fout: 'Er kwam geen cijfer.' };
  } finally {
    zetRegels(was);
    gebruikEigen(undefined);
    gebruik(kamer);
  }
}
