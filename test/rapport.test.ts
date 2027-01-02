// @vitest-environment happy-dom
import { render } from 'lit-html';
import { beforeEach, describe, expect, it } from 'vitest';
import { nieuwSpel, type Cijfer, type Spel } from '../src/spel/sim';
import { perDeel, rapport } from '../src/ui/rapport';

const c = (cijfer: number, n: number, aanrij?: number): Cijfer =>
  ({
    zaak: `z${n}`,
    titel: `Melding ${n}`,
    plaats: 'Dorpsstraat 1',
    cijfer,
    verhaal: 'Klaar.',
    goed: [],
    beter: [],
    ...(aanrij === undefined ? {} : { aanrij }),
    rapport: { delen: [['alarm', cijfer]], af: [], loop: [], wie: [], afloop: 'goed' },
  }) as unknown as Cijfer;
const spel = (l: Cijfer[]): Spel => {
  const s = nieuwSpel({ duur: 600, drukte: 'rustig' }, 1);
  s.cijfers = l;
  s.afgelopen = true;
  return s;
};
let el: HTMLElement;
beforeEach(() => {
  el = document.body.appendChild(document.createElement('div'));
});

describe('het scherm na je dienst', () => {
  it('de knop terug staat bovenaan, vóór de meldingen', () => {
    render(rapport(spel(Array.from({ length: 40 }, (_, n) => c(8, n)))), el);
    const m = el.querySelector('.rapport')!;
    expect(m.firstElementChild!.querySelector('button')!.getAttribute('aria-label')).toMatch(/^Terug naar/);
    expect(el.querySelectorAll('.mrij')).toHaveLength(40);
    expect(el.querySelectorAll('.mrij[open]')).toHaveLength(0);
  });
  it('de knoppen tellen goed, voldoende en onvoldoende', () => {
    render(rapport(spel([c(9, 1, 300), c(6, 2, 500), c(6.5, 3), c(3, 4)])), el);
    const t = [...el.querySelectorAll('.rapknoppen button')].map((b) => b.textContent!.replace(/\s+/g, ' ').trim());
    expect(t).toEqual(['Alles 4', 'Goed 1', 'Voldoende 2', 'Onvoldoende 1']);
    expect(el.querySelector('.raptegels')!.textContent).toContain('6:40');
  });
  it('filteren laat alleen die meldingen zien', () => {
    const s = spel([c(9, 1), c(3, 2)]);
    render(rapport(s), el);
    (el.querySelectorAll('.rapknoppen button')[3] as HTMLElement).click();
    render(rapport(s), el);
    expect([...el.querySelectorAll('.mwat b')].map((x) => x.textContent)).toEqual(['Melding 2']);
    render(rapport(spel([c(9, 1), c(3, 2)])), el);
    expect(el.querySelectorAll('.mrij')).toHaveLength(2);
  });
  it('ook zonder meldingen of zonder rapport klopt het', () => {
    render(rapport(spel([])), el);
    expect(el.textContent).toContain('geen meldingen');
    const oud = c(7, 1);
    delete oud.rapport;
    render(rapport(spel([oud])), el);
    expect(el.querySelector('.rapdelen')).toBeNull();
    expect(el.querySelectorAll('.mrij[open]')).toHaveLength(1);
  });
  it('het gemiddelde per onderdeel staat van hoog naar laag', () => {
    const l = [c(8, 1), c(6, 2)];
    l[0].rapport!.delen.push(['prioriteit', 9]);
    expect(perDeel(l)).toEqual([
      ['prioriteit', 9],
      ['alarm', 7],
    ]);
  });
});
