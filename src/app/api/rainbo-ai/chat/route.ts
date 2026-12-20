import { NextResponse } from "next/server";
import { generateRainboReply } from "@/lib/rainbo-ai/engine";
import { detectIntentFlags } from "@/lib/rainbo-ai/knowledge";
import { findDistrictInText } from "@/lib/rainbo-ai/copy";
import type { RainboEscalation } from "@/lib/rainbo-ai/engine";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_MESSAGE_LENGTH = 1000;
const MAX_REQUESTS_PER_WINDOW = 30;
const WINDOW_MS = 10 * 60 * 1000;

type RainboConversationContext = {
  message: string;
  district?: string | null;
  lang?: "en" | "krio";
  consentGranted?: boolean;
  showIntake?: boolean;
  intake?: {
    district: string;
    need: string;
    contact: string;
  };
};

type ChatResponse = {
  text: string;
  options: string[];
  sources: string[];
  verifiedFacts: string[];
  unknowns: string[];
  escalation: RainboEscalation;
  showConsent?: boolean;
  confidence?: "high" | "medium" | "low";
  riskLevel?: "critical" | "high" | "moderate" | "low";
  citations?: string[];
  safety?: {
    flags: ReturnType<typeof detectIntentFlags>;
    emergency: {
      immediateDanger: boolean;
      selfHarm: boolean;
      childSurvivor: boolean;
      emergencyNumbers: string[];
      sgbvHotline: string;
    };
  };
};

const attempts = new Map<string, { count: number; reset: number }>();

function isRateLimited(key: string) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.reset < now) {
    attempts.set(key, { count: 1, reset: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_REQUESTS_PER_WINDOW;
}

function parseChatRequest(body: unknown): RainboConversationContext | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const value = body as Record<string, unknown>;
  const message = typeof value.message === "string" ? value.message.trim() : "";
  if (message.length < 1 || message.length > MAX_MESSAGE_LENGTH) return null;

  const context: RainboConversationContext = {
    message,
    district: null,
  };

  if (value.district !== undefined && value.district !== null) {
    if (typeof value.district !== "string") return null;
    const trimmed = value.district.trim();
    if (trimmed.length > 100) return null;
    context.district = findDistrictInText(trimmed);
  }

  if (value.lang !== undefined && value.lang !== null) {
    if (value.lang !== "en" && value.lang !== "krio") return null;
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
  const ip = request.headers.get("x-forwarded-for") ?? "local";
  const clientKey = ip.split(",")[0]?.trim() || "local";
  if (isRateLimited(clientKey)) {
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

  const district = parsed.district ?? findDistrictInText(parsed.message);
  const reply = generateRainboReply({
    message: parsed.message,
    district,
    lang: parsed.lang,
    consentGranted: parsed.consentGranted,
    showIntake: parsed.showIntake,
    intake: parsed.intake,
  });

  const flags = detectIntentFlags(parsed.message);
  const safety = {
    flags,
    emergency: {
      immediateDanger: flags.immediateDanger,
      selfHarm: flags.selfHarm,
      childSurvivor: flags.childSurvivor,
      emergencyNumbers: ["999", "112"],
      sgbvHotline: "116",
    },
  };

  const response: ChatResponse = {
    ...reply,
    safety,
  };

  return NextResponse.json(response);
}
