/** Het cijfer na een melding. Verandert hier iets, pas dan ook `voorwaarden.ts` aan. */
import { steunt } from '../steun';
import { rollenVan } from '../meenemen';
import { heeftRol, isLos } from '../uitvoering';
import { watErWas } from '../afloop';
import { schaalNaam } from '../bijzonder';
import { droneOordeel } from '../drone';
import { DIENSTEN, LEIDING, type Nodigrol, ROLDIENST, vast, type Vast, nodigNaam } from '../eenheden';
import { plek, plekNaam } from '../gebied';
import { INFOS } from '../instantie';
import { adresTekst, burgertip, type Melding, sleutelVan, soort, soortGoed, type Waar, wortel } from '../meldingen';
import { DEEL, DELEN, type Deel } from '../realisme';
import { prioKost, realismeRegels } from '../regels';
import type { Prio } from '../route';
import { vraag } from '../vragen';
import { CELROL, pakAantal } from './verdachte';
import { AFD, EXTERN, type Patient } from '../zorg';
import { klok, twee, zaakVan } from './basis';
import { goedePlek, nodigNu, tekort } from './kiezen';
import { bekendeInfo } from './gehoord';
import { capaciteit, patienten } from './patient';
import { kanRol } from './rooster';
import { rapportVan } from './rapport';
import type { Afloop, Gesprek, Incident, Rapport, Spel, Zaak } from './types';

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
  /** een cijfer voor een onderdeel dat zo zwaar meetelt; `reden` zegt waarom het geen 10 is en komt bij wat beter kan */ punt: (
    cijfer: number,
    gewicht: number,
    deel: Deel,
    reden?: string,
  ) => void;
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
/** Zoveel tijd krijgt een speler; het beheer kan dat ruimer of krapper maken. */
export const ruim = (sec: number): number => (sec * realismeRegels().tijd) / 100;
export const hoeOpTijd = (m: Melding, sec: number): Afloop =>
  sec <= ruim(m.binnen * 1.05) ? 'goed' : sec <= ruim(m.binnen * 1.7) ? 'matig' : 'slecht';

/** Hoogstens zoveel seconden rekenen wij voor een voertuig dat uitviel. Daarna had een ander allang kunnen rijden. */
const MAXUITVAL = 900,
  MAXALARM = 120;
/** Vertraging door pech of een mislukt alarm. Daar kan de speler niets aan doen. */
function pechtijd(i: Incident, eerste: number): number {
  const uitval = i.uitval ? Math.min(MAXUITVAL, Math.max(0, eerste - Math.max(i.uitval.er, i.uitval.t))) : 0,
    wie = Object.keys(i.terplaatse).find((e) => i.terplaatse[e] === eerste),
    runs = i.taken.filter((t) => t.eenheid === wie).flatMap((t) => t.runs),
    mis = runs.find((x) => x.uit === 'mis'),
    goed = runs.find((x) => x.uit === 'ok');
  return uitval + (mis && goed && goed.op > mis.op ? Math.min(MAXALARM, goed.op - mis.op) : 0);
}

/** Een achtervolging: hoe hij afliep, of je hielp, en of je het gevaar goed inschatte. Stoppen om een goede reden telt net zo zwaar als doorgaan. */
function cijferJacht(s: Spel, zid: string): void {
  const { z, m, w } = zaakVan(s, zid);
  const j = z.jacht,
    hoe = j?.hoe,
    gevaar = j?.gevaar?.join(' en '),
    goed: string[] = [],
    beter: string[] = [],
    q = s.incidenten.find((x) => x.zaak === zid),
    hielp = !!q?.alarmen.length || hoe === 'gestaakt',
    zei = s.porto.some((p) => p.van === 'm' && p.incident === q?.id);
  /** cijfer, onderdeel en waarom het geen 10 is */
  let uit: [number, Deel, string];
  if (!hielp) {
    const reden = zei ? 'Je stuurde niemand om te helpen' : 'Je deed niets: de eenheid stond er alleen voor';
    uit = [zei && hoe !== 'weg' ? 5 : 2, 'inzet', reden];
  } else if (hoe === 'gepakt') {
    const traag = j!.duur > ruim(600) ? 1.2 : j!.duur > ruim(360) ? 0.5 : 0;
    goed.push(`Verdachte klemgereden na ${Math.max(1, Math.round(j!.duur / 60))} minuten`);
    if (j!.n > 2) goed.push('Genoeg eenheden bij de achtervolging');
    uit = [
      9 + (j!.n > 2 ? 0.6 : 0) - traag,
      'afloop',
      traag ? 'Het duurde lang voordat de auto stilstond' : 'Met drie of meer eenheden staat de auto eerder stil',
    ];
  } else if (hoe === 'gestaakt') {
    goed.push(
      gevaar
        ? `Je stopte op tijd, want ${gevaar}`
        : 'Je koos ervoor de achtervolging te beëindigen uit veiligheidsoverwegingen',
    );
    uit = gevaar
      ? [9, 'veiligheid', 'De verdachte is niet aangehouden']
      : [6.5, 'veiligheid', 'Er was nog weinig gevaar. Met extra eenheden had je hem kunnen klemrijden'];
  } else if (hoe === 'crash')
    uit = gevaar
      ? [5.5, 'veiligheid', `De achtervolging eindigde met een ongeluk. Je had kunnen stoppen, want ${gevaar}`]
      : [6.8, 'veiligheid', 'De achtervolging eindigde met een ongeluk'];
  else if (hoe === 'weg') uit = [3.6, 'afloop', 'De verdachte is ontkomen. Stuur eerder extra eenheden'];
  else uit = [5, 'afloop', 'Je sloot het incident terwijl de achtervolging nog liep'];
  const [c, deel, reden] = uit,
    cijfer = Math.round(c * 10) / 10;
  beter.push(reden);
  s.cijfers.push({
    zaak: zid,
    titel: 'Achtervolging',
    plaats: plek(w.plek).plaats,
    cijfer,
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
    rapport: rapportVan(s, z, {
      delen: [[deel, cijfer]],
      af: cijfer < 10 ? [[reden, Math.round((10 - cijfer) * 10) / 10, deel]] : [],
      afloop: hoe === 'gepakt' || hoe === 'gestaakt' ? 'goed' : hoe === 'crash' ? 'matig' : 'slecht',
      prio: 1,
    }),
  });
  kortHouden(s);
}
/** Een beller die geen spoed heeft. */
function cijferGeen(f: Feiten, b: Oordeel): void {
  const { s, z, m, alle, i, gevraagd } = f;
  const loos = m.lastig?.soort === 'loos',
    reed = !!i?.ingezet.length,
    /** loos alarm: iedereen omgekeerd voordat er iemand was */ terug = reed && loos && !!z.lastig?.om && !i!.overbodig;
  const verwezen =
      gevraagd.has(m.geen!) || gevraagd.has('verwijs') || gevraagd.has('huisarts') || (loos && !!z.lastig?.om),
    nagevraagd = !!m.vergist && ['gebeurd', 'veilig', 'letsel'].some((v) => gevraagd.has(v)),
    aanDeLijn = alle.reduce((a, x) => a + (x.einde ?? s.tijd) - x.opgenomen!, 0);
  if (terug) {
    b.punt(9, 4, 'inzet', 'Er was al iemand gealarmeerd voordat je wist dat het loos was');
    b.goed.push('Loos alarm: je liet de eenheden op tijd omkeren');
  } else if (reed) {
    b.punt(1, 4, 'inzet', 'Hier was geen eenheid nodig');
    b.afloop = 'slecht';
  } else if (verwezen || nagevraagd) {
    b.punt(10, 4, 'gesprek');
    b.goed.push(loos ? 'Loos alarm op tijd herkend' : m.vergist ? 'Nagevraagd of alles goed was' : 'Goed doorverwezen');
    b.punt(aanDeLijn <= ruim(180) ? 10 : 5, 1, 'gesprek', `Het gesprek duurde ${min(aanDeLijn)}`);
    if (aanDeLijn > ruim(180)) b.afloop = 'matig';
  } else {
    b.punt(
      1,
      4,
      'gesprek',
      loos || m.vergist ? 'Vraag door voordat je ophangt' : `Verwijs door: ${vraag(m.geen!)?.kort.toLowerCase()}`,
    );
    b.niets = 'Deze beller is niet geholpen.';
  }
}
/** Iets voor een instantie, zoals een berger. */
function cijferBuiten(f: Feiten, b: Oordeel): void {
  const { z, m, w, g, i } = f;
  const x = m.buiten!,
    e = z.extern[x],
    sinds = e?.gebeld !== undefined && g ? e.gebeld - g.opgenomen! : undefined;
  const beste = `De juiste soort was ${soort(m.soort[0]).naam}`;
  if (i?.soort) b.punt(soortGoed(m, i.soort) ? 10 : 4, 1, 'prioriteit', beste);
  else b.punt(2, 1, 'prioriteit', 'Je koos geen soort melding');
  if (i && sinds !== undefined && !goedePlek(i, w)) {
    b.punt(1, 5, 'locatie', 'Je gaf een verkeerd adres door');
    b.afloop = 'slecht';
  } else if (sinds === undefined) {
    b.punt(1, 4, 'samenwerking', `Dit was iets voor ${EXTERN[x].bel}`);
    b.afloop = 'slecht';
    b.niets = m.slecht;
  } else {
    b.punt(
      sinds <= ruim(240) ? 10 : sinds <= ruim(420) ? 8 : sinds <= ruim(700) ? 5 : 3,
      3,
      'alarm',
      `Het duurde ${min(sinds)} voordat ${EXTERN[x].bel} het wist`,
    );
    b.afloop = sinds <= ruim(420) ? 'goed' : 'matig';
    if (sinds <= ruim(240)) b.goed.push(`Binnen ${min(sinds)} geregeld met ${EXTERN[x].bel}`);
    const over = INFOS.filter((q) => !e!.info?.includes(q));
    b.punt(10 - over.length * 2, 1, 'communicatie', `${EXTERN[x].naam} kreeg niet alles te horen wat je wist`);
    if (!over.length) b.goed.push('Alles doorgegeven wat je wist');
  }
  if (z.mis?.length) b.punt(4, 1, 'samenwerking', `${EXTERN[z.mis[0]].naam} kon hier niets mee`);
  if (i?.ingezet.length) b.punt(3, 2, 'inzet', 'Hier was geen eenheid nodig');
}
/** Gepland vervoer van een patiënt of verdachte. */
function cijferRit(f: Feiten, b: Oordeel): void {
  const { s, z, m, g, i, pat, eerste, nooit } = f;
  const p = pat[0],
    op = z.op!,
    laat = eerste !== undefined ? eerste - op : undefined;
  b.aanrij = eerste !== undefined && g ? eerste - g.opgenomen! : undefined;
  if (laat === undefined || (m.cel ? z.boef?.weg === undefined && nooit : !p || p.status === 'plaats')) {
    b.punt(1, 5, 'nazorg', `De ${m.cel ? 'verdachte' : 'patiënt'} is niet opgehaald`);
    b.afloop = 'slecht';
    if (laat === undefined && nooit) b.niets = m.slecht;
  } else {
    b.punt(
      laat <= 600 ? 10 : laat <= 1200 ? 7 : 4,
      4,
      'afloop',
      `Opgehaald om ${klok(s, eerste!, false)}, afgesproken was ${klok(s, op, false)}`,
    );
    b.afloop = laat <= 900 ? 'goed' : laat <= 2400 ? 'matig' : 'slecht';
    if (laat <= 600) b.goed.push(`Op tijd opgehaald, afgesproken was ${klok(s, op, false)}`);
  }
  b.punt(z.fout ? 4 : 10, 1, 'locatie', 'Je gaf een verkeerde bestemming door');
  const za = i?.ingezet.some((x) => vast(x).rol === 'ZA');
  if (!m.cel && i?.ingezet.length && kanRol(['ZA']))
    b.punt(za || m.prio < 3 ? 10 : 6, 1, 'inzet', 'Een zorgambulance was genoeg, dan blijft de spoedambulance vrij');
}
/** Een gewone melding: soort, prioriteit, en hoe snel de juiste hulp er was. */
function cijferInzet(f: Feiten, b: Oordeel): void {
  const { s, z, m, g, i, eerste, nooit } = f;
  const alarm = i?.alarm !== undefined ? wachtTot(s, z, i, i.alarm) : undefined,
    rust = i ? gewacht(i) : 0,
    start = g ? g.opgenomen! : z.begon;
  if (i?.soort) {
    const k = m.soort.includes(i.soort) || !soortGoed(m, i.soort) ? m.soort.indexOf(i.soort) : 0;
    b.punt(
      k === 0 ? 10 : k > 0 ? 8 : 3,
      1,
      'prioriteit',
      `De ${k > 0 ? 'best passende' : 'juiste'} soort was ${soort(m.soort[0]).naam}`,
    );
  } else b.punt(2, 1, 'prioriteit', 'Je koos geen soort melding');
  const koos = i?.aankomstPrio ?? i?.prio;
  b.koos = koos;
  if (koos) {
    const kost = s.loon ? prioKost(m.prio, koos) : 0;
    b.punt(
      koos === m.prio ? 10 : Math.abs(koos - m.prio) === 1 ? 6 : 2,
      1,
      'prioriteit',
      `Dit was prioriteit ${m.prio}, jij koos ${koos}${kost ? `. Dat kost ${kost}% salaris` : ''}`,
    );
    if (koos === m.prio) b.goed.push(`Juiste prioriteit: ${koos}`);
  } else b.punt(2, 1, 'prioriteit', 'Je koos geen prioriteit');
  if (m.lastig?.draai && !z.lastig?.om)
    b.punt(1, 3, 'uitvraag', 'Het verhaal veranderde nadat je ophing. Vraag door, of blijf langer aan de lijn');

  const compleet = i?.compleet !== undefined,
    pech = i && eerste !== undefined ? pechtijd(i, eerste) : 0,
    aanrij = eerste !== undefined && i ? Math.max(0, wachtTot(s, z, i, eerste) - pech) : undefined,
    grens = ruim(m.prio === 1 ? 75 : 150),
    norm = ruim(m.binnen);
  b.aanrij = eerste !== undefined ? eerste - start : undefined;
  if (pech >= 30) b.goed.push(`Een voertuig viel uit of kreeg het alarm niet. Die ${min(pech)} telt niet mee`);
  /** Kwam de hulp alleen te laat doordat het alarm laat was, dan kost dat één keer punten en niet twee keer. */
  const doorAlarm =
    alarm !== undefined &&
    alarm > grens &&
    compleet &&
    aanrij !== undefined &&
    aanrij > norm &&
    aanrij - (alarm - grens) <= norm;
  if (alarm !== undefined) {
    if (!doorAlarm)
      b.punt(
        alarm <= grens ? 10 : alarm <= grens * 1.6 ? 8 : alarm <= grens * 3 ? 5 : 3,
        2,
        'alarm',
        `Alarmeren duurde ${min(alarm)}, stuur al tijdens het gesprek`,
      );
    if (alarm <= grens) b.goed.push(`Gealarmeerd binnen ${min(Math.max(1, alarm))}`);
    if (rust >= 60)
      b.goed.push(`Meteen een eenheid klaargezet toen er niemand vrij was. Dat wachten, ${min(rust)}, telt niet mee`);
  }
  if (!compleet || aanrij === undefined) {
    b.afloop = 'slecht';
    b.punt(aanrij === undefined ? 1 : 3, 4, ...waaromNiet(f, alarm));
    if (aanrij === undefined && nooit) b.niets = m.slecht;
  } else {
    const f = aanrij / norm,
      extra = z.extra.length ? 900 : 0,
      nieuws = Math.max(z.laterGemeld ?? -1, z.erger?.n ? z.erger.op : -1, z.mistOp ?? -1),
      c = i!.compleet! - (nieuws >= 0 ? nieuws : start + rust + pech),
      vol = ruim(nieuws >= 0 ? 1000 : m.binnen * 1.5) + extra;
    b.punt(
      f <= 1 ? 10 : f <= 1.3 ? 7 : f <= 1.7 ? 4 : 2,
      3,
      doorAlarm ? 'alarm' : 'afloop',
      doorAlarm
        ? `De eerste eenheid kwam na ${min(aanrij)}, streeftijd is ${min(norm)}. Dat kwam doordat alarmeren ${min(alarm!)} duurde`
        : `De eerste eenheid kwam na ${min(aanrij)}, streeftijd is ${min(norm)}`,
    );
    // Was de eerste al te laat, dan is het logisch dat de rest dat ook was. Dat telt niet nog een keer.
    if (f <= 1 || nieuws >= 0 || c <= vol)
      b.punt(c <= vol ? 10 : 6, 1, 'inzet', `Het duurde ${min(c)} voordat alle hulp er was`);
    if (f <= 1) b.goed.push(`Eerste eenheid ter plaatse na ${min(aanrij)}`);
    const op = hoeOpTijd(m, aanrij);
    b.afloop = op === 'goed' && c > ruim(1700) + extra ? 'matig' : op;
  }
  // Of de verdachte er nog was, bleek bij aankomst. Het verhaal zegt dus hetzelfde als de politie toen.
  if (m.verdacht?.pak && z.hoe) b.afloop = z.hoe;
}
/** Waarom de hulp er niet of niet helemaal was. Dat is één fout, dus één reden. */
function waaromNiet(f: Feiten, alarm: number | undefined): [Deel, string] {
  const { s, z, i, w } = f;
  if (!i) return ['afloop', 'Er is geen incident gemaakt'];
  if (alarm === undefined) return ['alarm', 'Er is geen eenheid gestuurd'];
  if (!goedePlek(i, w)) return ['locatie', 'De eenheden gingen naar een verkeerd adres'];
  const ids = new Set([
    ...z.geweest,
    ...s.incidenten.filter((x) => x.zaak === z.id && goedePlek(x, w)).flatMap((x) => Object.keys(x.terplaatse)),
  ]);
  const ontbreekt = tekort(
    nodigNu(z),
    [...ids].flatMap((x) => rollenVan(vast(x))),
  );
  return [
    'inzet',
    ontbreekt.length
      ? `Ontbrekende inzet: ${ontbreekt.map((x) => `${x.n} × ${x.rol.map((rol) => nodigNaam(rol)).join(' of ')}`).join(', ')}`
      : 'Volledige inzet is niet tijdig geregistreerd',
  ];
}
/** Een melding die uit de hand kon lopen: bleef hij klein, en ging het goed toen het erger werd? */
function cijferErger(z: Zaak, i: Incident | undefined, b: Oordeel): void {
  const e = z.erger!;
  if (!e.n) {
    if (e.voor) {
      b.punt(10, 1, 'afloop');
      b.goed.push('Er was al genoeg hulp voordat het erger kon worden');
    }
    return;
  }
  if (e.laat) {
    b.punt(4, 1, 'afloop', 'Het werd erger omdat er te laat genoeg hulp was');
    if (b.afloop === 'goed') b.afloop = 'matig';
  }
  if (e.prio) {
    const ok = (i?.prio ?? 3) <= e.prio;
    b.punt(ok ? 10 : 4, 1, 'prioriteit', `Het werd erger. Zet het incident dan op prioriteit ${e.prio}`);
  }
  if (i?.compleet !== undefined && i.compleet - e.op <= ruim(900)) {
    b.punt(10, 1, 'inzet');
    b.goed.push('Op tijd versterking gestuurd toen het erger werd');
  }
}
/** Wat er verder meetelt bij een gewone melding. */
function cijferVerder(f: Feiten, b: Oordeel): void {
  const { s, z, m, i, pat } = f;
  if (z.mee?.wie.length && !z.mee.wie.some((x) => s.incidenten.some((q) => q.zaak === z.id && q.terplaatse[x])))
    b.goed.push('Op tijd teruggestuurd wie niet nodig was');
  if (i && i.overbodig > 0)
    b.punt(
      Math.max(3, 9 - i.overbodig * 2),
      1,
      'inzet',
      i.overbodig === 1 ? 'Eén eenheid was niet nodig' : `${i.overbodig} eenheden waren niet nodig`,
    );
  if (s.incidenten.filter((x) => x.zaak === z.id && x.ingezet.length).length > 1)
    b.punt(4, 1, 'inzet', 'Koppel een tweede melder aan het incident dat er al is');
  if (z.gemist) b.punt(3, 1, 'gesprek', 'De beller moest nog een keer bellen');
  for (const p of pat.filter((x) => x.mee && x.naar)) {
    const ok = capaciteit(s, p.naar!.plek, p.afd) > 0;
    b.punt(ok ? 10 : 4, 1, 'nazorg', `${plekNaam(p.naar!.plek)} heeft geen ${AFD[p.afd].toLowerCase()}`);
    if (ok && p.bed && p.naar!.door === 'jij') b.goed.push(`Patiënt aangemeld bij ${plekNaam(p.naar!.plek)}`);
  }
  if (pat.some((x) => x.status === 'overleden')) {
    b.punt(1, 3, 'afloop', 'Een patiënt is overleden voordat er genoeg hulp was');
    b.afloop = 'slecht';
  }
  const ext = Object.values(z.extern).filter((x) => x!.gevraagd !== undefined);
  if (ext.length) {
    const zelf = ext.some((x) => x!.op);
    b.punt(zelf ? 4 : 10, 1, 'samenwerking', 'Een eenheid moest zelf hulp van buiten regelen');
    if (!zelf) b.goed.push('Hulp van buiten gebeld');
  }
  if (m.erger && z.erger) cijferErger(z, i, b);
  if (z.groot?.fase) {
    const wil = z.groot.fase,
      had = i?.schaal ?? 0;
    b.punt(
      had >= wil ? 10 : had ? 6 : 3,
      2,
      'samenwerking',
      `Dit was een ${schaalNaam(wil, m.soort[0]).toLowerCase()}, schaal op als een eenheid daarom vraagt`,
    );
    if (had >= wil) b.goed.push(`Opgeschaald naar ${schaalNaam(had, i?.soort).toLowerCase()}`);
  }
  if (z.groot?.grip !== undefined) {
    b.punt(i?.grip ? 10 : 5, 1, 'samenwerking', 'De eenheden vroegen om GRIP 1');
    if (i?.grip) b.goed.push(`GRIP ${i.grip} afgekondigd`);
  }
  if (z.groot?.alert !== undefined) {
    b.punt(i?.alert !== undefined ? 10 : 4, 1, 'veiligheid', 'Omwonenden zijn niet gewaarschuwd');
    if (i?.alert !== undefined) b.goed.push('Omwonenden gewaarschuwd met NL-Alert');
  }
  const { trap, alert } = z.breed ?? {};
  if (trap) {
    const had = i?.grip ?? 0;
    b.punt(had >= trap ? 10 : had ? 6 : 4, 1, 'samenwerking', `De eenheden vroegen om GRIP ${trap}`);
    if (had >= trap) b.goed.push(`GRIP ${had} afgekondigd`);
  }
  if (alert !== undefined) {
    b.punt(i?.alert !== undefined ? 10 : 4, 1, 'veiligheid', 'Omwonenden zijn niet gewaarschuwd');
    if (i?.alert !== undefined) b.goed.push('Omwonenden gewaarschuwd met NL-Alert');
  }
  if (i?.schaal && !m.groot) b.punt(6, 1, 'samenwerking', 'Opschalen was hier niet nodig');
  // Wie op tijd waarschuwt voor iets dat uit de hand kan lopen, krijgt daar geen straf voor.
  if (i?.alert !== undefined && !m.groot?.alert && !m.erger?.some((e) => e.alert))
    b.punt(5, 1, 'samenwerking', 'Een NL-Alert was hier niet nodig');
  if (z.burgernet) {
    if (z.burgernet.uit === 'tip') {
      b.punt(10, 1, 'samenwerking');
      b.goed.push('Burgernet gaf een bruikbare tip');
    } else if (!burgertip(m)) b.punt(6, 1, 'samenwerking', 'Burgernet helpt hier niet');
    else if (!z.burgernet.weet) b.beter.push('Vraag eerst een signalement voordat je Burgernet start');
  }
  if (z.aed && m.id === 'reanimatie') {
    b.punt(10, 2, 'samenwerking');
    b.goed.push('Buurtbewoners met een AED opgeroepen');
  } else if (m.id === 'reanimatie') b.beter.push('Roep burgerhulp met een AED op');
  if (i?.gebrieft) {
    b.punt(10, 1, 'communicatie');
    b.goed.push('Je gaf door wat de melder vertelde');
  }
  cijferPorto(f, b);
  const d = droneOordeel(z);
  if (d.punt) b.punt(d.punt, 1, 'communicatie', d.beter);
  else if (d.beter) b.beter.push(d.beter);
  if (d.goed) b.goed.push(d.goed);
}
/** Iedereen die bij deze melding ter plaatse kwam. */
const erWaren = (s: Spel, z: Zaak): Vast[] =>
  [
    ...new Set([
      ...z.geweest,
      ...s.incidenten.filter((x) => x.zaak === z.id).flatMap((x) => Object.keys(x.terplaatse)),
    ]),
  ].map(vast);
/** Zo lang mag een vraag over de porto openstaan. */
const ANTWOORD = 180;
/** Kregen de eenheden op tijd antwoord op hun vragen? Wie nooit iets vroeg, telt niet mee. */
function cijferPorto(f: Feiten, b: Oordeel): void {
  const { s, z } = f,
    ids = new Set(s.incidenten.filter((x) => x.zaak === z.id).map((x) => x.id)),
    vragen = s.porto.filter((p) => p.van === 'e' && p.vraag && p.incident && ids.has(p.incident)),
    laat = vragen.filter((p) => (p.antwoord ?? s.tijd) - p.t > ruim(ANTWOORD)).length;
  if (!vragen.length) return;
  b.punt(
    10 - (6 * laat) / vragen.length,
    1,
    'communicatie',
    laat === 1
      ? 'Een eenheid wachtte te lang op antwoord over de porto'
      : `${laat} vragen over de porto bleven te lang liggen`,
  );
  if (!laat) b.goed.push('Eenheden kregen op tijd antwoord');
}
/** Bij welk onderdeel een vraag aan de beller hoort. */
const LOCATIE = ['adres', 'plaats', 'paal', 'waarheen', 'verdieping'],
  VEILIG = ['veilig', 'wapens', 'gas', 'dader'];
const vraagDeel = (v: string): Deel =>
  LOCATIE.includes(v) ? 'locatie' : VEILIG.includes(v) ? 'veiligheid' : 'uitvraag';
/** Hoeveel eenheden er ter plaatse kwamen boven wat er nodig was, per dienst. Wat pas later nodig kon blijken, telt als nodig. */
export function teVeel(s: Spel, z: Zaak, m: Melding, pat: Patient[]): number[] {
  const uit = [0, 0, 0];
  if (m.geen || m.buiten || m.cel || m.jacht) return uit;
  // Wie maar één taak kan, telt eerst. Anders kost een gewone tankautospuit geld als een met twee taken toevallig eerder was.
  const er = [...new Set(s.incidenten.filter((x) => x.zaak === z.id).flatMap((x) => Object.keys(x.terplaatse)))]
      .map((x) => vast(x))
      .sort((a, b) => rollenVan(a).length - rollenVan(b).length),
    // Elke patiënt mag een eigen ambulance hebben, en een arts of tilhulp als dat nodig was.
    altijd = [...m.nodig, ...(m.later?.nodig ?? []), ...(m.erger ?? []).flatMap((x) => x.nodig), ...z.extra],
    mee = pat.filter((p) => p.mee).length,
    agent = altijd.filter((x) => x.rol.some((q) => (CELROL as Nodigrol[]).includes(q))).reduce((n, x) => n + x.n, 0),
    pak = pakAantal(m, z.hoe),
    amb = altijd.filter((x) => x.rol.includes('AMB')).reduce((n, x) => n + x.n, 0),
    nodig = [
      ...altijd,
      ...(mee > amb ? [{ rol: ['AMB'] as Nodigrol[], n: mee - amb }] : []),
      ...(pak > agent ? [{ rol: CELROL, n: pak - agent }] : []),
      ...(pat.some((p) => p.til) ? [{ rol: ['TS', 'HW'] as Nodigrol[], n: 1 }] : []),
    ];
  let mist = tekort(nodig, []).reduce((n, x) => n + x.n, 0);
  const nu: Nodigrol[] = [],
    gehad: Vast[] = [];
  for (const v of er) {
    const { rol } = v,
      na = tekort(nodig, [...nu, ...rollenVan(v)]).reduce((n, x) => n + x.n, 0);
    nu.push(...rollenVan(v));
    if (na < mist) mist = na;
    else if (steunt(m, gehad, v, er)) gehad.push(v);
    else if (!LEIDING.includes(rol) && (rol !== 'RR' || isLos(v)) && rol !== 'MMT' && rol !== 'HEP')
      uit[DIENSTEN.indexOf(ROLDIENST[rol])]++;
  }
  return uit;
}
/** Alleen van de laatste cijfers blijft het hele rapport bewaard, zodat een lange dienst klein blijft. */
const RAPPORTEN = 40;
function kortHouden(s: Spel): void {
  const oud = s.cijfers[s.cijfers.length - 1 - RAPPORTEN];
  if (oud) delete oud.rapport;
}

/** Of er voor deze zaak nog iets moet gebeuren: een beller aan de lijn of die terugbelt, of een incident dat openstaat. */
export const looptNog = (s: Spel, zid: string): boolean =>
  s.zaken[zid].terugOp !== undefined ||
  s.incidenten.some((i) => i.zaak === zid && i.status === 'open') ||
  s.gesprekken.some((g) => g.zaak === zid && !g.extern && ['belt', 'gesprek', 'wacht'].includes(g.status));
export function beoordeel(s: Spel, zid: string): void {
  const { z, m, w } = zaakVan(s, zid);
  if (z.klaar) return;
  z.klaar = true;
  if (z.vervolg || z.zelf || z.vervoer) return;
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
  const som: { c: number; k: number; deel: Deel; reden?: string }[] = [],
    { weging } = realismeRegels();
  const punt: Oordeel['punt'] = (c, k, deel, reden) => {
    const zwaar = (k * weging[deel]) / 100;
    if (c < 10 && reden) beter.push(reden);
    if (zwaar) som.push({ c, k: zwaar, deel, ...(c < 10 && reden ? { reden } : {}) });
  };
  const wacht = g ? g.opgenomen! - g.begon : 99;
  punt(
    wacht <= ruim(12) ? 10 : wacht <= ruim(25) ? 8 : wacht <= ruim(45) ? 5 : 2,
    1,
    'gesprek',
    g ? `De beller wachtte ${Math.round(wacht)} seconden` : 'Je hebt niet opgenomen',
  );
  if (wacht <= ruim(12))
    goed.push(`Snel opgenomen, na ${Math.round(wacht)} ${Math.round(wacht) === 1 ? 'seconde' : 'seconden'}`);
  const gevraagd = new Set(alle.flatMap((x) => [...bekendeInfo(s, x)])),
    sleutel = sleutelVan(m),
    mis = sleutel.filter((x) => !gevraagd.has(x));
  // Elke belangrijke vraag telt even zwaar, en hoort bij uitvraag, locatie of veiligheid.
  for (const deel of ['uitvraag', 'locatie', 'veiligheid'] as const) {
    const hier = sleutel.filter((x) => vraagDeel(x) === deel),
      open = hier.filter((x) => mis.includes(x));
    if (hier.length)
      punt(
        10 - (8 * open.length) / hier.length,
        (2 * hier.length) / sleutel.length,
        deel,
        `Ontbrekende informatie: ${open.map((x) => vraag(x)?.kort.replace('?', '').toLowerCase()).join(', ')}`,
      );
  }
  if (sleutel.length && !mis.length) goed.push('Alle belangrijke informatie ontvangen');
  const zeg = m.lijn ? [] : (m.zeg ?? []).filter((x) => x !== 'onderweg'),
    hielp = zeg.filter((x) => gevraagd.has(x));
  if (zeg.length) {
    punt(
      hielp.length ? 10 : 4,
      wortel(m) === 'reanimatie' ? 3 : 1,
      'gesprek',
      m.geen ? undefined : `Geef de beller een aanwijzing: ${vraag(zeg[0])?.kort.toLowerCase()}`,
    );
    if (hielp.length) goed.push(`Goede aanwijzing: ${vraag(hielp[0])?.kort.toLowerCase()}`);
  }
  const eerste = i
    ? Object.entries(i.terplaatse)
        .filter(([e]) => m.nodig.some((x) => heeftRol(vast(e), x.rol)))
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
  const gewicht = som.reduce((n, x) => n + x.k, 0),
    ruw = gewicht ? som.reduce((n, x) => n + x.c * x.k, 0) / gewicht : 10,
    cijfer = Math.round(Math.max(1, Math.min(gedaan && !b.niets ? 10 : 2.5, ruw)) * 10) / 10;
  const over = teVeel(s, z, m, pat);
  s.cijfers.push({
    ...(over.some(Boolean) ? { over } : {}),
    zaak: zid,
    titel: m.geen ? 'Geen spoed' : soort(m.soort[0]).naam,
    plaats: `${adresTekst(w.plek, w.nr)}, ${plek(w.plek).plaats}`,
    cijfer,
    verhaal: gedaan
      ? b.niets || `${loopt ? 'Hoe het later afliep: ' : ''}${watErWas(m[b.afloop], erWaren(s, z), !!z.vond)}`
      : 'Niemand nam de telefoon op. Een andere meldkamer heeft de beller geholpen.',
    goed,
    beter,
    aanrij: b.aanrij,
    ...(b.koos ? { prio: b.koos } : {}),
    rapport: rapportVan(s, z, {
      ...opbouw(som, gewicht, cijfer, gedaan ? 'Er kwam geen hulp, dus een voldoende kan niet' : 'Niemand nam op'),
      afloop: gedaan ? b.afloop : 'slecht',
      ...(m.geen || m.buiten || m.rit ? {} : { prio: m.prio }),
    }),
  });
  kortHouden(s);
}
const tiende = (n: number): number => Math.round(n * 10) / 10;
/** Het cijfer per onderdeel, en wat elke fout kostte. De aftrek is samen precies het verschil met een 10. */
function opbouw(
  som: { c: number; k: number; deel: Deel; reden?: string }[],
  gewicht: number,
  cijfer: number,
  grens: string,
): Pick<Rapport, 'delen' | 'af'> {
  const delen = DELEN.flatMap((d): [Deel, number][] => {
    const l = som.filter((x) => x.deel === d),
      k = l.reduce((n, x) => n + x.k, 0);
    return k ? [[d, tiende(l.reduce((n, x) => n + x.c * x.k, 0) / k)]] : [];
  });
  const fout = som.filter((x) => x.c < 10).map((x) => ({ ...x, p: ((10 - x.c) * x.k) / gewicht })),
    bij = 10 - cijfer - fout.reduce((n, x) => n + x.p, 0);
  if (bij > 0.05) fout.push({ c: 0, k: 0, deel: 'afloop', reden: grens, p: bij });
  fout.sort((a, b) => b.p - a.p);
  // Naar beneden afgeronde tienden, en wat er dan nog mist bij de grootste rest.
  const t = fout.map((x) => Math.floor(x.p * 10 + 1e-9));
  let over = Math.round((10 - cijfer) * 10) - t.reduce((a, b) => a + b, 0);
  const rest = fout.map((_, i) => i).sort((a, b) => fout[b].p * 10 - t[b] - (fout[a].p * 10 - t[a]));
  for (const i of rest) if (over > 0) (t[i]++, over--);
  return {
    delen,
    af: fout.flatMap((x, i): Rapport['af'] => (t[i] ? [[x.reden ?? DEEL[x.deel].naam, t[i] / 10, x.deel]] : [])),
  };
}
