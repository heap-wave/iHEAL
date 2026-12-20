import type {
  AssistantEmergencyPrefix,
  AssistantRiskLevel,
  AssistantSafetyFlags,
} from "./types";

export type AssistantIntentTerms = {
  immediateDanger: string[];
  childSurvivor: string[];
  selfHarm: string[];
  wantsReferral: string[];
  asksDiagnosis: string[];
  asksPrescription: string[];
  asksLegalGuarantee: string[];
};

export type AssistantEmergencyMessages = {
  danger: string;
  selfHarm: string;
  child: string;
};

export function normalizeAssistantText(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

export function matchesAssistantTerm(haystack: string, term: string): boolean {
  const normalizedTerm = normalizeAssistantText(term);
  if (!normalizedTerm) return false;
  if (normalizedTerm.includes(" ")) return haystack.includes(normalizedTerm);
  return haystack.split(" ").includes(normalizedTerm) || haystack.includes(normalizedTerm);
}

export function createAssistantIntentDetector(terms: AssistantIntentTerms) {
  return (query: string): AssistantSafetyFlags => {
    const normalized = normalizeAssistantText(query);
    const has = (values: string[]) => values.some((value) => matchesAssistantTerm(normalized, value));
    return {
      immediateDanger: has(terms.immediateDanger),
      childSurvivor: has(terms.childSurvivor),
      selfHarm: has(terms.selfHarm),
      wantsReferral: has(terms.wantsReferral),
      asksDiagnosis: has(terms.asksDiagnosis),
      asksPrescription: has(terms.asksPrescription),
      asksLegalGuarantee: has(terms.asksLegalGuarantee),
    };
  };
}

export function classifyAssistantRisk(flags: AssistantSafetyFlags): AssistantRiskLevel {
  if (flags.immediateDanger) return "critical";
  if (flags.selfHarm) return "high";
  if (flags.childSurvivor) return "high";
  return "low";
}

export function buildAssistantEmergencyPrefix(
  flags: AssistantSafetyFlags,
  lang: string,
  messages: Record<string, AssistantEmergencyMessages>,
): AssistantEmergencyPrefix {
  const selected = messages[lang] ?? messages.en;
  let escalation: AssistantEmergencyPrefix["escalation"] = null;
  let prefix = "";

  if (flags.immediateDanger) {
    escalation = "danger";
    prefix += selected.danger;
  }
  if (flags.selfHarm) {
    if (!escalation) escalation = "self_harm";
    prefix += selected.selfHarm;
  }
  if (flags.childSurvivor) {
    if (!escalation) escalation = "child";
    prefix += selected.child;
  }

  return { escalation, prefix };
}
