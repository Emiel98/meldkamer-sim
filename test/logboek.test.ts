import { describe, expect, it } from 'vitest';
import { begrensPaneel, filterLog, isSpoed, LEEGFILTER, telOngelezen } from '../src/spel/logboek';
import type { Spel } from '../src/spel/sim';
import { VLOOT } from '../src/spel/eenheden';

const po = VLOOT.find((e) => e.dienst === 'po')!.id,
  br = VLOOT.find((e) => e.dienst === 'br')!.id;
const x = {
  eenheden: [{ id: po }, { id: br }],
  porto: [{ eenheid: br, tekst: 'Kom snel', t: 31, urgent: true }],
  log: [
    { id: 1, t: 10, wie: 'SYS', tekst: 'Incident gemaakt', incident: 'A1' },
    { id: 2, t: 20, wie: po, eenheid: po, tekst: 'Ter plaatse', incident: 'A1' },
    { id: 3, t: 30, wie: br, eenheid: br, tekst: 'Kom snel', incident: 'B2' },
    { id: 4, t: 30, wie: po, eenheid: po, tekst: 'Assistentie nodig', incident: 'B2' },
  ],
} as unknown as Spel;
const ids = (d: object, s = new Set<number>()): number[] => filterLog(x, { ...LEEGFILTER, ...d }, s).map((r) => r.id);

describe('Logboek', () => {
  it('sorteert, ook bij gelijke tijd', () => {
    expect(ids({})).toEqual([4, 3, 2, 1]);
    expect(ids({ nieuwste: false })).toEqual([1, 2, 3, 4]);
  });
  it('filtert op incident, dienst, eenheid, tekst en markering', () => {
    expect(ids({ incident: 'A1' })).toEqual([2, 1]);
    expect(ids({ dienst: 'br' })).toEqual([3]);
    expect(ids({ eenheid: po, incident: 'B2' })).toEqual([4]);
    expect(ids({ zoek: ' PLAATSE ' })).toEqual([2]);
    expect(ids({ ster: true }, new Set([3]))).toEqual([3]);
  });
  it('herkent spoed uit de tekst en van een dringende oproep', () => {
    expect(x.log.map((r) => isSpoed(x, r))).toEqual([false, false, true, true]);
    expect(ids({ spoed: true })).toEqual([4, 3]);
  });
  it('telt ongelezen zonder wat het systeem noteert', () => {
    expect(telOngelezen(x, 0)).toEqual({ n: 3, spoed: true });
    expect(telOngelezen(x, 4)).toEqual({ n: 0, spoed: false });
  });
  it('houdt het paneel binnen het scherm', () => {
    expect(begrensPaneel({ b: 5000, h: 5000 }, 550, 700)).toEqual({ b: 550, h: 700 });
    expect(begrensPaneel({ b: 10, h: 10 }, 1000, 700)).toEqual({ b: 280, h: 240 });
    expect(begrensPaneel({ b: 0, h: NaN }, 1000, 700)).toEqual({ b: 0, h: 0 });
  });
});
