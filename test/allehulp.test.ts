import { describe, expect, it } from 'vitest';
import { vast, type Nodigrol } from '../src/spel/eenheden';
import { adressen } from '../src/spel/gebied';
import { gebruik } from '../src/spel/kamer';
import { heeftRol } from '../src/spel/uitvoering';
import { schat, type Routes } from '../src/spel/route';
import { doe, kiesTekst, nieuwSpel, type Spel } from '../src/spel/sim';

const R: Routes = (a, b) => schat(a, b);
const NODIG: { rol: Nodigrol[]; n: number }[] = [
  { rol: ['TS'], n: 3 },
  { rol: ['AMB'], n: 2 },
  { rol: ['NH', 'VK'], n: 2 },
];
function maak(): { s: Spel; id: string } {
  gebruik();
  const s = nieuwSpel({ duur: 1e8, drukte: 'normaal' }, 12);
  doe(s, { d: 'nieuw', veld: { plek: adressen()[0].id, soort: 'brandgebouw', prio: 1 } }, R);
  const i = s.incidenten[0];
  s.porto.push({
    id: 'vraag',
    eenheid: s.eenheden[0].id,
    dienst: vast(s.eenheden[0].id).dienst,
    van: 'e',
    t: s.tijd,
    tekst: 'Graag meer hulp.',
    vraag: true,
    incident: i.id,
    rol: NODIG[0].rol,
    hulp: NODIG,
  });
  return { s, id: i.id };
}
const telt = (l: string[], rol: Nodigrol[]): number => l.filter((x) => heeftRol(vast(x), rol)).length;

describe('een eenheid vraagt om meer voertuigen tegelijk', () => {
  it('één knop kiest ze allemaal, en twee keer drukken kiest niets dubbel', () => {
    const { s, id } = maak(),
      i = s.incidenten.find((x) => x.id === id)!;
    expect(kiesTekst(s.porto.at(-1)!)).toBe('alle hulp');
    doe(s, { d: 'voorstel', incident: id, rol: ['TS'], bericht: 'vraag' }, R);
    const eerst = [...i.keuze];
    for (const x of NODIG) expect(telt(eerst, x.rol), x.rol.join()).toBe(x.n);
    expect(new Set(eerst).size).toBe(eerst.length);
    doe(s, { d: 'voorstel', incident: id, rol: ['TS'], bericht: 'vraag' }, R);
    expect(i.keuze).toEqual(eerst);
    doe(s, { d: 'alarmeer', incident: id }, R);
    doe(s, { d: 'voorstel', incident: id, rol: ['TS'], bericht: 'vraag' }, R);
    expect(i.keuze).toEqual([]);
  });
  it('is er iets niet vrij, dan kiest hij de rest', () => {
    const { s, id } = maak();
    for (const e of s.eenheden) if (heeftRol(vast(e.id), ['AMB'])) e.status = 'TP';
    doe(s, { d: 'voorstel', incident: id, rol: ['TS'], bericht: 'vraag' }, R);
    const l = s.incidenten.find((x) => x.id === id)!.keuze;
    expect(telt(l, ['AMB'])).toBe(0);
    expect(telt(l, ['TS'])).toBe(3);
    expect(telt(l, ['NH', 'VK'])).toBe(2);
  });
  it('een bericht uit een oude dienst kiest nog steeds één voertuig', () => {
    const { s, id } = maak();
    delete s.porto.at(-1)!.hulp;
    expect(kiesTekst(s.porto.at(-1)!)).not.toBe('alle hulp');
    doe(s, { d: 'voorstel', incident: id, rol: ['TS'], bericht: 'vraag' }, R);
    expect(s.incidenten.find((x) => x.id === id)!.keuze).toHaveLength(1);
  });
});
