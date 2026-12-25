/** Bellen en chatten met instanties, zoals een berger of de dierenambulance. */
import { DIENST, vast } from '../eenheden';
import { plek } from '../gebied';
import {
  type Buitenvraag,
  BUITENVRAAG,
  herkenBuiten,
  herkenGewoon,
  herkenInfo,
  type Info,
  INFO,
  INFOS,
  isAf,
  OVER,
  WIL,
} from '../instantie';
import { adresTekst, soort } from '../meldingen';
import { EXTERN, externBij, GEVAREN } from '../zorg';
import { eenheid, EERST, minuten, noteer, tussen, wieNr, zaakVan } from './basis';
import { zegt } from './bellers';
import { verteld } from './opdracht';
import type { Gesprek, Incident, Spel } from './types';

/** Wat je doorgeeft over het incident, in je eigen woorden. Leeg als je het nog niet weet. */
function infoZin(s: Spel, i: Incident, k: Info): string {
  if (k === 'waar')
    return i.plek
      ? `Het adres is ${adresTekst(i.plek, i.nr)}${plek(i.plek).soort === 'adres' ? ` in ${plek(i.plek).plaats}` : ''}.`
      : '';
  if (k === 'wat') {
    const l = verteld(s, i).slice(0, 3);
    return i.soort || l.length ? `${[...(i.soort ? [soort(i.soort).naam] : []), ...l].join('. ')}.` : '';
  }
  const er = i.eenheden.filter((x) => eenheid(s, x).status === 'TP'),
    rijdt = i.eenheden.filter((x) => !er.includes(x)),
    d = (l: string[]) => [...new Set(l.map((x) => DIENST[vast(x).dienst].toLowerCase()))].join(' en ');
  if (k === 'diensten')
    return er.length
      ? `De ${d(er)} is er al${rijdt.length ? `, de ${d(rijdt)} rijdt nog` : ''}.`
      : rijdt.length
        ? `De ${d(rijdt)} is onderweg.`
        : 'Er is nog niemand van ons bij.';
  if (k === 'gevaar') {
    const v = verteld(s, i).filter((t) =>
      /gas|klauw|blaast|rand|brokkel|wapen|mes|verkeer|rijdt nog|olie|knetter|brand/i.test(t),
    );
    return i.gevaren.length
      ? `Let op: ${i.gevaren.map((x) => GEVAREN.find(([y]) => y === x)?.[1].toLowerCase()).join(', ')}.`
      : v.length
        ? `Let op: ${v[0].toLowerCase()}.`
        : 'Voor zover ik weet is het veilig.';
  }
  return er.length
    ? `Meld u bij ${er[0]}, die staat er al.`
    : i.melder !== 'Melder onbekend' && !/^(PO|TS|AMB)/.test(i.melder)
      ? `Vraag naar ${i.melder}, die wacht daar.`
      : 'De melder wacht op die plek.';
}

/** Wat deze instantie nog wil weten voordat er iemand gaat rijden. */
export const nogOpen = (s: Spel, g: Gesprek): Info[] =>
  WIL[g.extern!].filter((k) => !s.zaken[g.zaak].extern[g.extern!]?.info?.includes(k));

/** Geeft informatie door. Weten ze genoeg, dan gaat er iemand rijden, als het iets voor hen is. */
export function geefInfo(s: Spel, g: Gesprek, l: Info[], wie: string, gezegd = false, reactie = ''): void {
  const x = g.extern!,
    i = s.incidenten.find((q) => q.id === g.incident);
  if (!i) return;
  const { z, m } = zaakVan(s, i.zaak),
    e = (z.extern[x] ??= { keer: 0 }),
    info = (e.info ??= []),
    nieuw = l.filter((k) => !info.includes(k));
  if (!gezegd) {
    const t = nieuw
      .map((k) => infoZin(s, i, k))
      .filter(Boolean)
      .join(' ');
    if (!t) {
      if (nieuw.includes('waar')) {
        zegt(s, g, 'j', 'Het adres weet ik nog niet.');
        zegt(s, g, 'b', 'Zonder adres kan ik niemand sturen. Laat het weten als u het hebt.');
      } else if (nieuw.length) {
        zegt(s, g, 'j', 'Dat weet ik nog niet.');
        zegt(s, g, 'b', 'Dan hoor ik het graag zodra u meer weet.');
      }
      return;
    }
    zegt(s, g, 'j', t);
  }
  for (const k of nieuw) if (gezegd || infoZin(s, i, k)) info.push(k);
  delete e.af;
  if (e.gebeld !== undefined) {
    zegt(s, g, 'b', reactie || 'Dank u, ik geef het door aan mijn collega.');
    return;
  }
  if (info.includes('wat') && !externBij(m).includes(x)) {
    if (!z.mis?.includes(x)) z.mis = [...(z.mis ?? []), x];
    zegt(s, g, 'b', 'Dit klinkt niet als iets voor ons. Probeer een andere dienst, en bel gerust als het verandert.');
    return;
  }
  const open = nogOpen(s, g);
  if (open.length) {
    zegt(
      s,
      g,
      'b',
      reactie || `${['Duidelijk.', 'Goed, dat heb ik.', 'Genoteerd.'][info.length % 3]} ${INFO[open[0]].vraag}`,
    );
    return;
  }
  const n = Math.round(tussen(s, ...EXTERN[x].min));
  e.gebeld = s.tijd;
  e.komt = s.tijd + n * 60;
  zegt(s, g, 'b', `${EXTERN[x].komt} Reken op ongeveer ${n} minuten.`);
  noteer(s, i, wieNr(wie), `${EXTERN[x].naam} ${g.chat ? 'bericht gestuurd' : 'gebeld'}, komt over ${n} minuten`);
}

export function vraagBuiten(s: Spel, g: Gesprek, v: Buitenvraag, gezegd = false): void {
  const x = g.extern!,
    e = s.zaken[g.zaak].extern[x],
    over = e?.komt !== undefined ? Math.max(1, Math.round((e.komt - s.tijd) / 60)) : 0;
  if (!gezegd) zegt(s, g, 'j', BUITENVRAAG[v].zin);
  const b = (t: string): void => zegt(s, g, 'b', t);
  if (!(v in BUITENVRAAG)) return;
  if (v === 'af') {
    zegAf(s, g, g.door ?? EERST, true);
    return;
  }
  if (v === 'wie' || v === 'alvast' || v === 'duur') {
    b(OVER[x][v]);
    return;
  }
  if (e?.komt === undefined) {
    b(`Dat kan ik pas zeggen als ik meer weet. ${nogOpen(s, g).length ? INFO[nogOpen(s, g)[0]].vraag : ''}`.trim());
    return;
  }
  if (e.er !== undefined) {
    b('Mijn collega is er al.');
    return;
  }
  if (v === 'hoelang') {
    b(`Nog ongeveer ${minuten(over)}.`);
    return;
  }
  if (e.snel || over < 4) {
    b('Nee, sneller gaat echt niet.');
    return;
  }
  e.snel = true;
  e.komt = s.tijd + (e.komt - s.tijd) * 0.7;
  b(
    `Ik zal vragen of hij doorrijdt. Dan is hij er over ongeveer ${minuten(Math.max(1, Math.round((e.komt - s.tijd) / 60)))}.`,
  );
}

/** Ze hoeven niet te komen. Reed er al iemand, dan draait die om. Later mag je ze gewoon opnieuw vragen. */
function zegAf(s: Spel, g: Gesprek, wie: string, gezegd = false): void {
  const x = g.extern!,
    i = s.incidenten.find((q) => q.id === g.incident);
  if (!i) return;
  const e = (s.zaken[i.zaak].extern[x] ??= { keer: 0 }),
    reed = e.gebeld !== undefined;
  if (!gezegd) zegt(s, g, 'j', BUITENVRAAG.af.zin);
  if (e.er !== undefined || (reed && i.status !== 'open')) {
    zegt(s, g, 'b', 'Mijn collega is er al mee bezig. Die maakt het nog even af.');
    return;
  }
  delete e.gebeld;
  delete e.komt;
  delete e.snel;
  e.info = [];
  e.af = true;
  zegt(
    s,
    g,
    'b',
    reed
      ? 'Begrepen, ik roep mijn collega terug.'
      : 'Goed, dan sturen wij niemand. Laat het weten als u ons toch nodig hebt.',
  );
  if (reed) noteer(s, i, wieNr(wie), `${EXTERN[x].naam} afgezegd`);
}

/** Waar de instantie net naar vroeg. */
const laatsteVraag = (g: Gesprek): Info | undefined => {
  const t = g.regels.findLast((r) => r.w === 'b')?.t ?? '';
  return INFOS.find((k) => t.endsWith(INFO[k].vraag));
};

/** Eigen tekst aan een instantie: wat we herkennen, telt meteen. Op de rest volgt even later een gewoon antwoord. */
export function eigenTekst(s: Spel, g: Gesprek, t: string, wie: string): void {
  if (isAf(t)) {
    zegAf(s, g, wie, true);
    return;
  }
  const i = s.incidenten.find((q) => q.id === g.incident),
    v = herkenBuiten(t);
  if (v) {
    vraagBuiten(s, g, v, true);
    return;
  }
  const kort = herkenGewoon(t),
    nu = laatsteVraag(g),
    open = nogOpen(s, g),
    rest = open.length && !s.zaken[g.zaak].extern[g.extern!]?.af ? ` ${INFO[open[0]].vraag}` : '';
  if (kort === 'weetniet') {
    zegt(s, g, 'b', 'Dan hoor ik het graag zodra u meer weet.');
    return;
  }
  if (kort === 'dank') {
    zegt(s, g, 'b', 'Graag gedaan.');
    return;
  }
  if (kort === 'hallo') {
    zegt(s, g, 'b', `Goedendag.${rest}`);
    return;
  }
  if (kort === 'ja' && (nu === 'gevaar' || nu === 'diensten')) {
    geefInfo(s, g, [nu], wie, true);
    return;
  }
  const p = i?.plek ? plek(i.plek) : undefined,
    l = i
      ? herkenInfo(
          t,
          p ? [p.straat, p.plaats, i.nr ?? ''] : [],
          [
            ...(i.soort ? soort(i.soort).naam.split(/[ ,]+/) : []),
            ...verteld(s, i).flatMap((q) => q.split(/[ ,]+/)),
          ].filter((q) => q.length > 4),
        )
      : [];
  if (l.length) geefInfo(s, g, l, wie, true);
  else {
    g.bezig = true;
    g.vraagOp = s.tijd;
  }
}

/** Geen bekende vraag: dan telt je tekst als uitleg, of het wordt genoteerd. */
export function noteert(s: Spel, g: Gesprek): void {
  g.bezig = false;
  delete g.vraagOp;
  const nu = laatsteVraag(g),
    t = g.regels.findLast((r) => r.w === 'j')?.t ?? '';
  if (nu && nu !== 'waar' && nogOpen(s, g).includes(nu) && !t.includes('?'))
    geefInfo(s, g, [nu], g.door ?? EERST, true);
  else if (s.zaken[g.zaak].extern[g.extern!]?.af) zegt(s, g, 'b', 'Dat is goed.');
  else {
    const o = nogOpen(s, g);
    zegt(
      s,
      g,
      'b',
      `${t.includes('?') ? 'Dat kan ik u niet zeggen.' : 'Dat noteer ik.'} ${o.length ? INFO[o[0]].vraag : 'Is er verder nog iets?'}`,
    );
  }
}
