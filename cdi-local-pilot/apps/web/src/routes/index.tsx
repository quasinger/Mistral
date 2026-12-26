import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";

import { useAppName } from "@/app-name";
import { useRootScreens } from "@/root-screens";
import {
  addVersion,
  answerClarification,
  assessPriority,
  assessQuality,
  assessSimilarityCandidates,
  confirmExport,
  confirmPriority,
  createClarification,
  createDemand,
  createExport,
  decideDemand,
  decideSimilarity,
  getDemand,
  listDemands,
  listPriority,
  type Actor,
  type Demand,
  type Finding,
  type Role,
  type Similarity,
} from "@/pilot/api";

const STARTER_PATHS = {
  file: "apps/web/src/routes/index.tsx",
  directory: "apps/web/src/routes/",
};

const roleLabels: Record<Role, string> = {
  author: "Erfasser",
  demand_manager: "Demand Management",
  portfolio: "Portfolio / Priorisierung",
};

const statusClass = (status: string) => {
  if (["Qualifiziert", "Priorisiert", "Übergabe bereit", "Übertragen"].includes(status)) return "status good";
  if (["Rückfrage offen", "Abgelehnt"].includes(status)) return "status attention";
  return "status";
};

const errorText = (error: unknown) => error instanceof Error ? error.message : String(error);

const sampleForm = (title: string, description: string, owner: string) => ({
  title,
  description,
  owner,
  organisation: "Technology",
  contact: owner || "Fachlicher Ansprechpartner",
  demandType: "Automatisierung",
  problem: "Ein manueller Prozess verursacht vermeidbaren Aufwand.",
  affected: "Mitarbeitende im Fachteam",
  inaction: "Der manuelle Aufwand und das Risiko von Fehlern bleiben bestehen.",
  outcome: "Der Prozess wird digital und nachvollziehbar unterstützt.",
  success: "Die Bearbeitungszeit sinkt und die Ergebnisqualität ist messbar.",
  benefitDescription: "Weniger manuelle Arbeit und bessere Datenqualität.",
  quantified: "Nein",
  strategicObjective: "Digitale Produktstrategie",
  scope: "Ein abgegrenzter Prozess",
  size: "M",
  budget: "Nein",
  confirmation: true,
  desiredStartDate: "2027-01-01",
  deadlineDate: "2027-03-01",
});

const findingsOf = (detail: Demand): Finding[] => {
  const assessment = detail.assessments?.[0];
  if (!assessment) return [];
  return [...(assessment.result.deterministic ?? []), ...(assessment.result.ai?.findings ?? [])];
};

const PilotApp = () => {
  const [actor, setActor] = useState<Actor>({ role: "author", actorId: "demo-author" });
  const [tab, setTab] = useState<"demands" | "priority" | "similarity">("demands");
  const [demands, setDemands] = useState<Demand[]>([]);
  const [priority, setPriority] = useState<Demand[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<Demand | null>(null);
  const [similarities, setSimilarities] = useState<Similarity[]>([]);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [owner, setOwner] = useState("");
  const [note, setNote] = useState("");
  const [overrideFindings, setOverrideFindings] = useState(false);
  const [fieldName, setFieldName] = useState("description");
  const [question, setQuestion] = useState("");
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [editJson, setEditJson] = useState("");
  const [exportKey, setExportKey] = useState("");
  const [similarityNote, setSimilarityNote] = useState("");

  const refresh = useCallback(async () => {
    try {
      const items = await listDemands(actor);
      setDemands(items);
      if (selectedId) {
        const current = await getDemand(actor, selectedId);
        setDetail(current);
        setEditJson(JSON.stringify(current.form_data, null, 2));
      }
      if (actor.role !== "author") setPriority(await listPriority(actor));
      setError("");
    } catch (requestError) {
      setError(errorText(requestError));
    }
  }, [actor, selectedId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const run = async (label: string, operation: () => Promise<unknown>, success: string) => {
    setBusy(label);
    setError("");
    setMessage("");
    try {
      await operation();
      setMessage(success);
      await refresh();
    } catch (requestError) {
      setError(errorText(requestError));
    } finally {
      setBusy("");
    }
  };

  const openDemand = async (demandId: string) => {
    setSelectedId(demandId);
    setError("");
    try {
      const current = await getDemand(actor, demandId);
      setDetail(current);
      setEditJson(JSON.stringify(current.form_data, null, 2));
    } catch (requestError) {
      setError(errorText(requestError));
    }
  };

  const changeRole = (role: Role) => {
    setActor((current) => ({ ...current, role }));
    setSelectedId(null);
    setDetail(null);
    setSimilarities([]);
    setMessage("");
    setError("");
  };

  const submitDemand = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) {
      setError("Bitte einen Titel eingeben.");
      return;
    }
    void run("create", async () => {
      const created = await createDemand(actor, title.trim(), sampleForm(title.trim(), description.trim(), owner.trim()));
      setSelectedId(created.id);
      setDetail(created);
      setEditJson(JSON.stringify(created.form_data, null, 2));
      setTitle("");
      setDescription("");
      setOwner("");
    }, "Demand lokal angelegt. Die Qualitätsprüfung ist der nächste Schritt.");
  };

  const fillSample = () => {
    setTitle("Auftragsprüfung automatisieren");
    setDescription("Synthetischer Pilot-Demand für die lokale Erprobung.");
    setOwner("Ada Example");
  };

  const selectedAction = (label: string, operation: () => Promise<unknown>, success: string) => {
    if (!selectedId) {
      setError("Bitte zuerst einen Demand auswählen.");
      return;
    }
    void run(label, operation, success);
  };

  const saveVersion = () => {
    if (!selectedId) return;
    try {
      const parsed: unknown = JSON.parse(editJson);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("JSON-Objekt erwartet");
      selectedAction("version", () => addVersion(actor, selectedId, parsed as Record<string, unknown>), "Neue Version gespeichert und zur Prüfung zurückgesetzt.");
    } catch (parseError) {
      setError(`Angaben konnten nicht gespeichert werden: ${errorText(parseError)}`);
    }
  };

  const loadCandidates = () => {
    void run("similarity", async () => {
      setSimilarities(await assessSimilarityCandidates(actor));
    }, "Ähnlichkeitskandidaten wurden mit der konfigurierten KI geprüft.");
  };

  const currentFindings = detail ? findingsOf(detail) : [];
  const openClarifications = detail?.clarifications?.filter((item) => item.status === "Offen") ?? [];

  return (
    <main className="pilot-shell">
      <header className="pilot-header">
        <div>
          <p className="eyebrow">Lokaler Pilot · Version 0.1</p>
          <h1>Central Demand Intake</h1>
          <p>Erfassen, Qualität prüfen, priorisieren und kontrolliert an eine Software Factory übergeben.</p>
        </div>
        <div className="actor-box">
          <label htmlFor="actor-role">Demo-Rolle</label>
          <select id="actor-role" value={actor.role} onChange={(event) => changeRole(event.target.value as Role)}>
            {(Object.keys(roleLabels) as Role[]).map((role) => <option key={role} value={role}>{roleLabels[role]}</option>)}
          </select>
          <label htmlFor="actor-id">Demo-Akteur</label>
          <input id="actor-id" value={actor.actorId} onChange={(event) => setActor((current) => ({ ...current, actorId: event.target.value }))} />
        </div>
      </header>

      <section className="demo-notice">
        <strong>Nur lokaler Clickdummy:</strong> Rollen über Header sind keine produktive Authentifizierung. KI-Entscheidungen sind Vorschläge; Akzeptanz, Priorität, Merge und Export werden vom Menschen bestätigt. Es werden keine externen Factory-Daten übertragen.
      </section>

      <nav className="pilot-tabs" aria-label="Pilotbereiche">
        <button className={tab === "demands" ? "active" : ""} onClick={() => setTab("demands")}>Demands</button>
        <button className={tab === "priority" ? "active" : ""} onClick={() => setTab("priority")}>Prioritätenliste</button>
        <button className={tab === "similarity" ? "active" : ""} onClick={() => setTab("similarity")}>Überschneidungen</button>
        <button className="secondary" onClick={() => void refresh()}>Aktualisieren</button>
      </nav>

      {message && <p className="notice success" role="status">{message}</p>}
      {error && <p className="notice error" role="alert">{error}</p>}
      {busy && <p className="notice" role="status">Bitte warten: {busy} …</p>}

      {tab === "demands" && <div className="pilot-grid">
        <section className="panel list-panel">
          <div className="panel-heading"><h2>Demands</h2><span>{demands.length}</span></div>
          <form className="create-form" onSubmit={submitDemand}>
            <h3>Neuen Bedarf erfassen</h3>
            <label htmlFor="new-title">Titel *</label>
            <input id="new-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Kurzer Titel" />
            <label htmlFor="new-description">Kurzbeschreibung</label>
            <textarea id="new-description" value={description} onChange={(event) => setDescription(event.target.value)} />
            <label htmlFor="new-owner">Demand Owner</label>
            <input id="new-owner" value={owner} onChange={(event) => setOwner(event.target.value)} />
            <div className="button-row"><button type="submit" disabled={actor.role === "portfolio" || busy !== ""}>Anlegen</button><button type="button" className="secondary" onClick={fillSample}>Beispielwerte</button></div>
            <small>Fehlende Angaben werden nicht erfunden: Die deterministische Prüfung meldet sie anschließend gezielt.</small>
          </form>
          <div className="demand-list">
            {demands.map((demand) => <button key={demand.id} className={`demand-item ${selectedId === demand.id ? "selected" : ""}`} onClick={() => void openDemand(demand.id)}>
              <strong>{demand.demand_number ?? "Ohne Nummer"} · {demand.title}</strong>
              <span className={statusClass(demand.status)}>{demand.status}</span>
            </button>)}
            {demands.length === 0 && <p className="muted">Noch keine Demands vorhanden. Lege einen an oder nutze das synthetische Seed-Skript.</p>}
          </div>
        </section>

        <section className="panel detail-panel">
          {!detail ? <div className="empty-state"><h2>Demand auswählen</h2><p>Die Detailansicht zeigt Versionen, KI-Befunde, Rückfragen, Priorisierung und Audit-Historie.</p></div> : <>
            <div className="panel-heading"><div><p className="eyebrow">{detail.demand_number} · Version {detail.current_version}</p><h2>{detail.title}</h2></div><span className={statusClass(detail.status)}>{detail.status}</span></div>
            <details className="data-details"><summary>Aktuelle fachliche Angaben</summary><pre>{JSON.stringify(detail.form_data, null, 2)}</pre></details>

            {actor.role === "author" && <div className="action-section"><h3>Angaben überarbeiten</h3><textarea className="json-editor" value={editJson} onChange={(event) => setEditJson(event.target.value)} /><button className="secondary" onClick={saveVersion} disabled={busy !== ""}>Neue Version speichern</button><small>Bei offenen Rückfragen bitte die vorgesehenen Antwortfelder verwenden.</small></div>}

            {actor.role === "demand_manager" && <div className="action-section"><h3>Qualität und Akzeptanz</h3><div className="button-row"><button onClick={() => selectedAction("quality", () => assessQuality(actor, detail.id), "Qualitätsvorschlag gespeichert.")} disabled={busy !== ""}>KI-Qualität prüfen</button></div>
              <div className="inline-form"><input aria-label="Feld für Rückfrage" value={fieldName} onChange={(event) => setFieldName(event.target.value)} /><input aria-label="Rückfrage" value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Gezielte Rückfrage" /><button className="secondary" onClick={() => selectedAction("clarification", () => createClarification(actor, detail.id, fieldName, question), "Rückfrage an den Erfasser gestellt.")} disabled={busy !== ""}>Rückfrage stellen</button></div>
              <label htmlFor="decision-note">Begründung für die menschliche Entscheidung *</label><textarea id="decision-note" value={note} onChange={(event) => setNote(event.target.value)} />
              <label className="checkbox"><input type="checkbox" checked={overrideFindings} onChange={(event) => setOverrideFindings(event.target.checked)} /> Kritische Befunde ausdrücklich mit Begründung überstimmen</label>
              <div className="button-row"><button onClick={() => selectedAction("accept", () => decideDemand(actor, detail.id, "accept", note, overrideFindings), "Demand menschlich qualifiziert.")} disabled={busy !== ""}>Akzeptieren</button><button className="secondary" onClick={() => selectedAction("hold", () => decideDemand(actor, detail.id, "hold", note), "Demand zurückgestellt.")} disabled={busy !== ""}>Zurückstellen</button><button className="danger" onClick={() => selectedAction("reject", () => decideDemand(actor, detail.id, "reject", note), "Demand abgelehnt.")} disabled={busy !== ""}>Ablehnen</button></div>
            </div>}

            {actor.role === "portfolio" && <div className="action-section"><h3>Priorisierung und Factory-Übergabe</h3><div className="button-row"><button onClick={() => selectedAction("priority", () => assessPriority(actor, detail.id), "Priorisierungsvorschlag erstellt.")} disabled={busy !== ""}>Priorisierung vorschlagen</button><button className="secondary" onClick={() => selectedAction("confirm-priority", () => confirmPriority(actor, detail.id, note || "Priorisierung menschlich bestätigt"), "Priorisierung menschlich bestätigt.")} disabled={busy !== ""}>Priorisierung bestätigen</button></div>
              <label htmlFor="export-key">Idempotency-Key für den Export *</label><input id="export-key" value={exportKey} onChange={(event) => setExportKey(event.target.value)} placeholder="z. B. demand-123-factory-1" />
              <div className="button-row"><button onClick={() => selectedAction("export", () => createExport(actor, detail.id, exportKey), "Schema-versionierter Export erstellt; keine externe Übertragung.")} disabled={busy !== ""}>Export erzeugen</button></div>
              {detail.exports?.map((item) => <div className="export-card" key={item.id}><strong>Export #{item.id} · {item.status}</strong><code>{item.export_key}</code>{item.status === "Erstellt" && <button className="secondary" onClick={() => void run("confirm-export", () => confirmExport(actor, item.id, note || "Manuelle lokale Übergabe bestätigt"), "Manuelle Übergabe bestätigt; external_transfer bleibt false.")} disabled={busy !== ""}>Manuelle Übergabe bestätigen</button>}</div>)}
            </div>}

            <section className="detail-section"><h3>Qualitätsbefunde</h3>{currentFindings.length === 0 ? <p className="muted">Noch keine Befunde oder keine auffälligen deterministischen Befunde.</p> : currentFindings.map((finding, index) => <div className={`finding ${finding.severity}`} key={`${finding.code}-${index}`}><strong>{finding.severity} · {finding.field}</strong><p>{finding.message}</p>{finding.suggested_question && <small>{finding.suggested_question}</small>}</div>)}</section>

            <section className="detail-section"><h3>Rückfragen</h3>{openClarifications.length === 0 && <p className="muted">Keine offenen Rückfragen.</p>}{openClarifications.map((item) => <div className="question-card" key={item.id}><strong>{item.field_name}</strong><p>{item.question}</p>{actor.role === "author" && <><textarea aria-label={`Antwort zu ${item.field_name}`} value={answers[item.id] ?? ""} onChange={(event) => setAnswers((current) => ({ ...current, [item.id]: event.target.value }))} /><button className="secondary" onClick={() => void run("answer", () => answerClarification(actor, item.id, answers[item.id] ?? ""), "Antwort gespeichert; eine neue Version wurde erstellt.")} disabled={busy !== ""}>Antwort einreichen</button></>}</div>)}</section>

            <section className="detail-section"><h3>Priorisierung</h3>{detail.priorities?.length ? detail.priorities.map((item) => <div className="priority-card" key={item.id}><strong>{item.weighted_score} / 100 · {item.status}</strong><p>{item.summary}</p><small>{Object.entries(item.scores).map(([key, value]) => `${key}: ${value}`).join(" · ")}</small></div>) : <p className="muted">Noch keine Priorisierung vorhanden.</p>}</section>

            <section className="detail-section"><h3>Audit-Historie</h3><ol className="audit-list">{detail.audit?.slice(0, 15).map((item) => <li key={item.id}><strong>{item.action}</strong><span>{item.actor_role} / {item.actor_id}</span><small>{item.created_at}</small></li>)}</ol></section>
          </>}
        </section>
      </div>}

      {tab === "priority" && <section className="panel"><div className="panel-heading"><h2>Prioritätenliste</h2><button className="secondary" onClick={() => void refresh()}>Neu laden</button></div><p className="muted">Gewichteter Score aus Strategie 30 %, Dringlichkeit 25 %, Nutzen 20 %, Risiko 15 % und Machbarkeit 10 %. Nur bestätigte Scores sind verbindlich.</p><div className="table-wrap"><table><thead><tr><th>Rang</th><th>Demand</th><th>Status</th><th>Score</th><th>Priorisierung</th></tr></thead><tbody>{priority.map((item, index) => <tr key={item.id}><td>{index + 1}</td><td><button className="link-button" onClick={() => { setTab("demands"); void openDemand(item.id); }}>{item.demand_number} · {item.title}</button></td><td>{item.status}</td><td>{item.weighted_score ?? "—"}</td><td>{item.priority_status ?? "Nicht bestätigt"}</td></tr>)}</tbody></table></div></section>}

      {tab === "similarity" && <section className="panel"><div className="panel-heading"><h2>Überschneidungen prüfen</h2><button onClick={loadCandidates} disabled={actor.role !== "portfolio" || busy !== ""}>Kandidaten mit KI prüfen</button></div><p className="muted">Zuerst filtert ein deterministischer Textvergleich Kandidaten. Danach bewertet die konfigurierte KI höchstens zehn Paare. Zusammenführen oder Trennen erfordert eine menschliche Entscheidung.</p><label htmlFor="similarity-note">Begründung für Merge-/Trennentscheidungen</label><textarea id="similarity-note" value={similarityNote} onChange={(event) => setSimilarityNote(event.target.value)} />{similarities.map((item) => <div className="similarity-card" key={item.id}><div><strong>{item.classification} · KI-Score {item.score}</strong><span>Kandidaten-Score {item.candidate_score ?? "—"}</span></div><p>{item.rationale}</p><small>{item.demand_id} ↔ {item.other_demand_id}</small><div className="button-row"><button className="secondary" onClick={() => void run("keep-separate", () => decideSimilarity(actor, item.id, "keep_separate", similarityNote || "Menschlich getrennt"), "Vorschlag als getrennt entschieden.")} disabled={actor.role !== "portfolio" || busy !== ""}>Getrennt lassen</button><button onClick={() => void run("merge", () => decideSimilarity(actor, item.id, "merge", similarityNote || "Menschlich zusammengeführt", item.demand_id), "Demands zusammengeführt; Originaldatensätze bleiben erhalten.")} disabled={actor.role !== "portfolio" || busy !== ""}>In ersten Demand zusammenführen</button><button className="secondary" onClick={() => void run("merge", () => decideSimilarity(actor, item.id, "merge", similarityNote || "Menschlich zusammengeführt", item.other_demand_id), "Demands zusammengeführt; Originaldatensätze bleiben erhalten.")} disabled={actor.role !== "portfolio" || busy !== ""}>In zweiten Demand zusammenführen</button></div></div>)}{similarities.length === 0 && <p className="muted">Noch keine Kandidaten geprüft.</p>}</section>}
    </main>
  );
};

const Home = () => {
  const appName = useAppName();
  const { screens, texts } = useRootScreens();
  const Starter = screens.Starter;
  if (Starter) return <Starter texts={texts} appName={appName} paths={STARTER_PATHS} />;
  return <PilotApp />;
};

export const Route = createFileRoute("/")({ component: Home });
