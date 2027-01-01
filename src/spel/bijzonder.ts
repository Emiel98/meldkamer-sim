import type { Vakles } from './opleiding';
import { chauffeurMaal } from './vakles';
import { heeftRol, opTerrein, type Soortig } from './uitvoering';
import { isBus, rollenVan } from './meenemen';
import { rechtuit, type Eenheid, type Rit, type Rol, type Vast, vast } from './eenheden';
import { adressen, afstandM, kentPlek, plek, plekNaam, type LL } from './gebied';
import { gebruik } from './kamer';
import { burgertip, wortel, type Melding, type Nodig, type SoortId, type Weertype } from './meldingen';
import { ALERTADVIES } from './omgeving';
import { plus } from './regels';
import { haltes } from './ronde';
import { duur as ritDuur, opRit, type Routes } from './route';
import {
  eenheid,
  kanRol,
  kans,
  los,
  nieuwIncident,
  noteer,
  praat,
  roep,
  tekort,
  tussen,
  uurNu,
  vertrek,
  voorstel,
  vrij,
  wieNr,
  zend,
  type Incident,
  type Spel,
  type Zaak,
} from './sim';

/* ---------- Weer ---------- */
/** Het echte weer in het gebied. `soort` is leeg als het weer niets doet met je dienst. */
export interface Weer {
  soort: Weertype | '';
  temp: number;
  wind: number;
  regen: number;
  tekst: string;
}
/** Welke instelling bij dit weer hoort. Bij droog weer is er geen. */
const WEERRIT: Record<Weertype | '', 'rijRegen' | 'rijStorm' | 'rijMist' | 'rijGlad' | null> = {
  '': null,
  droog: null,
  regen: 'rijRegen',
  storm: 'rijStorm',
  mist: 'rijMist',
  glad: 'rijGlad',
};
/** Hoeveel langer een rit duurt: de instelling van de speler, het weer, en korter met een geoefend chauffeur. */
export const rijMaal = (s: Spel, v?: Soortig & { kan?: Vakles[] }): number => {
  const p = plus(),
    w = WEERRIT[s.weer?.soort ?? ''],
    weer = w ? p[w] / 100 : 1;
  return (
    (s.opties.rijtijd / 100) *
    (p.rijTijd / 100) *
    (v && opTerrein(v) ? 1 + (weer - 1) / 2 : weer) *
    (v ? chauffeurMaal(v) : 1)
  );
};
export const WEERTEKST: Record<Weertype | '', string> = {
  '': '',
  droog: 'Droog en warm: meer kans op natuurbrand',
  regen: 'Veel regen: ondergelopen kelders en iets langere ritten',
  storm: 'Storm: takken en daken, en iets langere ritten',
  mist: 'Mist: eenheden rijden langzamer, kans op kettingbotsingen',
  glad: 'Glad: meer ongelukken en veel langere ritten',
};
/** Maakt van de metingen wat het spel ermee doet. Wind in kilometer per uur bij vlagen, regen en sneeuw in millimeter per uur. */
export function weerUit(d: { temp: number; vlaag: number; regen: number; sneeuw: number; code: number }): Weer {
  const nat = d.regen > 0 || d.sneeuw > 0,
    glad = d.sneeuw > 0 || [56, 57, 66, 67, 71, 73, 75, 77, 85, 86].includes(d.code) || (d.temp <= 0.5 && nat),
    soort: Weertype | '' = glad
      ? 'glad'
      : d.vlaag >= 70
        ? 'storm'
        : [45, 48].includes(d.code)
          ? 'mist'
          : d.regen >= 1.5
            ? 'regen'
            : d.temp >= 24 && !nat
              ? 'droog'
              : '';
  const tekst =
    d.sneeuw > 0 || [71, 73, 75, 77, 85, 86].includes(d.code)
      ? 'Sneeuw'
      : glad
        ? 'IJzel'
        : d.code >= 95
          ? 'Onweer'
          : soort === 'storm'
            ? 'Storm'
            : soort === 'mist'
              ? 'Mist'
              : d.regen >= 1.5
                ? 'Regen'
                : d.regen > 0
                  ? 'Lichte regen'
                  : d.code <= 1
                    ? 'Helder'
                    : d.code === 2
                      ? 'Half bewolkt'
                      : 'Bewolkt';
  return { soort, temp: Math.round(d.temp), wind: Math.round(d.vlaag), regen: Math.round(d.regen * 10) / 10, tekst };
}
/** Leest het uur van nu uit de verwachting van MET Norway. Windstoten geven zij hier niet, die schatten we uit de gewone wind. */
export function leesMet(x: unknown, nu: number): Weer | null {
  type Uur = {
    time?: string;
    data?: {
      instant?: { details?: { air_temperature?: number; wind_speed?: number } };
      next_1_hours?: { summary?: { symbol_code?: string }; details?: { precipitation_amount?: number } };
    };
  };
  const l = (x as { properties?: { timeseries?: Uur[] } } | null)?.properties?.timeseries;
  if (!Array.isArray(l)) return null;
  const u = l.findLast((q) => Date.parse(q.time ?? '') <= nu) ?? l[0],
    d = u?.data?.instant?.details,
    temp = d?.air_temperature,
    wind = d?.wind_speed;
  if (typeof temp !== 'number' || typeof wind !== 'number') return null;
  const mm = Math.max(0, Number(u.data?.next_1_hours?.details?.precipitation_amount) || 0),
    s = u.data?.next_1_hours?.summary?.symbol_code ?? '',
    wit = /snow/.test(s) || (/sleet/.test(s) && temp <= 1),
    code = wit
      ? 73
      : /thunder/.test(s)
        ? 95
        : /rain|sleet/.test(s)
          ? 61
          : /fog/.test(s)
            ? 45
            : /clearsky/.test(s)
              ? 0
              : /fair/.test(s)
                ? 1
                : /partly/.test(s)
                  ? 2
                  : 3;
  return weerUit({ temp, vlaag: wind * 3.6 * 1.6, regen: wit ? 0 : mm, sneeuw: wit ? mm : 0, code });
}
export function keurWeer(x: unknown): Weer | null {
  const w = x as Weer | null,
    g = (v: unknown, a: number, b: number): boolean => typeof v === 'number' && v >= a && v <= b;
  return w &&
    typeof w === 'object' &&
    typeof w.soort === 'string' &&
    Object.hasOwn(WEERRIT, w.soort) &&
    g(w.temp, -40, 50) &&
    g(w.wind, 0, 250) &&
    g(w.regen, 0, 200) &&
    typeof w.tekst === 'string'
    ? {
        soort: w.soort,
        temp: w.temp,
        wind: w.wind,
        regen: w.regen,
        tekst: w.tekst.replace(/[^\p{L} ]/gu, '').slice(0, 20),
      }
    : null;
}
/** Zoveel keer zoveel meldingen in deze categorie, door het weer of een bijzondere avond. */
export function extraDruk(s: Spel, cat: string, t?: number): number {
  const w = s.weer?.soort,
    u = uurNu(s, t),
    spits = u >= 23.8 || u < 1.7;
  let n =
    w === 'storm' && cat === 'br'
      ? 2
      : w === 'glad' && (cat === 'am' || cat === 'po')
        ? 1.4
        : w === 'regen' && cat === 'br'
          ? 1.2
          : 1;
  if (s.feest && ['am', 'br', 'po'].includes(cat)) n *= spits ? 2.4 : 1.5;
  const e = s.event;
  if (e && (e.dienst ? e.dienst === cat : ['am', 'br', 'po'].includes(cat))) n *= e.druk / 100;
  return n;
}
/** Past deze melding bij de avond en het weer van nu? */
export const kanNu = (s: Spel, m: Melding): boolean =>
  !m.uit && !m.lastig && !m.na && (!m.feest || m.feest === s.feest) && (!m.weer || m.weer === s.weer?.soort);
/** Oud en nieuw loopt vanzelf van 31 december, zes uur 's avonds, tot nieuwjaarsochtend zes uur. */
export const isOudNieuw = (d: Date): boolean =>
  (d.getMonth() === 11 && d.getDate() === 31 && d.getHours() >= 18) ||
  (d.getMonth() === 0 && d.getDate() === 1 && d.getHours() < 6);

/* ---------- Opschalen ---------- */
/** Wat er bij elke maat minstens hoort te zijn. */
const SCHAALINZET: [Rol, number][][] = [
    [],
    [
      ['TS', 2],
      ['HW', 1],
      ['OVD', 1],
    ],
    [
      ['TS', 3],
      ['HW', 1],
      ['OVD', 1],
      ['AMB', 1],
    ],
    [
      ['TS', 4],
      ['HW', 2],
      ['OVD', 1],
      ['OVDG', 1],
      ['AMB', 1],
    ],
  ],
  ZWAAR: [Rol, number][][] = [
    [],
    [
      ['TS', 2],
      ['HV', 1],
      ['OVD', 1],
    ],
    [
      ['TS', 2],
      ['HV', 2],
      ['OVD', 1],
      ['OVDG', 1],
      ['AMB', 3],
    ],
    [
      ['TS', 3],
      ['HV', 2],
      ['OVD', 1],
      ['OVDG', 1],
      ['AMB', 4],
    ],
  ];
const HULP: SoortId[] = ['bekneld', 'meer', 'verkeer', 'zwaar'],
  STOF: SoortId[] = ['stof', 'gas', 'co', 'kabel'];
/** Wat er bij deze maat minstens moet komen. */
export const schaalInzet = (x: number, soort?: SoortId): Nodig[] =>
  (soort && HULP.includes(soort) ? ZWAAR : SCHAALINZET)[x].map(([rol, n]) => ({ rol: [rol], n }));
/** Wie er bij GRIP komt overleggen. */
export const GRIPROL: Rol[] = ['OVD', 'OVDP', 'OVDG'];
export const schaalNaam = (x: number, soort?: SoortId): string => {
  if (!x) return '';
  const w =
    soort && HULP.includes(soort) ? ' hulpverlening' : soort && STOF.includes(soort) ? ' gevaarlijke stoffen' : '';
  return w ? ['', 'Middel', 'Grote', 'Zeer grote'][x] + w : ['', 'Middelbrand', 'Grote brand', 'Zeer grote brand'][x];
};
export const GRIP: Record<number, string> = {
  1: 'De officieren van brandweer, politie en ambulance overleggen op de plek zelf.',
  2: 'Ook buiten de plek zelf is hulp nodig, bijvoorbeeld voor omwonenden.',
  3: 'De burgemeester neemt de leiding over de aanpak in de gemeente.',
};
const verwacht = (s: Spel, m: Melding, i: Incident): string =>
  schaalNaam(s.zaken[i.zaak].groot?.fase ?? 0, m.soort[0]).toLowerCase();
/** Een groot incident groeit na aankomst. Geeft `true` zolang er nog iets gaat veranderen, want dan is het incident nog niet klaar. */
export function groei(
  s: Spel,
  i: Incident,
  z: Zaak,
  m: Melding,
  eerste: Eenheid | undefined,
  sinds: number | undefined,
): boolean {
  const g = m.groot;
  if (!g || !eerste || sinds === undefined) return !!g;
  const st = (z.groot ??= { fase: 0, op: sinds }),
    na = s.tijd - st.op;
  if (st.fase < g.schaal) {
    if (na > (st.fase ? 170 : 80) && (!st.fase || (i.schaal ?? 0) >= st.fase || na > 420)) {
      st.fase++;
      st.op = s.tijd;
      const naam = verwacht(s, m, i);
      praat(
        s,
        eerste,
        `Nader bericht: ${naam}. ${st.fase === 1 ? 'Dit redden wij niet met wat hier nu staat.' : st.fase === 2 ? 'Het breidt uit, wij hebben meer water en mensen nodig.' : 'Dit gaat uren duren. Alles wat je kunt sturen, is welkom.'}`,
        { vraag: true, urgent: true, incident: i.id, soort: 'schaal', x: st.fase },
      );
    }
    return true;
  }
  if (g.alert && st.alert === undefined) {
    if (na > 50) {
      st.alert = s.tijd;
      praat(
        s,
        eerste,
        'De omgeving heeft hier last van. Graag een NL-Alert, met het advies om ramen en deuren dicht te houden.',
        { vraag: true, incident: i.id, soort: 'alert' },
      );
    }
    return true;
  }
  if (g.grip && st.grip === undefined) {
    if (s.tijd - Math.max(st.op, st.alert ?? 0) > 70) {
      st.grip = s.tijd;
      praat(s, eerste, 'Wij willen hier overleggen met politie en ambulance. Graag GRIP 1.', {
        vraag: true,
        incident: i.id,
        soort: 'grip',
        x: g.grip,
      });
    }
    return true;
  }
  return false;
}
/** `tot` is hoe ver er is opgeschaald: vroeg een eenheid om meer, dan blijft die vraag staan. */
const beantwoord = (s: Spel, i: Incident, soort: string, tot = 9): void => {
  const klaar = (q: { soort?: string; incident?: string; x?: number }): boolean =>
    q.soort === soort && q.incident === i.id && (q.x ?? 1) <= tot;
  for (const p of s.porto) if (klaar(p)) p.antwoord ??= s.tijd;
  for (const e of s.eenheden)
    if (e.sa?.some(klaar)) {
      e.sa = e.sa.filter((q) => !klaar(q));
      if (!e.sa.length) e.sa = undefined;
    }
};
const erBij = (s: Spel, i: Incident): Eenheid | undefined =>
  i.eenheden.map((x) => eenheid(s, x)).find((e) => e.status === 'TP' && !i.niets?.includes(e.id));
/** Zet het incident een maat groter en zoekt meteen wie er nog bij moet. */
export function schaalOp(s: Spel, r: Routes, i: Incident, x: number, wie: string): void {
  if (i.status !== 'open' || !i.plek || x < 1 || x > 3 || x <= (i.schaal ?? 0)) return;
  const z = s.zaken[i.zaak];
  i.schaal = x;
  const naam = schaalNaam(x, i.soort);
  noteer(s, i, wieNr(wie), `Opgeschaald naar ${naam.toLowerCase()}`);
  beantwoord(s, i, 'schaal');
  const l = schaalInzet(x, i.soort);
  if (z.groot && x <= z.groot.fase) {
    z.extra.push(...l.filter((q) => kanRol(q.rol)));
    i.compleet = i.klaarOp = undefined;
    i.laatsteVraag = s.tijd;
  }
  const komt = [...i.eenheden, ...i.keuze].flatMap((q) => rollenVan(vast(q)));
  for (const q of tekort(l, komt))
    for (let k = 0; k < q.n; k++) {
      const v = voorstel({ ...s, eenheden: s.eenheden.filter((e) => !i.keuze.includes(e.id)) }, i, r, q.rol)[0];
      if (v) i.keuze.push(v);
    }
  const e = erBij(s, i);
  if (e) {
    roep(s, e, wie, `Begrepen, wij schalen op naar ${naam.toLowerCase()}.`);
    zend(s, e, { tekst: 'Dank je, wij wachten op de versterking.', af: true, incident: i.id }, 3);
  }
}
export function gripOp(s: Spel, i: Incident, x: number, wie: string): void {
  if (i.status !== 'open' || !(x in GRIP) || x <= (i.grip ?? 0)) return;
  i.grip = x;
  noteer(s, i, wieNr(wie), `GRIP ${x} afgekondigd`);
  beantwoord(s, i, 'grip', x);
  const z = s.zaken[i.zaak];
  if (z.groot?.grip !== undefined || z.breed?.trap) {
    const l = GRIPROL.filter((q) => kanRol([q])).map((q) => ({ rol: [q], n: 1 }));
    z.extra.push(...l);
    for (const q of tekort(
      l,
      [...i.eenheden, ...i.keuze].flatMap((y) => rollenVan(vast(y))),
    )) {
      const v = s.eenheden.find((e) => heeftRol(vast(e.id), q.rol) && vrij(e));
      if (v) i.keuze.push(v.id);
    }
    i.compleet = i.klaarOp = undefined;
  }
  const e = erBij(s, i);
  if (e) {
    roep(s, e, wie, `GRIP ${x} is afgekondigd.`);
    zend(s, e, { tekst: 'Begrepen, wij starten het overleg.', af: true, incident: i.id }, 3);
  }
}

/* ---------- Omgeving waarschuwen ---------- */
/** Burgernet vraagt buurtbewoners uit te kijken, NL-Alert waarschuwt iedereen in de buurt. */
export function waarschuw(s: Spel, i: Incident, soort: 'burgernet' | 'nl', wie: string): void {
  if (i.status !== 'open' || !i.plek) return;
  const z = s.zaken[i.zaak],
    waar = plek(i.plek);
  if (soort === 'nl') {
    if (i.alert !== undefined) return;
    i.alert = s.tijd;
    noteer(
      s,
      i,
      wieNr(wie),
      `NL-Alert verstuurd: ${waar.straat} in ${waar.plaats}, ${ALERTADVIES[z.breed?.advies ?? 'rook'].tekst}`,
    );
    beantwoord(s, i, 'alert');
    return;
  }
  if (z.burgernet) return;
  const g = s.gesprekken.filter((x) => x.zaak === i.zaak && !x.extern).flatMap((x) => x.gevraagd),
    weet = g.includes('signalement') || g.includes('voertuig');
  z.burgernet = { t: s.tijd, op: s.tijd + tussen(s, 70, 230), weet };
  noteer(s, i, wieNr(wie), `Burgernet gestart in ${waar.plaats}${weet ? ', met signalement' : ', zonder signalement'}`);
}
export function burgerhulp(s: Spel, i: Incident, wie: string): void {
  const z = s.zaken[i.zaak];
  if (i.status !== 'open' || !i.plek || z.aed) return;
  z.aed = { op: s.tijd + tussen(s, 110, 260) };
  noteer(s, i, wieNr(wie), 'Burgerhulpverleners met AED opgeroepen');
}
export function stapOmgeving(s: Spel, i: Incident, z: Zaak, m: Melding, goed: boolean): void {
  const b = z.burgernet;
  if (b && !b.uit && s.tijd >= b.op) {
    const raak = goed && burgertip(m) && b.weet && kans(s) < 0.75;
    b.uit = raak ? 'tip' : 'niets';
    const l = adressen().filter((p) => i.plek && p.id !== i.plek && afstandM(p.ll, plek(i.plek).ll) < 3500),
      p = l[Math.floor(kans(s) * l.length)];
    noteer(
      s,
      i,
      'SYS',
      raak
        ? `Tip via Burgernet: gezien bij ${p ? `de ${p.straat} in ${p.plaats}` : 'het park om de hoek'}`
        : 'Burgernet leverde geen bruikbare tips op',
    );
    if (raak && i.klaarOp !== undefined) i.klaarOp = s.tijd + (i.klaarOp - s.tijd) * 0.5;
    const e = raak ? erBij(s, i) : undefined;
    if (e)
      zend(
        s,
        e,
        { tekst: 'Wij horen de tip van Burgernet. Een collega rijdt er nu heen.', af: true, incident: i.id },
        2,
      );
  }
  if (z.aed && !z.aed.er && s.tijd >= z.aed.op) {
    z.aed.er = true;
    noteer(
      s,
      i,
      'SYS',
      goed && wortel(m) === 'reanimatie'
        ? 'Burgerhulpverlener met AED is er en neemt de reanimatie over'
        : 'Burgerhulpverlener is er, maar een AED is niet nodig',
    );
  }
}

/* ---------- Verzamelplek ---------- */
/** Eenheden wachten hier tot jij ze laat doorrijden, bijvoorbeeld omdat het nog niet veilig is. */
export function verzamel(s: Spel, r: Routes, i: Incident, wie: string): void {
  if (i.status !== 'open' || !i.plek || i.ugs || plek(i.plek).aard === 'zee') return;
  const hier = plek(i.plek),
    l = adressen()
      .filter((p) => p.id !== hier.id && !/^[AN]\d/.test(p.straat))
      .map((p) => ({ p, d: afstandM(p.ll, hier.ll) }))
      .sort((a, b) => a.d - b.d),
    p = (l.find((x) => x.d > 350) ?? l[0])?.p;
  if (!p) return;
  i.ugs = p.id;
  noteer(s, i, wieNr(wie), `Verzamelplek: ${p.straat} in ${p.plaats}`);
  for (const e of i.eenheden.map((x) => eenheid(s, x)))
    if (e.status === 'AR' && vast(e.id).dienst !== 'po' && !rechtuit(vast(e.id))) {
      vertrek(s, r, e, p.id, i.prio ?? 2);
      zend(s, e, { tekst: `Begrepen, wij wachten bij de ${p.straat}.`, af: true, incident: i.id }, 2);
    }
}
export function doorrijden(s: Spel, r: Routes, i: Incident, wie: string): void {
  if (!i.ugs || !i.plek) return;
  noteer(s, i, wieNr(wie), 'Het is veilig, eenheden rijden door');
  for (const e of i.eenheden.map((x) => eenheid(s, x)))
    if (e.status === 'UG' || (e.status === 'AR' && e.rit?.naar === i.ugs)) {
      e.status = 'AR';
      vertrek(s, r, e, i.plek, i.prio ?? 2);
      if (e.rit!.duur < 5) e.rit!.duur = 5;
    }
  i.ugs = undefined;
}
/** Waar een eenheid heen rijdt. De politie gaat altijd door, want die maakt het veilig. */
export const doelVan = (i: Incident, e: Eenheid): string => (i.ugs && vast(e.id).dienst !== 'po' ? i.ugs : i.plek!);

/* ---------- Geleende voertuigen van een oude dienst ---------- */
/** Lenen kan niet meer. Wie in een oude dienst nog een voertuig leende, maakt daar de melding gewoon mee af. */
const geleend = (s: Spel): Vast[] => s.kamer?.eenheden.filter((v) => v.leen && !v.weg) ?? [];
/** Wie klaar is met helpen en weer thuis staat, hoort er niet meer bij. */
export function leenWeg(s: Spel): void {
  const k = s.kamer;
  if (!k) return;
  for (const v of geleend(s)) {
    const e = eenheid(s, v.id);
    if (
      !e ||
      e.rit ||
      e.incident ||
      e.pat ||
      !vrij(e) ||
      e.plek !== v.thuis ||
      (!e.geweest && s.incidenten.some((i) => i.status === 'open' && i.keuze.includes(v.id)))
    )
      continue;
    e.status = 'BD';
    e.sa = undefined;
    for (const i of s.incidenten) i.keuze = i.keuze.filter((x) => x !== v.id);
    s.kamer = { ...s.kamer!, eenheden: s.kamer!.eenheden.map((x) => (x.id === v.id ? { ...x, weg: true } : x)) };
    gebruik(s.kamer);
  }
}

/* ---------- Surveillance ---------- */
export const SURVROLLEN: Rol[] = ['NH', 'VK', 'HG'];
/** Rijdt rondjes door de buurt waar hij begon. Zo is hij vaak eerder ter plaatse. */
export function surveilleer(s: Spel, r: Routes): void {
  for (const e of s.eenheden) {
    if (!e.surv || e.voorpost || e.rit || e.incident || !vrij(e) || s.tijd < (e.survOp ?? 0)) continue;
    const ronde = e.ronde ? s.rondes?.find((x) => x.id === e.ronde) : undefined,
      langs = ronde ? haltes(ronde) : [];
    if (langs.length) {
      // Na een melding gaat hij verder waar hij was gebleven.
      let n = (e.rondeNr ?? 0) % langs.length;
      if (langs[n] === e.plek) n = (n + 1) % langs.length;
      e.rondeNr = n;
      e.status = 'VR';
      vertrek(s, r, e, langs[n], 3);
      e.rit!.duur *= 1.3;
      e.survOp = s.tijd + e.rit!.duur + tussen(s, 5, 20);
      continue;
    }
    if (e.ronde) {
      e.ronde = undefined;
      e.rondeNr = undefined;
    }
    const basis = plek(e.surv).ll,
      l = adressen().filter((p) => p.id !== e.plek && afstandM(p.ll, basis) < 3200 && !/^[AN]\d/.test(p.straat));
    if (!l.length) {
      e.surv = undefined;
      e.ronde = undefined;
      e.rondeNr = undefined;
      continue;
    }
    const p = l[Math.floor(kans(s) * l.length)];
    e.status = 'VR';
    vertrek(s, r, e, p.id, 3);
    e.rit!.duur *= 1.5;
    e.survOp = s.tijd + e.rit!.duur + tussen(s, 40, 160);
  }
}

/* ---------- Achtervolging ---------- */
export interface Jacht {
  id: string;
  incident: string;
  auto: string;
  kenteken: string;
  ll: LL;
  hoek: number;
  van: string;
  naar: string;
  /** waar hij daarna heen gaat; dat weet de speler niet */ straks?: string;
  rit: Rit;
  geweest: string[];
  keer: number;
  begon: number;
  /** wacht nog op zijn eerste weg */ wacht?: true;
  snel: number;
  /** een eenheid vroeg of doorgaan nog verantwoord is */ gevraagd?: true;
  uit?: { hoe: 'gepakt' | 'crash' | 'weg' | 'gestaakt'; t: number };
}
const AUTO = [
    'Zwarte Audi',
    'Grijze Volkswagen Golf',
    'Witte bestelbus',
    'Donkerblauwe BMW',
    'Rode Seat',
    'Zwarte Mercedes',
  ],
  LETTERS = 'BDFGHJKLNPRSTVXZ';
const letter = (s: Spel): string => LETTERS[Math.floor(kans(s) * LETTERS.length)];
export const jaagt = (s: Spel, i: Incident): Jacht | undefined => s.jachten?.find((j) => j.incident === i.id && !j.uit);
const volgers = (s: Spel, i: Incident): Eenheid[] =>
  [...new Set(i.eenheden)]
    .map((x) => eenheid(s, x))
    .filter((e) => e.status === 'AV' && e.incident === i.id && ['NH', 'VK'].includes(vast(e.id).rol));
/** De politiehelikopter boven de vluchtauto. Zolang die er is, raken ze hem niet kwijt. */
const boven = (s: Spel, i: Incident): Eenheid | undefined =>
  i.eenheden
    .map((x) => eenheid(s, x))
    .find((e) => e.incident === i.id && vast(e.id).rol === 'HEP' && ['AV', 'TP'].includes(e.status));
/** Waarom doorgaan gevaarlijk is, zoals de speler het op dat moment kan weten. Leeg als er weinig aan de hand is. */
export function gevaarBij(s: Spel, i: Incident, j: Jacht): string[] {
  const w = s.weer?.soort;
  return [
    w === 'glad' ? 'de weg is glad' : w === 'mist' ? 'er is mist' : w === 'storm' ? 'het stormt' : '',
    j.snel >= 110 ? `hij rijdt ${j.snel} kilometer per uur` : '',
    s.tijd - j.begon >= 300 ? 'de achtervolging duurt al lang' : '',
    volgers(s, i).length <= 1 && s.tijd - j.begon >= 120 ? 'er is maar één eenheid bij' : '',
  ].filter(Boolean);
}
/** Waar de vluchter hierna heen gaat: een straat in de buurt, liefst rechtdoor. Hij keert alleen om als het niet anders kan. */
function kiesNaar(s: Spel, j: Jacht, vanaf: string, geweest: string[]): string {
  const hier = plek(vanaf),
    vorige = plek(j.van === vanaf ? vanaf : j.van).ll,
    kant = (ll: LL): number => {
      const k = Math.cos((hier.ll[1] * Math.PI) / 180),
        a = [(hier.ll[0] - vorige[0]) * k, hier.ll[1] - vorige[1]],
        b = [(ll[0] - hier.ll[0]) * k, ll[1] - hier.ll[1]],
        n = Math.hypot(...a) * Math.hypot(...b);
      return n ? (a[0] * b[0] + a[1] * b[1]) / n : 1;
    },
    dichtbij = adressen()
      .filter((p) => p.id !== hier.id)
      .map((p) => ({ p, d: afstandM(p.ll, hier.ll) }))
      .sort((a, b) => a.d - b.d),
    nieuw = dichtbij.filter((x) => x.d > 500 && !geweest.slice(-4).includes(x.p.id)).slice(0, 7),
    // Alleen uit wat dichtbij is; anders rijdt hij in een dunbevolkt gebied steeds verder weg.
    vooruit = nieuw.filter((x) => kant(x.p.ll) > -0.4),
    l = vooruit.length ? vooruit : nieuw.length ? nieuw : dichtbij.filter((x) => x.d > 0).slice(0, 7);
  return (l[Math.floor(kans(s) * l.length)]?.p ?? hier).id;
}
/** Zoveel seconden mag hij stilstaan bij zijn start tot de weg bekend is. */
const WACHTWEG = 10;
function volgende(s: Spel, r: Routes, j: Jacht): void {
  const hier = plek(j.naar),
    p = plek(j.straks && kentPlek(j.straks) && j.straks !== hier.id ? j.straks : kiesNaar(s, j, hier.id, j.geweest)),
    delen = [{ van: hier.id, naar: p.id, a: 0, b: 1 }];
  r(hier.id, p.id);
  j.van = hier.id;
  j.naar = p.id;
  j.geweest = [...j.geweest, hier.id].slice(-8);
  j.rit = {
    delen,
    naar: p.id,
    begon: s.tijd,
    duur: Math.max(35, ritDuur(r, delen, 1, { prio: 1, soort: 'licht' })),
    prio: 1,
    soort: 'licht',
  };
  j.snel = Math.round(opRit(r, j.rit, s.tijd + j.rit.duur / 2).kmu);
  // De weg daarna nu al opvragen, zodat hij straks over straat rijdt en niet dwars door een weiland.
  j.straks = kiesNaar(s, j, p.id, [...j.geweest, p.id]);
  r(p.id, j.straks);
}
/** Een auto rijdt door bij een stopteken. Zonder vrije politie gebeurt er niets. */
export function beginJacht(s: Spel, r: Routes, zid: string): boolean {
  // Een arrestantenbus geeft geen stopteken.
  const l = s.eenheden.filter((e) => vrij(e) && ['NH', 'VK'].includes(vast(e.id).rol) && !isBus(vast(e.id))),
    e = l[Math.floor(kans(s) * l.length)],
    start =
      e &&
      adressen()
        .map((p) => ({ p, d: afstandM(p.ll, e.ll) }))
        .sort((a, b) => a.d - b.d)[0]?.p;
  if (!e || !start) return false;
  const z = s.zaken[zid],
    auto = AUTO[Math.floor(kans(s) * AUTO.length)],
    kenteken = `${letter(s)}${letter(s)}-${100 + Math.floor(kans(s) * 899)}-${letter(s)}`;
  z.waar = { plek: start.id, naam: e.id };
  const i = nieuwIncident(s, zid, e.id, e.id, { plek: start.id, soort: 'achtervolging', prio: 1 }, false);
  i.alarm = s.tijd;
  i.ingezet.push(e.id);
  i.eenheden.push(e.id);
  e.incident = i.id;
  e.status = 'AV';
  e.rit = undefined;
  e.tot = undefined;
  e.plek = start.id;
  e.sa = undefined;
  const j: Jacht = {
    id: zid,
    incident: i.id,
    auto,
    kenteken,
    ll: start.ll,
    hoek: 0,
    van: start.id,
    naar: start.id,
    rit: { delen: [], naar: start.id, begon: 0, duur: 0 },
    geweest: [],
    keer: 0,
    begon: s.tijd,
    snel: 100,
  };
  volgende(s, r, j);
  i.plek = j.naar;
  (s.jachten ??= []).push(j);
  if (s.weer?.soort === 'glad' || s.weer?.soort === 'mist' || s.weer?.soort === 'storm') {
    noteer(
      s,
      i,
      'SYS',
      'Verhoogd achtervolgingsrisico door weersomstandigheden. Beoordeel of voortzetten verantwoord is.',
    );
  }
  noteer(s, i, e.id, `${auto}, kenteken ${kenteken}, rijdt door na een stopteken`);
  zend(
    s,
    e,
    {
      tekst: `Meldkamer, wij hebben een achtervolging! Een ${auto[0].toLowerCase()}${auto.slice(1)}, kenteken ${kenteken}, negeert ons stopteken. Hij gaat vanaf de ${start.straat} richting ${plekNaam(j.naar)}.`,
      vraag: true,
      incident: i.id,
    },
    1,
  );
  return true;
}
function einde(s: Spel, r: Routes, j: Jacht, i: Incident, hoe: NonNullable<Jacht['uit']>['hoe']): void {
  const z = s.zaken[i.zaak],
    l = [...new Set(i.eenheden)].map((x) => eenheid(s, x)).filter((e) => e.incident === i.id),
    bij = l.filter((e) => (e.status === 'AV' || e.status === 'TP') && ['NH', 'VK'].includes(vast(e.id).rol)),
    e = bij[0];
  j.uit = { hoe, t: s.tijd };
  const gevaar = hoe === 'gestaakt' || hoe === 'crash' ? gevaarBij(s, i, j) : [];
  z.jacht = { hoe, duur: s.tijd - j.begon, n: bij.length, ...(gevaar.length ? { gevaar } : {}) };
  const p = plek(j.naar);
  if (hoe === 'weg' || hoe === 'gestaakt') {
    if (e)
      zend(
        s,
        e,
        {
          tekst:
            hoe === 'weg'
              ? `Wij zijn hem kwijt bij de ${p.straat}. Het kenteken staat genoteerd.`
              : 'Begrepen, wij stoppen met de achtervolging.',
          af: true,
          incident: i.id,
        },
        1,
      );
    for (const x of l) {
      if (x.status === 'AV') {
        x.plek = j.van;
      }
      los(s, r, i, x);
    }
    i.status = 'afgehandeld';
    noteer(
      s,
      i,
      'SYS',
      hoe === 'weg' ? 'De verdachte is ontkomen, klaar om te sluiten' : 'Achtervolging gestaakt, klaar om te sluiten',
    );
    return;
  }
  i.plek = p.id;
  z.waar = { plek: p.id, naam: i.melder };
  for (const x of bij) {
    x.status = 'TP';
    x.rit = undefined;
    x.plek = p.id;
    x.ll = p.ll;
    i.terplaatse[x.id] ??= s.tijd;
  }
  if (hoe === 'crash' && !z.extra.some((x) => x.rol.includes('AMB'))) z.extra.push({ rol: ['AMB'], n: 1 });
  for (const x of l) if (x.status === 'AV' && !bij.includes(x)) los(s, r, i, x);
  i.laatsteVraag = s.tijd - 190;
  if (e)
    zend(
      s,
      e,
      {
        tekst:
          hoe === 'crash'
            ? `Hij is gecrasht op de ${p.straat} in ${p.plaats}. Verdachte is aangehouden en gewond. Graag een ambulance.`
            : `Voertuig staat stil op de ${p.straat} in ${p.plaats}. Eén aanhouding.`,
        vraag: hoe === 'crash',
        incident: i.id,
        ...(hoe === 'crash' ? { rol: ['AMB'] as Rol[] } : {}),
      },
      1,
    );
  noteer(
    s,
    i,
    'SYS',
    hoe === 'crash'
      ? 'Vluchtauto gecrasht, verdachte aangehouden'
      : 'Vluchtauto tot stilstand gebracht, verdachte aangehouden',
  );
}
export function staak(s: Spel, r: Routes, i: Incident, wie: string): void {
  const j = jaagt(s, i),
    e = volgers(s, i)[0];
  if (!j) return;
  for (const p of s.porto) if (p.incident === i.id && p.soort === 'jacht') p.antwoord ??= s.tijd;
  if (e) roep(s, e, wie, 'Het wordt te gevaarlijk. Staak de achtervolging.');
  einde(s, r, j, i, 'gestaakt');
}
export function stapJacht(s: Spel, r: Routes): void {
  if (!s.jachten?.length) return;
  s.jachten = s.jachten.filter((j) => !j.uit || s.tijd - j.uit.t < 90);
  for (const j of s.jachten) {
    if (j.uit) continue;
    const i = s.incidenten.find((x) => x.id === j.incident);
    if (!i || i.status !== 'open') {
      if (i) {
        for (const e of volgers(s, i)) los(s, r, i, e);
      }
      j.uit = { hoe: 'gestaakt', t: s.tijd };
      continue;
    }
    // De eerste weg is nog onderweg van de server. Zo lang staat hij stil.
    if (!j.keer && s.tijd - j.begon < WACHTWEG && j.rit.delen.some((d) => !r(d.van, d.naar))) {
      j.rit.begon = s.tijd;
      j.wacht = true;
    } else if (j.wacht) {
      delete j.wacht;
      j.rit.duur = Math.max(35, ritDuur(r, j.rit.delen, 1, { prio: 1, soort: 'licht' }));
    }
    const p = opRit(r, j.rit, s.tijd);
    j.ll = p.ll;
    j.hoek = p.hoek;
    j.snel = Math.max(0, Math.round(p.kmu));
    for (const e of i.eenheden.map((x) => eenheid(s, x))) {
      if (e.status !== 'AR' || e.incident !== i.id || !['NH', 'VK'].includes(vast(e.id).rol)) continue;
      if (e.rit && (e.rit.naar !== j.naar || e.rit.prio !== 1)) vertrek(s, r, e, j.naar, 1);
      if (afstandM(e.ll, j.ll) < 380) {
        e.status = 'AV';
        e.rit = undefined;
        e.plek = j.van;
        zend(
          s,
          e,
          {
            tekst: `Meldkamer, ${e.id} heeft het vluchtende voertuig in beeld en sluit aan bij de achtervolging.`,
            af: true,
            incident: i.id,
          },
          1,
        );
      }
    }
    for (const e of i.eenheden.map((x) => eenheid(s, x))) {
      if (e.status !== 'AR' || e.incident !== i.id || vast(e.id).rol !== 'HEP') continue;
      if (e.rit && e.rit.naar !== j.naar) vertrek(s, r, e, j.naar, 1);
      if (afstandM(e.ll, j.ll) < 2500) {
        e.status = 'AV';
        e.rit = undefined;
        zend(
          s,
          e,
          { tekst: `Meldkamer, ${e.id} hangt boven de vluchtauto. Wij houden hem in beeld.`, af: true, incident: i.id },
          1,
        );
      }
    }
    const lucht = boven(s, i);
    if (lucht) {
      lucht.status = 'AV';
      lucht.ll = j.ll;
      lucht.hoek = j.hoek;
      lucht.plek = j.van;
    }
    const l = volgers(s, i);
    // Wordt het gevaarlijk, dan vraagt de voorste eenheid één keer wat de meldkamer wil.
    if (!j.gevraagd && l[0] && s.tijd - j.begon > 45) {
      const gevaar = gevaarBij(s, i, j);
      if (gevaar.length) {
        j.gevraagd = true;
        const tekst = gevaar.join(' en ');
        zend(
          s,
          l[0],
          {
            tekst: `Meldkamer, ${tekst}. Gaan wij door of stoppen wij?`,
            vraag: true,
            soort: 'jacht',
            urgent: true,
            incident: i.id,
          },
          1,
        );
      }
    }
    for (const [n, e] of l.entries()) {
      const q = opRit(r, j.rit, Math.max(j.rit.begon, s.tijd - 1.6 * (n + 1)));
      e.ll = q.ll;
      e.hoek = q.hoek;
      e.plek = j.van;
    }
    if (s.tijd < j.rit.begon + j.rit.duur) continue;
    j.keer++;
    const klaar = i.eenheden
        .map((x) => eenheid(s, x))
        .filter((e) => e.status === 'TP' && e.plek === j.naar && ['NH', 'VK'].includes(vast(e.id).rol)),
      kan = kans(s);
    if (!l.length && !klaar.length && (!lucht || j.keer >= 16)) {
      einde(s, r, j, i, 'weg');
      continue;
    }
    // Van boven zien ze waar hij heen gaat. De auto's op de grond kunnen hem dan eerder klemrijden.
    const pak = Math.min(
        0.95,
        klaar.length ? 0.85 : !l.length ? 0 : (l.length >= 3 ? 0.5 : l.length === 2 ? 0.2 : 0.05) + (lucht ? 0.25 : 0),
      ),
      crash =
        s.weer?.soort === 'glad'
          ? 0.12
          : s.weer?.soort === 'mist' || s.weer?.soort === 'storm'
            ? 0.09
            : s.weer?.soort === 'regen'
              ? 0.07
              : 0.05,
      weg = !lucht && l.length <= 1 && j.keer > 5 ? 0.3 : 0;
    if (kan < pak || j.keer >= 16) {
      einde(s, r, j, i, 'gepakt');
      continue;
    }
    if (kan < pak + crash) {
      einde(s, r, j, i, 'crash');
      continue;
    }
    if (kan > 1 - weg) {
      einde(s, r, j, i, 'weg');
      continue;
    }
    for (const e of klaar) {
      e.status = 'AV';
    }
    volgende(s, r, j);
    i.plek = j.naar;
    const n = plek(j.naar),
      wie = l[0] ?? klaar[0];
    if (klaar.length)
      zend(s, klaar[0], { tekst: 'Hij glipte langs ons. Wij gaan erachteraan.', af: true, incident: i.id }, 1);
    else if (wie)
      zend(
        s,
        wie,
        {
          tekst: `Hij rijdt nu op de ${plek(j.van).straat}, richting ${n.straat} in ${n.plaats}. Snelheid wisselt met het wegverloop. We zijn met ${volgers(s, i).length} politie-eenheden aangesloten.`,
          af: true,
          incident: i.id,
        },
        1,
      );
  }
}
