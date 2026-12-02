# learn-tools-kids

Einfache Lernspiele für die **2. Klasse Volksschule/Grundschule** – zum Üben am Computer, iPad oder Handy.

## Spiele

| Spiel | Was wird geübt? |
|---|---|
| 🎲 **Tagesmix** | Jeden Tag 10 gemischte Aufgaben aus allen Spielen, mit Pokal am Ende |
| 🗂️ **Sticker-Album** | Für je 10 Sterne gibt es einen Sticker (60 Sticker in 6 Themen) |
| 🔥 **Tage-Serie** | Wie viele Tage hintereinander geübt? Mit Wochenstreifen auf der Startseite |
| 📊 **Lernstand** | Im Elternbereich: Wo hakt es noch, was klappt schon? (pro Thema die letzten 20 Aufgaben) |
| 👏 **Silben** | Silben klatschen und zählen, danach Silbenbögen wie im Heft |
| 🏷️ **der, die, das** | Den richtigen Begleiter finden (der blau, die rot, das grün), mit Mehrzahl |
| 🎵 **Reime** | Was reimt sich auf …? und: Welches Wort reimt sich nicht? |
| 🔤 **Wortarten** | Namenwort, Tunwort (Zeitwort), Wiewort (Eigenschaftswort) sortieren und finden |
| 🕐 **Uhr** | Uhrzeit ablesen und Zeiger stellen (volle, halbe, Viertelstunden, 5 Minuten) |
| 📅 **Kalender** | Wochentage, Monate (mit „Jänner“), Tage im Monat, Jahreszeiten |
| ✖️ **Einmaleins** | Malrechnen mit Punktefeld als Hilfe, Reihen frei wählbar |
| 💯 **Hunderterfeld** | Zahlen bis 100 entdecken und finden, Nachbarzahlen, Plus und Minus bis 100 |
| 💶 **Geld** | Euro und Cent zählen |
| 📏 **Meterstab** | Längen ablesen von 1 bis 100 cm (1 m = 100 cm) |
| 🌡️ **Thermometer** | Temperatur ablesen und anmalen (bis 0 blau, über 0 rot), Teile beschriften, Theorie als Lückentext (Schulbuch-Skala −10 bis +40 °C oder groß −50 bis +50 °C) |
| 🧊 **Kalt oder warm?** | Bilder ansehen und entscheiden: kalt oder warm (Runden mit 10 Bildern) |
| 🚦 **Verkehrszeichen** | Schilder aus dem Heft (Österreich) erkennen und nach Gefahren-, Verbots- und Gebotszeichen sortieren |
| 🐄 **Tiere am Bauernhof** | Mit Resi, der Kuh: Kuh-Quiz, Tierfamilien (Kuh, Stier, Kalb …), Tierstimmen, was uns Tiere geben |
| 🌍 **Erdteile** | Weltkarte mit 7 Erdteilen, Tiere zuordnen, wo ist es warm/kalt (Äquator, Pole) |
| 🧭 **Kompass** | Himmelsrichtungen N, O, S, W und NO, SO, SW, NW |

Jedes Spiel hat einen Modus zum **Ausprobieren** und einen zum **Üben** mit Punkten und mehreren Schwierigkeitsstufen.

## Starten

Kein Server und keine Installation nötig – einfach `index.html` im Browser öffnen.

## Online stellen

Alle Dateien in einen Webspace/eine Subdomain hochladen **oder** GitHub Pages verwenden:
Repository → *Settings* → *Pages* → Branch `main`, Ordner `/ (root)` → *Save*.

## Ordner

```
index.html            Startseite
*.html                je Spiel eine Seite (uhr.html, thermometer.html …)
css/style.css         Design für alle Seiten
js/<spiel>.js         Logik je Spiel
js/shared/            Bausteine, die mehrere Spiele benutzen
  numpad.js           Zahlenfeld zum Tippen (Handy/iPad)
  wordgame.js         Lückentext (Wort in Lücke tippen)
assets/fonts/         Schrift Andika
assets/icons/         Logo (icon.svg) und App-Symbole in allen Größen
favicon.ico           Symbol im Browser-Tab
assets/img/           Bilder
```

## Schrift

Die Schrift **Andika** (für Leseanfänger gemacht) liegt lokal in `assets/fonts/` –
lizenziert unter der SIL Open Font License (`assets/fonts/OFL.txt`).

## Technik

Reines HTML, CSS und JavaScript – ohne Frameworks. Optimiert für Handy und Tablet
(eigenes Zahlenfeld zum Tippen, damit die Bildschirmtastatur nichts verdeckt).
