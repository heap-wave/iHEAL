'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  Globe,
  HandHeart,
  HeartPulse,
  MapPin,
  MessageCircle,
  Phone,
  Scale,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PhoneShell } from '@/components/PhoneShell';
import { ScreenHeader } from '@/components/ScreenHeader';
import { BottomNav } from '@/components/BottomNav';
import { ProviderChat } from '@/components/ProviderChat';
import { DISTRICTS } from '@/lib/accounts';
import { getProviders } from '@/lib/data';
import type { ProviderRow } from '@/lib/types';

const SERVICES = [
  {
    title: 'Medical treatment',
    description: 'Free, confidential medical care for survivors of sexual and gender-based violence.',
    icon: HeartPulse,
    bg: '#fde7ef',
    fg: '#c62857',
  },
  {
    title: 'Psychosocial care',
    description: 'Counselling and emotional support delivered with a survivor-centred approach.',
    icon: HandHeart,
    bg: '#eee7fb',
    fg: '#7b4bc9',
  },
  {
    title: 'Legal & referral support',
    description: 'Help connecting survivors to legal, protection and other essential services.',
    icon: Scale,
    bg: '#e3effd',
    fg: '#3b82f6',
  },
  {
    title: 'Economic empowerment',
    description: 'Support that helps survivors rebuild confidence and move forward in recovery.',
    icon: Sparkles,
    bg: '#e3f4ea',
    fg: '#2fa36b',
  },
] as const;

export default function RainboPage() {
  const [district, setDistrict] = useState('all');
  const [chatProvider, setChatProvider] = useState<ProviderRow | null>(null);
  const centres = useMemo(
    () =>
      getProviders().filter(
        (provider) => provider.name.toLowerCase().includes('rainbo initiative'),
      ),
    [],
  );
  const visibleCentres = useMemo(
    () => (district === 'all' ? centres : centres.filter((centre) => centre.district === district)),
    [centres, district],
  );

  return (
    <PhoneShell statusTone="dark">
      <ScreenHeader title="Rainbo Initiative" backHref="/home" />
      <div className="app-scroll bg-[#f8f7fd]">
        <div className="px-4 pb-6 pt-4">
          <div className="overflow-hidden rounded-[20px] bg-[linear-gradient(135deg,#8f2452_0%,#c62857_55%,#e35d7f_100%)] p-4 text-white shadow-[0_14px_30px_-18px_rgba(198,40,87,0.65)]">
            <div className="flex items-start gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white p-1">
                <img src="/images/rainbo-initiative.jpeg" alt="Rainbo Initiative logo" className="h-full w-full object-contain" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/75">SGBV response & prevention</p>
                <h1 className="mt-1 text-[20px] font-bold leading-tight tracking-tight">Rainbo Initiative</h1>
                <p className="mt-2 text-[11px] leading-relaxed text-white/90">
                  Rainbo Initiative is a national non-governmental organisation dedicated to responding to and preventing
                  sexual and gender-based violence (SGBV). Through its seven Rainbo Centres in Sierra Leone, it provides
                  free, confidential, survivor-centred support.
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/rainbo/website"
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-[10px] font-semibold text-[#8f2452]"
              >
                <Globe size={13} /> Visit website
              </Link>
              <Link
                href="/assistant"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-2 text-[10px] font-semibold text-white ring-1 ring-white/25"
              >
                <Sparkles size={13} /> iHEAL Assistant
              </Link>
              <a
                href="tel:599"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-2 text-[10px] font-semibold text-white ring-1 ring-white/25"
              >
                <Phone size={13} /> Toll-free 599
              </a>
              <Link
                href="/rainbo/staff/login"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-2 text-[10px] font-semibold text-white ring-1 ring-white/25"
              >
                <ShieldCheck size={13} /> Staff portal
              </Link>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
            {SERVICES.map((service) => {
              const Icon = service.icon;
              return (
                <div key={service.title} className="rounded-[16px] bg-white p-3 shadow-sm ring-1 ring-[#efeaf9]">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: service.bg, color: service.fg }}>
                    <Icon size={18} />
                  </span>
                  <p className="mt-2 text-[11px] font-semibold text-ink-900">{service.title}</p>
                  <p className="mt-1 text-[9.5px] leading-relaxed text-ink-500">{service.description}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-4 card p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-[14px] font-bold text-ink-900">Find a Rainbo Centre</h2>
                <p className="mt-0.5 text-[10px] text-ink-500">Seven Rainbo Centres across Sierra Leone. Filter by district.</p>
              </div>
              <span className="rounded-full bg-[#fdecef] px-2.5 py-1 text-[9px] font-semibold text-[#c62857]">{visibleCentres.length} shown</span>
            </div>
            <label htmlFor="rainbo-district" className="mt-3 mb-1 block text-[10px] font-semibold text-ink-600">Select District</label>
            <select
              id="rainbo-district"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="input h-[42px] w-full bg-[#f5f4fb] text-[12px]"
              aria-label="Select Rainbo district"
            >
              <option value="all">All Districts</option>
              {DISTRICTS.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>

            <div className="mt-3 space-y-2.5">
              {visibleCentres.map((centre) => (
                <div key={centre.id} className="rounded-xl border border-[#ece8f6] bg-[#fcfbff] p-3">
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#fdecef] text-[#c62857]">
                      <MapPin size={15} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11.5px] font-semibold text-ink-900">{centre.name}</p>
                      <p className="text-[9.5px] text-ink-500">{centre.address}, {centre.district}</p>
                      <p className="mt-1 text-[9.5px] leading-relaxed text-ink-500">{centre.services}</p>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    <a href={`tel:${centre.phone.replace(/\s/g, '')}`} className="btn btn-soft text-[9.5px]">Call</a>
                    <button type="button" className="btn btn-soft text-[9.5px]" onClick={() => setChatProvider(centre)}>
                      <MessageCircle size={12} /> Chat
                    </button>
                    <Link href={`/referral/new?provider=${centre.id}`} className="btn btn-primary text-[9.5px]">Refer</Link>
                  </div>
                </div>
              ))}
              {visibleCentres.length === 0 && (
                <div className="rounded-xl bg-[#f8f6fd] p-4 text-center text-[10.5px] text-ink-500">
                  No Rainbo Centre listed for this district in the current directory. Try another district or contact Rainbo Initiative directly.
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 rounded-[16px] border border-[#f6dce5] bg-[#fff7fa] p-4">
            <p className="text-[11px] font-semibold text-[#8f2452]">Need urgent help?</p>
            <p className="mt-1 text-[10px] leading-relaxed text-ink-600">
              If you are in immediate danger, call 999 or 112. You can also use Find Support to locate nearby services.
            </p>
            <div className="mt-3 flex gap-2">
              <Link href="/find-support" className="btn btn-primary text-[10px]">Find Support</Link>
              <Link href="/safe-support" className="btn btn-soft text-[10px]">Safe Support</Link>
            </div>
          </div>
        </div>
      </div>

      <ProviderChat provider={chatProvider} open={chatProvider !== null} onClose={() => setChatProvider(null)} />
      <BottomNav />
    </PhoneShell>
  );
}
