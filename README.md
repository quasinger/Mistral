# Lernreise

Eine kleine Lernanwendung mit modularer Startseite. Sie benötigt keinen Build-Schritt und keinen Server.

## Lokal öffnen

1. Den gesamten Projektordner herunterladen.
2. `index.html` in einem aktuellen Browser öffnen.

Wichtig: Nicht nur `index.html` einzeln kopieren. Die Datei lädt `styles.css` und die Skripte aus `js/` nach.

## Tablet und Offline

- Für die direkte Offline-Nutzung den **gesamten Projektordner** auf das Tablet übertragen und `index.html` im Browser öffnen. Schriften, Skripte, Styles und Grafiken werden ausschließlich lokal geladen; eine Internetverbindung ist nicht erforderlich.
- Auf Touch-Geräten und kleinen Bildschirmen erscheint im Rechenspiel ein großes Zahlenfeld mit Ziffern, Löschen, Rücksetzen und Prüfen. Auf Touch-Geräten wird die systemeigene Tastatur durch `readonly` und `inputmode="none"` unterdrückt; die Eingabe erfolgt über das App-Zahlenfeld. Auf Desktop-Geräten mit feinem Zeiger bleibt das Textfeld normal editierbar. Alle anderen Module werden überwiegend über große Schaltflächen bedient.
- Für eine installierbare Offline-App kann der Ordner über **HTTPS oder localhost** bereitgestellt werden. Nach dem ersten Laden speichert der Service Worker alle Dateien im Cache. Danach kann die App über „Zum Startbildschirm hinzufügen“ auch ohne Netz gestartet werden. Bei direkter Öffnung über `file://` ist kein Service Worker nötig.
- Für das Offline-Vorlesen muss eine französische Stimme bereits auf dem Tablet installiert sein. Nicht jeder Browser stellt Offline-Stimmen bereit.

Für Android sind PNG- und Maskable-Icons sowie eine eigene Installations- und Testanleitung enthalten: **[ANDROID.md](ANDROID.md)**. Ein Test auf dem eingesetzten Android-Tablet bleibt erforderlich.

## Vorhandene Module

- **Rechenreise:** Plus und Minus mit 30 Sekunden pro Aufgabe, Erfolgsanimation und Soundeffekten. Falsche Antworten werden durch eine große gelbe Hinweiskarte, eine kurze Schüttelanimation, einen leisen Warning-Ton und optional eine kurze Vibration auf unterstützten Android-Geräten hervorgehoben. Das falsche Ergebnis wird nach 0,9 Sekunden automatisch geleert; eine neue Eingabe bricht diesen Timer ab.
- **Französisch lesen:** 50 kurze Sätze auf CE1-Niveau mit deutscher Übersetzung, Vorlesen über die französische Browser-Stimme und Verständnisfragen mit erklärendem Feedback. Auch jede Antwort kann einzeln vorgelesen werden. Richtige Antworten lösen eine Erfolgsanimation mit Melodie aus. Die Abschlussauswertung zählt gelöste Fragen und richtige Erstversuche.
- **Laute & Silben:** 30 Hör-, Vergleichs-, Silben- und Wortbauaufgaben zu französischen Lauten mit Audio, erklärendem Feedback und Erstversuch-Auswertung.
- **Satzbau-Werkstatt:** 24 Aufgaben zu französischer Wortstellung, Präsensformen, Einzahl und Mehrzahl, Artikeln, Adjektiven und Wortarten.
- **Zahlen bis 1000:** 30 Aufgaben zu Zahlenraum, Addieren und Subtrahieren, Mal und Geteilt, Längen, Gewicht, Zeit, Geld und Geometrie.

Die Sprachwiedergabe verwendet `SpeechSynthesis` mit `fr-FR`. Ob eine französische Stimme verfügbar ist, hängt vom Browser und vom Betriebssystem ab.

## Weiteres Modul ergänzen

1. In `index.html` ein `<template>` mit einer eindeutigen ID und den Elementen des Moduls anlegen.
2. Eine neue JavaScript-Datei unter `js/` erstellen und das Modul über `window.Lernwelt.register(...)` registrieren.
3. Dabei `id`, `navLabel`, `title`, `description`, `icon`, `theme`, `templateId` und `mount` angeben.
4. Die neue Skriptdatei in `index.html` **vor** `js/app.js` einbinden.

`mount(root)` erhält den eingeblendeten Modulbereich. Optional kann es eine Cleanup-Funktion zurückgeben. Diese wird beim Modulwechsel aufgerufen, um Timer, Ereignisse oder Sprachausgabe zu beenden. Startseiten-Kachel und Navigationspunkt werden automatisch aus der Registrierung erzeugt.

Für standardisierte Auswahl- und Bausteinaufgaben steht `window.LernweltExercises.register(config)` bereit. Die Konfiguration enthält die Metadaten und ein `items`-Array. Auswahlaufgaben verwenden `type: 'choice'`, `options` und `correct`; Bauaufgaben verwenden `type: 'build'`, `parts` und `answer`. Beide Typen nutzen das vorhandene `exercise-template` und erhalten automatisch Fortschritt, Feedback, Audio-Steuerung, Erfolgsmeldung, Abschlussauswertung und Cleanup. Mit `join` wird festgelegt, wie Bausteine beim Prüfen verbunden werden, mit `audio: false` lässt sich die Sprachausgabe deaktivieren.
