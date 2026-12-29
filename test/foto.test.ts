import { describe, expect, it } from 'vitest';
import { vast } from '../src/spel/eenheden';
import { STANDAARD } from '../src/spel/kamer';
import { MELDINGEN, melding, sleutelVan, soortGoed } from '../src/spel/meldingen';
import { schat, type Routes } from '../src/spel/route';
import { doe, gesprekNu, type Incident, nietVrijVoor, nieuwSpel, type Spel, stap, zaakVan } from '../src/spel/sim';
import { voorstel } from '../src/spel/sim/kiezen';

/* Punten die spelers op foto's lieten zien. */
const R: Routes = (a, b) => schat(a, b);
const leeg = (): Spel => {
  const s = nieuwSpel(
    {
      duur: 1e6,
      drukte: 'rustig',
      kamer: STANDAARD,
      opties: { spraak: false, pager: false, meldt: 100, zorg: 'auto' },
    },
    5,
  );
  s.rooster = [];
  s.gepland = 1e9;
  return s;
};
function maak(s: Spel, id: string): Incident {
  doe(s, { d: 'extra', m: id, w: 0 }, R);
  stap(s, 1, R);
  doe(s, { d: 'neemop', id: s.gesprekken.at(-1)!.id }, R);
  const { m, w } = zaakVan(s, gesprekNu(s)!.zaak);
  doe(s, { d: 'voor', veld: { plek: w.plek, nr: w.nr, soort: m.soort[0], prio: m.prio } }, R);
  doe(s, { d: 'maak' }, R);
  doe(s, { d: 'ophangen' }, R);
  return s.incidenten.at(-1)!;
}
const van = (s: Spel, rol: string): string[] => s.eenheden.filter((e) => vast(e.id).rol === rol).map((e) => e.id);
const loop = (s: Spel, n: number, tot?: () => boolean): void => {
  for (let k = 0; k < n && !tot?.(); k++) stap(s, 1, R);
};
function stuur(s: Spel, i: Incident, id: string): void {
  doe(s, { d: 'keuze', incident: i.id, eenheid: id }, R);
  doe(s, { d: 'alarmeer', incident: i.id }, R);
  loop(s, 4000, () => i.terplaatse[id] !== undefined);
}
const MELD = MELDINGEN.find(
  (m) =>
    /vangen haar op/i.test(m.eerste) &&
    m.nodig.some((x) => x.rol.includes('NH')) &&
    m.nodig.some((x) => x.rol[0] === 'AMB'),
)!;

describe('de ambulance is er eerder dan de politie', () => {
  it('begint meteen met de patiënt, en wordt niet opnieuw gevraagd als die al mee is', () => {
    const s = leeg(),
      i = maak(s, MELD.id),
      [amb] = van(s, 'AMB'),
      [po] = van(s, 'NH');
    stuur(s, i, amb);
    loop(s, 20);
    expect(s.porto.map((p) => p.tekst).join('\n')).toContain('beginnen met de patiënt');
    expect(s.porto.some((p) => p.tekst.includes('wachten op de politie'))).toBe(false);
    loop(s, 3000, () => !i.eenheden.includes(amb));
    expect(s.zaken[i.zaak].geweest).toContain(amb);
    // Geen ambulance vrij is nu geen probleem meer.
    for (const e of s.eenheden) if (vast(e.id).rol === 'AMB' && e.id !== amb) e.status = 'BD';
    expect(nietVrijVoor(s, i)).not.toContain('AMB');
    expect(voorstel(s, i).some((x) => vast(x).rol === 'AMB')).toBe(false);
    stuur(s, i, po);
    loop(s, 20);
    const tekst = s.porto.filter((p) => p.eenheid === po).map((p) => p.tekst);
    expect(tekst.join('\n')).toContain('al geholpen');
    expect(tekst.join('\n')).not.toMatch(/vangen haar op/i);
  });
  it('ligt er nog een patiënt, dan stelt het spel wel een ambulance voor', () => {
    const s = leeg(),
      i = maak(s, 'schaatsbaan'),
      [amb] = van(s, 'AMB');
    stuur(s, i, amb);
    loop(s, 3000, () => !i.eenheden.includes(amb));
    expect(s.patienten.some((p) => p.zaak === i.zaak && p.status === 'plaats' && p.mee)).toBe(true);
    expect(voorstel(s, i).some((x) => vast(x).rol === 'AMB')).toBe(true);
  });
});

describe('langs de snelweg', () => {
  it('telt de hectometerpaal als adres', () => {
    for (const m of MELDINGEN)
      if (m.terrein === 'snelweg' && m.antw.paal) {
        expect(sleutelVan(m), m.id).toContain('paal');
        expect(sleutelVan(m), m.id).not.toContain('adres');
      }
    expect(sleutelVan(melding('matrixbord'))).toEqual(expect.arrayContaining(['paal', 'rijbaan']));
  });
  it('is een kapot bord goed bij allebei de soorten voor schade aan de weg', () => {
    expect(soortGoed(melding('matrixbord'), 'snelwegschade')).toBe(true);
    expect(soortGoed(melding('matrixbord'), 'wegdek')).toBe(true);
    expect(soortGoed(melding('matrixbord'), 'verkeer')).toBe(false);
    expect(soortGoed(melding('boomtak'), 'snelwegschade')).toBe(false);
  });
});
