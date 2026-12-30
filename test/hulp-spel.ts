import type { Kamer } from '../src/spel/kamer';
import { KMKAMER } from '../src/spel/kmproef';
import { isKm, melding } from '../src/spel/meldingen';
/** Speelt één melding als een goede centralist, met wat je anders wilt doen. */
import { INFOS } from '../src/spel/instantie';
import { vast, type Rol } from '../src/spel/eenheden';
import type { Routes } from '../src/spel/route';
import {
  afrondbaar,
  doe,
  gesprekNu,
  incidentNu,
  nieuwSpel,
  stap,
  vrij,
  ziekenhuisKeuzes,
  zaakVan,
  type Incident,
  type Spel,
} from '../src/spel/sim';
import type { ExternId } from '../src/spel/zorg';

export interface Speler {
  /** een andere meldkamer dan de vaste */ kamer?: Kamer;
  /** zoveel seconden wachten met alarmeren */ wacht?: number;
  /** zet de prioriteit niet hoger als dat wordt gevraagd */ geenHaast?: boolean;
  /** stuurt deze eenheden meteen mee */ extra?: Rol[];
  /** stuurt deze voertuigen meteen mee, op roepnummer */ bij?: string[];
  /** stuurt niemand terug als het meevalt */ laatKomen?: boolean;
  /** rondt de melding af zodra dat kan; telt hoe vaak */ rondAf?: { n: number };
  /** doet na het eerste alarm niets meer */ stil?: boolean;
}
function antwoord(s: Spel, i: Incident, R: Routes, o: Speler): void {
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
    if (p.soort === 'grip' && p.x) doe(s, { d: 'grip', incident: van, x: p.x }, R);
    if (p.soort === 'alert') doe(s, { d: 'waarschuw', incident: van, soort: 'nl' }, R);
    if (p.soort === 'erger' && p.x && !o.geenHaast)
      doe(s, { d: 'form', incident: van, veld: { prio: p.x as 1 | 2 } }, R);
    if (p.soort === 'mee' && !o.laatKomen) doe(s, { d: 'mee', incident: van }, R);
    if (p.rol) {
      doe(s, { d: 'voorstel', incident: van, rol: p.rol }, R);
      doe(s, { d: 'alarmeer', incident: van }, R);
    }
    if (p.extern && !gesprekNu(s)) {
      doe(s, { d: 'bel', wie: p.extern as ExternId, incident: van }, R);
      for (const wat of INFOS) doe(s, { d: 'geefdoor', wat }, R);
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
export function goedeSpeler(id: string, R: Routes, o: Speler = {}): { s: Spel; i: Incident } {
  // Een melding voor de marechaussee komt alleen bij wie een kazerne heeft.
  const kamer = o.kamer ?? (isKm(melding(id)) ? KMKAMER : undefined),
    s = nieuwSpel({ duur: 99999, drukte: 'rustig', opties: { weer: false }, ...(kamer ? { kamer } : {}) }, 5),
    loop = (t: number, klaar?: () => boolean): void => {
      for (let k = 0; k < t && !klaar?.(); k++) stap(s, 1, R);
    };
  s.rooster = [{ t: 1, m: id, w: 0 }];
  s.gepland = 1e9;
  loop(5);
  const g = s.gesprekken[0],
    { m, w } = zaakVan(s, g.zaak);
  doe(s, { d: 'neemop', id: g.id }, R);
  for (const v of ['adres', 'plaats', ...m.sleutel, ...(m.zeg ?? [])]) {
    doe(s, { d: 'vraag', id: v }, R);
    loop(3);
  }
  doe(s, { d: 'voor', veld: { plek: w.plek, nr: w.nr, soort: m.soort[0], prio: m.prio } }, R);
  doe(s, { d: 'maak' }, R);
  doe(s, { d: 'ophangen' }, R);
  const i = incidentNu(s)!;
  if (o.wacht)
    loop(o.wacht, () => {
      const b = s.gesprekken.find((x) => x.status === 'belt');
      if (b) {
        doe(s, { d: 'neemop', id: b.id }, R);
        doe(s, { d: 'koppel', incident: i.id }, R);
        doe(s, { d: 'ophangen' }, R);
      }
      return false;
    });
  doe(s, { d: 'voorstel', incident: i.id }, R);
  for (const rol of o.extra ?? []) {
    const e = s.eenheden.find((x) => vast(x.id).rol === rol && vrij(x) && !i.keuze.includes(x.id));
    if (e) doe(s, { d: 'keuze', incident: i.id, eenheid: e.id }, R);
  }
  for (const eenheid of o.bij ?? []) doe(s, { d: 'keuze', incident: i.id, eenheid }, R);
  doe(s, { d: 'alarmeer', incident: i.id }, R);
  loop(o.stil ? 20000 : 9000, () => {
    if (!o.stil && Math.floor(s.tijd) % 5 === 0) antwoord(s, i, R, o);
    if (o.rondAf && afrondbaar(s, i) !== null) {
      o.rondAf.n++;
      doe(s, { d: 'afrond', incident: i.id }, R);
    }
    return i.status !== 'open';
  });
  if (!o.stil) doe(s, { d: 'sluit', incident: i.id }, R);
  return { s, i };
}
