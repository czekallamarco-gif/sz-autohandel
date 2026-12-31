// Auf allen Seiten: Menü, WhatsApp-Anfrage, Erstzulassungs-Feld, Jahr in der Fußzeile
var WHATSAPP = 'https://wa.me/491716416249?text=';
var CHAT_SYMBOL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 8.5h8M8 12h5"/></svg>';

// ── Menü auf dem Handy öffnen und schließen ──
(function () {
  var menue = document.getElementById('menue');
  var menueKnopf = document.getElementById('menueKnopf');
  if (!menue || !menueKnopf) return;
  function menueSetzen(offen) {
    menue.classList.toggle('offen', offen);
    menueKnopf.setAttribute('aria-expanded', offen ? 'true' : 'false');
    menueKnopf.setAttribute('aria-label', offen ? 'Menü schließen' : 'Menü öffnen');
  }
  menueKnopf.addEventListener('click', function () {
    menueSetzen(!menue.classList.contains('offen'));
  });
  menue.addEventListener('click', function (e) {
    if (e.target.closest('a')) menueSetzen(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menue.classList.contains('offen')) { menueSetzen(false); menueKnopf.focus(); }
  });
})();

// ── Erstzulassung: Schrägstrich nach dem Monat von selbst setzen (MM/JJJJ) ──
// Gilt für jedes Feld mit data-ez, hier und im Dashboard.
function ezFeldEinrichten(feld) {
  feld.setAttribute('maxlength', '7');
  feld.addEventListener('input', function (e) {
    var loeschen = e.inputType && e.inputType.indexOf('delete') === 0;
    var z = feld.value.replace(/\D/g, '');
    if (z.length === 1 && z > '1' && !loeschen) z = '0' + z;      // "3" wird zu "03"
    if (z.length >= 2 && (z.slice(0, 2) === '00' || z.slice(0, 2) > '12')) z = z.slice(0, 1);
    z = z.slice(0, 6);
    if (z.length > 2) feld.value = z.slice(0, 2) + '/' + z.slice(2);
    else if (z.length === 2 && !loeschen) feld.value = z + '/';
    else feld.value = z;
  });
}
function ezGueltig(wert) { return /^(0[1-9]|1[0-2])\/(19|20)\d\d$/.test(wert); }
document.querySelectorAll('input[data-ez]').forEach(ezFeldEinrichten);

// ── Kontaktseite: Felder zu einer WhatsApp-Nachricht zusammensetzen ──
(function () {
  var formular = document.getElementById('formular');
  if (!formular) return;
  var thema = document.getElementById('f-thema');
  // Thema vorbelegen: aus der Adresse (kontakt.html?thema=Zahnriemenwechsel) oder passend zur Seite (data-thema)
  var gewuenscht = new URLSearchParams(location.search).get('thema') || formular.getAttribute('data-thema');
  if (gewuenscht) {
    Array.prototype.forEach.call(thema.options, function (o) {
      if (o.text.toLowerCase().indexOf(gewuenscht.toLowerCase()) === 0) thema.value = o.value;
    });
  }
  formular.addEventListener('submit', function (e) {
    e.preventDefault();
    var wert = function (id) { return document.getElementById(id).value.trim(); };
    var zeilen = [
      'Hallo, ich habe eine Anfrage: ' + wert('f-thema'),
      'Name: ' + wert('f-name'),
      'Fahrzeug: ' + wert('f-auto')
    ];
    if (wert('f-km')) zeilen.push('Kilometerstand: ' + wert('f-km'));
    if (wert('f-text')) zeilen.push('Anliegen: ' + wert('f-text'));
    window.open(WHATSAPP + encodeURIComponent(zeilen.join('\n')), '_blank', 'noopener');
  });
})();

// ── Jahr in der Fußzeile aktuell halten ──
(function () {
  var jahr = document.getElementById('jahr');
  if (jahr) jahr.textContent = new Date().getFullYear();
})();
