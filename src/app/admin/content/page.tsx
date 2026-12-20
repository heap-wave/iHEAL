'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FileText, Plus } from 'lucide-react';
import { getAllContent } from '@/lib/admin-data';
import type { ContentRow } from '@/lib/types';

const TABS = [
  { label: 'All Content', value: '' },
  { label: 'Health Info', value: 'CARE_WELLNESS' },
  { label: 'Legal', value: 'RIGHTS_LEGAL' },
  { label: 'Wellbeing', value: 'FEEL_BETTER' },
] as const;

function publishedLabel(value: string) {
  const days = Math.max(1, Math.round((Date.now() - new Date(value).getTime()) / 86_400_000));
  return days === 1 ? 'Published 1 day ago' : `Published ${days} days ago`;
}

export default function AdminContentPage() {
  const [tab, setTab] = useState<string>('');
  const [contents, setContents] = useState<ContentRow[]>([]);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const rows = getAllContent();
    setContents(tab ? rows.filter((row) => row.module === tab) : rows);
    if (new URLSearchParams(window.location.search).get('notice') === 'local-only') {
      setNotice('Saved on this device. Shared publishing is unavailable in this deployment, so public pages were not updated.');
    }
  }, [tab]);

  return (
    <div className="mx-auto w-full max-w-[1400px] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[21px] font-bold tracking-tight text-ink-900">Manage Content</h1>
          <p className="mt-1 text-[11px] text-ink-500">Review and publish trusted iHEAL information.</p>
        </div>
        <Link href="/admin/content/new" className="btn btn-primary h-9 text-[10.5px]">
          <Plus size={14} /> Add Content
        </Link>
      </div>

      {notice && (
        <div role="status" className="admin-card flex flex-wrap items-center justify-between gap-3 border-[#f3d9a4] bg-[#fff8e6] p-3.5 text-[10px] font-semibold text-[#8a5a12]">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')} className="btn btn-ghost h-8 px-3 text-[9.5px]">Dismiss</button>
        </div>
      )}

      <div className="admin-card overflow-hidden">
        <div className="flex gap-1 overflow-x-auto border-b border-[#eeeaf7] px-3 py-3 no-scrollbar">
          {TABS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setTab(item.value)}
              className={`whitespace-nowrap rounded-full px-3.5 py-2 text-[10.5px] font-semibold transition-colors ${
                tab === item.value ? 'bg-[#5426a4] text-white' : 'text-ink-500 hover:bg-[#f6f3fc]'
              }`}
              aria-pressed={tab === item.value}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="hidden overflow-x-auto lg:block">
          <table className="admin-table w-full min-w-[720px]">
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
                <th>Category</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {contents.map((content) => (
                <tr key={content.id}>
                  <td>
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f1ecfb] text-[#5426a4]"><FileText size={15} /></span>
                      <div>
                        <p className="font-semibold text-ink-900">{content.title}</p>
                        <p className="mt-0.5 text-[9.5px] text-ink-500">{content.category}</p>
                        {!content.review_date && <p className="mt-0.5 text-[9px] font-semibold text-[#9a6700]">Pending clinical review</p>}
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`status-pill ${content.status === 'published' ? 'bg-[#e5f7ee] text-[#237a53]' : 'bg-[#fff2d8] text-[#9a6700]'}`}>
                      {content.status === 'published' ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="text-ink-500">{content.module.replaceAll('_', ' ').toLowerCase()}</td>
                  <td className="whitespace-nowrap text-ink-500">{publishedLabel(content.published_at)}</td>
                  <td>
                    <div className="flex gap-2">
                      <Link href={`/admin/content/edit?id=${content.id}`} className="btn btn-soft h-7 px-2.5 text-[9px]">Edit</Link>
                      <Link href={`/admin/content/view?id=${content.id}`} className="btn btn-ghost h-7 px-2.5 text-[9px]">View</Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="divide-y divide-[#f1eef8] lg:hidden">
          {contents.map((content) => (
            <div key={content.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11.5px] font-semibold text-ink-900">{content.title}</p>
                  <p className="mt-1 text-[9.5px] text-ink-500">{publishedLabel(content.published_at)}</p>
                  {!content.review_date && <p className="mt-1 text-[9px] font-semibold text-[#9a6700]">Pending clinical review</p>}
                </div>
                <span className={`status-pill ${content.status === 'published' ? 'bg-[#e5f7ee] text-[#237a53]' : 'bg-[#fff2d8] text-[#9a6700]'}`}>
                  {content.status === 'published' ? 'Published' : 'Draft'}
                </span>
              </div>
              <div className="mt-3 flex gap-2">
                <Link href={`/admin/content/edit?id=${content.id}`} className="btn btn-soft h-8 flex-1 text-[9.5px]">Edit</Link>
                <Link href={`/admin/content/view?id=${content.id}`} className="btn btn-ghost h-8 flex-1 text-[9.5px]">View</Link>
              </div>
            </div>
          ))}
        </div>

        {contents.length === 0 && <p className="p-8 text-center text-[10.5px] text-ink-500">No content found.</p>}
      </div>
    </div>
  );
}
