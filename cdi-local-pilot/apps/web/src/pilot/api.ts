import {
  pilotAddVersion,
  pilotAssessPriority,
  pilotAssessQuality,
  pilotAssessSimilarityCandidates,
  pilotAnswerClarification,
  pilotConfirmExport,
  pilotConfirmPriority,
  pilotCreateClarification,
  pilotCreateDemand,
  pilotCreateExport,
  pilotDecideDemand,
  pilotDecideSimilarity,
  pilotGetDemand,
  pilotListDemands,
  pilotListPriority,
} from "@/api/generated/sdk.gen";
import { unwrap } from "@/api/unwrap";

export type Role = "author" | "demand_manager" | "portfolio";

export interface Actor {
  role: Role;
  actorId: string;
}

export interface Finding {
  field: string;
  severity: "info" | "warning" | "critical";
  code: string;
  message: string;
  evidence?: string;
  suggested_question?: string | null;
}

export interface QualityResultData {
  summary?: string;
  findings?: Finding[];
  completeness?: string;
  plausibility?: string;
}

export interface Assessment {
  id: number;
  version: number;
  model_name: string;
  prompt_version: string;
  result: {
    ai?: QualityResultData;
    deterministic?: Finding[];
    decision?: string;
  };
  created_by: string;
  created_at: string;
}

export interface Clarification {
  id: number;
  assessment_id?: number | null;
  field_name: string;
  question: string;
  status: string;
  answer?: string | null;
  created_by: string;
  created_at: string;
  answered_at?: string | null;
}

export interface Priority {
  id: number;
  version: number;
  scores: Record<string, number>;
  result?: Record<string, unknown>;
  weights: Record<string, number>;
  weighted_score: number;
  summary: string;
  status: string;
  created_by: string;
  created_at: string;
}

export interface Similarity {
  id: number;
  demand_id: string;
  other_demand_id: string;
  classification: string;
  score: number;
  rationale: string;
  evidence: string;
  status: string;
  created_at: string;
  candidate_score?: number;
}

export interface FactoryExport {
  id: number;
  export_key: string;
  status: string;
  payload: Record<string, unknown>;
  created_by: string;
  created_at: string;
  confirmed_at?: string | null;
}

export interface Audit {
  id: number;
  actor_role: string;
  actor_id: string;
  action: string;
  details: Record<string, unknown>;
  created_at: string;
}

export interface Demand {
  id: string;
  demand_number: string | null;
  title: string;
  status: string;
  form_data: Record<string, unknown>;
  current_version: number | null;
  created_at?: string | null;
  updated_at?: string | null;
  versions?: Array<Record<string, unknown>>;
  assessments?: Assessment[];
  clarifications?: Clarification[];
  priorities?: Priority[];
  similarities?: Similarity[];
  exports?: FactoryExport[];
  audit?: Audit[];
  weighted_score?: number | null;
  priority_status?: string;
}

const headers = (actor: Actor) => ({
  "X-Pilot-Role": actor.role,
  "X-Pilot-Actor": actor.actorId,
});

const request = async <T>(operation: Promise<{ data: T; error?: unknown }>): Promise<T> => unwrap(operation);

export const listDemands = (actor: Actor): Promise<Demand[]> =>
  request(pilotListDemands({ headers: headers(actor), throwOnError: true })) as unknown as Promise<Demand[]>;

export const createDemand = (actor: Actor, title: string, formData: Record<string, unknown>): Promise<Demand> =>
  request(pilotCreateDemand({ headers: headers(actor), throwOnError: true, body: { title, form_data: formData } })) as unknown as Promise<Demand>;

export const getDemand = (actor: Actor, demandId: string): Promise<Demand> =>
  request(pilotGetDemand({ headers: headers(actor), throwOnError: true, path: { demand_id: demandId } })) as unknown as Promise<Demand>;

export const addVersion = (actor: Actor, demandId: string, formData: Record<string, unknown>): Promise<Demand> =>
  request(pilotAddVersion({ headers: headers(actor), throwOnError: true, path: { demand_id: demandId }, body: { form_data: formData } })) as unknown as Promise<Demand>;

export const assessQuality = (actor: Actor, demandId: string): Promise<Record<string, unknown>> =>
  request(pilotAssessQuality({ headers: headers(actor), throwOnError: true, path: { demand_id: demandId } })) as Promise<Record<string, unknown>>;

export const createClarification = (actor: Actor, demandId: string, fieldName: string, question: string): Promise<Record<string, unknown>> =>
  request(pilotCreateClarification({
    headers: headers(actor),
    throwOnError: true,
    path: { demand_id: demandId },
    body: { field_name: fieldName, question },
  })) as Promise<Record<string, unknown>>;

export const answerClarification = (actor: Actor, clarificationId: number, answer: string): Promise<Record<string, unknown>> =>
  request(pilotAnswerClarification({
    headers: headers(actor),
    throwOnError: true,
    path: { clarification_id: clarificationId },
    body: { answer },
  })) as Promise<Record<string, unknown>>;

export const decideDemand = (actor: Actor, demandId: string, decision: "accept" | "reject" | "hold", note: string, overrideFindings = false): Promise<Record<string, unknown>> =>
  request(pilotDecideDemand({
    headers: headers(actor),
    throwOnError: true,
    path: { demand_id: demandId },
    body: { decision, note, override_findings: overrideFindings },
  })) as Promise<Record<string, unknown>>;

export const assessPriority = (actor: Actor, demandId: string): Promise<Record<string, unknown>> =>
  request(pilotAssessPriority({
    headers: headers(actor),
    throwOnError: true,
    path: { demand_id: demandId },
    body: {},
  })) as Promise<Record<string, unknown>>;

export const confirmPriority = (actor: Actor, demandId: string, note: string): Promise<Record<string, unknown>> =>
  request(pilotConfirmPriority({
    headers: headers(actor),
    throwOnError: true,
    path: { demand_id: demandId },
    body: { note },
  })) as Promise<Record<string, unknown>>;

export const listPriority = (actor: Actor): Promise<Demand[]> =>
  request(pilotListPriority({ headers: headers(actor), throwOnError: true })) as unknown as Promise<Demand[]>;

export const assessSimilarityCandidates = (actor: Actor): Promise<Similarity[]> =>
  request(pilotAssessSimilarityCandidates({
    headers: headers(actor),
    throwOnError: true,
    body: { max_candidates: 10, threshold: 0.15 },
  })) as unknown as Promise<Similarity[]>;

export const decideSimilarity = (actor: Actor, suggestionId: number, decision: "merge" | "keep_separate", note: string, targetDemandId?: string): Promise<Record<string, unknown>> =>
  request(pilotDecideSimilarity({
    headers: headers(actor),
    throwOnError: true,
    path: { suggestion_id: suggestionId },
    body: { decision, note, target_demand_id: targetDemandId },
  })) as Promise<Record<string, unknown>>;

export const createExport = (actor: Actor, demandId: string, idempotencyKey: string): Promise<Record<string, unknown>> =>
  request(pilotCreateExport({
    headers: headers(actor),
    throwOnError: true,
    path: { demand_id: demandId },
    body: { idempotency_key: idempotencyKey },
  })) as Promise<Record<string, unknown>>;

export const confirmExport = (actor: Actor, exportId: number, note: string): Promise<Record<string, unknown>> =>
  request(pilotConfirmExport({
    headers: headers(actor),
    throwOnError: true,
    path: { export_id: exportId },
    body: { note },
  })) as Promise<Record<string, unknown>>;
