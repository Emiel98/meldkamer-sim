/** Wie er belt, vanwaar, en wie er het eerst aan de beurt is. */
import { type LL, plek } from '../gebied';
import type { Gemoed, Melding } from '../meldingen';
import { kaal, mobiel, type Snel, snelVan, STANDAARDSNEL, vastNummer } from '../nummers';
import { realismeRegels } from '../regels';
import { EXTERN } from '../zorg';
import { EERST, zaakVan } from './basis';
import type { Gesprek, Regel, Spel } from './types';

/** De tweede melder van een gesprek. Belt dezelfde persoon terug, dan is er geen tweede. */
export const dubbelVan = (g: Gesprek, m: Melding): Melding['dubbel'] =>
  g.soort === 'dubbel' && !g.weer ? m.dubbel : undefined;

export const beller = (s: Spel, g: Gesprek): { naam: string; stem: 'v' | 'm' } => {
  if (g.extern) return { naam: g.naam ?? EXTERN[g.extern].naam, stem: 'v' };
  const { m, w } = zaakVan(s, g.zaak);
  return dubbelVan(g, m) ?? { naam: w.naam, stem: w.stem ?? m.stem };
};

/** Een vast getal van 0 tot 100 bij een melding of gesprek, zodat dezelfde beller steeds hetzelfde doet. */
export const lot = (id: string, zout: number): number =>
  [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7 + zout * 7919) % 100;
/** Hoe een beller klinkt. Het beheer kiest bij hoeveel bellers je emotie hoort; fluisteren hoort bij het verhaal en blijft. */
export const gemoedVan = (zaak: string, m: Melding): Gemoed =>
  m.gemoed === 'fluister' || lot(zaak, 1) < realismeRegels().emotie ? m.gemoed : 'kalm';

export const GERUST = 'Ik probeer rustig te blijven. Ik luister naar u.';
const ONRUSTIG: Gemoed[] = ['paniek', 'bang', 'verward'];
/** Zo klinkt de beller op dit moment: na geruststelling kalmer, en wie bang is en lang op hulp wacht, raakt in paniek. */
export function toonVan(s: Spel, g: Gesprek, m: Melding): Gemoed {
  const g0 = gemoedVan(g.zaak, m);
  if (ONRUSTIG.includes(g0) && g.regels.some((r) => r.w === 'b' && r.t === GERUST)) return 'kalm';
  const wachtLang =
    g0 === 'bang' &&
    g.opgenomen !== undefined &&
    s.tijd - g.opgenomen >= 120 &&
    !s.incidenten.some((i) => i.zaak === g.zaak && i.ingezet.length > 0);
  return wachtLang ? 'paniek' : g0;
}

/** Waar de telefoon ongeveer is. */
export const gebied = (s: Spel, g: Gesprek): string => {
  if (g.extern) return g.naam ?? EXTERN[g.extern].naam;
  const { m, w } = zaakVan(s, g.zaak);
  return m.terrein === 'snelweg'
    ? `${w.detail} bij ${plek(w.plek).plaats}`
    : m.lijn === 'oms'
      ? `${w.detail}, ${plek(w.plek).plaats}`
      : plek(w.plek).plaats;
};

/** Het nummer waarmee iemand belt, of dat jij belt. Een instantie en iemand binnen belt vaak met een vaste lijn. */
export function nummerVan(s: Spel, g: Gesprek): string {
  if (g.extern) {
    const l = snelVan(s.kamer);
    return (
      l.find((x) => x.wie === g.extern && x.naam === g.naam) ??
      l.find((x) => x.wie === g.extern) ??
      STANDAARDSNEL.find((x) => x.wie === g.extern)!
    ).nr;
  }
  const { m, w } = zaakVan(s, g.zaak),
    wie = `${g.zaak}${beller(s, g).naam}${w.plek}`,
    p = plek(w.plek);
  return g.lijn === 'zorg' || g.lijn === 'politie' || m.lijn
    ? vastNummer(`${m.lijn}${p.id}`, p.ll)
    : m.terrein === 'snelweg' || p.aard || [...wie].reduce((a, c) => a + c.charCodeAt(0), 0) % 4
      ? mobiel(wie)
      : vastNummer(wie, p.ll);
}

/** Alleen een daadwerkelijk uitgesproken nummer is bekend. */
export const nummerBekend = (s: Spel, g: Gesprek): boolean =>
  !!g.extern ||
  s.gesprekken.some(
    (q) =>
      !q.extern &&
      q.zaak === g.zaak &&
      nummerVan(s, q) === nummerVan(s, g) &&
      q.gevraagd.includes('tel') &&
      q.regels.some((r) => r.w === 'b' && r.t.includes(nummerVan(s, q))),
  );

/** Voor op het scherm. Een nummer dat niemand noemde, staat er nooit. */
export const nummerTekst = (s: Spel, g: Gesprek): string => (nummerBekend(s, g) ? nummerVan(s, g) : 'Nummer onbekend');
/** Bij welke beller van een incident je kunt terugbellen. Van een brandmelder is het nummer altijd bekend. */
export const terugTeBellen = (s: Spel, zaak: string): Gesprek | undefined =>
  s.gesprekken.find(
    (q) => q.zaak === zaak && !q.extern && q.opgenomen !== undefined && (q.lijn === 'oms' || nummerBekend(s, q)),
  );
/** Straal van het gebied waar een beller vandaan belt, in meters. */
export const GLOBAAL = 1000;
/** Het midden van dat gebied. De beller zit er ergens in, maar nooit precies in het midden. */
export function globaleplek(s: Spel, g: Gesprek): LL {
  const [lng, lat] = plek(zaakVan(s, g.zaak).w.plek).ll,
    n = [...`${s.datum}${s.begin}${g.zaak}`].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7),
    hoek = ((n % 360) * Math.PI) / 180,
    m = GLOBAAL * (0.35 + (Math.floor(n / 360) % 50) / 100);
  return [
    lng + (m * Math.cos(hoek)) / (111_320 * Math.cos((lat * Math.PI) / 180)),
    lat + (m * Math.sin(hoek)) / 111_320,
  ];
}

/** Wie hoort er bij een ingetoetst nummer of een sneltoets? */
export function zoekNummer(s: Spel, t: string): { snel?: Snel; gesprek?: Gesprek } | null {
  const k = kaal(t);
  if (!k) return null;
  const l = snelVan(s.kamer),
    kort = k.length <= 2 ? l.find((x) => x.toets === Number(k)) : undefined;
  if (kort) return { snel: kort };
  const vol = l.find((x) => kaal(x.nr) === k);
  if (vol) return { snel: vol };
  const g = s.gesprekken.findLast((x) => !x.extern && nummerBekend(s, x) && kaal(nummerVan(s, x)) === k);
  return g ? { gesprek: g } : null;
}

const RUSTIG = (g: Gesprek): boolean => g.lijn === 'zorg' || g.lijn === 'politie';

/** Zoveel seconden hoor je de telefoon. Daarna blijft de beller stil in de wachtrij staan. */
export const RINKEL = 5;

export const rinkelt = (s: Spel): boolean => s.gesprekken.some((g) => g.status === 'belt' && s.tijd - g.begon < RINKEL);

/** Gesprekken die een ander nu voert. */
export const vanAnder = (s: Spel, wie: string): Gesprek[] =>
  s.gesprekken.filter((g) => g.status === 'gesprek' && !g.chat && (g.door ?? EERST) !== wie);

/** Volgorde waarin je opneemt: 112 en brandmelders eerst, daarna de zorglijn, en dan wie het langst wacht. */
export const wachtrij = (s: Spel): Gesprek[] => {
  const later = (g: Gesprek): number => Number(RUSTIG(g) && !wachtLang(s, g));
  return s.gesprekken.filter((g) => g.status === 'belt').sort((a, b) => later(a) - later(b) || a.begon - b.begon);
};
/** Wacht deze beller al zo lang dat hij straks ophangt? Dan gaat hij gelijk op met 112. */
export const wachtLang = (s: Spel, g: Gesprek): boolean => s.tijd - g.begon > realismeRegels().ophang / 2;

export const zegt = (s: Spel, g: Gesprek, w: Regel['w'], t: string): void => {
  g.regels.push({ id: ++s.volg, w, t });
};
