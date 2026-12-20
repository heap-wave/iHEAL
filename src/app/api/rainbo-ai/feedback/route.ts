import { NextResponse } from "next/server";
import { createAiFeedback } from "@/lib/ai-store";
import { getClientIp, isSameOrigin, rateLimit, sanitizeText } from "@/lib/security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const ip = getClientIp(request);
  const limit = rateLimit(`feedback:${ip}`, 30, 10 * 60 * 1000, 10 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many requests. Please wait before trying again." }, { status: 429 });
  }

  let body: any;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const ratingRaw = body?.rating;
  const rating = typeof ratingRaw === 'number' && Number.isFinite(ratingRaw) ? Math.max(1, Math.min(5, Math.round(ratingRaw))) : null;
  const helpful = typeof body?.helpful === 'boolean' ? body.helpful : null;
  const comment = sanitizeText(body?.comment, 500);
  if (rating === null && helpful === null && !comment) {
    return NextResponse.json({ error: "Feedback is empty." }, { status: 400 });
  }
  let stored = false;
  try {
    stored = createAiFeedback({
      rating,
      helpful,
      comment: comment || null,
      assistantId: typeof body?.assistantId === 'string' ? sanitizeText(body.assistantId, 80) : null,
    });
  } catch {
    stored = false;
  }

  return NextResponse.json({
    ok: true,
    received: true,
    stored,
    message: stored ? "Feedback received and stored." : "Feedback received. Shared persistence is unavailable, so it was not stored.",
  });
}
