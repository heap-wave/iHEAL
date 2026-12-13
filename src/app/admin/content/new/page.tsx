'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { nextContentId, nowIso, persistContent, replaceContentRow, slugify, upsertContent } from '@/lib/admin-data';
import { MODULE_LABEL } from '@/lib/types';
import type { ContentRow } from '@/lib/types';

export default function AdminContentNewPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [module, setModule] = useState('CARE_WELLNESS');
  const [category, setCategory] = useState('Menstrual Health');
  const [excerpt, setExcerpt] = useState('');
  const [body, setBody] = useState('## Overview\nWrite the reviewed guidance here.');
  const [status, setStatus] = useState('published');
  const [reviewer, setReviewer] = useState('');
  const [reviewDate, setReviewDate] = useState('');
  const [nextReviewDate, setNextReviewDate] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [slugEdited, setSlugEdited] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSaveError('');
    if (reviewer.trim() && !reviewDate) {
      setReviewError('Add the review date, or clear the reviewer to leave this content pending.');
      return;
    }
    if (reviewDate && (!reviewer.trim() || reviewer.trim() === 'Pending clinical review')) {
      setReviewError('Add the reviewing clinician’s name and role, or clear the review date.');
      return;
    }
    setReviewError('');
    const timestamp = nowIso();
    const next: ContentRow = {
      id: nextContentId(),
      title: title.trim(),
      slug: (slug || slugify(title)).trim(),
      module,
      category: category.trim(),
      excerpt: excerpt.trim(),
      body,
      status,
      author: 'iHEAL health team',
      reviewer: reviewer.trim() || null,
      review_date: reviewDate || null,
      next_review_date: nextReviewDate || null,
      read_minutes: Math.max(1, Math.ceil(body.trim().split(/\s+/).length / 200)),
      icon: null,
      tone: null,
      views: 0,
      published_at: timestamp,
      updated_at: timestamp,
    };
    upsertContent(next);
    const result = await persistContent(next);
    if (!result.ok) {
      setSaveError(result.message ?? 'Could not save this content.');
      return;
    }
    if (result.row && result.row.id !== next.id) {
      replaceContentRow(next.id, result.row);
    }
    router.push(result.shared ? '/admin/content' : '/admin/content?notice=local-only');
  }

  return (
    <div className="mx-auto w-full max-w-[860px] space-y-5">
      <Link href="/admin/content" className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-brand-700 hover:underline">
        <ArrowLeft size={14} /> Back to content
      </Link>
      <div>
        <h1 className="text-[21px] font-bold tracking-tight text-ink-900">Add New Content</h1>
        <p className="mt-1 text-[11px] text-ink-500">Create reviewed information for the iHEAL app and web experience.</p>
      </div>

      <form onSubmit={onSubmit} className="admin-card space-y-4 p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Title</span>
            <input className="admin-input h-10" value={title} onChange={(event) => {
              setTitle(event.target.value);
              if (!slugEdited) setSlug(slugify(event.target.value));
            }} required />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Slug</span>
            <input className="admin-input h-10" value={slug} onChange={(event) => {
              setSlugEdited(true);
              setSlug(slugify(event.target.value));
            }} required />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Module</span>
            <select className="admin-input h-10" value={module} onChange={(event) => setModule(event.target.value)}>
              {Object.entries(MODULE_LABEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Category</span>
            <input className="admin-input h-10" value={category} onChange={(event) => setCategory(event.target.value)} required />
          </label>
        </div>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Summary</span>
          <input className="admin-input h-10" value={excerpt} onChange={(event) => setExcerpt(event.target.value)} required />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Body (Markdown supported)</span>
          <textarea className="admin-input min-h-[220px] resize-y font-mono" value={body} onChange={(event) => setBody(event.target.value)} required />
        </label>
        <label className="block sm:max-w-[240px]">
          <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Status</span>
          <select className="admin-input h-10" value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </label>

        <div className="rounded-xl border border-[#eeeaf7] bg-[#faf8ff] p-3.5">
          <p className="text-[10px] font-semibold text-ink-700">Clinical review</p>
          <p className="mt-0.5 text-[9px] text-ink-500">
            Publishing is not clinical sign-off. Leave these blank to show “Pending clinical review” in the app.
          </p>
          {reviewError && <p role="alert" className="mt-2 text-[9.5px] font-semibold text-[#b42318]">{reviewError}</p>}
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Reviewer</span>
              <input
                className="admin-input h-10"
                value={reviewer}
                onChange={(event) => setReviewer(event.target.value)}
                placeholder="Clinician name and role"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Review date</span>
              <input className="admin-input h-10" type="date" value={reviewDate} onChange={(event) => setReviewDate(event.target.value)} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Next review date</span>
              <input
                className="admin-input h-10"
                type="date"
                value={nextReviewDate}
                onChange={(event) => setNextReviewDate(event.target.value)}
              />
            </label>
          </div>
        </div>
        {saveError && <p role="alert" className="text-[9.5px] font-semibold text-[#b42318]">{saveError}</p>}
        <div className="flex flex-col gap-2 sm:flex-row">
          <button type="submit" className="btn btn-primary h-10 text-[10.5px]">Save Content</button>
          <Link href="/admin/content" className="btn btn-ghost h-10 text-center text-[10.5px]">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
