import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, CalendarDays, ChevronRight, Clock3, ShieldCheck } from 'lucide-react';
import { PhoneShell } from '@/components/PhoneShell';
import { ScreenHeader } from '@/components/ScreenHeader';
import { BottomNav } from '@/components/BottomNav';
import { SaveButton } from '@/components/SaveButton';
import { getContentBySlugMerged, getContentMerged } from '@/lib/server-data';
import { ArticleBody } from '@/lib/markdown';
import { formatDate } from '@/lib/utils';
import { MODULE_LABEL } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getContentBySlugMerged(slug);
  if (!article || article.status !== 'published') notFound();
  const related = getContentMerged({ module: article.module, status: 'published', limit: 4 }).filter((item) => item.id !== article.id).slice(0, 3);

  return (
    <PhoneShell statusTone="dark">
      <ScreenHeader title={MODULE_LABEL[article.module] ?? 'Article'} backHref="/care" right={<SaveButton contentId={article.id} />} />
      <div className="app-scroll bg-white">
        <div className="px-5 pb-8 pt-5">
          <span className="chip bg-brand-50 text-brand-700">{article.category}</span>
          <h1 className="mt-3 text-[23px] font-bold leading-[1.2] tracking-[-0.03em] text-ink-900">{article.title}</h1>
          <p className="mt-2 text-[11.5px] leading-relaxed text-ink-500">{article.excerpt}</p>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-[#f1eef8] py-3 text-[9.5px] text-ink-500">
            <span className="inline-flex items-center gap-1.5"><Clock3 size={12} /> {article.read_minutes} min read</span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={12} className={article.review_date ? 'text-[#2fa36b]' : 'text-[#c99b45]'} />
              {article.review_date ? 'Reviewed' : 'Pending clinical review'}
            </span>
            <span className="inline-flex items-center gap-1.5"><CalendarDays size={12} /> {formatDate(article.review_date ?? article.published_at)}</span>
          </div>

          <div className="mt-2">
            <ArticleBody body={article.body} />
          </div>

          <div className="mt-5 rounded-2xl border border-[#e7f1e9] bg-[#f2faf5] p-4">
            <p className="text-[10.5px] font-semibold text-[#216a45]">Reviewed by</p>
            <p className="mt-0.5 text-[11px] text-[#3f6a54]">{article.reviewer ?? 'iHEAL clinical review team'}</p>
            <p className="mt-1 text-[9px] leading-relaxed text-[#6b8a78]">
              {article.review_date ? `Last reviewed ${formatDate(article.review_date)}.` : 'This article is awaiting clinical review.'} This
              information is educational and does not replace individual medical or legal advice.
            </p>
          </div>

          <Link
            href={article.module === 'RIGHTS_LEGAL' ? '/find-support?category=Legal' : '/find-support'}
            className="mt-4 flex items-center justify-between rounded-[16px] bg-brand-900 px-4 py-4 text-white"
          >
            <span>
              <span className="block text-[12px] font-semibold">Find support near you</span>
              <span className="mt-0.5 block text-[9.5px] text-white/70">Verified services, opening hours and contacts.</span>
            </span>
            <ArrowRight size={17} />
          </Link>

          {related.length > 0 && (
            <div className="mt-6">
              <h2 className="mb-2.5 text-[14px] font-bold text-ink-900">Related reading</h2>
              <div className="space-y-2">
                {related.map((item) => (
                  <Link key={item.id} href={`/article/${item.slug}`} className="flex items-center justify-between gap-3 rounded-xl border border-[#f0edf8] px-3.5 py-3">
                    <span className="text-[11px] font-medium text-ink-800">{item.title}</span>
                    <ChevronRight size={14} className="shrink-0 text-[#b3adc7]" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          <p className="mt-5 px-2 text-center text-[9px] leading-relaxed text-ink-500">
            If you are in immediate danger, call 999 or 112. iHEAL cannot send emergency responders.
          </p>
        </div>
      </div>
      <BottomNav />
    </PhoneShell>
  );
}
