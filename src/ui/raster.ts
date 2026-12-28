import { lees, schrijf } from './basis';

/** Handmatig aanpassen van de rastergrenzen in de klassieke tabbladen. */
export function verstelTabbladen(): void {
  const grid = document.getElementById('app')!.querySelector<HTMLElement>('.werk > .rooster');
  if (!grid || matchMedia('(max-width: 920px)').matches || getComputedStyle(grid).display !== 'grid') return;
  const key =
    'meldkamer-raster-' + grid.className.match(/\br[1-5]\b/)?.[0] + (grid.closest('.metpaneel') ? '-paneel' : '');
  type As = 'x' | 'y';
  const tracks = (as: As): number[] =>
    (as === 'x' ? getComputedStyle(grid).gridTemplateColumns : getComputedStyle(grid).gridTemplateRows)
      .split(/\s+/)
      .map(parseFloat)
      .filter(Number.isFinite);
  const zet = (as: As, maten: number[]): void => {
    const totaal = maten.reduce((a, b) => a + b, 0);
    if (totaal > 0)
      grid.style[as === 'x' ? 'gridTemplateColumns' : 'gridTemplateRows'] = maten
        .map((n) => 'minmax(0,' + (n / totaal) * 100 + 'fr)')
        .join(' ');
  };
  if (grid.dataset.verstel !== key) {
    grid.dataset.verstel = key;
    grid.style.position = 'relative';
    grid.style.gridTemplateColumns = '';
    grid.style.gridTemplateRows = '';
    const bewaard = lees<Partial<Record<As, unknown>>>(key, {});
    for (const as of ['x', 'y'] as const) {
      const l = bewaard[as];
      if (
        Array.isArray(l) &&
        l.length === tracks(as).length &&
        l.every((n: unknown) => typeof n === 'number' && Number.isFinite(n) && n > 0)
      )
        zet(as, l as number[]);
    }
  }
  let laag = grid.querySelector<HTMLElement>(':scope > .rastergrepen');
  if (!laag) {
    laag = document.createElement('div');
    laag.className = 'rastergrepen';
    laag.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:20';
    grid.appendChild(laag);
  }
  if (laag.dataset.sleept || laag.contains(document.activeElement)) return;
  laag.replaceChildren();
  const stijl = getComputedStyle(grid);
  const bewaar = (): void => {
    schrijf(key, { x: tracks('x'), y: tracks('y') });
  };
  for (const as of ['x', 'y'] as const) {
    const maten = tracks(as);
    const gap = parseFloat(as === 'x' ? stijl.columnGap : stijl.rowGap) || 0;
    let grens = parseFloat(as === 'x' ? stijl.paddingLeft : stijl.paddingTop) || 0;
    for (let i = 0; i < maten.length - 1; i++) {
      grens += maten[i];
      const knop = document.createElement('button');
      knop.type = 'button';
      knop.title =
        as === 'x' ? 'Sleep om vakken breder of smaller te maken' : 'Sleep om vakken hoger of lager te maken';
      knop.setAttribute('aria-label', knop.title);
      knop.style.cssText =
        'position:absolute;pointer-events:auto;touch-action:none;border:0;padding:0;min-height:0;min-width:0;background:#6da9d2;opacity:0;transition:opacity .15s;' +
        (as === 'x'
          ? 'top:0;bottom:0;width:8px;cursor:col-resize;left:'
          : 'left:0;right:0;height:8px;cursor:row-resize;top:') +
        (grens + gap / 2 - 4) +
        'px';
      // In het telefoontabblad scheidt de horizontale grens uitsluitend telefoon en portofoon.
      // De gesprek- en vragenpanelen lopen over beide rijen door.
      if (as === 'y' && grid.classList.contains('r1')) {
        knop.style.right = 'auto';
        knop.style.left = (parseFloat(stijl.paddingLeft) || 0) + 'px';
        knop.style.width = tracks('x')[0] + 'px';
        knop.style.height = '4px';
        knop.style.top = grens + gap / 2 - 2 + 'px';
      }
      knop.onmouseenter = knop.onfocus = () => {
        knop.style.opacity = '1';
      };
      knop.onmouseleave = knop.onblur = () => {
        if (!laag.dataset.sleept) knop.style.opacity = '0';
      };
      const schuif = (begin: number[], delta: number): void => {
        const min = Math.min(120, (begin[i] + begin[i + 1]) / 3);
        delta = Math.max(min - begin[i], Math.min(begin[i + 1] - min, delta));
        const nieuw = [...begin];
        nieuw[i] += delta;
        nieuw[i + 1] -= delta;
        zet(as, nieuw);
        knop.style[as === 'x' ? 'left' : 'top'] =
          nieuw.slice(0, i + 1).reduce((a, b) => a + b, 0) +
          gap * (i + 0.5) +
          (parseFloat(as === 'x' ? stijl.paddingLeft : stijl.paddingTop) || 0) -
          (as === 'y' && grid.classList.contains('r1') ? 2 : 4) +
          'px';
      };
      knop.onpointerdown = (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        knop.setPointerCapture(e.pointerId);
        laag.dataset.sleept = '1';
        const begin = tracks(as),
          start = as === 'x' ? e.clientX : e.clientY;
        knop.onpointermove = (ev) => schuif(begin, (as === 'x' ? ev.clientX : ev.clientY) - start);
        const stop = (ev: PointerEvent): void => {
          if (ev.type === 'pointercancel') zet(as, begin);
          else bewaar();
          delete laag.dataset.sleept;
          knop.onpointermove = null;
          knop.blur();
          verstelTabbladen();
        };
        knop.onpointerup = knop.onpointercancel = stop;
      };
      knop.onkeydown = (e) => {
        const d =
          as === 'x'
            ? e.key === 'ArrowLeft'
              ? -1
              : e.key === 'ArrowRight'
                ? 1
                : 0
            : e.key === 'ArrowUp'
              ? -1
              : e.key === 'ArrowDown'
                ? 1
                : 0;
        if (d) {
          e.preventDefault();
          schuif(tracks(as), d * 16);
          bewaar();
        }
      };
      laag.appendChild(knop);
      grens += gap;
    }
  }
  const herstel = document.createElement('button');
  herstel.type = 'button';
  herstel.textContent = 'Herstel indeling';
  herstel.title = 'Herstel standaardafmetingen';
  herstel.style.cssText =
    'position:absolute;right:8px;top:8px;pointer-events:auto;font-size:12px;padding:4px 8px;background:var(--kop);color:white;opacity:0';
  herstel.onmouseenter = herstel.onfocus = () => {
    herstel.style.opacity = '1';
  };
  herstel.onmouseleave = herstel.onblur = () => {
    herstel.style.opacity = '0';
  };
  herstel.onclick = () => {
    schrijf(key, {});
    grid.style.gridTemplateColumns = '';
    grid.style.gridTemplateRows = '';
    herstel.blur();
    verstelTabbladen();
  };
  laag.appendChild(herstel);
}
