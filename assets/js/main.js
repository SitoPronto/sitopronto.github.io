/* SitoPronto · pagina principale. Nessun cookie, nessun tracciamento, nessuna richiesta esterna. */
(function () {
  'use strict';

  // --- "Aperto ora" del forno di esempio, calcolato sull'ora italiana (Europe/Rome) ---
  // Orari inventati, solo per l'illustrazione: lun-sab 7:00-13:30 e 16:30-19:30, domenica 8:00-12:30.
  var ORARI = {
    0: [[480, 750]],
    1: [[420, 810], [990, 1170]], 2: [[420, 810], [990, 1170]], 3: [[420, 810], [990, 1170]],
    4: [[420, 810], [990, 1170]], 5: [[420, 810], [990, 1170]], 6: [[420, 810], [990, 1170]]
  };
  var GIORNI = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

  function oraRoma() {
    try {
      var parti = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Rome', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
      }).formatToParts(new Date());
      var v = {};
      parti.forEach(function (p) { v[p.type] = p.value; });
      return { giorno: GIORNI[v.weekday], minuti: (parseInt(v.hour, 10) % 24) * 60 + parseInt(v.minute, 10) };
    } catch (e) {
      var d = new Date();
      return { giorno: d.getDay(), minuti: d.getHours() * 60 + d.getMinutes() };
    }
  }
  function hhmm(m) { return Math.floor(m / 60) + ':' + ('0' + (m % 60)).slice(-2); }

  function statoEsempio() {
    var ora = oraRoma(), fasce = ORARI[ora.giorno] || [];
    for (var i = 0; i < fasce.length; i++) {
      if (ora.minuti >= fasce[i][0] && ora.minuti < fasce[i][1]) {
        return { aperto: true, testo: 'Aperto ora · fino alle ' + hhmm(fasce[i][1]) };
      }
    }
    for (var j = 0; j < fasce.length; j++) {
      if (ora.minuti < fasce[j][0]) return { aperto: false, testo: 'Chiuso ora · apre alle ' + hhmm(fasce[j][0]) };
    }
    var domani = ORARI[(ora.giorno + 1) % 7] || [];
    return { aperto: false, testo: domani.length ? 'Chiuso ora · apre domani alle ' + hhmm(domani[0][0]) : 'Chiuso ora' };
  }

  var badge = document.querySelector('[data-demo-open]');
  function aggiornaBadge() {
    if (!badge) return;
    var s = statoEsempio();
    badge.classList.toggle('is-open', s.aperto);
    badge.classList.toggle('is-closed', !s.aperto);
    var t = badge.querySelector('.m-open__txt');
    if (t) t.textContent = s.testo;
  }
  aggiornaBadge();
  setInterval(aggiornaBadge, 30000);

  // --- Testatina con ombra dopo lo scorrimento ---
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // --- Comparsa delle sezioni al passaggio ---
  var items = document.querySelectorAll('.reveal');
  var ridotto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!('IntersectionObserver' in window) || ridotto) {
    items.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (voci) {
      voci.forEach(function (v) {
        if (v.isIntersecting) { v.target.classList.add('is-in'); io.unobserve(v.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  // --- Anno nel piè di pagina ---
  var anno = document.querySelector('[data-year]');
  if (anno) anno.textContent = String(new Date().getFullYear());
})();
