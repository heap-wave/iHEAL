import { NextResponse } from 'next/server';
import { getSession, isAdminRole } from '@/lib/auth';
import { PersistenceUnavailableError, persistenceAvailable, saveProvider } from '@/lib/server-data';
import type { ProviderRow } from '@/lib/types';

export async function POST(request: Request) {
  if (!persistenceAvailable()) {
    return NextResponse.json(
      { success: false, message: 'Shared publishing is unavailable in this deployment. Changes are saved on this device only.' },
      { status: 503 },
    );
  }

  const session = await getSession();
  if (!session || !isAdminRole(session.role)) {
    return NextResponse.json({ success: false, message: 'Your admin session has expired. Sign in again.' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, message: 'Invalid provider payload.' }, { status: 400 });
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ success: false, message: 'Invalid provider payload.' }, { status: 400 });
  }

  try {
    const row = saveProvider(body as ProviderRow);
    return NextResponse.json({ success: true, data: { row } });
  } catch (error) {
    if (error instanceof PersistenceUnavailableError) {
      return NextResponse.json(
        { success: false, message: 'Shared publishing is unavailable in this deployment.' },
        { status: 503 },
      );
    }
    const message = error instanceof Error ? error.message : 'Could not save this provider.';
    return NextResponse.json({ success: false, message }, { status: 400 });
  }
}
