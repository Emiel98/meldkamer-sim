// @vitest-environment happy-dom
import { render } from 'lit-html';
import { afterEach, describe, expect, it } from 'vitest';
import { ROL, type Rol } from '../src/spel/eenheden';
import { STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { UITVOERING, UITVOERINGEN, type Uitvoering } from '../src/spel/uitvoering';
import { tekening } from '../src/ui/voertuig';

afterEach(() => zetRegels(null));
const beeld = (rol: Rol, type?: Uitvoering): HTMLElement => {
  const d = document.createElement('div');
  render(tekening(rol, type), d);
  return d;
};
const zonderMerk = (d: HTMLElement): string => d.innerHTML.replace(/<!--.*?-->/g, '');

describe('tekeningen van voertuigen', () => {
  it('elk voertuig heeft een eigen tekening, zonder kapotte getallen', () => {
    const l = [
      ...(Object.keys(ROL) as Rol[]).map((r) => zonderMerk(beeld(r))),
      ...UITVOERINGEN.map((u) => zonderMerk(beeld(UITVOERING[u].rol, u))),
    ];
    expect(new Set(l).size).toBe(l.length);
    for (const t of l) expect(t).not.toMatch(/NaN|undefined/);
  });
  it('dezelfde uitsnede hoort bij dezelfde vorm, want er staan er veel op één scherm', () => {
    const vorm = new Map<string, string>();
    for (const d of [
      ...(Object.keys(ROL) as Rol[]).map((r) => beeld(r)),
      ...UITVOERINGEN.map((u) => beeld(UITVOERING[u].rol, u)),
    ])
      for (const c of d.querySelectorAll('[id]')) {
        const p = zonderMerk(c as HTMLElement);
        expect(vorm.get(c.id) ?? p, c.id).toBe(p);
        vorm.set(c.id, p);
      }
  });
  it('een eigen foto is te zien, tot foto’s uit staan', () => {
    const id = 'a'.repeat(24),
      r = { ...STANDAARDREGELS, fotos: { TS: id } };
    zetRegels({ ...r, plus: { fotoAan: 1 } });
    expect(beeld('TS').querySelector('img')?.getAttribute('src')).toBe(`/api/wagenfoto/${id}`);
    zetRegels({ ...r, plus: { fotoAan: 0 } });
    expect(beeld('TS').querySelector('img')).toBeNull();
    expect(beeld('TS').querySelector('svg')).not.toBeNull();
  });
});
