export type Feeling = 'great' | 'okay' | 'bad';

export type SickleProfile = {
  firstName: string;
  age: string;
  weightKg: string;
  heightCm: string;
  bloodGroup: string;
  sickleType: string;
};

export type SickleSession = {
  id: string;
  date: string;
  haemoglobin: number | null;
  pain: number;
  fatigue: number;
  feeling: Feeling;
  notes: string;
  createdAt: string;
};

export type RangeKey = '3m' | '6m' | '1y' | 'all';

export const SICKLE_PROFILE_KEY = 'iheal_sickle_profile';
export const SICKLE_SESSIONS_KEY = 'iheal_sickle_sessions';

export const BLOOD_GROUPS = ['A+', 'A−', 'B+', 'B−', 'AB+', 'AB−', 'O+', 'O−', "I don't know"];
export const SICKLE_TYPES = ['HbSS', 'HbSC', 'HbS/β-thalassaemia', 'Sickle trait (AS)', "I don't know"];
export const WEIGHTS = Array.from({ length: 91 }, (_, index) => String(index + 30));
export const HEIGHTS = Array.from({ length: 101 }, (_, index) => String(index + 100));

export const EMPTY_PROFILE: SickleProfile = {
  firstName: '',
  age: '',
  weightKg: '',
  heightCm: '',
  bloodGroup: '',
  sickleType: '',
};

export const FEELINGS: { value: Feeling; label: string; chip: string; cell: string; dot: string }[] = [
  { value: 'great', label: 'Great', chip: 'bg-[#e3f4ea] text-[#2fa36b]', cell: 'bg-[#dff3e6] text-[#2fa36b]', dot: 'bg-[#2fa36b]' },
  { value: 'okay', label: 'Okay', chip: 'bg-[#fdf1da] text-[#a56b12]', cell: 'bg-[#fdf1da] text-[#a56b12]', dot: 'bg-[#e0961f]' },
  { value: 'bad', label: 'Bad', chip: 'bg-[#fdecef] text-[#c62857]', cell: 'bg-[#fdecef] text-[#c62857]', dot: 'bg-[#c62857]' },
];

export function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function parseProfile(value: unknown): SickleProfile | null {
  if (!value || typeof value !== 'object') return null;
  const item = value as Record<string, unknown>;
  const text = (key: keyof SickleProfile) => (typeof item[key] === 'string' ? (item[key] as string) : '');
  return {
    firstName: text('firstName'),
    age: text('age'),
    weightKg: text('weightKg'),
    heightCm: text('heightCm'),
    bloodGroup: text('bloodGroup'),
    sickleType: text('sickleType'),
  };
}

function isFeeling(value: unknown): value is Feeling {
  return value === 'great' || value === 'okay' || value === 'bad';
}

export function parseSession(value: unknown): SickleSession | null {
  if (!value || typeof value !== 'object') return null;
  const item = value as Record<string, unknown>;
  if (typeof item.id !== 'string' || typeof item.date !== 'string') return null;
  if (!isFeeling(item.feeling)) return null;
  const number = (key: string) => (typeof item[key] === 'number' && Number.isFinite(item[key]) ? (item[key] as number) : 0);
  return {
    id: item.id,
    date: item.date,
    haemoglobin: typeof item.haemoglobin === 'number' && Number.isFinite(item.haemoglobin) ? item.haemoglobin : null,
    pain: number('pain'),
    fatigue: number('fatigue'),
    feeling: item.feeling,
    notes: typeof item.notes === 'string' ? item.notes : '',
    createdAt: typeof item.createdAt === 'string' ? item.createdAt : '',
  };
}

export function parseSessions(value: unknown): SickleSession[] {
  if (!Array.isArray(value)) return [];
  return value.map(parseSession).filter((session): session is SickleSession => session !== null);
}

export function sessionsInRange(sessions: SickleSession[], range: RangeKey): SickleSession[] {
  if (range === 'all') return sessions;
  const days = range === '3m' ? 90 : range === '6m' ? 182 : 365;
  const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  return sessions.filter((session) => session.date >= cutoff);
}

export function lastThirtyDays(): string[] {
  const days: string[] = [];
  for (let offset = 29; offset >= 0; offset -= 1) {
    days.push(new Date(Date.now() - offset * 24 * 60 * 60 * 1000).toISOString().slice(0, 10));
  }
  return days;
}

/* Medication monitoring */

export type MedFrequency = 'daily' | 'twice_daily' | 'three_daily' | 'weekly' | 'as_needed';

export type Medication = {
  id: string;
  name: string;
  dose: string;
  frequency: MedFrequency;
  times: string[]; // HH:MM
  pillsRemaining: number | null;
  refillThreshold: number | null; // remind when remaining <= this
  notes: string;
  active: boolean;
  createdAt: string;
};

export type DoseLog = {
  id: string;
  medicationId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM or scheduled slot label
  status: 'taken' | 'missed' | 'skipped';
  loggedAt: string;
};

export const SICKLE_MEDS_KEY = 'iheal_sickle_meds';
export const SICKLE_DOSE_LOGS_KEY = 'iheal_sickle_dose_logs';

export const FREQUENCIES: { value: MedFrequency; label: string; slots: string[] }[] = [
  { value: 'daily', label: 'Once daily', slots: ['08:00'] },
  { value: 'twice_daily', label: 'Twice daily', slots: ['08:00', '20:00'] },
  { value: 'three_daily', label: '3 times daily', slots: ['08:00', '14:00', '20:00'] },
  { value: 'weekly', label: 'Once weekly', slots: ['08:00'] },
  { value: 'as_needed', label: 'As needed', slots: [] },
];

export function frequencyLabel(value: MedFrequency): string {
  return FREQUENCIES.find((f) => f.value === value)?.label ?? value;
}

export function defaultTimes(freq: MedFrequency): string[] {
  return [...(FREQUENCIES.find((f) => f.value === freq)?.slots ?? [])];
}

export function parseMedication(value: unknown): Medication | null {
  if (!value || typeof value !== 'object') return null;
  const item = value as Record<string, unknown>;
  if (typeof item.id !== 'string' || typeof item.name !== 'string') return null;
  const freq = isFrequency(item.frequency) ? item.frequency : 'daily';
  return {
    id: item.id,
    name: item.name,
    dose: typeof item.dose === 'string' ? item.dose : '',
    frequency: freq,
    times: Array.isArray(item.times) ? item.times.filter((t): t is string => typeof t === 'string') : defaultTimes(freq),
    pillsRemaining: typeof item.pillsRemaining === 'number' && Number.isFinite(item.pillsRemaining) ? item.pillsRemaining : null,
    refillThreshold: typeof item.refillThreshold === 'number' && Number.isFinite(item.refillThreshold) ? item.refillThreshold : null,
    notes: typeof item.notes === 'string' ? item.notes : '',
    active: typeof item.active === 'boolean' ? item.active : true,
    createdAt: typeof item.createdAt === 'string' ? item.createdAt : '',
  };
}

function isFrequency(value: unknown): value is MedFrequency {
  return value === 'daily' || value === 'twice_daily' || value === 'three_daily' || value === 'weekly' || value === 'as_needed';
}

export function parseMedications(value: unknown): Medication[] {
  if (!Array.isArray(value)) return [];
  return value.map(parseMedication).filter((m): m is Medication => m !== null);
}

export function parseDoseLog(value: unknown): DoseLog | null {
  if (!value || typeof value !== 'object') return null;
  const item = value as Record<string, unknown>;
  if (typeof item.id !== 'string' || typeof item.medicationId !== 'string' || typeof item.date !== 'string') return null;
  const status = item.status === 'taken' || item.status === 'missed' || item.status === 'skipped' ? item.status : 'taken';
  return {
    id: item.id,
    medicationId: item.medicationId,
    date: item.date,
    time: typeof item.time === 'string' ? item.time : '',
    status,
    loggedAt: typeof item.loggedAt === 'string' ? item.loggedAt : '',
  };
}

export function parseDoseLogs(value: unknown): DoseLog[] {
  if (!Array.isArray(value)) return [];
  return value.map(parseDoseLog).filter((l): l is DoseLog => l !== null);
}

export function dosesPerDay(freq: MedFrequency): number {
  if (freq === 'daily') return 1;
  if (freq === 'twice_daily') return 2;
  if (freq === 'three_daily') return 3;
  if (freq === 'weekly') return 1 / 7;
  return 0;
}

export function daysUntilRefill(med: Medication): number | null {
  if (med.pillsRemaining === null || med.pillsRemaining < 0) return null;
  const perDay = dosesPerDay(med.frequency);
  if (perDay <= 0) return null;
  return Math.floor(med.pillsRemaining / perDay);
}

export function needsRefill(med: Medication): boolean {
  if (med.pillsRemaining === null) return false;
  if (med.refillThreshold !== null) return med.pillsRemaining <= med.refillThreshold;
  // default: warn when <= 3 days left (or <= 3 pills if as-needed/unknown)
  const days = daysUntilRefill(med);
  if (days !== null) return days <= 3;
  return med.pillsRemaining <= 3;
}
