'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { ProviderForm } from '@/components/ProviderForm';
import { persistProvider, replaceProviderRow, upsertProvider } from '@/lib/admin-data';
import type { ProviderRow } from '@/lib/types';

export default function AdminProviderNewPage() {
  const router = useRouter();

  async function onSaved(row: ProviderRow) {
    upsertProvider(row);
    const result = await persistProvider(row);
    if (!result.ok) throw new Error(result.message ?? 'Could not save this provider.');
    if (result.row && result.row.id !== row.id) {
      replaceProviderRow(row.id, result.row);
    }
    router.push(result.shared ? '/admin/providers' : '/admin/providers?notice=local-only');
  }

  return (
    <div className="mx-auto w-full max-w-[940px] space-y-5">
      <Link href="/admin/providers" className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-brand-700 hover:underline">
        <ArrowLeft size={14} /> Back to providers
      </Link>
      <div>
        <h1 className="text-[21px] font-bold tracking-tight text-ink-900">Add New Provider</h1>
        <p className="mt-1 text-[11px] text-ink-500">Add a verified service to the iHEAL directory.</p>
      </div>
      <ProviderForm onSaved={onSaved} />
    </div>
  );
}
