'use client';

import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CalendarDays, Droplet, Plus, Thermometer, Trash2 } from 'lucide-react';
import { PhoneShell } from '@/components/PhoneShell';
import { ScreenHeader } from '@/components/ScreenHeader';
import { BottomNav } from '@/components/BottomNav';
import { SickleMedicationManager } from '@/components/SickleMedicationManager';
import { formatDate } from '@/lib/utils';

type CrisisEntry = {
  id: string;
  date: string;
  pain: number;
  crisis: boolean;
  fever: boolean;
  hydration: number;
  triggers: string[];
  notes: string;
  createdAt: string;
};

const STORAGE_KEY = 'iheal_sickle_logs';
const TRIGGERS = ['Dehydration', 'Cold', 'Infection or fever', 'Stress', 'Tiredness', 'Menstruation', 'Unknown'];

function today() {
  return new Date().toISOString().slice(0, 10);
}

function isEntry(value: unknown): value is CrisisEntry {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === 'string' && typeof item.date === 'string' && typeof item.pain === 'number';
}

export function SickleCellTracker() {
  const [entries, setEntries] = useState<CrisisEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [date, setDate] = useState(today);
  const [pain, setPain] = useState(4);
  const [crisis, setCrisis] = useState(false);
  const [fever, setFever] = useState(false);
  const [hydration, setHydration] = useState(6);
  const [triggers, setTriggers] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setEntries(parsed.filter(isEntry));
      }
    } catch {
      // ignore malformed local data
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // storage may be unavailable
    }
  }, [entries, hydrated]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  const sorted = useMemo(
    () => [...entries].sort((left, right) => (left.date < right.date ? 1 : left.date > right.date ? -1 : 0)),
    [entries],
  );

  const monthKey = new Date().toISOString().slice(0, 7);
  const thisMonth = sorted.filter((entry) => entry.date.startsWith(monthKey));
  const crisisDays = thisMonth.filter((entry) => entry.crisis).length;
  const averagePain = thisMonth.length
    ? Math.round((thisMonth.reduce((total, entry) => total + entry.pain, 0) / thisMonth.length) * 10) / 10
    : 0;

  function toggleTrigger(trigger: string) {
    setTriggers((current) => (current.includes(trigger) ? current.filter((item) => item !== trigger) : [...current, trigger]));
  }

  function saveEntry() {
    if (!date) {
      setToast('Choose a date first.');
      return;
    }
    const entry: CrisisEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      date,
      pain,
      crisis,
      fever,
      hydration,
      triggers,
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    };
    setEntries((current) => [entry, ...current]);
    setNotes('');
    setTriggers([]);
    setCrisis(false);
    setFever(false);
    setPain(4);
    setHydration(6);
    setToast('Saved on this device.');
  }

  function removeEntry(id: string) {
    setEntries((current) => current.filter((entry) => entry.id !== id));
  }

  function clearAll() {
    if (!entries.length) return;
    if (typeof window !== 'undefined' && !window.confirm('Delete all sickle cell logs on this device? This cannot be undone.')) return;
    setEntries([]);
    setToast('All logs deleted.');
  }

  return (
    <PhoneShell statusTone="dark">
      <ScreenHeader title="Pain & Crisis Tracker" backHref="/care/sickle-cell" />
      <div className="app-scroll bg-[#f7f6fd]">
        <div className="px-4 pb-8 pt-4">
          <div className="rounded-[16px] border border-[#f6dada] bg-[#fdf1f1] p-4">
            <div className="flex items-center gap-2 text-[#b3261e]">
              <AlertTriangle size={16} />
              <p className="text-[12px] font-bold">In an emergency, get help now</p>
            </div>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-[#7a3a35]">
              Fever of 38°C or higher, severe pain that will not settle, trouble breathing, stroke signs or sudden paleness need urgent
              care. Go to the nearest health facility or call <span className="font-semibold">999</span> or{' '}
              <span className="font-semibold">112</span>.
            </p>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2.5">
            <div className="card p-3 text-center">
              <p className="text-[18px] font-bold text-ink-900">{thisMonth.length}</p>
              <p className="mt-0.5 text-[9px] leading-tight text-ink-500">Logs this month</p>
            </div>
            <div className="card p-3 text-center">
              <p className="text-[18px] font-bold text-[#c62857]">{crisisDays}</p>
              <p className="mt-0.5 text-[9px] leading-tight text-ink-500">Crisis days</p>
            </div>
            <div className="card p-3 text-center">
              <p className="text-[18px] font-bold text-ink-900">{averagePain}</p>
              <p className="mt-0.5 text-[9px] leading-tight text-ink-500">Avg pain /10</p>
            </div>
          </div>

          <section className="card mt-4 p-4">
            <h2 className="text-[13px] font-bold text-ink-900">Add a log</h2>
            <p className="mt-0.5 text-[9.5px] text-ink-500">Private to this device. Not sent to administrators.</p>

            <label htmlFor="sickle-date" className="mt-3 block text-[10px] font-semibold text-ink-600">Date</label>
            <input
              id="sickle-date"
              type="date"
              value={date}
              max={today()}
              onChange={(event) => setDate(event.target.value)}
              className="input mt-1 h-[42px] w-full bg-[#f5f4fb] text-[12px]"
            />

            <div className="mt-3 flex items-center justify-between">
              <label htmlFor="sickle-pain" className="text-[10px] font-semibold text-ink-600">Pain level</label>
              <span className="rounded-full bg-[#fdecef] px-2.5 py-1 text-[10.5px] font-bold text-[#c62857]">{pain} / 10</span>
            </div>
            <input
              id="sickle-pain"
              type="range"
              min={0}
              max={10}
              step={1}
              value={pain}
              onChange={(event) => setPain(Number(event.target.value))}
              className="mt-1.5 w-full accent-[#c62857]"
            />

            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCrisis((value) => !value)}
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-[10.5px] font-semibold transition-colors ${
                  crisis ? 'border-[#c62857] bg-[#fdecef] text-[#c62857]' : 'border-[#e6e2f1] bg-white text-ink-600'
                }`}
                aria-pressed={crisis}
              >
                <AlertTriangle size={14} /> Pain crisis
              </button>
              <button
                type="button"
                onClick={() => setFever((value) => !value)}
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-[10.5px] font-semibold transition-colors ${
                  fever ? 'border-[#e0961f] bg-[#fdf1da] text-[#a56b12]' : 'border-[#e6e2f1] bg-white text-ink-600'
                }`}
                aria-pressed={fever}
              >
                <Thermometer size={14} /> Fever
              </button>
            </div>

            <label htmlFor="sickle-water" className="mt-3 block text-[10px] font-semibold text-ink-600">Water / fluids today (cups)</label>
            <input
              id="sickle-water"
              type="number"
              min={0}
              max={30}
              value={hydration}
              onChange={(event) => setHydration(Math.max(0, Math.min(30, Number(event.target.value) || 0)))}
              className="input mt-1 h-[42px] w-full bg-[#f5f4fb] text-[12px]"
            />

            <p className="mt-3 text-[10px] font-semibold text-ink-600">Possible triggers</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {TRIGGERS.map((trigger) => {
                const active = triggers.includes(trigger);
                return (
                  <button
                    key={trigger}
                    type="button"
                    onClick={() => toggleTrigger(trigger)}
                    aria-pressed={active}
                    className={`rounded-full border px-2.5 py-1.5 text-[9.5px] font-semibold transition-colors ${
                      active ? 'border-[#c62857] bg-[#fdecef] text-[#c62857]' : 'border-[#e6e2f1] bg-white text-ink-600'
                    }`}
                  >
                    {trigger}
                  </button>
                );
              })}
            </div>

            <label htmlFor="sickle-notes" className="mt-3 block text-[10px] font-semibold text-ink-600">Notes (optional)</label>
            <textarea
              id="sickle-notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={2}
              placeholder="How you felt, medicine taken, sleep…"
              className="input mt-1 w-full bg-[#f5f4fb] py-2 text-[12px]"
            />

            <button type="button" onClick={saveEntry} className="btn btn-primary mt-3 w-full">
              <Plus size={15} /> Save log
            </button>
            {toast && <p className="mt-2 text-center text-[10px] font-semibold text-[#2fa36b]">{toast}</p>}
          </section>

          <div className="mt-5 flex items-center justify-between">
            <h2 className="text-[13px] font-bold text-ink-900">Recent logs</h2>
            {entries.length > 0 && (
              <button type="button" onClick={clearAll} className="text-[10px] font-semibold text-[#b3261e]">
                Clear all
              </button>
            )}
          </div>

          <div className="mt-2 space-y-2.5">
            {sorted.length === 0 && (
              <div className="card p-6 text-center text-[11px] text-ink-500">
                No logs yet. Add your first entry above to spot patterns over time.
              </div>
            )}
            {sorted.map((entry) => (
              <div key={entry.id} className="card p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11.5px] font-semibold text-ink-900">
                      {formatDate(entry.date, { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <span className="chip bg-[#fdecef] text-[#c62857]">Pain {entry.pain}/10</span>
                      {entry.crisis && <span className="chip bg-[#fdf1f1] text-[#b3261e]">Crisis</span>}
                      {entry.fever && <span className="chip bg-[#fdf1da] text-[#a56b12]">Fever</span>}
                      <span className="inline-flex items-center gap-1 text-[9px] text-ink-500">
                        <Droplet size={10} /> {entry.hydration} cups
                      </span>
                    </div>
                    {entry.triggers.length > 0 && (
                      <p className="mt-1.5 text-[9.5px] text-ink-500">Triggers: {entry.triggers.join(', ')}</p>
                    )}
                    {entry.notes && <p className="mt-1 text-[10px] leading-relaxed text-ink-600">{entry.notes}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeEntry(entry.id)}
                    className="icon-btn shrink-0 text-ink-400"
                    aria-label="Delete log"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <SickleMedicationManager />

          <p className="mt-4 flex items-start gap-1.5 px-1 text-[9px] leading-relaxed text-ink-500">
            <CalendarDays size={11} className="mt-0.5 shrink-0" />
            This tracker is a personal record, not a diagnosis. Share it with your health worker if it helps.
          </p>
        </div>
      </div>
      <BottomNav />
    </PhoneShell>
  );
}
