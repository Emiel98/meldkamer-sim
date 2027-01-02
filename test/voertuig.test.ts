// @vitest-environment happy-dom
import { render } from 'lit-html';
import { describe, expect, it } from 'vitest';
import { WAGEN } from '../src/spel/korps';
import { uitvoeringenVan } from '../src/spel/uitvoering';
import type { Rol } from '../src/spel/eenheden';
import { tekening } from '../src/ui/voertuig';

describe('tekeningen van voertuigen', () => {
  it('zijn allemaal goed gevormd', () => {
    for (const rol of Object.keys(WAGEN) as Rol[])
      for (const type of [undefined, ...uitvoeringenVan(rol)]) {
        const el = document.createElement('div');
        render(tekening(rol, type), el);
        for (const p of el.querySelectorAll('path')) {
          const d = p.getAttribute('d') ?? '';
          expect(d, `${rol} ${type ?? ''}`).not.toMatch(/M\s*M|NaN|undefined/);
        }
      }
  });
});
