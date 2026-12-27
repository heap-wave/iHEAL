'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, Scale, Landmark, BookOpen, Search } from 'lucide-react';
import { PhoneShell } from '@/components/PhoneShell';
import { ScreenHeader } from '@/components/ScreenHeader';
import { BottomNav } from '@/components/BottomNav';
import { getContent } from '@/lib/data';
import { cn } from '@/lib/utils';
import { MODULE_LABEL } from '@/lib/types';

const RIGHTS_TOPICS = [
  { title: 'Women\'s Rights', slug: 'womens-rights', categories: ["Women's Rights", 'Women Rights'], icon: Landmark, tone: '#7b4bc9', bg: '#eee7fb' },
  { title: 'Protection from Violence', slug: 'protection-from-violence', categories: ['Protection', 'Protection from Violence'], icon: ShieldCheck, tone: '#f0a32a', bg: '#fdf1da' },
  { title: 'Legal Assistance', slug: 'legal-assistance', categories: ['Legal Assistance', 'Legal Aid'], icon: Scale, tone: '#3b82f6', bg: '#e3effd' },
  { title: 'Your Choices', slug: 'your-choices', categories: ['Your Choices', 'Choices'], icon: BookOpen, tone: '#e93b74', bg: '#fde7ef' },
];

export default function RightsPage() {
  const [activeTopic, setActiveTopic] = useState<string | null>(null);

  const allContent = useMemo(
    () => getContent({ module: 'RIGHTS_LEGAL', status: 'published', limit: 100 }),
    [],
  );

  const activeService = RIGHTS_TOPICS.find((topic) => topic.slug === activeTopic);

  const visibleContent = useMemo(() => {
    if (!activeService) return allContent;
    return allContent.filter((item) =>
      activeService.categories.some((category) => item.category.toLowerCase().includes(category.toLowerCase())),
    );
  }, [activeService, allContent]);

  return (
    <PhoneShell statusTone="dark">
      <ScreenHeader
        title="Rights & Legal Help"
        backHref="/home"
        right={
          <Link href="/rights/search" className="icon-btn" aria-label="Search rights">
            <Search size={19} />
          </Link>
        }
      />
      <div className="app-scroll bg-white">
        <div className="px-4 pb-6 pt-4">
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-3">
              <h2 className="text-[15px] font-bold tracking-tight text-ink-900">
                {MODULE_LABEL['RIGHTS_LEGAL']}
              </h2>
              <Link
                href="/rights/search"
                className="icon-btn text-ink-600 hover:bg-[#f4f1fb] rounded-lg p-1.5"
                aria-label="Search rights"
              >
                <Search size={16} />
              </Link>
            </div>

            <div className="mb-2.5 flex items-center justify-between gap-3">
              <h3 className="text-[12px] font-bold tracking-tight text-ink-900">Services</h3>
              {activeService && (
                <button
                  type="button"
                  className="text-[10px] font-semibold text-brand-700"
                  onClick={() => setActiveTopic(null)}
                >
                  Show all
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
              {RIGHTS_TOPICS.map((topic) => {
                const Icon = topic.icon;
                const selected = activeTopic === topic.slug;
                return (
                  <button
                    key={topic.slug}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setActiveTopic(selected ? null : topic.slug)}
                    className={cn(
                      'min-w-0 rounded-2xl border px-3 py-3 text-left transition-colors',
                      selected
                        ? 'border-brand-300 bg-[#faf8ff] shadow-[0_6px_18px_-12px_rgba(60,31,142,0.55)]'
                        : 'border-[#ece8f5] bg-white hover:bg-[#faf8ff]',
                    )}
                  >
                    <span
                      className="flex h-9 w-9 items-center justify-center rounded-xl"
                      style={{ background: topic.bg, color: topic.tone }}
                    >
                      <Icon size={18} />
                    </span>
                    <span className="mt-2 block break-words text-[11px] font-semibold leading-snug text-ink-900">
                      {topic.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="text-[13px] font-bold tracking-tight text-ink-900">
              {activeService ? `${activeService.title} articles` : 'Rights & legal articles'}
            </h3>
            <span className="text-[10px] font-semibold text-ink-500">{visibleContent.length}</span>
          </div>

          <div>
            {visibleContent.length > 0 ? (
              visibleContent.map((article) => (
                <div
                  key={article.id}
                  className="card card-press rounded-xl px-4 py-4 transition-transform hover:transform-y-[-1px] mb-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-brand-50 flex items-center justify-center">
                      <Scale size={18} className="text-brand-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-[13px] font-semibold text-ink-900 line-clamp-1">
                        <Link
                          href={`/article/${article.slug}`}
                          className="hover:text-brand-700 transition-colors"
                        >
                          {article.title}
                        </Link>
                      </h3>
                      <p className="text-[10px] text-ink-500 line-clamp-1 mt-0.5">
                        {article.excerpt}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="rounded-xl bg-[#faf8ff] px-4 py-5 text-center text-[11px] leading-relaxed text-ink-500">
                No articles in this service yet. Choose another service or show all rights articles.
              </p>
            )}
          </div>

        </div>
      </div>

      <BottomNav />
    </PhoneShell>
  );
}
