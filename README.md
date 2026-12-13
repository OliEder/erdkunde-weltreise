# Erdkunde-Weltreise

Lern-App für die 4. Klasse (HSU): Kontinente und Ozeane, Länder Europas sowie Deutschlands Nachbarländer mit Hauptstädten.

## Bereiche

- **Welt:** Kontinente und Ozeane auf der Karte, Steckbriefe (Tier, Bauwerk, Land, Fluss, Berg, Landschaft, Besonderheit), Quiz.
- **Europa:** ungefähre Lage wichtiger Länder Europas, Quiz.
- **Deutschland:** die 9 Nachbarländer mit genauer Lage und Hauptstädten, Quiz.
- **Prüfung:** 20 gemischte Fragen aus allen Bereichen.

## Abenteuer-Modus

Der Reiter **Abenteuer** erzählt eine Geschichte: Ein Sturm hat die Weltkarte zerrissen, und Flo, der Kompass-Fuchs, fliegt mit dem Kind im Luftschiff „Wolke 7“ los, um die Kartenstücke zu finden. Fünf Kapitel (Kontinente, Ozeane, Europa, Deutschlands Nachbarn, Finale) mit je einer Station pro Kontinent, Ozean, Region oder Nachbarland. Jede Station zeigt zuerst den Lernstoff und stellt dann Fragen. Falsch beantwortete Fragen kommen am Ende der Station noch einmal. Der Stand wird in `localStorage` gespeichert.

## Installieren und offline nutzen

Die App ist eine Progressive Web App. Ein Service Worker (`sw.js`) speichert alle Dateien, danach läuft sie ohne Internet.

- **iPad/iPhone (Safari):** Teilen → „Zum Home-Bildschirm“.
- **Android (Chrome):** Menü → „App installieren“.
- **Computer (Chrome/Edge):** Installieren-Symbol in der Adresszeile.

Nach Änderungen an der App in `sw.js` die `VERSION` erhöhen, damit installierte Apps die neuen Dateien laden.

## Nerd-Wissen

47 Zusatzfragen (Welt, Europa, Deutschland) mit Bonus: Für jede neue richtige Antwort gibt es 3 Sterne, und die Fakten landen im „Nerd-Buch“. Die Fragen stehen als Quiz in den Bereichen Welt, Europa und Deutschland sowie als Bonus nach jeder Abenteuer-Station. Sie zählen nicht für Stempel und kommen in der Prüfung nicht vor. Die Daten stehen in `index.html` (`NERD`).

## Fotos und Bildnachweise

Zu Tier und Bauwerk jedes Kontinents zeigt die App Fotos von Wikimedia Commons (CC0, CC BY, CC BY-SA oder gemeinfrei). Sie werden **derzeit extern von Wikimedia geladen** (`thumb.wikimedia.org`, `upload.wikimedia.org`, ohne Referrer) und lassen sich im Bereich „Datenschutz“ der App ausschalten. Urheber und Lizenz stehen unter jedem Foto und im Bereich „Bildnachweise“. Geplant: die Fotos lokal ins Repo legen (Ordner `photos/`), dann entfällt der externe Zugriff. Die Daten stehen in `index.html` (`PH`).

## Datenschutz

- Keine Anmeldung, kein Tracking, keine Cookies, keine Werbung.
- Keine externen Dienste: Schriften (Fredoka, Nunito; SIL Open Font License, siehe `fonts/`) und Karten liegen im Repo. Eine Content-Security-Policy verhindert, dass die Seite Inhalte von anderen Servern lädt.
- Sterne, Bestergebnisse und Reisepass-Stempel werden nur lokal im Browser gespeichert (localStorage) und lassen sich in der App unter „Datenschutz“ löschen.
- Beim Hosting auf GitHub Pages verarbeitet GitHub technisch notwendige Verbindungsdaten (z. B. IP-Adresse), siehe [GitHub-Datenschutzerklärung](https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement).

## Starten

Die App ist eine statische Seite. Lokal starten mit:

```sh
python3 -m http.server 8000
```

Dann `http://localhost:8000` öffnen. Die Karten werden per `fetch()` aus den JSON-Dateien geladen, deshalb funktioniert ein direktes Öffnen der `index.html` als Datei nicht in jedem Browser.

## Kartendaten

`world.json`, `europe.json` und `nachbarn.json` enthalten fertig projizierte SVG-Pfade. Erzeugt wurden sie mit den Skripten in `tools/` aus [world-atlas](https://github.com/topojson/world-atlas) (Natural Earth, gemeinfrei):

```sh
npm i world-atlas@2 topojson-client d3-geo world-countries polygon-clipping
node tools/gen.mjs   # schreibt map.json -> als nachbarn.json speichern
node tools/gen2.mjs  # schreibt site/world.json und site/europe.json
```

## Quellen und Faktencheck (Nerd-Wissen)

Alle 47 Nerd-Fakten wurden nachgeprüft, vor allem im Kinderlexikon [Klexikon](https://klexikon.zum.de). Zu jeder Frage stehen die Quellen zum Weiterlesen im Ergebnis und im Nerd-Buch, zusammen im Fußbereich unter „Quellen für Nerd-Wissen“. Wo das Klexikon etwas nicht hergibt, steht eine andere Quelle (Planet Wissen, familie.de, Goethe-Institut, offizielle Eiffelturm-Seite, deutschland.de). Die Links öffnen externe Seiten; die App selbst lädt dafür nichts nach.
