import { jaTekst } from './eenheden';
import { GROEP, GROEPEN as WAGENGROEPEN, groepVan, type Groep as Wagengroep } from './groep';
import { jaagt, schaalNaam } from './bijzonder';
import { DIENSTEN, vast, vloot, type Eenheid } from './eenheden';
import { plekNaam } from './gebied';
import { BUITENVRAAG, BUITENVRAGEN, INFO, INFOS } from './instantie';
import { snelVan } from './nummers';
import { heeftInzet, soort, soortHier, type SoortId } from './meldingen';
import {
  adresKeuzes,
  beller,
  gebied,
  gesprekNu,
  kanBellen,
  incidentNu,
  kanTerug,
  klok,
  magAntwoord,
  nogOpen,
  nummerTekst,
  kanSturen,
  portoVoor,
  ritKeuze,
  takenVan,
  VAART,
  vrij,
  wachtrij,
  ziekenhuisKeuzes,
  type Actie,
  type Gesprek,
  type Incident,
  type Porto,
  type Spel,
  type Voor,
  kiesTekst,
  celKeuze,
  vrijeBureaus,
  magHeen,
} from './sim';
import { opKleur, type Standkleur } from './stand';
import { SOORTGROEPEN } from './soortgroepen';
import type { Beeldje, Blad, BladId, Dek, Lamp, Toets } from './toets';
import { GROEPEN, VRAGEN, type Groep } from './vragen';
import { zoekSoort } from './zoek';
import { EXTERN, type ExternId } from './zorg';

/** Iets wat de pc zelf doet, buiten het spel om. */
export type OpPc =
  | ['neemop', string]
  | ['scherm', 1 | 2 | 3 | 4 | 5]
  | ['kaart', string]
  | ['groot', string]
  | ['ziekenhuis', string]
  | ['geluid']
  | ['porto', Wagengroep]
  | ['stand', Partial<Dekstand>];
export interface Doe {
  a?: Actie[];
  pc?: OpPc[];
}
/** Wat het paneel zelf onthoudt: welke vragen en welke eenheden er staan. */
export interface Dekstand {
  /** gesprek waar `groep` bij hoort */ bij: string;
  groep: Groep | 'kies' | '';
  /** incident waar `een` bij hoort */ inc: string;
  een: number;
  /** alle incidenten in plaats van één */ lijst: boolean;
  /** gesprek of incident waar je nu de soort van kiest */ sbij: string;
  /** leeg, `kies` voor de groepen, `typ` voor het typveld, of een groep */ soort: string;
  /** wat er op de telefoon is getypt */ typ: string;
}
export const LEEGSTAND: Dekstand = { bij: '', groep: '', inc: '', een: 0, lijst: false, sbij: '', soort: '', typ: '' };
export interface Dekhulp {
  /** rijtijd in seconden */ tijd: (e: Eenheid, i: Incident) => number;
  waar: (i: Incident) => string;
  toestand: (i: Incident) => string;
  /** hoogste snelheid van de meldingen */ top: number;
  leidt: boolean;
  geluid: boolean;
  /** scherm dat nu op de pc staat */ scherm: number;
  /** dienst waar de porto op staat, of leeg */ porto: Wagengroep | '';
}

const minuten = (t: number): string => (t < 60 ? '1 min' : `${Math.round(t / 60)} min`),
  LIJN: Record<string, string> = {
    112: '112',
    zorg: 'Zorglijn',
    politie: 'Politielijn',
    oms: 'Brandmelder',
    uit: 'Jij belt',
  };
const naamVan = (i: Incident): string => (i.soort ? soort(i.soort).naam : 'Soort onbekend');
const LAMP: Record<Standkleur, Lamp> = { rood: 'rood', oranje: 'oranje', geel: 'geel', blauw: 'blauw', klaar: 'groen' };
/** Een eigen icoon per vraag, zodat je een toets herkent zonder te lezen. */
const ICOON: Record<string, Beeldje> = {
  adres: 'plek',
  plaats: 'kaart',
  naam: 'mens',
  tel: 'bel',
  waarmee: 'oog',
  binnen: 'mensen',
  vuur: 'vuur',
  rook: 'vuur',
  gebouw: 'gebouw',
  zon: 'zon',
  aantal: 'mensen',
  aanspreekbaar: 'mens',
  ademt: 'adem',
  letsel: 'zorg',
  leeftijd: 'klok',
  klachten: 'hart',
  dader: 'mens',
  signalement: 'oog',
  voertuig: 'wagen',
  vlucht: 'verder',
  veilig: 'schild',
  paal: 'plek',
  bekneld: 'mens',
  rijbaan: 'wagen',
  waarheen: 'plek',
  hoelaat: 'klok',
  zuurstof: 'adem',
  begeleid: 'mensen',
  spoed: 'klok',
  onderweg: 'wagen',
  reanimeer: 'hart',
  druk: 'zorg',
  huisarts: 'zorg',
  verwijs: 'bel',
  begin: 'lijst',
  brand: 'vuur',
  gewond: 'zorg',
  politie: 'schild',
  verkeer: 'wagen',
  zorg: 'hart',
  zeg: 'zeg',
};
/** Laatste snelkiesnamen zijn soms lang; een toets is klein. */
const kortNaam = (t: string): string => (t.length > 26 ? `${t.slice(0, 25).trim()}.` : t);

export function maakDek(x: Spel, ik: string, h: Dekhulp, d: Dekstand): { dek: Dek; doe: Map<string, Doe> } {
  const doe = new Map<string, Doe>(),
    mijn = takenVan(x, ik),
    g = gesprekNu(x, ik),
    i0 = incidentNu(x, ik),
    i = i0 && i0.status !== 'gesloten' ? i0 : undefined,
    inc = opKleur(x),
    stuurt = mijn.some((t) => t !== 'bel');
  const k = (id: string, t: string, o: Omit<Toets, 'id' | 't'> = {}, w: Doe = {}): Toets => {
    if (!o.uit) doe.set(id, w);
    return { id, t, ...o, ...(o.uit ? { k: 'uit' as const } : {}) };
  };
  const belt = wachtrij(x),
    wacht = x.gesprekken.filter((q) => q.status === 'wacht'),
    mijnBel = mijn.includes('bel'),
    rij = [...(mijnBel ? belt : []), ...wacht],
    open = i?.status === 'open' ? i : undefined;
  const opKaart = (plek: string | undefined, id: string): Toets =>
    k(`kaart:${id}`, 'Kaart', { i: 'kaart', s: 'op je pc' }, { pc: [plek ? ['kaart', plek] : ['scherm', 3]] });
  const pauze = (o: Partial<Toets> = {}): Toets =>
    x.vaart === 0
      ? k('stil:uit', 'Weer meldingen', { i: 'speel', k: 'groen', ...o }, { a: [{ d: 'stil', aan: false }] })
      : k('stil:aan', 'Pauze', { i: 'pauze', k: 'amber', s: 'meldingen', ...o }, { a: [{ d: 'stil', aan: true }] });
  const neem = (q: Gesprek, o: Partial<Toets> = {}): Toets => {
    const terug = q.status === 'wacht',
      oms = q.lijn === 'oms';
    return k(
      `neem:${q.id}`,
      terug ? 'Haal terug' : oms ? 'Neem aan' : 'Neem op',
      { i: 'bel', k: 'groen', ga: oms ? 'inzet' : 'vraag', ...o },
      { pc: [['neemop', q.id]] },
    );
  };
  const inctoets = (q: Incident, kleur: Standkleur, o: Partial<Toets> = {}): Toets =>
    k(
      `inc:${q.id}`,
      naamVan(q),
      {
        s: h.toestand(q),
        lamp: LAMP[kleur],
        c: q.prio ? String(q.prio) : '?',
        b: 2,
        ga: 'inzet',
        ...(q === i ? { k: 'blauw' as const } : {}),
        ...o,
      },
      { a: [{ d: 'kies', incident: q.id }], pc: [['stand', { lijst: false }]] },
    );
  /* ---------- Porto ---------- */
  const voor = (q: Pick<Porto, 'eenheid' | 'rol'>): boolean =>
    h.porto ? groepVan(vast(q.eenheid)) === h.porto : portoVoor(q, mijn);
  const wil = x.eenheden
    .flatMap((e) => (e.sa?.length ? [{ e, q: e.sa.find((s) => s.urgent) ?? e.sa[0] }] : []))
    .filter(({ e }) => (h.porto ? groepVan(vast(e.id)) === h.porto : mijn.includes(groepVan(vast(e.id)))))
    .sort((a, b) => Number(b.q.urgent) - Number(a.q.urgent) || a.q.t - b.q.t);
  const vraagt = x.porto.filter((p) => p.vraag && p.antwoord === undefined && voor(p)),
    zegt = [...x.porto].reverse().find((p) => magAntwoord(x, p) && voor(p));

  /* ---------- Bellen ---------- */
  const snel = (n: number): Toets[] =>
    snelVan(x.kamer)
      .slice(0, n)
      .map((q) => {
        const s = open ? x.zaken[open.zaak].extern[q.wie] : undefined,
          al = s?.gebeld !== undefined;
        return k(
          `snel:${q.toets}:${open?.id ?? ''}`,
          kortNaam(q.naam),
          {
            c: String(q.toets),
            ...(al
              ? { k: 'klaar', s: s?.er ? 'is er' : s?.komt ? `komt ${klok(x, s.komt, false)}` : 'gebeld' }
              : s?.gevraagd && !s.op
                ? { k: 'amber', s: 'gevraagd' }
                : {}),
            ga: 'vraag',
            ...(!open || !kanBellen(x, ik) || al ? { uit: true as const } : {}),
          },
          open ? { a: [{ d: 'bel', wie: q.wie, incident: open.id, toets: q.toets }] } : {},
        );
      });
  const ophangen = (o: Partial<Toets> = {}): Toets =>
    k('ophangen', 'Ophangen', { i: 'op', k: 'rood', ...o }, { a: [{ d: 'ophangen' }] });
  const rijtje = rij
    .slice(g ? 0 : 1, g ? 4 : 2)
    .map((q) => neem(q, { b: 2, t: gebied(x, q), s: q.status === 'wacht' ? 'in de wacht' : LIJN[q.lijn] }));
  const bel: Blad = g
    ? {
        kop: 'In gesprek',
        toon: 'let',
        sinds: g.opgenomen,
        groot: g.extern ? beller(x, g).naam : `${LIJN[g.lijn]} uit ${gebied(x, g)}`,
        klein: rij.length ? 'Neem je een ander op, dan gaat je beller in de wacht.' : nummerTekst(x, g),
        l: [
          ...(g.extern
            ? [ophangen({ b: 4, h: 2 })]
            : [
                ophangen({ b: 2, h: 2 }),
                k(
                  'wacht',
                  'In de wacht',
                  { i: 'pauze', k: 'amber', s: 'bel intussen iemand', b: 2, h: 2 },
                  { a: [{ d: 'wacht' }] },
                ),
              ]),
          ...rijtje,
          ...(rijtje.length % 2
            ? [pauze(), opKaart(open?.plek, 'bel')]
            : [pauze({ b: 2 }), { ...opKaart(open?.plek, 'bel'), b: 2 as const }]),
        ],
      }
    : rij.length
      ? {
          kop: rij[0].status === 'wacht' ? 'In de wacht' : 'De telefoon gaat',
          toon: 'gaat',
          sinds: rij[0].status === 'wacht' ? rij[0].wachtOp : rij[0].begon,
          groot: rij[0].lijn === 'oms' ? gebied(x, rij[0]) : `${LIJN[rij[0].lijn]} uit ${gebied(x, rij[0])}`,
          klein: `${rij[0].lijn === 'oms' ? 'Automatische brandmelding' : nummerTekst(x, rij[0])}${rij.length > 1 ? `. Er ${rij.length === 2 ? 'wacht' : 'wachten'} nog ${rij.length - 1}.` : ''}`,
          l: [
            neem(rij[0], { b: 4, h: 3 }),
            ...(rijtje.length
              ? rijtje
              : [k('scherm:1', 'Telefoon', { i: 'bel', s: 'op je pc', b: 2 }, { pc: [['scherm', 1]] })]),
            pauze(),
            opKaart(undefined, 'bel'),
          ],
        }
      : {
          kop: 'Geen oproepen',
          toon: 'rustig',
          groot: 'Niemand aan de lijn',
          klein: open
            ? `Bellen gaat over ${naamVan(open).toLowerCase()}, ${open.id}.`
            : 'Een instantie bel je over een open incident.',
          l: [
            ...snel(8),
            pauze({ b: 2 }),
            k('scherm:1', 'Telefoon', { i: 'bel', s: 'op je pc', b: 2 }, { pc: [['scherm', 1]] }),
          ],
        };

  const stand = (s: Partial<Dekstand>): Doe => ({ pc: [['stand', s]] });
  /* ---------- De soort kiezen ---------- */
  /** De knop die het kiezen opent. Hij zegt alleen wat er al gekozen is, nooit wat past. */
  const soortKnop = (bij: string, nu: SoortId | undefined, kort = false): Toets =>
    k(
      `srt:${bij}`,
      kort ? 'Soort' : nu ? soort(nu).naam : 'Kies de soort',
      {
        i: nu && !kort ? 'ok' : 'lijst',
        k: nu ? (kort ? 'gewoon' : 'klaar') : 'amber',
        s: nu ? (kort ? 'wijzigen' : 'Tik om te wijzigen') : kort ? 'kies' : 'Nog niet gekozen',
        ...(kort ? {} : { b: 4 as const }),
      },
      stand({ sbij: bij, soort: 'kies', typ: '' }),
    );
  /** Groepen, de soorten van een groep, of wat er past bij wat iemand typt. */
  const soortBlad = (
    bij: string,
    nu: SoortId | undefined,
    basis: Pick<Blad, 'kop' | 'toon' | 'sinds'>,
    zet: (s: SoortId) => Doe,
  ): Blad => {
    const naar = (s: string): Doe => stand({ sbij: bij, soort: s, typ: '' }),
      typ = (b?: 2 | 4): Toets =>
        k(`srt:${bij}:typ`, 'Typ de soort', { i: 'zeg', k: 'blauw', b, typ: bij }, naar('typ')),
      terug = (t: string, s: string, b: 2 | 4 | undefined = 2): Toets =>
        k(`srt:${bij}:${s || 'weg'}`, t, { i: 'terug', b }, naar(s)),
      keus = (id: SoortId): Toets => {
        const w = zet(id);
        return k(
          `srt:${bij}:=${id}`,
          soort(id).naam,
          { b: 2, lamp: soort(id).dienst, ...(id === nu ? { k: 'klaar' as const } : {}) },
          { a: w.a, pc: [...(w.pc ?? []), ['stand', { sbij: '', soort: '', typ: '' }]] },
        );
      },
      groep = SOORTGROEPEN.find((q) => q.id === d.soort);
    if (d.soort === 'typ') {
      const l = zoekSoort(d.typ, 6);
      return {
        ...basis,
        groot: 'Typ de soort',
        klein: !d.typ.trim()
          ? 'Bijvoorbeeld brand of gevallen. Een tikfout maakt niet uit.'
          : l.length
            ? 'Tik op wat het is.'
            : 'Niets gevonden. Probeer een ander woord.',
        typ: bij,
        l: [...l.map(keus), terug('Terug naar de groepen', 'kies', 4)],
      };
    }
    const groepen = SOORTGROEPEN.filter((q) => q.l.some(soortHier)),
      // Met de marechaussee en bijzonder werk erbij moet alles nog steeds op één scherm passen.
      vol = groepen.length > 10;
    if (groep)
      return {
        ...basis,
        groot: groep.naam,
        klein: 'Kies de soort',
        l: [...groep.l.filter(soortHier).map(keus), terug('Andere groep', 'kies'), typ(2)],
      };
    return {
      ...basis,
      groot: 'Wat voor melding is het?',
      klein: nu ? `Nu: ${soort(nu).naam}` : 'Kies een groep, of typ een woord',
      l: [
        ...(vol ? [] : [typ(groepen.length > 9 ? 2 : 4)]),
        ...groepen.map((q) => k(`srt:${bij}:${q.id}`, q.naam, { i: q.i, b: 2, lamp: q.lamp }, naar(q.id))),
        ...(vol ? [typ(), { ...terug('Terug', ''), b: undefined }] : [terug('Terug', '')]),
      ],
    };
  };

  /* ---------- Vragen ---------- */
  const vraag = (): Blad => {
    if (!g)
      return {
        kop: 'Geen gesprek',
        toon: 'rustig',
        groot: rij.length ? 'Neem eerst op' : 'Er is niemand aan de lijn',
        klein: rij.length ? '' : 'Tijdens een gesprek staan hier je vragen.',
        l: rij.length ? [neem(rij[0], { b: 4, h: 3 }), ...rijtje] : [],
      };
    const zei = g.regels.findLast((r) => r.w === 'b')?.t ?? '...',
      kop = `${g.extern ? beller(x, g).naam : `${LIJN[g.lijn]}, ${gebied(x, g)}`}`;
    if (g.extern) {
      const s = x.zaken[g.zaak].extern[g.extern],
        mist = s?.af ? [] : nogOpen(x, g);
      return {
        kop,
        toon: 'let',
        sinds: g.opgenomen,
        groot: zei,
        klein: mist.length
          ? `Wil nog ${mist.length} ${mist.length === 1 ? 'ding' : 'dingen'} weten`
          : s?.komt !== undefined
            ? `Komt om ${klok(x, s.komt, false)}`
            : '',
        l: [
          ...INFOS.map((q) =>
            k(
              `geef:${q}`,
              INFO[q].kort,
              {
                i: 'zeg',
                ...(s?.info?.includes(q) ? { k: 'klaar' as const } : mist[0] === q ? { k: 'blauw' as const } : {}),
              },
              { a: [{ d: 'geefdoor', wat: q }] },
            ),
          ),
          ...BUITENVRAGEN.map((q) =>
            k(`buiten:${q}`, BUITENVRAAG[q].kort, { i: 'vraag' }, { a: [{ d: 'vraagbuiten', wat: q }] }),
          ),
          opKaart(open?.plek, 'bel'),
          ophangen({ b: 4 }),
        ],
      };
    }
    const vast2 = g.incident ? x.incidenten.find((q) => q.id === g.incident) : undefined,
      veld: Voor = vast2 ?? g.voor,
      zet = (v: Voor): Doe => ({ a: [vast2 ? { d: 'form', incident: vast2.id, veld: v } : { d: 'voor', veld: v }] });
    if (d.soort && d.sbij === g.id)
      return soortBlad(g.id, veld.soort, { kop, toon: 'let', sinds: g.opgenomen }, (s) => zet({ soort: s }));
    const groep: Groep | 'kies' =
        d.bij === g.id && d.groep ? d.groep : g.lijn === 'zorg' || g.lijn === 'politie' ? 'zorg' : 'begin',
      naar = (q: Dekstand['groep']): Doe => stand({ bij: g.id, groep: q });
    const q = (id: string, anders: Beeldje = 'vraag', o: Partial<Toets> = {}): Toets => {
      const v = VRAGEN.find((y) => y.id === id)!;
      return k(
        `vraag:${id}`,
        id === 'tel' ? 'Nummer' : v.kort,
        { i: ICOON[id] ?? anders, ...(g.gevraagd.includes(id) ? { k: 'klaar' as const } : {}), ...o },
        { a: [{ d: 'vraag', id }] },
      );
    };
    const keuze = !veld.plek || !veld.nr ? adresKeuzes(x, g)[0] : undefined,
      rit = ritKeuze(x, g),
      ritOver =
        rit && ((rit.naar && veld.rit?.naar !== rit.naar) || (rit.op !== undefined && veld.rit?.op !== rit.op))
          ? rit
          : null;
    const over = keuze
      ? k(
          `over:${keuze.plek}:${keuze.nr ?? ''}`,
          'Neem adres over',
          { i: 'plek', k: 'blauw' },
          zet({ plek: keuze.plek, nr: keuze.nr }),
        )
      : ritOver
        ? k(
            `rit:${ritOver.naar ?? ''}:${ritOver.op ?? ''}`,
            'Neem rit over',
            { i: 'wagen', k: 'blauw' },
            zet({
              rit: { ...veld.rit, ...ritOver },
              ...(veld.soort ? {} : { soort: g.lijn === 'politie' ? 'arrestant' : 'vervoer' }),
            }),
          )
        : k(
            'over',
            veld.plek ? 'Adres staat erin' : 'Nog geen adres',
            veld.plek ? { i: 'ok', k: 'klaar' } : { i: 'plek', uit: true },
          );
    const prio = ([1, 2, 3] as const).map((n) =>
      k(
        `prio:${n}`,
        'Prioriteit',
        { c: String(n), ...(veld.prio === n ? { k: 'blauw' as const } : {}) },
        zet({ prio: n }),
      ),
    );
    const maak = vast2
      ? k(
          `naar:${vast2.id}`,
          'Kies eenheden',
          { i: 'wagen', k: 'groen', b: 3, ga: 'inzet' },
          {
            a: [{ d: 'kies', incident: vast2.id }],
            pc: [
              ['scherm', 2],
              ['stand', { lijst: false }],
            ],
          },
        )
      : veld.plek && veld.soort
        ? k(
            'maak',
            'Maak incident',
            { i: 'plus', k: 'groen', b: 3, ga: 'inzet' },
            {
              a: [{ d: 'maak' }],
              pc: [
                ['scherm', 2],
                ['stand', { lijst: false }],
              ],
            },
          )
        : k('maak', 'Maak incident', {
            i: 'plus',
            b: 3,
            uit: true,
            s: veld.plek ? 'Kies eerst de soort' : veld.soort ? 'Vul eerst het adres in' : 'Adres en soort nodig',
          });
    const slot = [maak, ophangen()],
      onderwerp = GROEPEN.find(([y]) => y === groep)?.[1] ?? '';
    const l =
      groep === 'kies'
        ? [
            ...GROEPEN.map(([y, n]) => k(`groep:${y}`, n, { b: 2, i: ICOON[y] ?? 'vraag' }, naar(y))),
            k('groep:', 'Terug', { b: 2, i: 'terug', k: 'uit' }, naar('')),
          ]
        : groep === 'zeg'
          ? [
              ...VRAGEN.filter((y) => y.groep === 'zeg').map((y) => q(y.id, 'zeg')),
              k('groep:kies', 'Onderwerpen', { b: 4, i: 'lijst' }, naar('kies')),
            ]
          : (() => {
              const v = VRAGEN.filter((y) => y.groep === groep).map((y) => q(y.id)),
                vul = 6 - v.length;
              if (vul > 0)
                v.push(
                  ...VRAGEN.filter((y) => y.groep === 'begin')
                    .slice(0, vul)
                    .map((y) => q(y.id)),
                );
              // Veel vragen? Dan staan deze twee alleen bij Zeg iets, zodat alles op één scherm past.
              const ruim = v.length <= 6;
              return [
                ...v,
                k('groep:zeg', 'Zeg iets', { i: 'zeg' }, naar('zeg')),
                k('groep:kies', 'Andere vragen', { i: 'lijst' }, naar('kies')),
                ...(ruim
                  ? [q('rustig', 'zeg', { b: 2 }), q(g.lijn === '112' ? 'opvang' : 'onderweg', 'zeg', { b: 2 })]
                  : []),
                { ...over, rij: true as const },
                ...prio,
                soortKnop(g.id, veld.soort),
              ];
            })();
    return {
      kop,
      toon: 'let',
      sinds: g.opgenomen,
      groot: zei,
      klein: keuze
        ? `Genoemd: ${keuze.tekst}`
        : [
            groep === 'kies' ? 'Kies een onderwerp' : groep === 'begin' ? '' : onderwerp,
            veld.soort ? soort(veld.soort).naam : '',
          ]
            .filter(Boolean)
            .join(', '),
      l: [...l, ...slot],
    };
  };

  /* ---------- Inzet ---------- */
  const lijst = (): Blad => ({
    kop: `${inc.length} ${inc.length === 1 ? 'incident' : 'incidenten'} open`,
    toon: inc.some((q) => q.kleur === 'rood') ? 'let' : 'rustig',
    groot: inc.length ? 'Kies een incident' : 'Er staan geen incidenten open',
    klein:
      inc.length > 10
        ? 'De tien dringendste staan hier.'
        : inc.length
          ? ''
          : 'Een incident maak je tijdens een gesprek.',
    l: inc.slice(0, 10).map(({ i: q, kleur }) => inctoets(q, kleur)),
  });
  const inzet = (): Blad => {
    if (d.lijst || !i) return lijst();
    const ander = inc.filter((q) => q.i !== i),
      kleur = inc.find((q) => q.i === i)?.kleur,
      onder: Toets[] = [
        ...(ander[0] ? [inctoets(ander[0].i, ander[0].kleur)] : []),
        ...(ander.length > 1
          ? [k('lijst', 'Alle incidenten', { b: 2, c: String(inc.length) }, stand({ lijst: true }))]
          : []),
      ];
    const kop = `${i.prio ? `Prio ${i.prio}` : 'Geen prioriteit'}, ${h.toestand(i).replace(/^./, (c) => c.toLowerCase())}`,
      basis = {
        kop,
        toon: (kleur === 'rood' ? 'let' : kleur === 'klaar' ? 'goed' : 'gaat') as Blad['toon'],
        sinds: i.status === 'open' ? i.gemaakt : undefined,
        groot: naamVan(i),
        klein: h.waar(i),
      };
    if (i.status === 'afgehandeld')
      return {
        ...basis,
        l: [
          k(
            `sluit:${i.id}`,
            'Sluit incident',
            { i: 'ok', k: 'groen', b: 4, h: 2 },
            { a: [{ d: 'sluit', incident: i.id }] },
          ),
          ...onder,
        ],
      };
    if (d.soort && d.sbij === i.id && stuurt)
      return soortBlad(i.id, i.soort, { kop, toon: basis.toon, sinds: basis.sinds }, (s) => ({
        a: [{ d: 'form', incident: i.id, veld: { soort: s } }],
      }));
    const eigen = !!i.soort && heeftInzet(i.soort),
      hoofd = i.soort && soort(i.soort).dienst,
      mis: Toets[] = x.eenheden
        .filter((e) => e.mislukt && e.incident === i.id && mijn.includes(groepVan(vast(e.id))))
        .slice(0, 2)
        .map((e) =>
          k(
            `weer:${i.id}:${e.id}`,
            e.id,
            { c: '!', k: 'rood', s: 'opnieuw' },
            { a: [{ d: 'opnieuw', incident: i.id, eenheid: e.id }] },
          ),
        );
    const tijd = new Map(x.eenheden.map((e) => [e.id, i.plek ? h.tijd(e, i) : 0])),
      kan = x.eenheden
        .filter((e) => mijn.includes(groepVan(vast(e.id))) && magHeen(x, i, e) && (vrij(e) || i.keuze.includes(e.id)))
        .sort(
          (a, b) =>
            Number(i.keuze.includes(b.id)) - Number(i.keuze.includes(a.id)) ||
            Number(vast(b.id).dienst === hoofd) - Number(vast(a.id).dienst === hoofd) ||
            DIENSTEN.indexOf(vast(a.id).dienst) - DIENSTEN.indexOf(vast(b.id).dienst) ||
            tijd.get(a.id)! - tijd.get(b.id)!,
        );
    const ruim = 8 - mis.length,
      per = kan.length > ruim ? ruim - 1 : ruim,
      bladen = Math.max(1, Math.ceil(kan.length / per)),
      nr = d.inc === i.id ? d.een % bladen : 0,
      n = i.keuze.filter((q) => mijn.includes(groepVan(vast(q)))).length;
    const een = kan.slice(nr * per, nr * per + per).map((e) =>
      k(
        `een:${i.id}:${e.id}`,
        e.id,
        {
          c: e.status,
          s: i.plek ? minuten(tijd.get(e.id)!) : undefined,
          lamp: vast(e.id).dienst,
          ...(i.keuze.includes(e.id) ? { k: 'blauw' as const } : {}),
        },
        { a: [{ d: 'keuze', incident: i.id, eenheid: e.id }] },
      ),
    );
    const alarm: Toets[] = !stuurt
      ? []
      : !i.prio
        ? [
            ...([1, 2, 3] as const).map((p) =>
              k(
                `iprio:${i.id}:${p}`,
                'Prioriteit',
                { c: String(p), h: 2 },
                { a: [{ d: 'form', incident: i.id, veld: { prio: p } }] },
              ),
            ),
            k(`alarm:${i.id}`, 'Alarmeer', { i: 'alarm', h: 2, uit: true, s: 'kies eerst prio' }),
          ]
        : [
            k(
              `alarm:${i.id}`,
              `Alarmeer${n ? ` (${n})` : ''}`,
              {
                i: 'alarm',
                b: 4,
                h: 2,
                ...(n && i.plek
                  ? { k: 'groen' as const }
                  : { uit: true as const, s: i.plek ? 'Kies eerst eenheden' : 'Het adres ontbreekt nog' }),
              },
              { a: [{ d: 'alarmeer', incident: i.id }] },
            ),
          ];
    return {
      ...basis,
      l: [
        ...mis,
        ...een,
        ...(bladen > 1
          ? [
              k(
                `een+:${i.id}`,
                'Meer eenheden',
                { i: 'verder', s: `${nr + 1} van ${bladen}` },
                stand({ inc: i.id, een: nr + 1 }),
              ),
            ]
          : []),
        ...(eigen
          ? [
              k(
                `voorstel:${i.id}`,
                'Mijn voorstel',
                {
                  i: 'ok',
                  ...(stuurt ? {} : { b: 2 as const }),
                  rij: true,
                  ...(!i.plek || !stuurt ? { uit: true as const } : {}),
                },
                { a: [{ d: 'voorstel', incident: i.id }], pc: [['stand', { inc: i.id, een: 0 }]] },
              ),
            ]
          : []),
        k(
          `leeg:${i.id}`,
          'Leeg',
          { i: 'leeg', ...(eigen ? {} : { rij: true }), ...(i.keuze.length ? {} : { uit: true as const }) },
          { a: [{ d: 'leeg', incident: i.id }] },
        ),
        ...(stuurt ? [soortKnop(i.id, i.soort, true)] : []),
        opKaart(i.plek, i.id),
        ...alarm,
        ...onder,
      ],
    };
  };

  /* ---------- Porto ---------- */
  const tel = (dn: Wagengroep): number =>
    x.eenheden.filter((e) => e.sa?.length && groepVan(vast(e.id)) === dn).length +
    x.porto.filter((p) => p.vraag && p.antwoord === undefined && groepVan(vast(p.eenheid)) === dn).length;
  const diensten = WAGENGROEPEN.filter((q) => vloot().some((v) => groepVan(v) === q)).map((q) => {
    const n = tel(q);
    return k(
      `dienst:${q}`,
      GROEP[q],
      { c: String(n), lamp: q, s: n ? 'open' : 'rustig', ...(h.porto === q ? { k: 'blauw' as const } : {}) },
      { pc: [['porto', q]] },
    );
  });
  const rondvraag = (e: string): Toets[] =>
    (
      [
        ['sitrep', 'Hoe is het bij jullie?', 'vraag'],
        ['nodig', 'Hulp nodig?', 'plus'],
      ] as const
    ).map(([w, t, b]) => k(`vr:${e}:${w}`, t, { i: b, b: 2 }, { a: [{ d: 'opdracht', eenheid: e, wat: w }] }));
  const over = (id?: string): string => {
    const q = x.incidenten.find((y) => y.id === id);
    return q ? `${naamVan(q)}, ${h.waar(q)}` : '';
  };
  const antwoord = (p: Porto): Toets[] => {
    const q = x.incidenten.find((y) => y.id === p.incident && y.status !== 'gesloten'),
      klaar = (t: string, o: Partial<Toets> = {}): Toets =>
        k(`ok:${p.id}`, t, { i: 'ok', k: 'groen', b: 4, h: 2, ...o }, { a: [{ d: 'porto', id: p.id }] });
    if (!p.vraag)
      return [
        klaar('Begrepen'),
        k(
          `hoogte:${p.id}`,
          'Houd me op de hoogte',
          { i: 'klok', b: 2 },
          { a: [{ d: 'porto', id: p.id, zeg: 'hoogte' }] },
        ),
        k(`goed:${p.id}`, 'Goed gedaan', { i: 'ok', b: 2 }, { a: [{ d: 'porto', id: p.id, zeg: 'goed' }] }),
      ];
    if (p.soort === 'cel') {
      const e = x.eenheden.find((y) => y.id === p.eenheid);
      if (!e || !celKeuze(x, e)) return [klaar(jaTekst(p))];
      return [
        ...vrijeBureaus(x, e, 4).map((b) =>
          k(
            `cel:${p.id}:${b.id}`,
            `Naar ${plekNaam(b.id)}`,
            { i: 'gebouw', k: 'groen', b: 2, s: `${b.vrij} vrij, ${minuten(b.tijd)}` },
            { a: [{ d: 'arrestant', eenheid: e.id, naar: b.id }] },
          ),
        ),
        k(`vrij:${p.id}`, 'Laat vrij', { i: 'terug', k: 'rood', b: 2 }, { a: [{ d: 'arrestant', eenheid: e.id }] }),
        klaar(jaTekst(p), { b: 2, h: undefined, k: 'gewoon' }),
      ];
    }
    if (p.soort === 'bestemming' || p.soort === 'bed') {
      const pat = x.patienten.find((y) => y.id === p.pat),
        l =
          pat?.gemeld && pat.mee
            ? ziekenhuisKeuzes(x, pat)
                .filter((z) => z.van > 0)
                .slice(0, 5)
            : [];
      return [
        ...l.map((z) =>
          k(
            `zh:${pat!.id}:${z.plek.id}`,
            plekNaam(z.plek.id),
            { i: 'zorg', b: 2, s: `${z.vrij} vrij, ${minuten(z.tijd)}`, ...(z.kan ? {} : { k: 'uit' as const }) },
            { a: [{ d: 'bestemming', pat: pat!.id, plek: z.plek.id }] },
          ),
        ),
        k(
          `zhpc:${p.id}`,
          'Alle ziekenhuizen',
          { i: 'gebouw', b: 2, s: 'op je pc' },
          { pc: [['ziekenhuis', p.pat ?? '']] },
        ),
      ];
    }
    const haast =
      p.soort === 'erger' && p.x && q?.status === 'open' && q.prio && q.prio > p.x
        ? k(
            `haast:${p.id}`,
            `Zet op prioriteit ${p.x}`,
            { i: 'alarm', k: 'groen', b: 4 },
            { a: [{ d: 'form', incident: q.id, veld: { prio: p.x as 1 | 2 } }] },
          )
        : undefined;
    if (p.soort === 'mee' && q?.status === 'open' && kanTerug(x, x.zaken[q.zaak]).length)
      return [
        k(
          `mee:${p.id}`,
          'Stuur terug',
          { i: 'terug', k: 'groen', b: 4, h: 2 },
          {
            a: [
              { d: 'mee', incident: q.id },
              { d: 'porto', id: p.id },
            ],
          },
        ),
        klaar('Begrepen', { b: 4, h: undefined, k: 'gewoon' }),
      ];
    if (p.soort === 'jacht' && q?.status === 'open')
      return [
        k(
          `staak:${p.id}`,
          'Stop de achtervolging',
          { i: 'terug', k: 'rood', b: 4, h: 2 },
          { a: [{ d: 'staak', incident: q.id }] },
        ),
        klaar(jaTekst(p), { b: 4, h: undefined }),
      ];
    if (q && kanSturen(p, mijn))
      return [
        ...(haast ? [haast] : []),
        k(
          `rol:${p.id}`,
          `Kies ${kiesTekst(p)}`,
          { i: 'wagen', k: 'groen', b: 4, h: 2, ga: 'inzet' },
          {
            a: [{ d: 'voorstel', incident: q.id, rol: p.rol, bericht: p.id }],
            pc: [
              ['scherm', 2],
              ['stand', { lijst: false, inc: q.id, een: 0 }],
            ],
          },
        ),
        klaar('Begrepen', { b: 4, h: undefined, k: 'gewoon' }),
      ];
    if (p.extern && q)
      return [
        k(
          `belx:${p.id}`,
          `Bel ${EXTERN[p.extern as ExternId].bel}`,
          {
            i: 'bel',
            b: 4,
            h: 2,
            ga: 'vraag',
            ...(g ? { uit: true as const, s: 'Je bent nog in gesprek' } : { k: 'groen' as const }),
          },
          {
            a: [
              { d: 'porto', id: p.id },
              { d: 'bel', wie: p.extern as ExternId, incident: q.id },
            ],
            pc: [['scherm', 1]],
          },
        ),
        klaar('Begrepen', { b: 4, h: undefined, k: 'gewoon' }),
      ];
    if (q?.status === 'open' && (p.soort === 'schaal' || p.soort === 'grip' || p.soort === 'alert')) {
      const n = p.x ?? 1;
      return [
        k(
          `groot:${p.id}`,
          p.soort === 'schaal'
            ? `Schaal op naar ${schaalNaam(n, q.soort).toLowerCase()}`
            : p.soort === 'grip'
              ? `Kondig GRIP ${n} af`
              : 'Verstuur NL-Alert',
          { i: 'alarm', k: 'groen', b: 4, h: 2 },
          {
            a: [
              p.soort === 'schaal'
                ? { d: 'schaal', incident: q.id, x: n }
                : p.soort === 'grip'
                  ? { d: 'grip', incident: q.id, x: n }
                  : { d: 'waarschuw', incident: q.id, soort: 'nl' },
            ],
          },
        ),
        klaar('Begrepen', { b: 2, h: undefined, k: 'gewoon' }),
        k(`grootpc:${q.id}`, 'Opschalen', { i: 'lijst', b: 2, s: 'op je pc' }, { pc: [['groot', q.id]] }),
      ];
    }
    return [
      klaar(jaTekst(p)),
      ...(q && jaagt(x, q)
        ? [k(`grootpc:${q.id}`, 'Achtervolging', { i: 'oog', b: 4, s: 'op je pc' }, { pc: [['groot', q.id]] })]
        : []),
    ];
  };
  const porto = (): Blad => {
    const w = wil[0],
      p = vraagt.find((y) => y.soort !== 'bestemming') ?? vraagt[0] ?? zegt,
      staart = [...diensten, ...(diensten.length > 3 ? [] : [opKaart(undefined, 'porto')])];
    if (w && (w.q.urgent || !vraagt.length))
      return {
        kop: w.q.urgent ? 'Dringende spraakaanvraag' : 'Spraakaanvraag',
        toon: w.q.urgent ? 'let' : 'gaat',
        groot: `${w.e.id} wil iets zeggen`,
        klein: over(w.q.incident),
        l: [
          k(
            `kom:${w.e.id}`,
            'Kom maar',
            { i: 'porto', k: w.q.urgent ? 'rood' : 'groen', b: 4, h: 2 },
            { a: [{ d: 'kom', eenheid: w.e.id }] },
          ),
          ...wil
            .slice(1, 5)
            .map(({ e, q }) =>
              k(
                `kom:${e.id}`,
                e.id,
                { i: 'porto', b: 2, lamp: vast(e.id).dienst, s: q.urgent ? 'dringend' : 'wacht' },
                { a: [{ d: 'kom', eenheid: e.id }] },
              ),
            ),
          ...staart,
        ],
      };
    if (p)
      return {
        kop: p.eenheid,
        toon: p.vraag ? 'let' : 'goed',
        groot: p.tekst,
        klein: over(p.incident),
        l: [
          ...antwoord(p),
          ...(w
            ? [
                k(
                  `kom:${w.e.id}`,
                  w.e.id,
                  { i: 'porto', k: 'amber', b: 4, s: 'wil iets zeggen' },
                  { a: [{ d: 'kom', eenheid: w.e.id }] },
                ),
              ]
            : p.vraag
              ? []
              : rondvraag(p.eenheid)),
          ...staart,
        ],
      };
    const mee = open ? open.eenheden.filter((e) => mijn.includes(groepVan(vast(e)))).slice(0, 1) : [];
    return {
      kop: 'Geen spraakaanvraag',
      toon: 'rustig',
      groot: 'Stil op de porto',
      klein: mee.length
        ? `Vraag iets aan ${mee[0]}, ${naamVan(open!).toLowerCase()}`
        : 'Wil een eenheid iets zeggen, dan zie je dat hier.',
      l: [...mee.flatMap(rondvraag), ...staart],
    };
  };

  /* ---------- Meer ---------- */
  const vrijN = x.eenheden.filter(vrij).length,
    v = x.vaart ?? 1,
    po = x.eenheden.filter((e) => vast(e.id).dienst === 'po'),
    rondjes = po.some((e) => e.surv);
  const meer: Blad = {
    kop: rij.length ? 'De telefoon gaat' : g ? 'In gesprek' : 'Geen oproepen',
    toon: rij.length ? 'gaat' : 'rustig',
    groot: rij.length || g || wil.length || inc.some((q) => q.kleur === 'rood') ? 'Er is werk' : 'Het is rustig',
    klein: `${vrijN} ${vrijN === 1 ? 'eenheid' : 'eenheden'} vrij, ${inc.length} ${inc.length === 1 ? 'incident' : 'incidenten'} open`,
    l: [
      ...(
        [
          [3, 'Kaart', 'kaart'],
          [2, 'Incidenten', 'lijst'],
          [4, 'Eenheden', 'wagen'],
          [5, 'Zorg', 'zorg'],
        ] as const
      ).map(([n, t, b]) =>
        k(
          `scherm:${n}`,
          t,
          { i: b, s: 'op je pc', ...(h.scherm === n ? { k: 'blauw' as const } : {}) },
          { pc: [['scherm', n]] },
        ),
      ),
      pauze({ b: 2 }),
      k(
        'geluid',
        h.geluid ? 'Geluid uit' : 'Geluid aan',
        { i: h.geluid ? 'stil' : 'geluid', b: 2, s: 'op je pc' },
        { pc: [['geluid']] },
      ),
      ...VAART.filter((n) => n <= h.top).map((n) =>
        k(
          `vaart:${n}`,
          'Meldingen',
          {
            c: `${n}x`,
            ...(v === n ? { k: 'blauw' as const } : {}),
            ...(h.leidt ? {} : { uit: true as const }),
            ...(h.top <= 2 ? { b: h.top === 1 ? (4 as const) : (2 as const) } : {}),
          },
          { a: [{ d: 'vaart', x: n }] },
        ),
      ),
      ...(po.length && mijn.includes('po')
        ? [
            k(
              `surv:${rondjes ? 'uit' : 'aan'}`,
              rondjes ? 'Stop surveilleren' : 'Politie surveilleert',
              { i: 'oog', lamp: 'po', b: 2 },
              { a: [{ d: 'surveilleer', eenheid: 'po', aan: !rondjes }] },
            ),
          ]
        : []),
      k(
        'scherm:1',
        'Telefoon',
        { i: 'bel', s: 'op je pc', b: 2, ...(h.scherm === 1 ? { k: 'blauw' as const } : {}) },
        { pc: [['scherm', 1]] },
      ),
    ],
  };

  const nu: BladId = g
    ? 'vraag'
    : wil[0]?.q.urgent
      ? 'porto'
      : rij.length
        ? 'bel'
        : open && !open.ingezet.length && stuurt
          ? 'inzet'
          : wil.length || vraagt.length
            ? 'porto'
            : 'meer';
  return {
    dek: {
      v: 1,
      nu,
      tel: { bel: rij.length, inzet: inc.filter((q) => q.kleur === 'rood').length, porto: wil.length + vraagt.length },
      inc: inc.slice(0, 5).map(({ i: q, kleur }) => inctoets(q, kleur)),
      b: { bel, vraag: vraag(), inzet: inzet(), porto: porto(), meer },
    },
    doe,
  };
}
