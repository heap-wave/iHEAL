'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, UserRound } from 'lucide-react';
import { PhoneShell } from '@/components/PhoneShell';
import { ScreenHeader } from '@/components/ScreenHeader';
import { BottomNav } from '@/components/BottomNav';
import { Toast } from '@/components/ui';
import {
  BLOOD_GROUPS,
  EMPTY_PROFILE,
  HEIGHTS,
  SICKLE_PROFILE_KEY,
  SICKLE_TYPES,
  WEIGHTS,
  parseProfile,
  type SickleProfile,
} from '@/lib/sickle';

export function SickleCellProfileForm() {
  const [profile, setProfile] = useState<SickleProfile>(EMPTY_PROFILE);
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SICKLE_PROFILE_KEY);
      const stored = raw ? parseProfile(JSON.parse(raw)) : null;
      if (stored) setProfile(stored);
    } catch {
      // ignore malformed local data
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  function update(key: keyof SickleProfile, value: string) {
    setProfile((current) => ({ ...current, [key]: value }));
  }

  function save() {
    if (!profile.firstName.trim()) {
      setToast('Add a first name or nickname first.');
      return;
    }
    try {
      localStorage.setItem(SICKLE_PROFILE_KEY, JSON.stringify(profile));
      setToast('Saved on this device.');
    } catch {
      setToast('Could not save. Check device storage.');
    }
  }

  return (
    <PhoneShell statusTone="dark">
      <ScreenHeader title="Personal details" backHref="/care/sickle-cell" />
      <div className="app-scroll bg-[#f7f6fd]">
        <div className="px-4 pb-10 pt-4">
          <div className="card p-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#fdecef] text-[#c62857]">
              <UserRound size={20} />
            </span>
            <h1 className="mt-3 text-[14px] font-bold text-ink-900">A few details to personalise your tracking</h1>
            <p className="mt-1 text-[10.5px] leading-relaxed text-ink-500">
              You can edit any of these later from Profile. These details stay on this device and are not sent to administrators.
            </p>
          </div>

          {hydrated && (
            <section className="card mt-4 space-y-3.5 p-4">
              <div>
                <label htmlFor="sickle-profile-name" className="text-[10px] font-semibold text-ink-600">
                  Your first name or nickname
                </label>
                <input
                  id="sickle-profile-name"
                  type="text"
                  value={profile.firstName}
                  onChange={(event) => update('firstName', event.target.value)}
                  placeholder="e.g. Aminata"
                  autoComplete="given-name"
                  className="input mt-1 h-[42px] w-full bg-[#f5f4fb] text-[12px]"
                />
              </div>

              <div>
                <label htmlFor="sickle-profile-age" className="text-[10px] font-semibold text-ink-600">
                  Age
                </label>
                <div className="relative mt-1">
                  <input
                    id="sickle-profile-age"
                    type="number"
                    min={0}
                    max={120}
                    value={profile.age}
                    onChange={(event) => update('age', event.target.value)}
                    placeholder="12"
                    className="input h-[42px] w-full bg-[#f5f4fb] pr-16 text-[12px]"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-ink-500">years</span>
                </div>
              </div>

              <div>
                <label htmlFor="sickle-profile-weight" className="text-[10px] font-semibold text-ink-600">
                  Weight (kg)
                </label>
                <select
                  id="sickle-profile-weight"
                  value={profile.weightKg}
                  onChange={(event) => update('weightKg', event.target.value)}
                  className="input mt-1 h-[42px] w-full bg-[#f5f4fb] text-[12px]"
                >
                  <option value="">Select…</option>
                  {WEIGHTS.map((weight) => (
                    <option key={weight} value={weight}>{weight}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="sickle-profile-height" className="text-[10px] font-semibold text-ink-600">
                  Height (cm)
                </label>
                <select
                  id="sickle-profile-height"
                  value={profile.heightCm}
                  onChange={(event) => update('heightCm', event.target.value)}
                  className="input mt-1 h-[42px] w-full bg-[#f5f4fb] text-[12px]"
                >
                  <option value="">Select…</option>
                  {HEIGHTS.map((height) => (
                    <option key={height} value={height}>{height}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="sickle-profile-blood" className="text-[10px] font-semibold text-ink-600">
                  Blood group
                </label>
                <select
                  id="sickle-profile-blood"
                  value={profile.bloodGroup}
                  onChange={(event) => update('bloodGroup', event.target.value)}
                  className="input mt-1 h-[42px] w-full bg-[#f5f4fb] text-[12px]"
                >
                  <option value="">Select…</option>
                  {BLOOD_GROUPS.map((group) => (
                    <option key={group} value={group}>{group}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="sickle-profile-type" className="text-[10px] font-semibold text-ink-600">
                  Sickle cell type
                </label>
                <select
                  id="sickle-profile-type"
                  value={profile.sickleType}
                  onChange={(event) => update('sickleType', event.target.value)}
                  className="input mt-1 h-[42px] w-full bg-[#f5f4fb] text-[12px]"
                >
                  <option value="">Select…</option>
                  {SICKLE_TYPES.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <button type="button" onClick={save} className="btn btn-primary w-full">
                Save details
              </button>
              {toast && <p className="text-center text-[10px] font-semibold text-[#2fa36b]">{toast}</p>}
            </section>
          )}

          <Link
            href="/care/sickle-cell/trends"
            className="mt-4 flex items-center gap-3 rounded-[16px] border border-[#e6e2f1] bg-white px-4 py-3.5"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-[12px] font-semibold text-ink-900">Go to Trends</span>
              <span className="mt-0.5 block text-[9.5px] text-ink-500">See your blood values and wellbeing over time.</span>
            </span>
            <ArrowRight size={17} className="text-ink-500" />
          </Link>

          <p className="mt-4 px-1 text-[9px] leading-relaxed text-ink-500">
            Health information only. Your details are a personal record, not a diagnosis. Ask a health worker about your own care.
          </p>
        </div>
      </div>
      <BottomNav />
    </PhoneShell>
  );
}
