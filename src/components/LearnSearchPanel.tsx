'use client';

import { useMemo, useState, type FormEvent, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getContent } from '@/lib/data';
import { suggestLearn, type LearnSearchItem, type LearnSuggestion } from '@/lib/search';

const WELLNESS_MODULES = [
  { key: 'Menstrual Health', slug: 'menstrual-health', title: 'Menstrual Health Tips' },
  { key: 'Reproductive Health', slug: 'reproductive-health', title: 'Reproductive Health: Know Your Options' },
  { key: 'Family Planning', slug: 'family-planning', title: 'Family Planning Guide' },
  { key: 'Maternal Health', slug: 'maternal-health', title: 'Maternal Health: Healthy Mothers, Healthy Babies' },
  { key: 'Sickle Cell', slug: 'sickle-cell', title: 'Sickle Cell: Living Well and Managing Crises' },
];

export function LearnSearchPanel({
  variant = 'inline',
  autoFocus = false,
}: {
  variant?: 'inline' | 'page';
  autoFocus?: boolean;
}) {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const searchIndex = useMemo<LearnSearchItem[]>(() => {
    const content = getContent({ status: 'published', limit: 50 });
    return [
      ...content.map((article) => ({
        id: `content-${article.id}`,
        title: String(article.title ?? ''),
        excerpt: String(article.excerpt ?? ''),
        category: String(article.category ?? 'Learn'),
        body: String(article.body ?? ''),
        keywords:
          article.module === 'RIGHTS_LEGAL'
            ? ['rights', 'legal', 'law', 'abuse', 'violence', 'safety', 'protection']
            : article.module === 'CARE_WELLNESS'
              ? ['care', 'health', 'wellness', 'symptoms', 'body']
              : ['emotional', 'wellbeing', 'stress', 'mood', 'support'],
        href: `/article/${article.slug}`,
        kind: 'article' as const,
      })),
      ...WELLNESS_MODULES.map((module) => ({
        id: `guide-${module.slug}`,
        title: module.title,
        excerpt: `${module.key} guide`,
        category: module.key,
        body: '',
        keywords: [module.key, 'wellness', 'guide'],
        href: `/care/${module.slug}`,
        kind: 'guide' as const,
      })),
    ];
  }, []);

  const suggestions = useMemo(() => suggestLearn(query, searchIndex, 6), [query, searchIndex]);
  const isPage = variant === 'page';

  function goToTopMatch() {
    if (!suggestions[0]) return;
    setQuery('');
    router.push(suggestions[0].item.href);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      setQuery('');
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      goToTopMatch();
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    goToTopMatch();
  }

  return (
    <form onSubmit={handleSubmit} className={isPage ? 'space-y-3' : ''}>
      <input
        type="text"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={isPage ? 'Try “period pain” or “birth control”…' : 'Search articles, symptoms or topics…'}
        className={isPage ? 'input h-[46px]' : 'input mt-2 h-[42px] bg-[#f5f4fb] text-[12px]'}
        aria-label={isPage ? 'Search Learn Content' : 'Search articles'}
        autoFocus={autoFocus}
        autoComplete="off"
      />
      {query.trim() && (
        <div className={isPage ? 'pt-1' : 'mt-2'}>
          <SearchSuggestions suggestions={suggestions} query={query} onNavigate={() => setQuery('')} />
        </div>
      )}
      {isPage && (
        <button
          type="submit"
          className="btn btn-primary h-[46px] w-full text-[11px] disabled:opacity-50"
          disabled={!suggestions[0]}
        >
          Open Top Match
        </button>
      )}
    </form>
  );
}

function SearchSuggestions({
  suggestions,
  query,
  onNavigate,
}: {
  suggestions: LearnSuggestion[];
  query: string;
  onNavigate: () => void;
}) {
  if (suggestions.length === 0) {
    return (
      <p className="rounded-xl bg-[#faf8ff] px-3 py-3 text-[10.5px] leading-relaxed text-ink-500">
        No close matches for “{query.trim()}”. Try a shorter word like period, womb, rights or pregnancy.
      </p>
    );
  }

  return (
    <div className="rounded-xl border border-[#ece7f8] bg-white p-2 shadow-sm">
      <p className="px-1 pb-1.5 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-ink-400">
        Closest matches
      </p>
      <div className="space-y-1">
        {suggestions.map(({ item, exact, matched }) => (
          <Link
            key={item.id}
            href={item.href}
            onClick={onNavigate}
            className="block rounded-lg px-2 py-2 transition hover:bg-[#f7f4fe]"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="min-w-0 flex-1 truncate text-[11px] font-semibold text-ink-900">{item.title}</p>
              <span className="shrink-0 rounded-full bg-brand-50 px-1.5 py-0.5 text-[8px] font-bold uppercase text-brand-700">
                {exact ? 'Match' : 'Closest'}
              </span>
            </div>
            <p className="mt-0.5 truncate text-[9px] text-ink-500">
              {item.category}
              {matched.length > 0 ? ` · ${matched.join(', ')}` : ''}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
