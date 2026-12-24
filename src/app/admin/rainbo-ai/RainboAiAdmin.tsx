'use client';

import { useEffect, useState } from 'react';
import type { AiKbDocumentRow, AiSourceRow, AiVerificationStatus } from '@/lib/ai-store';

type AdminResponse = {
  success?: boolean;
  message?: string;
  sources?: AiSourceRow[];
  documents?: AiKbDocumentRow[];
};

const EMPTY_FORM = {
  id: '',
  title: '',
  body: '',
  sourceId: '',
  status: 'draft',
  verificationStatus: 'needs_review',
  reviewer: '',
  reviewDate: '',
};

export function RainboAiAdmin() {
  const [documents, setDocuments] = useState<AiKbDocumentRow[]>([]);
  const [sources, setSources] = useState<AiSourceRow[]>([]);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    const response = await fetch('/api/admin/ai-kb', { cache: 'no-store' });
    const payload = (await response.json()) as AdminResponse;
    if (!response.ok || !payload.success) {
      setNotice(payload.message || 'Could not load the AI knowledge base.');
      setLoading(false);
      return;
    }
    setDocuments(payload.documents || []);
    setSources(payload.sources || []);
    setNotice('');
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  function edit(document: AiKbDocumentRow) {
    setForm({
      id: document.id,
      title: document.title,
      body: document.body,
      sourceId: document.sourceId || '',
      status: document.status,
      verificationStatus: document.verificationStatus,
      reviewer: document.reviewer || '',
      reviewDate: document.reviewDate || '',
    });
  }

  function reset() {
    setForm({ ...EMPTY_FORM });
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch('/api/admin/ai-kb', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const payload = (await response.json()) as AdminResponse & { document?: AiKbDocumentRow };
    if (!response.ok || !payload.success) {
      setNotice(payload.message || 'Could not save the knowledge document.');
      return;
    }
    reset();
    await load();
  }

  async function setVerification(id: string, verificationStatus: AiVerificationStatus) {
    const response = await fetch('/api/admin/ai-kb', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, verificationStatus }),
    });
    const payload = (await response.json()) as AdminResponse;
    if (!response.ok || !payload.success) {
      setNotice(payload.message || 'Could not update verification status.');
      return;
    }
    await load();
  }

  async function remove(id: string) {
    const response = await fetch(`/api/admin/ai-kb?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    const payload = (await response.json()) as AdminResponse;
    if (!response.ok || !payload.success) {
      setNotice(payload.message || 'Could not delete the knowledge document.');
      return;
    }
    if (form.id === id) reset();
    await load();
  }

  return (
    <section className="admin-card overflow-hidden">
      <div className="border-b border-[#eeeaf7] px-4 py-3">
        <h2 className="text-[13px] font-semibold text-ink-900">Knowledge base documents</h2>
        <p className="mt-0.5 text-[10px] text-ink-500">Edit, review, and verify documents used for grounded retrieval.</p>
      </div>

      {notice && <div role="status" className="border-b border-[#f3d9a4] bg-[#fff8e6] px-4 py-2.5 text-[10px] font-semibold text-[#8a5a12]">{notice}</div>}

      <form onSubmit={save} className="grid gap-3 border-b border-[#eeeaf7] bg-[#faf8ff] p-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Document id</span>
          <input className="admin-input h-10" value={form.id} onChange={(event) => setForm({ ...form, id: event.target.value })} placeholder="Auto-generated from title" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Title</span>
          <input className="admin-input h-10" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Body</span>
          <textarea className="admin-input min-h-[110px] resize-y font-mono" value={form.body} onChange={(event) => setForm({ ...form, body: event.target.value })} required />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Source</span>
          <select className="admin-input h-10" value={form.sourceId} onChange={(event) => setForm({ ...form, sourceId: event.target.value })}>
            <option value="">No source linked</option>
            {sources.map((source) => <option key={source.id} value={source.id}>{source.title}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Status</span>
          <select className="admin-input h-10" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Verification</span>
          <select className="admin-input h-10" value={form.verificationStatus} onChange={(event) => setForm({ ...form, verificationStatus: event.target.value })}>
            <option value="needs_review">Needs review</option>
            <option value="verified">Verified</option>
            <option value="unverified">Unverified</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Reviewer</span>
          <input className="admin-input h-10" value={form.reviewer} onChange={(event) => setForm({ ...form, reviewer: event.target.value })} />
        </label>
        <div className="flex items-end gap-2 sm:col-span-2">
          <button type="submit" className="btn btn-primary h-9 text-[10.5px]">Save document</button>
          <button type="button" onClick={reset} className="btn btn-ghost h-9 text-[10.5px]">New document</button>
        </div>
      </form>

      <div className="overflow-x-auto">
        <table className="admin-table w-full min-w-[860px]">
          <thead>
            <tr>
              <th>Document</th>
              <th>Source</th>
              <th>Status</th>
              <th>Verification</th>
              <th>Reviewed</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {documents.map((document) => (
              <tr key={document.id}>
                <td>
                  <p className="font-medium text-ink-900">{document.title}</p>
                  <p className="text-[9px] text-ink-400">{document.id}</p>
                </td>
                <td className="text-ink-500">{sources.find((source) => source.id === document.sourceId)?.title || 'Internal'}</td>
                <td className="text-ink-500">{document.status}</td>
                <td>
                  <span className={`status-pill ${document.verificationStatus === 'verified' ? 'bg-[#e5f7ee] text-[#237a53]' : document.verificationStatus === 'needs_review' ? 'bg-[#fff2d8] text-[#9a6700]' : 'bg-[#fdecec] text-[#b42318]'}`}>
                    {document.verificationStatus.replace('_', ' ')}
                  </span>
                </td>
                <td className="text-ink-500">{document.reviewDate || 'Not reviewed'}</td>
                <td>
                  <div className="flex flex-wrap gap-1.5">
                    <button type="button" className="btn btn-soft h-7 px-2.5 text-[9px]" onClick={() => edit(document)}>Edit</button>
                    <button type="button" className="btn btn-soft h-7 px-2.5 text-[9px]" onClick={() => setVerification(document.id, 'verified')}>Verify</button>
                    <button type="button" className="btn btn-ghost h-7 px-2.5 text-[9px]" onClick={() => setVerification(document.id, 'needs_review')}>Needs review</button>
                    <button type="button" className="btn btn-ghost h-7 px-2.5 text-[9px]" onClick={() => remove(document.id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {!loading && documents.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-[10.5px] text-ink-500">No knowledge documents found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
