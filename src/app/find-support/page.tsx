import { getProvidersMerged } from '@/lib/server-data';
import FindSupportClient from './FindSupportClient';

export default function FindSupportPage() {
  const providers = getProvidersMerged();
  return <FindSupportClient providers={providers} />;
}
