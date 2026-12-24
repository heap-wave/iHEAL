import {
  buildAssistantEmergencyPrefix,
  classifyAssistantRisk,
  type AssistantContext,
  type AssistantEscalation,
  type AssistantReply,
  type AssistantRiskLevel,
  type AssistantSafetyFlags,
} from "@/lib/assistant-core";
import {
  RAINBO_EMERGENCY_MESSAGES,
  generateRainboAssistantReply,
} from "@/lib/assistant-packs/rainbo";
import type { RainboLang } from "./copy";

export type RainboEscalation = AssistantEscalation;

export type RainboReply = AssistantReply;

export type RainboRiskLevel = AssistantRiskLevel;

export function classifyRisk(flags: AssistantSafetyFlags): RainboRiskLevel {
  return classifyAssistantRisk(flags);
}

export function buildRainboEmergencyPrefix(
  flags: AssistantSafetyFlags,
  lang: RainboLang,
): { escalation: RainboEscalation; prefix: string } {
  return buildAssistantEmergencyPrefix(flags, lang, RAINBO_EMERGENCY_MESSAGES);
}

export type RainboConversationContext = Omit<AssistantContext, "lang"> & {
  lang?: RainboLang;
};

export function generateRainboReply(context: RainboConversationContext): RainboReply {
  return generateRainboAssistantReply(context);
}
