'use client';

import { useEffect, useMemo, useState } from 'react';
import { Bell, Check, ChevronDown, Clock, Pill, Plus, RefreshCw, Trash2, X } from 'lucide-react';
import { formatDate, todayISO } from '@/lib/utils';
import {
  type DoseLog,
  type MedFrequency,
  type Medication,
  SICKLE_DOSE_LOGS_KEY,
  SICKLE_MEDS_KEY,
  daysUntilRefill,
  defaultTimes,
  frequencyLabel,
  needsRefill,
  parseDoseLogs,
  parseMedications,
} from '@/lib/sickle';

const FREQ_OPTIONS: { value: MedFrequency; label: string }[] = [
  { value: 'daily', label: 'Once daily' },
  { value: 'twice_daily', label: 'Twice daily' },
  { value: 'three_daily', label: '3 times daily' },
  { value: 'weekly', label: 'Once weekly' },
  { value: 'as_needed', label: 'As needed' },
];

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function emptyForm() {
  return {
    name: '',
    dose: '',
    frequency: 'daily' as MedFrequency,
    times: defaultTimes('daily'),
    pillsRemaining: '',
    refillThreshold: '',
    notes: '',
  };
}

export function SickleMedicationManager() {
  const [meds, setMeds] = useState<Medication[]>([]);
  const [logs, setLogs] = useState<DoseLog[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm());
  const [toast, setToast] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    try {
      const rawMeds = localStorage.getItem(SICKLE_MEDS_KEY);
      if (rawMeds) setMeds(parseMedications(JSON.parse(rawMeds)));
      const rawLogs = localStorage.getItem(SICKLE_DOSE_LOGS_KEY);
      if (rawLogs) setLogs(parseDoseLogs(JSON.parse(rawLogs)));
    } catch {
      // ignore malformed local data
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(SICKLE_MEDS_KEY, JSON.stringify(meds));
    } catch {
      /* storage unavailable */
    }
  }, [meds, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(SICKLE_DOSE_LOGS_KEY, JSON.stringify(logs));
    } catch {
      /* storage unavailable */
    }
  }, [logs, hydrated]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const today = todayISO();
  const activeMeds = useMemo(() => meds.filter((m) => m.active), [meds]);

  const todayLogs = useMemo(() => logs.filter((l) => l.date === today), [logs, today]);

  function takenCount(medId: string) {
    return todayLogs.filter((l) => l.medicationId === medId && l.status === 'taken').length;
  }

  function isSlotTaken(medId: string, time: string) {
    return todayLogs.some((l) => l.medicationId === medId && l.time === time && l.status === 'taken');
  }

  const refillMeds = activeMeds.filter((m) => needsRefill(m));

  const scheduledToday = activeMeds.reduce((n, m) => n + (m.frequency === 'as_needed' ? 0 : m.times.length), 0);
  const takenToday = activeMeds.reduce((n, m) => {
    if (m.frequency === 'as_needed') return n + takenCount(m.id);
    return n + m.times.filter((t) => isSlotTaken(m.id, t)).length;
  }, 0);

  function setFrequency(freq: MedFrequency) {
    setForm((f) => ({ ...f, frequency: freq, times: defaultTimes(freq) }));
  }

  function setTime(index: number, value: string) {
    setForm((f) => {
      const times = [...f.times];
      times[index] = value;
      return { ...f, times };
    });
  }

  function addMed() {
    const name = form.name.trim();
    if (!name) {
      setToast('Enter a medication name.');
      return;
    }
    const pillsRemaining = form.pillsRemaining.trim() === '' ? null : Math.max(0, Number(form.pillsRemaining));
    const refillThreshold = form.refillThreshold.trim() === '' ? null : Math.max(0, Number(form.refillThreshold));
    const med: Medication = {
      id: uid(),
      name,
      dose: form.dose.trim(),
      frequency: form.frequency,
      times: form.frequency === 'as_needed' ? [] : form.times,
      pillsRemaining: Number.isFinite(pillsRemaining as number) ? pillsRemaining : null,
      refillThreshold: Number.isFinite(refillThreshold as number) ? refillThreshold : null,
      notes: form.notes.trim(),
      active: true,
      createdAt: new Date().toISOString(),
    };
    setMeds((current) => [med, ...current]);
    setForm(emptyForm());
    setShowForm(false);
    setToast('Medication added.');
  }

  function removeMed(id: string) {
    if (typeof window !== 'undefined' && !window.confirm('Remove this medication and its dose logs?')) return;
    setMeds((current) => current.filter((m) => m.id !== id));
    setLogs((current) => current.filter((l) => l.medicationId !== id));
  }

  function logDose(med: Medication, time: string) {
    const already = isSlotTaken(med.id, time);
    if (already) {
      // undo: remove that taken log
      setLogs((current) => current.filter((l) => !(l.medicationId === med.id && l.date === today && l.time === time && l.status === 'taken')));
      // restore a pill if we were tracking
      if (med.pillsRemaining !== null) {
        setMeds((current) => current.map((m) => (m.id === med.id && m.pillsRemaining !== null ? { ...m, pillsRemaining: m.pillsRemaining + 1 } : m)));
      }
      return;
    }
    const entry: DoseLog = {
      id: uid(),
      medicationId: med.id,
      date: today,
      time,
      status: 'taken',
      loggedAt: new Date().toISOString(),
    };
    setLogs((current) => [entry, ...current]);
    // decrement pills remaining
    if (med.pillsRemaining !== null && med.pillsRemaining > 0) {
      setMeds((current) =>
        current.map((m) => (m.id === med.id && m.pillsRemaining !== null ? { ...m, pillsRemaining: Math.max(0, m.pillsRemaining - 1) } : m)),
      );
    }
    setToast(`${med.name} marked as taken.`);
  }

  function logAsNeeded(med: Medication) {
    const time = new Date().toTimeString().slice(0, 5);
    const entry: DoseLog = { id: uid(), medicationId: med.id, date: today, time, status: 'taken', loggedAt: new Date().toISOString() };
    setLogs((current) => [entry, ...current]);
    if (med.pillsRemaining !== null && med.pillsRemaining > 0) {
      setMeds((current) => current.map((m) => (m.id === med.id && m.pillsRemaining !== null ? { ...m, pillsRemaining: Math.max(0, m.pillsRemaining - 1) } : m)));
    }
    setToast(`${med.name} dose logged.`);
  }

  function refillMed(med: Medication) {
    const raw = typeof window !== 'undefined' ? window.prompt(`How many pills/doses do you have now for ${med.name}?`, String(med.pillsRemaining ?? 30)) : null;
    if (raw === null) return;
    const n = Number(raw);
    if (!Number.isFinite(n) || n < 0) {
      setToast('Enter a valid number.');
      return;
    }
    setMeds((current) => current.map((m) => (m.id === med.id ? { ...m, pillsRemaining: Math.floor(n) } : m)));
    setToast(`${med.name} refill updated.`);
  }

  function recentLogs(medId: string) {
    return logs.filter((l) => l.medicationId === medId).slice(0, 6);
  }

  return (
    <section className="card mt-4 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e9f7ef] text-[#2fa36b]">
            <Pill size={17} />
          </span>
          <div>
            <h2 className="text-[13px] font-bold text-ink-900">Medications</h2>
            <p className="mt-0.5 text-[9.5px] leading-relaxed text-ink-500">Track what you take and get refill reminders.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-900 px-3 py-1.5 text-[10px] font-semibold text-white"
        >
          {showForm ? <X size={12} /> : <Plus size={12} />}
          {showForm ? 'Close' : 'Add'}
        </button>
      </div>

      {activeMeds.length > 0 && (
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <div className="rounded-xl bg-[#f5f4fb] p-3 text-center">
            <p className="text-[17px] font-bold text-ink-900">
              {takenToday}/{scheduledToday || takenToday}
            </p>
            <p className="mt-0.5 text-[9px] text-ink-500">Doses taken today</p>
          </div>
          <div className="rounded-xl bg-[#f5f4fb] p-3 text-center">
            <p className={`text-[17px] font-bold ${refillMeds.length ? 'text-[#e0961f]' : 'text-[#2fa36b]'}`}>{refillMeds.length}</p>
            <p className="mt-0.5 text-[9px] text-ink-500">Refills needed</p>
          </div>
        </div>
      )}

      {refillMeds.length > 0 && (
        <div className="mt-3 rounded-xl border border-[#f3e3bf] bg-[#fdf8ee] p-3">
          <div className="flex items-center gap-1.5 text-[#a56b12]">
            <Bell size={13} />
            <p className="text-[10.5px] font-semibold">Refill reminder</p>
          </div>
          <ul className="mt-1.5 space-y-1">
            {refillMeds.map((m) => {
              const days = daysUntilRefill(m);
              return (
                <li key={m.id} className="flex items-center justify-between gap-2 text-[10px] text-[#7a5a1a]">
                  <span className="min-w-0 truncate">
                    <span className="font-semibold">{m.name}</span>
                    {' — '}
                    {m.pillsRemaining === 0 ? 'out of stock' : `${m.pillsRemaining} left`}
                    {days !== null && m.pillsRemaining !== 0 ? ` (~${days} day${days === 1 ? '' : 's'})` : ''}
                  </span>
                  <button type="button" onClick={() => refillMed(m)} className="shrink-0 font-semibold underline">
                    Refill
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {showForm && (
        <div className="mt-3 rounded-xl border border-[#e6e2f1] bg-[#faf9fd] p-3">
          <p className="text-[11px] font-semibold text-ink-900">Add a medication</p>

          <label htmlFor="med-name" className="mt-2 block text-[10px] font-semibold text-ink-600">Medication name</label>
          <input
            id="med-name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="e.g. Hydroxyurea, Folic acid"
            className="input mt-1 h-[40px] w-full bg-white text-[12px]"
          />

          <div className="mt-2 grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="med-dose" className="block text-[10px] font-semibold text-ink-600">Dose (optional)</label>
              <input
                id="med-dose"
                value={form.dose}
                onChange={(e) => setForm((f) => ({ ...f, dose: e.target.value }))}
                placeholder="e.g. 500mg"
                className="input mt-1 h-[40px] w-full bg-white text-[12px]"
              />
            </div>
            <div>
              <label htmlFor="med-freq" className="block text-[10px] font-semibold text-ink-600">How often</label>
              <select
                id="med-freq"
                value={form.frequency}
                onChange={(e) => setFrequency(e.target.value as MedFrequency)}
                className="input mt-1 h-[40px] w-full bg-white text-[12px]"
              >
                {FREQ_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>

          {form.frequency !== 'as_needed' && (
            <div className="mt-2">
              <p className="text-[10px] font-semibold text-ink-600">Reminder times</p>
              <div className="mt-1 flex flex-wrap gap-2">
                {form.times.map((t, i) => (
                  <input
                    key={i}
                    type="time"
                    value={t}
                    onChange={(e) => setTime(i, e.target.value)}
                    className="input h-[38px] w-[120px] bg-white text-[12px]"
                    aria-label={`Dose time ${i + 1}`}
                  />
                ))}
              </div>
            </div>
          )}

          <div className="mt-2 grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="med-pills" className="block text-[10px] font-semibold text-ink-600">Pills/doses you have</label>
              <input
                id="med-pills"
                type="number"
                min={0}
                value={form.pillsRemaining}
                onChange={(e) => setForm((f) => ({ ...f, pillsRemaining: e.target.value }))}
                placeholder="e.g. 30"
                className="input mt-1 h-[40px] w-full bg-white text-[12px]"
              />
            </div>
            <div>
              <label htmlFor="med-threshold" className="block text-[10px] font-semibold text-ink-600">Remind refill at</label>
              <input
                id="med-threshold"
                type="number"
                min={0}
                value={form.refillThreshold}
                onChange={(e) => setForm((f) => ({ ...f, refillThreshold: e.target.value }))}
                placeholder="e.g. 5 left"
                className="input mt-1 h-[40px] w-full bg-white text-[12px]"
              />
            </div>
          </div>
          <p className="mt-1 text-[9px] text-ink-400">Set “pills you have” to get a refill reminder when you’re running low.</p>

          <button type="button" onClick={addMed} className="btn btn-primary mt-3 w-full">
            <Plus size={15} /> Save medication
          </button>
        </div>
      )}

      <div className="mt-3 space-y-2.5">
        {activeMeds.length === 0 && !showForm && (
          <div className="rounded-xl bg-[#f5f4fb] p-4 text-center text-[11px] text-ink-500">
            No medications added yet. Add what you take so you can track doses and refills.
          </div>
        )}

        {activeMeds.map((med) => {
          const days = daysUntilRefill(med);
          const refill = needsRefill(med);
          const isOpen = expanded === med.id;
          const recent = recentLogs(med.id);
          return (
            <div key={med.id} className="rounded-xl border border-[#ece9f5] bg-white p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-[12px] font-semibold text-ink-900">{med.name}</p>
                    {med.dose && <span className="chip bg-[#f0eef8] text-ink-600">{med.dose}</span>}
                    {refill && <span className="chip bg-[#fdf1da] text-[#a56b12]">Refill soon</span>}
                  </div>
                  <p className="mt-0.5 text-[9.5px] text-ink-500">
                    {frequencyLabel(med.frequency)}
                    {med.pillsRemaining !== null ? ` · ${med.pillsRemaining} left` : ''}
                    {days !== null && med.pillsRemaining !== null ? ` (~${days}d)` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setExpanded(isOpen ? null : med.id)}
                  className="icon-btn shrink-0 text-ink-400"
                  aria-label={isOpen ? 'Collapse' : 'Expand'}
                  aria-expanded={isOpen}
                >
                  <ChevronDown size={16} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
              </div>

              {/* Today's dose actions */}
              <div className="mt-2.5">
                {med.frequency === 'as_needed' ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => logAsNeeded(med)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#2fa36b] bg-[#f0faf5] px-3 py-2 text-[10.5px] font-semibold text-[#2a8a5a]"
                    >
                      <Check size={13} /> Log a dose
                    </button>
                    <span className="text-[9.5px] text-ink-500">{takenCount(med.id)} taken today</span>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {med.times.map((time) => {
                      const taken = isSlotTaken(med.id, time);
                      return (
                        <button
                          key={time}
                          type="button"
                          onClick={() => logDose(med, time)}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-[10px] font-semibold transition-colors ${
                            taken ? 'border-[#2fa36b] bg-[#e3f4ea] text-[#2a8a5a]' : 'border-[#e6e2f1] bg-[#faf9fd] text-ink-600'
                          }`}
                          aria-pressed={taken}
                          aria-label={`${med.name} ${time} ${taken ? 'taken, tap to undo' : 'mark as taken'}`}
                        >
                          {taken ? <Check size={12} /> : <Clock size={12} />}
                          {time}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {isOpen && (
                <div className="mt-3 border-t border-[#f0eef8] pt-3">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => refillMed(med)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#f5f4fb] px-2.5 py-1.5 text-[9.5px] font-semibold text-ink-700"
                    >
                      <RefreshCw size={11} /> Update refill
                    </button>
                    <button
                      type="button"
                      onClick={() => removeMed(med.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#fdf1f1] px-2.5 py-1.5 text-[9.5px] font-semibold text-[#b3261e]"
                    >
                      <Trash2 size={11} /> Remove
                    </button>
                  </div>

                  {med.notes && <p className="mt-2 text-[9.5px] leading-relaxed text-ink-500">Note: {med.notes}</p>}

                  <p className="mt-2 text-[9.5px] font-semibold text-ink-600">Recent doses</p>
                  {recent.length === 0 ? (
                    <p className="mt-1 text-[9.5px] text-ink-400">No doses logged yet.</p>
                  ) : (
                    <ul className="mt-1 space-y-1">
                      {recent.map((l) => (
                        <li key={l.id} className="flex items-center justify-between text-[9.5px] text-ink-500">
                          <span>{formatDate(l.date, { day: 'numeric', month: 'short' })} · {l.time}</span>
                          <span className={l.status === 'taken' ? 'text-[#2fa36b]' : 'text-[#c62857]'}>{l.status}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {toast && <p className="mt-2 text-center text-[10px] font-semibold text-[#2fa36b]">{toast}</p>}

      <p className="mt-3 text-[9px] leading-relaxed text-ink-400">
        Medication reminders shown here are based on the schedule you set. For medical advice or changes to your treatment, speak with your health worker.
      </p>
    </section>
  );
}
