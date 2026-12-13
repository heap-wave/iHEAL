import { getProvidersMerged } from '@/lib/server-data';
import FindSupportClient from './FindSupportClient';

export const dynamic = 'force-dynamic';

export default function FindSupportPage() {
  const providers = getProvidersMerged();
  return <FindSupportClient providers={providers} />;
}
