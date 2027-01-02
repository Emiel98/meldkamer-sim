import { describe, expect, it } from 'vitest';
import { vast } from '../src/spel/eenheden';
import { adressen } from '../src/spel/gebied';
import { schat, type Routes } from '../src/spel/route';
import { doe, kanSturen, nieuwSpel, portoVoor, vrij, type Spel } from '../src/spel/sim';
import type { Taak } from '../src/spel/taken';

const R: Routes = (a, b) => schat(a, b);
const speler = (naam: string, taken: Taak[]) => ({ naam, rol: naam, taken, leider: false }) as never;
/** Een agent vraagt om politie en brandweer tegelijk, terwijl ieder een andere uitgifte doet. */
function vraagt(): { s: Spel; p: Spel['porto'][number]; i: Spel['incidenten'][number] } {
  const s = nieuwSpel({ duur: 99999, drukte: 'rustig' }, 5);
  s.rooster = [];
  doe(s, { d: 'werkplek', wie: '1', plek: speler('Aanname', ['bel']) }, R);
  doe(s, { d: 'werkplek', wie: '2', plek: speler('Politie', ['po']) }, R);
  doe(s, { d: 'werkplek', wie: '3', plek: speler('Brandweer', ['br']) }, R);
  doe(s, { d: 'nieuw', veld: { plek: adressen()[0].id, soort: 'berging', prio: 1 } as never }, R);
  const i = s.incidenten.at(-1)!,
    e = s.eenheden.find((x) => vast(x.id).rol === 'NH')!,
    p = {
      id: 'p1',
      eenheid: e.id,
      dienst: 'po',
      t: s.tijd,
      van: 'e',
      tekst: 'Graag politie en 2 keer een tankautospuit.',
      vraag: true,
      incident: i.id,
      rol: ['NH'],
      hulp: [
        { rol: ['NH'], n: 1 },
        { rol: ['TS'], n: 2 },
      ],
    } as never as Spel['porto'][number];
  s.porto.push(p);
  return { s, p, i };
}

describe('een vraag om meer diensten tegelijk', () => {
  it('komt ook bij de andere uitgifte, maar niet bij wie er niets van heeft', () => {
    const { p } = vraagt();
    expect(portoVoor(p, ['po'])).toBe(true);
    expect(portoVoor(p, ['br'])).toBe(true);
    expect(kanSturen(p, ['br'])).toBe(true);
    expect(portoVoor(p, ['am'])).toBe(false);
  });
  it('blijft staan voor de brandweer als de politie haar deel al stuurde', () => {
    const { s, p, i } = vraagt();
    doe(s, { d: 'voorstel', incident: i.id, rol: p.rol, bericht: p.id }, R, '2');
    expect(i.keuze.map((x) => vast(x).rol)).toEqual(['NH']);
    doe(s, { d: 'alarmeer', incident: i.id }, R, '2');
    expect(p.antwoord).toBeUndefined();
    expect(p.hulp).toEqual([{ rol: ['TS'], n: 2 }]);
    expect(portoVoor(p, ['br'])).toBe(true);
    const ts = s.eenheden.filter((x) => vast(x.id).rol === 'TS' && vrij(x)).length;
    doe(s, { d: 'voorstel', incident: i.id, rol: p.rol, bericht: p.id }, R, '3');
    doe(s, { d: 'alarmeer', incident: i.id }, R, '3');
    if (ts >= 2) expect(p.antwoord).toBeDefined();
    else expect(p.hulp).toEqual([{ rol: ['TS'], n: 2 - ts }]);
  });
});
