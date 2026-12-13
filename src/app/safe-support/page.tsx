'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Shield, ShieldCheck, LifeBuoy } from 'lucide-react';
import { PhoneShell } from '@/components/PhoneShell';
import { ScreenHeader } from '@/components/ScreenHeader';
import { BottomNav } from '@/components/BottomNav';
import { Accordion } from '@/components/ui';
import { getReferrals } from '@/lib/data';
import { formatDate } from '@/lib/utils';

const SAFE_SUPPORT_FAQS = [
  {
    question: 'I am experiencing violence or abuse. What should I do first?',
    answer:
      'If you are in immediate danger, try to get to a safe place and call the police on 999 or the national emergency line on 112. The app cannot send help for you, but you can use Find Support to locate nearby services.',
  },
  {
    question: 'Can I use iHEAL if someone is checking my phone?',
    answer:
      'Consider using a private browser window and clearing your history. A quick-exit button cannot erase network or device records. Read our device-safety guidance in More → Privacy & safety.',
  },
  {
    question: 'Will anyone find out I am looking at this information?',
    answer:
      'Services should explain who they will tell and why. Where a child may be at risk, professionals may have a legal duty to act. Ask the service what will happen before you share details.',
  },
  {
    question: 'I am not ready to leave. Can I still get help?',
    answer:
      'You can still speak to a counsellor, get legal information and make a safety plan. The decision is yours. In immediate danger, call 999 or 112.',
  },
];

export default function SafeSupportPage() {
  const [referrals, setReferrals] = useState<{
    reference: string;
    user_name: string;
    service: string;
    status: string;
    date: string;
  }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setReferrals(
      getReferrals().map((row) => ({
        reference: row.reference,
        user_name: row.user_name,
        service: row.service,
        status: row.status,
        date: row.date ? formatDate(row.date) : '',
      })),
    );
    setLoading(false);
  }, []);

  return (
    <PhoneShell statusTone="dark">
      <ScreenHeader
        title="Safe Support"
        backHref="/home"
        right={null}
      />
      <div className="app-scroll bg-white">
        <div className="px-4 pb-6 pt-4">
          <div>
            {loading ? (
              <p className="mt-6 text-center text-[11px] text-ink-500">
                Loading safety resources…
              </p>
            ) : null}
          </div>

          <Accordion items={SAFE_SUPPORT_FAQS} />

          {loading ? null : (
            <div className="mt-6">
              <h2 className="text-[15px] font-bold tracking-tight text-ink-900 mb-3">
                Recent Referrals
              </h2>
              <div className="space-y-2">
                {referrals.map((r) => (
                  <div
                    key={r.reference}
                    className="flex items-center justify-between rounded-xl border border-[#f0edf8] px-3.5 py-3"
                  >
                    <div>
                      <p className="text-[11.5px] font-semibold text-ink-900">
                        {r.user_name}
                      </p>
                      <p className="text-[9px] text-ink-500">
                        {r.service} · {r.status}
                      </p>
                    </div>
                    <span className="text-[9px] text-ink-400">{r.date}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <BottomNav />
    </PhoneShell>
  );
}