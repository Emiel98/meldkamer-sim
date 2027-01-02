import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { DIENST, DIENSTEN, type Dienst } from '../spel/eenheden';
import { euro as bedrag } from '../spel/korps';
import { DIENSTNAAM, GROOT, MAXREGEL, som, type Aantal, type TeamActie, type Teambeeld } from '../spel/team';
import { WAARTEKST } from '../spel/vrienden';
import { acc, haalAccount, uitgezet, vraag } from './account';
import { ACCOUNT, HOOFD, lees, schrijf, segment, st, ui, ververs } from './staat';
import { ic } from './icons';
import { naarSamen } from './korps';

/** Je team: het weekdoel, de grote inzet van vandaag, de chat en de ranglijst van teams. */
const PAD = '/api/account/team',
  GEZIEN = 'meldkamer-teamchat',
  NIETS: Aantal = { po: 0, br: 0, am: 0 },
  f = {
    r: null as Teambeeld | null,
    op: -1e9,
    /** het vak was net nog in beeld */ beeld: -1e9,
    tab: 'team' as 'team' | 'chat' | 'rang',
    naam: '',
    code: '',
    regel: '',
    fout: '',
    goed: '',
    bezig: false,
    zeker: '',
    beheer: false,
    stuur: { ...NIETS },
  };
let gezien = lees(GEZIEN, { t: 0 }).t;
export async function haalTeam(nu = false): Promise<void> {
  const wacht = performance.now() - f.beeld < 3000 ? 14_000 : 180_000;
  if (!ACCOUNT || (!nu && performance.now() - f.op < wacht)) return;
  f.op = performance.now();
  try {
    const was = f.r?.team;
    f.r = await vraag<Teambeeld>(PAD);
    // Is er net iets gehaald, dan staat het geld al op de server.
    if (was && ((f.r.team?.week.kreeg && !was.week.kreeg) || (f.r.team?.dag?.klaar && !was.dag?.klaar)))
      void haalAccount();
    ververs();
  } catch (e) {
    uitgezet(e);
  }
}
if (HOOFD && ACCOUNT)
  setInterval(() => {
    if (document.visibilityState === 'visible' && acc.info && !acc.vorm && !st.s?.les) void haalTeam();
  }, 5000);
async function doe(a: TeamActie, goed = ''): Promise<boolean> {
  if (f.bezig) return false;
  f.bezig = true;
  f.fout = f.goed = '';
  ververs();
  let ok = true;
  try {
    const was = f.r?.team?.dag?.klaar;
    f.r = await vraag<Teambeeld>(PAD, a);
    f.op = performance.now();
    f.goed = goed;
    if (f.r.team?.dag?.klaar && !was) void haalAccount();
  } catch (e) {
    ok = false;
    if (!uitgezet(e)) f.fout = e instanceof Error ? e.message : 'Dit lukt nu even niet.';
  }
  f.bezig = false;
  ververs();
  return ok;
}
/** Het teken en het bedrag blijven op één regel. */
const euro = (n: number): string => bedrag(n).replace(/\s/g, '\u00a0');
let klokje = 0;
const eerst = (k: string, g: () => void) => (): void => {
  if (f.zeker === k) {
    f.zeker = '';
    g();
  } else {
    f.zeker = k;
    clearTimeout(klokje);
    klokje = window.setTimeout(() => {
      f.zeker = '';
      ververs();
    }, 4000);
  }
  ververs();
};
/** Berichten van je team die je nog niet las. */
export const teamNieuw = (): number => f.r?.team?.chat.filter((r) => r.t > gezien && r.naam !== ACCOUNT).length ?? 0;
const las = (): void => {
  const t = f.r?.team?.chat.at(-1)?.t ?? 0;
  if (t > gezien) {
    gezien = t;
    schrijf(GEZIEN, { t });
    queueMicrotask(ververs);
  }
};
const wanneer = (t: number): string => {
  const d = new Date(t);
  return d.toDateString() === new Date().toDateString()
    ? d.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' })
    : d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' });
};
const uitleg = (): TemplateResult =>
  html`${f.fout ? html`<p class="fout" role="alert">${f.fout}</p>` : nothing}${f.goed ? html`<p class="goed" role="status">${f.goed}</p>` : nothing}`;
const balk = (n: number, van: number): TemplateResult =>
  html`<span class="slijt tbalk"><i><b class=${n >= van ? '' : 'xp'} style="width:${Math.min(100, Math.round((n / Math.max(1, van)) * 100))}%"></b></i><strong>${n} van ${van}</strong></span>`;
const veld = (
  id: string,
  label: string,
  k: 'naam' | 'code',
  max: number,
  knop: string,
  min: number,
  stuur: (t: string) => void,
): TemplateResult =>
  html`<form class="zeg" @submit=${(e: Event) => {
    e.preventDefault();
    if (f[k].trim().length >= min) stuur(f[k].trim());
  }}><label class="wis" for=${id}>${label}</label><input id=${id} autocomplete="off" spellcheck="false" maxlength=${max} placeholder=${label} .value=${live(f[k])} @input=${(
    e: Event,
  ) => {
    f[k] = (e.target as HTMLInputElement).value;
    f.fout = f.goed = '';
    ververs();
  }} /><button class="knop" ?disabled=${f.bezig || f[k].trim().length < min}>${knop}</button></form>`;
const wis = (ok: boolean): void => {
  if (ok) {
    f.naam = f.code = '';
    ververs();
  }
};
const spelers = (n: number): string => `${n} ${n === 1 ? 'speler' : 'spelers'}`;

function zonder(r: Teambeeld): TemplateResult {
  return html`<p>Samen halen jullie elke week een doel, en elke dag is er een grote inzet die niemand alleen aankan.</p>
    ${veld('teamcode', 'Teamcode', 'code', 8, 'Doe mee', 6, (code) => void doe({ d: 'code', code }).then(wis))}
    ${veld('teamnaam', 'Teamnaam', 'naam', 24, 'Maak een team', 3, (naam) => void doe({ d: 'maak', naam }).then(wis))}
    ${r.open.length ? html`<h3>Open teams</h3>${r.open.map((t) => html`<div class="vriend"><div><b>${t.naam}</b><small>${spelers(t.leden)}, ${t.n} meldingen deze week</small></div><button class="knop groen" ?disabled=${f.bezig} @click=${() => void doe({ d: 'erbij', id: t.id })}>Doe mee</button></div>`)}` : nothing}`;
}
type T = NonNullable<Teambeeld['team']>;
function groteInzet(d: NonNullable<T['dag']>): TemplateResult {
  const g = GROOT[d.g],
    al = som(d.ik),
    kies = som(f.stuur),
    zet = (x: Dienst, n: number): void => {
      f.stuur = { ...f.stuur, [x]: Math.max(0, f.stuur[x] + n) };
      f.fout = f.goed = '';
      ververs();
    };
  return html`<div class="teamdag"><h3>Grote inzet van vandaag</h3><p><b>${g.naam}</b><br />${g.tekst}</p>
    ${DIENSTEN.filter((x) => d.nodig[x]).map((x) => {
      const kan = !d.klaar && !d.elders;
      return html`<div class="teamrij ${kan ? 'keus' : ''}"><span>${DIENST[x]}</span>${balk(d.er[x], d.nodig[x])}${
        kan
          ? html`<span class="stap"><button class="knop" aria-label="Eén minder, ${DIENSTNAAM[x]}" ?disabled=${!f.stuur[x]} @click=${() => zet(x, -1)}>${ic.min}</button><b>${f.stuur[x]}</b><button class="knop" aria-label="Eén meer, ${DIENSTNAAM[x]}" ?disabled=${f.stuur[x] >= d.kan[x] || kies >= d.kan.samen} @click=${() => zet(x, 1)}>${ic.plus}</button></span>`
          : nothing
      }</div>`;
    })}
    ${
      d.klaar
        ? html`<p class="goed">Gehaald.${al ? ` Je kreeg ${euro(d.geld)}.` : ''} Morgen is er een nieuwe.</p>`
        : d.elders
          ? html`<p class="klein">Je stuurde vandaag al voertuigen met een ander team.</p>`
          : html`<div class="actierij"><button class="knop groen" ?disabled=${f.bezig || !kies} @click=${() =>
              void doe({ d: 'stuur', ...f.stuur }).then(() => {
                f.stuur = { ...NIETS };
                ververs();
              })}>${kies ? `Stuur ${kies} ${kies === 1 ? 'voertuig' : 'voertuigen'}` : 'Stuur voertuigen'}</button></div><p class="klein">${al ? `Jij stuurde er ${al}. ` : ''}${d.kan.samen ? `Je kunt er nog ${d.kan.samen} sturen. ` : al ? 'De rest moet van je team komen. ' : 'Je hebt geen voertuigen die nog nodig zijn. '}Wie iets stuurt, krijgt ${euro(d.geld)} als het lukt. Je voertuigen blijven gewoon in dienst.</p>`
    }</div>`;
}
function teamtab(t: T, ik: string): TemplateResult {
  const baas = t.baas === ik,
    mijn = t.leden.find((l) => l.s === ik)?.n ?? 0,
    gehaald = t.week.n >= t.week.doel;
  return html`${
    t.leden.length < 2
      ? html`<p class="klein">Vraag iemand erbij. Met twee spelers beginnen het weekdoel en de grote inzet.</p>`
      : html`<h3>Weekdoel</h3>${balk(t.week.n, t.week.doel)}<p class="klein">${
          t.week.kreeg
            ? `Gehaald. Je kreeg ${euro(t.week.geld)}.`
            : gehaald
              ? `Gehaald. Rond zelf nog ${t.week.min - mijn} meldingen af, dan krijg jij ook ${euro(t.week.geld)}.`
              : `Meldingen die jullie deze week samen afronden. Iedereen krijgt ${euro(t.week.geld)}${t.week.min ? `, als je er zelf minstens ${t.week.min} doet` : ''}.`
        }</p>${t.dag ? groteInzet(t.dag) : nothing}`
  }
    <h3>Spelers</h3>${[...t.leden]
      .sort((a, b) => b.n - a.n)
      .map(
        (l) =>
          html`<div class="vriend"><i class="stip ${l.waar}" aria-hidden="true"></i><div><b>${l.naam}${l.s === t.baas ? html` <em class="leider">Leider</em>` : nothing}</b><small>${l.n} ${l.n === 1 ? 'melding' : 'meldingen'} deze week${l.s === ik ? '' : `, ${WAARTEKST[l.waar].toLowerCase()}`}</small></div>${
            f.beheer && baas && l.s !== ik
              ? html`<button class="knop" ?disabled=${f.bezig} @click=${eerst(`b${l.s}`, () => void doe({ d: 'baas', s: l.s }, `${l.naam} is nu de leider.`))}>${f.zeker === `b${l.s}` ? 'Zeker?' : 'Maak leider'}</button><button class="knop ${f.zeker === `w${l.s}` ? 'rood' : ''}" ?disabled=${f.bezig} @click=${eerst(`w${l.s}`, () => void doe({ d: 'lidweg', s: l.s }, `${l.naam} zit niet meer in het team.`))}>${f.zeker === `w${l.s}` ? 'Zeker?' : 'Haal weg'}</button>`
              : nothing
          }</div>`,
      )}
    <div class="codevak"><span>Teamcode</span><b class="code">${t.code}</b><button class="knop" @click=${async () => {
      try {
        await navigator.clipboard.writeText(t.code);
        f.goed = 'De code is gekopieerd.';
      } catch {
        f.goed = '';
      }
      ververs();
    }}>Kopieer</button></div>
    <button class="knop dof links" aria-expanded=${f.beheer} @click=${() => {
      f.beheer = !f.beheer;
      f.naam = '';
      ververs();
    }}>${f.beheer ? 'Klaar' : 'Beheer je team'}</button>
    ${
      f.beheer
        ? html`${
            baas
              ? html`<div class="instel"><label class="vink"><input type="checkbox" .checked=${live(t.open)} ?disabled=${f.bezig} @change=${() => void doe({ d: 'open', aan: !t.open })} /><span>Iedereen mag erbij<small>Je team staat dan in de lijst met open teams</small></span></label></div>${veld('teamnaam', 'Nieuwe naam', 'naam', 24, 'Wijzig', 3, (naam) => void doe({ d: 'naam', naam }, 'De naam is gewijzigd.').then(wis))}<div class="actierij"><button class="knop" ?disabled=${f.bezig} @click=${() => void doe({ d: 'nieuwecode' }, 'De oude code werkt niet meer.')}>Maak een nieuwe code</button></div>`
              : nothing
          }<div class="actierij"><button class="knop ${f.zeker === 'uit' ? 'rood' : ''}" ?disabled=${f.bezig} @click=${eerst(
            'uit',
            () =>
              void doe({ d: 'uit' }).then(() => {
                f.beheer = false;
                f.tab = 'team';
              }),
          )}>${f.zeker === 'uit' ? 'Zeker?' : t.leden.length > 1 ? 'Ga uit het team' : 'Hef het team op'}</button></div>`
        : nothing
    }`;
}
function chattab(t: T, ik: string): TemplateResult {
  las();
  return html`<div class="teamchat" id="teamchat" role="log" aria-label="Teamchat">${t.chat.length ? nothing : html`<p class="klein">Nog geen berichten.</p>`}${t.chat.map(
    (r) =>
      html`<div class=${r.s === ik ? 'j' : ''}><small><b>${r.s === ik ? 'Jij' : r.naam}</b> ${wanneer(r.t)}</small><p>${r.tekst}</p>${r.s === ik || t.baas === ik ? html`<button class="weg" aria-label="Verwijder dit bericht" title="Verwijder" ?disabled=${f.bezig} @click=${() => void doe({ d: 'regelweg', id: r.id })}>${ic.sluit}</button>` : nothing}</div>`,
  )}</div>
    <form class="zeg" @submit=${(e: Event) => {
      e.preventDefault();
      const tekst = f.regel.trim();
      if (tekst)
        void doe({ d: 'zeg', tekst }).then((ok) => {
          if (ok) f.regel = '';
          ververs();
          onderin();
        });
    }}><label class="wis" for="teamregel">Bericht aan je team</label><input id="teamregel" autocomplete="off" maxlength=${MAXREGEL} placeholder="Bericht aan je team" .value=${live(f.regel)} @input=${(
      e: Event,
    ) => {
      f.regel = (e.target as HTMLInputElement).value;
      ververs();
    }} /><button class="knop" ?disabled=${f.bezig || !f.regel.trim()}>Stuur</button></form><p class="klein">Je hele team leest mee. De beheerder kan dat ook.</p>`;
}
/** Het nieuwste bericht staat onderaan, dus daar begint het. */
const onderin = (): void => {
  requestAnimationFrame(() => {
    const e = document.getElementById('teamchat');
    if (e) e.scrollTop = e.scrollHeight;
  });
};
/** Van een bericht op je telefoon meteen naar de chat van je team, ook tijdens een dienst. */
export function toonTeamchat(): void {
  f.tab = 'chat';
  if (st.s) ui.venster = 'samen';
  else naarSamen();
  void haalTeam(true).then(onderin);
  ververs();
  onderin();
}
if (HOOFD && ACCOUNT && new URLSearchParams(location.search).get('open') === 'team') {
  history.replaceState(null, '', location.pathname);
  queueMicrotask(toonTeamchat);
}
const rangtab = (r: Teambeeld): TemplateResult =>
  html`<p class="klein">Meldingen die elk team deze week afrondde.</p>${r.rang.map((t, i) => html`<div class="doerij ${t.id === r.team?.id ? 'ik' : ''}"><b class="nr">${i + 1}</b><span>${t.naam}<small>${spelers(t.leden)}</small></span><em>${t.n}</em></div>`)}${r.plaats > r.rang.length ? html`<p class="klein">Jullie staan op plaats ${r.plaats}.</p>` : nothing}`;

export function teamvak(): TemplateResult | typeof nothing {
  if (!ACCOUNT) return nothing;
  f.beeld = performance.now();
  void haalTeam();
  const r = f.r,
    ik = ACCOUNT.normalize('NFC').toLowerCase();
  if (!r?.aan) return nothing;
  const t = r.team,
    n = teamNieuw();
  return html`<section class="mee vrienden team"><h2>${t ? t.naam : 'Team'}${t ? html`<span>${spelers(t.leden.length)}${r.plaats && t.leden.some((l) => l.n) ? `, plaats ${r.plaats}` : ''}</span>` : nothing}</h2>${uitleg()}${
    t
      ? html`${segment(
          'Onderdeel van je team',
          [
            ['team', 'Team'],
            ['chat', 'Chat', f.tab === 'chat' ? 0 : n],
            ['rang', 'Ranglijst'],
          ],
          f.tab,
          (x) => {
            f.tab = x;
            f.fout = f.goed = '';
            if (x === 'chat') onderin();
          },
          true,
        )}${f.tab === 'team' ? teamtab(t, ik) : f.tab === 'chat' ? chattab(t, ik) : rangtab(r)}`
      : zonder(r)
  }</section>`;
}
