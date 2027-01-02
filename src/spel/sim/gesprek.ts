/** Het gesprek met een beller: antwoorden, ophangen en terugbellen. */
import { afstandM, plek, plekken, plekNaam, ziekenhuizen } from '../gebied';
import { kamerNu } from '../kamer';
import { antwoordNu, antwVan, draaitVanzelf, feitVan, straks as straksZegt } from '../lastig';
import { adresTekst, JA, melding, type Melding, vul, WEETNIET } from '../meldingen';
import { realismeRegels } from '../regels';
import { gewoonweg, GEWOONWEG, NIETBEGREPEN, NIETS, pastBij, vragenUit } from '../praat';
import { vraag, VRAGEN } from '../vragen';
import { patientenBij } from '../zorg';
import { EERST, eenheid, groet, id, kans, klok, logt, noteer, wieNr, zaakVan } from './basis';
import { beller, dubbelVan, GERUST, gemoedVan, lot, nummerVan, toonVan, zegt } from './bellers';
import { beoordeel } from './cijfer';
import { bekendeInfo } from './gehoord';
import { aankomst } from './stap';
import type { Gesprek, Incident, Lijn, Rijd, Spel, Voor, Zaak } from './types';

/** Een beller zonder incident terugbellen. Is er nog niemand geholpen, dan gaat het gesprek gewoon verder. */
export function belAf(s: Spel, g: Gesprek, wie: string): void {
  const { z, m } = zaakVan(s, g.zaak);
  if (s.gesprekken.some((x) => x.zaak === g.zaak && ['belt', 'gesprek', 'wacht'].includes(x.status))) return;
  const open = !z.klaar && !m.geen && !s.incidenten.some((x) => x.zaak === g.zaak),
    nooit = !s.gesprekken.some((x) => x.zaak === g.zaak && x.opgenomen !== undefined);
  const n: Gesprek = {
    id: id(s, 'g'),
    zaak: g.zaak,
    lijn: open ? lijnVan(m) : 'uit',
    soort: open ? 'terug' : 'terugbel',
    begon: open && nooit ? g.begon : s.tijd,
    opgenomen: s.tijd,
    status: 'gesprek',
    door: wie,
    regels: [],
    gevraagd: [...g.gevraagd],
    bezig: false,
    voor: { ...g.voor },
  };
  s.gesprekken.push(n);
  zegt(s, n, 's', `Je belt ${nummerVan(s, g)}`);
  logt(s, wieNr(wie), `Belt ${nummerVan(s, g)}`);
  if (!open) {
    zegt(s, n, 's', 'Er wordt niet opgenomen');
    n.status = 'klaar';
    n.einde = s.tijd;
    return;
  }
  z.terugOp = undefined;
  zegt(s, n, 'j', 'Hallo, met de meldkamer. U belde ons net.');
  zegt(s, n, 'b', `Ja! ${openingVan(s, g)}`);
}

export function ophangen(s: Spel, g: Gesprek): void {
  g.status = 'klaar';
  g.einde = s.tijd;
  g.bezig = false;
  if (g.extern || g.soort === 'terugbel') return;
  const { z, m } = zaakVan(s, g.zaak),
    i = s.incidenten.find((x) => x.zaak === g.zaak);
  if (m.geen) {
    if (!i?.ingezet.length) beoordeel(s, g.zaak);
  } else if (!i && g.soort !== 'dubbel') {
    z.gemist++;
    if (z.gemist === 1) z.terugOp = s.tijd + realismeRegels().terugbel;
    else beoordeel(s, g.zaak);
  }
}

const lijnVan = (m: Melding): Lijn => m.lijn ?? '112';

export function bel(s: Spel, zid: string, sm: Gesprek['soort']): void {
  s.gesprekken.push({
    id: id(s, 'g'),
    zaak: zid,
    lijn: lijnVan(melding(s.zaken[zid].m)),
    soort: sm,
    begon: s.tijd,
    status: 'belt',
    regels: [],
    gevraagd: [],
    bezig: false,
    voor: {},
  });
  if (s.gesprekken.length > 80) {
    const k = s.gesprekken.findIndex((g) => (g.status === 'klaar' || g.status === 'gemist') && s.zaken[g.zaak].klaar);
    if (k >= 0) s.gesprekken.splice(k, 1);
  }
}

/** Plaatsen die passen bij wat de beller tot nu toe zei. Een straatnaam kan in meer plaatsen bestaan. */
export function adresKeuzes(s: Spel, g: Gesprek): { plek: string; nr?: string; tekst: string }[] {
  const info = bekendeInfo(s, g);
  if (g.extern || (!info.has('adres') && !info.has('paal'))) return [];
  const { m, w } = zaakVan(s, g.zaak),
    p = plek(w.plek),
    zeker = p.soort !== 'adres' || info.has('plaats') || /\{plaats\}/.test(m.antw.adres ?? ''),
    nr = m.antw.paal && m.terrein === 'snelweg' && !info.has('paal') ? undefined : w.nr;
  return plekken()
    .filter(
      (x) =>
        (x.soort === 'adres' || x.soort === 'ziekenhuis' || x.id === p.id) &&
        (zeker ? x.id === p.id : x.straat === p.straat),
    )
    .map((x) => ({
      plek: x.id,
      nr,
      tekst: x.soort !== 'adres' ? `${plekNaam(x.id)}, ${nr ?? ''}` : `${adresTekst(x.id, nr)}, ${x.plaats}`,
    }));
}

/** Wat de beller vertelde over een rit: bestemming en tijd. */
/** Het dichtstbijzijnde ziekenhuis met spoedeisende hulp. */
const spoedhuis = (van: string): string | undefined =>
  ziekenhuizen()
    .filter((z) => (kamerNu().bedden[z.id]?.SEH ?? 0) > 0)
    .sort((a, b) => afstandM(a.ll, plek(van).ll) - afstandM(b.ll, plek(van).ll))[0]?.id;

/** Een spoedrit van de huisarts klinkt als vervoer, maar heeft een eigen soort. */
export const spoedKeuze = (s: Spel, g: Gesprek): boolean =>
  !g.extern &&
  g.lijn === 'zorg' &&
  melding(s.zaken[g.zaak].m).soort[0] === 'huisarts' &&
  ['spoed', 'hoelaat', 'waarheen', 'gebeurd'].some((v) => g.gevraagd.includes(v));

export function ritKeuze(s: Spel, g: Gesprek): Rijd | null {
  if (g.extern) return null;
  const { z, m, w } = zaakVan(s, g.zaak),
    soortNu = g.incident ? s.incidenten.find((i) => i.id === g.incident)?.soort : g.voor.soort;
  if (!m.rit && !(g.lijn === 'zorg' && !m.geen && soortNu === 'vervoer')) return null;
  const x: Rijd = {
    ...(g.gevraagd.includes('waarheen') ? { naar: m.rit ? w.naar : spoedhuis(w.plek) } : {}),
    ...(g.gevraagd.includes('hoelaat') ? { op: m.rit ? z.op : g.opgenomen } : {}),
  };
  return x.naar || x.op !== undefined ? x : null;
}

/** Hoe laat iemand klaarstaat, is altijd de afgesproken tijd van deze rit. */
const metTijd = (s: Spel, z: Zaak, m: Melding, t: string): string => {
  const op = klok(s, z.op, false);
  return !m.rit ? t : t.includes('{tijd}') ? t.replace('{tijd}', op) : `${t} Zeg maar ${op}.`;
};
/** Wat de beller zegt op een vaste vraag. Bij `niets` weet je het daarna nog steeds niet. */
export function antwoordOp(s: Spel, g: Gesprek, v: string): { tekst: string; niets?: true } {
  const { z, m, w } = zaakVan(s, g.zaak),
    dub = dubbelVan(g, m),
    b = beller(s, g);
  if (v === 'tel' && !g.extern) return { tekst: `Mijn telefoonnummer is ${nummerVan(s, g)}.` };
  const lastig = dub ? null : antwoordNu(z, m, v);
  if (lastig?.om) verhaalOm(s, g, m);
  if (lastig) return { tekst: vul(lastig.tekst, w, b.naam), ...(lastig.niets ? { niets: true as const } : {}) };
  const bron = dub?.antw ?? antwVan(z, m);
  if (v === 'paal' && m.terrein === 'snelweg' && w.nr && /\d+[,.]\d+/.test(w.nr) && !m.lastig && !dub)
    return { tekst: `Hectometerpaal ${w.nr}.` };
  if (bron[v]) return { tekst: vul(v === 'hoelaat' ? metTijd(s, z, m, bron[v]) : bron[v], w, b.naam) };
  if (v === 'aantal' && patientenBij(m).length === 1) return { tekst: 'Eén persoon.' };
  const lijst = vraag(v)?.groep === 'zeg' ? JA[gemoedVan(g.zaak, m)] : WEETNIET[gemoedVan(g.zaak, m)],
    k = Math.floor(kans(s) * lijst.length);
  return { tekst: lijst[k] };
}

/** Het verhaal van de beller is veranderd: wat je eerder hoorde, moet je opnieuw vragen. */
function verhaalOm(s: Spel, g: Gesprek, m: Melding): void {
  const weg = m.lastig!.draai!.weer;
  for (const x of s.gesprekken)
    if (x.zaak === g.zaak && !x.extern) x.gevraagd = x.gevraagd.filter((v) => !weg.includes(v));
}

/** De beller antwoordt op eigen tekst van de speler. */
export function zegtBeller(s: Spel, g: Gesprek): void {
  g.bezig = false;
  delete g.vraagOp;
  const { z, m, w } = zaakVan(s, g.zaak),
    bron = dubbelVan(g, m)?.antw ?? antwVan(z, m),
    t = g.regels.findLast((r) => r.w === 'j')?.t ?? '',
    een = (l: string[]): string => l[Math.floor(kans(s) * l.length)],
    eigen = gemoedVan(g.zaak, m),
    zeg = (x: string): void => zegt(s, g, 'b', x);
  const gemoed = toonVan(s, g, m);
  let l = vragenUit(t, (v) => v in bron);
  // Een geruststelling verandert de toon, nooit de feiten of urgentie van de melding.
  if (
    (!l.length || l.every((v) => v === 'rustig' || v === 'blijf')) &&
    !g.extern &&
    g.lijn === '112' &&
    /^(?:blijf rustig|probeer rustig te blijven|ik blijf aan de lijn|ik blijf bij u|u bent niet alleen)[.! ]*$/i.test(
      t.trim(),
    )
  ) {
    const eerder = g.regels.some((r) => r.w === 'b' && r.t === GERUST);
    if (eigen === 'paniek' || eigen === 'bang' || eigen === 'verward') {
      zeg(eerder ? 'Ik luister nog steeds. Wat wilt u weten?' : GERUST);
    } else {
      zeg('Begrepen. Ik luister naar u.');
    }
    bekend(s, g, l);
    return;
  }
  const los = l.length ? undefined : gewoonweg(t);
  if (los === 'herhaal') {
    zeg(g.regels.findLast((r) => r.w === 'b' && !NIETS.has(r.t))?.t ?? een(NIETBEGREPEN[gemoed]));
    return;
  }
  if (los) {
    zeg(een(GEWOONWEG[los][gemoed]));
    return;
  }
  if (!l.length) {
    const p = pastBij(
      t,
      Object.entries(bron)
        .filter(([v]) => vraag(v))
        .map(([v, x]) => [v, vul(x, w, beller(s, g).naam)]),
    );
    if (p) l = [p];
  }
  if (!l.length) {
    zeg(een(NIETBEGREPEN[gemoed]));
    return;
  }
  if (m.lastig && g.soort !== 'dubbel') {
    zegtLastig(s, g, l);
    return;
  }
  // Wat hij weet eerst. Van alles wat hij niet weet of alleen beaamt, blijft één zin over.
  const goed = l.filter((v) => bron[v] || v === 'tel'),
    rest = l.filter((v) => !bron[v] && v !== 'tel');
  zeg(
    [
      ...new Set([
        ...goed.map((v) => antwoordOp(s, g, v).tekst),
        ...(rest.length && goed.length < 2 ? [antwoordOp(s, g, rest[0]).tekst] : []),
      ]),
    ].join(' '),
  );
  bekend(s, g, l);
}

/** Eigen tekst aan een lastige beller. Alleen wat hij echt beantwoordt, is daarna bekend. */
function zegtLastig(s: Spel, g: Gesprek, l: string[]): void {
  const uit = l.map((v) => ({ v, ...antwoordOp(s, g, v) })),
    weet = uit.filter((x) => !x.niets);
  zegt(s, g, 'b', [...new Set((weet.length ? weet : uit.slice(0, 1)).map((x) => x.tekst))].join(' '));
  bekend(
    s,
    g,
    weet.map((x) => x.v),
  );
}

/** Waarmee iemand het gesprek begint. De groet past bij de tijd van de dag. */
export function openingVan(s: Spel, g: Gesprek): string {
  const { m, w } = zaakVan(s, g.zaak),
    t = g.weer ? `Ik belde net ook al! ${m.erger?.[0].beller ?? m.opening}` : (dubbelVan(g, m)?.opening ?? m.opening);
  return vul(t, w).replace(/^Goede(morgen|middag|navond|nacht)\b/, groet(s));
}
/** Wat deze beller straks waarschijnlijk zegt, het eerste eerst. Zo kan zijn stem vast worden gemaakt. */
export function straksGezegd(s: Spel, g: Gesprek, n = 4): string[] {
  if (g.extern || g.lijn === 'oms' || g.chat) return [];
  const { z, m, w } = zaakVan(s, g.zaak),
    dub = dubbelVan(g, m),
    bron = dub?.antw ?? antwVan(z, m);
  if (g.status === 'belt') {
    const t = openingVan(s, g);
    return [g.soort === 'terug' ? `Ik belde net ook al. Er is nog niemand! ${t}` : t];
  }
  if (g.status !== 'gesprek') return [];
  const zin = (v: string, t: string): string => (v === 'hoelaat' ? metTijd(s, z, m, t) : t);
  return VRAGEN.filter((v) => bron[v.id] && !g.gevraagd.includes(v.id))
    .slice(0, n)
    .map((v) => vul((dub ? undefined : straksZegt(z, m, v.id)) ?? zin(v.id, bron[v.id]), w, beller(s, g).naam));
}

export const feiten = (s: Spel, g: Gesprek, v: string): string | null => {
  const { z, m, w } = zaakVan(s, g.zaak);
  if (v === 'tel' && !g.extern)
    return g.regels.some((r) => r.w === 'b' && r.t.includes(nummerVan(s, g)))
      ? `Telefoonnummer: ${nummerVan(s, g)}`
      : null;
  return v === 'hoelaat' && m.rit
    ? `Ophalen om ${klok(s, z.op, false)}`
    : feitVan(z, m)[v]
      ? vul(feitVan(z, m)[v], w)
      : gehoord(s, g, z, m, v);
};
/** Staat er niets vast voor het kladblok, dan komt daar wat de beller zelf zei. Alleen als hij het wist. */
const ZONDERREGEL = ['adres', 'plaats', 'naam', 'tel', 'waarmee', 'paal', 'waarheen', 'hoelaat'];
function gehoord(s: Spel, g: Gesprek, z: Zaak, m: Melding, v: string): string | null {
  const q = vraag(v),
    t = antwVan(z, m)[v];
  if (!q || !t || q.groep === 'zeg' || m.lastig || ZONDERREGEL.includes(v)) return null;
  const zei = vul(t, zaakVan(s, g.zaak).w, beller(s, g).naam).replace(
    /^((dat |het )?(weet|kan) ik (het |dat |dus |niet |zo |hier |niet zien|zien)*|ik weet het niet|geen idee)[.,!]\s*/i,
    '',
  );
  // Bij aantal gaat het lang niet altijd over gewonden.
  const kop = v === 'aantal' ? 'Aantal' : q.kort;
  return zei ? `${kop}${kop.endsWith('?') ? '' : ':'} ${zei}` : null;
}

export function bekend(s: Spel, g: Gesprek, vs: string[]): void {
  const i = s.incidenten.find((x) => x.id === g.incident);
  if (i && vs.includes('naam') && i.melder === 'Melder onbekend') i.melder = beller(s, g).naam;
  for (const v of vs) {
    if (!vraag(v)) continue;
    if (!g.gevraagd.includes(v)) g.gevraagd.push(v);
    const f = feiten(s, g, v);
    if (i && f && g.soort !== 'dubbel') noteer(s, i, wieNr(g.door ?? EERST), f);
  }
}

export function nieuwIncident(s: Spel, zid: string, wie: string, melder: string, veld: Voor, actief = true): Incident {
  const n: Incident = {
    id: id(s, 'i').replace('i', '14-'),
    zaak: zid,
    gemaakt: s.tijd,
    door: wie,
    melder,
    gevaren: [],
    kladblok: [],
    keuze: [],
    eenheden: [],
    alarmen: [],
    taken: [],
    terplaatse: {},
    status: 'open',
    overbodig: 0,
    ingezet: [],
    ...veld,
  };
  s.incidenten.push(n);
  if (actief) s.actief[wie] = n.id;
  if (s.incidenten.length > 70) {
    const k = s.incidenten.findIndex(
      (x) => x.status === 'gesloten' && s.zaken[x.zaak].klaar && !Object.values(s.actief).includes(x.id),
    );
    if (k >= 0) s.incidenten.splice(k, 1);
  }
  return n;
}

/** Een incident zonder beller. Er moet wel een plek zijn, anders kan er niemand heen. */
export function maakZelf(s: Spel, veld: Voor, wie: string): Incident | undefined {
  if (!veld.plek) return undefined;
  const zid = id(s, 'z');
  s.zaken[zid] = {
    id: zid,
    m: 'zelf',
    w: 0,
    begon: s.tijd,
    gemist: 0,
    extra: [],
    extern: {},
    geweest: [],
    zelf: true,
    waar: { plek: veld.plek, naam: '' },
  };
  const n = nieuwIncident(s, zid, wie, 'Meldkamer', veld);
  noteer(s, n, wieNr(wie), 'Zelf aangemaakt, zonder beller');
  return n;
}
/** Koppel je een gesprek aan een zelf gemaakt incident, dan gaat het vanaf nu over die melding. */
export function wordtEcht(s: Spel, i: Incident, zid: string): void {
  if (!s.zaken[i.zaak].zelf || i.status !== 'open') return;
  delete s.zaken[i.zaak];
  i.zaak = zid;
  i.terplaatse = {};
  for (const e of i.eenheden.map((x) => eenheid(s, x))) if (e.status === 'TP') aankomst(s, i, e);
}

/** Wie lang genoeg aan de lijn blijft, hoort vanzelf dat het verhaal verandert. */
export function draaiVerhaal(s: Spel, g: Gesprek): void {
  const { z, m, w } = zaakVan(s, g.zaak);
  if (!m.lastig) return;
  const t = draaitVanzelf(z, m, s.tijd - g.opgenomen!);
  if (!t) return;
  verhaalOm(s, g, m);
  zegt(s, g, 'b', vul(t, w));
  const i = s.incidenten.find((x) => x.id === g.incident);
  if (i)
    for (const v of m.lastig.draai!.weer) {
      const f = feiten(s, g, v);
      if (f) noteer(s, i, wieNr(g.door ?? EERST), f);
    }
}

/** Een ongeruste melder vraagt uit zichzelf naar hulp, maximaal eenmaal per gesprek. */
export function spontaneBeller(s: Spel, g: Gesprek): void {
  if (
    g.extern ||
    g.chat ||
    g.lijn !== '112' ||
    g.soort === 'dubbel' ||
    g.status !== 'gesprek' ||
    g.bezig ||
    g.opgenomen === undefined
  )
    return;
  const { m, z } = zaakVan(s, g.zaak),
    eigen = gemoedVan(g.zaak, m),
    { spontaan, wegval, terugbel } = realismeRegels();
  if (
    m.geen ||
    m.lastig ||
    s.tijd - g.opgenomen < Math.min(spontaan || 150, 150) ||
    s.incidenten.some((i) => i.zaak === g.zaak && i.ingezet.length > 0)
  )
    return;
  const verstreken = s.tijd - g.opgenomen;
  const onderbroken = s.gesprekken.some(
    (q) => q.zaak === g.zaak && q.regels.some((r) => r.w === 's' && r.t === 'De verbinding is onverwacht verbroken.'),
  );
  if (
    verstreken >= 150 &&
    !s.gesprekken.some(
      (q) =>
        q.id !== g.id &&
        q.door === g.door &&
        q.opgenomen !== undefined &&
        (q.einde === undefined || q.einde >= g.opgenomen!),
    ) &&
    !onderbroken &&
    g.soort !== 'terug' &&
    g.soort !== 'terugbel' &&
    eigen === 'gehaast' &&
    lot(g.id, 4) < wegval
  ) {
    zegt(s, g, 'b', 'Hallo? Bent u er nog?');
    zegt(s, g, 's', 'De verbinding is onverwacht verbroken.');
    g.status = 'klaar';
    g.einde = s.tijd;
    g.bezig = false;
    delete g.vraagOp;
    if (!z.klaar && !s.incidenten.some((i) => i.zaak === g.zaak)) z.terugOp = s.tijd + Math.min(20, terugbel);
    return;
  }
  if (!spontaan || verstreken < spontaan) return;
  const extra = ['veilig', 'wapens', 'letsel', 'aantal'].find(
    (v) => vraag(v) && m.antw[v] && !bekendeInfo(s, g).has(v),
  );
  if (extra && !g.regels.some((r) => r.w === 'b' && r.t.startsWith('O ja, nog iets: '))) {
    const a = antwoordOp(s, g, extra);
    if (!a.niets) {
      zegt(s, g, 'b', 'O ja, nog iets: ' + a.tekst);
      bekend(s, g, [extra]);
      return;
    }
  }
  const zinnen = ['Weet u al wanneer er hulp komt?', 'Kunt u al iemand sturen?', 'Is er al hulp onderweg?'];
  if (g.regels.some((r) => r.w === 'b' && zinnen.includes(r.t))) return;
  if (eigen !== 'bang' && eigen !== 'paniek' && eigen !== 'gehaast') return;
  zegt(s, g, 'b', zinnen[Math.floor(kans(s) * zinnen.length)]);
}
