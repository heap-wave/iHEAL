import { NextResponse } from 'next/server';
import { audit, getSession, isAdminRole } from '@/lib/auth';
import {
  AiPersistenceUnavailableError,
  deleteAiKbDocument,
  listAiKbChunks,
  listAiKbDocuments,
  listAiSources,
  saveAiKbDocument,
  setAiKbDocumentVerification,
  type AiKbDocumentInput,
  type AiVerificationStatus,
} from '@/lib/ai-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function verification(value: unknown): AiVerificationStatus {
  return value === 'verified' || value === 'unverified' || value === 'needs_review' ? value : 'needs_review';
}

async function authorizedName(): Promise<string | null> {
  const session = await getSession();
  if (!session || !isAdminRole(session.role)) return null;
  return session.name || session.email;
}

function failure(error: unknown) {
  if (error instanceof AiPersistenceUnavailableError) {
    return NextResponse.json({ success: false, message: error.message }, { status: 503 });
  }
  const message = error instanceof Error ? error.message : 'Could not update the AI knowledge base.';
  return NextResponse.json({ success: false, message }, { status: 400 });
}

async function readBody(request: Request): Promise<Record<string, unknown>> {
  const body = await request.json();
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('Invalid knowledge-base payload.');
  return body as Record<string, unknown>;
}

export async function GET() {
  const actor = await authorizedName();
  if (!actor) return NextResponse.json({ success: false, message: 'Admin session required.' }, { status: 401 });
  try {
    return NextResponse.json({
      success: true,
      sources: listAiSources(),
      documents: listAiKbDocuments(),
      chunks: listAiKbChunks(),
    });
  } catch (error) {
    return failure(error);
  }
}

export async function POST(request: Request) {
  const actor = await authorizedName();
  if (!actor) return NextResponse.json({ success: false, message: 'Admin session required.' }, { status: 401 });
  try {
    const body = await readBody(request);
    const input: AiKbDocumentInput = {
      id: typeof body.id === 'string' ? body.id : undefined,
      title: String(body.title ?? '').trim(),
      body: String(body.body ?? '').trim(),
      sourceId: typeof body.sourceId === 'string' && body.sourceId ? body.sourceId : null,
      status: body.status === 'published' ? 'published' : 'draft',
      verificationStatus: verification(body.verificationStatus),
      reviewer: typeof body.reviewer === 'string' && body.reviewer ? body.reviewer : null,
      reviewDate: typeof body.reviewDate === 'string' && body.reviewDate ? body.reviewDate : null,
    };
    const document = saveAiKbDocument(input);
    audit(actor, 'ai_kb_save', document.id, `Saved AI knowledge document "${document.title}".`);
    return NextResponse.json({ success: true, document });
  } catch (error) {
    return failure(error);
  }
}

export async function PATCH(request: Request) {
  const actor = await authorizedName();
  if (!actor) return NextResponse.json({ success: false, message: 'Admin session required.' }, { status: 401 });
  try {
    const body = await readBody(request);
    const id = String(body.id ?? '').trim();
    if (!id) throw new Error('Knowledge document id is required.');
    const reviewer = typeof body.reviewer === 'string' && body.reviewer ? body.reviewer.slice(0, 120) : actor;
    const reviewDate = typeof body.reviewDate === 'string' && body.reviewDate ? body.reviewDate : new Date().toISOString().slice(0, 10);
    const document = setAiKbDocumentVerification(id, verification(body.verificationStatus), reviewer, reviewDate);
    audit(actor, 'ai_kb_verify', document.id, `Marked AI knowledge document "${document.title}" as ${document.verificationStatus}.`);
    return NextResponse.json({ success: true, document });
  } catch (error) {
    return failure(error);
  }
}

export async function DELETE(request: Request) {
  const actor = await authorizedName();
  if (!actor) return NextResponse.json({ success: false, message: 'Admin session required.' }, { status: 401 });
  try {
    const id = new URL(request.url).searchParams.get('id')?.trim() || '';
    if (!id) throw new Error('Knowledge document id is required.');
    const deleted = deleteAiKbDocument(id);
    audit(actor, 'ai_kb_delete', id, deleted ? 'Deleted AI knowledge document.' : 'Attempted to delete a missing AI knowledge document.');
    return NextResponse.json({ success: true, deleted });
  } catch (error) {
    return failure(error);
  }
}
