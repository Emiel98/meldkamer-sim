import { type Elke, meldingAan, meldingDienst } from './dienstaan';
import { klein } from './namen';
import { schaalNaam } from './bijzonder';
import { droneSoort, heliVondst } from './drone';
import { type Dienst, nodigNaam } from './eenheden';
import { salaris } from './korps';
import { JACHT } from './nog';
import type { Lastigsoort } from './lastig';
import { burgertip, MELDINGEN, sleutelVan, soort, wortel, type Melding, type Nodig } from './meldingen';
import { droneRegels, DRONESOORT, ergerRegels, plus, prioKost } from './regels';
import { vraag } from './vragen';
import { EXTERN, externBij, patientenBij } from './zorg';

/** Wat een melding oplevert en wat een speler moet doen voor het hoogste cijfer. Hoort bij `beoordeel()` in `sim/cijfer.ts`: verandert daar iets, pas het dan hier ook aan. Alleen voor het beheer. */
export interface Overzicht {
  id: string;
  naam: string;
  /** komt niet meer vanzelf */ uit: boolean;
  dienst: Dienst;
  /** waar hij in de lijst onder staat; een dienst met eigen mensen apart */ groep: Elke;
  opening: string;
  soort: string;
  prio: 1 | 2 | 3;
  /** hoogste cijfer dat kan */ top: number;
  /** salaris bij het hoogste cijfer, bij een 7,5 en bij een 5,5 */ max: number;
  vol: number;
  krap: number;
  eis: string[];
  /** telt alleen mee als je het doet */ extra: string[];
}
const EN = (l: string[], w = 'en'): string =>
    l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} ${w} ${l[l.length - 1]}`,
  tijd = (s: number): string =>
    s < 100
      ? `${s} seconden`
      : s % 60
        ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} minuten`
        : `${s / 60} minuten`;
const wie = (l: Nodig[]): string =>
    EN(
      l.map(
        (x) =>
          `${x.n > 1 ? `${x.n} keer ` : ''}${x.rol
            .slice(0, 2)
            .map((r) => klein(nodigNaam(r)))
            .join(' of ')}`,
      ),
    ),
  kort = (id: string): string => (vraag(id)?.kort ?? id).replace('?', '').toLowerCase();
const LASTIGEIS: Record<Lastigsoort, string> = {
  vaag: 'Vraag door: het eerste antwoord is vaag, pas de tweede keer weet je het',
  paniek: 'Zeg eerst dat de beller rustig moet blijven, anders krijg je geen antwoord',
  verandert: 'Blijf aan de lijn: het verhaal verandert, en dan moet je opnieuw vragen wat er is gebeurd',
  loos: 'Vraag door tot blijkt dat er niets aan de hand is',
  tegelijk: 'Er komt meteen een tweede spoedmelding: neem ook die op tijd op',
};
export function voorwaarden(m: Melding): { eis: string[]; extra: string[] } {
  const eis: string[] = [],
    extra: string[] = [];
  if (m.jacht)
    return {
      eis: [
        'Stuur meteen eenheden naar de achtervolging',
        'Zorg dat minstens drie eenheden meedoen',
        'De auto moet binnen 6 minuten klem staan',
        'Antwoord als een eenheid vraagt of doorgaan nog verantwoord is',
      ],
      extra: [
        'Staken als het gevaarlijk is, zoals bij gladheid, hoge snelheid of te weinig eenheden, geeft een 9. Zonder reden is het een 6,5',
      ],
    };
  eis.push('Neem op binnen 12 seconden');
  const sleutel = sleutelVan(m);
  if (sleutel.length)
    eis.push(`Vraag zo nodig naar: ${EN(sleutel.map(kort))} (al door de melder gegeven informatie telt mee)`);
  if (m.lastig) eis.push(LASTIGEIS[m.lastig.soort]);
  const zeg = m.lijn ? [] : (m.zeg ?? []).filter((x) => x !== 'onderweg');
  if (zeg.length) eis.push(`Geef een aanwijzing: ${EN(zeg.map(kort), 'of')}`);
  if (m.geen) {
    eis.push(
      ...(m.lastig || m.vergist ? [] : [`Verwijs door: ${kort(m.geen)}`]),
      'Houd het gesprek onder de 3 minuten',
      'Stuur geen eenheid',
    );
    if (m.lastig) extra.push('Reden er al eenheden, laat ze dan omkeren voordat ze er zijn');
    return { eis, extra };
  }
  if (m.buiten) {
    eis.push(
      `Kies de soort: ${soort(m.soort[0]).naam}`,
      `Bel ${EXTERN[m.buiten].bel} binnen 4 minuten`,
      'Geef door wat zij willen weten, met het juiste adres',
      'Stuur geen eenheid',
    );
    return { eis, extra };
  }
  if (m.rit) {
    eis.push(
      `Stuur ${wie(m.nodig)}`,
      'Haal op binnen 10 minuten na de afgesproken tijd',
      'Geef de juiste bestemming door',
    );
    if (!m.cel && m.prio === 3) eis.push('Kies een zorgambulance in plaats van een spoedambulance');
    return { eis, extra };
  }
  eis.push(
    `Kies de soort: ${soort(m.soort[0]).naam}`,
    `Kies prioriteit ${m.prio}. Eén ernaast kost ${prioKost(1, 2)}% salaris${m.prio === 2 ? '' : `, twee ernaast ${prioKost(1, 3)}%`}`,
    `Alarmeer binnen ${tijd(m.prio === 1 ? 75 : 150)} na het opnemen`,
    `Stuur ${wie(m.nodig)}. Is er niemand vrij, zet dan meteen iemand klaar met Hierna: het wachten telt niet mee`,
  );
  if (m.later?.nodig.length) eis.push(`Stuur daarna ook ${wie(m.later.nodig)}, als de eenheid erom vraagt`);
  eis.push(
    `De eerste juiste eenheid is er binnen ${tijd(m.binnen)}`,
    `Iedereen die nodig is, is er binnen ${tijd(Math.round(m.binnen * 1.5))}`,
    'Stuur niemand die niet nodig is',
  );
  if (externBij(m).length) eis.push(`Bel ${EN(externBij(m).map((x) => EXTERN[x].bel))} als de eenheid erom vraagt`);
  if (m.erger && ergerRegels().aan) {
    eis.push('Zorg dat iedereen er op tijd is, anders wordt het zeker erger');
    for (const x of m.erger) if (x.nodig.length) eis.push(`Wordt het erger, stuur dan ook ${wie(x.nodig)}`);
    const p = m.erger.find((x) => x.prio)?.prio;
    if (p) eis.push(`Zet het incident dan op prioriteit ${p}`);
    if (m.erger.some((x) => x.alert)) eis.push('Verstuur dan een NL-Alert als de eenheid erom vraagt');
    const g = Math.max(...m.erger.map((x) => x.grip ?? 0));
    if (g) eis.push(`Kondig GRIP ${g} af als de eenheid erom vraagt`);
  }
  if (m.groot) {
    eis.push(`Schaal op tot ${schaalNaam(m.groot.schaal, m.soort[0]).toLowerCase()}`);
    if (m.groot.grip) eis.push(`Kondig GRIP ${m.groot.grip} af`);
    if (m.groot.alert) eis.push('Verstuur een NL-Alert');
  }
  if (wortel(m) === 'reanimatie') eis.push('Roep burgerhulp met een AED op');
  if (patientenBij(m).length) eis.push('Kies een ziekenhuis met de juiste afdeling voor elke patiënt');
  if (m.dubbel) eis.push('Koppel een tweede beller aan hetzelfde incident');
  const d = droneSoort(m);
  if (d && droneRegels().aan)
    extra.push(
      `Geef met de drone alles door wat je ziet. Doet niemand iets binnen ${tijd(droneRegels().minuut)}, dan duurt het werk ${droneRegels().procent[d]}% langer (${DRONESOORT[d].toLowerCase()})`,
    );
  if (plus().heliAan && (heliVondst(m) ?? heliVondst(m, true)))
    extra.push(
      `Kijk mee met de politiehelikopter als die erboven hangt. Alles doorgegeven, dan is het werk ${plus().heliSnel}% sneller klaar`,
    );
  extra.push('Beantwoord vragen over de porto binnen 3 minuten');
  extra.push('Geef over de porto door wat de melder vertelde');
  if (burgertip(m)) extra.push('Vraag een signalement en start Burgernet');
  return { eis, extra };
}
export const overzicht = (): Overzicht[] =>
  [...MELDINGEN, JACHT]
    .map((m) => {
      const s = soort(m.soort[0]),
        top = m.jacht ? 9.6 : 10;
      return {
        id: m.id,
        naam: m.jacht ? 'Achtervolging' : (m.titel ?? s.naam),
        uit: !!m.uit || !meldingAan(m),
        dienst: s.dienst,
        groep: meldingDienst(m),
        opening: m.opening.replace('{detail}', '(Naam van het gebouw)'),
        soort: s.naam,
        prio: m.prio,
        top,
        max: salaris(m.id, top),
        vol: salaris(m.id, 7.5),
        krap: salaris(m.id, 5.5),
        ...voorwaarden(m),
      };
    })
    .sort((a, b) => b.max - a.max || a.naam.localeCompare(b.naam));
