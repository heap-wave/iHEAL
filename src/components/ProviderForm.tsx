'use client';

import { useState, type FormEvent } from 'react';
import { nextProviderId, nowIso } from '@/lib/admin-data';
import { DISTRICTS } from '@/lib/accounts';
import { PROVIDER_CATEGORIES } from '@/lib/types';
import type { ProviderRow } from '@/lib/types';

export function ProviderForm({ initial, onSaved }: { initial?: ProviderRow; onSaved: (row: ProviderRow) => void | Promise<void> }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [name, setName] = useState(initial?.name ?? '');
  const [category, setCategory] = useState(initial?.category ?? PROVIDER_CATEGORIES[0]);
  const [district, setDistrict] = useState(initial?.district ?? DISTRICTS[0]);
  const [community, setCommunity] = useState(initial?.community ?? '');
  const [address, setAddress] = useState(initial?.address ?? '');
  const [phone, setPhone] = useState(initial?.phone ?? '');
  const [email, setEmail] = useState(initial?.email ?? '');
  const [hours, setHours] = useState(initial?.hours ?? '');
  const [services, setServices] = useState(initial?.services ?? '');
  const [languages, setLanguages] = useState(initial?.languages ?? 'English, Krio');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [eligibility, setEligibility] = useState(initial?.eligibility ?? '');
  const [referralProcedure, setReferralProcedure] = useState(initial?.referral_procedure ?? '');
  const [verificationStatus, setVerificationStatus] = useState(initial?.verification_status ?? 'verified');
  const [isOnline, setIsOnline] = useState(initial?.is_online === 1);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const timestamp = nowIso();
    setSaving(true);
    setError('');
    try {
      await onSaved({
      id: initial?.id ?? nextProviderId(),
      name: name.trim(),
      category,
      district,
      community: community.trim() || null,
      address: address.trim(),
      description: description.trim(),
      phone: phone.trim(),
      email: email.trim() || null,
      hours: hours.trim(),
      distance_km: initial?.distance_km ?? null,
      open_now: isOnline ? 1 : 0,
      lat: initial?.lat ?? null,
      lng: initial?.lng ?? null,
      services: services.trim(),
      languages: languages.trim(),
      eligibility: eligibility.trim() || null,
      referral_procedure: referralProcedure.trim() || null,
      verification_status: verificationStatus,
      verification_date: initial?.verification_date ?? timestamp.slice(0, 10),
      verified_by: initial?.verified_by ?? 'iHEAL admin',
        is_online: isOnline ? 1 : 0,
        last_seen: timestamp,
        created_at: initial?.created_at ?? timestamp,
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save this provider.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="admin-card space-y-4 p-4 sm:p-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Provider name</span>
          <input className="admin-input h-10" value={name} onChange={(event) => setName(event.target.value)} required />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Category</span>
          <select className="admin-input h-10" value={category} onChange={(event) => setCategory(event.target.value)}>
            {PROVIDER_CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">District</span>
          <select className="admin-input h-10" value={district} onChange={(event) => setDistrict(event.target.value)}>
            {DISTRICTS.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Community / town</span>
          <input className="admin-input h-10" value={community} onChange={(event) => setCommunity(event.target.value)} />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Address</span>
          <input className="admin-input h-10" value={address} onChange={(event) => setAddress(event.target.value)} required />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Phone</span>
          <input className="admin-input h-10" type="tel" inputMode="tel" maxLength={12} value={phone} onChange={(event) => setPhone(event.target.value.replace(/[^\d+\s-]/g, '').slice(0, 12))} required />
          <p className="mt-1 text-[9px] text-ink-500">Max 12 characters.</p>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Email</span>
          <input className="admin-input h-10" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Opening hours</span>
          <input className="admin-input h-10" value={hours} onChange={(event) => setHours(event.target.value)} required />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Languages</span>
          <input className="admin-input h-10" value={languages} onChange={(event) => setLanguages(event.target.value)} />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Services</span>
          <input className="admin-input h-10" value={services} onChange={(event) => setServices(event.target.value)} required />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Description</span>
          <textarea className="admin-input min-h-[100px] resize-y" value={description} onChange={(event) => setDescription(event.target.value)} required />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Eligibility</span>
          <input className="admin-input h-10" value={eligibility} onChange={(event) => setEligibility(event.target.value)} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Referral procedure</span>
          <input className="admin-input h-10" value={referralProcedure} onChange={(event) => setReferralProcedure(event.target.value)} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-semibold text-ink-600">Verification status</span>
          <select className="admin-input h-10" value={verificationStatus} onChange={(event) => setVerificationStatus(event.target.value)}>
            <option value="verified">Verified</option>
            <option value="pending">Pending</option>
          </select>
        </label>
        <label className="flex items-center gap-2 pt-6 text-[10.5px] font-semibold text-ink-600">
          <input type="checkbox" checked={isOnline} onChange={(event) => setIsOnline(event.target.checked)} />
          Available for chat now
        </label>
      </div>
      {error && <p role="alert" className="text-[9.5px] font-semibold text-[#b42318]">{error}</p>}
      <button type="submit" disabled={saving} className="btn btn-primary h-10 text-[10.5px] disabled:opacity-60">
        {saving ? 'Saving…' : 'Save provider'}
      </button>
    </form>
  );
}
