'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  Bell,
  ChevronRight,
  Droplet,
  Dna,
  Flower2,
  Heart,
  MapPin,
  MessageCircleHeart,
  Scale,
  Shield,
} from 'lucide-react';
import { PhoneShell } from '@/components/PhoneShell';
import { BottomNav } from '@/components/BottomNav';
import { Sheet } from '@/components/ui';

const TILES = [
  {
    href: '/care',
    label: 'Care & Wellness',
    icon: Heart,
    bg: '#fde7ef',
    fg: '#e93b74',
    fill: true,
  },
  {
    href: '/safe-support',
    label: 'Safe Support',
    icon: Shield,
    bg: '#e3effd',
    fg: '#3b82f6',
    fill: true,
  },
  {
    href: '/cycle',
    label: 'Cycle Tracker',
    icon: Droplet,
    bg: '#e3f4ea',
    fg: '#2fa36b',
    fill: true,
  },
  {
    href: '/rights',
    label: 'Rights & Legal Help',
    icon: Scale,
    bg: '#eee7fb',
    fg: '#7b4bc9',
    fill: false,
  },
  {
    href: '/feel-better',
    label: 'Feel Better',
    icon: Flower2,
    bg: '#fde7ef',
    fg: '#e93b74',
    fill: true,
  },
  {
    href: '/find-support',
    label: 'Find Support',
    icon: MapPin,
    bg: '#fdf1da',
    fg: '#e0961f',
    fill: true,
  },
  {
    href: '/care/sickle-cell',
    label: 'Sickle Cell',
    icon: Dna,
    bg: '#fdecef',
    fg: '#c62857',
    fill: false,
  },
  {
    href: '/rainbo',
    label: 'Rainbo Initiative',
    image: '/images/rainbo-initiative.jpeg',
    bg: '#fdecef',
    fg: '#c62857',
  },
  {
    href: '/assistant',
    label: 'iHEAL Assistant',
    icon: MessageCircleHeart,
    bg: '#ece7fd',
    fg: '#5b2bb5',
    fill: false,
  },
];

export default function HomePage() {
  const [name, setName] = useState('Fatmata');
  const [bellOpen, setBellOpen] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('iheal_name');
    if (stored) setName(stored.split(' ')[0]);
  }, []);

  return (
    <PhoneShell statusTone="light">
      <div className="app-scroll bg-[#f8f7fd]">
        <div className="mx-auto max-w-[1100px] px-5 pb-7 pt-3 sm:px-8 sm:pt-6 lg:px-10">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-[22px] font-bold leading-tight tracking-[-0.03em] text-ink-900 sm:text-[28px] lg:text-[32px]">
                Hello, {name}
              </h1>
              <p className="mt-0.5 text-[10.5px] text-ink-500 sm:text-[13px]">You are safe here.</p>
            </div>
            <button
              type="button"
              onClick={() => setBellOpen(true)}
              className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white text-brand-800 shadow-sm ring-1 ring-[#efeaf9]"
              aria-label="Notifications"
            >
              <Bell size={17} />
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#e93b74] ring-2 ring-white" />
            </button>
          </div>

          {/* Banner */}
          <Link
            href="/learn"
            className="relative mt-4 block min-h-[184px] overflow-hidden rounded-[18px] bg-[#3b1e8d] shadow-[0_12px_26px_-16px_rgba(60,31,142,0.7)] sm:h-[184px]"
          >
            <div className="absolute inset-0 bg-[linear-gradient(105deg,#4b2394_0%,#40208d_42%,#6b3bbd_70%,#3b1e8d_100%)]" />
            <div className="pattern-soft absolute inset-0 opacity-35" />
            <div className="absolute inset-y-0 right-0 z-[2] flex items-end justify-end gap-0 pr-1">
              <img
                src="/images/eunice-home.webp"
                alt="A smiling health worker"
                className="h-[150px] w-auto max-w-[38%] object-contain object-bottom brightness-[1.04] contrast-[1.08] saturate-[1.02] drop-shadow-[0_8px_12px_rgba(20,10,50,0.24)] min-[360px]:h-[164px]"
              />
              <img
                src="/images/doctor-home.webp"
                alt="A smiling doctor"
                className="h-[162px] w-auto max-w-[42%] object-contain object-bottom brightness-[1.05] contrast-[1.08] saturate-[1.02] drop-shadow-[0_8px_12px_rgba(20,10,50,0.24)] min-[360px]:h-[178px]"
              />
            </div>
            <div className="absolute inset-0 z-[1] bg-[linear-gradient(to_right,rgba(59,30,141,0.97)_0%,rgba(59,30,141,0.86)_40%,rgba(59,30,141,0.30)_62%,rgba(59,30,141,0.08)_100%)]" />
            <div className="absolute inset-0 z-10 flex flex-col items-start justify-center p-4 pr-[46%] sm:p-8 sm:pr-[40%] lg:p-12 lg:pr-[36%]">
              <p className="max-w-[64%] text-[13.5px] font-medium leading-[1.28] tracking-[-0.01em] text-white min-[360px]:max-w-none min-[360px]:text-[14.5px] sm:max-w-lg sm:text-[20px] lg:max-w-2xl lg:text-[26px]">
                Together for a Healthier, Safer and More Empowered Sierra Leone
              </p>
              <span className="mt-2.5 inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-[9.5px] font-medium text-brand-800 sm:mt-4 sm:px-4 sm:py-2 sm:text-[12px]">
                Learn More <ChevronRight size={11} />
              </span>
            </div>
          </Link>

          {/* Quick access */}
          <h2 className="mb-3 mt-5 text-[15px] font-bold tracking-tight text-ink-900 sm:mt-7 sm:text-[19px]">Quick Access</h2>
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 lg:grid-cols-9 sm:gap-3.5">
            {TILES.map((tile) => {
              const Icon = tile.icon;
              return (
                <Link
                  key={tile.href}
                  href={tile.href}
                  className="group flex min-h-[118px] flex-col items-center justify-center rounded-[16px] px-1.5 py-3 text-center transition-transform active:scale-[0.97] sm:min-h-[140px] sm:px-3 sm:py-4"
                  style={{ background: tile.bg }}
                >
                  <span className="mb-2.5 flex h-14 w-14 items-center justify-center rounded-full bg-white/70 shadow-[0_1px_0_rgba(255,255,255,0.75)_inset] overflow-hidden sm:mb-3 sm:h-16 sm:w-16">
                    {'image' in tile && tile.image ? (
                      <img src={tile.image} alt="" className="h-full w-full object-cover" />
                    ) : (() => {
                      const Icon = tile.icon;
                      return Icon ? <Icon size={28} strokeWidth={2.1} style={{ color: tile.fg }} fill={tile.fill ? tile.fg : 'none'} /> : null;
                    })()}
                  </span>
                  <span className="text-[10.5px] font-semibold leading-[1.25] text-ink-900 sm:text-[12px]">{tile.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Quick help */}
          <Link
            href="/quick-help"
            className="mt-4 flex items-center gap-3 rounded-[16px] border border-[#f6e3c8] bg-[#fdf5e8] px-4 py-3.5"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#e0961f] shadow-sm">
              <Shield size={17} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[11.5px] font-semibold text-ink-900">Need help right now?</span>
              <span className="block text-[9.5px] text-ink-500">Open quick help — no sign-in needed.</span>
            </span>
            <ChevronRight size={15} className="text-[#c99b45]" />
          </Link>
        </div>
      </div>

      <BottomNav />

      <Sheet open={bellOpen} onClose={() => setBellOpen(false)} title="Notifications" eyebrow="Your space">
        <div className="rounded-2xl bg-[#f8f6fd] p-4">
          <p className="text-[12px] font-semibold text-ink-900">No new alerts</p>
          <p className="mt-1 text-[11px] leading-relaxed text-ink-500">
            We keep sensitive notifications off by default. You will only see messages you have chosen to receive, and they will
            never mention abuse, reproductive health or legal support.
          </p>
        </div>
        <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-[#fdf5e8] px-3.5 py-3 text-[10.5px] leading-relaxed text-[#7a5a1d]">
          <Shield size={15} className="mt-0.5 shrink-0" />
          If someone else uses your phone, you can clear this app&apos;s history in More → Privacy & safety.
        </div>
      </Sheet>
    </PhoneShell>
  );
}
