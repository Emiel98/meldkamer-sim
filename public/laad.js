// Vlak na een update kan een bestand even ontbreken. Probeer het dan zelf opnieuw.
addEventListener('error', function (e) {
  var t = e.target; if (!t || (t.tagName !== 'SCRIPT' && !(t.tagName === 'LINK' && t.rel === 'stylesheet'))) return;
  var n = 9; try { n = Number(sessionStorage.getItem('laadpoging') || 0); sessionStorage.setItem('laadpoging', String(n + 1)); } catch (_) {}
  if (n < 4) setTimeout(function () { location.reload(); }, 1500 * (n + 1));
  else { try { sessionStorage.removeItem('laadpoging'); } catch (_) {} var p = document.querySelector('.laadt'); if (p) p.textContent = 'Laden lukt nu niet. Ververs de pagina over een minuut.'; }
}, true);
