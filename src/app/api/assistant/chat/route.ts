import { NextResponse } from "next/server";
import type { AssistantContext, AssistantEscalation } from "@/lib/assistant-core";
import { APP_ASSISTANT_PACK, generateAppAssistantReply } from "@/lib/assistant-packs/app";
import { getClientIp, isSameOrigin, rateLimit, sanitizeText } from "@/lib/security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_MESSAGE_LENGTH = 1000;
const MAX_REQUESTS_PER_WINDOW = 20;
const WINDOW_MS = 10 * 60 * 1000;

type ChatResponse = {
  text: string;
  options: string[];
  sources: string[];
  verifiedFacts: string[];
  unknowns: string[];
  escalation: AssistantEscalation;
  showConsent?: boolean;
  confidence?: "high" | "medium" | "low";
  riskLevel?: "critical" | "high" | "moderate" | "low";
  citations?: string[];
  assistant: {
    id: string;
    name: string;
    knowledge: string;
  };
  safety: {
    flags: ReturnType<typeof APP_ASSISTANT_PACK.safety.detectIntentFlags>;
    emergency: {
      immediateDanger: boolean;
      selfHarm: boolean;
      childSurvivor: boolean;
      emergencyNumbers: string[];
      sgbvHotline: string;
    };
  };
};

// rate limiting handled by shared security helper

function parseChatRequest(body: unknown): AssistantContext | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const value = body as Record<string, unknown>;
  const message = typeof value.message === "string" ? sanitizeText(value.message, MAX_MESSAGE_LENGTH) : "";
  if (message.length < 1 || message.length > MAX_MESSAGE_LENGTH) return null;

  const context: AssistantContext = { message };

  if (value.district !== undefined && value.district !== null) {
    if (typeof value.district !== "string") return null;
    const trimmed = value.district.trim();
    if (trimmed.length > 100) return null;
    context.district = trimmed;
  }

  if (value.lang !== undefined && value.lang !== null) {
    if (typeof value.lang !== "string" || !APP_ASSISTANT_PACK.languages.includes(value.lang)) return null;
    context.lang = value.lang;
  }

  if (value.consentGranted !== undefined) {
    if (typeof value.consentGranted !== "boolean") return null;
    context.consentGranted = value.consentGranted;
  }

  if (value.showIntake !== undefined) {
    if (typeof value.showIntake !== "boolean") return null;
    context.showIntake = value.showIntake;
  }

  if (value.intake !== undefined) {
    if (!value.intake || typeof value.intake !== "object" || Array.isArray(value.intake)) return null;
    const intake = value.intake as Record<string, unknown>;
    if (typeof intake.district !== "string" || typeof intake.need !== "string" || typeof intake.contact !== "string") return null;
    context.intake = {
      district: intake.district,
      need: intake.need,
      contact: intake.contact,
    };
  }

  return context;
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const ip = getClientIp(request);
  const limit = rateLimit(`assistant-chat:${ip}`, MAX_REQUESTS_PER_WINDOW, WINDOW_MS, WINDOW_MS);
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many chat requests. Please wait a few minutes." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = parseChatRequest(body);
  if (!parsed) {
    return NextResponse.json({ error: "A valid message of 1–1000 characters is required." }, { status: 400 });
  }

  const reply = generateAppAssistantReply(parsed);
  const flags = APP_ASSISTANT_PACK.safety.detectIntentFlags(parsed.message);

  const response: ChatResponse = {
    ...reply,
    assistant: {
      id: APP_ASSISTANT_PACK.id,
      name: APP_ASSISTANT_PACK.name,
      knowledge: APP_ASSISTANT_PACK.knowledge.id,
    },
    safety: {
      flags,
      emergency: {
        immediateDanger: flags.immediateDanger,
        selfHarm: flags.selfHarm,
        childSurvivor: flags.childSurvivor,
        emergencyNumbers: ["999", "112"],
        sgbvHotline: "116",
      },
    },
  };

  return NextResponse.json(response);
}
