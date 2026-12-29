// @vitest-environment happy-dom
import { expect, it } from 'vitest';
import { vrijeStukken } from '../src/ui/raster';

const BANEN: [number, number][] = [
  [0, 100],
  [110, 200],
  [210, 300],
];
it('loopt de kaart over twee rijen door, dan staat de greep alleen in de andere kolom', () => {
  expect(
    vrijeStukken(50, BANEN, [
      [0, 200, 0, 100],
      [210, 300, 0, 45],
      [210, 300, 55, 100],
    ]),
  ).toEqual([[210, 300]]);
});
it('zonder doorlopend vak loopt de greep over de hele breedte', () => {
  expect(
    vrijeStukken(50, BANEN, [
      [0, 300, 0, 45],
      [0, 300, 55, 100],
    ]),
  ).toEqual([[0, 300]]);
});
it('staat een doorlopend vak in het midden, dan zijn er twee grepen', () => {
  expect(vrijeStukken(50, BANEN, [[110, 200, 0, 100]])).toEqual([
    [0, 100],
    [210, 300],
  ]);
});
