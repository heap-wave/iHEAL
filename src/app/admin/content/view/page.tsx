'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Clock3, ShieldCheck } from 'lucide-react';
import { getContentById } from '@/lib/admin-data';
import { ArticleBody } from '@/lib/markdown';
import type { ContentRow } from '@/lib/types';

export default function AdminContentViewPage() {
  const [content, setContent] = useState<ContentRow | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const id = Number(new URLSearchParams(window.location.search).get('id'));
    setContent(Number.isFinite(id) ? getContentById(id) : null);
    setLoaded(true);
  }, []);

  return (
    <div className="mx-auto w-full max-w-[860px] space-y-5">
      <Link href="/admin/content" className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-brand-700 hover:underline">
        <ArrowLeft size={14} /> Back to content
      </Link>

      {!loaded ? null : !content ? (
        <div className="admin-card p-8 text-center text-[11px] text-ink-500">Content not found.</div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-[21px] font-bold tracking-tight text-ink-900">{content.title}</h1>
              <p className="mt-1 text-[11px] text-ink-500">{content.category} · {content.module.replaceAll('_', ' ').toLowerCase()}</p>
            </div>
            <Link href={`/admin/content/edit?id=${content.id}`} className="btn btn-primary h-9 text-[10.5px]">Edit content</Link>
          </div>

          <div className="admin-card p-4 sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip bg-brand-50 text-brand-700">{content.status === 'published' ? 'Published' : 'Draft'}</span>
              {!content.review_date && <span className="chip bg-[#fff4dc] text-[#9a6700]">Pending clinical review</span>}
            </div>
            <p className="mt-3 text-[12px] leading-relaxed text-ink-600">{content.excerpt}</p>
            <div className="mt-4 flex flex-wrap gap-4 border-y border-[#eeeaf7] py-3 text-[9.5px] text-ink-500">
              <span className="inline-flex items-center gap-1.5"><Clock3 size={12} /> {content.read_minutes} min read</span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={12} className={content.review_date ? 'text-[#2fa36b]' : 'text-[#c99b45]'} />
                {content.review_date ? content.reviewer ?? 'Reviewed' : 'Pending clinical review'}
              </span>
              {content.review_date && <span>Reviewed {content.review_date}</span>}
              {content.next_review_date && <span>Next review {content.next_review_date}</span>}
              <span>{content.views} views</span>
            </div>
            <div className="mt-4">
              <ArticleBody body={content.body} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
