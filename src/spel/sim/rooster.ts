/** Een nieuwe dienst, en welke meldingen er wanneer komen. */
import { vakLoont } from '../vak';
import { type AvondNu, delenVan, keurAvondNu, metOudNieuw } from '../avond';
import { heeftRol, UITVOERING } from '../uitvoering';
import { dienstAan, meldingAan } from '../dienstaan';
import { rollenVan, werkVan } from '../meenemen';
import { extraDruk, kanNu } from '../bijzonder';
import { type Eenheid, eigenVloot, heeftDienst, type Nodigrol, type Vast, vloot } from '../eenheden';
import { gebruikEigen } from '../eigen';
import { VASTEAARD, plek, plekken, ziekenhuizen } from '../gebied';
import { type Belasting, drukteNaar, gebruik, OPTIES, perUur, STANDAARD } from '../kamer';
import { hash } from '../korps';
import { nieuweLes } from '../les';
import {
  type Cat,
  CATS,
  catVan,
  celKan,
  isBijz,
  isKm,
  kmarHier,
  melding,
  type Melding,
  type Nodig,
  MELDINGEN,
  vindMelding,
  VERS,
  waarVan,
  WAREN,
} from '../meldingen';
import { plus } from '../regels';
import { keurGrens } from '../premium';
import { isUitgaan, pastNu, uitgaansKans } from '../wanneer';
import type { Afd } from '../zorg';
import { dagNu, EERST, id, kans, looptAf, START, tussen, twee, uurNu, VAART } from './basis';
import { tekort } from './kiezen';
import type { Instelling, Spel } from './types';

/** Overzichtelijke meldingen om een dienst mee te beginnen, van alle drie de diensten. */
export const BEGIN = ['valtrap', 'winkeldief', 'container', 'kat', 'burenruzie', 'vermist'];

export function nieuwSpel(inst: Instelling, zaad: number): Spel {
  const { kamer, les, eigen, grens: g, avond: av, ...rest } = inst,
    grens = keurGrens(g),
    avond = les || !av ? null : keurAvondNu(av),
    k = kamer ?? STANDAARD;
  gebruik(kamer);
  gebruikEigen(les ? undefined : eigen);
  const vandaag = new Date(),
    s: Spel = {
      versie: 2,
      tijd: 0,
      begin: inst.begin ?? START,
      datum: inst.datum ?? `${vandaag.getFullYear()}-${twee(vandaag.getMonth() + 1)}-${twee(vandaag.getDate())}`,
      inst: rest,
      vaart: Math.min(VAART.includes(inst.vaart ?? 1) ? (inst.vaart ?? 1) : 1, grens?.max ?? 8),
      ...(grens ? { grens } : {}),
      ...(inst.lastig && !les ? { lastig: true as const } : {}),
      ...(inst.belasting ? {} : { druk: inst.drukte }),
      zaad: zaad & 0x7fffffff || 1,
      volg: 1000,
      ...(kamer ? { kamer } : {}),
      ...(kamer?.rondes?.length ? { rondes: kamer.rondes } : {}),
      ...(eigen?.length && !les ? { eigen } : {}),
      ...(inst.feest === 'oudnieuw' || metOudNieuw(avond) ? { feest: 'oudnieuw' as const } : {}),
      ...(avond ? { avond } : {}),
      opties: { ...OPTIES, ...k.opties, ...inst.opties },
      belasting: inst.belasting ?? (kamer ? kamer.belasting : drukteNaar(inst.drukte)),
      gepland: 0,
      recent: [],
      zaken: {},
      rooster: [],
      gesprekken: [],
      incidenten: [],
      patienten: [],
      bedden: [],
      porto: [],
      straks: [],
      kanaal: { po: 0, br: 0, am: 0 },
      cijfers: [],
      log: [],
      actief: {},
      plekken: { [EERST]: { naam: '', rol: 'Alles' } },
      eenheden: [],
    };
  for (const v of vloot()) s.eenheden.push(thuis(s, v));
  if (s.opties.vol) {
    const deel = uurNu(s) > 7 && uurNu(s) < 20 ? 0.62 : 0.45;
    for (const z of ziekenhuizen())
      for (const [a, n] of Object.entries(k.bedden[z.id] ?? {}) as [Afd, number][])
        for (let j = 0; j < n; j++)
          if (kans(s) < deel)
            s.bedden.push({
              id: id(s, 'b'),
              plek: z.id,
              afd: a,
              naam: 'Eigen patiënt',
              van: 0,
              tot: tussen(s, 900, a === 'AFD' ? 40000 : 11000),
            });
  }
  if (les) {
    s.les = nieuweLes();
    s.vaart = 0;
    Object.assign(s.opties, {
      spraak: true,
      pager: false,
      uitmelden: false,
      meldt: 100,
      weer: false,
      zorg: 'samen',
      rijtijd: 70,
    });
    s.gepland = s.inst.duur;
    return s;
  }
  // De eerste melding is rustig, zodat je kunt wennen.
  const eerst = BEGIN.filter((m) => !melding(m).uit && past(melding(m), heeftDan(s)) && opTijd(s, melding(m)));
  if (eerst.length) zetKlaar(s, melding(eerst[Math.floor(kans(s) * eerst.length)]), 6);
  plan(s, 150);
  return s;
}

const thuis = (s: Spel, v: Vast): Eenheid => ({
  id: v.id,
  status: heeftDienst(v, uurNu(s)) ? rust(v) : 'BD',
  ll: plek(v.thuis).ll,
  hoek: 0,
  plek: v.thuis,
});
const LATER: Nodigrol[] = ['ME', 'AT', 'HEP', 'WT', 'RB', 'SB', 'GS'];
/** De vaste meldkamer kreeg er later voertuigen bij. Een dienst die toen al liep, krijgt ze ook. */
export function voertuigenErbij(s: Spel): void {
  if (s.kamer) return;
  for (const v of vloot())
    if (LATER.includes(v.rol) && !s.eenheden.some((e) => e.id === v.id)) s.eenheden.push(thuis(s, v));
}

export const rust = (v: Vast): Eenheid['status'] => (v.dienst === 'po' ? 'VR' : 'OP');

/** Alleen wat deze meldkamer kan sturen, telt als nodig. */
export const kanRol = (l: Nodigrol[]): boolean => vloot().some((v) => heeftRol(v, l));
/** Kan een haakarmvoertuig dit werk doen als er een andere bak op gaat? */
export const metBak = (r: Nodigrol): boolean =>
  vloot().some((v) => v.bakken?.some((b) => heeftRol({ ...v, rol: UITVOERING[b].rol, type: b }, [r])));
/** Heb je genoeg, als je op de haakarmvoertuigen eerst de goede bak zet? Elk voertuig heeft er steeds één. */
export function genoeg(
  nodig: Nodig[],
  heb: Nodigrol[],
  // Meer dan vier probeert hij niet: dat kost te veel rekenwerk.
  haak = eigenVloot()
    .filter((v) => v.bakken && !v.uren)
    .slice(0, 4),
): boolean {
  const mist = tekort(nodig, heb);
  if (!mist.length) return true;
  const [v, ...rest] = haak;
  if (!v || !mist.every((n) => n.rol.some(metBak))) return false;
  if (genoeg(nodig, heb, rest)) return true;
  const zonder = [...heb];
  for (const r of rollenVan(v)) {
    const n = zonder.indexOf(r);
    if (n >= 0) zonder.splice(n, 1);
  }
  return v.bakken!.some((b) => {
    if (b === v.type) return false;
    const kan = rollenVan({ ...v, rol: UITVOERING[b].rol, type: b });
    return mist.some((n) => n.rol.some((r) => kan.includes(r))) && genoeg(nodig, [...zonder, ...kan], rest);
  });
}

/** Is er in dit gebied een plek voor deze melding? */
export const heeftPlek = (m: Melding): boolean =>
  meldingAan(m) &&
  (!isKm(m) || (!!plus().kmMeld && kmarHier())) &&
  (!VASTEAARD.some((a) => a === m.terrein) || plekken().some((p) => p.aard === m.terrein)) &&
  (m.terrein !== 'snelweg' || plekken().some((p) => /^[AN]\d/.test(p.straat))) &&
  (!m.rit || !!m.cel || ziekenhuizen().length > 1) &&
  celKan(m) &&
  (!m.jacht || kanRol(JAAGT));

/** Een melding komt vanzelf alleen als je de eerste inzet helemaal zelf kunt sturen. Het beheer mag hem ook geven als dat niet kan. */
export const past = (m: Melding, heb = eigenVloot().flatMap(werkVan)): boolean =>
  genoeg(m.nodig, heb) && (!isKm(m) || heb.includes('KM')) && heeftPlek(m);

/** Wat er op dat moment in dienst is. Een voertuig met diensttijden telt buiten die tijd niet mee. */
export const heeftDan = (s: Spel, t = s.tijd): Nodigrol[] => {
  const uur = uurNu(s, t);
  return eigenVloot().flatMap((v) => (heeftDienst(v, uur) ? werkVan(v) : []));
};
/** Hoort deze melding bij het uur en de maand waarin hij komt? */
export const opTijd = (s: Spel, m: Melding, t = s.tijd): boolean =>
  pastNu(m, uurNu(s, t), dagNu(s, t).getUTCMonth() + 1);
/** Alle meldingen die op dit tijdstip vanzelf mogen komen. Rekent het uur en je voertuigen één keer uit. */
function keuzeOp(s: Spel, t: number, ook: (m: Melding) => boolean): Melding[] {
  const uur = uurNu(s, t),
    maand = dagNu(s, t).getUTCMonth() + 1,
    heb = heeftDan(s, t),
    { kmKans, bijzKans } = plus();
  return MELDINGEN.filter(
    (m) =>
      (kmKans > 0 || !isKm(m)) &&
      (bijzKans > 0 || !isBijz(m)) &&
      ook(m) &&
      pastNu(m, uur, maand) &&
      kanNu(s, m) &&
      (!m.rit || t < s.inst.duur - RITTIJD) &&
      past(m, heb),
  );
}

/** Zoveel meldingen van deze soort komen er nu ongeveer per uur, met de gekozen snelheid erbij. */
export function perUurNu(s: Spel, cat: Cat): number {
  if (looptAf(s)) return 0;
  const vast = (c: Cat): number =>
    perUur(s.belasting, c, uurNu(s)) *
    extraDruk(s, c) *
    (s.vaart ?? 1) *
    ([0, 6].includes(dagNu(s).getUTCDay()) ? s.opties.weekend / 100 : 1);
  return vast(cat) + (s.avond ? extraDeel(s, s.avond, cat) * CATS.reduce((n, c) => n + vast(c), 0) : 0);
}
const bijAvond = (a: Pick<AvondNu, 'soorten'>, m: Melding): boolean => a.soorten.includes(m.soort[0]);
/** Welk deel van de standaardmeldingen er in deze categorie extra bij komt door de soort avond. */
function extraDeel(s: Spel, a: AvondNu, cat: Cat): number {
  return delenVan(a).reduce((som, x) => {
    const l = x.extra ? keuzeOp(s, s.tijd, (m) => bijAvond(x, m)) : [];
    return som + (l.length ? ((x.extra / 100) * l.filter((m) => catVan(m) === cat).length) / l.length : 0);
  }, 0);
}

/** De snelheid die bij een andere verdeling minstens zoveel meldingen geeft als de speler nu had ingesteld. */
export function zelfdeTempo(s: Spel, b: Belasting): number {
  const som = (x: Belasting) => CATS.reduce((n, c) => n + perUur(x, c, uurNu(s)), 0),
    wil = som(s.belasting) * (s.vaart || s.naStil || 1),
    kan = som(b);
  return VAART.find((x) => x * kan >= wil * 0.95) ?? VAART[VAART.length - 1];
}

/** Vult het rooster tot een uur vooruit, volgens de ingestelde drukte. */
export function plan(s: Spel, vanaf = s.gepland): void {
  const eind = Math.min(s.inst.duur - 240, s.tijd + 3600),
    weekend = [0, 6].includes(dagNu(s).getUTCDay()) ? s.opties.weekend / 100 : 1;
  if (vanaf >= eind) {
    s.gepland = Math.max(s.gepland, vanaf);
    return;
  }
  const wat: (Cat | 'avond')[] = [];
  let som = 0;
  for (const cat of CATS) {
    const n =
        perUur(s.belasting, cat, uurNu(s, vanaf)) *
        extraDruk(s, cat, vanaf) *
        weekend *
        (s.vaart ?? 1) *
        ((eind - vanaf) / 3600),
      heel = Math.floor(n) + (kans(s) < n % 1 ? 1 : 0);
    som += n;
    for (let i = 0; i < heel; i++) wat.push(cat);
  }
  // Wat bij de soort avond hoort, komt boven op de standaardmeldingen.
  if (s.avond?.extra) {
    const n = (som * s.avond.extra) / 100;
    for (let i = Math.floor(n) + (kans(s) < n % 1 ? 1 : 0); i > 0; i--) wat.push('avond');
  }
  // Elke melding krijgt een eigen stukje van de tijd, zodat er geen lange stiltes en geen zeven tegelijk komen.
  const stuk = (eind - vanaf) / wat.length;
  for (let i = 0; wat.length; i++) {
    const [cat] = wat.splice(Math.floor(kans(s) * wat.length), 1);
    const t = vanaf + stuk * (i + kans(s));
    if (cat === 'avond') kiesAvond(s, t);
    else kies(s, cat, t);
  }
  s.gepland = eind;
  s.rooster.sort((a, b) => a.t - b.t);
}

/** Na een andere drukte of snelheid: wat nog niet belde vervalt, en er komt een nieuw rooster. */
export function opnieuwPlannen(s: Spel): void {
  // Een vervolg op een incident dat al was, blijft staan.
  const blijft = (x: Spel['rooster'][number]): boolean => x.t <= s.tijd + 1 || !!vindMelding(x.m)?.na;
  const weg = s.rooster.filter((x) => !blijft(x));
  s.rooster = s.rooster.filter(blijft);
  // Wat nooit belde, mag gewoon nog komen.
  for (const x of weg) {
    const j = s.recent.lastIndexOf(x.m);
    if (j >= 0) s.recent.splice(j, 1);
  }
  s.gepland = s.tijd;
  plan(s, s.tijd + 20);
}

/** Bij twee avonden komt er van elk zoveel bij als het beheer bij die avond instelde. */
function deelNu(s: Spel, a: AvondNu): Pick<AvondNu, 'soorten'> {
  if (!a.delen) return a;
  let rest = kans(s) * a.extra;
  return a.delen.find((x) => (rest -= x.extra) < 0) ?? a;
}
function kiesAvond(s: Spel, t: number): void {
  const deel = deelNu(s, s.avond!),
    pot = keuzeOp(s, t, (m) => bijAvond(deel, m));
  if (!pot.length) return;
  const lijst = langstGeleden(s, pot);
  zetKlaar(s, lijst[Math.floor(kans(s) * lijst.length)], t);
}
/** Meldingen waar een gespecialiseerde post voor is, met een voertuig dat daar ook nodig is. Alleen als het gebied zo'n plek heeft. */
function bijVak(pot: Melding[]): Melding[] {
  const posten = eigenVloot().filter((v) => v.vak);
  if (!posten.length || !plus().vakAan) return [];
  return pot.filter(
    (m) =>
      (m.terrein === 'snelweg' || plekken().some((p) => p.aard === m.terrein)) &&
      posten.some((v) => vakLoont(v.vak, m) && m.nodig.some((x) => heeftRol(v, x.rol))),
  );
}
function kies(s: Spel, cat: Cat, t: number): void {
  if (
    cat === 'po' &&
    dienstAan('po') &&
    kans(s) < plus().jachtKans / 100 &&
    vloot().filter((v) => JAAGT.includes(v.rol)).length > 2
  ) {
    s.rooster.push({ t, m: 'achtervolging', w: 0 });
    return;
  }
  if (s.lastig && kans(s) < plus().lastigKans / 100) {
    const l = MELDINGEN.filter(
      (m) =>
        m.lastig &&
        !m.uit &&
        catVan(m) === cat &&
        past(m, heeftDan(s, t)) &&
        opTijd(s, m, t) &&
        !s.recent.includes(m.id),
    );
    if (l.length) {
      zetKlaar(s, l[Math.floor(kans(s) * l.length)], t);
      return;
    }
  }
  // Op een bijzondere avond of bij slecht weer komen de meldingen die daarbij horen het vaakst.
  let pot = keuzeOp(s, t, (m) => catVan(m) === cat);
  // Een soort met weinig meldingen, zoals vervoer, zou op hoge snelheid steeds dezelfde geven.
  const pas = pasGeweest(s);
  if (pot.length && pot.every(pas)) {
    const ander = keuzeOp(
      s,
      t,
      (m) => !pas(m) && !isKm(m) && !isBijz(m) && !m.jacht && perUur(s.belasting, catVan(m), uurNu(s, t)) > 0,
    );
    if (ander.length) pot = ander;
  }
  // Zo vaak als het beheer wil is het er een voor de marechaussee of voor een bijzonder voertuig. Wie die niet heeft, merkt hier niets van.
  for (const [is, deel] of [
    [isBijz, plus().bijzKans],
    [isKm, plus().kmKans],
  ] as const) {
    const eigen = pot.filter(is);
    if (!eigen.length) continue;
    const gewoon = pot.filter((m) => !is(m));
    pot = !gewoon.length || kans(s) < deel / 100 ? eigen : gewoon;
  }
  const thuis = bijVak(pot).filter((m) => !pas(m));
  const nu = pot.filter((m) => m.feest),
    weer = pot.filter((m) => m.weer);
  // Uitgaansleven komt alleen vaker zolang er nieuwe zijn, zodat dezelfde niet terugkomt.
  const uit = pot.filter((m) => isUitgaan(m) && !s.recent.includes(m.id));
  if (nu.length && kans(s) < plus().feestKans / 100) pot = nu;
  else if (weer.length && kans(s) < plus().weerKans / 100) pot = weer;
  else if (uit.length && kans(s) < uitgaansKans(uurNu(s, t), dagNu(s, t).getUTCDay())) pot = uit;
  else if (thuis.length && kans(s) < plus().vakKans / 100) pot = thuis;
  if (!pot.length) return;
  const lijst = langstGeleden(s, pot);
  zetKlaar(s, lijst[Math.floor(kans(s) * lijst.length)], t);
}

/** Zoveel tijd moet er nog zijn voor een gepland vervoer, anders loopt een korte dienst ver uit. */
const RITTIJD = 2700;
/** Zoveel meldingen onthoudt een dienst, om niet te snel dezelfde te geven. */
const ONTHOUD = 400;
/** Uit zoveel laatste meldingen komt niet meteen weer dezelfde soort, zodat er geen drie vogels achter elkaar gewond zijn. */
const LAATSTE = 8;
/** Zoveel meldingen moeten er tussen zitten voordat precies dezelfde terugkomt, als er iets anders kan. */
const TERUG = 60;
const pasGeweest = (s: Spel): ((m: Melding) => boolean) => {
  const l = new Set(s.recent.slice(-TERUG));
  return (m) => l.has(m.id);
};
function anders(s: Spel, pot: Melding[]): Melding[] {
  const net = new Set(s.recent.slice(-LAATSTE).map((x) => vindMelding(x)?.soort[0])),
    l = pot.filter((m) => !net.has(m.soort[0]));
  return l.length ? l : [...pot];
}
/** Eerst wat deze dienst nog niet kwam. Is alles geweest, dan de helft die het langst geleden is. */
function langstGeleden(s: Spel, pot: Melding[]): Melding[] {
  const vers = anders(
    s,
    pot.filter((m) => !s.recent.includes(m.id)),
  );
  if (vers.length) return vers;
  return anders(s, pot)
    .sort((a, b) => s.recent.lastIndexOf(a.id) - s.recent.lastIndexOf(b.id))
    .slice(0, Math.ceil(pot.length / 2));
}

/** Een andere melding die nu wel kan, voor als alles op het rooster moet wachten. Zo blijft het niet stil terwijl een dienst niets doet. */
export function anderNu(s: Spel, kan: (m: Melding) => boolean): Spel['rooster'][number] | undefined {
  const pas = pasGeweest(s),
    pot = keuzeOp(s, s.tijd, (m) => !m.jacht && !pas(m) && kan(m));
  if (!pot.length) return undefined;
  const l = langstGeleden(s, pot);
  zetKlaar(s, l[Math.floor(kans(s) * l.length)], s.tijd);
  return s.rooster.pop();
}

/** Na sommige incidenten belt er later iemand over dezelfde plek. Rekent met een eigen toeval, zodat de rest van de dienst gelijk blijft. */
export function planVervolg(s: Spel, zid: string): void {
  const z = s.zaken[zid],
    m = z && melding(z.m),
    { naKans, naVan, naTot } = plus();
  if (!m || m.na || z.zelf || z.vervolg || z.vervoer || z.fout || s.les) return;
  const r = hash(z.w, Math.round(z.begon * 10), Number(zid.slice(1)) || 0);
  if (r() * 100 >= naKans) return;
  const t = s.tijd + (naVan + r() * (naTot - naVan)) * 60;
  if (t > s.inst.duur - 900) return;
  const heb = heeftDan(s, t),
    pot = MELDINGEN.filter(
      (x) => x.na?.includes(m.soort[0]) && !x.uit && !s.recent.includes(x.id) && past(x, heb) && opTijd(s, x, t),
    );
  if (!pot.length) return;
  const x = pot[Math.floor(r() * pot.length)],
    w = VERS + Math.floor(r() * (WAREN - VERS)),
    hier = z.waar ?? waarVan(m, z.w);
  s.rooster.push({ t, m: x.id, w, waar: { ...waarVan(x, w), plek: hier.plek, nr: hier.nr } });
  s.rooster.sort((a, b) => a.t - b.t);
  s.recent.push(x.id);
}

const JAAGT: Nodigrol[] = ['NH', 'VK'];

/** Kiest een nummer waarvan het adres deze dienst nog niet is geweest. Is alles geweest, dan het adres dat het langst geleden is. `plaats` houdt hem in dezelfde stad of hetzelfde dorp. */
export function verseWaar(s: Spel, m: Melding, plaats?: string): number {
  const was = new Map(
    [
      ...Object.values(s.zaken).map((z) => z.waar ?? waarVan(melding(z.m), z.w)),
      ...s.rooster.map((x) => waarVan(melding(x.m), x.w)),
    ].map((w, i) => [w.plek, i]),
  );
  let beste = VERS,
    oud = Infinity;
  for (let i = 0; i < 90 && oud >= 0; i++) {
    const w = VERS + Math.floor(kans(s) * (WAREN - VERS)),
      p = waarVan(m, w).plek,
      op = was.get(p) ?? -1;
    if (op < oud && (!plaats || plek(p).plaats === plaats)) {
      beste = w;
      oud = op;
    }
  }
  return beste;
}

function zetKlaar(s: Spel, m: Melding, t: number): void {
  const w = verseWaar(s, m);
  s.rooster.push({ t, m: m.id, w });
  s.recent.push(m.id);
  if (s.recent.length > ONTHOUD) s.recent.shift();
}
