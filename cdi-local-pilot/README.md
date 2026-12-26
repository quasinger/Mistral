# Central Demand Intake – lokaler Pilot

Dieser Ordner enthält einen lokalen Piloten für den fachlichen Gesamtprozess:

1. Demand erfassen und versionieren.
2. Deterministische Pflicht-/Plausibilitätsprüfungen und eine echte Mistral-KI-Prüfung durchführen.
3. Gezielte Rückfragen stellen, beantworten und den Demand erst nach menschlicher Entscheidung qualifizieren.
4. Qualifizierte Demands mit nachvollziehbaren Scores priorisieren.
5. Überschneidungen vorfiltern, mit KI prüfen und manuell zusammenführen oder getrennt lassen.
6. Einen schema-versionierten, idempotenten Factory-Export erzeugen und die manuelle Übergabe bestätigen.

Es handelt sich um einen **lokalen Clickdummy**, nicht um ein produktives Demand-System. Die Demo-Rollen sind keine Authentifizierung. Es gibt keine automatische Übertragung an eine Software Factory, keine produktive Jira-/BEE360-Anbindung und keine echte Dokumentenanalyse.

## Architektur

- `apps/api`: FastAPI, SQLAlchemy/SQLModel, Rollenprüfung und Fachservices.
- `apps/worker`: drei durable Workflows (`cdi_quality`, `cdi_priority`, `cdi_similarity`) mit strukturierten Mistral-Antworten.
- `apps/web`: deutsche TanStack-Start-Oberfläche mit generiertem TypeScript-Client.
- `packages/py/pilot`: Domänenregeln, Pydantic-Verträge, Prompts, echte Inline-Mistral-Anbindung und synthetische Fälle.
- `packages/py/db`: zehn Pilot-Tabellen und eine bestands-schonende Alembic-Migration.
- `scripts`: Loopback-Start und synthetisches Seeding.

Die Demand-UUID und `demand_number_seq` bleiben erhalten. Die bisherige Nummer wird als `D-00001` usw. ausgegeben. Der alte Status `Entwurf` wird bei der Migration auf `Erfasst` abgebildet. Die bekannten alten Revisionsstände `2edbc52f5d17` und `30f31a17d4b0` werden durch Kompatibilitätsmarker überbrückt. Vor einer Migration einer bestehenden Datenbank ist trotzdem ein lokales Backup erforderlich.

## Lokale Voraussetzungen

- WSL2 oder eine andere Umgebung mit Bash, Python 3.12–3.14, `uv` und Bun.
- Eine lokale PostgreSQL-Datenbank. Die vorhandene CDI-Datenbank kann weiterverwendet werden; die Zugangsdaten bleiben lokal.
- Für echte KI-Auswertung ein eigener Mistral-API-Key. Der Key wird **nicht im Chat** benötigt und nicht in Git oder dieses README geschrieben.

## Frischer Klon aus GitHub

```bash
git clone https://github.com/quasinger/Mistral.git
cd Mistral/cdi-local-pilot
```

Nach dem Klon existiert absichtlich keine `.env`. Lege im Projektordner eine **neue, leere Datei `.env`** an und trage die lokalen Werte ein. Die Datei `.env.example` dabei **nicht kopieren**: Sie enthält nur leere Deklarationen eigener Einstellungen und keine vollständige Startkonfiguration.

```dotenv
DATABASE_URL=postgresql+asyncpg://cdi:<lokales-passwort>@127.0.0.1:5432/cdi
MISTRAL_API_KEY=<hier-lokal-eintragen>
CDI_RUNNER=inline
CDI_MODEL=mistral-small-latest
VITE_API_URL=http://localhost:3000
```

Die `.env` bleibt lokal und wird von Git ignoriert. In einem bereits mit `mistral init` generierten Ordner stattdessen die vorhandene `.env` ergänzen und nicht überschreiben.

`CDI_RUNNER=inline` ruft die echte Mistral-API direkt aus der API auf. `durable` ist die alternative Variante über Worker und Workflow-Control-Plane; dafür werden die entsprechenden lokalen Workflow-Dienste benötigt. Es gibt keinen stillen Simulations-Fallback: Ohne Credential oder bei einer ungültigen API-Antwort erhält die UI einen Fehler.

## Migration und Start

Zuerst ein Backup der lokalen Datenbank erstellen. Danach im Projektordner:

```bash
bun run install-all
bunx nx run db:migrate
```

Die Migration prüft vorhandene Tabellen und Spalten, bevor sie etwas anlegt. Sie löscht keine vorhandenen Demands und setzt die Nummernsequenz nicht zurück. Ein Downgrade entfernt nur neue Pilot-Tabellen; Legacy-Demands, Statushistorie und Rückfragen bleiben erhalten.

Terminal 1 – API ausschließlich auf Loopback:

```bash
bash scripts/start_api.sh
```

Terminal 2 – Web-Oberfläche ausschließlich auf Loopback:

```bash
bash scripts/start_web.sh
```

Danach `http://localhost:3001` öffnen. Die API läuft auf `http://localhost:3000`; `localhost` statt `127.0.0.1` verwenden, damit die voreingestellte CORS-Origin zusammenpasst. Die Skripte setzen keine öffentliche Freigabe und keine Tunnel auf.

## Synthetische Testdaten

Nach dem API-Start können 20 eindeutig synthetische Fälle angelegt werden:

```bash
bash tools/uv.sh run --no-sync python scripts/seed_synthetic.py
```

Das Skript akzeptiert ausschließlich Loopback-Adressen und legt nur Demands an. Es startet keine KI-Prüfung und keine Übertragung. Die Fälle enthalten vollständige, unvollständige, widersprüchliche, doppelte, teilmengenartige, verwandte und deutlich unterschiedliche Demands.

## Fachlicher Ablauf in der UI

1. **Erfasser**: Demand anlegen oder Beispielwerte verwenden. Fehlende Angaben bleiben fehlend und werden nicht von der KI erfunden.
2. **Demand Management**: `KI-Qualität prüfen` ausführen. Deterministische Befunde und KI-Befunde werden getrennt gespeichert. Für ein Feld kann eine gezielte Rückfrage gestellt werden.
3. **Erfasser**: Offene Rückfragen beantworten. Jede Antwort erzeugt eine neue Version. Erst wenn alle offenen Fragen beantwortet sind, geht der Status zurück zu `In Prüfung`.
4. **Demand Management**: Nach erneuter Prüfung akzeptieren, zurückstellen oder ablehnen. Kritische Befunde erfordern eine ausdrückliche Override-Entscheidung mit Begründung.
5. **Portfolio**: Priorisierung vorschlagen und anschließend menschlich bestätigen. Bestätigt werden die vollständigen Begründungen/Evidenzen, nicht nur die Zahlen.
6. **Portfolio**: In `Überschneidungen` Kandidaten prüfen. Ein deterministischer Textvergleich begrenzt die KI-Aufrufe. Merge oder `Getrennt lassen` erfordert eine Begründung; Originaldatensätze bleiben erhalten.
7. **Portfolio**: Export mit einem eindeutigen Idempotency-Key erzeugen. Voraussetzung sind die menschlich akzeptierte aktuelle Version und eine bestätigte Priorisierung. Die spätere Bestätigung protokolliert `external_transfer: false`.

### Priorisierungsmodell

Die Scores je Kriterium liegen zwischen 0 und 5. Die Standardgewichtung ist:

| Kriterium | Gewicht |
|---|---:|
| Strategischer Beitrag | 30 % |
| Dringlichkeit | 25 % |
| Erwarteter Nutzen | 20 % |
| Risiko | 15 % |
| Machbarkeit | 10 % |

Der Score ist `Summe(Score × Gewicht / 5)`, gerundet auf zwei Nachkommastellen, also 0–100. Die Prioritätenliste zeigt unbestätigte Demands ebenfalls, kennzeichnet sie aber als nicht bestätig.

### Statusmodell

`Erfasst`, `In Prüfung`, `Rückfrage offen`, `Qualifiziert`, `Priorisiert`, `Übergabe bereit`, `Übertragen`, `Abgelehnt`, `Zurückgestellt`, `Zusammengeführt`.

Jede Änderung wird als neue Demand-Version gespeichert. Eine neue Version erfordert eine erneute Qualitätsprüfung und menschliche Akzeptanz, bevor sie exportiert werden kann.

## Factory-Export

Der Export trägt `schema_version: cdi-factory-export-1` und enthält Demand, Qualitätsnachweis, bestätigte Priorisierung, zusammengeführte Quell-IDs und einen ausdrücklichen Handoff-Hinweis. Der Idempotency-Key ist global eindeutig und darf nicht für einen anderen Demand wiederverwendet werden. Die Bestätigung bedeutet nur, dass ein Mensch die lokale Übergabe bestätigt hat; es findet keine externe Factory-Übertragung statt.

## Tests und Checks

Offline-Tests verwenden SQLite und einen ausdrücklich injizierten Fake-Runner. Das ist nur die Testumgebung, nicht der Produktmodus.

```bash
bash tools/uv.sh run --no-sync pytest -q \
  apps/api/tests/test_pilot_service.py \
  apps/api/tests/test_pilot_routes.py \
  packages/py/pilot/tests \
  packages/py/db/tests/test_migration_set.py

bash tools/uv.sh run --no-sync ty check --project apps/api apps/api/src
bunx nx run worker:check
bunx nx run worker:semgrep
bunx nx run web:test
bunx nx run web:check
bun run check
```

Die Migrationstests rendern die Migration offline. Sie ersetzen keinen Lauf gegen eine echte PostgreSQL-Datenbank. Für den produktiven Piloten lokal noch erforderlich:

- `bunx nx run db:migrate` gegen die eigene PostgreSQL-Instanz ausführen und Bestandsdaten stichprobenartig prüfen.
- Mit dem eigenen `MISTRAL_API_KEY` einen einzelnen synthetischen Demand prüfen.
- Bei `CDI_RUNNER=durable` Worker und Control-Plane separat starten und einen Workflow-Lauf verfolgen.
- Den vollständigen Browser-Ablauf mit synthetischen Daten durchklicken.

In der Erstellungs-Sandbox waren kein Docker-Daemon und keine PostgreSQL-Binaries verfügbar. Daher werden hier keine erfolgreichen echten PostgreSQL-, Live-Mistral- oder Durable-End-to-End-Läufe behauptet. Die vorhandenen Unit-, Integrations-, TypeScript-, Worker- und Web-Build-Checks sind davon getrennt ausgewiesen.

## Wichtige Grenzen

- `X-Pilot-Role` und `X-Pilot-Actor` sind nur für den lokalen Demonstrationsmodus. Vor einer Mehrbenutzer- oder Produktivnutzung müssen echte Authentifizierung, Autorisierung und Mandantentrennung ersetzt werden.
- KI-Lieferungen sind advisory. acceptance, Priorisierung, Merge und Exportbestätigung sind menschliche Aktionen mit Audit-Eintrag.
- Die KI soll nur aus den übermittelten Angaben arbeiten und leere Evidenzen statt erfundener Fakten liefern. Fachliche Plausibilität bleibt menschlich zu prüfen.
- Keine vertraulichen echten Demands in diesen Clickdummy laden. Für den Piloten sind die synthetischen Fälle vorgesehen.
