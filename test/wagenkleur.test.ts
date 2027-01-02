// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import { render } from 'lit-html';
import { VLOOT } from '../src/spel/eenheden';
import { keur, statusVlak, wagenStreep } from '../src/ui/staat';

const ts = VLOOT.find((v) => v.rol === 'TS')!.id,
  hw = VLOOT.find((v) => v.rol === 'HW')!.id;
beforeEach(() => {
  keur.wagenkleur = {};
});

describe('eigen kleur per voertuigsoort', () => {
  it('geeft alleen de gekozen soort een streep', () => {
    keur.wagenkleur = { HW: '#ff00aa' };
    expect(wagenStreep(hw)).toContain('#ff00aa');
    expect(wagenStreep(ts)).toBe('');
    const el = document.createElement('div');
    render(statusVlak('OP', hw), el);
    expect(el.querySelector('.st')!.getAttribute('style')).toContain('#ff00aa');
    render(statusVlak('OP'), el);
    expect(el.querySelector('.st')!.getAttribute('style')).not.toContain('#ff00aa');
  });
  it('laat van een ander toestel alleen een echte kleur door', () => {
    keur.wagenkleur = { HW: 'red;background:url(//x)' };
    expect(wagenStreep(hw)).toBe('');
  });
});
