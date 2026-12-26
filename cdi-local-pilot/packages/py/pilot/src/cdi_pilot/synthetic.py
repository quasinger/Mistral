from copy import deepcopy
from typing import Any


def _form(title: str, **overrides: Any) -> dict[str, Any]:
    form = {
        "title": title,
        "description": f"Synthetischer Bedarf: {title}.",
        "owner": "Synthetische Erfasserin",
        "organisation": "Technology",
        "contact": "Synthetisches Fachteam",
        "demandType": "Automatisierung",
        "problem": "Ein manueller Prozess verursacht vermeidbaren Aufwand.",
        "affected": "Mitarbeitende im synthetischen Fachteam",
        "inaction": "Der manuelle Aufwand bleibt bestehen.",
        "outcome": "Der Prozess wird digital unterstützt.",
        "success": "Die Bearbeitungszeit wird gemessen und sinkt.",
        "benefitDescription": "Weniger manuelle Arbeit und höhere Datenqualität.",
        "quantified": "Nein",
        "strategicObjective": "Digitale Produktstrategie",
        "scope": "Ein abgegrenzter Prozess",
        "size": "M",
        "budget": "Nein",
        "confirmation": True,
        "desiredStartDate": "2027-01-01",
        "deadlineDate": "2027-03-01",
        "synthetic": True,
        "data_classification": "ausschließlich synthetische Testdaten",
    }
    form.update(overrides)
    return form


def synthetic_demands() -> list[dict[str, Any]]:
    cases = [
        ("complete-automation", "Auftragsprüfung automatisieren", {}),
        ("complete-portal", "Kundenportal erweitern", {"demandType": "Produktentwicklung"}),
        ("incomplete-description", "Fehlende Kurzbeschreibung", {"description": ""}),
        ("incomplete-owner", "Fehlende Verantwortlichkeit", {"owner": "", "contact": ""}),
        ("contradictory-dates", "Widersprüchliche Fristen", {"desiredStartDate": "2027-06-01", "deadlineDate": "2027-01-01"}),
        ("invalid-budget", "Unplausibles Budget", {"budget": "Ja", "budgetAmount": "0"}),
        ("duplicate-automation", "Auftragsprüfung automatisieren", {}),
        ("subset-automation", "Auftragsprüfung: nur Eingangsprüfung", {"scope": "Nur der erste Prüfachschnitt", "outcome": "Der Eingangsprüfungsschritt ist automatisiert."}),
        ("related-automation", "Auftragsprüfung: Reporting", {"outcome": "Ein Reporting zur Auftragsprüfung wird bereitgestellt."}),
        ("distinct-security", "Zugriffsrechte härten", {"demandType": "Security / Compliance", "problem": "Zugriffsrechte werden nicht regelmäßig geprüft.", "strategicObjective": "Security-Strategie"}),
        ("distinct-legal", "Aufbewahrungsfristen umsetzen", {"demandType": "Regulatorische Anforderung", "problem": "Aufbewahrungsfristen sind nicht zentral hinterlegt.", "strategicObjective": "Compliance-Strategie"}),
        ("complete-mobile", "Mobile Selbstverwaltung", {"demandType": "Produktentwicklung", "scope": "Mobile App"}),
        ("complete-fixnet", "Fixnet-Störungsdialog", {"demandType": "Prozessoptimierung", "scope": "Fixnet Service"}),
        ("incomplete-strategy", "Fehlender Strategiebezug", {"strategicObjective": ""}),
        ("duplicate-mobile", "Mobile Selbstverwaltung", {"demandType": "Produktentwicklung", "scope": "Mobile App"}),
        ("related-customer", "Kundenportal: Benachrichtigungen", {"demandType": "Produktentwicklung", "outcome": "Kunden erhalten passende Benachrichtigungen."}),
        ("distinct-operations", "Betriebsdokumentation zusammenführen", {"demandType": "Prozessoptimierung", "problem": "Betriebsdokumente liegen in verschiedenen Ablagen."}),
        ("complete-compliance", "Nachweispflichten digitalisieren", {"demandType": "Regulatorische Anforderung", "strategicObjective": "Compliance-Strategie"}),
        ("incomplete-confirmation", "Bestätigung fehlt", {"confirmation": False}),
        ("distinct-capability", "Neue Analysefähigkeit", {"demandType": "Produktentwicklung", "problem": "Eine neue Analysefähigkeit fehlt vollständig.", "outcome": "Die neue Analysefähigkeit steht den Fachteams zur Verfügung."}),
    ]
    return [
        {"case": case, "title": title, "form_data": deepcopy(_form(title, **overrides))}
        for case, title, overrides in cases
    ]
