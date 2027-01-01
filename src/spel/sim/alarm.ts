/** Alarmeren, en eenheden die hierna een volgende melding krijgen. */
import { wachtRest } from './vervoer';
import { stofMaal } from '../stof';
import { heeftRol, type Soortig, zelfdeWerk } from '../uitvoering';
import { steunMaal } from '../steun';
import { rollenVan } from '../meenemen';
import { kanHeen, uitrukNaar } from '../vak';
import { rijMaal } from '../bijzonder';
import { EXTERN, externBij } from '../zorg';
import { droneSchat } from '../drone';
import { waterMaal } from '../water';
import { DIENST, DIENSTEN, type Eenheid, type Spraak, vast, rechtuit } from '../eenheden';
import { plek, plekNaam } from '../gebied';
import { korter } from '../les';
import { groepVan } from '../groep';
import { type Nodig, type Melding, soort } from '../meldingen';
import { type Prio, ritSec, type Routes, schatRit, vertrekMaal, wagensoort } from '../route';
import { hooguit } from '../regels';
import { handenMaal, helpers, hulpMaal } from './meehelpen';
import { eenheid, EERST, id, kans, noteer, takenVan, tussen, wieNr, zaakVan } from './basis';
import { goedePlek, laterVan, mag, magHeen, nodigNu, NOGNODIG, schatting, tekort, vrij } from './kiezen';
import { bureauVoor } from './cel';
import { overMaal, behandel, helpRest, isRit, patienten, roodMaal, stabielMaal, ziekenhuisKeuzes } from './patient';
import { roep, zend } from './porto';
import type { Incident, Run, Spel, Taak, Zaak } from './types';
import { alvast } from './alvast';
import { CELROL, pakAantal, neemtMee } from './verdachte';

export function run(s: Spel, t: Taak, wie: string, hoe: Run['hoe'], goed: boolean): void {
  t.runs.push({ t: s.tijd, op: s.tijd + tussen(s, 2, 7), wie: wieNr(wie), hoe, goed });
}

/** De meldingen die deze eenheid hierna krijgt. Wat intussen dicht is, telt niet meer. */
export const hierna = (s: Spel, e: Eenheid): Incident[] =>
  (e.hierna ?? []).flatMap((q) => {
    const i = s.incidenten.find((x) => x.id === q.i);
    return i?.status === 'open' && i.id !== e.incident ? [i] : [];
  });

/** Eenheden die al voor dit incident klaarstaan, maar eerst hun melding afmaken. */
export const wachtOp = (s: Spel, i: Incident): Eenheid[] => s.eenheden.filter((e) => hierna(s, e).includes(i));

export const kanHierna = (i: Incident, e: Eenheid): boolean =>
  i.status === 'open' &&
  !!i.plek &&
  e.incident !== i.id &&
  !vrij(e) &&
  e.status !== 'BD' &&
  kanHeen(vast(e.id), i.plek);

const HIERNA = 3;

/** Rijtijd tussen twee plaatsen, over de weg als die route bekend is en anders geschat. */
const rijSec = (s: Spel, van: string, naar: string, prio: Prio, v: Soortig, r?: Routes): number => {
  if (van === naar) return 0;
  const w = { prio, soort: wagensoort(v) },
    rt = r?.(van, naar);
  return (rt ? ritSec(rt, w) : schatRit(plek(van).ll, plek(naar).ll, w)) * rijMaal(s, v);
};

/** Hoe lang het nog duurt tot de instantie er is waar de eenheden op wachten. Vroegen ze er nog niet om, dan telt het niet mee: dat zou het verklappen. */
function wachtBuiten(s: Spel, z: Zaak, m: Melding): number {
  return Math.max(
    0,
    ...externBij(m).map((x) => {
      const e = z.extern[x];
      if (!e || e.er !== undefined || e.op) return 0;
      if (e.komt !== undefined) return e.komt - s.tijd;
      const [a, b] = EXTERN[x].min;
      return e.gevraagd !== undefined ? ((a + b) / 2 + 1) * 60 : 0;
    }),
  );
}
/** Hoe lang een melding duurt die een eenheid hierna krijgt, en waar hij dan is. Een patiënt of verdachte wegbrengen telt mee. */
function duurVan(s: Spel, e: Eenheid, i: Incident, na: number): { sec: number; plek: string } {
  const { z, m, w } = zaakVan(s, i.zaak),
    rol = vast(e.id).rol,
    prio = i.prio ?? 2,
    hier = i.plek!,
    weg = (tot: number, naar: string, daar: number) => ({
      sec: tot + rijSec(s, hier, naar, prio, vast(e.id)) + daar,
      plek: naar,
    });
  if (!goedePlek(i, w) || m.geen || m.buiten) return { sec: hooguit(m.duur), plek: hier };
  const op = Math.max(0, Math.max(i.rit?.op ?? 0, z.op ?? 0) - 60 - s.tijd - na);
  if (m.cel) return w.naar ? weg(Math.max(op, 150), w.naar, 120) : { sec: hooguit(m.duur), plek: hier };
  if (['AMB', 'ZA'].includes(rol)) {
    if (m.rit) return w.naar ? weg(Math.max(op, 180), w.naar, 300) : { sec: hooguit(m.duur), plek: hier };
    const p = patienten(s, z.id).find((x) => x.status === 'plaats' && x.mee && (!x.eenheid || x.eenheid === e.id)),
      k = p && (p.naar?.plek ?? ziekenhuisKeuzes(s, p)[0]?.plek.id);
    if (p && k)
      return weg(
        50 + behandel(p.kleur) * stabielMaal(s, z.id) * roodMaal(vast(e.id), p),
        k,
        (p.kleur === 1 ? 420 : 540) * overMaal(e, k),
      );
  }
  if (m.verdacht && CELROL.includes(rol)) {
    const b = bureauVoor(s, plek(hier).ll).kies;
    if (b) return weg(hooguit(m.duur), b.id, 120);
  }
  return { sec: hooguit(m.duur), plek: hier };
}

/** Hoe lang een eenheid nog bezig is als je hem een volgende melding geeft, en waar hij dan vrijkomt. Niets als dat nog niet te zeggen is. */
function nogBezig(s: Spel, e: Eenheid, bekend?: Routes): { sec: number; plek: string } | null {
  const rest = e.rit ? Math.max(0, e.rit.begon + e.rit.duur - s.tijd) : 0,
    tot = e.tot !== undefined ? Math.max(0, e.tot - s.tijd) : undefined,
    eind = e.rit?.naar ?? e.plek,
    v = vast(e.id);
  if (e.wacht) return { sec: wachtRest(s, e) + 60, plek: e.plek };
  if (e.status === 'AZ' || e.status === 'OV') return { sec: Math.min(tot ?? 100, 100), plek: e.plek };
  if (e.status === 'VV') return { sec: rest + 120, plek: eind };
  if (e.status === 'NZ') {
    const p = s.patienten.find((x) => x.id === e.pat);
    return { sec: rest + (p && !isRit(s, p) ? 324 * overMaal(v, eind) : 300), plek: eind };
  }
  const i = s.incidenten.find((x) => x.id === e.incident);
  if (!i?.plek) return null;
  const { z, m, w } = zaakVan(s, i.zaak),
    prio = i.prio ?? 2,
    heen =
      e.status === 'AL'
        ? (tot ?? uitrukNaar(v, i.plek) * vertrekMaal(prio) + (e.bakTijd ?? 0) + 5) +
          rijSec(s, e.plek, i.plek, prio, v, bekend)
        : rest;
  if (e.status === 'TP' && tot !== undefined) return { sec: tot, plek: i.plek }; // Onderweg weet nog niemand dat het adres niet klopt of dat er niets aan de hand is, dus dat verklapt de schatting niet.
  if (!goedePlek(i, w)) return e.status === 'TP' ? null : { sec: heen + hooguit(m.duur), plek: i.plek };
  if (m.geen || m.buiten)
    return { sec: heen + (e.status === 'TP' ? 300 : Math.max(300, hooguit(m.duur))), plek: i.plek };
  const weg = (na: number, naar: string, daar: number) => ({
      sec: heen + na + rijSec(s, i.plek!, naar, prio, v) + daar,
      plek: naar,
    }),
    op = Math.max(0, Math.max(i.rit?.op ?? 0, z.op ?? 0) - 60 - s.tijd - heen);
  if (m.cel)
    return w.naar
      ? weg(Math.max(op, 150 - (z.boef?.sinds !== undefined ? s.tijd - z.boef.sinds : 0)), w.naar, 120)
      : null;
  // Een ambulance gaat met zijn patiënt mee, of met een patiënt die nog op vervoer wacht.
  if (['AMB', 'ZA'].includes(v.rol)) {
    const l = patienten(s, z.id).filter((x) => x.status === 'plaats' && (x.mee || m.rit)),
      p = l.find((x) => x.eenheid === e.id) ?? l.find((x) => !x.eenheid),
      sinds = p?.eenheid === e.id && p.sinds !== undefined ? s.tijd - p.sinds : 0;
    if (p && m.rit) return w.naar ? weg(Math.max(op, 180 - sinds), w.naar, 300) : null;
    if (p) {
      const k = p.naar?.plek ?? ziekenhuisKeuzes(s, p)[0]?.plek.id;
      if (!k) return null;
      return weg(
        p.klaar !== undefined
          ? Math.max(0, p.klaar - s.tijd)
          : Math.max(0, 50 - sinds) + behandel(p.kleur) * stabielMaal(s, z.id) * roodMaal(v, p),
        k,
        (p.kleur === 1 ? 420 : 540) * 0.6 * overMaal(v, k),
      );
    }
  }
  const a = alvast(s, i, z, m);
  if (a?.vrij.includes(e)) return { sec: Math.max(0, a.op - s.tijd), plek: i.plek };
  // Wie er al is, wacht op de anderen die nog komen, en tot de laatste patiënt weg is.
  const komt = (x: Eenheid): number =>
      x.status === 'AR' && x.rit
        ? Math.max(0, x.rit.begon + x.rit.duur - s.tijd)
        : x.status === 'AL'
          ? uitrukNaar(vast(x.id), i.plek!) * vertrekMaal(prio) +
            (x.bakTijd ?? 0) +
            rijSec(s, x.plek, i.plek!, prio, vast(x.id))
          : 0,
    mee = i.eenheden.map((x) => eenheid(s, x)).sort((x, y) => komt(x) - komt(y)),
    er = z.geweest.flatMap((x) => rollenVan(vast(x)));
  let laatste = heen;
  for (const x of mee) {
    if (!tekort(nodigNu(z), er).length) break;
    er.push(...rollenVan(vast(x.id)));
    laatste = Math.max(heen, komt(x));
  }
  const pat = patienten(s, z.id)
      .filter((x) => x.status === 'plaats' && x.mee)
      .map((p) =>
        p.klaar !== undefined
          ? p.klaar - s.tijd
          : 50 +
            behandel(p.kleur) * stabielMaal(s, z.id) +
            Math.min(...mee.filter((x) => vast(x.id).rol === 'AMB').map(komt), 900),
      ),
    eind0 =
      i.klaarOp !== undefined
        ? i.klaarOp - s.tijd + (z.drone?.stand === 'wacht' ? (m.duur * z.drone.procent) / 100 : 0)
        : laatste +
          hooguit(
            m.duur *
              droneSchat(s, z, m) *
              handenMaal(
                mee.map((x) => vast(x.id)),
                m,
              ) *
              stofMaal(
                m,
                mee.map((x) => vast(x.id)),
              ) *
              waterMaal(
                z,
                m,
                mee.map((x) => vast(x.id)),
              ),
          ) *
            korter(s) *
            steunMaal(
              m,
              mee.map((x) => vast(x.id)),
            ) *
            hulpMaal(
              helpers(
                nodigNu(z),
                mee.map((x) => vast(x.id)),
              ),
            ) +
          (laterVan(z, m) && z.laterGemeld === undefined ? 300 : 0) +
          (m.erger && !z.erger?.uit ? 90 : 0),
    // Wie niet mee hoeft, wordt ter plaatse geholpen. Dat begint zodra de eerste er is.
    help = helpRest(s, z, true) - (mee.some((x) => x.status === 'TP') ? heen : 0),
    ter = Math.max(0, eind0 - heen, i.zonder ? 0 : wachtBuiten(s, z, m) - heen, help, ...pat.map((x) => x - heen));
  if (m.verdacht && neemtMee(v)) {
    const eerst = i.eenheden.filter((x) => neemtMee(vast(x))).indexOf(e.id),
      b = bureauVoor(s, plek(i.plek!).ll).kies;
    if (b && eerst >= 0 && eerst < pakAantal(m, z.hoe) - (z.alvast ?? 0)) return weg(ter, b.id, 120);
  }
  return { sec: heen + ter, plek: i.plek };
}

/**
 * Over hoeveel seconden een bezige eenheid vrij is en bij dit incident kan zijn. Wat al vóór dit incident op zijn lijst staat, telt mee.
 * `bekend` geeft de route van de rit waar hij net voor is gealarmeerd, zodat de tijd niet verspringt als hij vertrekt.
 */
export function verwacht(
  s: Spel,
  e: Eenheid,
  i: Incident,
  r?: Routes,
  bekend: Routes | undefined = r,
): { vrij: number; aan: number } | null {
  // Voor spoed neemt een collega het over van wie staat te wachten.
  const b = !i.plek ? null : e.wacht && i.prio === 1 ? { sec: 60, plek: e.plek } : nogBezig(s, e, bekend);
  if (!b) return null;
  let { sec, plek: waar } = b;
  for (const q of hierna(s, e)) {
    if (q === i) break;
    if (!q.plek) continue;
    sec += 12 + rijSec(s, waar, q.plek, q.prio ?? 2, vast(e.id));
    const d = duurVan(s, e, q, sec);
    sec += d.sec;
    waar = d.plek;
  }
  return { vrij: sec, aan: sec + 12 + rijSec(s, waar, i.plek!, i.prio ?? 2, vast(e.id), r) };
}

/** Over hoeveel seconden een eenheid een nieuwe melding aankan. Niets als hij al een volgende heeft of als het nog niet te zeggen is. */
export function vrijOver(s: Spel, e: Eenheid): number | null {
  if (e.status === 'BD' || hierna(s, e).length) return null;
  return vrij(e) ? 0 : (nogBezig(s, e)?.sec ?? null);
}

/** Een beter idee dan wachten: een andere eenheid die er eerder is dan wie nu klaarstaat. */
export interface Eerder {
  wacht: Eenheid;
  nu: Eenheid;
  /** aankomst van wie nu klaarstaat */ was: number;
  /** aankomst van de andere */ aan: number;
}
/** Zoveel eerder moet een eenheid er zijn om een wissel voor te stellen. Is hij nog bezig, dan is de winst minder zeker. */
const WINST = 120,
  WINSTBEZIG = 420;
export function eerder(s: Spel, i: Incident): Eerder | null {
  if (i.status !== 'open' || !i.plek || !i.prio) return null;
  let beste: Eerder | null = null;
  for (const w of wachtOp(s, i)) {
    const was = verwacht(s, w, i)?.aan;
    if (was === undefined) continue;
    for (const e of s.eenheden) {
      if (
        e === w ||
        !magHeen(s, i, e) ||
        !zelfdeWerk(vast(e.id), vast(w.id)) ||
        e.incident === i.id ||
        hierna(s, e).length
      )
        continue;
      const v = vrij(e),
        aan = v
          ? schatting(e, i.plek, undefined, i.prio, rijMaal(s, vast(e.id)) * 100)
          : kanHierna(i, e)
            ? verwacht(s, e, i)?.aan
            : undefined;
      if (aan === undefined || was - aan < (v ? WINST : WINSTBEZIG)) continue;
      if (!beste || was - aan > beste.was - beste.aan) beste = { wacht: w, nu: e, was, aan };
    }
  }
  return beste;
}
/** Laat een andere eenheid gaan in plaats van wie klaarstond. */
export function wissel(s: Spel, r: Routes, i: Incident | undefined, wie: string): void {
  const b = i && eerder(s, i);
  if (!i || !b || !takenVan(s, wie).includes(groepVan(vast(b.nu.id)))) return;
  const sinds = i.gepland;
  zetHierna(s, i, b.wacht, wie);
  if (!vrij(b.nu)) {
    zetHierna(s, i, b.nu, wie);
    if (sinds !== undefined) i.gepland = sinds;
    return;
  }
  if (sinds !== undefined) i.gepland = sinds;
  const keuze = i.keuze.filter((x) => x !== b.nu.id);
  i.keuze = [b.nu.id];
  alarmeer(s, r, i, wie);
  i.keuze = keuze;
}

/** Een vraag om dit soort eenheid is beantwoord zodra je er een stuurt of alvast klaarzet. */
const aantal = (l: Nodig[]): number => l.reduce((n, x) => n + x.n, 0);
function beantwoord(s: Spel, i: Incident, mee: Eenheid[]): void {
  const rollen = mee.flatMap((e) => rollenVan(vast(e.id)));
  for (const p of s.porto) {
    if (p.incident !== i.id || p.antwoord !== undefined) continue;
    // Vroeg hij om meer tegelijk, dan blijft de vraag staan tot alles er is. Anders weet een collega met een andere dienst van niets.
    if (p.hulp?.length) {
      const rest = tekort(p.hulp, rollen);
      if (!rest.length) p.antwoord = s.tijd;
      else if (aantal(rest) < aantal(p.hulp)) Object.assign(p, { hulp: rest, rol: rest[0].rol });
    } else if (p.rol && mee.some((e) => heeftRol(vast(e.id), p.rol!))) p.antwoord = s.tijd;
  }
  // Wie er nog om wilde vragen, hoeft dat niet meer. Had hij ook iets te vertellen, dan doet hij dat nog wel.
  for (const e of s.eenheden) {
    if (!e.sa) continue;
    const klopt = (q: Spraak): boolean =>
      q.incident === i.id && !!q.rol && mee.some((x) => heeftRol(vast(x.id), q.rol!));
    e.sa = e.sa
      .filter((q) => !(klopt(q) && q.tekst.startsWith(NOGNODIG)))
      .map((q) => {
        if (q.incident !== i.id) return q;
        const rest = tekort(q.hulp ?? [], rollen);
        if (rest.length) return { ...q, hulp: rest, rol: rest[0].rol };
        return klopt(q) ? { ...q, vraag: false, urgent: false, rol: undefined, hulp: undefined } : q;
      });
    if (!e.sa.length) e.sa = undefined;
  }
}

export function zetHierna(s: Spel, i: Incident | undefined, e: Eenheid | undefined, wie: string): void {
  if (!i || !e) return;
  const l = (e.hierna ?? []).filter((q) => hierna(s, e).some((x) => x.id === q.i)),
    al = l.some((q) => q.i === i.id);
  if (al) {
    e.hierna = l.filter((q) => q.i !== i.id);
    if (!wachtOp(s, i).length) delete i.gepland;
    roep(s, e, wie, `De melding ${i.id} hierna vervalt.`);
    zend(s, e, { tekst: 'Begrepen.', af: true }, 3);
    noteer(s, i, 'SYS', `${e.id} komt hierna niet meer`);
    return;
  }
  if (!kanHierna(i, e) || !magHeen(s, i, e) || l.length >= HIERNA) return;
  e.hierna = [...l, { i: i.id, wie }];
  // Is er niemand vrij, dan is dit het beste wat je kunt doen. Het wachten daarna telt niet mee voor je cijfer.
  if (!s.eenheden.some((x) => vrij(x) && zelfdeWerk(vast(x.id), vast(e.id)))) i.gepland ??= s.tijd;
  roep(
    s,
    e,
    wie,
    `Jullie hebben hierna een volgende melding${i.soort ? `: ${soort(i.soort).naam.toLowerCase()}` : ''}, ${plekNaam(i.plek!)}.`,
  );
  e.volgrit = true;
  if ((e.status === 'AZ' || e.status === 'OV') && e.tot) e.tot = Math.min(e.tot, s.tijd + 100);
  zend(
    s,
    e,
    {
      tekst:
        e.wacht && i.prio !== 1
          ? 'Begrepen. Wij staan nog te wachten en rijden door zodra wij klaar zijn.'
          : ['TP', 'AZ', 'OV'].includes(e.status)
            ? 'Begrepen, wij maken het kort en rijden daarna door.'
            : 'Begrepen, daarna rijden wij door.',
      af: true,
    },
    3,
  );
  noteer(s, i, 'SYS', `${e.id} komt zodra hij vrij is`);
  beantwoord(s, i, [e]);
}

/** Wie vrij is en al een volgende melding had, wordt daar meteen voor gealarmeerd. */
export function rijDoor(s: Spel, r: Routes): void {
  for (const e of s.eenheden) {
    if (!e.hierna?.length || !vrij(e) || e.incident) continue;
    const [n] = hierna(s, e),
      wie = e.hierna.find((q) => q.i === n?.id)?.wie ?? EERST;
    e.hierna = e.hierna.filter((q) => q.i !== n?.id && hierna(s, e).some((x) => x.id === q.i));
    if (!e.hierna.length) delete e.hierna;
    if (!n?.plek) continue;
    const keuze = n.keuze.filter((x) => x !== e.id);
    n.keuze = [e.id];
    alarmeer(s, r, n, wie, true);
    n.keuze = keuze;
    if (e.hierna?.length) e.volgrit = true;
  }
}

export function alarmeer(s: Spel, r: Routes, i: Incident | undefined, wie: string, alles = false): void {
  if (!i || !i.plek || !i.prio || i.status !== 'open') return;
  const t = takenVan(s, wie),
    mijn = (x: string): boolean => alles || t.includes(groepVan(vast(x)));
  let mee = i.keuze
    .filter(mijn)
    .map((x) => eenheid(s, x))
    .filter((e) => mag(s, e));
  i.keuze = i.keuze.filter((x) => !mijn(x));
  const niet = mee.filter((e) => !kanHeen(vast(e.id), i.plek!) || !magHeen(s, i, e));
  if (niet.length) noteer(s, i, 'SYS', `${niet.map((e) => e.id).join(', ')}: kan daar niet komen`);
  mee = mee.filter((e) => !niet.includes(e));
  if (!mee.length) return;
  i.alarm ??= s.tijd;
  i.alarmPrio ??= i.prio;
  const nr = i.alarmen.length + 1;
  i.alarmen.push({ nr, t: s.tijd, wie: wieNr(wie), eenheden: mee.map((e) => e.id) });
  for (const e of mee) {
    if (e.status === 'AZ') e.pat = undefined;
    e.incident = i.id;
    e.status = 'AL';
    e.tot = undefined;
    e.volgrit = undefined;
    i.eenheden.push(e.id);
    if (!i.ingezet.includes(e.id)) i.ingezet.push(e.id);
    if (!rechtuit(vast(e.id)) && (e.plek !== i.plek || e.rit))
      r(e.rit ? e.rit.delen[e.rit.delen.length - 1].van : e.plek, i.plek);
    const t: Taak = { id: id(s, 't'), alarm: nr, eenheid: e.id, runs: [] };
    i.taken.push(t);
    run(s, t, wie, 'auto', !s.opties.pager || s.incidenten.length < 3 || kans(s) > 0.05);
  }
  for (const d of DIENSTEN) {
    const l = mee.filter((e) => vast(e.id).dienst === d).map((e) => e.id);
    if (l.length) noteer(s, i, 'SYS', `Alarm ${nr}, ${DIENST[d].toLowerCase()}: ${l.join(', ')}`);
  }
  beantwoord(s, i, mee);
}
