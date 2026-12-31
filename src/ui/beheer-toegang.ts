import { html, nothing, svg, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import {
  keurBeheernaam,
  MINBEHEERWACHTWOORD,
  RECHT,
  keurRechten,
  RECHTGROEP,
  ROLKEUZE,
  wisselRecht,
  type BeheerderInfo,
  type Recht,
} from '../spel/beheerders';
import { teMakkelijk } from '../spel/wachtwoord';
import { sleutel } from './account';
import { beheer, kijk, metPin, uitgelogd, wieBenIk } from './beheer';
import { datum, doe, eerst, klik, melding, zeker } from './beheer-delen';
import { ic } from './icons';
import { vraagServer } from './net';
import { venster, ververs } from './staat';

/** Inloggen in het beheer, het hoofdaccount maken, uitnodigingen en het beheer van andere beheerders. */
const t = {
  vorm: '' as '' | 'herstel',
  naam: '',
  ww: '',
  weer: '',
  nieuw: '',
  code: '',
  toon: false,
  herstel: '',
  uitnodiging: '',
  /** naam bij de uitnodiging in de link */ voor: '',
  lijst: [] as BeheerderInfo[],
  open: '',
  link: '',
  linkVoor: '',
  maak: null as null | { naam: string; rechten: Recht[] },
  mijn: '' as '' | 'ww' | 'code' | 'twee' | 'tweeuit',
  /** de server vraagt om de code uit de app */ stap2: false,
  zes: '',
  /** sleutel voor de app, alleen tijdens het aanzetten */ app: null as null | {
    geheim: string;
    link: string;
    qr: string;
    n: number;
  },
  pin: '',
};
const leegVelden = (): void => {
  t.zes = t.pin = t.ww = t.weer = t.nieuw = t.code = '';
  t.toon = false;
};
/** De code staat achter het hekje in de link, zodat hij nooit in een logboek van de server komt. */
{
  const m = /^#uitnodiging=([A-Za-z0-9-]{12,40})$/.exec(location.hash);
  if (m) {
    t.uitnodiging = m[1];
    history.replaceState(null, '', location.pathname);
    void vraagServer<{ naam: string }>('/api/beheer/uitnodiging', { code: t.uitnodiging })
      .then((r) => {
        t.voor = r.naam;
      })
      .catch((e: unknown) => {
        t.uitnodiging = '';
        beheer.fout = e instanceof Error ? e.message : '';
      })
      .finally(ververs);
  }
}
const sl = (naam: string, ww: string): Promise<string> => sleutel(naam, ww, 'meldkamer-beheer');
function keurWw(ww: string, weer: string, naam: string): void {
  if (ww.length < MINBEHEERWACHTWOORD)
    throw new Error(`Kies een wachtwoord van minstens ${MINBEHEERWACHTWOORD} tekens.`);
  if (teMakkelijk(ww, naam, 7)) throw new Error('Dit wachtwoord is te makkelijk te raden. Kies een ander.');
  if (ww !== weer) throw new Error('De twee wachtwoorden zijn niet gelijk.');
}
const veld = (
  label: string,
  k: 'naam' | 'ww' | 'weer' | 'nieuw' | 'code',
  auto: string,
  uitleg = '',
): TemplateResult => {
  const geheim = k === 'ww' || k === 'weer' || k === 'nieuw';
  return html`<label class="los">${label}<input name=${k} type=${geheim && !t.toon ? 'password' : 'text'} autocomplete=${auto} autocapitalize=${k === 'code' ? 'characters' : 'none'} spellcheck="false" maxlength=${geheim ? 200 : 40} .value=${live(t[k])} @input=${(
    e: Event,
  ) => {
    t[k] = (e.target as HTMLInputElement).value;
    if (beheer.fout) {
      beheer.fout = '';
      ververs();
    }
  }} />${uitleg ? html`<small>${uitleg}</small>` : nothing}</label>`;
};
const toon = (): TemplateResult =>
    html`<label class="vink"><input type="checkbox" .checked=${live(t.toon)} @change=${klik(() => {
      t.toon = !t.toon;
    })} /><span>Laat het wachtwoord zien</span></label>`,
  knop = (tekst: string): TemplateResult =>
    html`<button class="knop groen groot" ?disabled=${beheer.bezig}>${beheer.bezig ? 'Even wachten' : tekst}</button>`;
const stuur =
  (f: () => Promise<string>) =>
  (e: Event): void => {
    e.preventDefault();
    void doe(f);
  };
const kopieer = (tekst: string, goed: string): void => {
  void navigator.clipboard
    .writeText(tekst)
    .then(() => {
      beheer.goed = goed;
      beheer.fout = '';
    })
    .catch(() => {
      beheer.fout = 'Kopiëren lukt niet. Houd de tekst ingedrukt en kopieer hem zelf.';
    })
    .finally(ververs);
};
const codescherm = (verder: () => void): TemplateResult =>
  html`<p>Hiermee kies je een nieuw wachtwoord als je het oude vergeet. Je ziet deze code maar één keer.</p><div class="codevak"><b class="code lang">${t.herstel}</b></div><div class="opdrachten"><button class="knop" @click=${() => kopieer(t.herstel, 'De code is gekopieerd.')}>Kopieer</button><button class="knop groen" @click=${() => {
    t.herstel = '';
    beheer.fout = beheer.goed = '';
    verder();
    ververs();
  }}>Ik heb hem bewaard</button></div>`;

const zesveld = (): TemplateResult =>
  html`<label class="los">Code van zes cijfers<input name="zes" class="zes" inputmode="numeric" autocomplete="one-time-code" maxlength="7" .value=${live(t.zes)} @input=${(
    e: Event,
  ) => {
    t.zes = (e.target as HTMLInputElement).value.replace(/[^\d ]/g, '');
    if (beheer.fout) beheer.fout = '';
    ververs();
  }} /></label>`;
export function toegangscherm(): TemplateResult {
  const raam = (titel: string, inhoud: TemplateResult) =>
    html`<main class="rapport smal"><h1>${titel}</h1>${melding()}${inhoud}</main>`;
  if (t.herstel)
    return raam(
      'Bewaar je herstelcode',
      codescherm(() => void wieBenIk()),
    );
  if (t.uitnodiging)
    return raam(
      t.voor ? `Welkom, ${t.voor}` : 'Je uitnodiging wordt gecontroleerd',
      !t.voor
        ? html``
        : html`<p>Je bent uitgenodigd als beheerder van Meldkamer. Kies een wachtwoord, daarna kun je meteen beginnen.</p><form class="account" @submit=${stuur(
            async () => {
              keurWw(t.ww, t.weer, t.voor);
              await vraagServer('/api/beheer/aannemen', { code: t.uitnodiging, sleutel: await sl(t.voor, t.ww) });
              leegVelden();
              t.uitnodiging = '';
              await wieBenIk();
              return '';
            },
          )}><input class="wis" name="gebruiker" autocomplete="username" tabindex="-1" aria-hidden="true" .value=${t.voor} readonly />${veld('Wachtwoord', 'ww', 'new-password', `Minstens ${MINBEHEERWACHTWOORD} tekens`)}${veld('Nog een keer', 'weer', 'new-password')}${toon()}${knop('Begin')}</form>`,
    );
  if (beheer.begin)
    return raam(
      'Maak het hoofdaccount',
      html`<p>Er is nog geen hoofdbeheerder. Dit account mag alles, en maakt straks accounts voor andere beheerders.</p><form class="account" @submit=${stuur(
        async () => {
          const n = keurBeheernaam(t.naam);
          if (!n) throw new Error('Kies een naam van 3 tot 20 letters, cijfers, - of _.');
          if (!beheer.oud && t.code.replace(/[^A-Za-z0-9]/g, '').length < 12) throw new Error('Vul je beheercode in.');
          keurWw(t.ww, t.weer, n);
          const r = await vraagServer<{ herstel: string }>('/api/beheer/begin', {
            code: t.code,
            naam: n,
            sleutel: await sl(n, t.ww),
          });
          leegVelden();
          t.herstel = r.herstel;
          return 'Je hoofdaccount is klaar.';
        },
      )}>${beheer.oud ? nothing : veld('Beheercode', 'code', 'off', 'De code die je als eigenaar kreeg. Hij werkt één keer.')}${veld('Naam', 'naam', 'username', 'Deze naam komt in het logboek te staan.')}${veld('Wachtwoord', 'ww', 'new-password', `Minstens ${MINBEHEERWACHTWOORD} tekens`)}${veld('Nog een keer', 'weer', 'new-password')}${toon()}${knop('Maak hoofdaccount')}</form>`,
    );
  if (t.vorm === 'herstel')
    return raam(
      'Kies een nieuw wachtwoord',
      html`<p>Dit is voor de hoofdbeheerder. Ben je een gewone beheerder, vraag dan om een nieuwe uitnodiging.</p><form class="account" @submit=${stuur(
        async () => {
          keurWw(t.ww, t.weer, t.naam);
          const r = await vraagServer<{ herstel: string }>('/api/beheer/herstel', {
            naam: t.naam,
            code: t.code,
            sleutel: await sl(t.naam, t.ww),
          });
          leegVelden();
          t.vorm = '';
          t.herstel = r.herstel;
          return 'Je wachtwoord is gewijzigd.';
        },
      )}>${veld('Naam', 'naam', 'username')}${veld('Herstelcode', 'code', 'off')}${veld('Nieuw wachtwoord', 'ww', 'new-password', `Minstens ${MINBEHEERWACHTWOORD} tekens`)}${veld('Nog een keer', 'weer', 'new-password')}${toon()}${knop('Wijzig en log in')}<button type="button" class="knop" @click=${klik(
        () => {
          t.vorm = '';
          leegVelden();
          beheer.fout = '';
        },
      )}>Terug naar inloggen</button></form>`,
    );
  if (t.stap2)
    return raam(
      'Code uit je app',
      html`<form class="account" @submit=${stuur(async () => {
        await vraagServer('/api/beheer/in', { naam: t.naam, sleutel: await sl(t.naam, t.ww), tweede: t.zes });
        leegVelden();
        t.stap2 = false;
        await wieBenIk();
        return '';
      })}><p>Open de app met codes op je telefoon en vul de code van Meldkamer beheer in.</p>${zesveld()}${knop('Log in')}<button type="button" class="knop" @click=${klik(
        () => {
          t.stap2 = false;
          leegVelden();
          beheer.fout = '';
        },
      )}>Terug</button></form><p class="klein">Geen telefoon bij de hand? Met je herstelcode of een nieuwe uitnodiging kies je een nieuw wachtwoord. De extra code gaat dan uit.</p>`,
    );
  return raam(
    'Meldkamer beheer',
    html`<form class="account" @submit=${stuur(async () => {
      if (!t.naam.trim() || !t.ww) throw new Error('Vul je naam en wachtwoord in.');
      const r = await vraagServer<{ tweede?: boolean }>('/api/beheer/in', {
        naam: t.naam,
        sleutel: await sl(t.naam, t.ww),
      });
      if (r.tweede) {
        t.stap2 = true;
        return '';
      }
      leegVelden();
      await wieBenIk();
      return '';
    })}>${veld('Naam', 'naam', 'username')}${veld('Wachtwoord', 'ww', 'current-password')}${toon()}${knop('Log in')}<button type="button" class="knop" @click=${klik(
      () => {
        t.vorm = 'herstel';
        leegVelden();
        beheer.fout = '';
      },
    )}>Wachtwoord vergeten</button></form><p class="klein">Dit is alleen voor beheerders. Wil je spelen? <a class="koppeling" href="/">Ga naar het spel</a></p>`,
  );
}

/* ---------- Beheerders en je eigen account ---------- */
export async function haalBeheerders(): Promise<void> {
  t.lijst = (
    await vraagServer<{ beheerders: BeheerderInfo[] }>('/api/beheer/beheerders').catch(() => ({ beheerders: t.lijst }))
  ).beheerders;
  ververs();
}
const linkVan = (code: string): string => `${location.origin}/beheer#uitnodiging=${code}`;
const wijzig = (d: Record<string, unknown>, goed: string, naam = ''): Promise<boolean> =>
  doe(async () => {
    const r = await vraagServer<{ code?: string }>('/api/beheer/beheerder', d);
    if (r.code) {
      t.link = linkVan(r.code);
      t.linkVoor = naam;
    }
    await haalBeheerders();
    return goed;
  });
const zelfdeRechten = (a: Recht[], b: Recht[]): boolean => a.length === b.length && a.every((r) => b.includes(r));
/** De rechten per groep, met bovenaan een snelle keuze. */
const rechtvinken = (l: Recht[], zet: (l: Recht[]) => void): TemplateResult =>
  html`<fieldset class="rechten"><legend>Wat mag deze beheerder?</legend><div class="opdrachten">${ROLKEUZE.map((k) => html`<button type="button" class="knop ${zelfdeRechten(k.l, l) ? 'aan' : ''}" aria-pressed=${zelfdeRechten(k.l, l)} ?disabled=${beheer.bezig} @click=${() => zet(keurRechten(k.l))}>${k.naam}</button>`)}</div>${RECHTGROEP.map((g) => html`<h3>${g.naam}</h3><div class="rechtgroep">${g.l.map((r) => html`<label class="vink"><input type="checkbox" ?disabled=${beheer.bezig} .checked=${live(l.includes(r))} @change=${() => zet(wisselRecht(l, r))} /><span>${RECHT[r].naam}<small>${RECHT[r].uitleg}</small></span></label>`)}</div>`)}<p class="klein">Zonder vinkje kan iemand alleen zien wie er speelt en welke spelers er zijn. Beheerders maken en hun rechten kiezen kan alleen jij.</p></fieldset>`;
export function toegang(): TemplateResult {
  const ik = beheer.ik!;
  return html`<div class="tabkop"><h2>${ik.hoofd ? 'Beheerders' : 'Mijn account'}</h2>${
    ik.hoofd
      ? html`<button class="knop ${t.maak ? '' : 'groen'}" @click=${klik(() => {
          t.maak = t.maak ? null : { naam: '', rechten: [...ROLKEUZE[0].l] };
          t.link = '';
          beheer.fout = beheer.goed = '';
        })}>${t.maak ? 'Toch niet' : html`${ic.plus} Nieuwe beheerder`}</button>`
      : nothing
  }</div>${melding()}${ik.hoofd ? beheerders() : html`<p class="in0">Je mag: ${ik.rechten.length ? ik.rechten.map((r) => RECHT[r].naam.toLowerCase()).join(', ') : 'alleen bekijken'}. De hoofdbeheerder kan dit veranderen.</p>`}${mijnAccount()}`;
}
function beheerders(): TemplateResult {
  const m = t.maak;
  return html`${
    t.link
      ? html`<section class="vak uitnodiging"><h2>Uitnodiging voor ${t.linkVoor}</h2><div class="blok"><p>Stuur deze link alleen aan ${t.linkVoor}. Daarmee kiest hij of zij zelf een wachtwoord. De link werkt één keer en is een week geldig. Je ziet hem hier maar één keer.</p><p class="linktekst">${t.link}</p><div class="opdrachten"><button class="knop groen" @click=${() => kopieer(t.link, 'De link is gekopieerd.')}>Kopieer link</button><button class="knop" @click=${klik(
          () => {
            t.link = '';
            beheer.goed = '';
          },
        )}>Klaar</button></div></div></section>`
      : nothing
  }
    ${
      m
        ? html`<section class="vak"><h2>Nieuwe beheerder</h2><form class="blok" @submit=${(e: Event) => {
            e.preventDefault();
            const naam = m.naam.trim();
            void wijzig({ doe: 'maak', naam, rechten: m.rechten }, `Het account van ${naam} is gemaakt.`, naam).then(
              (ok) => {
                if (ok) {
                  t.maak = null;
                  scrollTo({ top: 0 });
                  ververs();
                }
              },
            );
          }}><label class="naamveld">Naam<input maxlength="20" autocomplete="off" spellcheck="false" .value=${live(m.naam)} @input=${(
            e: Event,
          ) => {
            m.naam = (e.target as HTMLInputElement).value;
            ververs();
          }} /></label>${rechtvinken(m.rechten, (l) => {
            m.rechten = l;
            ververs();
          })}<button class="knop groen groot" ?disabled=${!keurBeheernaam(m.naam) || beheer.bezig}>Maak account</button></form></section>`
        : nothing
    }
    <section class="vak"><h2>Wie er in het beheer kan<span>${t.lijst.length || ''}</span></h2>${t.lijst.map((b) => {
      const o = t.open === b.sleutel;
      return html`<div class="beheerder ${o ? 'open' : ''}"><button class="spelerrij" ?disabled=${b.hoofd} aria-expanded=${b.hoofd ? nothing : String(o)} @click=${klik(
        () => {
          t.open = o ? '' : b.sleutel;
        },
      )}><div><b>${b.naam}</b>${b.hoofd ? html` <span class="kan speelt">Hoofdbeheerder</span>` : b.dicht ? html` <span class="kan dicht">Geblokkeerd</span>` : b.wacht ? html` <span class="kan">Nog geen wachtwoord</span>` : nothing}<small>${b.hoofd ? 'Mag alles' : b.rechten.length ? b.rechten.map((r) => RECHT[r].naam).join(', ') : 'Alleen bekijken'}${b.gezien ? `. Gezien ${datum(b.gezien)}` : ''}</small></div><span></span>${b.hoofd ? html`<span></span>` : ic.verder}</button>
      ${
        o
          ? html`<div class="blok">${rechtvinken(b.rechten, (l) => void wijzig({ doe: 'rechten', sleutel: b.sleutel, rechten: l }, `De rechten van ${b.naam} zijn gewijzigd.`))}<div class="opdrachten"><button class="knop ${zeker(`c${b.sleutel}`) ? 'aan' : ''}" ?disabled=${beheer.bezig} @click=${b.wacht ? () => nieuwe(b) : eerst(`c${b.sleutel}`, () => nieuwe(b))}>${zeker(`c${b.sleutel}`) ? 'Het oude wachtwoord vervalt. Doorgaan?' : 'Nieuwe uitnodiging'}</button><button class="knop" ?disabled=${beheer.bezig} @click=${() => wijzig({ doe: b.dicht ? 'open' : 'dicht', sleutel: b.sleutel }, b.dicht ? `${b.naam} mag weer inloggen.` : `${b.naam} is geblokkeerd en meteen uitgelogd.`)}>${b.dicht ? 'Haal de blokkade weg' : 'Blokkeer'}</button><button class="knop ${zeker(`w${b.sleutel}`) ? 'rood' : ''}" ?disabled=${beheer.bezig} @click=${eerst(`w${b.sleutel}`, () => void wijzig({ doe: 'weg', sleutel: b.sleutel }, `${b.naam} is verwijderd.`))}>${zeker(`w${b.sleutel}`) ? 'Zeker?' : 'Verwijder'}</button></div></div>`
          : nothing
      }</div>`;
    })}</section>`;
}
const nieuwe = (b: BeheerderInfo): void => {
  void wijzig({ doe: 'code', sleutel: b.sleutel }, `Er is een nieuwe uitnodiging voor ${b.naam}.`, b.naam).then(() =>
    scrollTo({ top: 0 }),
  );
};
const cijfers = (label: string, uitleg: string): TemplateResult =>
  html`<label class="los">${label}<input name="pin" class="zes" inputmode="numeric" autocomplete="off" maxlength="7" autofocus .value=${live(t.pin)} @input=${(
    e: Event,
  ) => {
    t.pin = (e.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 6);
    ververs();
  }} /><small>${uitleg}</small></label>`;
/** Wie ongezien mag meekijken, kiest eerst hoe. Pas daarna krijgt de speler eventueel iets te zien. */
export function kijkkeuze(): TemplateResult {
  const id = beheer.kiest!,
    wie = beheer.spelers.find((x) => x.id === id)?.naam ?? 'deze speler',
    dicht = () => {
      beheer.kiest = null;
    };
  return venster(
    `Meekijken met ${wie}`,
    dicht,
    html`<p><b>Ongezien:</b> je kijkt meteen mee en ${wie} ziet dat niet. Het komt wel in het logboek.</p><p><b>Met service-pin:</b> ${wie} krijgt een pin in beeld, geeft die aan jou door en ziet dat je kijkt.</p><div class="opdrachten"><button type="button" class="knop groen" @click=${klik(() => kijk(id, true))}>Kijk ongezien mee</button><button type="button" class="knop" @click=${klik(() => kijk(id))}>Vraag de service-pin</button><button type="button" class="knop" @click=${klik(dicht)}>Toch niet</button></div>`,
  );
}
/** Verschijnt als je wilt meekijken en de server eerst de service-pin wil zien. */
export function pinvenster(): TemplateResult {
  const p = beheer.pin!,
    wie = beheer.spelers.find((x) => x.id === p.id)?.naam ?? 'deze speler',
    dicht = () => {
      beheer.pin = null;
      leegVelden();
      beheer.fout = '';
    },
    terug = html`<button type="button" class="knop" @click=${klik(dicht)}>Toch niet</button>`;
  if (p.wat === 'druk')
    return venster(
      'Service-pin',
      dicht,
      html`<p class="fout" role="alert">Vijf keer een verkeerde pin. Probeer het over een kwartier opnieuw.</p><div class="opdrachten">${terug}</div>`,
    );
  return venster(
    'Service-pin',
    dicht,
    html`<p>Vraag ${wie} om zijn of haar service-pin. Die staat nu bij ${wie} in beeld.</p>${p.wat === 'fout' ? html`<p class="fout" role="alert">Deze pin klopt niet. Vraag hem nog een keer.</p>` : nothing}
    <form class="account" @submit=${(e: Event) => {
      e.preventDefault();
      const q = t.pin;
      if (q.length < 6) return;
      leegVelden();
      metPin(q);
    }}>${cijfers(`Service-pin van ${wie}`, 'Een pin werkt één keer. Kijk je later weer mee, dan vraag je een nieuwe.')}${knop('Kijk mee')}${terug}</form>`,
  );
}
/** Aanzetten gaat in twee stappen: de sleutel in de app zetten, en dan bewijzen dat de app de goede code geeft. */
function tweeform(naam: TemplateResult, terug: TemplateResult): TemplateResult {
  const a = t.app;
  if (!a)
    return html`<form class="account" @submit=${stuur(async () => {
      const r = await vraagServer<{ geheim: string; link: string }>('/api/beheer/tweede', {
          doe: 'begin',
          sleutel: await sl(beheer.ik!.naam, t.ww),
        }),
        q = (await import('uqr')).encode(r.link, { ecc: 'M', border: 3 });
      leegVelden();
      t.app = {
        ...r,
        n: q.size,
        qr: q.data.flatMap((rij, y) => rij.map((v, x) => (v ? `M${x} ${y}h1v1h-1z` : ''))).join(''),
      };
      return '';
    })}>${naam}<p>Je hebt een app nodig die codes maakt, zoals Google Authenticator, Microsoft Authenticator of de app Wachtwoorden op een iPhone. Vul eerst je wachtwoord in.</p>${veld('Wachtwoord', 'ww', 'current-password')}${toon()}${knop('Ga verder')}${terug}</form>`;
  return html`<form class="account" @submit=${stuur(async () => {
    await vraagServer('/api/beheer/tweede', { doe: 'aan', code: t.zes });
    leegVelden();
    t.app = null;
    t.mijn = '';
    beheer.ik!.twee = true;
    return 'Inloggen in twee stappen staat aan. Bewaar je herstelcode goed, voor als je je telefoon kwijtraakt.';
  })}>
    <p>Scan deze code met de app. Zit je op je telefoon? <a class="koppeling" href=${a.link}>Zet hem dan meteen in je app</a>.</p><svg class="qr" viewBox="0 0 ${a.n} ${a.n}" role="img" aria-label="Code om te scannen">${svg`<path d=${a.qr} />`}</svg>
    <p class="klein">Lukt scannen niet? Vul dan deze sleutel in de app in:</p><p class="linktekst">${a.geheim.replace(/(.{4})(?=.)/g, '$1 ')}</p>${zesveld()}${knop('Zet aan')}${terug}</form>`;
}
function mijnAccount(): TemplateResult {
  const ik = beheer.ik!,
    naam = html`<input class="wis" name="gebruiker" autocomplete="username" tabindex="-1" aria-hidden="true" .value=${ik.naam} readonly />`,
    terug = html`<button type="button" class="knop" @click=${klik(() => {
      t.mijn = '';
      leegVelden();
      beheer.fout = '';
    })}>Toch niet</button>`;
  return html`<section class="vak"><h2>Jouw account<span>${ik.naam}</span></h2><div class="blok">${
    t.herstel
      ? codescherm(() => {})
      : t.mijn === 'ww'
        ? html`<form class="account" @submit=${stuur(async () => {
            if (!t.ww) throw new Error('Vul je huidige wachtwoord in.');
            keurWw(t.nieuw, t.weer, ik.naam);
            await vraagServer('/api/beheer/wachtwoord', {
              oud: await sl(ik.naam, t.ww),
              nieuw: await sl(ik.naam, t.nieuw),
            });
            leegVelden();
            t.mijn = '';
            return 'Je wachtwoord is gewijzigd. Andere toestellen zijn uitgelogd.';
          })}>${naam}${veld('Huidig wachtwoord', 'ww', 'current-password')}${veld('Nieuw wachtwoord', 'nieuw', 'new-password', `Minstens ${MINBEHEERWACHTWOORD} tekens`)}${veld('Nog een keer', 'weer', 'new-password')}${toon()}${knop('Wijzig wachtwoord')}${terug}</form>`
        : t.mijn === 'twee'
          ? tweeform(naam, terug)
          : t.mijn === 'tweeuit'
            ? html`<form class="account" @submit=${stuur(async () => {
                await vraagServer('/api/beheer/tweede', { doe: 'uit', sleutel: await sl(ik.naam, t.ww) });
                leegVelden();
                t.mijn = '';
                ik.twee = false;
                return 'Inloggen in twee stappen staat uit.';
              })}>${naam}<p>Daarna is je wachtwoord weer genoeg om in te loggen. Dat is minder veilig.</p>${veld('Wachtwoord', 'ww', 'current-password')}${toon()}${knop('Zet uit')}${terug}</form>`
            : t.mijn === 'code'
              ? html`<form class="account" @submit=${stuur(async () => {
                  const r = await vraagServer<{ herstel: string }>('/api/beheer/herstelcode', {
                    sleutel: await sl(ik.naam, t.ww),
                  });
                  leegVelden();
                  t.mijn = '';
                  t.herstel = r.herstel;
                  return 'Je oude herstelcode werkt niet meer.';
                })}>${naam}${veld('Wachtwoord', 'ww', 'current-password')}${toon()}${knop('Maak een nieuwe herstelcode')}${terug}</form>`
              : html`<div class="tweestap"><div><b>Inloggen in twee stappen: ${ik.twee ? 'aan' : 'uit'}</b><small>${ik.twee ? 'Naast je wachtwoord is een code uit je telefoon nodig.' : 'Met alleen je wachtwoord komt een ander dan niet binnen. Je telefoon geeft bij het inloggen een code.'}</small></div><button class="knop ${ik.twee ? '' : 'groen'}" @click=${klik(
                  () => {
                    t.mijn = ik.twee ? 'tweeuit' : 'twee';
                    t.app = null;
                    leegVelden();
                    beheer.fout = beheer.goed = '';
                  },
                )}>${ik.twee ? 'Zet uit' : 'Zet aan'}</button></div><div class="opdrachten"><button class="knop" @click=${klik(
                  () => {
                    t.mijn = 'ww';
                    leegVelden();
                  },
                )}>Wijzig wachtwoord</button>${
                  ik.hoofd
                    ? html`<button class="knop" @click=${klik(() => {
                        t.mijn = 'code';
                        leegVelden();
                      })}>Nieuwe herstelcode</button>`
                    : nothing
                }<button class="knop" ?disabled=${beheer.bezig} @click=${() =>
                  doe(async () => {
                    await vraagServer('/api/beheer/uit', {});
                    uitgelogd();
                    return '';
                  })}>Log uit</button><button class="knop" ?disabled=${beheer.bezig} @click=${() =>
                  doe(async () => {
                    await vraagServer('/api/beheer/uit', { overal: true });
                    uitgelogd();
                    return '';
                  })}>Log uit op alle toestellen</button></div>`
  }</div></section>`;
}
