// Seite Gebrauchtwagen: Inserate aus der Datenbank und Ankauf-Formular
// ── Gebrauchtwagen aus der Datenbank laden ──
(function () {
  var cfg = window.SZ_CONFIG || {};
  var liste = document.getElementById('inserate');
  var status = document.getElementById('inserateStatus');
  function melde(text) { status.textContent = text; status.hidden = !text; }
  function el(tag, text, klasse) {
    var e = document.createElement(tag);
    if (text) e.textContent = text;
    if (klasse) e.className = klasse;
    return e;
  }
  function sichererLink(wert) { return typeof wert === 'string' && /^https:\/\//.test(wert) ? wert : null; }
  function zahl(n) { return Number(n).toLocaleString('de-DE'); }
  if (!cfg.url || !cfg.key) { melde('Zurzeit ist kein Fahrzeug inseriert. Fragen Sie gern direkt bei uns nach.'); return; }

  function hole(pfad) {
    return fetch(cfg.url + '/rest/v1/' + pfad, { headers: { apikey: cfg.key } }).then(function (antwort) {
      if (!antwort.ok) throw new Error('Status ' + antwort.status);
      return antwort.json();
    });
  }
  function karte(f) {
    var k = el('article', null, 'inserat');
    var bild = el('div', null, 'inserat-bild');
    if (f.foto_pfad) {
      var img = el('img');
      img.src = cfg.url + '/storage/v1/object/public/fahrzeuge/' + encodeURIComponent(f.foto_pfad);
      img.alt = f.titel;
      img.loading = 'lazy';
      bild.appendChild(img);
    } else {
      bild.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 13l1.5-4.5A2 2 0 0 1 6.4 7h11.2a2 2 0 0 1 1.9 1.5L21 13"/><path d="M3 13v4a1 1 0 0 0 1 1h1m14 0h1a1 1 0 0 0 1-1v-4H3"/><circle cx="7" cy="18" r="1.5"/><circle cx="17" cy="18" r="1.5"/><path d="M8.5 18h7"/></svg>';
    }
    k.appendChild(bild);
    var daten = el('div', null, 'inserat-daten');
    daten.appendChild(el('h3', f.titel));
    if (f.modell) daten.appendChild(el('p', f.modell, 'inserat-modell'));
    var zeilen = [];
    if (f.erstzulassung) zeilen.push(['Erstzulassung', f.erstzulassung]);
    if (f.kilometerstand != null) zeilen.push(['Kilometerstand', zahl(f.kilometerstand) + ' km']);
    if (f.leistung_kw != null) zeilen.push(['Leistung', f.leistung_kw + ' kW (' + Math.round(f.leistung_kw * 1.35962) + ' PS)']);
    if (f.kraftstoff) zeilen.push(['Kraftstoff', f.kraftstoff]);
    if (f.getriebe) zeilen.push(['Getriebe', f.getriebe]);
    if (zeilen.length) {
      var dl = el('dl');
      zeilen.forEach(function (z) {
        var zeile = el('div');
        zeile.appendChild(el('dt', z[0]));
        zeile.appendChild(el('dd', z[1]));
        dl.appendChild(zeile);
      });
      daten.appendChild(dl);
    }
    if (f.beschreibung) daten.appendChild(el('p', f.beschreibung, 'inserat-text'));
    k.appendChild(daten);
    var link = sichererLink(f.mobile_link);
    if (f.preis != null || link) {
      var fuss = el('div', null, 'inserat-fuss');
      if (f.preis != null) fuss.appendChild(el('p', zahl(f.preis) + '\u00a0€', 'preis breit'));
      if (link) {
        var a = el('a', 'Inserat auf mobile.de');
        a.href = link; a.target = '_blank'; a.rel = 'noopener';
        fuss.appendChild(a);
      }
      k.appendChild(fuss);
    }
    return k;
  }

  hole('fahrzeuge?select=*&sichtbar=eq.true&order=erstellt_am.desc').then(function (fahrzeuge) {
    if (!fahrzeuge.length) melde('Zurzeit ist kein Fahrzeug inseriert. Fragen Sie gern direkt bei uns nach.');
    fahrzeuge.forEach(function (f) { liste.appendChild(karte(f)); });
  }).catch(function () {
    melde('Die Fahrzeuge konnten gerade nicht geladen werden. Bitte versuchen Sie es später noch einmal.');
  });
  hole('einstellungen?select=wert&schluessel=eq.mobile_haendler_link').then(function (zeilen) {
    var link = zeilen.length ? sichererLink(zeilen[0].wert) : null;
    if (!link) return;
    document.getElementById('haendlerLink').href = link;
    document.getElementById('alleInserate').hidden = false;
  }).catch(function () {});
})();

// ── Ankauf: Fahrzeug anbieten, Fotos hochladen, Angaben speichern ──
(function () {
  var formular = document.getElementById('ankaufFormular');
  if (!formular) return;
  var cfg = window.SZ_CONFIG || {};
  var $ = function (id) { return document.getElementById(id); };
  var flaeche = $('uploadFlaeche'), eingabe = $('k-fotos'), liste = $('uploadListe');
  var meldung = $('ankaufMeldung'), knopf = $('ankaufSenden');
  var MAX_FOTOS = 6;
  var fotos = [];

  function melde(text, art) {
    meldung.textContent = text || '';
    meldung.hidden = !text;
    meldung.className = 'formular-status' + (art ? ' ' + art : '');
  }

  // ── Foto-Auswahl mit Vorschau ──
  function zeichneFotos() {
    while (liste.firstChild) liste.removeChild(liste.firstChild);
    fotos.forEach(function (datei, i) {
      var li = document.createElement('li');
      var img = document.createElement('img');
      img.src = URL.createObjectURL(datei);
      img.alt = 'Foto ' + (i + 1);
      var weg = document.createElement('button');
      weg.type = 'button';
      weg.setAttribute('aria-label', 'Foto ' + (i + 1) + ' entfernen');
      weg.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
      weg.addEventListener('click', function () { fotos.splice(i, 1); zeichneFotos(); });
      li.appendChild(img); li.appendChild(weg);
      liste.appendChild(li);
    });
    $('uploadZahl').textContent = fotos.length ? fotos.length + ' von ' + MAX_FOTOS + ' Fotos ausgewählt' : '';
  }
  function nimmDateien(dateien) {
    var zuViele = false;
    Array.prototype.forEach.call(dateien, function (d) {
      if (!/^image\//.test(d.type)) return;
      if (fotos.length >= MAX_FOTOS) { zuViele = true; return; }
      fotos.push(d);
    });
    zeichneFotos();
    melde(zuViele ? 'Es sind höchstens ' + MAX_FOTOS + ' Fotos möglich. Die übrigen wurden nicht übernommen.' : '', 'fehler');
  }
  eingabe.addEventListener('change', function () { nimmDateien(eingabe.files); eingabe.value = ''; });
  ['dragenter', 'dragover'].forEach(function (n) {
    flaeche.addEventListener(n, function (e) { e.preventDefault(); flaeche.classList.add('zieht'); });
  });
  ['dragleave', 'drop'].forEach(function (n) {
    flaeche.addEventListener(n, function (e) { e.preventDefault(); flaeche.classList.remove('zieht'); });
  });
  flaeche.addEventListener('drop', function (e) { if (e.dataTransfer) nimmDateien(e.dataTransfer.files); });

  // Foto vor dem Hochladen verkleinern (längste Seite 1600 Pixel, JPEG)
  function verkleinere(datei) {
    function ausBild(quelle, breite, hoehe) {
      var faktor = Math.min(1, 1600 / Math.max(breite, hoehe));
      var c = document.createElement('canvas');
      c.width = Math.round(breite * faktor);
      c.height = Math.round(hoehe * faktor);
      c.getContext('2d').drawImage(quelle, 0, 0, c.width, c.height);
      return new Promise(function (fertig, fehler) {
        c.toBlob(function (blob) { blob ? fertig(blob) : fehler(new Error('bild')); }, 'image/jpeg', 0.82);
      });
    }
    if (window.createImageBitmap) {
      return createImageBitmap(datei, { imageOrientation: 'from-image' }).then(function (b) { return ausBild(b, b.width, b.height); });
    }
    return new Promise(function (fertig, fehler) {
      var img = new Image();
      img.onload = function () { ausBild(img, img.naturalWidth, img.naturalHeight).then(fertig, fehler); };
      img.onerror = function () { fehler(new Error('bild')); };
      img.src = URL.createObjectURL(datei);
    });
  }
  function neueId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0;
      return (c === 'x' ? r : (r & 3 | 8)).toString(16);
    });
  }
  function kopf(extra) {
    var k = { apikey: cfg.key, Authorization: 'Bearer ' + cfg.key };
    Object.keys(extra || {}).forEach(function (n) { k[n] = extra[n]; });
    return k;
  }
  function whatsappText(d, anzahlFotos) {
    var zeilen = [
      'Hallo, ich möchte mein Fahrzeug verkaufen.',
      'Fahrzeug: ' + d.fahrzeug,
      'Erstzulassung: ' + d.erstzulassung,
      'Kilometerstand: ' + d.kilometerstand
    ];
    if (d.zustand) zeilen.push('Zustand: ' + d.zustand);
    if (d.preisvorstellung) zeilen.push('Preisvorstellung: ' + d.preisvorstellung);
    zeilen.push('Name: ' + d.name);
    if (anzahlFotos) zeilen.push('Fotos: ' + anzahlFotos + ' über die Website hochgeladen');
    return WHATSAPP + encodeURIComponent(zeilen.join('\n'));
  }
  function zeigeAbschluss(titel, text, link, linkText) {
    $('ankaufFelder').hidden = true;
    var box = $('ankaufAbschluss');
    box.querySelector('h3').textContent = titel;
    box.querySelector('p').textContent = text;
    var a = box.querySelector('a');
    a.href = link;
    a.lastChild.textContent = linkText;
    box.hidden = false;
    box.querySelector('h3').focus();
  }

  formular.addEventListener('submit', function (e) {
    e.preventDefault();
    var wert = function (id) { return $(id).value.trim(); };
    var km = parseInt(wert('k-km').replace(/\D/g, ''), 10);
    var daten = {
      id: neueId(),
      fahrzeug: wert('k-auto'),
      erstzulassung: wert('k-ez'),
      kilometerstand: km,
      zustand: wert('k-zustand') || null,
      preisvorstellung: wert('k-preis') || null,
      name: wert('k-name'),
      telefon: wert('k-tel'),
      fotos: fotos.length
    };
    if (!daten.fahrzeug) { melde('Bitte Marke und Modell eintragen.', 'fehler'); $('k-auto').focus(); return; }
    if (!ezGueltig(daten.erstzulassung)) { melde('Die Erstzulassung bitte als Monat und Jahr eintragen, zum Beispiel 03/2016.', 'fehler'); $('k-ez').focus(); return; }
    if (isNaN(km) || km < 0 || km > 2000000) { melde('Bitte den Kilometerstand als Zahl eintragen.', 'fehler'); $('k-km').focus(); return; }
    if (!daten.name) { melde('Bitte Ihren Namen eintragen.', 'fehler'); $('k-name').focus(); return; }
    if (daten.telefon.replace(/\D/g, '').length < 5) { melde('Bitte eine Telefonnummer eintragen, unter der wir Sie erreichen.', 'fehler'); $('k-tel').focus(); return; }

    var perWhatsapp = whatsappText(daten, 0);
    if (!cfg.url || !cfg.key) {
      zeigeAbschluss('Bitte per WhatsApp senden', 'Die Angaben konnten gerade nicht gespeichert werden. Schicken Sie sie uns bitte per WhatsApp, Fotos können Sie dort mitschicken.', perWhatsapp, 'Angaben per WhatsApp senden');
      return;
    }

    knopf.disabled = true;
    var fertig = 0;
    var kette = Promise.resolve();
    fotos.forEach(function (datei, i) {
      kette = kette.then(function () {
        melde('Foto ' + (i + 1) + ' von ' + fotos.length + ' wird hochgeladen …');
        return verkleinere(datei);
      }).then(function (blob) {
        return fetch(cfg.url + '/storage/v1/object/ankauf/' + daten.id + '/' + i + '.jpg', {
          method: 'POST', headers: kopf({ 'Content-Type': 'image/jpeg' }), body: blob
        });
      }).then(function (antwort) {
        if (!antwort.ok) throw new Error('foto');
        fertig++;
      });
    });
    kette.then(function () {
      melde('Angaben werden gespeichert …');
      return fetch(cfg.url + '/rest/v1/ankauf_anfragen', {
        method: 'POST', headers: kopf({ 'Content-Type': 'application/json', Prefer: 'return=minimal' }), body: JSON.stringify(daten)
      });
    }).then(function (antwort) {
      if (!antwort.ok) throw new Error('speichern');
      melde('');
      zeigeAbschluss('Danke, Ihre Angaben sind angekommen',
        (fertig ? 'Wir haben Ihre Fahrzeugdaten und ' + fertig + (fertig === 1 ? ' Foto' : ' Fotos') + ' erhalten' : 'Wir haben Ihre Fahrzeugdaten erhalten') + ' und melden uns bei Ihnen. Am schnellsten geht es, wenn Sie uns zusätzlich kurz per WhatsApp Bescheid geben.',
        whatsappText(daten, fertig), 'Per WhatsApp Bescheid geben');
    }).catch(function () {
      knopf.disabled = false;
      melde('');
      zeigeAbschluss('Bitte per WhatsApp senden', 'Die Angaben konnten gerade nicht gespeichert werden. Schicken Sie sie uns bitte per WhatsApp, Fotos können Sie dort mitschicken.', perWhatsapp, 'Angaben per WhatsApp senden');
    });
  });
})();
