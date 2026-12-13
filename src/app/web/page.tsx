import Link from 'next/link';
import { ArrowRight, Calendar, Dna, Heart, MapPin, Scale, Shield, Smile } from 'lucide-react';
import { Logo } from '@/components/Brand';
import { WebProviderDirectory } from '@/components/WebProviderDirectory';
import { getProvidersMerged } from '@/lib/server-data';
import { MODULES } from '@/lib/types';

export const dynamic = 'force-dynamic';

const MODULE_ICONS = [Heart, Shield, Calendar, Smile, Scale, MapPin];

export default function WebHomePage() {
  const providers = getProvidersMerged();

  return (
    <div className="min-h-screen bg-[#f7f6fd] text-ink-900">
      <header className="sticky top-0 z-40 border-b border-[#ebe7f5] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-4 py-3 sm:gap-6 sm:px-5">
          <div className="sm:hidden"><Logo size="sm" showTagline={false} href="/web" /></div>
          <div className="hidden sm:block"><Logo size="md" href="/web" /></div>
          <nav className="ml-4 hidden gap-5 text-[12px] font-semibold text-ink-600 md:flex">
            <a href="#modules" className="hover:text-brand-700">Modules</a>
            <a href="#services" className="hover:text-brand-700">Find Support</a>
            <Link href="/care/uterine-health" className="hover:text-brand-700">Uterine Health</Link>
            <Link href="/care/sickle-cell" className="hover:text-brand-700">Sickle Cell</Link>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/home" className="hidden rounded-full border border-[#e6e2f1] px-4 py-2 text-[11px] font-semibold text-ink-700 hover:bg-[#faf8ff] sm:inline-flex">Mobile app</Link>
            <Link href="/login" className="rounded-full bg-[#5426a4] px-4 py-2 text-[11px] font-semibold text-white hover:bg-[#3f1f80]">Login</Link>
          </div>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden bg-gradient-to-br from-[#4b2394] via-[#3b1e8d] to-[#6b3bbd] text-white">
          <div className="mx-auto flex w-full max-w-[1440px] justify-center px-4 py-12 sm:px-6 sm:py-16 lg:py-24">
            <div className="w-full max-w-3xl text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70 sm:text-[12px] sm:tracking-[0.18em]">iHEAL web experience</p>
              <h1 className="mt-4 text-[clamp(2rem,7vw,3.5rem)] font-bold leading-[1.12] tracking-tight">
                Health. Safety. Rights.
                <br /> Empowerment for every woman.
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-[clamp(13px,2.6vw,14px)] leading-relaxed text-white/80">
                Trusted information, verified services and confidential support for women and girls in Sierra Leone — on mobile and on the web.
              </p>
              <div className="mt-8 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-center">
                <a href="#services" className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-[12px] font-bold text-[#3b1e8d] hover:bg-white/90 sm:w-auto">
                  Find support <ArrowRight size={15} />
                </a>
                <Link href="/home" className="inline-flex w-full items-center justify-center rounded-full border border-white/40 px-6 py-3 text-[12px] font-semibold text-white hover:bg-white/10 sm:w-auto">Open mobile app</Link>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 sm:py-12">
          <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:grid-cols-4 sm:gap-4">
            {[
              ['12,540', 'Women reached'],
              ['284', 'Referrals handled'],
              [String(providers.length), 'Verified providers'],
              ['14', 'Districts covered'],
            ].map(([value, label]) => (
              <div key={label} className="rounded-2xl bg-white p-4 shadow-sm sm:p-5">
                <p className="text-[22px] font-bold text-[#5426a4] sm:text-2xl">{value}</p>
                <p className="mt-1 text-[11px] text-ink-500">{label}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="modules" className="mx-auto max-w-[1440px] px-4 pb-14 sm:px-6">
          <h2 className="text-[clamp(1.4rem,4.5vw,1.75rem)] font-bold tracking-tight">Explore iHEAL</h2>
          <p className="mt-2 text-[13px] text-ink-500">Choose the support you need. No account is required to read public information.</p>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MODULES.map((module, index) => {
              const Icon = MODULE_ICONS[index];
              return (
                <Link key={module.key} href={module.href} className="group rounded-2xl bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md sm:p-6">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f2edfb] text-[#5b2bb5]"><Icon size={21} /></span>
                  <h3 className="mt-4 text-[15px] font-bold">{module.title}</h3>
                  <p className="mt-1.5 text-[12px] leading-relaxed text-ink-500">{module.short}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-700">Open <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" /></span>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="mx-auto max-w-[1440px] px-4 pb-14 sm:px-6">
          <div className="grid gap-6 rounded-3xl bg-white p-5 shadow-sm sm:p-8 lg:grid-cols-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#b84bd3]">Care & Wellness</p>
              <h2 className="mt-2 text-2xl font-bold">Uterine Health, explained clearly</h2>
              <p className="mt-3 text-[13px] leading-relaxed text-ink-500">
                Understand fibroids, endometriosis, adenomyosis, polyps, prolapse, infections and cancers — plus the signs that warrant a check-up and ways to support your uterine health.
              </p>
              <Link href="/care/uterine-health" className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#5426a4] px-5 py-2.5 text-[12px] font-semibold text-white">
                Read the guide <ArrowRight size={14} />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-3">
              {['Common conditions', 'When to get checked', 'Supporting health'].map((item) => (
                <div key={item} className="rounded-2xl bg-[#faf7ff] p-3 text-[11px] font-semibold text-[#5426a4] sm:p-4 sm:text-[12px]">{item}</div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1440px] px-4 pb-14 sm:px-6">
          <div className="grid gap-6 rounded-3xl bg-white p-5 shadow-sm sm:p-8 lg:grid-cols-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#c62857]">Care & Wellness</p>
              <h2 className="mt-2 flex items-center gap-2 text-2xl font-bold">
                <Dna size={22} className="text-[#c62857]" /> Sickle cell, supported every day
              </h2>
              <p className="mt-3 text-[13px] leading-relaxed text-ink-500">
                Understand sickle cell disease, recognise a pain crisis, protect children and families, and find support — with a private
                tracker for pain days, hydration and triggers.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link href="/care/sickle-cell" className="inline-flex items-center gap-2 rounded-full bg-[#c62857] px-5 py-2.5 text-[12px] font-semibold text-white">
                  Explore the guide <ArrowRight size={14} />
                </Link>
                <Link href="/care/sickle-cell/tracker" className="inline-flex items-center gap-2 rounded-full border border-[#f0c9d4] px-5 py-2.5 text-[12px] font-semibold text-[#c62857] hover:bg-[#fdecef]">
                  Pain & crisis tracker
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-3">
              {['Know the condition', 'Manage a crisis', 'Pregnancy & family'].map((item) => (
                <div key={item} className="rounded-2xl bg-[#fdf0f3] p-3 text-[11px] font-semibold text-[#a02048] sm:p-4 sm:text-[12px]">{item}</div>
              ))}
            </div>
          </div>
        </section>

        <section id="services" className="mx-auto max-w-[1440px] px-4 pb-20 sm:px-6">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-[clamp(1.4rem,4.5vw,1.75rem)] font-bold tracking-tight">Verified support services</h2>
              <p className="mt-2 text-[13px] text-ink-500">Chat with providers who are online, or leave a message when they are away.</p>
            </div>
            <Link href="/find-support" className="text-[12px] font-semibold text-brand-700 hover:underline">Open mobile directory</Link>
          </div>
          <WebProviderDirectory providers={providers} />
        </section>
      </main>

      <footer className="border-t border-[#ebe7f5] bg-white">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-8 text-[11px] text-ink-500 sm:px-6">
          <p>iHEAL — Healthy. Safe. Empowered.</p>
          <div className="flex gap-5">
            <Link href="/home" className="hover:text-brand-700">Mobile app</Link>
            <Link href="/login" className="hover:text-brand-700">Login</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
