'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Calendar, MapPin, Shield, Sun, UserRound } from 'lucide-react';
import { PhoneShell } from '@/components/PhoneShell';
import { ScreenHeader } from '@/components/ScreenHeader';
import { BottomNav } from '@/components/BottomNav';

export default function MorePage() {
  const [name, setName] = useState('Fatmata');
  const [email, setEmail] = useState('fatmata@iheal.sl');

  useEffect(() => {
    const stored = localStorage.getItem('iheal_name');
    if (stored) setName(stored.split(' ')[0]);
    const storedEmail = localStorage.getItem('iheal_email');
    if (storedEmail) setEmail(storedEmail);
  }, []);

  return (
    <PhoneShell statusTone="dark">
      <ScreenHeader
        title="More"
        backHref="/home"
        right={null}
      />
      <div className="app-scroll bg-white">
        <div className="px-4 pb-6 pt-4">
          {/* User profile */}
          <div className="mb-4 border-b border-[#f6e3c8] pb-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-brand-50 flex items-center justify-center">
                <UserRound size={24} className="text-brand-600" />
              </div>
              <div>
                <p className="text-[13px] font-semibold text-ink-900">{name}</p>
                <p className="text-[10px] text-ink-500">{email}</p>
              </div>
            </div>
          </div>

          {/* Quick action tiles */}
          <div className="grid grid-cols-2 gap-3 mb-4 sm:grid-cols-3 lg:grid-cols-4">
            <Link
              href="/cycle"
              className="rounded-xl bg-[#fde7ef] p-4 transition-transform hover:transform-y-[-2px] border border-[#fde7ef]"
            >
              <span className="h-6 w-6 items-center justify-center rounded-full bg-[#fde7ef] text-[#e93b74]">
                <Calendar size={20} />
              </span>
              <div>
                <p className="text-[11px] font-medium text-ink-900">Cycle Tracker</p>
                <p className="text-[9px] text-ink-400">Track your period and predict next</p>
              </div>
            </Link>

            <Link
              href="/find-support"
              className="rounded-xl bg-[#e3effd] p-4 transition-transform hover:transform-y-[-2px] border border-[#e3effd]"
            >
              <span className="h-6 w-6 items-center justify-center rounded-full bg-[#e3effd] text-[#3b82f6]">
                <MapPin size={20} />
              </span>
              <div>
                <p className="text-[11px] font-medium text-ink-900">Find Support</p>
                <p className="text-[9px] text-ink-400">Verified services near you</p>
              </div>
            </Link>

            <Link
              href="/rights"
              className="rounded-xl bg-[#eee7fb] p-4 transition-transform hover:transform-y-[-2px] border border-[#eee7fb]"
            >
              <span className="h-6 w-6 items-center justify-center rounded-full bg-[#eee7fb] text-[#7b4bc9]">
                <Shield size={20} />
              </span>
              <div>
                <p className="text-[11px] font-medium text-ink-900">Rights & Legal</p>
                <p className="text-[9px] text-ink-400">Know your rights</p>
              </div>
            </Link>

            <Link
              href="/feel-better"
              className="rounded-xl bg-[#e3f4ea] p-4 transition-transform hover:transform-y-[-2px] border border-[#e3f4ea]"
            >
              <span className="h-6 w-6 items-center justify-center rounded-full bg-[#e3f4ea] text-[#2fa36b]">
                <Sun size={20} />
              </span>
              <div>
                <p className="text-[11px] font-medium text-ink-900">Feel Better</p>
                <p className="text-[9px] text-ink-400">Coping tools & support</p>
              </div>
            </Link>
          </div>

          {/* Settings section */}
          <div className="mb-4 border-b border-[#f6e3c8] pb-3">
            <h3 className="text-[11px] font-semibold text-ink-700 mb-3">Account</h3>
            <div className="space-y-2">
              <Link
                href="/change-password"
                className="w-full flex items-center justify-between rounded-xl px-4 py-2.5 text-[11px] font-medium text-ink-700 hover:text-brand-700 transition-colors"
              >
                Change Password
              </Link>
              <Link
                href="/notifications"
                className="w-full flex items-center justify-between rounded-xl px-4 py-2.5 text-[11px] font-medium text-ink-700 hover:text-brand-700 transition-colors"
              >
                Notifications
              </Link>
              <Link
                href="/privacy"
                className="w-full flex items-center justify-between rounded-xl px-4 py-2.5 text-[11px] font-medium text-ink-700 hover:text-brand-700 transition-colors"
              >
                Privacy & Safety
              </Link>
              <Link
                href="/logout"
                className="w-full flex items-center justify-between rounded-xl px-4 py-2.5 text-[11px] font-medium text-ink-700 hover:text-brand-700 transition-colors"
              >
                Log Out
              </Link>
            </div>
          </div>
        </div>
      </div>

      <BottomNav />
    </PhoneShell>
  );
}