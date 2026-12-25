import { DIENST, STATUS, vast } from './eenheden';
import { plekNaam } from './gebied';
import { melding, soort, waarVan } from './meldingen';
import { eenheid, klok, type Incident, type Spel } from './sim';

/** Een probleem dat een speler meldt. De gegevens van de melding gaan mee, maar nooit wat iemand in een gesprek of chat zei. */
export const PROBLEEM = {
  klopt: 'Er klopt iets niet',
  vast: 'Het loopt vast',
  plaats: 'Verkeerde plaats of tekst',
  cijfer: 'Verkeerd cijfer of salaris',
  anders: 'Iets anders',
} as const;
export type Probleemsoort = keyof typeof PROBLEEM;
export type Stand = 'nieuw' | 'bezig' | 'klaar';
export const STAND: Record<Stand, string> = { nieuw: 'Nieuw', bezig: 'Bezig', klaar: 'Klaar' };
export type Feit = [naam: string, waarde: string];
export interface Probleem {
  id: string;
  op: number;
  wie: string;
  soort: Probleemsoort;
  tekst: string;
  feiten: Feit[];
  stand: Stand;
  /** antwoord van het beheer aan de speler */ antwoord?: string;
  /** eigen notitie van het beheer */ notitie?: string;
  door?: string;
  bij?: number;
}
/** Wat de speler zelf terugziet. */
export type MijnProbleem = Pick<Probleem, 'id' | 'op' | 'soort' | 'tekst' | 'stand' | 'antwoord'>;
export const MAXTEKST = 600;
export const netjes = (v: unknown, n: number): string =>
  typeof v === 'string'
    ? v
        .normalize('NFC')
        .replace(/[^\P{C}\n]/gu, '')
        .replace(/\n{3,}/g, '\n\n')
        .trim()
        .slice(0, n)
    : '';
export function keurProbleem(ruw: unknown): Pick<Probleem, 'soort' | 'tekst' | 'feiten'> | { fout: string } {
  const o = ruw as Partial<Probleem> | null;
  if (!o || typeof o !== 'object' || typeof o.soort !== 'string' || !Object.hasOwn(PROBLEEM, o.soort))
    return { fout: 'Kies eerst wat er aan de hand is.' };
  const tekst = netjes(o.tekst, MAXTEKST);
  if (tekst.length < 5) return { fout: 'Schrijf kort op wat er misging.' };
  return {
    soort: o.soort,
    tekst,
    feiten: (Array.isArray(o.feiten) ? o.feiten : []).slice(0, 40).flatMap((x): Feit[] => {
      const a = Array.isArray(x) ? netjes(x[0], 40) : '',
        b = Array.isArray(x) ? netjes(x[1], 900) : '';
      return a && b ? [[a, b]] : [];
    }),
  };
}
/** Dit gaat wel mee, maar de speler ziet niet wat erin staat: anders verklapt het formulier de melding. */
export const VERBORGEN = new Set(['Melding', 'Echte plaats', 'Hoort bij', 'Patiënten']);
/** Alles over de dienst, en als het over een incident gaat ook daarvan. */
export function feitenVan(s: Spel | null, i?: Incident): Feit[] {
  if (!s) return [];
  const uit: Feit[] = [
    ['Dienst', `${s.les ? 'Leerdienst' : s.loon ? 'Eigen korps' : 'Oefenen'}, ${s.kamer?.naam ?? 'vaste meldkamer'}`],
    ['Klok', `${klok(s)}, dienst loopt ${Math.round(s.tijd / 60)} min`],
    ['Tempo', s.vaart ? `${s.vaart}x` : 'Pauze'],
    ['Spelers', String(Object.keys(s.plekken).length)],
  ];
  if (s.weer?.soort) uit.push(['Weer', s.weer.tekst]);
  if (!i) {
    const c = s.cijfers[s.cijfers.length - 1];
    if (c) uit.push(['Laatste cijfer', `${c.titel}, ${c.cijfer}`]);
    return uit;
  }
  const z = s.zaken[i.zaak];
  uit.push(['Incident', i.id]);
  if (z) {
    const m = melding(z.m),
      w = z.waar ?? waarVan(m, z.w);
    uit.push(
      ['Melding', `${z.m}, nummer ${z.w}`],
      ['Echte plaats', `${plekNaam(w.plek)}${w.nr ? `, ${w.nr}` : ''}`],
      ['Hoort bij', `${m.soort.map((k) => soort(k).naam).join(' of ')}, prioriteit ${m.prio}`],
    );
  }
  uit.push(
    [
      'Ingevuld',
      `${i.soort ? soort(i.soort).naam : 'geen soort'}, prioriteit ${i.prio ?? 'geen'}, ${i.plek ? plekNaam(i.plek) : 'geen plaats'}${i.nr ? `, ${i.nr}` : ''}`,
    ],
    [
      'Stand',
      `${i.status}, gemaakt om ${klok(s, i.gemaakt)}${i.alarm !== undefined ? `, gealarmeerd om ${klok(s, i.alarm)}` : ''}${i.klaarOp !== undefined ? `, klaar om ${klok(s, i.klaarOp)}` : ''}`,
    ],
  );
  const g = s.gesprekken.filter((q) => q.zaak === i.zaak && !q.extern);
  if (g.length) uit.push(['Gevraagd', [...new Set(g.flatMap((q) => q.gevraagd))].join(', ') || 'niets']);
  const e = [...new Set([...i.eenheden, ...i.ingezet])].slice(0, 16);
  if (e.length)
    uit.push([
      'Eenheden',
      e
        .map((k) => {
          const q = eenheid(s, k);
          return `${k} (${DIENST[vast(k).dienst]}) ${q.incident === i.id ? STATUS[q.status].naam.toLowerCase() : 'weg'}${q.rit ? `, naar ${plekNaam(q.rit.naar)}, nog ${Math.max(0, Math.round(q.rit.begon + q.rit.duur - s.tijd))} s` : `, bij ${plekNaam(q.plek)}`}`;
        })
        .join('; '),
    ]);
  const p = s.patienten.filter((q) => q.zaak === i.zaak);
  if (p.length)
    uit.push([
      'Patiënten',
      p.map((q) => `T${q.kleur} ${q.status}${q.naar ? `, naar ${plekNaam(q.naar.plek)}` : ''}`).join('; '),
    ]);
  const x = z
    ? Object.entries(z.extern)
        .filter(([, q]) => q?.gebeld !== undefined)
        .map(([k, q]) => `${k}${q!.er !== undefined ? ' ter plaatse' : ' gebeld'}`)
    : [];
  if (x.length) uit.push(['Instanties', x.join(', ')]);
  // Alleen regels die het spel zelf schreef, niet de notities van een speler.
  const l = i.kladblok.filter((r) => r.wie === 'SYS').slice(-10);
  if (l.length) uit.push(['Verloop', l.map((r) => `${klok(s, r.t)} ${r.tekst}`).join('; ')]);
  const c = s.cijfers.find((q) => q.zaak === i.zaak);
  if (c)
    uit.push(['Cijfer', `${c.cijfer}. Goed: ${c.goed.join(', ') || 'niets'}. Beter: ${c.beter.join(', ') || 'niets'}`]);
  return uit;
}
