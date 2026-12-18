import { Activity, BarChart3, PieChart, ShieldCheck } from 'lucide-react';
import { SYMPTOM_GROUPS } from '@/lib/symptoms';

const COLORS = [
  '#e93b74', '#3b82f6', '#e0961f', '#b84bd3', '#7b4bc9', '#5426a4',
  '#2fa36b', '#f05a7e', '#6b4bd3', '#0ea5e9', '#10b981', '#8b5cf6',
];

const POSITIVE_MOODS = new Set(['Calm', 'Happy', 'Energetic', 'Frisky']);

export function SymptomAnalytics() {
  const total = SYMPTOM_GROUPS.reduce((sum, group) => sum + group.options.length, 0);
  const sortedGroups = [...SYMPTOM_GROUPS].sort((a, b) => b.options.length - a.options.length);
  const maxCount = sortedGroups[0]?.options.length ?? 1;
  const moodGroup = SYMPTOM_GROUPS.find((group) => group.title === 'Moods');
  const positiveMoods = moodGroup?.options.filter((option) => POSITIVE_MOODS.has(option.label)).length ?? 0;
  const attentionMoods = (moodGroup?.options.length ?? 0) - positiveMoods;
  const circumference = 2 * Math.PI * 48;

  let currentOffset = 0;
  const segments = SYMPTOM_GROUPS.map((group, index) => {
    const length = (group.options.length / total) * circumference;
    const segment = { group, index, length, offset: currentOffset };
    currentOffset += length;
    return segment;
  });

  return (
    <section className="admin-card p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <Activity size={16} className="text-brand-600" />
          <div>
            <h2 className="text-[13px] font-bold text-ink-900">Symptoms & moods tracked</h2>
            <p className="mt-0.5 text-[9.5px] text-ink-500">Private Cycle Tracker inputs available for product analysis.</p>
          </div>
        </div>
        <span className="rounded-full bg-[#f1ecfb] px-2.5 py-1 text-[9px] font-semibold text-[#5426a4]">
          {total} inputs · {SYMPTOM_GROUPS.length} groups
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-[280px_1fr]">
        <div className="rounded-xl border border-[#f0edf8] bg-white p-4">
          <div className="flex items-center gap-2">
            <PieChart size={14} className="text-brand-600" />
            <h3 className="text-[10.5px] font-bold text-ink-900">Tracker mix</h3>
          </div>
          <div className="relative mx-auto mt-4 h-[150px] w-[150px]">
            <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" role="img" aria-label={`${total} tracked inputs by group`}>
              <circle cx="60" cy="60" r="48" fill="none" stroke="#eeeaf7" strokeWidth="14" />
              {segments.map(({ group, index, length, offset }) => (
                <circle
                  key={group.title}
                  cx="60"
                  cy="60"
                  r="48"
                  fill="none"
                  stroke={COLORS[index % COLORS.length]}
                  strokeWidth="14"
                  strokeDasharray={`${Math.max(length - 1.5, 0)} ${circumference - Math.max(length - 1.5, 0)}`}
                  strokeDashoffset={-offset}
                />
              ))}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[24px] font-bold leading-none text-ink-900">{total}</span>
              <span className="mt-1 text-[9px] text-ink-500">inputs</span>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-1.5">
            {sortedGroups.slice(0, 6).map((group, index) => (
              <div key={group.title} className="flex min-w-0 items-center gap-1.5">
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: COLORS[index % COLORS.length] }} />
                <span className="truncate text-[8.5px] text-ink-500">{group.title}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[#f0edf8] bg-white p-4">
          <div className="flex items-center gap-2">
            <BarChart3 size={14} className="text-brand-600" />
            <h3 className="text-[10.5px] font-bold text-ink-900">Largest condition groups</h3>
          </div>
          <div className="mt-4 space-y-3">
            {sortedGroups.slice(0, 6).map((group, index) => (
              <div key={group.title}>
                <div className="mb-1.5 flex items-center justify-between gap-3">
                  <span className="truncate text-[10px] font-medium text-ink-700">{group.title}</span>
                  <span className="text-[9.5px] font-semibold text-ink-500">{group.options.length}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#f1eef8]">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${(group.options.length / maxCount) * 100}%`, background: COLORS[index % COLORS.length] }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 border-t border-[#f1eef8] pt-4">
            <div className="flex items-center justify-between gap-3">
              <h4 className="text-[10.5px] font-bold text-ink-900">Mood mix</h4>
              <span className="text-[9px] text-ink-500">{positiveMoods} positive · {attentionMoods} needing attention</span>
            </div>
            <div className="mt-2 flex h-3 overflow-hidden rounded-full bg-[#f1eef8]">
              <div className="bg-[#2fa36b]" style={{ width: `${(positiveMoods / (moodGroup?.options.length ?? 1)) * 100}%` }} />
              <div className="bg-[#e93b74]" style={{ width: `${(attentionMoods / (moodGroup?.options.length ?? 1)) * 100}%` }} />
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-[9px] text-ink-500">
              <ShieldCheck size={11} className="text-[#2fa36b]" /> Counts reflect tracker options, not personal logs.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[10.5px] font-bold text-ink-900">All tracked conditions</h3>
          <span className="text-[9px] text-ink-500">Counts are the number of options in each group</span>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {SYMPTOM_GROUPS.map((group, index) => (
            <div key={group.title} className="rounded-xl border border-[#f0edf8] bg-white p-3">
              <div className="flex items-start justify-between gap-2">
                <p className="text-[10.5px] font-bold text-ink-900">{group.title}</p>
                <span className="rounded-full bg-[#f1ecfb] px-2 py-0.5 text-[9px] font-semibold text-[#5426a4]">
                  {group.options.length} conditions
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#f6f3fc]">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${(group.options.length / maxCount) * 100}%`, background: COLORS[index % COLORS.length] }}
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {group.options.map((option) => (
                  <span key={option.id} className="rounded-full bg-[#faf8ff] px-2 py-1 text-[9px] text-ink-600">
                    {option.emoji && <span className="mr-1" aria-hidden="true">{option.emoji}</span>}
                    {option.label}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
