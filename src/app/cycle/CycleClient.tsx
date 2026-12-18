'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Baby,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Droplet,
  HeartPulse,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { PhoneShell } from '@/components/PhoneShell';
import { ScreenHeader } from '@/components/ScreenHeader';
import { BottomNav } from '@/components/BottomNav';
import { CycleRing } from '@/components/Illustrations';
import { Segmented, Sheet, Toast } from '@/components/ui';
import { addDays, daysBetween, formatDate } from '@/lib/utils';
import { SYMPTOM_GROUPS, SYMPTOM_LABELS, PERI_SYMPTOM_IDS } from '@/lib/symptoms';

type Mode = 'cycle' | 'fertility' | 'pregnancy' | 'perimenopause';

type CycleRecord = {
  start: string;
  duration: number;
  cycleLength: number;
  regular: boolean;
};

type DayLog = {
  date: string;
  symptoms: string[];
  bbt: string;
  cervicalMucus: string;
};

const SEED: CycleRecord[] = [
  { start: '2026-06-28', duration: 5, cycleLength: 28, regular: true },
  { start: '2026-07-26', duration: 4, cycleLength: 28, regular: true },
  { start: '2026-08-23', duration: 5, cycleLength: 28, regular: true },
  { start: '2026-09-20', duration: 5, cycleLength: 28, regular: true },
  { start: '2026-10-18', duration: 4, cycleLength: 28, regular: true },
  { start: '2026-11-15', duration: 5, cycleLength: 28, regular: true },
];

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

const PREGNANCY_UPDATES = [
  'Your body is preparing for ovulation. A home test is usually too early.',
  'Ovulation may happen soon. Track symptoms rather than testing yet.',
  'Implantation may occur around now. A test is still usually too early.',
  'A home test may now show a faint positive.',
  'Early hormone changes may bring tiredness or tender breasts.',
  'Nausea and smell changes are common. Small, frequent meals may help.',
  'Your uterus is changing quickly. Rest when you can.',
  'A first clinic visit can discuss your options and baseline checks.',
  'An ultrasound may confirm the pregnancy and a heartbeat.',
  'Ask a health worker about screening tests and supplements.',
  'Nausea may peak for some people. Hydration matters.',
  'Many people feel unusually tired. Short naps can help.',
  'Symptoms often begin to ease for some people.',
  'A second-trimester check may be offered around now.',
  'You may start to notice movement.',
  'Movements usually become more noticeable.',
  'Your belly may begin to show.',
  'Back and ligament aches can appear as your body changes.',
  'Ask about screening tests and your iron levels.',
  'Halfway point. A mid-pregnancy scan is often offered.',
  'Baby is growing quickly. Movement should become more regular.',
  'Leg cramps and heartburn are common.',
  'Blood pressure and urine checks are usually part of visits.',
  'Discuss birth preferences and where you would like to give birth.',
  'Your uterus is around the size of a small pumpkin.',
  'You may notice practice contractions.',
  'Sleep changes and swelling are common.',
  'A glucose screening may be offered around now.',
  'Movements should feel strong and regular.',
  'Baby is practising breathing and swallowing movements.',
  'A check may discuss growth and position.',
  'Baby’s bones are hardening. Calcium and vitamin D matter.',
  'Practice contractions may become more frequent.',
  'Ask whether baby has moved lower.',
  'Packing and birth planning can reduce stress.',
  'Watch for regular contractions, bleeding or reduced movement.',
  'Baby is gaining weight rapidly.',
  'Stay hydrated and rest between contractions.',
  'Discuss when to go to the facility with your health worker.',
  'Full term. Seek care if your waters break or you have bleeding.',
];

const PERI_STAGES = [
  { label: 'Regular cycles', detail: 'Cycles are predictable and symptoms are mild.' },
  { label: 'Changing cycles', detail: 'Cycle length and symptoms begin to vary.' },
  { label: 'Perimenopause', detail: 'Hot flashes, sleep changes and irregular cycles are common.' },
  { label: 'After menopause', detail: 'Periods have stopped for 12 months or more.' },
];

function monthMatrix(year: number, month: number) {
  const first = new Date(year, month, 1);
  const startDay = (first.getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = Array.from({ length: startDay }, () => null);
  for (let day = 1; day <= days; day += 1) {
    const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    cells.push(iso);
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function hasLabel(ids: string[], label: string) {
  return SYMPTOM_GROUPS.some((group) =>
    group.options.some((option) => option.label === label && ids.includes(option.id)),
  );
}

export function CycleClient({ today }: { today: string }) {
  const [records, setRecords] = useState<CycleRecord[]>(SEED);
  const [logs, setLogs] = useState<DayLog[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>('cycle');
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [symptomOpen, setSymptomOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [cursor, setCursor] = useState(() => {
    const d = new Date(`${today}T12:00:00`);
    return { year: d.getFullYear(), month: d.getMonth() };
  });
  const [newDate, setNewDate] = useState(today);
  const [newDuration, setNewDuration] = useState(5);
  const [newCycleLength, setNewCycleLength] = useState(28);
  const [newRegular, setNewRegular] = useState(true);
  const [logDate, setLogDate] = useState(today);
  const [logSymptoms, setLogSymptoms] = useState<string[]>([]);
  const [logBbt, setLogBbt] = useState('');
  const [logMucus, setLogMucus] = useState('');

  useEffect(() => {
    try {
      const raw = localStorage.getItem('iheal_cycles');
      const seeded = localStorage.getItem('iheal_cycles_seeded');
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<CycleRecord>[];
        setRecords(parsed.map((record) => ({
          start: record.start ?? today,
          duration: Number(record.duration ?? 5),
          cycleLength: Number(record.cycleLength ?? 28),
          regular: record.regular !== false,
        })));
      } else if (!seeded) {
        localStorage.setItem('iheal_cycles', JSON.stringify(SEED));
        localStorage.setItem('iheal_cycles_seeded', '1');
      }
      const rawLogs = localStorage.getItem('iheal_cycle_logs');
      if (rawLogs) setLogs(JSON.parse(rawLogs) as DayLog[]);
      const storedMode = localStorage.getItem('iheal_cycle_mode') as Mode | null;
      if (storedMode && ['cycle', 'fertility', 'pregnancy', 'perimenopause'].includes(storedMode)) {
        setMode(storedMode);
      }
    } catch {
      setHydrated(true);
    }
    setHydrated(true);
  }, [today]);

  function persist(next: CycleRecord[]) {
    setRecords(next);
    try {
      localStorage.setItem('iheal_cycles', JSON.stringify(next));
      localStorage.setItem('iheal_cycles_seeded', '1');
    } catch {
      return;
    }
  }

  function persistLogs(next: DayLog[]) {
    setLogs(next);
    try {
      localStorage.setItem('iheal_cycle_logs', JSON.stringify(next));
    } catch {
      return;
    }
  }

  function changeMode(next: Mode) {
    setMode(next);
    try {
      localStorage.setItem('iheal_cycle_mode', next);
    } catch {
      return;
    }
  }

  function openSymptomLog() {
    setLogDate(today);
    setLogSymptoms([]);
    setLogBbt('');
    setLogMucus('');
    setSymptomOpen(true);
  }

  function toggleSymptom(id: string) {
    setLogSymptoms((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  function saveDayLog() {
    if (!logDate) return;
    const entry: DayLog = {
      date: logDate,
      symptoms: logSymptoms,
      bbt: logBbt,
      cervicalMucus: logMucus,
    };
    persistLogs([...logs.filter((item) => item.date !== logDate), entry].sort((a, b) => a.date.localeCompare(b.date)));
    setSymptomOpen(false);
    setToast('Symptoms and fertility signals saved on this device.');
  }

  const sorted = useMemo(() => [...records].sort((a, b) => a.start.localeCompare(b.start)), [records]);
  const last = sorted[sorted.length - 1];
  const predictionRecords = sorted.filter((record) => record.regular);
  const averageBasis = predictionRecords.length >= 2 ? predictionRecords : sorted;

  const averageCycle = useMemo(() => {
    if (averageBasis.length < 2) return last?.cycleLength ?? 28;
    const gaps: number[] = [];
    for (let i = 1; i < averageBasis.length; i += 1) {
      const gap = daysBetween(averageBasis[i - 1].start, averageBasis[i].start);
      if (gap > 15 && gap < 60) gaps.push(gap);
    }
    if (!gaps.length) return last?.cycleLength ?? 28;
    return Math.round(gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length);
  }, [averageBasis, last]);

  const dayNumber = last ? Math.max(1, daysBetween(last.start, today) + 1) : 0;
  const cycleLength = averageCycle;
  const nextPeriod = last ? addDays(last.start, cycleLength) : null;
  const daysUntil = nextPeriod ? daysBetween(today, nextPeriod) : null;
  const periodStatus = daysUntil === null ? '—' : daysUntil >= 0 ? `in ${daysUntil} days` : `${Math.abs(daysUntil)} days late`;

  const cycleOnTrack = sorted.length >= 2 && sorted.slice(-3).every((record, index, arr) => {
    if (index === 0) return true;
    const gap = daysBetween(arr[index - 1].start, record.start);
    return record.regular && gap >= 21 && gap <= 35;
  });

  const periodDays = useMemo(() => {
    const set = new Set<string>();
    for (const record of records) {
      for (let i = 0; i < record.duration; i += 1) set.add(addDays(record.start, i));
    }
    return set;
  }, [records]);

  const predictedDays = useMemo(() => {
    const set = new Set<string>();
    if (nextPeriod) {
      for (let i = 0; i < (last?.duration ?? 5); i += 1) set.add(addDays(nextPeriod, i));
    }
    return set;
  }, [nextPeriod, last]);

  const upcomingCycles = useMemo(() => {
    if (!last) return [];
    return [1, 2, 3].map((index) => {
      const start = addDays(last.start, cycleLength * index);
      return { start, windowStart: addDays(start, -19), windowEnd: addDays(start, -13) };
    });
  }, [last, cycleLength]);

  const recentLogs = useMemo(
    () => [...logs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4),
    [logs],
  );

  const recentSymptomIds = useMemo(
    () => logs.filter((log) => {
      const age = daysBetween(log.date, today);
      return age >= 0 && age <= 21;
    }).flatMap((log) => log.symptoms),
    [logs, today],
  );

  const bbtReadings = useMemo(
    () => logs
      .filter((log) => log.bbt !== '' && daysBetween(log.date, today) >= 0 && daysBetween(log.date, today) <= 90)
      .sort((a, b) => a.date.localeCompare(b.date)),
    [logs, today],
  );

  const bbtShift = bbtReadings.length >= 2
    && Number(bbtReadings[bbtReadings.length - 1].bbt) - Number(bbtReadings[0].bbt) >= 0.2;

  const fertilitySignals = [
    'Egg white',
    'Ovulation pain',
    'High sex drive',
    'Positive',
  ].filter((label) => hasLabel(recentSymptomIds, label));

  const pregnancyWeek = last ? Math.max(1, Math.floor(daysBetween(last.start, today) / 7) + 1) : 0;
  const pregnancyDue = last ? addDays(last.start, 280) : null;
  const pregnancyUpdate = PREGNANCY_UPDATES[Math.min(Math.max(pregnancyWeek, 1), 40) - 1];

  const periSymptomCount = logs.reduce(
    (count, log) => count + log.symptoms.filter((id) => PERI_SYMPTOM_IDS.includes(id)).length,
    0,
  );
  const irregularCount = sorted.filter((record) => !record.regular).length;
  const periScore = Math.min(100, periSymptomCount * 7 + irregularCount * 12 + (cycleOnTrack ? 0 : 15));

  const [reminders, setReminders] = useState({ period: true, ovulation: true, medication: false, water: false, checkin: true });
  const [anonymousMode, setAnonymousMode] = useState(false);
  const [partnerOpen, setPartnerOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantPrompt, setAssistantPrompt] = useState('What should I expect today?');
  const [reportOpen, setReportOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('iheal_cycle_settings');
      if (raw) {
        const p = JSON.parse(raw) as { reminders?: typeof reminders; anonymousMode?: boolean };
        if (p.reminders) setReminders((c) => ({ ...c, ...p.reminders }));
        if (typeof p.anonymousMode === 'boolean') setAnonymousMode(p.anonymousMode);
      }
    } catch {}
  }, []);

  function saveSettings(nextReminders = reminders, nextAnon = anonymousMode) {
    setReminders(nextReminders);
    setAnonymousMode(nextAnon);
    try { localStorage.setItem('iheal_cycle_settings', JSON.stringify({ reminders: nextReminders, anonymousMode: nextAnon })); } catch {}
  }

  const cyclePhase = useMemo(() => {
    if (!last) return 'Log your period to see your phase.';
    if (dayNumber <= (last.duration || 5)) return 'Period';
    if (dayNumber <= 13) return 'Follicular';
    if (dayNumber <= 16) return 'Ovulation window';
    return 'Luteal';
  }, [last, dayNumber]);

  const dailyInsight = useMemo(() => {
    if (!last) return 'Start by logging your last period. iHEAL will estimate your cycle, fertile window, and next period.';
    if (mode === 'pregnancy') return `Week ${Math.min(pregnancyWeek, 40)}: ${pregnancyUpdate} Track symptoms and bring questions to your next clinic visit.`;
    if (mode === 'perimenopause') return periScore >= 45 ? 'Your logged symptoms suggest noticeable perimenopause changes. Track hot flashes, sleep, and mood so you can share patterns with a health worker.' : 'Keep logging symptoms and cycle changes. Patterns over time help you understand what feels normal for you.';
    if (mode === 'fertility') return `Fertile window estimate: ${upcomingCycles[0] ? `${formatDate(upcomingCycles[0].windowStart, { day: 'numeric', month: 'short' })}–${formatDate(upcomingCycles[0].windowEnd, { day: 'numeric', month: 'short' })}` : 'log more cycles'}. Log BBT, cervical mucus, and ovulation tests for better signals.`;
    const symptomTip = recentSymptomIds.length ? 'You have recent symptoms logged — check patterns below before your next period.' : 'No symptoms logged recently. Logging moods, pain, flow, and discharge improves predictions.';
    return `You are on day ${Math.min(dayNumber, cycleLength)} (${cyclePhase}). ${daysUntil !== null ? (daysUntil >= 0 ? `Next period in about ${daysUntil} days.` : `Period is ${Math.abs(daysUntil)} days late.`) : ''} ${symptomTip}`;
  }, [last, mode, pregnancyWeek, pregnancyUpdate, periScore, upcomingCycles, recentSymptomIds.length, dayNumber, cycleLength, cyclePhase, daysUntil]);

  const assistantAnswer = useMemo(() => {
    const q = assistantPrompt;
    if (q.includes('pregnan')) return pregnancyDue ? `Based on your last logged period (${formatDate(last!.start)}), estimated due date is ${formatDate(pregnancyDue)} (about week ${Math.min(pregnancyWeek,40)}). This is an estimate; ultrasound dating can be more accurate.` : 'Log your last period date to get a pregnancy estimate.';
    if (q.includes('fertile') || q.includes('ovulation')) return upcomingCycles[0] ? `Estimated fertile window: ${formatDate(upcomingCycles[0].windowStart, { day: 'numeric', month: 'short' })}–${formatDate(upcomingCycles[0].windowEnd, { day: 'numeric', month: 'short' })}. Ovulation may be around ${formatDate(addDays(upcomingCycles[0].start, -14), { day: 'numeric', month: 'short' })}. This is an estimate, not contraception.` : 'Log at least one period to estimate fertile days.';
    if (q.includes('late') || q.includes('period')) return nextPeriod ? `Next period is expected around ${formatDate(nextPeriod)} (${periodStatus}). If your period is very late, painful, or unusual, consider a pregnancy test or speaking with a health worker.` : 'No period prediction yet.';
    if (q.includes('symptom')) return recentSymptomIds.length ? `Recent symptoms logged: ${Array.from(new Set(recentSymptomIds)).slice(0,6).map((id)=>SYMPTOM_LABELS[id]||id).join(', ')}. Track patterns across cycles and seek care for severe pain, very heavy bleeding, or fever.` : 'No recent symptoms logged. Use “Log symptoms” to track moods, pain, flow, discharge, sleep, and more.';
    return dailyInsight;
  }, [assistantPrompt, pregnancyDue, last, pregnancyWeek, upcomingCycles, nextPeriod, periodStatus, recentSymptomIds, dailyInsight]);

  const doctorReport = useMemo(() => {
    const name = anonymousMode ? 'Anonymous iHEAL user' : (typeof window !== 'undefined' ? (localStorage.getItem('iheal_name') || 'iHEAL user') : 'iHEAL user');
    const lines = [
      `iHEAL Cycle Report (${name})`,
      `Generated: ${formatDate(today)}`,
      `Mode: ${mode}`,
      `Average cycle: ${cycleLength} days`,
      `Last period: ${last ? formatDate(last.start) : 'Not logged'}`,
      `Next predicted period: ${nextPeriod ? formatDate(nextPeriod) : 'Not available'}`,
      `Cycle regularity: ${cycleOnTrack ? 'Mostly regular' : 'Irregular/needs more data'}`,
      `Recent symptoms: ${Array.from(new Set(recentSymptomIds)).slice(0,10).map((id)=>SYMPTOM_LABELS[id]||id).join(', ') || 'None logged'}`,
      `BBT entries (90 days): ${bbtReadings.length}`,
      `Logs: ${logs.length} day logs, ${records.length} period records`,
      `Note: Estimates only. Not a diagnosis or contraception.`,
    ];
    return lines.join('\n');
  }, [anonymousMode, today, mode, cycleLength, last, nextPeriod, cycleOnTrack, recentSymptomIds, bbtReadings.length, logs.length, records.length]);

  async function copyText(value: string, msg: string) {
    try { await navigator.clipboard.writeText(value); setToast(msg); } catch { setToast('Could not copy on this device.'); }
  }
  const periStageIndex = periScore >= 75 ? 3 : periScore >= 45 ? 2 : periScore >= 20 ? 1 : 0;

  const cells = monthMatrix(cursor.year, cursor.month);

  function changeMonth(delta: number) {
    setCursor((current) => {
      const d = new Date(current.year, current.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  }

  function logPeriod() {
    if (!newDate) return;
    const next = [
      ...records.filter((record) => record.start !== newDate),
      {
        start: newDate,
        duration: newDuration,
        cycleLength: newCycleLength,
        regular: newRegular,
      },
    ].sort((a, b) => a.start.localeCompare(b.start));
    persist(next);
    setLogOpen(false);
    setToast(newRegular ? 'Regular period recorded on this device.' : 'Irregular period recorded on this device.');
  }

  function removeRecord(start: string) {
    persist(records.filter((record) => record.start !== start));
    setToast('Record deleted from this device.');
  }

  function clearAll() {
    persist([]);
    persistLogs([]);
    setDeleteOpen(false);
    setHistoryOpen(false);
    try {
      localStorage.removeItem('iheal_cycle_logs');
    } catch {
      return;
    }
    setToast('Cycle data deleted from this device.');
  }

  const chart = sorted.slice(-6).map((record, index, arr) => {
    const gap = index > 0 ? daysBetween(arr[index - 1].start, record.start) : record.cycleLength;
    return {
      label: formatDate(record.start, { month: 'short' }),
      value: Math.min(gap, 35),
    };
  });

  return (
    <PhoneShell statusTone="dark">
      <ScreenHeader
        title="My Cycle Tracker"
        backHref="/home"
        right={
          <button type="button" className="icon-btn" aria-label="Cycle history" onClick={() => setHistoryOpen(true)}>
            <Search size={19} />
          </button>
        }
      />

      <div className="app-scroll bg-white">
        {!hydrated ? (
          <div className="flex h-full items-center justify-center text-[11px] text-ink-500">Loading your private tracker…</div>
        ) : (
          <div className="px-5 pb-7 pt-5">
            <Segmented
              value={mode}
              onChange={changeMode}
              options={[
                { value: 'cycle' as const, label: 'Cycle' },
                { value: 'fertility' as const, label: 'Fertility' },
                { value: 'pregnancy' as const, label: 'Pregnancy' },
                { value: 'perimenopause' as const, label: 'Peri' },
              ]}
            />

            {!last ? (
              <div className="py-12 text-center">
                <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#fde7ef] text-[#e93b74]">
                  <Droplet size={28} />
                </span>
                <h2 className="text-[18px] font-bold text-ink-900">Start your private tracker</h2>
                <p className="mx-auto mt-2 max-w-[280px] text-[11.5px] leading-relaxed text-ink-500">
                  Record your period or log symptoms. Your data stays on this device.
                </p>
                <button type="button" className="btn btn-primary mt-5 w-full" onClick={() => setLogOpen(true)}>
                  <Plus size={16} /> Log my period
                </button>
                <button type="button" className="btn btn-soft mt-2 w-full" onClick={openSymptomLog}>
                  Log symptoms instead
                </button>
              </div>
            ) : (
              <>
                <div className="mt-4 flex justify-center">
                  <CycleRing day={Math.min(dayNumber, cycleLength)} cycleLength={cycleLength} />
                </div>

                <div className="mt-3 text-center">
                  <p className="text-[11px] font-semibold text-ink-700">Next Period</p>
                  <p className="mt-0.5 text-[12.5px] font-medium text-ink-900">
                    {periodStatus}{' '}
                    <span className="text-ink-500">({nextPeriod ? formatDate(nextPeriod) : '—'})</span>
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button type="button" className="btn btn-primary h-[42px] text-[10.5px]" onClick={() => { setNewDate(today); setLogOpen(true); }}>
                    <Plus size={14} /> Log period
                  </button>
                  <button type="button" className="btn btn-soft h-[42px] text-[10.5px]" onClick={openSymptomLog}>
                    <HeartPulse size={14} /> Log symptoms
                  </button>
                  <button type="button" className="btn btn-soft h-[42px] text-[10.5px]" onClick={() => setCalendarOpen(true)}>
                    <CalendarDays size={14} /> Calendar
                  </button>
                  <button type="button" className="btn btn-soft h-[42px] text-[10.5px]" onClick={() => setHistoryOpen(true)}>
                    <Search size={14} /> History ({records.length})
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button type="button" className="btn btn-soft h-[40px] text-[10px]" onClick={() => setAssistantOpen(true)}>Health Assistant</button>
                  <button type="button" className="btn btn-soft h-[40px] text-[10px]" onClick={() => setReportOpen(true)}>Doctor report</button>
                  <button type="button" className="btn btn-soft h-[40px] text-[10px]" onClick={() => setPartnerOpen(true)}>Partner summary</button>
                  <button type="button" className="btn btn-soft h-[40px] text-[10px]" onClick={() => saveSettings(reminders, !anonymousMode)}>{anonymousMode ? 'Anonymous: On' : 'Anonymous: Off'}</button>
                </div>

                <div className="mt-4 rounded-2xl border border-[#ece9f7] bg-[#faf8ff] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-brand-700">Daily insight</p>
                      <p className="mt-1 text-[12px] font-semibold text-ink-900">{cyclePhase}{last ? ` · Day ${Math.min(dayNumber, cycleLength)}` : ''}</p>
                    </div>
                    <span className="rounded-full bg-white px-2.5 py-1 text-[9px] font-semibold text-ink-600 ring-1 ring-[#ece7f7]">{mode}</span>
                  </div>
                  <p className="mt-2 text-[10.5px] leading-relaxed text-ink-600">{dailyInsight}</p>
                </div>

                {mode === 'cycle' && (
                  <>
                    <h2 className="mb-2.5 mt-6 text-[15px] font-bold text-ink-900">Your Cycle Insights</h2>

                    <div className="rounded-2xl border border-[#dff0e6] bg-[#f1faf5] px-4 py-3.5">
                      <div className="flex items-start gap-2.5">
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2fa36b] text-white">
                          <Check size={14} strokeWidth={3} />
                        </span>
                        <div>
                          <p className="text-[11.5px] font-semibold text-[#216a45]">
                            {cycleOnTrack ? 'Your cycle is on track!' : 'Keep tracking to see your pattern'}
                          </p>
                          <p className="mt-0.5 text-[9.5px] leading-relaxed text-[#5b7d6b]">
                            {cycleOnTrack
                              ? 'Your recent regular cycles are within a typical range. Predictions are estimates — not proof of fertility or pregnancy.'
                              : 'Mark irregular cycles when they happen. A few more logs will help make your estimate more useful.'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 rounded-2xl border border-[#f0edf8] bg-white p-4">
                      <div className="mb-3 flex items-center justify-between">
                        <p className="text-[10.5px] font-semibold text-ink-700">Cycle length</p>
                        <p className="text-[9px] text-ink-500">Last 6 cycles</p>
                      </div>
                      <div className="flex h-[112px] items-end gap-2.5">
                        {chart.map((bar, index) => {
                          const height = Math.max(14, (bar.value / 35) * 92);
                          return (
                            <div key={`${bar.label}-${index}`} className="flex flex-1 flex-col items-center gap-1.5">
                              <div className="flex h-[92px] w-full items-end justify-center">
                                <div
                                  className="w-full max-w-[24px] rounded-t-[5px] bg-gradient-to-t from-[#8b5cf6] to-[#f472b6]"
                                  style={{ height }}
                                  title={`${bar.value} days`}
                                />
                              </div>
                              <span className="text-[8px] text-ink-500">{bar.label}</span>
                            </div>
                          );
                        })}
                      </div>
                      <div className="mt-2 flex items-center justify-between border-t border-[#f3f0f9] pt-2 text-[8.5px] text-ink-500">
                        <span>Avg. {cycleLength} days</span>
                        <span>{irregularCount} irregular · {records.length - irregularCount} regular</span>
                      </div>
                    </div>
                  </>
                )}

                {mode === 'fertility' && (
                  <>
                    <h2 className="mb-2.5 mt-6 text-[15px] font-bold text-ink-900">Ovulation & Fertility</h2>
                    <div className="rounded-2xl border border-[#f7e4ee] bg-[#fff7fb] px-4 py-3.5">
                      <p className="text-[11.5px] font-semibold text-[#a62f60]">
                        Estimated fertile window
                      </p>
                      <p className="mt-1 text-[10.5px] leading-relaxed text-[#7b4660]">
                        Around {upcomingCycles[0] ? `${formatDate(upcomingCycles[0].windowStart, { day: 'numeric', month: 'short' })} – ${formatDate(upcomingCycles[0].windowEnd, { day: 'numeric', month: 'short' })}` : '—'}
                        {' '}based on your average cycle. This is an estimate, not contraception.
                      </p>
                      <div className="mt-3 space-y-2">
                        {upcomingCycles.map((cycle) => (
                          <div key={cycle.start} className="flex items-center justify-between rounded-xl bg-white px-3 py-2 text-[9.5px] text-ink-600">
                            <span>Period {formatDate(cycle.start, { day: 'numeric', month: 'short' })}</span>
                            <span className="text-[#c62a5e]">Fertile {formatDate(cycle.windowStart, { day: 'numeric', month: 'short' })}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <div className="rounded-2xl border border-[#f0edf8] p-3.5">
                        <p className="text-[9px] text-ink-500">BBT shift</p>
                        <p className="mt-1 text-[11.5px] font-semibold text-ink-900">{bbtShift ? 'Detected' : bbtReadings.length ? 'Not yet' : 'Log BBT'}</p>
                        <p className="mt-1 text-[8.5px] leading-relaxed text-ink-500">A sustained rise of 0.2°C may suggest ovulation.</p>
                      </div>
                      <div className="rounded-2xl border border-[#f0edf8] p-3.5">
                        <p className="text-[9px] text-ink-500">Signals logged</p>
                        <p className="mt-1 text-[11.5px] font-semibold text-ink-900">{fertilitySignals.length}</p>
                        <p className="mt-1 text-[8.5px] leading-relaxed text-ink-500">
                          {fertilitySignals.length ? fertilitySignals.join(', ') : 'Egg white discharge, pain, libido or tests'}
                        </p>
                      </div>
                    </div>
                  </>
                )}

                {mode === 'pregnancy' && (
                  <>
                    <h2 className="mb-2.5 mt-6 text-[15px] font-bold text-ink-900">Pregnancy</h2>
                    <div className="rounded-2xl border border-[#eee7fb] bg-[#f8f5ff] px-4 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e7ddfb] text-[#7b4bc9]">
                          <Baby size={20} />
                        </span>
                        <div>
                          <p className="text-[14px] font-bold text-ink-900">Week {Math.min(pregnancyWeek, 40)} of about 40</p>
                          <p className="text-[9.5px] text-ink-500">Estimated due date {pregnancyDue ? formatDate(pregnancyDue) : '—'}</p>
                        </div>
                      </div>
                      <p className="mt-3 text-[10.5px] leading-relaxed text-[#574576]">{pregnancyUpdate}</p>
                      <p className="mt-2 text-[8.5px] leading-relaxed text-ink-500">
                        Dating uses your most recent logged period. Ultrasound dating can be more accurate.
                      </p>
                    </div>
                    <div className="mt-3 rounded-2xl border border-[#f0edf8] p-3.5">
                      <p className="text-[10.5px] font-semibold text-ink-700">Pregnancy symptom tracking</p>
                      <p className="mt-1 text-[9.5px] leading-relaxed text-ink-500">
                        Log nausea, tender breasts, fatigue, pregnancy tests and any other symptoms. Your entries stay on this device.
                      </p>
                      <button type="button" className="btn btn-soft mt-3 w-full text-[10px]" onClick={openSymptomLog}>
                        Log pregnancy symptoms
                      </button>
                    </div>
                  </>
                )}

                {mode === 'perimenopause' && (
                  <>
                    <h2 className="mb-2.5 mt-6 text-[15px] font-bold text-ink-900">Perimenopause</h2>
                    <div className="rounded-2xl border border-[#f7e4ee] bg-[#fff7fb] px-4 py-4">
                      <div className="flex items-baseline justify-between">
                        <p className="text-[10.5px] font-semibold text-[#a62f60]">Symptom score</p>
                        <p className="text-[20px] font-bold text-[#c62a5e]">{periScore}<span className="text-[10px]">/100</span></p>
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#f1dce7]">
                        <div className="h-full rounded-full bg-[#e93b74]" style={{ width: `${periScore}%` }} />
                      </div>
                      <p className="mt-2 text-[9px] leading-relaxed text-[#7b4660]">
                        Based on hot flashes, night sweats, palpitations and irregular cycles you have logged. This is not a diagnosis.
                      </p>
                    </div>

                    <div className="mt-3 rounded-2xl border border-[#f0edf8] p-4">
                      <p className="mb-3 text-[10.5px] font-semibold text-ink-700">Your timeline</p>
                      <div className="space-y-3">
                        {PERI_STAGES.map((stage, index) => (
                          <div key={stage.label} className="flex items-start gap-3">
                            <span className={[
                              'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[9px] font-bold',
                              index === periStageIndex ? 'bg-[#e93b74] text-white' : index < periStageIndex ? 'bg-[#f7d9e6] text-[#c62a5e]' : 'bg-[#f3f1f8] text-ink-400',
                            ].join(' ')}>
                              {index < periStageIndex ? <Check size={12} strokeWidth={3} /> : index + 1}
                            </span>
                            <div>
                              <p className="text-[10.5px] font-semibold text-ink-900">{stage.label}</p>
                              <p className="text-[9px] leading-relaxed text-ink-500">{stage.detail}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                      <button type="button" className="btn btn-soft mt-4 w-full text-[10px]" onClick={openSymptomLog}>
                        Log perimenopause symptoms
                      </button>
                    </div>
                  </>
                )}

                <div className="mt-4 rounded-2xl border border-[#f0edf8] p-4">
                  <p className="text-[10.5px] font-semibold text-ink-700">Reminders & privacy</p>
                  <div className="mt-3 space-y-2">
                    {[['period','Period reminder'],['ovulation','Ovulation/fertile reminder'],['medication','Medication reminder'],['water','Water/habit reminder'],['checkin','Daily check-in']].map(([key,label]) => (
                      <label key={key} className="flex items-center justify-between rounded-xl bg-[#faf9fd] px-3 py-2 text-[10px] text-ink-700">
                        <span>{label}</span>
                        <input type="checkbox" checked={(reminders as any)[key]} onChange={(e)=>{ const next={...reminders,[key]:e.target.checked}; saveSettings(next, anonymousMode); setToast('Reminder preference saved on this device.'); }} />
                      </label>
                    ))}
                  </div>
                  <p className="mt-3 text-[9px] leading-relaxed text-ink-500">Reminders are saved as preferences on this device in this web version. Anonymous mode hides your name in copied reports/summaries.</p>
                </div>

                <div className="mt-4 rounded-2xl border border-[#f0edf8] p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-[10.5px] font-semibold text-ink-700">Recent symptom logs</p>
                    <p className="text-[9px] text-ink-500">{logs.length} total</p>
                  </div>
                  {recentLogs.length ? (
                    <div className="mt-2 space-y-2">
                      {recentLogs.map((log) => (
                        <div key={log.date} className="rounded-xl bg-[#faf9fd] px-3 py-2.5">
                          <div className="flex items-center justify-between text-[9px] text-ink-500">
                            <span className="font-semibold text-ink-700">{formatDate(log.date)}</span>
                            <span>{log.symptoms.length} logged{log.bbt ? ` · ${log.bbt}°C` : ''}</span>
                          </div>
                          {log.symptoms.length > 0 && (
                            <p className="mt-1 text-[9px] leading-relaxed text-ink-500">
                              {log.symptoms.slice(0, 4).map((id) => SYMPTOM_LABELS[id] ?? id).join(', ')}
                              {log.symptoms.length > 4 ? ` +${log.symptoms.length - 4} more` : ''}
                            </p>
                          )}
                          {log.cervicalMucus && (
                            <p className="mt-1 text-[8.5px] text-ink-400">Fertility signal: {log.cervicalMucus}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 text-[9.5px] text-ink-500">No symptoms logged yet. Use “Log symptoms” to start.</p>
                  )}
                </div>

                <div className="mt-3 flex items-start gap-2.5 rounded-2xl bg-[#fdf5e8] px-4 py-3.5">
                  <ShieldCheck size={17} className="mt-0.5 shrink-0 text-[#e0961f]" />
                  <p className="text-[10px] leading-relaxed text-[#7a5a1d]">
                    <strong className="font-semibold">Your safety matters.</strong> Your cycle, symptom and temperature data stays on this device and is never used for
                    advertising or shown to administrators. You can delete it at any time.
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => setDeleteOpen(true)}
                    className="inline-flex items-center gap-1.5 text-[9.5px] text-ink-500 hover:text-[#b52a58]"
                  >
                    <Trash2 size={12} /> Delete my cycle data
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      <BottomNav />

      <Sheet open={calendarOpen} onClose={() => setCalendarOpen(false)} title="Cycle calendar" eyebrow="Private to this device">
        <div className="flex items-center justify-between">
          <button type="button" className="icon-btn text-ink-600 hover:bg-[#f4f1fb]" onClick={() => changeMonth(-1)} aria-label="Previous month">
            <ChevronLeft size={18} />
          </button>
          <p className="text-[12.5px] font-semibold text-ink-900">
            {MONTHS[cursor.month]} {cursor.year}
          </p>
          <button type="button" className="icon-btn text-ink-600 hover:bg-[#f4f1fb]" onClick={() => changeMonth(1)} aria-label="Next month">
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-1 text-center">
          {DAY_LABELS.map((day, index) => (
            <span key={`${day}-${index}`} className="py-1 text-[9px] font-semibold text-ink-500">{day}</span>
          ))}
          {cells.map((iso, index) => {
            if (!iso) return <span key={`empty-${index}`} />;
            const isPeriod = periodDays.has(iso);
            const isPredicted = predictedDays.has(iso);
            const isToday = iso === today;
            return (
              <div
                key={iso}
                className={[
                  'mx-auto flex h-8 w-8 items-center justify-center rounded-full text-[10.5px]',
                  isPeriod ? 'bg-[#e93b74] font-semibold text-white' : '',
                  !isPeriod && isPredicted ? 'border border-dashed border-[#e93b74] text-[#c62a5e]' : '',
                  !isPeriod && !isPredicted ? 'text-ink-700' : '',
                  isToday ? 'ring-2 ring-brand-300 ring-offset-1' : '',
                ].join(' ')}
              >
                {Number(iso.slice(-2))}
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-[9px] text-ink-500">
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#e93b74]" /> Period</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full border border-dashed border-[#e93b74]" /> Predicted</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full ring-2 ring-brand-300" /> Today</span>
        </div>

        <button type="button" className="btn btn-primary mt-5 w-full" onClick={() => { setCalendarOpen(false); setNewDate(today); setLogOpen(true); }}>
          <Plus size={16} /> Log a period
        </button>
      </Sheet>

      <Sheet open={logOpen} onClose={() => setLogOpen(false)} title="Log your period" eyebrow="Stored on this device only">
        <label className="label" htmlFor="period-date">First day of your period</label>
        <input
          id="period-date"
          type="date"
          className="input"
          value={newDate}
          max={today}
          onChange={(event) => setNewDate(event.target.value)}
        />
        <label className="label mt-3" htmlFor="period-duration">How many days did it last?</label>
        <select
          id="period-duration"
          className="input"
          value={newDuration}
          onChange={(event) => setNewDuration(Number(event.target.value))}
        >
          {[2, 3, 4, 5, 6, 7, 8].map((day) => (
            <option key={day} value={day}>{day} days</option>
          ))}
        </select>
        <label className="label mt-3" htmlFor="cycle-length">Typical cycle length</label>
        <select
          id="cycle-length"
          className="input"
          value={newCycleLength}
          onChange={(event) => setNewCycleLength(Number(event.target.value))}
        >
          {Array.from({ length: 20 }, (_, index) => 21 + index).map((length) => (
            <option key={length} value={length}>{length} days</option>
          ))}
        </select>
        <p className="label mt-3 mb-2">Was this cycle regular?</p>
        <Segmented
          value={newRegular ? 'regular' : 'irregular'}
          onChange={(value) => setNewRegular(value === 'regular')}
          options={[
            { value: 'regular' as const, label: 'Regular' },
            { value: 'irregular' as const, label: 'Irregular' },
          ]}
        />
        <p className="mt-3 rounded-xl bg-[#f8f6fd] px-3.5 py-3 text-[9.5px] leading-relaxed text-ink-500">
          Predictions are estimates based on the dates you record. They are not a diagnosis, a pregnancy test or proof of fertility.
        </p>
        <button type="button" className="btn btn-primary mt-4 w-full" onClick={logPeriod} disabled={!newDate}>
          Save period
        </button>
      </Sheet>

      <Sheet open={symptomOpen} onClose={() => setSymptomOpen(false)} title="Log symptoms" eyebrow="Private to this device">
        <label className="label" htmlFor="log-date">Date</label>
        <input
          id="log-date"
          type="date"
          className="input"
          value={logDate}
          max={today}
          onChange={(event) => setLogDate(event.target.value)}
        />

        <label className="label mt-3" htmlFor="bbt">Basal body temperature (°C)</label>
        <input
          id="bbt"
          type="number"
          step="0.1"
          min="34"
          max="42"
          placeholder="e.g. 36.5"
          className="input"
          value={logBbt}
          onChange={(event) => setLogBbt(event.target.value)}
        />

        <label className="label mt-3" htmlFor="mucus">Fertility signal</label>
        <select
          id="mucus"
          className="input"
          value={logMucus}
          onChange={(event) => setLogMucus(event.target.value)}
        >
          <option value="">No signal logged</option>
          <option value="Creamy">Creamy</option>
          <option value="Watery">Watery</option>
          <option value="Sticky">Sticky</option>
          <option value="Egg white">Egg white</option>
          <option value="Spotting">Spotting</option>
        </select>

        <p className="label mt-4 mb-1">Symptoms and moods</p>
        <p className="text-[9px] text-ink-500">Select anything that applies. {logSymptoms.length} selected.</p>

        {SYMPTOM_GROUPS.filter((group) => !group.perimenopauseOnly || mode === 'perimenopause').map((group) => (
          <div key={group.title} className="mt-4">
            <p className="text-[10px] font-semibold text-ink-700">{group.title}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {group.options.map((option) => {
                const active = logSymptoms.includes(option.id);
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleSymptom(option.id)}
                    className={[
                      'rounded-full border px-2.5 py-1.5 text-[9.5px] transition-colors',
                      active ? 'border-[#e93b74] bg-[#fde7ef] text-[#c62a5e]' : 'border-[#ece9f4] bg-white text-ink-600',
                    ].join(' ')}
                  >
                    {option.emoji && <span className="mr-1" aria-hidden="true">{option.emoji}</span>}
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        <button type="button" className="btn btn-primary mt-5 w-full" onClick={saveDayLog} disabled={!logDate}>
          Save symptoms
        </button>
      </Sheet>

      <Sheet open={historyOpen} onClose={() => setHistoryOpen(false)} title="Cycle history" eyebrow={`${records.length} record${records.length === 1 ? '' : 's'} on this device`}>
        <div className="space-y-2">
          {[...sorted].reverse().map((record) => (
            <div key={record.start} className="flex items-center justify-between rounded-xl border border-[#f0edf8] px-3.5 py-3">
              <div>
                <p className="text-[11.5px] font-semibold text-ink-900">{formatDate(record.start)}</p>
                <p className="text-[9px] text-ink-500">
                  {record.duration} days · {record.cycleLength}-day cycle · {record.regular ? 'Regular' : 'Irregular'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => removeRecord(record.start)}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#fde7ef] text-[#c62a5e]"
                aria-label={`Delete period starting ${record.start}`}
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
          {records.length === 0 && (
            <p className="py-6 text-center text-[11px] text-ink-500">No cycle records. Your data has been deleted.</p>
          )}
        </div>
        <button type="button" className="btn btn-soft mt-4 w-full" onClick={() => { setHistoryOpen(false); setNewDate(today); setLogOpen(true); }}>
          <Plus size={15} /> Add a period
        </button>
      </Sheet>

      <Sheet open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete all cycle data?" eyebrow="This cannot be undone">
        <p className="text-[11.5px] leading-relaxed text-ink-500">
          This removes every period, symptom and temperature entry stored by iHEAL on this device. It does not affect any referral or message you have sent to a
          service. There is no server copy of your cycle data.
        </p>
        <div className="mt-4 flex flex-col gap-2 min-[360px]:flex-row">
          <button type="button" className="btn btn-ghost flex-1 text-[12px]" onClick={() => setDeleteOpen(false)}>Keep my data</button>
          <button type="button" className="btn btn-danger flex-1 text-[12px]" onClick={clearAll}>Delete everything</button>
        </div>
      </Sheet>

      <Sheet open={assistantOpen} onClose={() => setAssistantOpen(false)} title="Health Assistant" eyebrow="Private guidance on this device">
        <p className="text-[10.5px] leading-relaxed text-ink-500">Ask common cycle questions. Answers are based on what you logged and are for information only.</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {['What should I expect today?','When is my fertile window?','Why might my period be late?','What symptoms have I logged?','Pregnancy estimate'].map((q) => (
            <button key={q} type="button" className="rounded-full border border-[#ece9f4] px-2.5 py-1.5 text-[9px] text-ink-700" onClick={() => setAssistantPrompt(q)}>{q}</button>
          ))}
        </div>
        <div className="mt-4 rounded-2xl bg-[#f8f6fd] p-4">
          <p className="text-[10px] font-semibold text-ink-900">Answer</p>
          <p className="mt-1.5 text-[10.5px] leading-relaxed text-ink-600">{assistantAnswer}</p>
        </div>
        <p className="mt-3 text-[9px] leading-relaxed text-ink-500">Not medical advice, diagnosis, contraception, or emergency care. For severe pain, heavy bleeding, fever, or urgent concerns, contact a health worker.</p>
      </Sheet>

      <Sheet open={reportOpen} onClose={() => setReportOpen(false)} title="Doctor report" eyebrow="Summary you can share">
        <p className="text-[10.5px] leading-relaxed text-ink-500">Copy this summary to share with a health worker. {anonymousMode ? 'Anonymous mode is on.' : 'Your local profile name may be included.'}</p>
        <textarea className="input mt-3 !h-[220px] !py-3 text-[10px] leading-relaxed" readOnly value={doctorReport} aria-label="Doctor report" />
        <div className="mt-3 flex gap-2">
          <button type="button" className="btn btn-primary flex-1 text-[10px]" onClick={() => copyText(doctorReport, 'Report copied.')}>Copy report</button>
          <button type="button" className="btn btn-soft flex-1 text-[10px]" onClick={() => { saveSettings(reminders, !anonymousMode); }}>Toggle anonymous</button>
        </div>
      </Sheet>

      <Sheet open={partnerOpen} onClose={() => setPartnerOpen(false)} title="Partner summary" eyebrow="Share only what you choose">
        <p className="text-[10.5px] leading-relaxed text-ink-500">This creates a simple summary you can copy/send. iHEAL does not automatically share your cycle data.</p>
        <div className="mt-3 rounded-2xl bg-[#fff7fb] p-4 text-[10.5px] leading-relaxed text-ink-700">
          <p><strong>Cycle update:</strong> {cyclePhase}{last ? ` (day ${Math.min(dayNumber, cycleLength)})` : ''}.</p>
          <p className="mt-1"><strong>Next period:</strong> {nextPeriod ? formatDate(nextPeriod) : 'Not available'}.</p>
          <p className="mt-1"><strong>How to support:</strong> {mode==='pregnancy' ? 'Help with rest, appointments, and symptom comfort.' : mode==='perimenopause' ? 'Be patient with symptom changes and support rest/cooling/clinic visits.' : 'Check in kindly, offer comfort, and avoid assumptions.'}</p>
        </div>
        <button type="button" className="btn btn-primary mt-4 w-full text-[10px]" onClick={() => copyText(`iHEAL cycle update: ${cyclePhase}. Next period: ${nextPeriod ? formatDate(nextPeriod) : 'Not available'}. Support: please check in kindly and offer comfort.`, 'Partner summary copied.')}>Copy partner summary</button>
      </Sheet>

      <Toast message={toast} onDone={() => setToast(null)} />
    </PhoneShell>
  );
}
