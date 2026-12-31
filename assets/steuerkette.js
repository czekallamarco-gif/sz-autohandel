// Seite Steuerkettenwechsel: Video-Folge und Auswahlhilfe "Passt Ihr BMW?"
// ── Bildfolge bei den Anzeichen ──
(function () {
  var schau = document.getElementById('schau');
  var spur = schau.querySelector('.schau-spur');
  var bilder = schau.querySelectorAll('.schau-bild');
  var reiter = schau.querySelectorAll('.schau-reiter button');
  var zurueck = schau.querySelector('.schau-zurueck');
  var weiter = schau.querySelector('.schau-weiter');
  var zaehler = schau.querySelector('.schau-zaehler');
  var sanft = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var aktuell = 0;
  var warten;

  // Großer Startknopf auf den Videos
  schau.querySelectorAll('video').forEach(function (video) {
    var start = video.parentNode.querySelector('.schau-play');
    start.hidden = false;
    start.addEventListener('click', function () { video.muted = false; video.play(); });
    video.addEventListener('play', function () { start.hidden = true; });
    video.addEventListener('ended', function () { start.hidden = false; });
  });

  function markiere(i) {
    aktuell = i;
    var schritt = bilder[i].dataset.schritt;
    reiter.forEach(function (r, n) { r.setAttribute('aria-current', String(n) === schritt ? 'true' : 'false'); });
    zurueck.hidden = i === 0;
    weiter.hidden = i === bilder.length - 1;
    zaehler.textContent = (i + 1) + ' / ' + bilder.length;
    zaehler.hidden = false;
    bilder.forEach(function (bild, n) {
      var video = bild.querySelector('video');
      if (video && n !== i) video.pause();
    });
  }
  function gehe(i) {
    i = Math.max(0, Math.min(bilder.length - 1, i));
    spur.scrollTo({ left: i * spur.clientWidth, behavior: sanft ? 'smooth' : 'auto' });
    markiere(i);
  }

  reiter.forEach(function (r) { r.addEventListener('click', function () { gehe(Number(r.dataset.ziel)); }); });
  zurueck.addEventListener('click', function () { gehe(aktuell - 1); });
  weiter.addEventListener('click', function () { gehe(aktuell + 1); });
  schau.querySelectorAll('.schau-naechster').forEach(function (k) {
    k.hidden = false;
    k.addEventListener('click', function () { gehe(Number(k.dataset.ziel)); });
  });
  spur.addEventListener('keydown', function (e) {
    if (e.target !== spur) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); gehe(aktuell + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); gehe(aktuell - 1); }
  });
  // Wischen mit dem Finger: nach dem Loslassen die passende Aufnahme markieren
  spur.addEventListener('scroll', function () {
    clearTimeout(warten);
    warten = setTimeout(function () { markiere(Math.round(spur.scrollLeft / spur.clientWidth)); }, 120);
  });
  window.addEventListener('resize', function () { spur.scrollLeft = aktuell * spur.clientWidth; });

  schau.querySelector('.schau-reiter').hidden = false;
  markiere(0);
})();

// ── Auswahlhilfe "Passt Ihr BMW?" ──
// Liest die vier Modell-Listen aus dem HTML. Wer dort ein Modell ergänzt,
// muss hier nichts ändern.
(function () {
  var finder = document.getElementById('finder');
  var reihenBox = document.getElementById('finderReihen');
  var codesBox = document.getElementById('finderCodes');
  var codesLeer = document.getElementById('finderCodesLeer');
  var ergebnis = document.getElementById('finderErgebnis');
  var reihenfolge = ['1er', '2er', '3er', '4er', '5er', '6er', '7er', 'X1', 'X2', 'X3', 'X4', 'X5', 'X6', 'X7'];
  var daten = {};

  document.querySelectorAll('.motor').forEach(function (m) {
    var info = { motor: m.dataset.motor, hubraum: m.dataset.hubraum, preis: m.dataset.preis };
    m.querySelectorAll('dl > div').forEach(function (zeile) {
      var reihe = zeile.querySelector('dt').textContent.trim();
      zeile.querySelector('dd').textContent.split(',').forEach(function (code) {
        code = code.trim();
        if (!code) return;
        daten[reihe] = daten[reihe] || {};
        daten[reihe][code] = daten[reihe][code] || [];
        daten[reihe][code].push(info);
      });
    });
  });

  function el(tag, text, klasse) {
    var e = document.createElement(tag);
    if (text) e.textContent = text;
    if (klasse) e.className = klasse;
    return e;
  }
  function chip(text, beiKlick) {
    var b = el('button', text, 'chip');
    b.type = 'button';
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () {
      b.parentNode.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      beiKlick();
    });
    return b;
  }
  function leeren(box) { while (box.firstChild) box.removeChild(box.firstChild); }

  function zeigeCodes(reihe) {
    leeren(codesBox);
    codesLeer.hidden = true;
    Object.keys(daten[reihe]).sort().forEach(function (code) {
      codesBox.appendChild(chip(code, function () { zeigeErgebnis(reihe, code); }));
    });
    leeren(ergebnis);
    ergebnis.appendChild(el('p', 'Jetzt noch die Karosserie des ' + reihe + ' wählen.', 'finder-leer'));
  }

  function zeigeErgebnis(reihe, code) {
    var gruppen = {};
    daten[reihe][code].forEach(function (i) {
      gruppen[i.hubraum] = gruppen[i.hubraum] || { motoren: [], preis: i.preis };
      gruppen[i.hubraum].motoren.push(i.motor);
    });
    leeren(ergebnis);
    ergebnis.appendChild(el('h3', 'BMW ' + reihe + ' ' + code));
    var liste = el('dl');
    Object.keys(gruppen).sort().forEach(function (hubraum) {
      var zeile = el('div');
      var dt = el('dt', hubraum + ' ');
      dt.appendChild(el('span', '(Motor ' + gruppen[hubraum].motoren.join(' oder ') + ')'));
      zeile.appendChild(dt);
      zeile.appendChild(el('dd', 'ab ' + gruppen[hubraum].preis + '\u00a0€', 'breit'));
      liste.appendChild(zeile);
    });
    ergebnis.appendChild(liste);
    ergebnis.appendChild(el('p', 'Inklusive 19\u00a0% MwSt., für Fahrzeuge ohne xDrive. Welcher Motor verbaut ist, hängt von Modell und Baujahr ab. Das klären wir bei Ihrer Anfrage.', 'finder-hinweis'));
    var a = el('a', 'Für den ' + code + ' per WhatsApp anfragen', 'knopf knopf-rot');
    a.href = WHATSAPP + encodeURIComponent('Hallo, ich interessiere mich für einen Steuerkettenwechsel. Fahrzeug: BMW ' + reihe + ' ' + code + '.');
    a.insertAdjacentHTML('afterbegin', CHAT_SYMBOL);
    a.target = '_blank';
    a.rel = 'noopener';
    ergebnis.appendChild(a);
  }

  reihenfolge.forEach(function (reihe) {
    if (!daten[reihe]) return;
    reihenBox.appendChild(chip(reihe, function () { zeigeCodes(reihe); }));
  });
  finder.hidden = false;

  // Modell-Listen: am Handy zugeklappt, auf größeren Bildschirmen immer offen
  var breit = window.matchMedia('(min-width: 641px)');
  var listen = document.querySelectorAll('details.motor');
  function stelleListenEin() {
    listen.forEach(function (d) {
      d.open = breit.matches;
      d.querySelector('summary').tabIndex = breit.matches ? -1 : 0;
    });
  }
  listen.forEach(function (d) {
    d.querySelector('summary').addEventListener('click', function (e) { if (breit.matches) e.preventDefault(); });
  });
  if (breit.addEventListener) breit.addEventListener('change', stelleListenEin); else breit.addListener(stelleListenEin);
  stelleListenEin();
  document.getElementById('modelle-einleitung').textContent =
    'Wählen Sie Baureihe und Karosserie. Sie sehen sofort, welcher Motor infrage kommt und was der Wechsel kostet.';
})();
