'use client';

import { useRouter } from 'next/navigation';
import { LogOut, ShieldCheck } from 'lucide-react';
import { PhoneShell } from '@/components/PhoneShell';
import { ScreenHeader } from '@/components/ScreenHeader';

export default function LogoutPage() {
  const router = useRouter();

  async function confirmLogout() {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
    } catch {
      // continue with local cleanup
    }
    try {
      localStorage.removeItem('iheal_name');
      localStorage.removeItem('iheal_email');
      localStorage.removeItem('iheal_identifier');
      localStorage.removeItem('iheal_account_id');
      localStorage.removeItem('iheal_role');
    } catch {}
    router.replace('/login');
    router.refresh();
  }

  return (
    <PhoneShell statusTone="dark">
      <ScreenHeader title="Log Out" backHref="/more" />
      <div className="app-scroll flex h-full flex-col bg-[#f7f6fd] px-6 pb-8 pt-7">
        <div className="card flex flex-col items-center px-5 py-7 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#fde7ef] text-[#c62a5e]">
            <LogOut size={30} />
          </span>
          <p className="eyebrow mt-5">Confirm sign out</p>
          <h1 className="mt-2 text-[18px] font-bold tracking-tight text-ink-900">Log out of iHEAL?</h1>
          <p className="mt-2 text-[11.5px] leading-relaxed text-ink-500">
            Your session will end and you will need to sign in again to access your saved data.
          </p>
        </div>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-[9.5px] leading-relaxed text-ink-500">
          <ShieldCheck size={12} className="text-[#2fa36b]" /> Your saved data stays private on this device.
        </p>

        <div className="mt-auto space-y-3 pt-8">
          <button
            type="button"
            className="btn btn-danger h-[46px] w-full text-[11px]"
            onClick={confirmLogout}
          >
            Log Out
          </button>
          <button
            type="button"
            className="btn btn-ghost h-[46px] w-full text-[11px]"
            onClick={() => router.push('/more')}
          >
            Stay Signed In
          </button>
        </div>
      </div>
    </PhoneShell>
  );
}
