import { NextResponse } from "next/server";
import { createAiReferral } from "@/lib/ai-store";
import { getClientIp, isSameOrigin, rateLimit, sanitizeText } from "@/lib/security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ReferralPayload = {
  name?: string;
  phone?: string;
  district?: string;
  service?: string;
  providerName?: string;
  notes?: string;
  consent?: boolean;
  preferredContact?: string;
};

function clean(v: unknown, max = 200) {
  return sanitizeText(v, max);
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const ip = getClientIp(request);
  const limit = rateLimit(`referral:${ip}`, 10, 10 * 60 * 1000, 15 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many requests. Please wait before trying again." }, { status: 429 });
  }

  let body: ReferralPayload;
  try { body = (await request.json()) as ReferralPayload; } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const consent = body.consent === true;
  const service = clean(body.service, 120);
  const district = clean(body.district, 80);
  const preferredContact = clean(body.preferredContact || "Phone call", 40);
  const contactValue = clean(body.phone, 60);
  const providerName = clean(body.providerName, 120);
  const notes = clean(body.notes, 1000);
  const name = clean(body.name, 120) || "Anonymous";

  if (!consent) {
    return NextResponse.json({ error: "Consent is required before sharing referral details." }, { status: 400 });
  }
  if (!service) return NextResponse.json({ error: "Service is required." }, { status: 400 });
  if (!contactValue) return NextResponse.json({ error: "A contact phone/handle is required." }, { status: 400 });
  if (contactValue.length < 5) return NextResponse.json({ error: "A valid contact is required." }, { status: 400 });

  const reference = `RBO-${Date.now().toString().slice(-8)}`;
  let stored = false;
  try {
    stored = createAiReferral({
      reference,
      consent,
      district: district || null,
      service,
      preferredContact,
      contactValue,
      providerName: providerName || null,
    });
  } catch {
    stored = false;
  }

  return NextResponse.json({
    ok: true,
    reference,
    stored,
    status: "pending_consent_verified",
    message: stored
      ? "Referral request recorded for handover. A verified provider should confirm availability before action."
      : "Referral request validated. Shared persistence is unavailable, so no handover record was stored.",
    referral: {
      reference,
      user_name: name,
      service,
      district: district || null,
      provider_id: null,
      provider_name: providerName || null,
      status: "pending",
      preferred_contact: preferredContact,
      contact_value: contactValue,
      notes: notes || null,
      consent: 1,
    },
    safety: {
      consentCaptured: true,
      shareMinimumData: true,
      nextStep: "Confirm provider availability using verified channels before sharing further details.",
    },
  });
}
