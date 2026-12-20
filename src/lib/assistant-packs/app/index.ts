import { generateAssistantReply, type AssistantContext, type AssistantReply } from "@/lib/assistant-core";
import { APP_ASSISTANT_PACK } from "./config";

export * from "./config";
export * from "./knowledge";

export function generateAppAssistantReply(context: AssistantContext): AssistantReply {
  return generateAssistantReply(APP_ASSISTANT_PACK, context);
}
