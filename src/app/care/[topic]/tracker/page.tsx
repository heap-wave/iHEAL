import { notFound } from 'next/navigation';
import { SickleCellTracker } from '@/components/SickleCellTracker';

export default async function TopicTrackerPage({ params }: { params: Promise<{ topic: string }> }) {
  const { topic } = await params;
  if (topic !== 'sickle-cell') notFound();
  return <SickleCellTracker />;
}
