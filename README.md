# SZ-Autohandel – Website

Website von SZ-Autohandel GbR: https://sz-autohandel.de

## Seiten

- `index.html` – Startseite mit den Leistungen als Kacheln
- `steuerkettenwechsel.html`, `einlasskanal-reinigung.html`, `zahnriemenwechsel.html`, `inspektion-service.html` – je eine Leistung, unten jeweils das Anfrageformular
- `gebrauchtwagen.html` – Inserate und Ankauf-Formular
- `kontakt.html`, `impressum.html`, `datenschutz.html`
- `404.html` – erscheint, wenn eine Adresse nicht existiert
- `sitemap.xml`, `robots.txt` – für Suchmaschinen; `assets/vorschau.png` – Vorschaubild beim Teilen des Links
- `admin.html` – Dashboard: Fahrzeuge inserieren und Ankauf-Anfragen ansehen (https://sz-autohandel.de/admin.html)

Kopfleiste und Fußzeile stehen in jeder Seite gleich. Wer dort etwas ändert, ändert es in allen Seiten.

Gestaltung und Skripte sind mit einer Versionsnummer eingebunden (`assets/stil.css?v=6`). Nach einer Änderung an `stil.css` oder einem Skript die Zahl hinter `?v=` in allen Seiten um eins erhöhen. Sonst zeigen Browser noch eine Weile die alte Fassung.

## Weitere Dateien

- `assets/stil.css` – Gestaltung für alle Seiten
- `assets/seite.js` – Menü, Anfrageformular, Erstzulassungs-Feld
- `assets/steuerkette.js` – Video-Folge und Auswahlhilfe „Passt Ihr BMW?“
- `assets/gebrauchtwagen.js` – Inserate laden, Ankauf-Formular mit Foto-Upload
- `config.js` – Verbindung zur Datenbank (öffentliche Angaben)
- `assets/` – außerdem Schrift, Logo, Fotos und Videos
- `CNAME` – verbindet die Seite mit der Domain sz-autohandel.de

Jede Änderung, die in den Zweig `main` hochgeladen wird, ist nach ein bis zwei Minuten online.
