import { RAINBO_KB_META } from '@/lib/rainbo-ai/knowledge';
import { getPublicSourceSummaries } from '@/lib/rainbo-ai/sources';
import { RAINBO_AI_SAFETY } from '@/lib/rainbo-ai/knowledge';
import { RainboAiAdmin } from './RainboAiAdmin';

export default function AdminRainboAIPage() {
  const sources = getPublicSourceSummaries();
  const safety = RAINBO_AI_SAFETY as any;

  return (
    <div className="mx-auto w-full max-w-[1400px] space-y-5">
      <div>
        <h1 className="text-[21px] font-bold tracking-tight text-ink-900">iHEAL Assistant Knowledge Base</h1>
        <p className="mt-1 text-[11px] text-ink-500">Grounded knowledge sources, safety rules, and review status. Verify before production use.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="admin-card p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-500">Knowledge base</p>
          <p className="mt-2 text-[16px] font-bold text-ink-900">{RAINBO_KB_META.kbName}</p>
          <dl className="mt-3 space-y-2 text-[11px]">
            <div className="flex justify-between gap-3"><dt className="text-ink-500">Version</dt><dd className="font-medium text-ink-900">{RAINBO_KB_META.version}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-ink-500">Last updated</dt><dd className="font-medium text-ink-900">{RAINBO_KB_META.lastUpdated}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-ink-500">Grounding</dt><dd className="font-medium text-ink-900">{RAINBO_KB_META.verifiedRequired ? 'Required' : 'Not required'}</dd></div>
          </dl>
          <p className="mt-3 text-[10px] leading-relaxed text-ink-500">Official source: <a className="text-[#5426a4] underline" href={RAINBO_KB_META.officialSourceUrl} target="_blank" rel="noreferrer">{RAINBO_KB_META.officialSourceUrl}</a></p>
        </div>

        <div className="admin-card p-4 lg:col-span-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-500">Safety boundaries</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 text-[11px]">
            <div className="rounded-xl bg-[#faf8ff] p-3">
              <p className="font-semibold text-ink-900">Assistant role</p>
              <p className="mt-1 text-ink-600">Information and referral only. Not a doctor, nurse, psychologist, therapist, lawyer, police officer, social worker, or caseworker.</p>
            </div>
            <div className="rounded-xl bg-[#faf8ff] p-3">
              <p className="font-semibold text-ink-900">Emergency</p>
              <p className="mt-1 text-ink-600">Immediate danger: 999/112. SGBV referral hotline: 116 (published, subject to availability).</p>
            </div>
            <div className="rounded-xl bg-[#faf8ff] p-3">
              <p className="font-semibold text-ink-900">Hard rules</p>
              <p className="mt-1 text-ink-600">No diagnosis, no prescriptions/dosage, no legal guarantees, no fabricated contacts/services, consent before sharing personal info.</p>
            </div>
            <div className="rounded-xl bg-[#faf8ff] p-3">
              <p className="font-semibold text-ink-900">Review needed</p>
              <p className="mt-1 text-ink-600">Clinical, legal, and safeguarding human review required before production deployment.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="admin-card overflow-hidden">
        <div className="border-b border-[#eeeaf7] px-4 py-3">
          <h2 className="text-[13px] font-semibold text-ink-900">Source registry</h2>
          <p className="mt-0.5 text-[10px] text-ink-500">Every answer should be grounded in verified sources. Unverified items must be reviewed.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="admin-table w-full min-w-[760px]">
            <thead>
              <tr>
                <th>Source</th>
                <th>Publisher</th>
                <th>Status</th>
                <th>Last reviewed</th>
                <th>URL</th>
              </tr>
            </thead>
            <tbody>
              {sources.map((s) => (
                <tr key={s.id}>
                  <td className="font-medium text-ink-900">{s.title}</td>
                  <td className="text-ink-500">{s.publisher}</td>
                  <td>
                    <span className={`status-pill ${s.verificationStatus === 'verified' ? 'bg-[#e5f7ee] text-[#237a53]' : s.verificationStatus === 'needs_review' ? 'bg-[#fff2d8] text-[#9a6700]' : 'bg-[#fdecec] text-[#b42318]'}`}>
                      {s.verificationStatus.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="text-ink-500">{s.lastReviewed}</td>
                  <td className="text-ink-500">{s.url ? <a className="text-[#5426a4] underline" href={s.url} target="_blank" rel="noreferrer">{s.url}</a> : <span className="text-ink-400">Internal</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <RainboAiAdmin />

      <div className="admin-card p-4">
        <h2 className="text-[13px] font-semibold text-ink-900">Operational checklist</h2>
        <ul className="mt-2 space-y-1.5 text-[11px] text-ink-600 list-disc pl-5">
          <li>Confirm hotline/provider contacts before publishing changes.</li>
          <li>Review AI answers for diagnosis/prescription/legal-guarantee drift.</li>
          <li>Require consent before any referral handover or personal-data sharing.</li>
          <li>Apply `supabase/migrations/20261128000000_create_ai_tables.sql` before enabling AI DB logging.</li>
          <li>Keep English/Krio fallback active; treat local-language outputs as review-required until human-verified.</li>
        </ul>
        <p className="mt-3 text-[10px] text-ink-400">Safety config version: {String((safety as any)?.version ?? 'n/a')}</p>
      </div>
    </div>
  );
}
