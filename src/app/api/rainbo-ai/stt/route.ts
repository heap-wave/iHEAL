import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getClientIp, isSameOrigin, rateLimit } from "@/lib/security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_AUDIO_BYTES = 4 * 1024 * 1024;
const ALLOWED_AUDIO_TYPES = new Set(['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg', 'audio/wav', 'audio/x-wav', 'audio/webm;codecs=opus']);

type WorkersAiResult = { text?: string };

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const ip = getClientIp(request);
  const limit = rateLimit(`stt:${ip}`, 20, 10 * 60 * 1000, 10 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many requests. Please wait before trying again." }, { status: 429 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid voice upload." }, { status: 400 });
  }

  const audio = form.get("audio");
  if (!(audio instanceof File)) {
    return NextResponse.json({ error: "No audio file was supplied." }, { status: 400 });
  }
  if (audio.size === 0) {
    return NextResponse.json({ error: "The voice clip is empty." }, { status: 400 });
  }
  if (audio.size > MAX_AUDIO_BYTES) {
    return NextResponse.json({ error: "Voice clip is too long. Please try a shorter message." }, { status: 413 });
  }
  const type = (audio.type || '').toLowerCase();
  if (type && !Array.from(ALLOWED_AUDIO_TYPES).some((t) => type === t || type.startsWith('audio/webm') || type.startsWith('audio/ogg') || type.startsWith('audio/mp4') || type.startsWith('audio/wav') || type.startsWith('audio/mpeg') || type.startsWith('audio/x-wav'))) {
    return NextResponse.json({ error: "Unsupported audio format." }, { status: 415 });
  }

  let ai: { run: (model: string, input: { audio: number[] }) => Promise<WorkersAiResult> } | undefined;
  try {
    const context = await getCloudflareContext({ async: true });
    ai = (context.env as any)?.AI;
  } catch {
    ai = undefined;
  }

  if (!ai) {
    return NextResponse.json(
      { error: "Server transcription is not configured. Browser voice input is still available where supported." },
      { status: 503 },
    );
  }

  try {
    const bytes = new Uint8Array(await audio.arrayBuffer());
    const result = await ai.run("@cf/openai/whisper", { audio: [...bytes] });
    const text = String(result?.text || "").trim();
    if (!text) return NextResponse.json({ error: "No speech detected. Please try again." }, { status: 422 });
    return NextResponse.json({ text });
  } catch {
    return NextResponse.json({ error: "Server transcription failed. Please try again." }, { status: 502 });
  }
}
