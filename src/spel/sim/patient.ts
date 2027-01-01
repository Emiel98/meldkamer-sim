/** Patiënten, ziekenhuizen en bedden. */
import { vakMaal } from '../vak';
import { bedVrij } from './vervoer';
import { zorgPostMaal } from '../bouw';
import { patPlek, rollenVan } from '../meenemen';
import { heeftRol } from '../uitvoering';
import { type Eenheid, type Nodigrol, vast, type Vast } from '../eenheden';
import { gewondMaal } from '../steun';
import { reaMaal } from '../vakles';
import { kentPlek, plek, type Plek, plekNaam, ziekenhuizen } from '../gebied';
import { STANDAARD } from '../kamer';
import { korter } from '../les';
import { melding, type Melding, type Waar, wortel } from '../meldingen';
import { leeftijdVan, sekseVan } from '../persoon';
import { type Prio, type Routes, schatRit } from '../route';
import { hooguit, plus } from '../regels';
import { type Afd, AFD, BEZET, type Patient, patientenBij } from '../zorg';
import { wachtOp } from './alarm';
import { eenheid, id, kans, logt, noteer, tussen, wieNr, zaakVan } from './basis';
import { aanwezig, nodigNu, tekort } from './kiezen';
import { hulpMaal, meehelpers } from './meehelpen';
import { praat, roep, zend } from './porto';
import { vertrek } from './rijden';
import { kanRol } from './rooster';
import type { Actie, Bed, Incident, Spel, Zaak } from './types';

const bedden = (s: Spel) => (s.kamer ?? STANDAARD).bedden;

export const patienten = (s: Spel, zid: string): Patient[] => s.patienten.filter((p) => p.zaak === zid);

export const patCode = (p: Patient): string => `${p.code}-${p.oud}-T${p.kleur}`;

/** Bij een ziekenhuis waar je mee samenwerkt, houden ze op elke afdeling iets voor je vrij. */
const extraBed = (_s: Spel, zh: string, _a: Afd, n: number): number =>
  n && plus().partnerAan && partnerVan(zh) ? n + plus().partnerBed : n;
const partnerVan = (zh: string): boolean => kentPlek(zh) && !!plek(zh).partner;
/** Zo lang duurt het overdragen nog, van 0 tot 1: met volle tassen op de post, en in een ziekenhuis dat je kent. */
export const overMaal = (e: Pick<Eenheid, 'id'>, zh: string): number =>
  zorgPostMaal(vast(e.id)) * (plus().partnerAan && partnerVan(zh) ? 1 - plus().partnerSnel / 100 : 1);
export const postTijd = (e: Eenheid): number => overMaal(e, e.plek);
/** Zoekt een bed voor wie al bij het ziekenhuis is. Geeft `false` als het vol is. */
export function boekPlek(s: Spel, p: Patient, zh: string): boolean {
  const afd = p.naar?.afd ?? p.afd;
  if (!capaciteit(s, zh, afd) || !plekVrij(s, zh, afd, s.tijd, s.tijd + BEZET[p.kleur])) return false;
  boek(s, p, zh, afd, s.tijd);
  return true;
}
export const capaciteit = (s: Spel, zh: string, afd: Afd): number => extraBed(s, zh, afd, bedden(s)[zh]?.[afd] ?? 0);

export const bezet = (s: Spel, zh: string, afd: Afd, t = s.tijd): number =>
  s.bedden.filter((b) => b.plek === zh && b.afd === afd && b.van <= t && b.tot > t).length;

/** Hoeveel plekken er de hele behandeling lang vrij zijn. Wie al is aangemeld, telt mee. */
const vrijTussen = (s: Spel, zh: string, afd: Afd, van: number, tot: number, zonder?: string): number => {
  const l = s.bedden.filter((b) => b.plek === zh && b.afd === afd && b.id !== zonder && b.van < tot && b.tot > van);
  const druk = [van, ...l.map((b) => b.van)]
    .filter((t) => t >= van && t < tot)
    .map((t) => l.filter((b) => b.van <= t && b.tot > t).length);
  return Math.max(0, capaciteit(s, zh, afd) - Math.max(...druk));
};
const plekVrij = (...a: Parameters<typeof vrijTussen>): boolean => vrijTussen(...a) > 0;

const aankomstOp = (s: Spel, p: Patient, zh: string): number => {
  const e = p.eenheid ? eenheid(s, p.eenheid) : undefined;
  return e?.rit && e.status === 'NZ' && e.rit.naar === zh
    ? e.rit.begon + e.rit.duur
    : s.tijd + 120 + (e ? schatRit(e.ll, plek(zh).ll, { prio: p.kleur }) : 900);
};

export interface Ziekenhuiskeus {
  plek: Plek;
  afd?: Afd;
  kan: boolean;
  /** plekken vrij als deze patiënt daar aankomt */ vrij: number;
  van: number;
  tijd: number;
}

/** Ziekenhuizen voor een patiënt, het beste bovenaan. */
export function ziekenhuisKeuzes(s: Spel, p: Patient): Ziekenhuiskeus[] {
  const e = p.eenheid ? eenheid(s, p.eenheid) : undefined,
    ll = e?.ll ?? plek(zaakVan(s, p.zaak).w.plek).ll;
  return ziekenhuizen()
    .map((z) => {
      const cap = capaciteit(s, z.id, p.afd),
        van = aankomstOp(s, p, z.id),
        vrij = vrijTussen(s, z.id, p.afd, van, van + BEZET[p.kleur], p.bed);
      return {
        plek: z,
        afd: cap ? p.afd : undefined,
        kan: vrij > 0,
        vrij,
        van: cap,
        tijd: schatRit(ll, z.ll, { prio: p.kleur }),
      };
    })
    .sort((a, b) => Number(b.van > 0) - Number(a.van > 0) || a.tijd - b.tijd);
}

function boek(s: Spel, p: Patient, zh: string, afd: Afd, van: number): void {
  s.bedden = s.bedden.filter((b) => b.id !== p.bed);
  const b: Bed = { id: id(s, 'b'), plek: zh, afd, naam: patCode(p), van, tot: van + BEZET[p.kleur], pat: p.id };
  s.bedden.push(b);
  p.bed = b.id;
}

export const isRit = (s: Spel, p: Patient): boolean => !!melding(s.zaken[p.zaak].m).rit;

export function maakPatienten(s: Spel, z: Zaak): void {
  const m = melding(z.m),
    l = patientenBij(m),
    een = l.length === 1,
    sekse = een ? sekseVan(m) : undefined,
    jaren = een ? leeftijdVan(m) : undefined;
  for (const t of l) {
    const [a, b] = t.oud ?? [20, 75],
      til =
        t.til && kans(s) < t.til && kanRol(['TS', 'HW']) ? (kans(s) < 0.4 && kanRol(['HW']) ? 'HW' : 'TS') : undefined;
    s.patienten.push({
      id: id(s, 'x'),
      zaak: z.id,
      code: t.code,
      wat: t.wat,
      oud: jaren ?? Math.round(tussen(s, a, b)),
      sekse: sekse ?? (['woningbrand', 'omsecht'].includes(m.van ?? m.id) || kans(s) < 0.5 ? 'v' : 'm'),
      afd: ziekenhuizen().some((q) => capaciteit(s, q.id, t.afd)) ? t.afd : 'SEH',
      kleur: t.kleur,
      mee: t.mee !== false,
      ...(t.arts && kanRol(['MMT']) ? { arts: true } : {}),
      ...(til ? { til } : {}),
      status: 'plaats',
      toestand: 100,
    });
  }
}

/** Zo lang duurt het helpen, in seconden. In te stellen bij Verloop. */
const helpen = (kleur: 1 | 2 | 3): number => {
  const p = plus();
  return 60 * (kleur === 1 ? p.zorgRood : kleur === 2 ? p.zorgGeel : p.zorgGroen);
};
/** De voertuigen die nu bij deze zaak ter plaatse zijn. */
export const terPlaatse = (s: Spel, zid: string): Vast[] =>
  s.incidenten
    .filter((x) => x.zaak === zid && x.status === 'open')
    .flatMap((x) => x.eenheden)
    .filter((x) => eenheid(s, x).status === 'TP')
    .map(vast);
/** Met een ploeg die leerde reanimeren of met extra zorg erbij, is een patiënt eerder stabiel. Een kwart van de tijd blijft altijd staan. */
const zorgMaal = (m: Melding, l: Vast[]): number => Math.max(0.25, reaMaal(l) * gewondMaal(m, l) * vakMaal(m, l));
export const stabielMaal = (s: Spel, zid: string): number => zorgMaal(melding(s.zaken[zid].m), terPlaatse(s, zid));
/** Een medium care-ambulance is langer bezig met iemand in levensgevaar. */
export const roodMaal = (v: Vast | undefined, p: Pick<Patient, 'kleur'>): number =>
  v?.type === 'MD' && p.kleur === 1 ? 1 + plus().MDRood / 100 : 1;
const roodBij = (p: Patient): number => roodMaal(p.eenheid ? vast(p.eenheid) : undefined, p);
/** Eerst kijken wat er is, dan pas helpen. */
const kijkt = (): number => plus().zorgKijk;
/** Hoe lang het helpen van een patiënt duurt, binnen wat het beheer toestaat. */
export const behandel = (kleur: 1 | 2 | 3, tijd = hooguit): number => tijd(kijkt() + helpen(kleur)) - kijkt();

/** Alles rond de patiënten van één zaak, terwijl de ambulance ter plaatse is. */
/** Zoveel korter helpen ze iemand die niet mee hoeft als er al een volgende melding op ze wacht. */
const korterDeel = (): number => plus().zorgKort / 100;
/** Hoe lang ze ter plaatse nog bezig zijn met wie niet mee hoeft. `kort`: er wacht een volgende melding. */
export function helpRest(s: Spel, z: Zaak, kort: boolean): number {
  return Math.max(
    0,
    ...patienten(s, z.id)
      .filter((p) => p.status === 'plaats' && !p.mee && !isRit(s, p))
      .map(
        (p) =>
          kijkt() +
          behandel(p.kleur) * stabielMaal(s, z.id) * (kort ? korterDeel() : 1) -
          (p.sinds === undefined ? 0 : s.tijd - p.sinds),
      ),
  );
}
/** Hoe lang het ongeveer nog duurt tot iedereen is geholpen en wie mee moet, onderweg is. */
export const patRest = (s: Spel, z: Zaak): number =>
  Math.max(
    helpRest(s, z, false),
    ...patienten(s, z.id)
      .filter((p) => p.status === 'plaats' && p.mee)
      .map((p) =>
        p.klaar !== undefined
          ? p.klaar - s.tijd
          : kijkt() +
            behandel(p.kleur) * stabielMaal(s, z.id) * roodBij(p) -
            (p.sinds === undefined ? 0 : s.tijd - p.sinds),
      ),
  );
/** Zoveel ambulances staan er zonder eigen patiënt, terwijl iedereen al wordt geholpen. */
const overAmb = (s: Spel, z: Zaak, daar: Eenheid[]): number =>
  patienten(s, z.id).some((p) => p.mee && p.status === 'plaats' && !p.eenheid)
    ? 0
    : Math.min(meehelpers(), daar.filter((e) => vast(e.id).rol === 'AMB' && !e.pat).length);
/** De patiënten van deze ambulance die nog niet weg zijn. */
const aanBoord = (s: Spel, e: Eenheid): Patient[] =>
  s.patienten.filter((x) => x.eenheid === e.id && x.status === 'plaats');
/** Komt er al zo iemand zodra hij vrij is? Dan vraagt een eenheid er niet nog een keer om. */
const straks = (s: Spel, incs: Incident[], rol: Nodigrol[]): boolean =>
  incs.some((x) => wachtOp(s, x).some((e) => heeftRol(vast(e.id), rol)));
export function verzorg(s: Spel, dt: number, r: Routes, z: Zaak, m: Melding, w: Waar, incs: Incident[]): void {
  const daar = incs.flatMap((i) => i.eenheden.map((x) => eenheid(s, x)).filter((e) => e.status === 'TP')),
    rit = !!m.rit,
    rea = zorgMaal(
      m,
      daar.map((e) => vast(e.id)),
    );
  for (const p of patienten(s, z.id)
    .filter((x) => x.status === 'plaats')
    .sort((a, b) => a.kleur - b.kleur)) {
    const i = incs.find((x) => x.eenheden.length) ?? incs[0],
      zorg = daar.some((e) => heeftRol(vast(e.id), ['AMB', 'RR', 'MMT', 'ZA']));
    if (!rit && !zorg && !(z.aed?.er && wortel(melding(z.m)) === 'reanimatie'))
      p.toestand = Math.max(0, p.toestand - dt * (p.kleur === 1 ? 0.028 : p.kleur === 2 ? 0.01 : 0.003));
    if (!i) continue;
    if (!p.mee && !rit) {
      // Lichtgewond: wie er staat, helpt ter plaatse. Dat houdt geen ambulance bezet.
      if (!daar.length) continue;
      p.sinds ??= s.tijd;
      if (p.bekend === undefined && s.tijd - p.sinds > 90) {
        p.bekend = p.gemeld = s.tijd;
        noteer(
          s,
          i,
          daar[0].id,
          `Patiënt: ${p.sekse === 'm' ? 'man' : 'vrouw'}, ${p.oud} jaar. ${p.wat}. Hoeft niet mee`,
        );
      }
      const kort = daar.every((e) => e.hierna?.length);
      if (s.tijd - p.sinds > kijkt() + behandel(p.kleur) * rea * (kort ? korterDeel() : 1)) p.status = 'behandeld';
      continue;
    }
    if (!p.eenheid) {
      // Een ambulance met plek over neemt ook iemand mee die minder erg gewond is.
      const amb =
        daar.find((e) => (vast(e.id).rol === 'AMB' || (rit && vast(e.id).rol === 'ZA')) && !e.pat) ??
        (rit || p.kleur === 1
          ? undefined
          : daar.find((e) => e.status === 'TP' && e.pat && aanBoord(s, e).length < patPlek(vast(e.id))));
      if (!amb) {
        if (
          daar.length &&
          !rit &&
          s.tijd - (p.gevraagd ?? 0) > 300 &&
          !incs.some((x) => x.eenheden.some((q) => vast(q).rol === 'AMB' && eenheid(s, q).status !== 'TP')) &&
          !straks(s, incs, ['AMB']) &&
          daar.every((x) => vast(x.id).rol !== 'AMB' || x.pat)
        ) {
          p.gevraagd = s.tijd;
          praat(s, daar[0], 'Er ligt hier nog een patiënt die mee moet. Graag een ambulance.', {
            vraag: true,
            incident: i.id,
            rol: ['AMB'],
            pat: p.id,
          });
        }
        continue;
      }
      p.gevraagd = undefined;
      p.eenheid = amb.id;
      p.sinds = s.tijd;
      amb.pat ??= p.id;
    }
    const e = eenheid(s, p.eenheid),
      sinds = s.tijd - p.sinds!,
      snel = daar.some((x) => heeftRol(vast(x.id), ['RR'])) ? 0.75 : 1;
    if (e.status !== 'TP') continue;
    if (rit) {
      const op = Math.max(p.sinds! + 180, (i.rit?.op ?? z.op ?? 0) - 60, (z.op ?? 0) - 60);
      if (s.tijd < op) continue;
      if (i.rit?.naar && i.rit.naar !== w.naar && !z.fout) {
        z.fout = i.rit.naar;
        praat(s, e, `De patiënt moet volgens de papieren naar ${plekNaam(w.naar!)}. Wij rijden daarheen.`, {
          incident: i.id,
        });
      }
      p.bekend = p.gemeld = s.tijd;
      p.naar = { plek: w.naar!, door: 'jij' };
      rijdMet(s, r, i, e, p, w.naar!, i.prio ?? 3);
      continue;
    }
    if (p.toestand <= 0 && p.status === 'plaats') {
      p.status = 'overleden';
      p.eenheid = undefined;
      if (e.pat === p.id) e.pat = aanBoord(s, e)[0]?.id;
      praat(s, e, 'Wij konden de patiënt helaas niet meer helpen.', { incident: i.id });
      continue;
    }
    if (p.bekend === undefined) {
      if (sinds < 50 * snel) continue;
      p.bekend = s.tijd;
      p.klaar = s.tijd + behandel(p.kleur) * snel * korter(s) * rea * roodBij(p);
      if (rea !== 1) p.rea = rea;
      noteer(s, i, e.id, `Patiënt: ${p.sekse === 'm' ? 'man' : 'vrouw'}, ${p.oud} jaar. ${p.wat}. Urgentie ${p.kleur}`);
    }
    if (p.gemeld === undefined && s.tijd - p.bekend > 14) {
      p.gemeld = s.tijd;
      noteer(s, i, e.id, `Patiëntcode ${patCode(p)}, ${AFD[p.afd].toLowerCase()}`);
    }
    if (p.arts && p.artsOp === undefined) {
      p.artsOp = s.tijd;
      z.extra.push({ rol: ['MMT'], n: 1 });
      if (
        !incs.some((x) => x.eenheden.some((q) => vast(q).rol === 'MMT')) &&
        !z.geweest.some((q) => vast(q).rol === 'MMT')
      )
        praat(s, e, 'De patiënt is er slecht aan toe. Graag de traumahelikopter erbij.', {
          vraag: true,
          urgent: true,
          incident: i.id,
          rol: ['MMT'],
          pat: p.id,
        });
    }
    if (p.til && p.tilOp === undefined && s.tijd - p.bekend > 60) {
      p.tilOp = s.tijd;
      z.extra.push({ rol: p.til === 'TS' ? ['TS', 'HW'] : ['HW'], n: 1 });
      if (
        tekort(
          [{ rol: p.til === 'TS' ? ['TS', 'HW'] : ['HW'], n: 1 }],
          incs.flatMap((x) => x.eenheden.map((q) => vast(q).rol)),
        ).length &&
        !straks(s, incs, p.til === 'TS' ? ['TS', 'HW'] : ['HW'])
      )
        praat(
          s,
          e,
          p.til === 'HW'
            ? 'De patiënt kan niet over de trap. Graag een hoogwerker om hem via het raam te halen.'
            : 'Wij krijgen de patiënt niet alleen buiten. Graag de brandweer om te tillen.',
          { vraag: true, incident: i.id, rol: p.til === 'TS' ? ['TS', 'HW'] : ['HW'], pat: p.id },
        );
    }
    // Wachten op de arts of op tilhulp, maar niet eindeloos.
    const heli = daar.find((x) => vast(x.id).rol === 'MMT' && (x.pat === undefined || x.pat === p.id)),
      wachtArts = p.arts && !heli && s.tijd - p.artsOp! < 1300,
      wachtTil =
        (p.til && p.tilOp === undefined) ||
        (p.tilOp !== undefined &&
          !daar.some((x) => (p.til === 'TS' ? ['TS', 'HW'] : ['HW']).includes(vast(x.id).rol)) &&
          s.tijd - p.tilOp < 1500);
    if (heli && p.arts && heli.pat === undefined) {
      heli.pat = p.id;
      p.klaar = Math.max(p.klaar!, s.tijd + 300);
      praat(s, heli, 'Wij hebben de patiënt samen met de ambulance in behandeling.', {
        over: 'samen',
        incident: heli.incident,
        pat: p.id,
      });
    }
    // Een ambulance die over is, helpt mee, en een ploeg die kan reanimeren ook. Gaan die weer weg, dan duurt de rest weer langer.
    const mee = overAmb(s, z, daar);
    if (mee !== (p.hulp ?? 0) || rea !== (p.rea ?? 1)) {
      if (p.klaar! > s.tijd)
        p.klaar = s.tijd + ((p.klaar! - s.tijd) * hulpMaal(mee) * rea) / (hulpMaal(p.hulp ?? 0) * (p.rea ?? 1));
      p.hulp = mee;
      p.rea = rea;
    }
    p.gereed = !(s.tijd < p.klaar! || wachtArts || wachtTil);
    // Samen in één ambulance: iedereen moet klaar zijn, en de eerste patiënt bepaalt waarheen.
    const samen = aanBoord(s, e).filter((x) => x !== p);
    if (!p.gereed || e.pat !== p.id || samen.some((x) => !x.gereed)) continue;
    if (!p.naar) {
      if (s.opties.zorg === 'zelf') {
        if (p.gevraagd === undefined || s.tijd - p.gevraagd > 300) {
          p.gevraagd = s.tijd;
          praat(
            s,
            e,
            `Klaar om te rijden met ${patCode(p)}${samen.length ? ` en nog ${samen.length === 1 ? 'een patiënt' : `${samen.length} patiënten`}` : ''}. Naar welk ziekenhuis?`,
            {
              vraag: true,
              incident: i.id,
              pat: p.id,
              soort: 'bestemming',
            },
          );
        }
        continue;
      }
      const k = ziekenhuisKeuzes(s, p),
        z1 = k.find((x) => x.kan) ?? k[0];
      p.naar = { plek: z1.plek.id, afd: z1.afd, door: 'eenheid' };
      if (s.opties.zorg === 'auto' && z1.kan) boek(s, p, z1.plek.id, p.afd, aankomstOp(s, p, z1.plek.id));
    }
    const tilhulp =
      p.tilOp !== undefined
        ? daar.find((x) => (p.til === 'TS' ? ['TS', 'HW'] : ['HW']).includes(vast(x.id).rol))
        : undefined;
    if (tilhulp)
      praat(s, tilhulp, 'De tilassistentie is afgerond. De ambulance kan met de patiënt vertrekken.', {
        over: 'samen',
        incident: tilhulp.incident,
        pat: p.id,
      });
    for (const x of samen) {
      x.status = 'onderweg';
      x.vertrok = s.tijd;
      x.naar = { ...p.naar, afd: capaciteit(s, p.naar.plek, x.afd) ? x.afd : 'SEH' };
    }
    rijdMet(s, r, i, e, p, p.naar.plek, p.kleur);
    if (heli && heli.pat === p.id) {
      heli.status = 'NZ';
      i.eenheden = i.eenheden.filter((x) => x !== heli.id);
      z.geweest.push(heli.id);
      heli.incident = undefined;
      vertrek(s, r, heli, p.naar.plek, 1);
    }
  }
}

function laatAmbulancesGaan(s: Spel, i: Incident): void {
  const z = s.zaken[i.zaak],
    mist = (l: Nodigrol[]): number => tekort(nodigNu(z), l).reduce((a, x) => a + x.n, 0);
  let rollen = aanwezig(s, z);
  for (const e of i.eenheden.map((q) => eenheid(s, q))) {
    if (e.status !== 'TP' || vast(e.id).rol !== 'AMB' || e.pat) continue;
    const zonder = [...rollen];
    for (const q of rollenVan(vast(e.id))) zonder.splice(zonder.indexOf(q), 1);
    if (mist(zonder) > mist(rollen)) continue;
    rollen = zonder;
    e.tot = s.tijd + 20;
  }
}
function rijdMet(s: Spel, r: Routes, i: Incident, e: Eenheid, p: Patient, naar: string, prio: Prio): void {
  p.status = 'onderweg';
  p.vertrok = s.tijd;
  s.zaken[p.zaak].geweest.push(e.id);
  if (s.zaken[p.zaak].vervoer) bedVrij(s, s.zaken[p.zaak]);
  i.eenheden = i.eenheden.filter((x) => x !== e.id);
  for (const t of i.taken) if (t.eenheid === e.id) t.weg = true;
  e.incident = undefined;
  e.status = 'NZ';
  e.sa = undefined;
  for (const q of s.porto) if (q.eenheid === e.id && q.vraag && q.antwoord === undefined) q.antwoord = s.tijd;
  // Is iedereen geholpen, dan gaan de ambulances die meehielpen ook weer weg. Wie hier nodig is, blijft.
  if (!patienten(s, p.zaak).some((x) => x.mee && x.status === 'plaats')) laatAmbulancesGaan(s, i);
  vertrek(s, r, e, naar, prio);
  if (e.rit!.duur < 5) e.rit!.duur = 5;
  noteer(s, i, 'SYS', `${e.id} rijdt met ${isRit(s, p) ? 'de patiënt' : patCode(p)} naar ${plekNaam(naar)}`);
}

export function bestemming(s: Spel, r: Routes, a: Extract<Actie, { d: 'bestemming' }>, wie: string): void {
  const wens = s.patienten.find((x) => x.id === a.pat),
    // Rijden ze samen in één ambulance, dan geldt de keuze voor iedereen.
    eerste = wens?.eenheid ? eenheid(s, wens.eenheid).pat : undefined,
    p = (eerste && s.patienten.find((x) => x.id === eerste)) || wens;
  if (!p || !['plaats', 'onderweg'].includes(p.status) || isRit(s, p)) return;
  const afd = (p === wens ? a.afd : undefined) ?? p.afd,
    van = aankomstOp(s, p, a.plek),
    naam = plekNaam(a.plek);
  if (!a.toch && !capaciteit(s, a.plek, afd)) {
    p.weiger = { plek: a.plek, tekst: `${naam} heeft geen ${AFD[afd].toLowerCase()}`, t: s.tijd };
    return;
  }
  if (!a.toch && !plekVrij(s, a.plek, afd, van, van + BEZET[p.kleur], p.bed)) {
    p.weiger = { plek: a.plek, tekst: `${naam} heeft geen plek op de ${AFD[afd].toLowerCase()}`, t: s.tijd };
    return;
  }
  p.weiger = undefined;
  p.naar = { plek: a.plek, afd, door: 'jij' };
  if (!a.toch) boek(s, p, a.plek, afd, van);
  else if (p.bed) {
    s.bedden = s.bedden.filter((b) => b.id !== p.bed);
    p.bed = undefined;
  }
  const e = p.eenheid ? eenheid(s, p.eenheid) : undefined;
  for (const q of s.porto) if (q.pat === p.id && (q.soort === 'bestemming' || q.soort === 'bed')) q.antwoord ??= s.tijd;
  if (e?.sa) {
    e.sa = e.sa.filter((q) => q.soort !== 'bestemming' && q.soort !== 'bed');
    if (!e.sa.length) e.sa = undefined;
  }
  logt(s, wieNr(wie), `${patCode(p)} aangemeld bij ${naam}`, { eenheid: p.eenheid });
  if (e)
    for (const x of s.patienten)
      if (x !== p && x.eenheid === e.id && x.status === 'onderweg')
        x.naar = { plek: a.plek, afd: capaciteit(s, a.plek, x.afd) ? x.afd : 'SEH', door: 'jij' };
  if (e) {
    roep(s, e, wie, `Jullie bestemming is ${naam}, ${AFD[afd].toLowerCase()}.`);
    zend(s, e, { tekst: `Begrepen, ${naam}.`, af: true }, 3);
    if (e.status === 'NZ' && e.rit?.naar !== a.plek) vertrek(s, r, e, a.plek, p.kleur);
    // Stond hij in de gang te wachten, dan rijdt hij nu door naar een ander ziekenhuis.
    else if (e.status === 'AZ' && e.wacht && e.plek !== a.plek) {
      delete e.wacht;
      e.status = 'NZ';
      vertrek(s, r, e, a.plek, p.kleur);
    }
  }
}

export function overdracht(s: Spel, e: Eenheid): void {
  const p = s.patienten.find((x) => x.id === e.pat);
  e.status = 'AZ';
  if (!p || p.eenheid !== e.id) {
    e.tot = s.tijd + (e.volgrit ? 60 : 240) * postTijd(e);
    return;
  }
  p.aan = s.tijd;
  for (const x of s.patienten)
    if (x !== p && x.eenheid === e.id && x.status === 'onderweg') {
      x.aan = s.tijd;
      const waar = x.naar!.plek,
        q = x.naar!.afd ?? x.afd;
      if (capaciteit(s, waar, q) && plekVrij(s, waar, q, s.tijd, s.tijd + BEZET[x.kleur])) boek(s, x, waar, q, s.tijd);
    }
  if (isRit(s, p)) {
    e.tot = s.tijd + 300;
    return;
  }
  const zh = p.naar!.plek;
  let tijd = p.kleur === 1 ? 420 : 540;
  if (!p.bed) {
    if (!boekPlek(s, p, zh)) {
      e.tot = undefined;
      e.wacht = { op: 'bed', sinds: s.tijd };
      praat(s, e, `Er is geen plek bij ${plekNaam(zh)}. Wij staan te wachten in de gang.`, {
        vraag: true,
        soort: 'bed',
        pat: p.id,
      });
      return;
    }
    tijd += 120;
  }
  e.tot = s.tijd + (e.volgrit ? tijd * 0.6 : tijd) * postTijd(e);
}
