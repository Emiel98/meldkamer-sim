import { afterEach, describe, expect, it } from 'vitest';
import type { Nodigrol } from '../src/spel/eenheden';
import { inzetlijst, inzetregel } from '../src/spel/inzetlijst';
import { melding, MELDINGEN, type Nodig } from '../src/spel/meldingen';
import { STANDAARDBEGIN, STANDAARDERGER, STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { schat, type Routes } from '../src/spel/route';
import { tekort } from '../src/spel/sim';
import { bijElkaar } from '../src/spel/nodig';
import { past } from '../src/spel/sim/rooster';
import { goedeSpeler } from './hulp-spel';

const R: Routes = (a, b) => schat(a, b);
const vloot = (l: Nodig[]): Nodigrol[] => l.flatMap((x) => Array<Nodigrol>(x.n).fill(x.rol[0]));
const kort = (l: Nodig[]): string[] => l.map((x) => `${x.n} ${x.rol.join('/')}`).sort();
const alles = inzetlijst();
const pak = (id: string) => alles.find((x) => x.id === id)!;
afterEach(() => zetRegels(null));

describe('inzetlijst in het beheer', () => {
  it('heeft elke melding, met een eigen naam', () => {
    expect(alles).toHaveLength(MELDINGEN.length + 1);
    for (const x of alles) expect(x.naam.length, x.id).toBeGreaterThan(3);
  });
  it('zegt precies met welke voertuigen een melding komt, en niet met één minder', () => {
    for (const m of MELDINGEN) {
      const x = inzetregel(m),
        heb = vloot(x.nodig);
      expect(x.voertuigen, m.id).toBe(heb.length);
      expect(tekort(m.nodig, heb), m.id).toEqual([]);
      if (past(m)) expect(past(m, heb), m.id).toBe(true);
      for (let k = 0; k < heb.length; k++)
        expect(
          past(
            m,
            heb.filter((_, j) => j !== k),
          ),
          `${m.id} zonder ${heb[k]}`,
        ).toBe(false);
    }
  });
  it('klopt met wat er in het spel gebeurt als een melding erger wordt', () => {
    zetRegels({ ...STANDAARDREGELS, erger: { ...STANDAARDERGER, kans: 100 } });
    const l = MELDINGEN.filter((m) => m.erger && !inzetregel(m).soms.length).filter((_, k) => k % 5 === 0);
    expect(l.length).toBeGreaterThan(40);
    for (const m of l) {
      const { s, i } = goedeSpeler(m.id, R, {}),
        z = s.zaken[i.zaak];
      expect(z.erger?.n, m.id).toBe(m.erger!.length);
      expect(kort(bijElkaar([...m.nodig, ...(m.later?.nodig ?? []), ...z.extra])), m.id).toEqual(
        kort(inzetregel(m).hoogst),
      );
    }
  }, 60_000);
  it('toont de stappen van een groot incident, met wat erbij komt', () => {
    const x = pak('bandenopslag');
    expect(x.verloop).toBe('groot');
    expect(x.stappen.map((q) => q.titel)).toEqual([
      'Opschalen naar middelbrand',
      'Opschalen naar grote brand',
      'Meer water nodig',
      'Opschalen naar zeer grote brand',
      'NL-Alert',
      'GRIP 1',
    ]);
    // Bij elke stap staat wat de speler zelf moet doen.
    for (const q of x.stappen) expect(q.tekst, q.titel).toContain('De speler moet hier');
    expect(kort(x.stappen[1].erbij)).toEqual(['1 TS']);
    expect(kort(x.stappen[2].erbij)).toEqual(['1 WT']);
    expect(kort(x.stappen[3].totaal)).toContain('4 TS');
  });
  it('volgt de instellingen: erger uit, en voertuigen die later vrijkomen', () => {
    zetRegels({
      ...STANDAARDREGELS,
      erger: { ...STANDAARDERGER, aan: false },
      begin: { ...STANDAARDBEGIN, vanaf: { HW: 40, NH: 10, VK: 25 } },
    });
    expect(inzetregel(melding('laadpaal')).stappen).toEqual([]);
    expect(inzetregel(melding('laadpaal')).verloop).toBe('gewoon');
    expect(inzetregel(melding('bandenopslag')).na).toBe(40);
    // Noodhulp of verkeer mag, dus de eerste van die twee telt.
    expect(inzetregel(melding('laadpaal')).na).toBe(10);
  });
  it('zegt wanneer een melding komt', () => {
    expect(pak('valtrap').soms[0].kans).toBe(35);
    expect(pak('kerstman').alleen).toEqual(['In december']);
    expect(pak('cafevecht').alleen).toEqual(['Tussen 20:00 en 4:00 uur']);
    expect(pak('mistbank').alleen).toEqual(['Bij mist', 'Als er een snelweg in het gebied is']);
  });
});
