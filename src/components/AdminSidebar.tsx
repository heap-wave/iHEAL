'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, Bot, FileText, Home, LogOut, Menu, Settings, Shield, ShieldCheck, Users, X } from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/admin', icon: Home },
  { label: 'Content', href: '/admin/content', icon: FileText },
  { label: 'Providers', href: '/admin/providers', icon: Users },
  { label: 'Referrals', href: '/admin/referrals', icon: ShieldCheck },
  { label: 'AI Knowledge Base', href: '/admin/rainbo-ai', icon: Bot },
  { label: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="fixed left-3 top-3 z-50 flex h-10 w-10 items-center justify-center rounded-xl bg-[#27195b] text-white shadow-lg lg:hidden"
        aria-label="Open admin menu"
        onClick={() => setOpen(true)}
      >
        <Menu size={19} />
      </button>

      {open && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-[#150b35]/55 backdrop-blur-sm lg:hidden"
          aria-label="Close admin menu"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`admin-sidebar fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col px-4 py-5 transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-2 pb-6">
          <Link href="/admin" className="flex items-center gap-2.5 text-white" onClick={() => setOpen(false)}>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/12"><Shield size={19} /></span>
            <span>
              <span className="block text-[14px] font-bold leading-none">iHEAL</span>
              <span className="mt-1 block text-[9px] uppercase tracking-[0.14em] text-white/60">Admin Portal</span>
            </span>
          </Link>
          <button type="button" className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 lg:hidden" aria-label="Close menu" onClick={() => setOpen(false)}>
            <X size={18} />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                data-active={active}
                className="admin-nav-item"
                onClick={() => setOpen(false)}
              >
                <item.icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-white/12 pt-4">
          <button
            type="button"
            className="admin-nav-item w-full text-left text-[#cfc6ea]"
            onClick={async () => {
              try { await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }); } catch {}
              try { localStorage.removeItem('iheal_role'); localStorage.removeItem('iheal_account_id'); localStorage.removeItem('iheal_name'); } catch {}
              setOpen(false);
              window.location.href = '/admin/login';
            }}
          >
            <LogOut size={17} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
