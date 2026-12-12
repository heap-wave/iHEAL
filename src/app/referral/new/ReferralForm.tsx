'use client';

import { useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, MapPin, ShieldCheck } from 'lucide-react';
import { PhoneShell } from '@/components/PhoneShell';
import { ScreenHeader } from '@/components/ScreenHeader';
import { getProviders } from '@/lib/data';

const SERVICES = ['Healthcare', 'Legal', 'Counselling', 'GBV Response'] as const;

export default function ReferralForm({ providerId }: { providerId?: number }) {
  const providers = useMemo(() => getProviders(), []);
  const initialProvider = providers.find((provider) => provider.id === providerId);
  const [service, setService] = useState(initialProvider?.category ?? '');
  const [providerName, setProviderName] = useState(initialProvider?.name ?? '');
  const [preferredContact, setPreferredContact] = useState('Phone call');
  const [contactValue, setContactValue] = useState('');
  const [notes, setNotes] = useState('');
  const [consent, setConsent] = useState(true);
  const [submitted, setSubmitted] = useState<string | null>(null);

  const availableProviders = service ? providers.filter((provider) => provider.category === service) : providers;

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const provider = providers.find((item) => item.name === providerName);
    const reference = `REF-${Date.now().toString().slice(-6)}`;
    const referral = {
      id: Date.now(),
      reference,
      user_name: localStorage.getItem('iheal_name') ?? 'Guest user',
      service,
      provider_id: provider?.id ?? null,
      provider_name: providerName,
      status: 'pending',
      preferred_contact: preferredContact,
      contact_value: contactValue,
      notes,
      consent: consent ? 1 : 0,
      date: new Date().toISOString().slice(0, 10),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    try {
      const existing = JSON.parse(localStorage.getItem('iheal_referrals') ?? '[]');
      localStorage.setItem('iheal_referrals', JSON.stringify([referral, ...(Array.isArray(existing) ? existing : [])]));
    } catch {
      localStorage.setItem('iheal_referrals', JSON.stringify([referral]));
    }
    setSubmitted(reference);
  }

  if (submitted) {
    return (
      <PhoneShell statusTone="dark">
        <ScreenHeader title="Referral Sent" backHref="/find-support" />
        <div className="app-scroll flex flex-col items-center bg-[#f7f6fd] px-6 py-12 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#e6f7ee] text-[#2fa36b]">
            <CheckCircle2 size={34} />
          </span>
          <h1 className="mt-4 text-[18px] font-bold text-ink-900">Request submitted</h1>
          <p className="mt-2 text-[11.5px] leading-relaxed text-ink-500">
            Your referral reference is <strong className="text-ink-900">{submitted}</strong>. The provider will contact you through your preferred method.
          </p>
          <Link href="/find-support" className="btn btn-primary mt-6 w-full text-[11px]">Back to Find Support</Link>
        </div>
      </PhoneShell>
    );
  }

  return (
    <PhoneShell statusTone="dark">
      <ScreenHeader title="Request Referral" backHref="/find-support" />
      <div className="app-scroll bg-white">
        <div className="px-4 pb-6 pt-3">
          <div className="card mb-4 flex items-center gap-3 p-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><MapPin size={19} /></span>
            <div>
              <p className="text-[12px] font-semibold text-ink-900">Connect with a verified service</p>
              <p className="mt-0.5 text-[10px] leading-relaxed text-ink-500">We will send your request with your consent.</p>
            </div>
          </div>

          <form onSubmit={onSubmit} className="space-y-3">
            <div>
              <label className="label text-[10px] text-ink-700">Service needed</label>
              <select className="input mt-1 !py-2.5 text-[12px]" aria-label="Service needed" value={service} onChange={(event) => {
                setService(event.target.value);
                setProviderName('');
              }} required>
                <option value="">Select a service</option>
                {SERVICES.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </div>
            <div>
              <label className="label text-[10px] text-ink-700">Provider</label>
              <select className="input mt-1 !py-2.5 text-[12px]" aria-label="Provider" value={providerName} onChange={(event) => setProviderName(event.target.value)} required>
                <option value="">Select provider</option>
                {availableProviders.map((provider) => <option key={provider.id} value={provider.name}>{provider.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label text-[10px] text-ink-700">Preferred contact</label>
              <select className="input mt-1 !py-2.5 text-[12px]" aria-label="Preferred contact" value={preferredContact} onChange={(event) => setPreferredContact(event.target.value)}>
                <option value="Phone call">Phone call</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="SMS">SMS</option>
              </select>
            </div>
            <div>
              <label className="label text-[10px] text-ink-700">Phone number or contact details</label>
              <input className="input mt-1 !py-2.5 text-[12px]" aria-label="Phone number or contact details" type="text" inputMode="tel" maxLength={12} value={contactValue} onChange={(event) => setContactValue(event.target.value.replace(/[^\d+\s-]/g, '').slice(0, 12))} placeholder="+232 76 ..." required />
              <p className="mt-1 text-[9px] text-ink-500">Maximum 12 digits/characters.</p>
            </div>
            <div>
              <label className="label text-[10px] text-ink-700">Anything you would like the provider to know?</label>
              <textarea className="input mt-1 !h-[68px] !py-2.5 resize-none text-[12px]" aria-label="Notes" rows={2} value={notes} onChange={(event) => setNotes(event.target.value)} />
            </div>
            <label className="flex items-start gap-2 rounded-xl bg-[#faf8ff] p-2.5 text-[10px] leading-relaxed text-ink-600">
              <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-0.5 accent-[#5b2bb5]" required />
              I consent to iHEAL sharing these details with the selected provider.
            </label>
            <div className="sticky bottom-0 -mx-1 bg-white px-1 pb-1 pt-2">
              <button type="submit" className="btn btn-primary h-[44px] w-full text-[11px]">Submit Referral <ArrowRight size={14} /></button>
            </div>
          </form>

          <p className="mt-5 flex items-center justify-center gap-1.5 text-[9px] leading-relaxed text-ink-500">
            <ShieldCheck size={12} className="text-[#2fa36b]" /> Your request is private and only shared with the selected provider.
          </p>
        </div>
      </div>
    </PhoneShell>
  );
}
