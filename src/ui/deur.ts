// De brug van de app moet er zijn voordat de rest van het spel laadt.
import './app';
import { render } from 'lit-html';
import './style.css';
import { ACCOUNT, HOOFD, MERK, opTeken, ververs, zetLayout } from './basis';
import { acc, inlogscherm } from './inloggen';
import { volgVersie } from './versie';

/** De voordeur. Zonder login is alleen het inlogscherm nodig; het spel zelf komt erachteraan. */
const app = document.getElementById('app')!,
  spel = (): Promise<typeof import('./main')> => import('./main');
const gelukt = (): void => {
  try {
    sessionStorage.removeItem('laadpoging');
  } catch {
    /* mag niet, dan niet */
  }
};
/** Vlak na een update kan een los bestand even ontbreken. Dan nog een keer, net als `laad.js` doet voor de rest. */
function opnieuw(e: unknown): void {
  console.error('Laden', e);
  let n = 9;
  try {
    n = Number(sessionStorage.getItem('laadpoging') ?? 0);
    sessionStorage.setItem('laadpoging', String(n + 1));
  } catch {
    /* dan meteen de tekst */
  }
  if (n < 4) setTimeout(() => location.reload(), 1500 * (n + 1));
  else {
    gelukt();
    app.textContent = 'Laden lukt nu niet. Ververs de pagina over een minuut.';
  }
}
zetLayout();
volgVersie();
if (HOOFD && !ACCOUNT) {
  try {
    const b = sessionStorage.getItem('mk-bericht');
    if (b) {
      acc.bericht = b;
      sessionStorage.removeItem('mk-bericht');
    }
  } catch {
    /* geen opslag */
  }
  const code = new URLSearchParams(location.search).get('code') ?? '';
  app.textContent = '';
  const toon = (): void => {
    render(inlogscherm(code), app);
  };
  opTeken(toon);
  toon();
  ververs();
  gelukt();
  addEventListener('storage', (e) => {
    if (e.key === MERK) location.reload();
  });
  // Alvast ophalen terwijl iemand zijn naam typt, dan staat het spel klaar.
  let al = false;
  const vast = (): void => {
    if (al) return;
    al = true;
    void spel().catch(() => {
      /* na het inloggen nog een keer */
    });
  };
  app.addEventListener('focusin', vast);
  setTimeout(vast, 6000);
} else
  void spel()
    .then((m) => {
      m.open();
    })
    .catch(opnieuw);
