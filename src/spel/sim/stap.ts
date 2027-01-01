/** Eén tel in de wereld: bellers, eenheden en incidenten gaan verder. */
import { stapWacht, vervoerKlaar, wachtOpCel } from './vervoer';
import type { Ergermaat } from '../ergermaat';
import { stapStof, stofMaal, stofStraks } from '../stof';
import { rollenVan } from '../meenemen';
import { basisRollen, heeftRol, helptAlleen, isLos } from '../uitvoering';
import { gewondMaal, steunMaal, steunt } from '../steun';
import { uitrukNaar } from '../vak';
import { uitrukVast } from '../bouw';
import { beginJacht, doelVan, groei, jaagt, leenWeg, stapJacht, stapOmgeving, surveilleer } from '../bijzonder';
import { watErWas } from '../afloop';
import { droneMaal, heliVond, heliVondst, inBeeld, kanHeli, stapDrone, teVinden } from '../drone';
import { stapWater, waterMaal, waterStraks } from '../water';
import {
  DIENST,
  type Eenheid,
  heeftDienst,
  LEIDING,
  type Nodigrol,
  ROLDIENST,
  STATUS,
  vast,
  type Vast,
  vliegt,
  vloot,
  nodigDienst,
} from '../eenheden';
import { plek, plekNaam } from '../gebied';
import { TWEEDE } from '../lastig';
import { korter, lesTik } from '../les';
import { melding, type Melding, soort, vindMelding, type Waar, waarVan } from '../meldingen';
import { zegtEenheid } from '../praat';
import { hooguit, realismeRegels } from '../regels';
import { opRit, type Routes, schatRit, vertrekMaal } from '../route';
import { EXTERN, externBij, type ExternId } from '../zorg';
import { hierna, rijDoor, wachtOp } from './alarm';
import { handenMaal, helpers, hulpMaal, kanHelpen } from './meehelpen';
import { eenheid, groet, id, kans, logt, noteer, opKlok, twee, uurNu, zaakVan } from './basis';
import { zegt } from './bellers';
import { noteert } from './buiten';
import { beoordeel, hoeOpTijd, wachtTot } from './cijfer';
import { vrijeCellen } from './cel';
import { doe } from './doen';
import { stapBreed } from './breed';
import { stapErger, teLaat } from './erger';
import { stapAlvast } from './alvast';
import { stapMeevaller } from './meevaller';
import { bel, draaiVerhaal, ophangen, zegtBeller, spontaneBeller } from './gesprek';
import {
  aanwezig,
  aanwezigen,
  gaatWeg,
  goedePlek,
  laterTekst,
  laterVan,
  NOGNODIG,
  nodigNu,
  opsomming,
  samen,
  tekort,
  vrij,
  wachtTekst,
} from './kiezen';
import { weet } from './opdracht';
import { maakPatienten, overdracht, patienten, verzorg } from './patient';
import { stapAgenda } from './agenda';
import { bezorg, praat, zend } from './porto';
import { buiten, gaOefenen, herijk, los, naarHuis, valtStil, vertrek } from './rijden';
import { kanRol, opnieuwPlannen, opTijd, past, plan, rust, verseWaar, voertuigenErbij } from './rooster';
import { ruimte, volgende } from './ruimte';
import type { Incident, Spel, Zaak } from './types';
import {
  afgeleverd,
  CELROL,
  eersteVan,
  haalOp,
  maakVervolg,
  pakAantal,
  neemtMee,
  verdeel,
  vraagAuto,
} from './verdachte';

/** Een verdachte staat soms ver weg klaar. De afgesproken tijd laat genoeg ruimte om te rijden, plus tien minuten. */
function aanrijtijd(s: Spel, m: Melding, w: number): number {
  if (!m.cel) return 0;
  const heen = plek(waarVan(m, w).plek).ll,
    l = s.eenheden.filter((e) => vast(e.id).rol === 'NH' && !vast(e.id).leen);
  if (!l.length) return 0;
  return 600 + Math.min(...l.map((e) => schatRit(plek(vast(e.id).thuis).ll, heen, { prio: 3, soort: 'licht' })));
}

/** Gaat iets onverwachts door? `p` is de gewone kans; het beheer maakt die groter of kleiner. */
function vaker(s: Spel, p: number): boolean {
  const k = (p * realismeRegels().onverwacht) / 100;
  return k > 0 && (k >= 1 || kans(s) < k);
}
/** Een nieuwe melding: vanaf nu gaat de telefoon. */
export function komtBinnen(s: Spel, r: Routes, mid: string, w: number, waar?: Waar, maat?: Ergermaat): void {
  const zid = id(s, 'z'),
    m = melding(mid);
  s.zaken[zid] = {
    id: zid,
    m: mid,
    w,
    begon: s.tijd,
    gemist: 0,
    extra: [],
    extern: {},
    geweest: [],
    ...(waar && !m.rit && !m.cel && !m.jacht ? { waar } : {}),
    ...(maat && m.erger ? { maat } : {}),
    ...(m.dubbel && vaker(s, 1) ? { dubbelOp: s.tijd + 100 + kans(s) * 120 } : {}),
    ...(m.rit
      ? {
          op:
            s.tijd +
            Math.ceil((opKlok(s, s.tijd) + Math.max(m.rit.over, aanrijtijd(s, m, w))) / 300) * 300 -
            opKlok(s, s.tijd),
        }
      : {}),
    ...(m.cel ? { boef: { wie: '' } } : {}),
  };
  if (m.jacht) {
    if (!beginJacht(s, r, zid)) delete s.zaken[zid];
    return;
  }
  maakPatienten(s, s.zaken[zid]);
  bel(s, zid, 'eerste');
  if (m.lastig) tweedeErbij(s, m);
  if (s.patienten.length > 260)
    s.patienten = s.patienten.filter(
      (p, k) => k > 130 || !s.zaken[p.zaak].klaar || p.status === 'plaats' || p.status === 'onderweg',
    );
}

/** Bij twee tegelijk komt er meteen een tweede spoedmelding, als er genoeg eenheden voor allebei zijn. */
function tweedeErbij(s: Spel, m: Melding): void {
  const rollen = vloot().flatMap(rollenVan);
  const kan = (m.lastig?.tegelijk ?? [])
    .flatMap((x) => vindMelding(x) ?? [])
    .filter(
      (x) => !x.uit && past(x) && opTijd(s, x) && ruimte(s, x) && !tekort([...m.nodig, ...x.nodig], rollen).length,
    );
  if (!kan.length) return;
  const x = kan[Math.floor(kans(s) * kan.length)];
  s.rooster = [{ t: s.tijd + TWEEDE, m: x.id, w: verseWaar(s, x) }, ...s.rooster];
}

/** Eén melding: nog een keer bellen, een tweede beller, of een instantie die aankomt. */
function stapZaak(s: Spel, z: Zaak): void {
  if (z.klaar) return;
  if (z.terugOp !== undefined && s.tijd >= z.terugOp) {
    z.terugOp = undefined;
    if (!s.incidenten.some((i) => i.zaak === z.id)) bel(s, z.id, 'terug');
  }
  if (z.dubbelOp !== undefined && s.tijd >= z.dubbelOp) {
    z.dubbelOp = undefined;
    if (s.incidenten.some((i) => i.zaak === z.id && i.status === 'open')) bel(s, z.id, 'dubbel');
  }
  if (melding(z.m).erger) teLaat(s, z, melding(z.m));
  for (const [x, e] of Object.entries(z.extern) as [ExternId, NonNullable<Zaak['extern'][ExternId]>][])
    if (e.komt !== undefined && e.er === undefined && s.tijd >= e.komt) {
      e.er = s.tijd;
      const i = s.incidenten.find((q) => q.zaak === z.id && q.status !== 'gesloten');
      if (i) noteer(s, i, 'SYS', `${EXTERN[x].naam} is ter plaatse`);
    }
}
/** De telefoon: wie te lang wacht, hangt op, en wie iets gevraagd kreeg, geeft antwoord. */
function stapGesprekken(s: Spel): void {
  const { ophang, wacht, terugbel } = realismeRegels();
  for (const g of s.gesprekken)
    if (g.status === 'belt' && s.tijd - g.begon > Math.min(ophang, g.soort === 'dubbel' ? 80 : ophang)) {
      g.status = 'gemist';
      g.einde = s.tijd;
      if (g.soort !== 'dubbel') {
        const z = s.zaken[g.zaak];
        z.gemist++;
        if (z.gemist === 1) z.terugOp = s.tijd + terugbel;
        else beoordeel(s, g.zaak);
      }
    }
  for (const g of s.gesprekken)
    if (g.bezig && s.tijd - (g.vraagOp ?? 0) >= 1.2) {
      if (!g.chat && (g.status === 'klaar' || g.status === 'gemist')) g.bezig = false;
      else if (g.extern) noteert(s, g);
      else zegtBeller(s, g);
    }
  for (const g of s.gesprekken)
    if (g.status === 'gesprek' && !g.bezig && !g.extern && g.soort !== 'dubbel') draaiVerhaal(s, g);
  for (const g of s.gesprekken) spontaneBeller(s, g);
  for (const g of s.gesprekken)
    if (g.status === 'wacht' && s.tijd - g.wachtOp! > wacht) {
      zegt(s, g, 's', 'De beller heeft opgehangen');
      ophangen(s, g);
    }
}
/** Eén eenheid: rijden, aankomen, klaar zijn en in of uit dienst gaan. */
function stapEenheid(s: Spel, dt: number, r: Routes, e: Eenheid, uur: number): void {
  const i = s.incidenten.find((x) => x.id === e.incident),
    v = vast(e.id);
  if (e.bakTijd !== undefined) {
    e.bakTijd -= dt;
    if (e.bakTijd <= 0) delete e.bakTijd;
  }
  if (e.rit) {
    herijk(s, r, e);
    const p = opRit(r, e.rit, s.tijd);
    e.ll = p.ll;
    e.hoek = p.hoek;
    e.kmu = Math.round(p.kmu);
    if (s.tijd >= e.rit.begon + e.rit.duur) {
      e.plek = e.rit.naar;
      e.ll = plek(e.plek).ll;
      e.rit = undefined;
      delete e.kmu;
      if (e.status === 'AR' && i && i.ugs && e.plek === i.ugs && e.plek !== i.plek) {
        e.status = 'UG';
        logt(s, e.id, `Wacht op de verzamelplek, ${plekNaam(e.plek)}`, { incident: i.id, eenheid: e.id });
      } else if (e.status === 'AR' && i && jaagt(s, i)) {
        e.status = 'TP';
        zend(s, e, { tekst: `Wij staan klaar op de ${plek(e.plek).straat}.`, af: true, incident: i.id }, 1);
      } else if (e.status === 'AR' && i) {
        e.status = 'TP';
        aankomst(s, i, e);
      } else if (e.status === 'NZ') overdracht(s, e);
      else if (e.status === 'VV') {
        e.status = 'OV';
        e.tot = s.tijd + (e.volgrit ? 120 : 300);
        if (i && s.zaken[i.zaak].vervolg && !vrijeCellen(s, e.plek, e.id)) wachtOpCel(s, e, i);
        logt(s, e.id, `Met de verdachte bij ${plekNaam(e.plek)}`, { incident: e.incident, eenheid: e.id });
      } else if (e.status === 'TR') e.status = 'OP';
    }
  }
  if (e.stuk !== undefined && s.tijd >= e.stuk) {
    e.stuk = undefined;
    e.status = rust(v);
    e.plek = v.thuis;
    e.ll = plek(v.thuis).ll;
    praat(s, e, 'Onze wagen is gemaakt. Wij zijn weer inzetbaar.');
  }
  if (e.pech !== undefined) {
    if (e.status !== 'AR' || !i) e.pech = undefined;
    else if (s.tijd >= e.pech) {
      valtStil(s, r, e, i);
      return;
    }
  }
  if (e.status === 'AL' && i) {
    const t = i.taken.findLast((x) => x.eenheid === e.id && !x.weg),
      q = t?.runs[t.runs.length - 1];
    if (q && !q.uit && s.tijd >= q.op) {
      q.uit = q.goed ? 'ok' : 'mis';
      e.mislukt = !q.goed;
      if (q.goed)
        e.tot =
          s.tijd +
          (e.rit || e.plek !== v.thuis ? 6 : i.plek ? uitrukNaar(v, i.plek) : uitrukVast(v)) *
            vertrekMaal(i.prio ?? 2) +
          (e.bakTijd ?? 0);
      else noteer(s, i, 'SYS', `Alarmering van ${e.id} is mislukt`);
    }
    if (i.plek && e.tot !== undefined && s.tijd >= e.tot) {
      e.status = 'AR';
      vertrek(s, r, e, doelVan(i, e), i.prio ?? 2);
      if (e.rit!.duur < 1) e.rit!.duur = 5;
      // Deze kans stelt het beheer precies in, dus die gaat niet langs `vaker()`.
      if (v.pech && kans(s) < v.pech) e.pech = s.tijd + Math.max(25, e.rit!.duur * 0.4);
    }
  }
  if (e.status === 'TP' && i && e.tot !== undefined && s.tijd >= e.tot) {
    const { z, m, w } = zaakVan(s, i.zaak);
    // Is er intussen meer hulp nodig en kan deze eenheid dat, dan blijft hij.
    if (i.niets?.includes(e.id) && !m.buiten && goedePlek(i, w) && blijft(s, z, e)) {
      i.niets = i.niets.filter((x) => x !== e.id);
      i.overbodig = Math.max(0, i.overbodig - 1);
      delete e.tot;
      praat(s, e, 'Wij zijn hier toch nodig, dus wij blijven.', { incident: i.id });
    } else {
      noteer(s, i, 'SYS', `${e.id} was niet nodig en is weer vrij`);
      los(s, r, i, e);
    }
  }
  if (e.wacht) stapWacht(s, r, e);
  if (e.status === 'OV' && e.tot !== undefined && s.tijd >= e.tot) {
    delete e.wachtCel;
    afgeleverd(s, r, e, i);
  }
  if (e.status === 'AZ' && e.tot !== undefined && s.tijd >= e.tot) {
    const l = s.patienten.filter((x) => x.status === 'onderweg' && x.eenheid === e.id);
    for (const x of l) x.status = 'over';
    logt(s, e.id, `${l.length > 1 ? `${l.length} patiënten` : 'Patiënt'} overgedragen, weer vrij`, { eenheid: e.id });
    naarHuis(s, r, e);
    for (const x of l) if (s.zaken[x.zaak]?.vervoer) vervoerKlaar(s, r, s.zaken[x.zaak], e);
  }
  for (const q of e.sa ?? [])
    if (q.vraag && !q.urgent && q.soort !== 'uitmelden' && s.tijd - q.t > realismeRegels().dringend) q.urgent = true;
  if (e.oefent) gaOefenen(s, e);
  if (v.uren) {
    const dienst = heeftDienst(v, uur);
    if (dienst && e.status === 'BD' && e.stuk === undefined && !e.oefent && s.tijd % 60 < dt) {
      e.status = rust(v);
      e.ll = plek(v.thuis).ll;
      e.plek = v.thuis;
      praat(s, e, `${groet(s)}, wij zijn in dienst tot ${twee(v.uren[1] % 24)}:00.`);
    }
    if (!dienst && vrij(e) && !e.rit && !e.incident) {
      if (!s.opties.uitmelden) buiten(s, e);
      else if (
        !e.sa?.some((q) => q.soort === 'uitmelden') &&
        !s.straks.some((q) => q.eenheid === e.id) &&
        !s.porto.some((q) => q.eenheid === e.id && q.soort === 'uitmelden' && s.tijd - q.t < 900)
      )
        praat(s, e, 'Onze dienst zit erop. Mogen wij naar huis?', { vraag: true, soort: 'uitmelden' });
    }
  }
}
/** Wie er bij dit incident is of nog komt, ook wie eerst een andere melding afmaakt. */
const komers = (s: Spel, i: Incident, z: Zaak): Vast[] =>
  [
    ...new Set([
      ...i.eenheden,
      ...s.incidenten.filter((x) => x.zaak === z.id).flatMap((x) => wachtOp(s, x).map((e) => e.id)),
    ]),
  ].map(vast);
const komenEr = (s: Spel, i: Incident, z: Zaak): Nodigrol[] => komers(s, i, z).flatMap(rollenVan);
/** Is er zonder deze eenheid minder van wat er nu nodig is? */
const blijft = (s: Spel, z: Zaak, e: Eenheid): boolean => {
  const tel = (l: { n: number }[]): number => l.reduce((a, x) => a + x.n, 0),
    met = aanwezigen(s, z),
    nodig = nodigNu(z),
    rollen = (l: Vast[]): Nodigrol[] => l.flatMap(rollenVan);
  return tel(tekort(nodig, rollen(met.filter((x) => x.id !== e.id)))) > tel(tekort(nodig, rollen(met)));
};
/** Zoveel seconden zoekt de helikopter zelf als niemand met de camera meekijkt. */
const ZOEKTZELF = 150;
/** Alleen de helikopter is er. Die kan zoeken en vinden, maar niet landen. Tot er iemand op de grond is, wacht hij en vraagt hij erom. Geeft waar zolang hij wacht. */
function wachtOpGrond(s: Spel, r: Routes, i: Incident, z: Zaak, m: Melding, hep: Eenheid): boolean {
  const mist = tekort(nodigNu(z), aanwezig(s, z));
  if (!mist.length) return false;
  if (i.zonder) {
    if (s.tijd >= (i.klaarOp ?? 0) && !patienten(s, z.id).some((p) => p.status === 'plaats')) klaar(s, r, i, m);
    return true;
  }
  const d = z.drone,
    wat = teVinden(m, !!z.erger?.n);
  if (
    !z.vond &&
    wat &&
    s.weer?.soort !== 'mist' &&
    (!d?.heli || d.stand === 'zelf') &&
    s.tijd - Math.max(i.terplaatse[hep.id] ?? s.tijd, d?.heli ? d.actie : 0) > ZOEKTZELF
  ) {
    heliVond(s, i, z, m, hep, wat);
    return true;
  }
  if (s.tijd - (i.laatsteVraag ?? i.terplaatse[hep.id] ?? s.tijd) <= 200) return true;
  i.laatsteVraag = s.tijd;
  const komt = tekort(nodigNu(z), komenEr(s, i, z));
  if (!komt.length) return true;
  if ((i.keer = (i.keer ?? 0) + 1) > 6) {
    i.zonder = true;
    i.klaarOp = s.tijd + 200;
    praat(s, hep, 'Er komt niemand op de grond bij. Wij moeten zo terug om te tanken.', { incident: i.id });
  } else
    praat(
      s,
      hep,
      `${z.vond ? inBeeld(z.vond.wat) : 'Wij zoeken nog.'} Er is ook iemand op de grond nodig. Graag ${opsomming(komt)}.`,
      { vraag: true, incident: i.id, rol: komt[0].rol, hulp: komt },
    );
  return true;
}
/** Eén incident: patiënten, extra hulp die nodig blijkt, en wanneer het klaar is. `gezien` onthoudt welke meldingen deze tel al aan de beurt waren. */
function stapIncident(s: Spel, dt: number, r: Routes, i: Incident, gezien: Set<string>): void {
  if (i.status !== 'open') return;
  const { z, m, w } = zaakVan(s, i.zaak);
  if (m.geen || z.vervolg || (m.jacht && !z.jacht)) return;
  if (z.zelf) {
    const er = i.eenheden.filter((x) => eenheid(s, x).status === 'TP').map((x) => i.terplaatse[x] ?? s.tijd);
    if (er.length && s.tijd - Math.min(...er) >= hooguit(m.duur)) klaar(s, r, i, m);
    return;
  }
  stapOmgeving(s, i, z, m, goedePlek(i, w));
  if (m.buiten) {
    const e = z.extern[m.buiten];
    if (e?.gebeld !== undefined && s.tijd - e.gebeld > 20) {
      noteer(s, i, 'SYS', `${EXTERN[m.buiten].naam} neemt het over`);
      klaar(s, r, i, m);
    }
    return;
  }
  if (!goedePlek(i, w)) return;
  const incs = s.incidenten.filter((x) => x.zaak === i.zaak && x.plek === w.plek && x.status === 'open');
  if (!gezien.has(z.id)) {
    gezien.add(z.id);
    if (m.cel) haalOp(s, r, z, w, incs);
    else verzorg(s, dt, r, z, m, w, incs);
  }
  if (m.cel || z.vervoer) return;
  const zoekt = !m.jacht && !!heliVondst(m, !!z.erger?.n),
    // Bij een zoektocht telt de helikopter niet als de eerste op de grond.
    grond = (x: string): boolean => !zoekt || vast(x).rol !== 'HEP',
    ter = incs.flatMap((x) => x.eenheden).filter((x) => eenheid(s, x).status === 'TP'),
    // Wie zei dat hij teruggaat, voert het woord niet meer. Alleen als er niets meer nodig is, rondt hij het nog af.
    weg = (x: string): boolean => incs.some((q) => gaatWeg(q, x)) && nodigNu(z).length > 0,
    praters = ter.filter((x) => !weg(x)),
    // Wie alleen helpt, laat het woord aan wie het werk doet.
    wie = praters.find((x) => grond(x) && !helptAlleen(vast(x))) ?? praters.find(grond) ?? praters[0],
    eerste = wie ? eenheid(s, wie) : undefined;
  const tijden = Object.entries(i.terplaatse).filter(([x]) => !weg(x)),
    beneden = tijden.filter(([x]) => grond(x)),
    sinds = (beneden.length ? beneden : tijden).map(([, t]) => t).sort((a, b) => a - b)[0];
  if (incs[0] === i) stapDrone(s, i, z, m, eerste, sinds);
  if (zoekt && wie && !grond(wie) && wachtOpGrond(s, r, i, z, m, eenheid(s, wie))) return;
  const later = laterVan(z, m);
  if (later && z.laterGemeld === undefined && eerste && sinds !== undefined && s.tijd - sinds > 70) {
    z.laterGemeld = s.tijd;
    const mist = tekort(nodigNu(z), komenEr(s, i, z));
    // Is wat hij vraagt al onderweg, dan vraagt hij het niet nog een keer.
    const komt = !mist.length && tekort(nodigNu(z), aanwezig(s, z)).length > 0;
    praat(s, eerste, komt ? wachtTekst(laterTekst(z)) : laterTekst(z), {
      vraag: mist.length > 0,
      incident: i.id,
      rol: mist[0]?.rol,
      ...(mist.length ? { hulp: mist } : {}),
    });
    i.laatsteVraag = s.tijd;
  }
  if (later && z.laterGemeld === undefined) return;
  const loopt = incs[0] === i && stapErger(s, i, z, m, eerste, sinds),
    breed = incs[0] === i && stapBreed(s, i, z, m, eerste),
    dorst = incs[0] === i && stapWater(s, i, z, m, sinds, komers(s, i, z)),
    kijkt = incs[0] === i && stapStof(s, i, z, m, sinds, komers(s, i, z)),
    groeit = groei(s, i, z, m, eerste, sinds) || loopt || breed || dorst || kijkt;
  if (incs[0] === i) stapMeevaller(s, z, m, w, incs, sinds);
  const externen = externBij(m);
  if (eerste && sinds !== undefined && s.tijd - sinds > 200)
    for (const [n, x] of externen.entries()) {
      const e = (z.extern[x] ??= { keer: 0 });
      if (e.gebeld !== undefined || e.op) continue;
      const wacht = e.gevraagd === undefined ? sinds + 200 + n * 120 : e.gevraagd + 600;
      if (s.tijd < wacht) continue;
      if (e.keer >= 2) {
        e.op = true;
        e.er = s.tijd;
        praat(s, eerste, `Wij hebben zelf ${EXTERN[x].bel} gebeld.`, { incident: i.id });
      } else {
        e.keer++;
        e.gevraagd = s.tijd;
        praat(s, eerste, EXTERN[x].vraag, { vraag: true, incident: i.id, extern: x });
      }
    }
  if (m.verdacht)
    vraagAuto(
      s,
      i,
      z,
      m,
      ter.map((id) => eenheid(s, id)),
    );
  const mist = tekort(nodigNu(z), aanwezig(s, z)),
    alleenZorg = m.nodig.every((x) => ['AMB', 'ZA'].includes(x.rol[0]));
  const hulp =
    alleenZorg || i.zonder
      ? 0
      : helpers(
          nodigNu(z),
          ter.map((id) => vast(id)),
        );
  const steun = steunMaal(
    m,
    ter.map((id) => vast(id)),
  );
  if (mist.length && !groeit) stapAlvast(s, r, i, z, m);
  if (!mist.length && i.compleet === undefined && !groeit) {
    i.compleet = s.tijd;
    i.hulp = hulp;
    i.steun = steun;
    i.klaarOp =
      s.tijd +
      (alleenZorg || z.alvast !== undefined
        ? 0
        : hooguit(
            m.duur *
              droneMaal(z) *
              handenMaal(
                ter.map((id) => vast(id)),
                m,
              ) *
              waterMaal(z, m, aanwezigen(s, z)) *
              stofMaal(m, aanwezigen(s, z)),
          ) *
          korter(s) *
          steun *
          hulpMaal(hulp));
    // Wie er alleen is of zich net meldde, heeft al verteld wat er aan de hand is.
    const alGezegd = eerste && (ter.length < 2 || s.tijd - (i.terplaatse[eerste.id] ?? 0) < 90);
    if (eerste && !alGezegd && i.klaarOp - s.tijd >= 120) {
      const diensten = new Set(ter.map((id) => vast(id).dienst));
      praat(
        s,
        eerste,
        diensten.size > 1
          ? 'Alle benodigde hulpdiensten zijn ter plaatse. Wij stemmen de werkzaamheden onderling af.'
          : 'De benodigde eenheden zijn ter plaatse. Wij zijn bezig met de afhandeling.',
        { incident: i.id, over: 'sitrep' },
      );
    }
  } else if (mist.length && eerste && !i.zonder && s.tijd - (i.laatsteVraag ?? sinds ?? s.tijd) > 200) {
    const komt = tekort(nodigNu(z), [...komenEr(s, i, z), ...z.geweest.flatMap((x) => rollenVan(vast(x)))]);
    i.laatsteVraag = s.tijd;
    if (komt.length && (i.keer = (i.keer ?? 0) + 1) > 6) {
      i.zonder = true;
      i.klaarOp = s.tijd + 200;
      praat(s, eerste, 'Er komt niemand meer bij. Wij lossen het zelf zo goed mogelijk op.', { incident: i.id });
    } else if (komt.length)
      praat(s, eerste, `${NOGNODIG} ${opsomming(komt)} nodig.`, {
        vraag: true,
        incident: i.id,
        rol: komt[0].rol,
        hulp: komt,
      });
  }
  // Ook wat er tijdens het werk bij kwam, blijft binnen de grens van het beheer.
  if (i.klaarOp !== undefined && i.compleet !== undefined && !i.zonder)
    i.klaarOp = Math.min(i.klaarOp, i.compleet + hooguit(Infinity));
  // Komt er tijdens het werk een extra voertuig bij, of gaat er een weg, dan geldt dat voor wat er nog te doen is.
  if (i.klaarOp !== undefined && !i.zonder && i.klaarOp > s.tijd && hulp !== (i.hulp ?? 0)) {
    i.klaarOp = s.tijd + ((i.klaarOp - s.tijd) * hulpMaal(hulp)) / hulpMaal(i.hulp ?? 0);
    i.hulp = hulp;
  }
  if (i.klaarOp !== undefined && !i.zonder && i.klaarOp > s.tijd && steun !== (i.steun ?? 1)) {
    i.klaarOp = s.tijd + ((i.klaarOp - s.tijd) * steun) / (i.steun ?? 1);
    i.steun = steun;
  }
  const wachtPat = patienten(s, z.id).some((p) => p.status === 'plaats'),
    wachtExt = externen.some((x) => z.extern[x]?.er === undefined);
  if (
    i.klaarOp !== undefined &&
    s.tijd >= i.klaarOp &&
    (!mist.length || i.zonder) &&
    !wachtPat &&
    !groeit &&
    (!wachtExt || i.zonder)
  ) {
    klaar(s, r, i, m);
    return;
  }
  // Iedereen is weg terwijl er nog iets ontbrak: na een tijdje sluit het vanzelf af, met een lager cijfer.
  if (
    i.ingezet.length &&
    !incs.some((x) => x.eenheden.length) &&
    !wachtPat &&
    s.tijd - (i.laatsteVraag ?? i.gemaakt) > 500
  )
    klaar(s, r, i, m);
}
/** Eén stap van de wereld. `dt` in spelseconden. */
export function stap(s: Spel, dt: number, r: Routes): void {
  if (s.afgelopen) return;
  s.tijd += dt;
  voertuigenErbij(s);
  if (s.vaart === 0 && s.stilTot !== undefined && s.tijd >= s.stilTot) {
    s.vaart = s.naStil ?? 1;
    delete s.stilTot;
    delete s.naStil;
    delete s.stilDoor;
    opnieuwPlannen(s);
  }
  if (s.gepland < s.inst.duur - 240 && s.tijd > s.gepland - 1800) plan(s);
  if (s.les) lesTik(s);
  for (let x = volgende(s); x; x = volgende(s)) komtBinnen(s, r, x.m, x.w, x.waar);
  bezorg(s);
  for (const p of s.porto)
    if (p.open && s.tijd - p.t >= 2) {
      delete p.open;
      const e = eenheid(s, p.eenheid);
      zend(
        s,
        e,
        {
          tekst: zegtEenheid(
            p.tekst,
            (p.incident === e.incident ? weet(s, e) : [])
              .filter((x) => !/^(Jullie|Incident|Er zijn genoeg)/.test(x))
              .map((x) => x.replace(/^Van de melder: /, '')),
            kans(s),
          ),
          af: true,
          incident: p.incident,
        },
        1,
      );
    }
  for (const z of Object.values(s.zaken)) stapZaak(s, z);
  stapGesprekken(s);
  const uur = uurNu(s);
  for (const e of s.eenheden) stapEenheid(s, dt, r, e, uur);

  rijDoor(s, r);
  stapJacht(s, r);
  stapAgenda(s, dt, r);
  surveilleer(s, r);
  leenWeg(s);
  const gezien = new Set<string>();
  for (const i of s.incidenten) stapIncident(s, dt, r, i, gezien);
  // Een achtervolging begint vanzelf, dus sluit hij ook vanzelf als niemand ernaar kijkt.
  for (const i of s.incidenten)
    if (
      i.status === 'afgehandeld' &&
      s.zaken[i.zaak].jacht &&
      !i.eenheden.length &&
      s.tijd - (i.kladblok.at(-1)?.t ?? i.gemaakt) > 600
    )
      doe(s, { d: 'sluit', incident: i.id }, r);
  if (
    s.tijd > s.inst.duur &&
    !s.rooster.length &&
    !s.gesprekken.some((g) => ['belt', 'gesprek', 'wacht'].includes(g.status)) &&
    s.incidenten.every((i) => i.status === 'gesloten') &&
    !Object.values(s.zaken).some((z) => !z.klaar && z.terugOp !== undefined)
  ) {
    for (const z of Object.keys(s.zaken)) beoordeel(s, z);
    s.afgelopen = true;
  }
}

/** Zegt een eerste bericht iets over een patiënt? */
const OVERPATIENT =
  /slachtoffer|patiënt|gewond|bloed|bewust|aanspreekbaar|vangen \w+ op|ademt|\b(hij|zij|ze|hem|haar|vrouw|man|kind|jongen|meisje)\b/i;
/** De eerste eenheid kijkt rond en vraagt meteen om alles wat er nog moet komen. Wat al rijdt, vraagt hij niet. */
function zegWatMist(s: Spel, i: Incident, z: Zaak, m: Melding, e: Eenheid): void {
  if (z.mistOp !== undefined || m.jacht) return;
  const er = z.geweest.flatMap((x) => rollenVan(vast(x))),
    komt = tekort(nodigNu(z), [...komenEr(s, i, z), ...er]);
  if (!komt.length) return;
  z.mistOp = i.laatsteVraag = s.tijd;
  praat(s, e, `${NOGNODIG} ${opsomming(komt)} nodig.`, {
    vraag: true,
    incident: i.id,
    rol: komt[0].rol,
    hulp: komt,
  });
}
export function aankomst(s: Spel, i: Incident, e: Eenheid): void {
  const { z, m, w } = zaakVan(s, i.zaak);
  logt(s, e.id, STATUS.TP.naam, { incident: i.id, eenheid: e.id });
  if (z.vervoer) {
    i.terplaatse[e.id] ??= s.tijd;
    praat(
      s,
      e,
      m.cel
        ? 'Wij zijn op het bureau en halen de arrestanten op.'
        : 'Wij zijn in het ziekenhuis en halen de patiënt op.',
      {
        incident: i.id,
      },
    );
    return;
  }
  if (z.zelf) {
    i.terplaatse[e.id] ??= s.tijd;
    praat(s, e, 'Wij zijn ter plaatse en kijken rond.', { incident: i.id });
    return;
  }
  if (m.geen) {
    i.overbodig++;
    praat(s, e, 'Hier is geen hulp nodig. Klopt deze melding?', { vraag: true, incident: i.id });
    return;
  }
  if (m.buiten) {
    i.overbodig++;
    e.tot = s.tijd + 300;
    praat(s, e, 'Wij kunnen hier weinig doen. Dit is iets voor een andere dienst.', { incident: i.id });
    return;
  }
  if (!goedePlek(i, w)) {
    praat(s, e, 'Wij zijn ter plaatse, maar zien hier niets. Klopt het adres?', {
      vraag: true,
      urgent: true,
      incident: i.id,
    });
    return;
  }
  const boven = (x: Vast): boolean => x.rol === 'HEP' && !m.jacht && !!heliVondst(m, !!z.erger?.n);
  if (boven(vast(e.id))) {
    i.terplaatse[e.id] ??= s.tijd;
    i.aankomstPrio ??= i.prio;
    // Met de camera erbij zegt hij dit zelf al.
    if (!kanHeli(s)) praat(s, e, 'Wij hangen boven het zoekgebied en zoeken mee.', { incident: i.id });
    return;
  }
  const hier = i.eenheden
      .filter((id) => id !== e.id && i.terplaatse[id] !== undefined && eenheid(s, id).status === 'TP')
      // Wie zo weer weggaat, telt niet: de volgende vertelt dan wat er aan de hand is.
      .filter((id) => !gaatWeg(i, id))
      .map((id) => vast(id))
      .filter((x) => !boven(x)),
    // Wie alleen helpt, vertelt niet wat er aan de hand is. Dat doet de eerste die het werk doet.
    al = hier.filter((x) => !helptAlleen(x)),
    pat = patienten(s, z.id),
    nodig = [
      ...samen([...m.nodig, ...(m.later?.nodig ?? []), ...(m.erger ?? []).flatMap((x) => x.nodig), ...z.extra], z.id),
      ...waterStraks(m),
      ...stofStraks(m),
      ...(pat.some((p) => p.arts) ? [{ rol: ['MMT'] as Nodigrol[], n: 1 }] : []),
      ...(pat.some((p) => p.til) ? [{ rol: ['TS', 'HW'] as Nodigrol[], n: 1 }] : []),
    ],
    open = tekort(nodig, al.flatMap(rollenVan)),
    ik = vast(e.id),
    rol = ik.rol;
  i.terplaatse[e.id] ??= s.tijd;
  i.aankomstPrio ??= i.prio;
  if (m.verdacht && CELROL.includes(vast(e.id).rol)) z.hoe ??= hoeOpTijd(m, wachtTot(s, z, i, s.tijd));
  if (!open.some((x) => heeftRol(ik, x.rol))) {
    const nu = nodigNu(z);
    if (basisRollen(ik).some((x) => kanHelpen(nu, x)) && helpers(nu, [...al, ik]) > helpers(nu, al))
      praat(s, e, 'Wij helpen hier mee, dan is het werk eerder klaar.', { incident: i.id });
    else if (rol === 'AMB' && !m.rit && pat.some((p) => p.mee && p.status === 'plaats'))
      praat(s, e, 'Wij helpen hier mee met de patiënt, dan kan de ambulance eerder weg.', { incident: i.id });
    else if (
      steunt(
        m,
        hier,
        ik,
        i.eenheden.map((id) => vast(id)),
      )
    )
      praat(
        s,
        e,
        steunMaal(m, [...hier, ik]) < steunMaal(m, hier) ||
          (pat.some((p) => p.status === 'plaats') && gewondMaal(m, [...hier, ik]) < gewondMaal(m, hier))
          ? 'Wij helpen hier mee, dan is het werk eerder klaar.'
          : 'Wij staan klaar om te helpen.',
        { incident: i.id },
      );
    else if (!LEIDING.includes(rol) && (rol !== 'RR' || isLos(ik))) {
      i.overbodig++;
      (i.niets ??= []).push(e.id);
      e.tot = s.tijd + 300;
      // Is er nog niemand, dan is er ook niet genoeg: deze eenheid kan hier alleen zelf niets doen.
      const eerste = !i.eenheden.some((id) => id !== e.id && i.terplaatse[id] !== undefined);
      praat(
        s,
        e,
        eerste
          ? 'Wij zijn de eersten hier, maar kunnen zelf niets doen. Wij gaan zo weer terug.'
          : 'Er zijn hier al genoeg eenheden. Wij gaan zo weer terug.',
        { incident: i.id },
      );
    }
  } else {
    // Wie de leiding heeft, vertelt wat er aan de hand is. Is een ander er eerder, dan houdt die het bij wat hij kan doen.
    const hoofd = soort(m.soort[0]).dienst,
      er = al.some((x) => x.dienst === hoofd),
      eigen =
        nodigDienst(rol) === hoofd || !m.nodig.some((x) => x.rol.some((q) => nodigDienst(q) === hoofd && kanRol([q])));
    const eerst = z.vond?.heli ? 'De helikopter wijst ons de weg.' : watErWas(eersteVan(m, z.hoe), [...al, ik]),
      // Is iedereen al geholpen of weg, dan ligt er niemand meer over wie deze eenheid iets kan zeggen.
      geholpen = pat.length > 0 && pat.every((p) => p.status !== 'plaats') && OVERPATIENT.test(eerst);
    if (eigen && !er)
      praat(
        s,
        e,
        `Meldkamer, wij zijn ter plaatse. ${geholpen ? `De ambulance heeft ${pat.length > 1 ? 'de patiënten' : 'de patiënt'} al geholpen. Wij doen de rest.` : eerst}`,
        { incident: i.id },
      );
    else if (!al.length)
      praat(
        s,
        e,
        ROLDIENST[rol] === 'po'
          ? `Wij zijn er als eersten en zetten de omgeving af voor de ${DIENST[hoofd].toLowerCase()}.`
          : ROLDIENST[rol] === 'am'
            ? pat.some((p) => p.status === 'plaats')
              ? 'Wij zijn ter plaatse en beginnen met de patiënt.'
              : 'Wij zijn ter plaatse en kijken of er iemand hulp nodig heeft.'
            : `Wij zijn er als eersten en vangen de ${DIENST[hoofd].toLowerCase()} op.`,
        { incident: i.id },
      );
    else if (!al.some((x) => x.dienst === ROLDIENST[rol]))
      praat(
        s,
        e,
        ROLDIENST[rol] === 'po'
          ? 'Wij zijn ter plaatse en stemmen de beveiliging van de omgeving af met de aanwezige hulpdiensten.'
          : 'Wij zijn ter plaatse en stemmen onze inzet af met de aanwezige hulpdiensten.',
        { incident: i.id, over: 'samen' },
      );
  }
  if (al.length === 0 && z.laterGemeld === undefined && !m.later) i.laatsteVraag = s.tijd;
  if (!al.length) zegWatMist(s, i, z, m, e);
}

export function klaar(s: Spel, r: Routes, i: Incident, m: Melding): void {
  const mee = s.incidenten.filter((x) => x.zaak === i.zaak && x.status === 'open'),
    er = mee.flatMap((x) => x.eenheden).filter((x) => eenheid(s, x).status === 'TP'),
    blijvers = er.filter((x) => !mee.some((q) => gaatWeg(q, x))),
    wie = blijvers.find((x) => vast(x).rol !== 'HEP') ?? blijvers[0] ?? er[0];
  const brengt = m.verdacht
    ? verdeel(
        mee
          .flatMap((x) => x.eenheden.map((q) => eenheid(s, q)))
          .filter((e) => e.status === 'TP' && neemtMee(vast(e.id))),
        pakAantal(m, s.zaken[i.zaak].hoe) - (s.zaken[i.zaak].alvast ?? 0),
      )
    : [];
  let gebracht = false;
  for (const { e, n } of brengt) {
    e.sa = undefined;
    const naar = maakVervolg(
      s,
      r,
      mee.find((x) => x.eenheden.includes(e.id))!,
      e,
      m,
      n,
    );
    if (naar) {
      zend(
        s,
        e,
        {
          tekst: `${gebracht ? 'Wij nemen ook een verdachte mee' : `Wij zijn hier klaar en nemen ${n > 1 ? `${n} verdachten` : 'de verdachte'} mee`} naar ${plekNaam(naar)}. De vervolgmelding hebben wij zelf gemaakt.`,
          incident: e.incident,
        },
        1,
      );
      gebracht = true;
    }
  }
  if (wie && !m.rit && !gebracht) {
    const e = eenheid(s, wie);
    if (e.sa) e.sa = undefined;
    const door = hierna(s, e).length > 0;
    zend(
      s,
      e,
      {
        tekst: `Meldkamer, ${i.zonder ? 'wij hebben de melding zo goed mogelijk afgehandeld met de beschikbare eenheden' : 'de werkzaamheden ter plaatse zijn afgerond'}. ${door ? `Wij ${vliegt(vast(e.id)) ? 'vliegen' : 'rijden'} door naar de volgende melding.` : 'Wij komen weer beschikbaar.'} Het incident kan dicht.`,
        incident: i.id,
      },
      1,
    );
  }
  for (const x of mee) {
    for (const e of x.eenheden.map((q) => eenheid(s, q))) los(s, r, x, e);
    x.status = 'afgehandeld';
    noteer(s, x, 'SYS', 'Afgehandeld, klaar om te sluiten');
    for (const p of s.porto) if (p.incident === x.id && p.vraag) p.antwoord ??= s.tijd;
  }
}
