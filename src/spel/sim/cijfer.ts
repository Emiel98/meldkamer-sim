/** Het cijfer na een melding. Verandert hier iets, pas dan ook `voorwaarden.ts` aan. */
import { schaalNaam } from '../bijzonder';
import { droneOordeel } from '../drone';
import { ROL, vast } from '../eenheden';
import { plek, plekNaam } from '../gebied';
import { INFOS } from '../instantie';
import { adresTekst, type Melding, sleutelVan, soort, type Waar, wortel } from '../meldingen';
import { prioKost } from '../regels';
import type { Prio } from '../route';
import { vraag } from '../vragen';
import { AFD, EXTERN, type Patient } from '../zorg';
import { klok, twee, zaakVan } from './basis';
import { goedePlek, nodigNu, tekort } from './kiezen';
import { bekendeInfo } from './gehoord';
import { capaciteit, patienten } from './patient';
import { kanRol } from './rooster';
import type { Afloop, Gesprek, Incident, Spel, Zaak } from './types';

/** Alles wat er over een melding te weten valt als hij is afgelopen. */
interface Feiten {
  s: Spel;
  z: Zaak;
  m: Melding;
  w: Waar;
  /** het eerste gesprek dat is opgenomen */ g?: Gesprek;
  /** alle gesprekken over deze melding */ alle: Gesprek[];
  i?: Incident;
  pat: Patient[];
  gevraagd: Set<string>;
  /** wanneer de eerste juiste eenheid er was */ eerste?: number;
  /** niemand gestuurd, of gesloten voor er hulp was */ nooit: boolean;
}
/** Het oordeel dat per onderdeel wordt opgebouwd. */
interface Oordeel {
  goed: string[];
  beter: string[];
  /** een cijfer dat zo zwaar meetelt */ punt: (cijfer: number, gewicht: number) => void;
  afloop: Afloop;
  koos?: Prio;
  aanrij?: number;
  /** wie niemand helpt, krijgt een onvoldoende en dus geen salaris */ niets: string;
}
const min = (x: number): string => {
  const sec = Math.max(0, Math.round(x));
  return `${Math.floor(sec / 60)}:${twee(sec % 60)}`;
};

/** Zoveel seconden stond er een eenheid klaar met Hierna, terwijl er niemand vrij was. Daar kan de speler niets aan doen. */
const gewacht = (i: Incident): number =>
  i.gepland !== undefined && i.alarm !== undefined ? Math.max(0, i.alarm - i.gepland) : 0;
/** Hoe lang het duurde tot iemand er was, vanaf het opnemen. Wachten op een eenheid die nog bezig was, telt niet mee. */
export function wachtTot(s: Spel, z: Zaak, i: Incident, t: number): number {
  const g = s.gesprekken.find((x) => x.zaak === z.id && x.opgenomen !== undefined && !x.extern);
  return Math.max(0, t - (g ? g.opgenomen! : z.begon) - gewacht(i));
}
export const hoeOpTijd = (m: Melding, sec: number): Afloop =>
  sec <= m.binnen * 1.05 ? 'goed' : sec <= m.binnen * 1.7 ? 'matig' : 'slecht';

/** Een achtervolging: hoe hij afliep, en of je hielp. */
function cijferJacht(s: Spel, zid: string): void {
  const { z, m, w } = zaakVan(s, zid);
  const j = z.jacht,
    hoe = j?.hoe,
    goed: string[] = [],
    beter: string[] = [],
    q = s.incidenten.find((x) => x.zaak === zid),
    hielp = !!q?.alarmen.length || hoe === 'gestaakt',
    zei = s.porto.some((p) => p.van === 'm' && p.incident === q?.id),
    uit =
      hoe === 'gepakt'
        ? 9 + (j!.n > 2 ? 0.6 : 0) - (j!.duur > 600 ? 1.2 : j!.duur > 360 ? 0.5 : 0)
        : hoe === 'crash'
          ? 6.8
          : hoe === 'gestaakt'
            ? 8
            : hoe === 'weg'
              ? 3.6
              : 5,
    c = hielp ? uit : zei ? Math.min(uit, 5.5) : 2;
  if (!hielp) beter.push(zei ? 'Je stuurde niemand om te helpen' : 'Je deed niets: de eenheid stond er alleen voor');
  if (hoe === 'gepakt') goed.push(`Verdachte klemgereden na ${Math.max(1, Math.round(j!.duur / 60))} minuten`);
  if (hoe === 'gestaakt') goed.push('Je koos ervoor de achtervolging te beëindigen uit veiligheidsoverwegingen');
  else if (j && j.n > 2) goed.push('Genoeg eenheden bij de achtervolging');
  else beter.push('Beoordeel of extra ondersteuning nodig is');
  if (hoe === 'crash') beter.push('Bij hoge snelheid kun je een achtervolging ook staken');
  s.cijfers.push({
    zaak: zid,
    titel: 'Achtervolging',
    plaats: plek(w.plek).plaats,
    cijfer: Math.round(c * 10) / 10,
    verhaal:
      hoe === 'gepakt'
        ? m.goed
        : hoe === 'crash'
          ? m.matig
          : hoe === 'gestaakt'
            ? 'De achtervolging is gestopt voordat er iemand gewond raakte. De auto is een dag later gevonden.'
            : m.slecht,
    goed,
    beter,
  });
}
/** Een beller die geen spoed heeft. */
function cijferGeen(f: Feiten, b: Oordeel): void {
  const { s, z, m, alle, i, gevraagd } = f;
  const loos = m.lastig?.soort === 'loos',
    reed = !!i?.ingezet.length,
    /** loos alarm: iedereen omgekeerd voordat er iemand was */ terug = reed && loos && !!z.lastig?.om && !i!.overbodig;
  const verwezen =
      gevraagd.has(m.geen!) || gevraagd.has('verwijs') || gevraagd.has('huisarts') || (loos && !!z.lastig?.om),
    aanDeLijn = alle.reduce((a, x) => a + (x.einde ?? s.tijd) - x.opgenomen!, 0);
  b.punt(terug ? 9 : reed || !verwezen ? 1 : 10, 4);
  if (terug) b.goed.push('Loos alarm: je liet de eenheden op tijd omkeren');
  else if (reed) {
    b.beter.push('Hier was geen eenheid nodig');
    b.afloop = 'slecht';
  } else if (verwezen) {
    b.goed.push(loos ? 'Loos alarm op tijd herkend' : 'Goed doorverwezen');
    b.punt(aanDeLijn <= 180 ? 10 : 5, 1);
    if (aanDeLijn > 180) {
      b.afloop = 'matig';
      b.beter.push(`Het gesprek duurde ${min(aanDeLijn)}`);
    }
  } else {
    b.beter.push(loos ? 'Vraag door voordat je ophangt' : `Verwijs door: ${vraag(m.geen!)?.kort.toLowerCase()}`);
    b.niets = 'Deze beller is niet geholpen.';
  }
}
/** Iets voor een instantie, zoals een berger. */
function cijferBuiten(f: Feiten, b: Oordeel): void {
  const { z, m, w, g, i } = f;
  const x = m.buiten!,
    e = z.extern[x],
    sinds = e?.gebeld !== undefined && g ? e.gebeld - g.opgenomen! : undefined;
  if (i?.soort) {
    b.punt(m.soort.includes(i.soort) ? 10 : 4, 1);
    if (!m.soort.includes(i.soort)) b.beter.push(`De juiste soort was ${soort(m.soort[0]).naam}`);
  } else b.punt(2, 1);
  if (i && sinds !== undefined && !goedePlek(i, w)) {
    b.punt(1, 5);
    b.afloop = 'slecht';
    b.beter.push('Je gaf een verkeerd adres door');
  } else if (sinds === undefined) {
    b.punt(1, 4);
    b.afloop = 'slecht';
    b.niets = m.slecht;
    b.beter.push(`Dit was iets voor ${EXTERN[x].bel}`);
  } else {
    b.punt(sinds <= 240 ? 10 : sinds <= 420 ? 8 : sinds <= 700 ? 5 : 3, 3);
    b.afloop = sinds <= 420 ? 'goed' : 'matig';
    if (sinds <= 240) b.goed.push(`Binnen ${min(sinds)} geregeld met ${EXTERN[x].bel}`);
    else b.beter.push(`Het duurde ${min(sinds)} voordat ${EXTERN[x].bel} het wist`);
    const over = INFOS.filter((q) => !e!.info?.includes(q));
    b.punt(10 - over.length * 2, 1);
    if (!over.length) b.goed.push('Alles doorgegeven wat je wist');
  }
  if (z.mis?.length) {
    b.punt(4, 1);
    b.beter.push(`${EXTERN[z.mis[0]].naam} kon hier niets mee`);
  }
  if (i?.ingezet.length) {
    b.punt(3, 2);
    b.beter.push('Hier was geen eenheid nodig');
  }
}
/** Gepland vervoer van een patiënt of verdachte. */
function cijferRit(f: Feiten, b: Oordeel): void {
  const { s, z, m, g, i, pat, eerste, nooit } = f;
  const p = pat[0],
    op = z.op!,
    laat = eerste !== undefined ? eerste - op : undefined;
  b.aanrij = eerste !== undefined && g ? eerste - g.opgenomen! : undefined;
  if (laat === undefined || (m.cel ? z.boef?.weg === undefined && nooit : !p || p.status === 'plaats')) {
    b.punt(1, 5);
    b.afloop = 'slecht';
    b.beter.push(`De ${m.cel ? 'verdachte' : 'patiënt'} is niet opgehaald`);
    if (laat === undefined && nooit) b.niets = m.slecht;
  } else {
    b.punt(laat <= 600 ? 10 : laat <= 1200 ? 7 : 4, 4);
    b.afloop = laat <= 900 ? 'goed' : laat <= 2400 ? 'matig' : 'slecht';
    if (laat <= 600) b.goed.push(`Op tijd opgehaald, afgesproken was ${klok(s, op, false)}`);
    else b.beter.push(`Opgehaald om ${klok(s, eerste!, false)}, afgesproken was ${klok(s, op, false)}`);
  }
  if (z.fout) {
    b.punt(4, 1);
    b.beter.push('Je gaf een verkeerde bestemming door');
  } else b.punt(10, 1);
  const za = i?.ingezet.some((x) => vast(x).rol === 'ZA');
  if (!m.cel && i?.ingezet.length && kanRol(['ZA'])) {
    b.punt(za || m.prio < 3 ? 10 : 6, 1);
    if (!za && m.prio === 3) b.beter.push('Een zorgambulance was genoeg, dan blijft de spoedambulance vrij');
  }
}
/** Een gewone melding: soort, prioriteit, en hoe snel de juiste hulp er was. */
function cijferInzet(f: Feiten, b: Oordeel): void {
  const { s, z, m, g, i, eerste, nooit } = f;
  const alarm = i?.alarm !== undefined ? wachtTot(s, z, i, i.alarm) : undefined,
    rust = i ? gewacht(i) : 0,
    start = g ? g.opgenomen! : z.begon;
  if (i?.soort) {
    const k = m.soort.indexOf(i.soort);
    b.punt(k === 0 ? 10 : k > 0 ? 8 : 3, 1);
    if (k < 0) b.beter.push(`De juiste soort was ${soort(m.soort[0]).naam}`);
  } else b.punt(2, 1);
  const koos = i?.aankomstPrio ?? i?.prio;
  b.koos = koos;
  if (koos) {
    b.punt(koos === m.prio ? 10 : Math.abs(koos - m.prio) === 1 ? 6 : 2, 1);
    const kost = s.loon ? prioKost(m.prio, koos) : 0;
    if (koos !== m.prio)
      b.beter.push(`Dit was prioriteit ${m.prio}, jij koos ${koos}${kost ? `. Dat kost ${kost}% salaris` : ''}`);
    else b.goed.push(`Juiste prioriteit: ${koos}`);
  } else b.punt(2, 1);
  if (m.lastig?.draai && !z.lastig?.om) {
    b.punt(1, 3);
    b.beter.push('Het verhaal veranderde nadat je ophing. Vraag door, of blijf langer aan de lijn');
  }
  if (alarm === undefined) {
    b.punt(1, 2);
    b.beter.push('Er is geen eenheid gestuurd');
  } else {
    const grens = m.prio === 1 ? 75 : 150;
    b.punt(alarm <= grens ? 10 : alarm <= grens * 1.6 ? 8 : alarm <= grens * 3 ? 5 : 3, 2);
    if (alarm <= grens) b.goed.push(`Gealarmeerd binnen ${min(Math.max(1, alarm))}`);
    else b.beter.push(`Alarmeren duurde ${min(alarm)}, stuur al tijdens het gesprek`);
    if (rust >= 60)
      b.goed.push(`Meteen een eenheid klaargezet toen er niemand vrij was. Dat wachten, ${min(rust)}, telt niet mee`);
  }
  const aanrij = eerste !== undefined && i ? wachtTot(s, z, i, eerste) : undefined;
  b.aanrij = eerste !== undefined ? eerste - start : undefined;
  const compleet = i?.compleet !== undefined;
  if (!compleet || aanrij === undefined) {
    b.afloop = 'slecht';
    b.punt(aanrij === undefined ? 1 : 3, 4);
    if (i?.ingezet.length) {
      const ids = new Set([
        ...z.geweest,
        ...s.incidenten.filter((x) => x.zaak === z.id && goedePlek(x, f.w)).flatMap((x) => Object.keys(x.terplaatse)),
      ]);
      const ontbreekt = tekort(
        nodigNu(z),
        [...ids].map((x) => vast(x).rol),
      );
      b.beter.push(
        ontbreekt.length
          ? 'Ontbrekende inzet: ' +
              ontbreekt.map((x) => x.n + ' × ' + x.rol.map((rol) => ROL[rol]).join(' of ')).join(', ')
          : 'Volledige inzet is niet tijdig geregistreerd',
      );
    }
    if (aanrij === undefined && nooit) b.niets = m.slecht;
  } else {
    const f = aanrij / m.binnen,
      extra = z.extra.length ? 900 : 0,
      nieuws = Math.max(z.laterGemeld ?? -1, z.erger?.n ? z.erger.op : -1),
      c = i!.compleet! - (nieuws >= 0 ? nieuws : start + rust);
    b.punt(f <= 1 ? 10 : f <= 1.3 ? 7 : 4, 3);
    b.punt(c <= (nieuws >= 0 ? 1000 : m.binnen * 1.5) + extra ? 10 : 6, 1);
    if (f <= 1) b.goed.push(`Eerste eenheid ter plaatse na ${min(aanrij)}`);
    else b.beter.push(`De eerste eenheid kwam na ${min(aanrij)}, streeftijd is ${min(m.binnen)}`);
    const op = hoeOpTijd(m, aanrij);
    b.afloop = op === 'goed' && c > 1700 + extra ? 'matig' : op;
  }
  // Of de verdachte er nog was, bleek bij aankomst. Het verhaal zegt dus hetzelfde als de politie toen.
  if (m.verdacht?.pak && z.hoe) b.afloop = z.hoe;
}
/** Een melding die uit de hand kon lopen: bleef hij klein, en ging het goed toen het erger werd? */
function cijferErger(z: Zaak, i: Incident | undefined, b: Oordeel): void {
  const e = z.erger!;
  if (!e.n) {
    if (e.voor) {
      b.punt(10, 1);
      b.goed.push('Er was al genoeg hulp voordat het erger kon worden');
    }
    return;
  }
  if (e.laat) {
    b.punt(4, 1);
    b.beter.push('Het werd erger omdat er te laat genoeg hulp was');
    if (b.afloop === 'goed') b.afloop = 'matig';
  }
  if (e.prio) {
    const ok = (i?.prio ?? 3) <= e.prio;
    b.punt(ok ? 10 : 4, 1);
    if (!ok) b.beter.push(`Het werd erger. Zet het incident dan op prioriteit ${e.prio}`);
  }
  if (i?.compleet !== undefined && i.compleet - e.op <= 900) {
    b.punt(10, 1);
    b.goed.push('Op tijd versterking gestuurd toen het erger werd');
  }
}
/** Wat er verder meetelt bij een gewone melding. */
function cijferVerder(f: Feiten, b: Oordeel): void {
  const { s, z, m, i, pat } = f;
  if (i && i.overbodig > 0) {
    b.punt(Math.max(3, 9 - i.overbodig * 2), 1);
    b.beter.push(i.overbodig === 1 ? 'Eén eenheid was niet nodig' : `${i.overbodig} eenheden waren niet nodig`);
  }
  if (s.incidenten.filter((x) => x.zaak === z.id && x.ingezet.length).length > 1) {
    b.punt(4, 1);
    b.beter.push('Koppel een tweede melder aan het incident dat er al is');
  }
  if (z.gemist) {
    b.punt(3, 1);
    b.beter.push('De beller moest nog een keer bellen');
  }
  for (const p of pat.filter((x) => x.mee && x.naar)) {
    const ok = capaciteit(s, p.naar!.plek, p.afd) > 0;
    b.punt(ok ? 10 : 4, 1);
    if (!ok) b.beter.push(`${plekNaam(p.naar!.plek)} heeft geen ${AFD[p.afd].toLowerCase()}`);
    else if (p.bed && p.naar!.door === 'jij') b.goed.push(`Patiënt aangemeld bij ${plekNaam(p.naar!.plek)}`);
  }
  if (pat.some((x) => x.status === 'overleden')) {
    b.punt(1, 3);
    b.afloop = 'slecht';
  }
  const ext = Object.values(z.extern).filter((x) => x!.gevraagd !== undefined);
  if (ext.length) {
    const zelf = ext.filter((x) => x!.op).length;
    b.punt(zelf ? 4 : 10, 1);
    if (zelf) b.beter.push('Een eenheid moest zelf hulp van buiten regelen');
    else b.goed.push('Hulp van buiten gebeld');
  }
  if (m.erger && z.erger) cijferErger(z, i, b);
  if (z.groot?.fase) {
    const wil = z.groot.fase,
      had = i?.schaal ?? 0;
    b.punt(had >= wil ? 10 : had ? 6 : 3, 2);
    if (had >= wil) b.goed.push(`Opgeschaald naar ${schaalNaam(had, i?.soort).toLowerCase()}`);
    else
      b.beter.push(`Dit was een ${schaalNaam(wil, m.soort[0]).toLowerCase()}, schaal op als een eenheid daarom vraagt`);
  }
  if (z.groot?.grip !== undefined) {
    b.punt(i?.grip ? 10 : 5, 1);
    if (i?.grip) b.goed.push(`GRIP ${i.grip} afgekondigd`);
    else b.beter.push('De eenheden vroegen om GRIP 1');
  }
  if (z.groot?.alert !== undefined) {
    b.punt(i?.alert !== undefined ? 10 : 4, 1);
    if (i?.alert !== undefined) b.goed.push('Omwonenden gewaarschuwd met NL-Alert');
    else b.beter.push('Omwonenden zijn niet gewaarschuwd');
  }
  if (i?.schaal && !m.groot) {
    b.punt(6, 1);
    b.beter.push('Opschalen was hier niet nodig');
  }
  if (i?.alert !== undefined && !m.groot?.alert) {
    b.punt(5, 1);
    b.beter.push('Een NL-Alert was hier niet nodig');
  }
  if (z.burgernet) {
    if (z.burgernet.uit === 'tip') {
      b.punt(10, 1);
      b.goed.push('Burgernet gaf een bruikbare tip');
    } else if (!m.tip) {
      b.punt(6, 1);
      b.beter.push('Burgernet helpt hier niet');
    } else if (!z.burgernet.weet) b.beter.push('Vraag eerst een signalement voordat je Burgernet start');
  }
  if (z.aed && m.id === 'reanimatie') {
    b.punt(10, 2);
    b.goed.push('Buurtbewoners met een AED opgeroepen');
  } else if (m.id === 'reanimatie') b.beter.push('Roep burgerhulp met een AED op');
  if (i?.gebrieft) {
    b.punt(10, 1);
    b.goed.push('Je gaf door wat de melder vertelde');
  }
  {
    const d = droneOordeel(z);
    if (d.punt) b.punt(d.punt, 1);
    if (d.goed) b.goed.push(d.goed);
    if (d.beter) b.beter.push(d.beter);
  }
}

export function beoordeel(s: Spel, zid: string): void {
  const { z, m, w } = zaakVan(s, zid);
  if (z.klaar) return;
  z.klaar = true;
  if (z.vervolg) return;
  if (m.jacht) {
    cijferJacht(s, zid);
    return;
  }
  const g = s.gesprekken.find((x) => x.zaak === zid && x.opgenomen !== undefined && !x.extern),
    alle = s.gesprekken.filter((x) => x.zaak === zid && x.opgenomen !== undefined && !x.extern),
    i = s.incidenten.filter((x) => x.zaak === zid).sort((a, b) => b.ingezet.length - a.ingezet.length)[0],
    pat = patienten(s, zid);
  const goed: string[] = [],
    beter: string[] = [];
  let som = 0,
    gewicht = 0;
  const punt = (c: number, k: number): void => {
    som += c * k;
    gewicht += k;
  };
  const wacht = g ? g.opgenomen! - g.begon : 99;
  punt(wacht <= 12 ? 10 : wacht <= 25 ? 8 : wacht <= 45 ? 5 : 2, 1);
  if (wacht <= 12) goed.push(`Snel opgenomen, na ${Math.round(wacht)} seconden`);
  else beter.push(g ? `De beller wachtte ${Math.round(wacht)} seconden` : 'Je hebt niet opgenomen');
  const gevraagd = new Set(alle.flatMap((x) => [...bekendeInfo(s, x)])),
    sleutel = sleutelVan(m),
    mis = sleutel.filter((x) => !gevraagd.has(x));
  if (sleutel.length) punt(10 - (8 * mis.length) / sleutel.length, 2);
  if (sleutel.length && !mis.length) goed.push('Alle belangrijke informatie ontvangen');
  else if (mis.length)
    beter.push(`Ontbrekende informatie: ${mis.map((x) => vraag(x)?.kort.replace('?', '').toLowerCase()).join(', ')}`);
  const zeg = m.lijn ? [] : (m.zeg ?? []).filter((x) => x !== 'onderweg'),
    hielp = zeg.filter((x) => gevraagd.has(x));
  if (zeg.length) {
    punt(hielp.length ? 10 : 4, wortel(m) === 'reanimatie' ? 3 : 1);
    if (hielp.length) goed.push(`Goede aanwijzing: ${vraag(hielp[0])?.kort.toLowerCase()}`);
    else if (!m.geen) beter.push(`Geef de beller een aanwijzing: ${vraag(zeg[0])?.kort.toLowerCase()}`);
  }
  const eerste = i
    ? Object.entries(i.terplaatse)
        .filter(([e]) => m.nodig.some((x) => x.rol.includes(vast(e).rol)))
        .map(([, t]) => t)
        .sort((a, b) => a - b)[0]
    : undefined;
  const nooit = !i?.ingezet.length || i.status !== 'open';
  const f: Feiten = { s, z, m, w, g, alle, i, pat, gevraagd, eerste, nooit };
  const b: Oordeel = { goed, beter, punt, afloop: 'goed', niets: '' };
  if (m.geen) cijferGeen(f, b);
  else if (m.buiten) cijferBuiten(f, b);
  else if (m.rit) cijferRit(f, b);
  else {
    cijferInzet(f, b);
    cijferVerder(f, b);
  }
  // Je mag al sluiten terwijl de ambulance of de berger nog rijdt. Dan is dit hoe het later afliep.
  const loopt =
    pat.some((p) => p.status === 'onderweg') ||
    Object.values(z.extern).some((e) => e!.komt !== undefined && e!.er === undefined);
  const gedaan = !!g || (m.lijn === 'oms' && !!i); // wie niet opneemt, krijgt altijd een onvoldoende
  s.cijfers.push({
    zaak: zid,
    titel: m.geen ? 'Geen spoed' : soort(m.soort[0]).naam,
    plaats: `${adresTekst(w.plek, w.nr)}, ${plek(w.plek).plaats}`,
    cijfer: Math.round(Math.max(1, Math.min(gedaan && !b.niets ? 10 : 2.5, som / Math.max(1, gewicht))) * 10) / 10,
    verhaal: gedaan
      ? b.niets || `${loopt ? 'Hoe het later afliep: ' : ''}${m[b.afloop]}`
      : 'Niemand nam de telefoon op. Een andere meldkamer heeft de beller geholpen.',
    goed,
    beter,
    aanrij: b.aanrij,
    ...(b.koos ? { prio: b.koos } : {}),
  });
}
