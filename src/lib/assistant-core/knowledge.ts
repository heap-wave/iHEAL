import type { AssistantKnowledgeResult } from "./types";

export function emptyAssistantKnowledgeResult(
  unknown: string,
  sourceId?: string,
): AssistantKnowledgeResult {
  return {
    answer: "",
    citations: sourceId
      ? [{ id: sourceId, label: sourceId, sourceId, verificationStatus: "needs_review" }]
      : [],
    matchedIds: [],
    verifiedFacts: [],
    unknowns: unknown ? [unknown] : [],
    confidence: "low",
  };
}
