import { getContentMerged } from '@/lib/server-data';
import { CareClient } from './CareClient';

export const dynamic = 'force-dynamic';

export default function CarePage() {
  const articles = getContentMerged({ module: 'CARE_WELLNESS', status: 'published' });
  return <CareClient articles={articles} />;
}
