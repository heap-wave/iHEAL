'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  Baby,
  CalendarHeart,
  ChevronRight,
  Dna,
  Droplet,
  HeartPulse,
  Search,
  X,
} from 'lucide-react';
import { PhoneShell } from '@/components/PhoneShell';
import { ScreenHeader } from '@/components/ScreenHeader';
import { BottomNav } from '@/components/BottomNav';
import { Accordion, Segmented } from '@/components/ui';
import type { ContentRow } from '@/lib/types';

const TOPICS = [
  {
    title: 'Menstrual Health',
    subtitle: 'Tips and resources',
    category: 'Menstrual Health',
    href: '/care/menstrual-health',
    icon: Droplet,
    tone: '#e93b74',
    bg: '#fde7ef',
  },
  {
    title: 'Reproductive Health',
    subtitle: 'Know your options',
    category: 'Reproductive Health',
    href: '/care/reproductive-health',
    icon: HeartPulse,
    tone: '#3b82f6',
    bg: '#e3effd',
  },
  {
    title: 'Family Planning',
    subtitle: 'Plan your future',
    category: 'Family Planning',
    href: '/care/family-planning',
    icon: CalendarHeart,
    tone: '#e0961f',
    bg: '#fdf1da',
  },
  {
    title: 'Uterine Health',
    subtitle: 'Understand your womb',
    category: 'Uterine Health',
    href: '/care/uterine-health',
    icon: Activity,
    tone: '#b84bd3',
    bg: '#f7e6fb',
  },
  {
    title: 'Maternal Health',
    subtitle: 'Healthy mothers, healthy babies',
    category: 'Maternal Health',
    href: '/care/maternal-health',
    icon: Baby,
    tone: '#7b4bc9',
    bg: '#eee7fb',
  },
  {
    title: 'Sickle Cell',
    subtitle: 'Living well with sickle cell',
    category: 'Sickle Cell',
    href: '/care/sickle-cell',
    icon: Dna,
    tone: '#c62857',
    bg: '#fdecef',
  },
];

const FAQS = [
  {
    question: 'How long is a normal menstrual cycle?',
    answer:
      'Most cycles last between 21 and 35 days. Yours may vary from month to month. If your cycle is consistently very short, very long or has changed suddenly, speak to a health worker.',
  },
  {
    question: 'Is it safe to use a menstrual cup?',
    answer:
      'Yes, when cleaned and used correctly. Wash your hands before and after, follow the manufacturer’s cleaning instructions, and empty it every 8–12 hours. If it causes pain, stop and speak to a health worker.',
  },
  {
    question: 'Can I get pregnant during my period?',
    answer:
      'It is possible, especially if your cycle is short or your period is long. No method is 100% effective except abstinence. Condoms also protect against many infections.',
  },
  {
    question: 'When should I see a health worker?',
    answer:
      'Seek care for very heavy bleeding, severe pain, bleeding between periods, a missed period (if not pregnant), fever, or any symptom that worries you. You can ask for a female health worker where available.',
  },
  {
    question: 'Is the Cycle Tracker private?',
    answer:
      'Your cycle records are stored on your device, not shared with administrators or used for advertising. You can delete them at any time in the Cycle Tracker or in More → Privacy & safety.',
  },
];

export function CareClient({ articles }: { articles: ContentRow[] }) {
  const [tab, setTab] = useState<'info' | 'faqs'>('info');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return articles.filter(
      (article) =>
        article.title.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q),
    );
  }, [articles, query]);

  return (
    <PhoneShell statusTone="dark">
      <ScreenHeader
        title="Care & Wellness"
        backHref="/home"
        right={
          <button
            type="button"
            className="icon-btn"
            aria-label={searchOpen ? 'Close search' : 'Search health information'}
            onClick={() => {
              setSearchOpen((value) => !value);
              setQuery('');
            }}
          >
            {searchOpen ? <X size={19} /> : <Search size={19} />}
          </button>
        }
      />

      <div className="app-scroll bg-[#f7f6fd]">
        <div className="mx-auto max-w-[1100px] px-4 pb-6 pt-4 sm:px-8 sm:pt-6">
          {searchOpen && (
            <div className="mb-3.5">
              <input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search health topics…"
                className="input h-[42px] bg-white"
                aria-label="Search health topics"
              />
            </div>
          )}

          <Segmented
            value={tab}
            onChange={setTab}
            options={[
              { value: 'info', label: 'Health Info' },
              { value: 'faqs', label: 'FAQs' },
            ]}
          />

          {tab === 'info' && (
            <div className="mt-4">
              {query.trim() ? (
                <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3">
                  <p className="text-[10.5px] text-ink-500">
                    {results.length} result{results.length === 1 ? '' : 's'} for “{query}”
                  </p>
                  {results.map((article) => (
                    <Link
                      key={article.id}
                      href={`/article/${article.slug}`}
                      className="card card-press flex items-center gap-3.5 p-4"
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                        <Droplet size={17} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[12.5px] font-semibold text-ink-900">{article.title}</span>
                        <span className="mt-0.5 block truncate text-[10px] text-ink-500">{article.excerpt}</span>
                      </span>
                      <ChevronRight size={15} className="text-ink-500" />
                    </Link>
                  ))}
                  {results.length === 0 && (
                    <div className="card p-6 text-center text-[11.5px] text-ink-500">
                      No articles matched. Try “period”, “pregnancy” or “family planning”.
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3">
                  {TOPICS.map((topic) => {
                    const Icon = topic.icon;
                    const count = articles.filter((a) => a.category === topic.category).length;
                    return (
                      <Link key={topic.href} href={topic.href} className="card card-press flex items-center gap-4 px-4 py-4">
                        <span
                          className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full"
                          style={{ background: topic.bg, color: topic.tone }}
                        >
                          <Icon size={21} strokeWidth={2} fill={topic.title === 'Menstrual Health' ? topic.tone : 'none'} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13px] font-semibold leading-tight text-ink-900">{topic.title}</span>
                          <span className="mt-0.5 block text-[10.5px] leading-snug text-ink-500">{topic.subtitle}</span>
                          {count > 0 && (
                            <span className="mt-1 block text-[9px] font-medium text-brand-600">
                              {count} article{count === 1 ? '' : 's'}
                            </span>
                          )}
                        </span>
                        <ChevronRight size={17} className="shrink-0 text-[#b3adc7]" />
                      </Link>
                    );
                  })}
                </div>
              )}

              <Link
                href="/find-support?category=Healthcare"
                className="mt-3 flex items-center justify-between rounded-[16px] border border-[#dce9fb] bg-[#eef5fe] px-4 py-3.5"
              >
                <span>
                  <span className="block text-[11.5px] font-semibold text-ink-900">Need to see a health worker?</span>
                  <span className="mt-0.5 block text-[9.5px] text-ink-500">Find verified clinics near you.</span>
                </span>
                <ChevronRight size={16} className="text-[#3b82f6]" />
              </Link>
            </div>
          )}

          {tab === 'faqs' && (
            <div className="mt-4">
              <Accordion items={FAQS} />
              <p className="mt-4 px-2 text-center text-[9px] leading-relaxed text-ink-500">
                Health information is educational and does not replace advice from a qualified health worker.
              </p>
            </div>
          )}
        </div>
      </div>

      <BottomNav />
    </PhoneShell>
  );
}
