import type { Korps } from './korps';
import { heeftPremium, type Premium } from './premium';

/** Munten: een tweede soort geld, van de speler en niet van zijn korps. Het beheer geeft ze; kopen voor echt geld kan pas als er een betaaldienst is aangesloten. Alles hier is zuiver rekenwerk voor scherm, server en beheer. */

/**
 * Is er een betaaldienst aangesloten? Zo lang dit `false` is, kan niemand het kopen voor echt geld aanzetten, ook het beheer niet.
 * Zet dit nooit aan zonder dat de eigenaar zelf een betaaldienst koos en er een route is die een betaling bij die dienst nakijkt.
 */
export const BETAALDIENST = false;
/** De sleutels staan in opgeslagen instellingen; nooit wijzigen. */
export type ArtikelId = 'geld' | 'meergeld' | 'voertuig' | 'post' | 'premium';
export interface ArtikelRegel {
  aan: boolean;
  /** in munten */ prijs: number;
  /** hoeveel je krijgt: euro, stuks of dagen */ n: number;
}
export interface Pakket {
  munten: number;
  /** prijs in eurocent */ cent: number;
}
export interface Muntregels {
  aan: boolean;
  /** kopen voor echt geld */ kopen: boolean;
  artikel: Record<ArtikelId, ArtikelRegel>;
  pakket: Pakket[];
}
export const ARTIKEL: Record<ArtikelId, { naam: string; eenheid: string; max: number }> = {
  geld: { naam: 'Geld voor je korps', eenheid: 'euro', max: 10_000_000 },
  meergeld: { naam: 'Veel geld voor je korps', eenheid: 'euro', max: 10_000_000 },
  voertuig: { naam: 'Voertuig naar keuze', eenheid: 'stuks', max: 20 },
  post: { naam: 'Post naar keuze', eenheid: 'stuks', max: 20 },
  premium: { naam: 'Premium', eenheid: 'dagen', max: 3650 },
};
export const ARTIKELEN = Object.keys(ARTIKEL) as ArtikelId[];
export const STANDAARDMUNTEN: Muntregels = {
  aan: false,
  kopen: false,
  artikel: {
    geld: { aan: true, prijs: 10, n: 10_000 },
    meergeld: { aan: true, prijs: 50, n: 60_000 },
    voertuig: { aan: true, prijs: 25, n: 1 },
    post: { aan: true, prijs: 30, n: 1 },
    premium: { aan: true, prijs: 100, n: 30 },
  },
  pakket: [
    { munten: 100, cent: 199 },
    { munten: 550, cent: 999 },
    { munten: 1200, cent: 1999 },
  ],
};
/** Instellingen van voordat een onderdeel bestond, missen het. */
export const heleMunten = (r: Partial<Muntregels> | undefined): Muntregels => ({
  ...STANDAARDMUNTEN,
  ...r,
  kopen: BETAALDIENST && !!r?.kopen,
  artikel: { ...STANDAARDMUNTEN.artikel, ...r?.artikel },
});
const HOOG = 1_000_000;
const heel = (v: unknown, a: number, b: number): number | null => {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() ? Number(v) : NaN;
  return Number.isFinite(n) && n >= a && n <= b ? Math.round(n) : null;
};
export function keurMunten(ruw: unknown): Muntregels | { fout: string } {
  const m = ruw as Partial<Muntregels> | null;
  if (!m || typeof m !== 'object') return { fout: 'Dit zijn geen instellingen voor munten.' };
  if (m.kopen === true && !BETAALDIENST)
    return { fout: 'Kopen voor echt geld kan nog niet. Er is nog geen betaaldienst aangesloten.' };
  const artikel = {} as Muntregels['artikel'];
  for (const k of ARTIKELEN) {
    const x = m.artikel?.[k],
      prijs = heel(x?.prijs, 1, HOOG),
      n = heel(x?.n, 1, ARTIKEL[k].max);
    if (prijs === null) return { fout: `${ARTIKEL[k].naam}: de prijs mag 1 tot 1.000.000 munten zijn.` };
    if (n === null)
      return {
        fout: `${ARTIKEL[k].naam}: kies 1 tot ${ARTIKEL[k].max.toLocaleString('nl-NL')} ${ARTIKEL[k].eenheid}.`,
      };
    artikel[k] = { aan: x?.aan === true, prijs, n };
  }
  const pakket: Pakket[] = [];
  for (let i = 0; i < STANDAARDMUNTEN.pakket.length; i++) {
    const munten = heel(m.pakket?.[i]?.munten, 1, HOOG),
      cent = heel(m.pakket?.[i]?.cent, 50, 50_000);
    if (munten === null) return { fout: 'Een pakket heeft 1 tot 1.000.000 munten.' };
    if (cent === null) return { fout: 'Een pakket kost 0,50 tot 500 euro.' };
    pakket.push({ munten, cent });
  }
  return { aan: m.aan === true, kopen: m.kopen === true, artikel, pakket };
}
export const munten = (n: number): string => `${n.toLocaleString('nl-NL')} ${n === 1 ? 'munt' : 'munten'}`;
export const prijsTekst = (cent: number): string =>
  (cent / 100).toLocaleString('nl-NL', { style: 'currency', currency: 'EUR' });
/** Wat er precies in de winkel ligt, in woorden. */
export const artikelTekst = (k: ArtikelId, n: number): string =>
  k === 'geld' || k === 'meergeld'
    ? `€ ${n.toLocaleString('nl-NL')} voor je korps`
    : k === 'premium'
      ? `Premium, ${n} ${n === 1 ? 'dag' : 'dagen'}`
      : `${n} ${k === 'post' ? (n === 1 ? 'post' : 'posten') : n === 1 ? 'voertuig' : 'voertuigen'} naar keuze`;

/* ---------- De portemonnee ---------- */
export interface Muntregel {
  t: number;
  /** erbij of eraf */ b: number;
  wat: string;
  /** kenmerk van een aankoop of betaling; elk kenmerk telt één keer */ ref?: string;
}
export interface Beurs {
  saldo: number;
  log: Muntregel[];
}
export const LEGEBEURS: Beurs = { saldo: 0, log: [] };
const MAXLOG = 100;
export const isRef = (v: unknown): v is string => typeof v === 'string' && /^[\w-]{8,40}$/.test(v);
/** Zet munten erbij of haalt ze eraf. Een kenmerk dat er al staat, verandert niets, zodat dezelfde betaling nooit twee keer telt. */
export function schrijf(b: Beurs, n: number, wat: string, nu: number, ref?: string): Beurs | { fout: string } {
  if (ref && b.log.some((x) => x.ref === ref)) return b;
  if (!Number.isInteger(n) || !n || Math.abs(n) > HOOG) return { fout: 'Kies een aantal van 1 tot 1.000.000 munten.' };
  if (b.saldo + n < 0) return { fout: `Er zijn maar ${munten(b.saldo)}.` };
  return { saldo: b.saldo + n, log: [{ t: nu, b: n, wat, ...(ref ? { ref } : {}) }, ...b.log].slice(0, MAXLOG) };
}
/** Ligt dit nu in de winkel? Premium alleen zolang het verschil aan staat: anders heeft iedereen het al. */
export const teKoop = (r: Muntregels, k: ArtikelId, premiumAan: boolean): boolean =>
  r.aan && r.artikel[k].aan && (k !== 'premium' || premiumAan);
export interface Koop {
  beurs: Beurs;
  korps: Korps;
  premium?: Premium;
  wat: string;
}
export function koop(
  r: Muntregels,
  k: ArtikelId,
  x: { beurs: Beurs; korps: Korps; premium?: Premium },
  premiumAan: boolean,
  nu: number,
  ref: string,
  boek: (k: Korps, nu: number, wat: string, b: number) => void,
): Koop | { fout: string } {
  if (!r.aan) return { fout: 'Munten staan nu uit.' };
  if (!Object.hasOwn(ARTIKEL, k) || !teKoop(r, k, premiumAan)) return { fout: 'Dit is nu niet te koop.' };
  const { prijs, n } = r.artikel[k],
    wat = artikelTekst(k, n);
  if (x.beurs.log.some((q) => q.ref === ref)) return { ...x, wat };
  if (x.beurs.saldo < prijs) return { fout: `Je komt ${munten(prijs - x.beurs.saldo)} tekort.` };
  const beurs = schrijf(x.beurs, -prijs, wat, nu, ref);
  if ('fout' in beurs) return beurs;
  const korps = structuredClone(x.korps);
  if (k === 'premium') {
    const had = heeftPremium(x.premium, nu) ? x.premium : null;
    if (had && !had.tot) return { fout: 'Je hebt al premium zonder einddatum.' };
    return { beurs, korps, wat, premium: { sinds: had?.sinds ?? nu, tot: (had?.tot ?? nu) + n * 86400_000 } };
  }
  if (k === 'voertuig') korps.gratis.w += n;
  else if (k === 'post') korps.gratis.p = (korps.gratis.p ?? 0) + n;
  else boek(korps, nu, 'Gekocht met munten', n);
  return { beurs, korps, wat, ...(x.premium ? { premium: x.premium } : {}) };
}
