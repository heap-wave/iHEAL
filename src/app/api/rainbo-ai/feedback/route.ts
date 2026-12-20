import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: any;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const rating = Number(body?.rating);
  const helpful = typeof body?.helpful === 'boolean' ? body.helpful : null;
  const comment = String(body?.comment ?? '').trim().slice(0, 500);
  if (!Number.isFinite(rating) && helpful === null && !comment) {
    return NextResponse.json({ error: "Feedback is empty." }, { status: 400 });
  }
  // Foundation: accept feedback payload; DB persistence can be enabled with ai_feedback table + service role.
  return NextResponse.json({ ok: true, received: true, stored: false, message: "Feedback received. Enable AI DB persistence to store it." });
}
