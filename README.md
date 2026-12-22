# Lernreise

Eine kleine Lernanwendung mit modularer Startseite für CP und CE1. Sie benötigt keinen Build-Schritt und keinen Server.

## Lokal öffnen

1. Den gesamten Projektordner herunterladen.
2. `index.html` in einem aktuellen Browser öffnen.
3. Vor dem ersten Lernen **Kind 1 (CP)** mit dem Prinzessin-Avatar oder **Kind 2 (CE1)** mit dem Fee-Avatar auswählen.

Wichtig: Nicht nur `index.html` einzeln kopieren. Die Datei lädt `styles.css`, lokale Avatare und die Skripte aus `js/` nach.

## Kinderprofile

- **Kind 1 · CP · Prinzessin:** Sechs Module mit Rechnen, 20 einfachen Lesesätzen, 16 Phonikaufgaben, 20 Zahlenaufgaben bis 100, 2000 besonders leichten Logik-Aufgaben und Lernblitz. Nur die CE1-Satzbau-Werkstatt und der CE1-Zahlenstrahl sind ausgeblendet und nicht direkt aufrufbar.
- **Kind 2 · CE1 · Fee:** Alle acht Module, darunter 50 Lesesätze, 30 Phonikaufgaben, 24 Satzbauaufgaben, 30 Zahlenaufgaben bis 1000, 400 Zahlenstrahl-Aufgaben, 2000 Logik-Aufgaben in fünf Kategorien und Lernblitz.
- Die Auswahl wird lokal im Browser unter `lernreise.profile.v1` gespeichert. Beim nächsten Start wird das gespeicherte Profil direkt verwendet.
- Über die Avatar-Schaltfläche in der Kopfzeile kann jederzeit das Kind gewechselt werden. Es gibt keine Konten und keine Übertragung der Profilauswahl an einen Server.

## Gelöste Aufgaben und Blöcke

- In den Logik-Modulen gibt es pro Kategorie **20 Blöcke mit je 20 Aufgaben**. Der Zahlenstrahl für CE1 enthält ebenfalls **20 Blöcke mit je 20 Aufgaben**.
- Gelöste Aufgaben erhalten in der Aufgabenleiste ein **Häkchen**. Das aktuelle gelöste Aufgabenfeld zeigt zusätzlich das Datum im Format **TT.MM.JJJJ (UTC)**.
- Abgeschlossene Blöcke werden in der Blockübersicht grün mit **Häkchen und Abschlussdatum** markiert. Das Datum entspricht der zuletzt gelösten Aufgabe des Blocks. Die Kategorieübersicht zeigt abgeschlossene Blöcke und gelöste Aufgaben insgesamt.
- Die Fortschritte werden ausschließlich lokal unter **`lernreise.progress.v1`** gespeichert und nach Profil, Modul, Kategorie und Block getrennt. Sie bleiben nach einem Neustart erhalten, sofern der Browser lokalen Speicher erlaubt; es gibt keine Übertragung an einen Server.
- **„Block zurücksetzen“** fragt vor dem Löschen nach einer Bestätigung. Dabei werden nur die Häkchen und Datumswerte des aktuellen Blocks entfernt.

## Sprache pro Aufgabe und Lernblitz

- Oben rechts in jeder Aufgabe steht ein **DE/FR-Schalter**. Er ist in Rechnen, Lesen, Laute & Silben, Satzbau, Zahlen, Zahlenstrahl, Logik und Lernblitz verfügbar, jeweils für beide freigeschalteten Kinderprofile.
- Die Wahl gilt **pro Kind und pro Aufgabe**. Sie wird lokal unter **`lernreise.language.v1`** gespeichert; beim nächsten Öffnen derselben Aufgabe wird sie wiederverwendet. Standard ist Deutsch.
- Der Schalter übersetzt **Bedienelemente und allgemeine Rückmeldungen**. Fachliche Aufgabenstellungen, Antwortinhalte, Erklärungen und vorhandene Audioinhalte bleiben unverändert. Ein Sprachwechsel startet die Aufgabe nicht neu: Timer, Eingabe und Auswahl bleiben erhalten.
- **Lernblitz (Quicklearn)** mischt pro Runde **30 eindeutige Aufgaben**: fünf aus jeder der fünf Logik-Kategorien und fünf Mathematikaufgaben. Die Mischung ist für CP und CE1 altersgerecht und wird über **„Neu mischen“** erneuert. Häkchen und Datum gelten für die aktuelle Lernblitz-Runde; die großen Blockfortschritte bleiben in den jeweiligen Stammmodulen erhalten.

## Tablet und Offline

- Für die direkte Offline-Nutzung den **gesamten Projektordner** auf das Tablet übertragen und `index.html` im Browser öffnen. Schriften, Skripte, Styles, Avatare und Grafiken werden ausschließlich lokal geladen; eine Internetverbindung ist nicht erforderlich.
- Auf Touch-Geräten und kleinen Bildschirmen erscheint im Rechenspiel ein großes Zahlenfeld mit Ziffern, Löschen, Rücksetzen und Prüfen. Auf Touch-Geräten wird die systemeigene Tastatur durch `readonly` und `inputmode="none"` unterdrückt; die Eingabe erfolgt über das App-Zahlenfeld. Auf Desktop-Geräten mit feinem Zeiger bleibt das Textfeld normal editierbar. Alle anderen Module werden überwiegend über große Schaltflächen bedient.
- Für eine installierbare Offline-App kann der Ordner über **HTTPS oder localhost** bereitgestellt werden. Nach dem ersten Laden speichert der Service Worker alle Dateien im Cache. Danach kann die App über „Zum Startbildschirm hinzufügen“ auch ohne Netz gestartet werden. Bei direkter Öffnung über `file://` ist kein Service Worker nötig.
- Für das Offline-Vorlesen müssen die passenden Stimmen bereits auf dem Tablet installiert sein: **Französisch** für die Leseübungen und **Deutsch** für die Erklärungen in den Logik-Spielen. Nicht jeder Browser stellt Offline-Stimmen bereit; die geschriebenen Erklärungen bleiben in jedem Fall lesbar.

Für Android sind PNG- und Maskable-Icons sowie eine eigene Installations- und Testanleitung enthalten: **[ANDROID.md](ANDROID.md)**. Ein Test auf dem eingesetzten Android-Tablet bleibt erforderlich.

## Vorhandene Module

- **Rechenreise:** Plus und Minus bis 100 mit 30 Sekunden pro Aufgabe, Erfolgsanimation und Soundeffekten. Falsche Antworten werden durch eine große gelbe Hinweiskarte, eine kurze Schüttelanimation, einen leisen Warning-Ton und optional eine kurze Vibration auf unterstützten Android-Geräten hervorgehoben. Das falsche Ergebnis wird nach 0,9 Sekunden automatisch geleert; eine neue Eingabe bricht diesen Timer ab.
- **Französisch lesen:** 20 kurze Sätze auf CP-Niveau oder 50 Sätze auf CE1-Niveau mit deutscher Übersetzung, Vorlesen über die französische Browser-Stimme und Verständnisfragen mit erklärendem Feedback. Auch jede Antwort kann einzeln vorgelesen werden. Richtige Antworten lösen eine Erfolgsanimation mit Melodie aus. Die Abschlussauswertung zählt gelöste Fragen und richtige Erstversuche.
- **Laute & Silben:** 16 ausgewählte Aufgaben auf CP-Niveau oder 30 Aufgaben auf CE1-Niveau zu französischen Lauten mit Audio, erklärendem Feedback und Erstversuch-Auswertung.
- **Satzbau-Werkstatt:** 24 Aufgaben auf CE1-Niveau zu französischer Wortstellung, Präsensformen, Einzahl und Mehrzahl, Artikeln, Adjektiven und Wortarten. Das Modul ist nur im CE1-Profil verfügbar.
- **Zahlen:** 20 Aufgaben bis 100 auf CP-Niveau oder 30 Aufgaben bis 1000 auf CE1-Niveau zu Zahlenraum, Rechnen, Größen, Geld und Geometrie.
- **Zahlenstrahl:** Nur für CE1. **20 Blöcke mit je 20 Aufgaben (400 insgesamt)** zu 1er-, 10er- und 100er-Schritten. Die passende Zahl wird per **Drag & Drop** auf das Fragezeichen gezogen; auf Touch-Geräten wird alternativ erst die Zahl und dann das Zielfeld angetippt. Gelöste Aufgaben und Blöcke erhalten Häkchen und Datum.
- **Logik-Spiele & Logik-Detektive:** Für beide Profile gibt es fünf Kategorien: Sprachverständnis, logisches Denken, visuell-räumliches Denken, Arbeitsgedächtnis und Verarbeitungsgeschwindigkeit. Jede Kategorie enthält **20 Blöcke mit je 20 unterschiedlichen Aufgaben**, also 400 Aufgaben pro Kategorie und 2000 pro Profil. Die vorhandenen Aufgaben bilden den ersten Block; weitere deterministisch erzeugte Varianten verwenden andere Zahlen, Wörter und Bilder. **CP ab 6 Jahren** bleibt bei kleinen Zahlen, kurzen Merkreihen mit zwei bis drei Elementen, Suchreihen mit fünf Zeichen und vielen Bildern. **CE1** erhält anspruchsvollere Varianten. Eine IQ-Bewertung findet nicht statt. Bei Merkaufgaben wird die Ausgangsreihe nach einem Merkschritt ausgeblendet. Nach jeder richtigen Auswahl wird **„Richtig! “ plus die Erklärung** mit deutscher Browser-Stimme (`de-DE`) vorgelesen, sofern der Ton eingeschaltet ist.
- **Lernblitz (Quicklearn):** 30 zufällig gemischte Auswahl aufgaben aus Logik und Mathematik für kurze Konzentrationstrainings. Für CP werden die leichten Logik-Inhalte und Zahlenaufgaben bis 100 verwendet, für CE1 die CE1-Inhalte und Zahlenaufgaben bis 1000. Merkschritt, Erfolgsanimation, deutsche Erklärungs-Audioausgabe und der aufgabenspezifische DE/FR-Schalter sind integriert.

Die Sprachwiedergabe verwendet `SpeechSynthesis`: französische Inhalte mit `fr-FR` und die Logik- sowie Zahlenstrahl-Erklärungen mit `de-DE`. Ob passende Stimmen verfügbar sind, hängt vom Browser und vom Betriebssystem ab.

## Weiteres Modul ergänzen

1. In `index.html` ein `<template>` mit einer eindeutigen ID und den Elementen des Moduls anlegen.
2. Eine neue JavaScript-Datei unter `js/` erstellen und das Modul über `window.Lernwelt.register(...)` registrieren.
3. Dabei `id`, `navLabel`, `title`, `description`, `icon`, `theme`, `templateId` und `mount` angeben. Mit `levels: ['CP', 'CE1']` oder `levels: ['CE1']` wird die Verfügbarkeit pro Profil gesteuert; ohne `levels` ist das Modul für beide Profile verfügbar.
4. Für unterschiedliche Texte können `titleByLevel`, `descriptionByLevel` und `navLabelByLevel` mit den Schlüsseln `CP` und `CE1` ergänzt werden.
5. Für einen aufgabenspezifischen DE/FR-Schalter im Template `<div class="task-language" data-role="language"></div>` einfügen. In `mount` mit `window.LernweltI18n.setup({ root, profileId, moduleId, getTaskId })` initialisieren und die zurückgegebene `localize()`-Funktion nach jedem Rendern und bei dynamischen Statusänderungen aufrufen.
6. Die neue Skriptdatei in `index.html` **vor** `js/app.js` einbinden und in `sw.js` aufnehmen. Bei Änderungen an bereits offline verfügbaren Dateien den Cache-Namen erhöhen.

`mount(root, profile)` erhält den eingeblendeten Modulbereich und das gewählte Profil. Optional kann es eine Cleanup-Funktion zurückgeben. Diese wird beim Modulwechsel oder Profilwechsel aufgerufen, um Timer, Ereignisse oder Sprachausgabe zu beenden. Startseiten-Kachel und Navigationspunkt werden automatisch aus der Registrierung erzeugt; nicht freigeschaltete Module werden ausgeblendet und nicht geroutet.

Für standardisierte Auswahl- und Bausteinaufgaben steht `window.LernweltExercises.register(config)` bereit. Die Konfiguration enthält die Metadaten und ein `items`-Array. Auswahlaufgaben verwenden `type: 'choice'`, `options` und `correct`; Bauaufgaben verwenden `type: 'build'`, `parts` und `answer`. Beide Typen nutzen das vorhandene `exercise-template` und erhalten automatisch Fortschritt, Feedback, Audio-Steuerung, Erfolgsmeldung, Abschlussauswertung und Cleanup. Mit `join` wird festgelegt, wie Bausteine beim Prüfen verbunden werden, mit `audio: false` lässt sich die Sprachausgabe deaktivieren. `itemsForLevel(level)` sowie `titleByLevel`, `descriptionByLevel`, `levelByLevel`, `eyebrowByLevel` und `introByLevel` ermöglichen unterschiedliche Aufgaben und Texte für CP und CE1. Statt eines einzelnen `items`-Arrays kann `categories` oder `categoriesForLevel(level)` für profilabhängige Kategorieinhalte verwendet werden: Jede Kategorie erhält `id`, `title`, `shortTitle`, `description`, `eyebrow`, `icon` und ein eigenes `items`-Array. Die Engine zeigt dann zuerst eine Kategorieübersicht, speichert den Fortschritt je Kategorie und bietet eine Schaltfläche zurück zur Übersicht. Bei Auswahlaufgaben blendet `memorize: true` den Aufgabentext nach einem eigenen Merkschritt aus, bevor die Antwortschaltflächen erscheinen. Mit `feedbackAudio: true` wird nach einer richtigen Antwort `Richtig! ` plus `item.explanation` vorgelesen; `feedbackLanguage` und `feedbackRate` steuern Sprache und Tempo. Die Ansage startet nach `successDuration` und wird bei jedem Render, Cleanup oder Ausschalten des Tons abgebrochen.
