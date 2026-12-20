import { getDashboardStats } from '@/lib/data';
import { todayISO } from '@/lib/utils';
import { CycleClient } from './CycleClient';

export const dynamic = 'force-dynamic';

export default async function CyclePage() {
  const today = todayISO();
  const stats = getDashboardStats();
  return <CycleClient today={today} />;
}