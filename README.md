# Erdkunde-Weltreise

Lern-App für die 4. Klasse (HSU): Kontinente und Ozeane, Länder Europas sowie Deutschlands Nachbarländer mit Hauptstädten.

## Bereiche

- **Welt:** Kontinente und Ozeane auf der Karte, Steckbriefe (Tier, Bauwerk, Land, Fluss, Berg, Landschaft, Besonderheit), Quiz.
- **Europa:** ungefähre Lage wichtiger Länder Europas, Quiz.
- **Deutschland:** die 9 Nachbarländer mit genauer Lage und Hauptstädten, Quiz.
- **Prüfung:** 20 gemischte Fragen aus allen Bereichen.

Sterne und Reisepass-Stempel werden nur im Browser gespeichert (localStorage).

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
