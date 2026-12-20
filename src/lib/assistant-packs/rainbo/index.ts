import { generateAssistantReply, type AssistantContext, type AssistantReply } from "@/lib/assistant-core";
import { RAINBO_PACK } from "./config";

export * from "./config";
export * from "./knowledge-provider";

export function generateRainboAssistantReply(context: AssistantContext): AssistantReply {
  return generateAssistantReply(RAINBO_PACK, context);
}
