# Android-Installation und Testanleitung

## Aktueller Kompatibilitätsstand

Die Lernreise ist für ein aktuelles **Chrome auf Android** vorbereitet. Eine garantierte Funktion auf jedem Android-Gerät, in jeder Browserversion oder in jedem WebView kann nicht zugesichert werden. Vor der produktiven Nutzung ist ein Test auf dem eingesetzten Tablet erforderlich.

Für die App-Installation sind jetzt PNG-Icons in **192 × 192** und **512 × 512 Pixeln** sowie ein **Maskable Icon in 512 × 512 Pixeln** enthalten. Das SVG-Icon bleibt als zusätzliche skalierbare Variante erhalten.

## Empfohlene Voraussetzungen

- Aktuelles Android mit aktueller Chrome-Version
- Bereitstellung des **vollständigen Projektordners über HTTPS**
- Für französisches Offline-Vorlesen: installierte französische Sprachdaten in Android
- Für deutsche Logik-Erklärungen: installierte deutsche Sprachdaten in Android
- Kein Build-Schritt und keine externen Laufzeitabhängigkeiten

Die direkte Öffnung über `file://` ist auf Android je nach Browser und Dateimanager eingeschränkt und daher nicht der empfohlene Installationsweg.

## Installation als Offline-App

1. Den vollständigen Projektordner unverändert auf einem statischen HTTPS-Angebot bereitstellen.
2. `index.html` in Chrome auf dem Android-Tablet öffnen und vollständig laden lassen.
3. Die Seite einmal neu laden, damit der Service Worker die Seite kontrolliert.
4. Das Chrome-Menü **⋮** öffnen.
5. **„App installieren“** oder **„Zum Startbildschirm hinzufügen“** auswählen. Die Bezeichnung hängt von der Chrome-Version ab.
6. Die Installation bestätigen und die App einmal über das neue Icon starten.
7. **Kind 1 (CP, Prinzessin)** oder **Kind 2 (CE1, Fee)** auswählen. Die Auswahl wird lokal gespeichert; über die Avatar-Schaltfläche in der Kopfzeile kann später das andere Kind gewählt werden.
8. Erst danach den Flugmodus aktivieren und die App erneut öffnen.

Wenn kein Installationspunkt angezeigt wird, müssen HTTPS, Manifest, Icons, Service Worker und Chrome-Version geprüft werden. Ein bloßes Öffnen der HTML-Datei erzeugt nicht automatisch eine installierbare App.

## Offline-Sprachdaten

Für das französische Vorlesen benötigt Android eine französische Stimme, für die deutschen Logik-Erklärungen eine deutsche Stimme. Typischer Weg:

1. Während einer Internetverbindung **Einstellungen → Sprachen & Eingabe → Text-zu-Sprache** öffnen.
2. Die verwendete Text-to-Speech-Engine auswählen, häufig **Google Text-to-speech**.
3. **Sprachdaten installieren** öffnen und **Französisch** sowie **Deutsch** herunterladen.
4. In Chrome eine französische und eine deutsche Ausgabe testen.

Menüname und verfügbare Stimmen unterscheiden sich je nach Android-Version und Gerätehersteller. Wenn eine Stimme fehlt oder das Vorlesen nicht funktioniert, zeigt die Lernreise einen Hinweis an. Die geschriebenen Aufgaben und Erklärungen bleiben lesbar.

## Verhalten des Zahlenfelds

Auf Geräten mit primärer Touch-Bedienung (`pointer: coarse`) ist das Antwortfeld absichtlich schreibgeschützt und verwendet `inputmode="none"`. Dadurch erscheint die Android-Tastatur nicht; die Eingabe erfolgt ausschließlich über das große Zahlenfeld der App. Auf Desktop-Geräten mit feinem Zeiger bleibt das Feld editierbar. Eine zusätzliche Umschaltung für eine physische Tastatur am Tablet ist derzeit nicht vorgesehen.

## Testcheckliste für das Zielgerät

| Bereich | Durchzuführender Test | Erwartetes Ergebnis | Ergebnis |
|---|---|---|---|
| Profilwahl | App im Hoch- und Querformat öffnen | Kind 1 mit Prinzessin/CP und Kind 2 mit Fee/CE1 sind groß und deutlich auswählbar | ☐ |
| Profilwechsel | Über das Avatar-Symbol in der Kopfzeile das andere Kind wählen | Auswahl erscheint erneut; Avatar, Niveau und Modulangebot wechseln passend | ☐ |
| Profil-Speicherung | App nach der Profilwahl vollständig schließen und neu öffnen | Das gewählte Profil wird lokal wiederverwendet | ☐ |
| Modulübersicht | Startseite mit CE1 und danach mit CP öffnen | CE1 zeigt acht Module; CP zeigt sechs Module ohne Satzbau-Werkstatt und Zahlenstrahl | ☐ |
| Navigation | Jedes für das gewählte Profil freigeschaltete Modul öffnen und zur Startseite zurückkehren | Navigation funktioniert ohne abgeschnittene Schaltflächen; CP kann Satzbau und Zahlenstrahl nicht aufrufen und erhält leichte Logik-Spiele | ☐ |
| Touch-Bedienung | Alle wichtigen Schaltflächen mit dem Finger bedienen | Keine zu kleinen Ziele, keine Doppel-tap-Zooms | ☐ |
| Rechenzahlenfeld | Ziffern eingeben, löschen, zurücksetzen und prüfen | Eingabe, Korrektur und Antwortprüfung funktionieren | ☐ |
| Android-Tastatur | Das Antwortfeld auf dem Touch-Gerät antippen | Die Systemtastatur erscheint nicht; das App-Zahlenfeld bleibt voll bedienbar | ☐ |
| Rechenzeit | Eine Aufgabe absichtlich ablaufen lassen | Traurige Animation und Ton erscheinen; danach folgt die nächste Aufgabe | ☐ |
| Falsche Antwort | Im Rechenspiel eine falsche Zahl eingeben | Gelbe Hinweiskarte, Schütteln, Warning-Ton und optional Vibration sind deutlich wahrnehmbar; das falsche Ergebnis wird nach 0,9 Sekunden automatisch geleert | ☐ |
| Neue Eingabe nach Fehler | Direkt nach einem Fehler eine neue Ziffer eingeben | Das automatische Leeren wird abgebrochen und die neue Eingabe bleibt erhalten | ☐ |
| Lesen | Im CP- und CE1-Profil Satz und Antwort vorlesen sowie eine Verständnisfrage beantworten | CP zeigt 20 Sätze, CE1 zeigt 50; Audio und Erfolgsanimation funktionieren | ☐ |
| Laute & Silben | Im CP- und CE1-Profil Hör-, Silben- und Wortbauaufgaben bearbeiten | CP zeigt 16 ausgewählte Aufgaben, CE1 zeigt 30; Audio, Bausteine und Feedback funktionieren | ☐ |
| Satzbau | Im CE1-Profil einen Satz aus Wortbausteinen bilden | Leerzeichen und Satzreihenfolge werden richtig geprüft; das Modul fehlt bei CP | ☐ |
| Zahlen | Im CP- und CE1-Profil Auswahl-, Größen- und Geometrieaufgaben beantworten | CP zeigt 20 Aufgaben bis 100, CE1 zeigt 30 Aufgaben bis 1000; Feedback funktioniert ohne obligatorisches Audio | ☐ |
| Zahlenstrahl | Im CE1-Profil Blöcke mit 1er-, 10er- und 100er-Schritten öffnen und Zahlen platzieren | 20 Blöcke mit je 20 Aufgaben; Drag & Drop und die Touch-Alternative „Zahl, dann Ziel“ funktionieren; Häkchen und Datum werden gespeichert; das Modul fehlt bei CP | ☐ |
| Logik-Spiele & Logik-Detektive | In beiden Profilen Kategorien, Blöcke und Aufgaben öffnen und zwischen ihnen wechseln | Pro Kategorie 20 Blöcke mit je 20 unterschiedlichen Aufgaben (2000 pro Profil); CP-Varianten bleiben leicht; Antwortschaltflächen, Merkschritt und deutsche Erklärungs-Audio funktionieren | ☐ |
| Fortschrittsmarkierungen | Aufgaben lösen, Block abschließen, App neu starten und danach einen Block zurücksetzen | Einzelne Aufgaben zeigen Häkchen und Datum; abgeschlossene Blöcke zeigen Häkchen und Abschlussdatum; nach Neustart bleibt alles erhalten; Reset löscht nach Bestätigung nur den aktuellen Block | ☐ |
| Sprache pro Aufgabe | In mehreren Modulen DE/FR umschalten, Aufgabe wechseln und App neu starten | Schalter sitzt oben rechts; Bedienung und allgemeine Rückmeldungen wechseln; Lerninhalt und Audioinhalt bleiben unverändert; Timer und Eingabe bleiben erhalten; die Wahl wird pro Kind und Aufgabe gespeichert | ☐ |
| Lernblitz | In beiden Profilen eine Runde starten und „Neu mischen“ wählen | 30 eindeutige Aufgaben aus 25 Logik- und 5 Mathematikaufgaben; CP/CE1-Inhalte passen; Merkschritt, Audio, Häkchen und neue Mischung funktionieren | ☐ |
| Ton-Schalter | Ton aus- und wieder einschalten | Toneffekte und Sprachausgabe reagieren korrekt | ☐ |
| Offline-Start | Flugmodus aktivieren und App vollständig schließen und neu öffnen | Profilwahl beziehungsweise gespeichertes Profil und alle lokalen Dateien laden ohne Netz | ☐ |
| Offline-Profile | Im Flugmodus beide Profile nacheinander auswählen und wechseln | Prinzessin, Fee, CP-Inhalte und CE1-Inhalte laden ohne Netz | ☐ |
| Offline-Module | Im Flugmodus jedes für das gewählte Profil freigeschaltete Modul öffnen | Keine fehlenden Skripte, Styles, Avatare oder Grafiken | ☐ |
| Offline-Sprache | Französischen Satz und eine Antwort im Flugmodus anhören | Installierte französische Stimme funktioniert oder Hinweis erscheint | ☐ |
| Offline-Erklärungen | Im Flugmodus eine Logikaufgabe richtig lösen | Die deutsche Erklärung wird mit installierter deutscher Stimme vorgelesen oder ein Hinweis erscheint; der Text bleibt lesbar | ☐ |
| App-Darstellung | App über das Startbildschirm-Icon starten | Eigener Name, passendes Icon und Standalone-Darstellung | ☐ |

## Testprotokoll

| Feld | Eintrag |
|---|---|
| Datum |  |
| Gerät und Hersteller |  |
| Android-Version |  |
| Chrome-Version |  |
| Getesteter Commit |  |
| Testperson |  |
| Installation erfolgreich | ☐ Ja ☐ Nein |
| Offline-Start erfolgreich | ☐ Ja ☐ Nein |
| Häkchen und Datum nach Neustart erhalten | ☐ Ja ☐ Nein |
| Französische Offline-Stimme | ☐ Ja ☐ Nein ☐ Nicht verfügbar |
| Deutsche Offline-Stimme | ☐ Ja ☐ Nein ☐ Nicht verfügbar |
| Gesamtergebnis | ☐ Bestanden ☐ Mit Einschränkungen ☐ Nicht bestanden |

**Festgestellte Probleme und Schritte zur Reproduktion:**

1. Noch nicht ausgefüllt
2. Noch nicht ausgefüllt
3. Noch nicht ausgefüllt

## Hinweis für spätere Veröffentlichungen

Der Service Worker verwendet derzeit den Cache-Namen `lernreise-v11`. Wenn sich Dateien für eine neue Version ändern, muss der Cache-Name erhöht werden, damit Android-Tablets die aktualisierten Dateien erhalten und alte Caches beim Aktivieren entfernt werden.
