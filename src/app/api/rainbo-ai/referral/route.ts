import { NextResponse } from "next/server";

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
  return String(v ?? "").trim().slice(0, max);
}

export async function POST(request: Request) {
  let body: ReferralPayload;
  try { body = (await request.json()) as ReferralPayload; } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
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

  // Foundation endpoint: validates and returns a referral handover package.
  // DB persistence is handled by existing iHEAL referral flows / Supabase integration when configured.
  const reference = `RBO-${Date.now().toString().slice(-8)}`;
  return NextResponse.json({
    ok: true,
    reference,
    status: "pending_consent_verified",
    message: "Referral request recorded for handover. A verified provider should confirm availability before action.",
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
