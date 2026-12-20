import { Suspense } from 'react';
import { getProvidersMerged } from '@/lib/server-data';
import FindSupportClient from './FindSupportClient';

export default function FindSupportPage() {
  const providers = getProvidersMerged();
  return (
    <Suspense fallback="Loading…">
      <FindSupportClient providers={providers} />
    </Suspense>
  );
}
