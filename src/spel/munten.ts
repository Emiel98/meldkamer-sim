import type { Korps } from './korps';
import { heeftPremium, type Premium } from './premium';

/** Munten heten in beeld credits: een tweede soort geld, van de speler en niet van zijn korps. Je verdient ze of krijgt ze van het beheer; kopen voor echt geld kan pas als er een betaaldienst is aangesloten. Alles hier is zuiver rekenwerk voor scherm, server en beheer. */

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
  /** alles uit `MUNTVELD` */ veld: Muntwaarden;
}
/** Zoals het bewaard is: oudere instellingen missen `veld`. */
export type Bewaardemunten = Omit<Muntregels, 'veld'> & { veld?: Partial<Muntwaarden> };
export const ARTIKEL: Record<ArtikelId, { naam: string; eenheid: string; max: number }> = {
  geld: { naam: 'Geld voor je korps', eenheid: 'euro', max: 10_000_000 },
  meergeld: { naam: 'Veel geld voor je korps', eenheid: 'euro', max: 10_000_000 },
  voertuig: { naam: 'Voertuig naar keuze', eenheid: 'stuks', max: 20 },
  post: { naam: 'Post naar keuze', eenheid: 'stuks', max: 20 },
  premium: { naam: 'Premium', eenheid: 'dagen', max: 3650 },
};
export const ARTIKELEN = Object.keys(ARTIKEL) as ArtikelId[];
/** Deze twee hebben geen vaste prijs: die volgt uit wat het voertuig of de post in euro kost (`koers`). */
export const naarWaarde = (k: ArtikelId): k is 'voertuig' | 'post' => k === 'voertuig' || k === 'post';

/* ---------- Losse instellingen ---------- */
interface Veld {
  naam: string;
  uitleg: string;
  eenheid: string;
  gewoon: number;
  min: number;
  max: number;
}
const veld = (naam: string, uitleg: string, eenheid: string, gewoon: number, min: number, max: number): Veld => ({
    naam,
    uitleg,
    eenheid,
    gewoon,
    min,
    max,
  }),
  schakel = (naam: string, uitleg: string): Veld => veld(naam, uitleg, '', 1, 0, 1);
export const MUNTGROEP = {
  waarde: {
    naam: 'Voertuigen en posten',
    uitleg: 'Ze kosten credits naar hun prijs van dat moment, naar boven afgerond.',
  },
  verdienen: { naam: 'Credits verdienen', uitleg: 'Bij 0 levert het niets op.' },
  mens: {
    naam: 'Iemand met opleiding aannemen',
    uitleg: 'De speler kiest de opleiding. Deze persoon kan meteen aan het werk.',
  },
  les: { naam: 'Opleiding meteen klaar', uitleg: 'Een opleiding die al loopt, is dan direct klaar.' },
  bouw: { naam: 'Bouwtijd afkopen', uitleg: 'Een uitbreiding van een post die al wordt gebouwd, is dan direct klaar.' },
  afrond: {
    naam: 'Melding eerder afronden',
    uitleg: 'Kan pas als alle nodige eenheden er zijn. De melding telt dan als goed afgehandeld.',
  },
  bestel: {
    naam: 'Credits bestellen',
    uitleg:
      'De plek bij Geld waar een speler een pakket of premium kiest. Echt afrekenen kan pas met een betaaldienst.',
  },
} as const;
export type Muntgroep = keyof typeof MUNTGROEP;
/** De sleutels staan in opgeslagen instellingen; nooit wijzigen. Een veld met `max` 1 is aan of uit. */
export const MUNTVELD = {
  waarde: {
    koers: veld('Waarde van 1 credit', 'In geld van het spel.', 'euro', 1000, 1, 1_000_000),
    postBoven: schakel('Post kopen als het korps vol is', 'Met credits mag er dan toch een bij.'),
    wagenBoven: {
      ...schakel('Voertuig kopen als het korps vol is', 'Met credits mag er dan toch een bij.'),
      gewoon: 0,
    },
  },
  verdienen: {
    verdienAan: schakel('Credits verdienen', ''),
    bijStart: veld('Bij de start van een korps', 'Eén keer per speler.', 'credits', 10, 0, 10_000),
    bijWeek: veld('Weekopdracht gehaald', 'Naast het geld.', 'credits', 2, 0, 10_000),
    bijTrede: veld('Nieuwe trede van het korps', '', 'credits', 10, 0, 10_000),
  },
  mens: {
    mensAan: schakel('Meteen iemand met opleiding', ''),
    mensKort: veld('Korte opleiding, tot en met', '', 'minuten', 60, 1, 10_080),
    mensLang: veld(
      'Middellange opleiding, tot en met',
      'Alles wat langer duurt, is een lange opleiding.',
      'minuten',
      120,
      1,
      10_080,
    ),
    mensPrijs1: veld('Prijs bij een korte opleiding', '', 'credits', 4, 1, 100_000),
    mensPrijs2: veld('Prijs bij een middellange opleiding', '', 'credits', 8, 1, 100_000),
    mensPrijs3: veld('Prijs bij een lange opleiding', '', 'credits', 12, 1, 100_000),
  },
  les: {
    lesAan: schakel('Opleiding meteen afmaken', ''),
    lesPer: veld('Betalen per', 'Wat nog over is, naar boven afgerond.', 'minuten', 15, 1, 10_080),
    lesPrijs: veld('Prijs per stuk tijd', '', 'credits', 1, 1, 100_000),
  },
  bouw: {
    bouwAan: schakel('Uitbreiding meteen klaar', ''),
    bouwPer: veld('Bouwtijd: betalen per', 'Wat nog over is, naar boven afgerond.', 'minuten', 30, 1, 10_080),
    bouwPrijs: veld('Bouwtijd: prijs per stuk tijd', '', 'credits', 1, 1, 100_000),
  },
  afrond: {
    afrondAan: schakel('Melding eerder afronden', ''),
    afrondGratis: schakel('Gratis zolang het verschil met premium uit staat', 'Met premium is het altijd gratis.'),
    afrondKort: veld('Kort, tot en met', 'Zoveel duurt de melding dan nog.', 'minuten', 15, 1, 1440),
    afrondLang: veld('Middellang, tot en met', 'Alles wat langer duurt, is lang.', 'minuten', 60, 1, 1440),
    afrondPrijs1: veld('Prijs als het nog kort duurt', '', 'credits', 2, 1, 100_000),
    afrondPrijs2: veld('Prijs daartussenin', '', 'credits', 3, 1, 100_000),
    afrondPrijs3: veld('Prijs als het nog lang duurt', '', 'credits', 5, 1, 100_000),
  },
  bestel: {
    bestelAan: schakel('Pakketten en prijzen tonen', ''),
    proefAan: schakel('Proefbetalen', 'Doet alsof er wordt betaald, zonder echt geld. Werkt alleen op de testsite.'),
    premAan: schakel('Premium ook voor geld', 'Ligt er pas als het verschil met premium aan staat.'),
    premDagen: veld('Premium voor geld, hoelang', '', 'dagen', 30, 1, 3650),
    premCent: veld('Premium voor geld, prijs', '', 'cent', 199, 50, 50_000),
  },
} as const satisfies Record<Muntgroep, Record<string, Veld>>;
type Sleutel<T> = T extends unknown ? keyof T : never;
export type Muntveld = Sleutel<(typeof MUNTVELD)[Muntgroep]>;
export const MUNTVELDEN = Object.assign({}, ...Object.values(MUNTVELD)) as Record<Muntveld, Veld>;
export const MUNTSLEUTELS = Object.keys(MUNTVELDEN) as Muntveld[];
export type Muntwaarden = Record<Muntveld, number>;
const GEWOONVELD = Object.fromEntries(MUNTSLEUTELS.map((k) => [k, MUNTVELDEN[k].gewoon])) as Muntwaarden;
export const muntTekst = (k: Muntveld, x: number): string => {
  const { eenheid: e, max } = MUNTVELDEN[k];
  return max === 1
    ? x
      ? 'aan'
      : 'uit'
    : e === 'euro'
      ? `€ ${x.toLocaleString('nl-NL')}`
      : e === 'cent'
        ? prijsTekst(x)
        : e === 'credits'
          ? munten(x)
          : `${x.toLocaleString('nl-NL')} ${x === 1 ? (e === 'dagen' ? 'dag' : 'minuut') : e}`;
};
/** Hoeveel procent meer credits je per euro krijgt dan bij het eerste pakket. */
export const voordeel = (l: readonly Pakket[], i: number): number =>
  Math.max(0, Math.round(((l[i].munten / l[i].cent) * (l[0].cent / l[0].munten) - 1) * 100));
export const STANDAARDMUNTEN: Muntregels = {
  aan: false,
  kopen: false,
  artikel: {
    geld: { aan: true, prijs: 10, n: 10_000 },
    meergeld: { aan: true, prijs: 50, n: 55_000 },
    voertuig: { aan: true, prijs: 25, n: 1 },
    post: { aan: true, prijs: 30, n: 1 },
    premium: { aan: true, prijs: 100, n: 30 },
  },
  pakket: [
    { munten: 100, cent: 199 },
    { munten: 550, cent: 999 },
    { munten: 1200, cent: 1999 },
  ],
  veld: GEWOONVELD,
};
/** Instellingen van voordat een onderdeel bestond, missen het. */
export const heleMunten = (r: Partial<Bewaardemunten> | undefined): Muntregels => {
  const artikel = { ...STANDAARDMUNTEN.artikel, ...r?.artikel },
    m = artikel.meergeld;
  // Van voor de credits: 50 voor € 60.000 was toen gewoon. Een eigen prijs blijft staan.
  if (r && !r.veld && m.prijs === 50 && m.n === 60_000) artikel.meergeld = { ...m, n: 55_000 };
  return {
    ...STANDAARDMUNTEN,
    ...r,
    kopen: BETAALDIENST && !!r?.kopen,
    artikel,
    veld: { ...GEWOONVELD, ...r?.veld },
  };
};
const HOOG = 1_000_000;
const heel = (v: unknown, a: number, b: number): number | null => {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() ? Number(v) : NaN;
  return Number.isFinite(n) && n >= a && n <= b ? Math.round(n) : null;
};
export function keurMunten(ruw: unknown): Muntregels | { fout: string } {
  const m = ruw as Partial<Muntregels> | null;
  if (!m || typeof m !== 'object') return { fout: 'Dit zijn geen instellingen voor credits.' };
  if (m.kopen === true && !BETAALDIENST)
    return { fout: 'Kopen voor echt geld kan nog niet. Er is nog geen betaaldienst aangesloten.' };
  const artikel = {} as Muntregels['artikel'];
  for (const k of ARTIKELEN) {
    const x = naarWaarde(k) ? { ...STANDAARDMUNTEN.artikel[k], aan: m.artikel?.[k]?.aan } : m.artikel?.[k],
      prijs = heel(x?.prijs, 1, HOOG),
      n = heel(x?.n, 1, ARTIKEL[k].max);
    if (prijs === null) return { fout: `${ARTIKEL[k].naam}: de prijs mag 1 tot 1.000.000 credits zijn.` };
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
    if (munten === null) return { fout: 'Een pakket heeft 1 tot 1.000.000 credits.' };
    if (cent === null) return { fout: 'Een pakket kost 0,50 tot 500 euro.' };
    pakket.push({ munten, cent });
  }
  const w = {} as Muntwaarden;
  for (const k of MUNTSLEUTELS) {
    const { naam, min, max, gewoon } = MUNTVELDEN[k],
      x = heel(m.veld?.[k] ?? gewoon, min, max);
    if (x === null && MUNTVELDEN[k].eenheid === 'cent')
      return { fout: `${naam}: kies ${prijsTekst(min)} tot ${prijsTekst(max)}.` };
    if (x === null) return { fout: `${naam}: kies ${min.toLocaleString('nl-NL')} tot ${max.toLocaleString('nl-NL')}.` };
    w[k] = x;
  }
  if (w.mensLang <= w.mensKort) return { fout: 'Een gewone opleiding moet langer kunnen duren dan een korte.' };
  if (w.afrondLang <= w.afrondKort) return { fout: 'Bij afronden moet de tweede tijd langer zijn dan de eerste.' };
  return { aan: m.aan === true, kopen: m.kopen === true, artikel, pakket, veld: w };
}
export const munten = (n: number): string => `${n.toLocaleString('nl-NL')} ${n === 1 ? 'credit' : 'credits'}`;
export const prijsTekst = (cent: number): string =>
  (cent / 100).toLocaleString('nl-NL', { style: 'currency', currency: 'EUR' });
/** Wat er precies in de winkel ligt, in woorden. */
export const artikelTekst = (k: ArtikelId, n: number): string =>
  naarWaarde(k)
    ? ARTIKEL[k].naam
    : k === 'premium'
      ? `Premium, ${n} ${n === 1 ? 'dag' : 'dagen'}`
      : `€ ${n.toLocaleString('nl-NL')} voor je korps`;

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
  /** wat al is verdiend of gebruikt, zodat het nooit twee keer telt; blijft op de server */ gehad?: string[];
  /** hoogste trede waar credits voor zijn gegeven */ trede?: number;
}
export const LEGEBEURS: Beurs = { saldo: 0, log: [] };
const MAXLOG = 100;
export const isRef = (v: unknown): v is string => typeof v === 'string' && /^[\w-]{8,40}$/.test(v);
/** Zet munten erbij of haalt ze eraf. Een kenmerk dat er al staat, verandert niets, zodat dezelfde betaling nooit twee keer telt. */
export function schrijf(b: Beurs, n: number, wat: string, nu: number, ref?: string): Beurs | { fout: string } {
  if (ref && b.log.some((x) => x.ref === ref)) return b;
  if (!Number.isInteger(n) || !n || Math.abs(n) > HOOG) return { fout: 'Kies een aantal van 1 tot 1.000.000 credits.' };
  if (b.saldo + n < 0) return { fout: `Er zijn maar ${munten(b.saldo)}.` };
  return { ...b, saldo: b.saldo + n, log: [{ t: nu, b: n, wat, ...(ref ? { ref } : {}) }, ...b.log].slice(0, MAXLOG) };
}
/** Ligt dit nu in de winkel? Premium alleen zolang het verschil aan staat: anders heeft iedereen het al. */
export const teKoop = (r: Muntregels, k: ArtikelId, premiumAan: boolean): boolean =>
  r.aan && r.artikel[k].aan && (k !== 'premium' || premiumAan);
/** Kun je nu credits verdienen? */
export const verdient = (r: Muntregels): boolean => r.aan && !!r.veld.verdienAan;
export const metPremium = (p: Premium | undefined, dagen: number, nu: number): Premium | null => {
  const had = heeftPremium(p, nu) ? p : null;
  return had && !had.tot ? null : { sinds: had?.sinds ?? nu, tot: (had?.tot ?? nu) + dagen * 86400_000 };
};

/* ---------- Voor geld ---------- */
/** Iets met een prijs in echt geld: een pakket credits of premium. */
export interface Bestelling {
  /** nooit wijzigen: de server krijgt deze */ id: string;
  naam: string;
  cent: number;
  munten?: number;
  dagen?: number;
}
export const bestellijst = (r: Muntregels, premiumAan: boolean): Bestelling[] =>
  !r.aan || !r.veld.bestelAan
    ? []
    : [
        ...r.pakket.map((p, i) => ({ id: `pakket${i}`, naam: munten(p.munten), cent: p.cent, munten: p.munten })),
        ...(r.veld.premAan && premiumAan
          ? [
              {
                id: 'premium',
                naam: artikelTekst('premium', r.veld.premDagen),
                cent: r.veld.premCent,
                dagen: r.veld.premDagen,
              },
            ]
          : []),
      ];
const ALPREMIUM = 'Je hebt al premium zonder einddatum.';
/** Mag deze speler dit voor geld bestellen? Dezelfde regels voor de nagespeelde betaling en voor Stripe. */
export function bestelbaar(
  r: Muntregels,
  id: string,
  cent: number,
  premium: Premium | undefined,
  premiumAan: boolean,
  nu: number,
): Bestelling | { fout: string } {
  if (!r.veld.proefAan) return { fout: 'Proefbetalen kan hier niet.' };
  const b = bestellijst(r, premiumAan).find((q) => q.id === id);
  if (!b) return { fout: 'Dit is nu niet te koop.' };
  if (b.cent !== cent) return { fout: `De prijs is veranderd. Het kost nu ${prijsTekst(b.cent)}.` };
  return b.dagen && !metPremium(premium, b.dagen, nu) ? { fout: ALPREMIUM } : b;
}
/** Geeft de speler wat is betaald. Met hetzelfde kenmerk verandert er niets, zodat een betaling nooit twee keer telt. */
export function lever(
  x: { beurs: Beurs; premium?: Premium },
  b: Bestelling,
  nu: number,
  ref: string,
): { beurs: Beurs; premium?: Premium; wat: string } | { fout: string } {
  if (x.beurs.log.some((q) => q.ref === ref)) return { ...x, wat: b.naam };
  const wat = `Proefbetaling van ${prijsTekst(b.cent)}: ${b.dagen ? b.naam : 'pakket credits'}`;
  if (b.munten) {
    const beurs = schrijf(x.beurs, b.munten, wat, nu, ref);
    return 'fout' in beurs ? beurs : { ...x, beurs, wat: b.naam };
  }
  // Wie intussen premium zonder einddatum kreeg, houdt dat.
  const premium = metPremium(x.premium, b.dagen!, nu) ?? x.premium;
  // Er gaan geen credits om, maar het staat wel in het overzicht.
  return {
    beurs: { ...x.beurs, log: [{ t: nu, b: 0, wat, ref }, ...x.beurs.log].slice(0, MAXLOG) },
    ...(premium ? { premium } : {}),
    wat: b.naam,
  };
}
/**
 * Doet alsof er is betaald, om het bestellen te kunnen proberen. `test` komt van de server en is alleen op de testsite waar.
 * Dit is geen betaaldienst: er gaat geen geld om, en met `BETAALDIENST` heeft het niets te maken.
 */
export function proefKoop(
  r: Muntregels,
  id: string,
  cent: number,
  x: { beurs: Beurs; premium?: Premium },
  premiumAan: boolean,
  test: boolean,
  nu: number,
  ref: string,
): { beurs: Beurs; premium?: Premium; wat: string } | { fout: string } {
  if (!test) return { fout: 'Proefbetalen kan hier niet.' };
  if (x.beurs.log.some((q) => q.ref === ref)) return { ...x, wat: '' };
  const b = bestelbaar(r, id, cent, x.premium, premiumAan, nu);
  return 'fout' in b ? b : lever(x, b, nu, ref);
}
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
  if (!r.aan) return { fout: 'Credits staan nu uit.' };
  if (!Object.hasOwn(ARTIKEL, k) || !teKoop(r, k, premiumAan) || naarWaarde(k))
    return { fout: 'Dit is nu niet te koop.' };
  const { prijs, n } = r.artikel[k],
    wat = artikelTekst(k, n);
  if (x.beurs.log.some((q) => q.ref === ref)) return { ...x, wat };
  if (x.beurs.saldo < prijs) return { fout: `Je komt ${munten(prijs - x.beurs.saldo)} tekort.` };
  const beurs = schrijf(x.beurs, -prijs, wat, nu, ref);
  if ('fout' in beurs) return beurs;
  const korps = structuredClone(x.korps);
  if (k === 'premium') {
    const premium = metPremium(x.premium, n, nu);
    return premium ? { beurs, korps, wat, premium } : { fout: 'Je hebt al premium zonder einddatum.' };
  }
  boek(korps, nu, 'Gekocht met credits', n);
  return { beurs, korps, wat, ...(x.premium ? { premium: x.premium } : {}) };
}
