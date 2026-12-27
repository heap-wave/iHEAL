'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Baby,
  CalendarHeart,
  Dna,
  HeartPulse,
  MapPin,
  Scale,
  Search,
} from 'lucide-react';
import { PhoneShell } from '@/components/PhoneShell';
import { ScreenHeader } from '@/components/ScreenHeader';
import { BottomNav } from '@/components/BottomNav';
import { Segmented } from '@/components/ui';
import { getContent } from '@/lib/data';
import { LearnSearchPanel } from '@/components/LearnSearchPanel';

export default function LearnPage() {
  const [tab, setTab] = useState<'care' | 'rights' | 'wellness'>('care');

  const careContent = useMemo(
    () => getContent({ module: 'CARE_WELLNESS', status: 'published', limit: 50 }),
    [],
  );

  const rightsContent = useMemo(
    () => getContent({ module: 'RIGHTS_LEGAL', status: 'published', limit: 50 }),
    [],
  );

  const wellnessModules = useMemo(
    () =>
      [
        {
          key: 'Menstrual Health',
          slug: 'menstrual-health',
          title: 'Menstrual Health Tips',
        },
        {
          key: 'Reproductive Health',
          slug: 'reproductive-health',
          title: 'Reproductive Health: Know Your Options',
        },
        {
          key: 'Family Planning',
          slug: 'family-planning',
          title: 'Family Planning Guide',
        },
        {
          key: 'Maternal Health',
          slug: 'maternal-health',
          title: 'Maternal Health: Healthy Mothers, Healthy Babies',
        },
        {
          key: 'Sickle Cell',
          slug: 'sickle-cell',
          title: 'Sickle Cell: Living Well and Managing Crises',
        },
      ],
    [],
  );

  return (
    <PhoneShell statusTone="dark">
      <ScreenHeader
        title="Learn"
        backHref="/home"
        right={
          <Link href="/learn/search" className="icon-btn" aria-label="Search learn content">
            <Search size={19} />
          </Link>
        }
      />
      <div className="app-scroll bg-white">
        <div className="px-4 pb-6 pt-4">
          <div className="mb-4">
            <Segmented
              value={tab}
              onChange={setTab}
              options={[
                { value: 'care' as const, label: 'Care & Health' },
                { value: 'rights' as const, label: 'Rights & Legal' },
                { value: 'wellness' as const, label: 'Wellness Guides' },
              ]}
            />
            <LearnSearchPanel />
          </div>

          <div>
            <CareTab content={careContent} />
            <RightsTab content={rightsContent} />
            <WellnessTab modules={wellnessModules} />
          </div>
        </div>
      </div>

      <BottomNav />
    </PhoneShell>
  );
}

function CareTab({ content }: { content: any[] }) {
  if (content.length === 0) {
    return <p className="mt-4 text-center text-ink-500">No care articles found.</p>;
  }
  return (
    <div>
      {content.map((article) => (
        <div
          key={article.id}
          className="card card-press rounded-xl px-4 py-3 transition-transform hover:transform-y-[-1px] mb-2"
        >
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 h-8 w-8 rounded-lg bg-brand-50 flex items-center justify-center">
              <HeartPulse size={16} className="text-pink-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-[12px] font-medium text-ink-900 line-clamp-1">
                <Link
                  href={`/article/${article.slug}`}
                  className="hover:text-brand-700 transition-colors"
                >
                  {article.title}
                </Link>
              </h3>
              <p className="text-[9px] text-ink-500 line-clamp-1 mt-0.5">
                {article.excerpt}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function RightsTab({ content }: { content: any[] }) {
  if (content.length === 0) {
    return <p className="mt-4 text-center text-ink-500">No rights articles found.</p>;
  }
  return (
    <div>
      {content.map((article) => (
        <div
          key={article.id}
          className="card card-press rounded-xl px-4 py-3 transition-transform hover:transform-y-[-1px] mb-2"
        >
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 h-8 w-8 rounded-lg bg-brand-50 flex items-center justify-center">
              <Scale size={16} className="text-violet-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-[12px] font-medium text-ink-900 line-clamp-1">
                <Link
                  href={`/article/${article.slug}`}
                  className="hover:text-brand-700 transition-colors"
                >
                  {article.title}
                </Link>
              </h3>
              <p className="text-[9px] text-ink-500 line-clamp-1 mt-0.5">
                {article.excerpt}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function WellnessTab({ modules }: { modules: { key: string; slug: string; title: string }[] }) {
  if (modules.length === 0) {
    return <p className="mt-4 text-center text-ink-500">No wellness guides found.</p>;
  }
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {modules.map((module) => (
          <Link
            key={module.key}
            href={`/care/${module.slug}`}
            className="card card-press rounded-xl px-3.5 py-3.5 transition-transform hover:transform-y-[-1px]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full mb-2">
              {module.key === 'Menstrual Health' && (
                <HeartPulse size={18} className="text-pink-600" />
              )}
              {module.key === 'Reproductive Health' && (
                <MapPin size={18} className="text-blue-600" />
              )}
              {module.key === 'Family Planning' && (
                <CalendarHeart size={18} className="text-amber-600" />
              )}
              {module.key === 'Maternal Health' && (
                <Baby size={18} className="text-violet-600" />
              )}
              {module.key === 'Sickle Cell' && (
                <Dna size={18} className="text-[#c62857]" />
              )}
            </span>
            <span className="text-[11px] font-medium text-ink-900 line-clamp-1">
              {module.title}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
