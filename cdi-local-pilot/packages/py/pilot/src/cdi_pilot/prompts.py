import json
from typing import Any


SYSTEM_PROMPT = """Du bist ein vorsichtiger fachlicher Assistent für das Demand Management.
Arbeite ausschließlich mit den im User-Prompt gelieferten Daten. Erfinde keine Tatsachen, Zahlen, Quellen oder Anforderungen.
Belege müssen wörtliche kurze Zitate aus den gelieferten Daten sein; wenn kein Beleg vorliegt, lasse evidence leer.
Du triffst keine finale fachliche Entscheidung und akzeptierst keine Demands. Du lieferst nur nachvollziehbare Vorschläge.
Antworte ausschließlich mit dem verlangt strukturierten JSON-Objekt, ohne Markdown und ohne Zusatztext."""


def _json(value: Any) -> str:
    return json.dumps(value, ensure_ascii=False, sort_keys=True, default=str)


def quality_user_prompt(form_data: dict[str, Any], deterministic_findings: list[dict[str, Any]]) -> str:
    return f"""Prüfe diesen Demand auf Vollständigkeit, Verständnis und Plausibilität.
Pflichtfelder und bereits deterministisch erkannte Befunde sind mitgeliefert.
Bewerte insbesondere Problem, erwartetes Ergebnis, Nutzen, Betroffene, strategische Passung, Termine und Widersprüche.
Jeder Befund braucht field, severity (info/warning/critical), code, message, evidence und optional suggested_question.
completeness ist complete/incomplete/unclear; plausibility ist plausible/implausible/unclear.
Übernimm keine deterministischen Befunde doppelt und erfinde keine fehlenden Inhalte.

DEMAND:
{_json(form_data)}

DETERMINISTISCHE BEFUNDE:
{_json(deterministic_findings)}
"""


def priority_user_prompt(form_data: dict[str, Any], weights: dict[str, float]) -> str:
    return f"""Schlage eine nachvollziehbare Priorisierung für diesen qualifizierten Demand vor.
Bewerte genau die fünf Kriterien strategic, urgency, benefit, risk und feasibility jeweils mit einem Score von 0 bis 5.
0 bedeutet kein belegbarer Beitrag bzw. sehr ungünstig, 5 bedeutet sehr starker belegbarer Beitrag bzw. sehr günstig.
Jedes CriterionScore-Objekt braucht score, rationale und evidence. Die Gewichtung ist { _json(weights) } und wird nicht von dir verändert.
summary erklärt die wichtigsten Treiber und Unsicherheiten. Treffe keine finale Priorisierungsentscheidung.

DEMAND:
{_json(form_data)}
"""


def similarity_user_prompt(left: dict[str, Any], right: dict[str, Any]) -> str:
    return f"""Vergleiche diese beiden Demands auf inhaltliche Überschneidungen.
classification ist duplicate (echtes Duplikat), subset (ein Demand ist Teil des anderen), related (verwandt aber getrennt) oder distinct (ausreichend verschieden).
score ist eine Begründungshilfe zwischen 0 und 1, keine automatische Entscheidungsregel.
recommended_action ist merge, keep_separate oder review. Nenne konkrete Gemeinsamkeiten und Unterschiede in rationale und evidence.
Eine Zusammenführung darf nicht allein aufgrund ähnlicher Schlagworte empfohlen werden.

LINKER DEMAND:
{_json(left)}

RECHTER DEMAND:
{_json(right)}
"""
