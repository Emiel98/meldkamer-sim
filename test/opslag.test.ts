// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import { lees, schrijf } from '../src/ui/basis';

describe('Bewaren op het toestel', () => {
  beforeEach(() => localStorage.clear());
  it('geeft lijsten, getallen en vrije vormen terug zoals ze waren', () => {
    schrijf('a', [3, 5]);
    schrijf('b', 42);
    schrijf('c', [{ id: 'kaart' }]);
    expect(lees<number[]>('a', [])).toEqual([3, 5]);
    expect(lees('b', 0)).toBe(42);
    expect(lees<unknown>('c', null)).toEqual([{ id: 'kaart' }]);
  });
  it('geeft de standaard als er niets staat of als de vorm niet klopt', () => {
    expect(lees<number[]>('a', [])).toEqual([]);
    expect(lees('b', 7)).toBe(7);
    expect(lees<unknown>('c', null)).toBeNull();
    schrijf('a', { x: 1 });
    schrijf('b', {});
    expect(lees<number[]>('a', [])).toEqual([]);
    expect(lees('b', 7)).toBe(7);
    localStorage.setItem('b', '{stuk');
    expect(lees('b', 7)).toBe(7);
  });
  it('vult een object aan met wat er nieuw is', () => {
    schrijf('k', { a: 1 });
    expect(lees('k', { a: 0, b: 2 })).toEqual({ a: 1, b: 2 });
  });
});
