import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { MAXFOTO, naamVan, type Naamsleutel } from '../spel/namen';
import { plus, regels } from '../spel/regels';
import { zonderWit } from '../spel/zonderwit';
import { beheer, LATENLOS } from './beheer';
import { doe, regel } from './beheer-delen';
import { vraagServer } from './net';
import { venster, ververs } from './staat';

/** Een eigen foto bij een voertuig. Het beeld wordt hier al op maat gemaakt, zodat er nooit een groot bestand naar de spelers gaat. */
const B = 400,
  H = 200,
  /** groter hoeft een foto niet te blijven om te kunnen inzoomen */ WERK = 1600,
  MAXBESTAND = 20_000_000;
interface Werk {
  k: Naamsleutel;
  bron: HTMLCanvasElement;
  /** dezelfde foto zonder zijn witte achtergrond, zodra iemand daarom vraagt */ los?: HTMLCanvasElement;
  zoom: number;
  x: number;
  y: number;
  spiegel: boolean;
  wit: boolean;
  beeld: string;
  bezig: boolean;
}
let w: Werk | null = null,
  fout = '';
LATENLOS.push(() => {
  w = null;
});
const doek = (b: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] => {
  const c = document.createElement('canvas');
  c.width = b;
  c.height = h;
  return [c, c.getContext('2d', { willReadFrequently: true })!];
};
function teken(q: Werk): void {
  if (q.wit && !q.los) {
    const { width: b, height: h } = q.bron,
      [c, g] = doek(b, h);
    g.drawImage(q.bron, 0, 0);
    const d = g.getImageData(0, 0, b, h);
    zonderWit(d.data, b, h);
    g.putImageData(d, 0, 0);
    q.los = c;
  }
  const van = q.wit ? q.los! : q.bron,
    [c, g] = doek(B, H),
    s = (Math.min(B / van.width, H / van.height) * q.zoom) / 100,
    b = van.width * s,
    h = van.height * s;
  g.imageSmoothingQuality = 'high';
  g.translate(B / 2, H / 2);
  g.translate((q.x / 100) * ((B + b) / 4), (q.y / 100) * ((H + h) / 4));
  if (q.spiegel) g.scale(-1, 1);
  g.drawImage(van, -b / 2, -h / 2, b, h);
  // Kan een browser geen webp maken, dan wordt het vanzelf png.
  q.beeld = c.toDataURL('image/webp', 0.86);
}
async function kies(k: Naamsleutel, e: Event): Promise<void> {
  const el = e.target as HTMLInputElement,
    f = el.files?.[0];
  el.value = '';
  if (!f) return;
  fout = '';
  try {
    if (!/^image\/(png|jpeg|webp)$/.test(f.type)) throw new Error('Kies een foto als jpg, png of webp.');
    if (f.size > MAXBESTAND) throw new Error('Deze foto is te groot. Kies er een tot 20 MB.');
    const m = await createImageBitmap(f).catch(() => {
      throw new Error('Deze foto is niet te openen. Kies een andere.');
    });
    if (m.width < 80 || m.height < 40)
      throw new Error('Deze foto is te klein. Kies er een van minstens 80 bij 40 punten.');
    const s = Math.min(1, WERK / Math.max(m.width, m.height)),
      [c, g] = doek(Math.max(1, Math.round(m.width * s)), Math.max(1, Math.round(m.height * s)));
    g.imageSmoothingQuality = 'high';
    g.drawImage(m, 0, 0, c.width, c.height);
    m.close();
    w = { k, bron: c, zoom: 100, x: 0, y: 0, spiegel: false, wit: false, beeld: '', bezig: false };
    teken(w);
  } catch (x) {
    fout = `${k}|${x instanceof Error ? x.message : 'Dat lukte niet.'}`;
  }
  ververs();
}
async function bewaar(q: Werk): Promise<void> {
  const data = q.beeld.slice(q.beeld.indexOf(',') + 1);
  if (data.length * 0.75 > MAXFOTO) {
    fout = `${q.k}|Deze foto blijft te groot. Kies een andere.`;
    w = null;
    ververs();
    return;
  }
  q.bezig = true;
  ververs();
  let id = '';
  const ok = await doe(async () => {
    id = (await vraagServer<{ id: string }>('/api/beheer/wagenfoto', { data })).id;
    return '';
  });
  // Precies dezelfde foto als nu: dan is er niets te bewaren.
  if (ok && (id === regels().fotos?.[q.k] || (await regel({ d: 'foto', w: q.k, foto: id })))) w = null;
  else {
    q.bezig = false;
    // De reden staat bovenaan het blad, dus daar moet je dan ook naar kunnen kijken.
    if (beheer.fout) {
      fout = `${q.k}|${beheer.fout}`;
      w = null;
    }
  }
  ververs();
}
/** De regel in het blok van een voertuig: wat er nu te zien is, en de knoppen. */
export function fotoveld(k: Naamsleutel, plaatje: TemplateResult): TemplateResult {
  const eigen = !!regels().fotos?.[k],
    vorige = regels().fotosOud?.[k],
    [van, tekst] = fout.split('|');
  return html`<div class="prijsveld fotoveld">${plaatje}<span>Plaatje<small>${!eigen ? 'Nu de tekening van het spel.' : plus().fotoAan ? 'Nu een eigen foto.' : "Er is een foto, maar foto's staan uit. Nu zie je de tekening."}</small></span><div class="fotoknoppen"><label class="knop">${eigen ? 'Andere foto' : 'Kies een foto'}<input class="wis" type="file" accept="image/png,image/jpeg,image/webp" ?disabled=${beheer.bezig} @change=${(e: Event) => void kies(k, e)} /></label>${
    eigen
      ? html`<button class="knop" ?disabled=${beheer.bezig} @click=${() => void regel({ d: 'foto', w: k, foto: '' })}>Terug naar tekening</button>`
      : nothing
  }${
    vorige
      ? html`<button class="knop" ?disabled=${beheer.bezig} @click=${() => void regel({ d: 'foto', w: k, foto: vorige })}><img class="wagen" src=${`/api/wagenfoto/${vorige}`} alt="" width="64" height="32" />Vorige foto terug</button>`
      : nothing
  }</div>${van === k ? html`<p class="fout" role="alert">${tekst}</p>` : nothing}</div>`;
}
/** Het venster waarin je de foto op zijn plek zet. */
export function fotovenster(): TemplateResult | typeof nothing {
  // Tijdens het bewaren staat het overzicht van de wijziging ervoor.
  if (!w || w.bezig) return nothing;
  const q = w,
    zet = (f: () => void): void => {
      f();
      teken(q);
      ververs();
    },
    schuif = (naam: string, veld: 'zoom' | 'x' | 'y', min: number, max: number): TemplateResult =>
      html`<label class="fotoschuif"><span>${naam}</span><input type="range" min=${min} max=${max} step="1" .value=${live(String(q[veld]))} @input=${(
        e: Event,
      ) => {
        const n = Number((e.target as HTMLInputElement).value);
        zet(() => {
          q[veld] = n;
        });
      }} /></label>`,
    vink = (naam: string, uitleg: string, veld: 'spiegel' | 'wit'): TemplateResult =>
      html`<label class="vink"><input type="checkbox" .checked=${live(q[veld])} @change=${(e: Event) => {
        const aan = (e.target as HTMLInputElement).checked;
        zet(() => {
          q[veld] = aan;
        });
      }} /><span>${naam}<small>${uitleg}</small></span></label>`;
  return venster(
    `Foto van ${naamVan(q.k)}`,
    () => {
      w = null;
    },
    html`<div class="fotobeeld"><img src=${q.beeld} alt="Zo komt de foto in het spel" /></div>
      ${schuif('Groter of kleiner', 'zoom', 50, 400)}${schuif('Naar links of rechts', 'x', -100, 100)}${schuif('Omhoog of omlaag', 'y', -100, 100)}
      ${vink('Spiegel de foto', 'In het spel rijden voertuigen naar rechts.', 'spiegel')}${vink('Haal een witte achtergrond weg', 'Kijk in het voorbeeld of het voertuig heel blijft.', 'wit')}
      <div class="actierij los"><button class="knop" @click=${() => {
        w = null;
        ververs();
      }}>Terug</button><button class="knop groen" @click=${() => void bewaar(q)}>Gebruik deze foto</button></div>`,
  );
}
