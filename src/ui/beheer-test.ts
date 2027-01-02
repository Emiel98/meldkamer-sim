import { html, nothing, type TemplateResult } from 'lit-html';
import { gebruikEigen } from '../spel/eigen';
import { MELDINGEN, soort } from '../spel/meldingen';
import { proefbaar, proefId } from '../spel/proef';
import { beheer } from './beheer';
import { toonMelding } from './beheer-delen';
import { getal, ververs } from './staat';

/* Testcentrum: speelt meldingen na in dit venster. Er gaat niets naar spelers en er wordt niets bewaard. */
interface Uitslag {
  naam: string;
  zegt: string;
  wat: string;
}
/** Onder dit cijfer is een melding met goede keuzes niet eerlijk; dezelfde grens als bij het bewaren van een eigen melding. */
const GRENS = 7.5;
const v = { bezig: false, stop: false, n: 0, van: 0, som: 0, mis: [] as Uitslag[], klaar: 0 };
const adem = (): Promise<void> => new Promise((k) => setTimeout(k, 0));
/** Speelt `hoeveel` willekeurige meldingen na, of allemaal. */
async function speel(hoeveel: number): Promise<void> {
  if (v.bezig) return;
  const l = MELDINGEN.filter(proefbaar).map((m) => ({
    id: m.id,
    naam: m.titel ?? soort(m.soort[0]).naam,
    zegt: m.opening.replace('{detail}', ''),
  }));
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  const kies = l.slice(0, hoeveel);
  Object.assign(v, { bezig: true, stop: false, n: 0, van: kies.length, som: 0, mis: [], klaar: 0 });
  for (const m of kies) {
    if (v.stop || beheer.tab !== 'test') break;
    let r: ReturnType<typeof proefId>;
    try {
      r = proefId(m.id, beheer.regels.eigen);
    } catch {
      r = { fout: 'Deze melding is niet te spelen.' };
    } finally {
      gebruikEigen(beheer.regels.eigen);
    }
    v.n++;
    if ('fout' in r) v.mis.push({ naam: m.naam, zegt: m.zegt, wat: r.fout });
    else {
      v.som += r.cijfer;
      if (r.cijfer < GRENS)
        v.mis.push({ naam: m.naam, zegt: m.zegt, wat: `Hooguit een ${getal(r.cijfer)}. ${r.beter[0] ?? ''}`.trim() });
    }
    if (v.n % 3 === 0) {
      ververs();
      await adem();
    }
  }
  v.bezig = false;
  v.klaar = Date.now();
  ververs();
}
export function testcentrum(): TemplateResult {
  const goed = v.n - v.mis.length,
    alle = MELDINGEN.filter(proefbaar).length;
  return html`<h2>Testcentrum</h2><p class="klein">Speelt meldingen na zoals een goede centralist dat doet, met jouw instellingen. Spelers merken er niets van.</p>
    <section class="vak"><h2>Meldingen naspelen<span>${v.van ? `${v.n} van ${v.van}` : ''}</span></h2><div class="blok">
      ${
        v.bezig
          ? html`<progress max=${v.van} value=${v.n} aria-label="Nagespeelde meldingen"></progress><button class="knop links" @click=${() => {
              v.stop = true;
            }}>Stop</button>`
          : html`<div class="opdrachten"><button class="knop groen" @click=${() => void speel(40)}>Speel er 40 na</button><button class="knop" @click=${() => void speel(alle)}>Speel alle ${alle} na</button></div>`
      }${v.n && !v.bezig ? html`<p class=${v.mis.length ? 'fout' : 'goed'} role="status">${v.mis.length ? `${goed} van ${v.n} zijn in orde. ${v.mis.length === 1 ? 'Eén melding vraagt aandacht.' : `${v.mis.length} meldingen vragen aandacht.`}` : `Alle ${v.n} zijn in orde, gemiddeld een ${getal(Math.round((v.som / v.n) * 10) / 10)}.`}</p>` : nothing}
    </div>${v.mis.map((m) => html`<button class="spelerrij" @click=${() => toonMelding(m.naam)}><div><b>${m.naam}</b><small>${m.zegt} ${m.wat}</small></div></button>`)}</section>`;
}
