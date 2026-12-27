import Link from 'next/link';
import { Logo, Skyline } from '@/components/Brand';
import { LogoDrawSplash } from '@/components/LogoDrawSplash';
import { PhoneShell } from '@/components/PhoneShell';

export default function WelcomePage() {
  return (
    <PhoneShell statusTone="light">
      <LogoDrawSplash />
      <div className="flex h-full min-h-0 flex-col">
        <div className="relative z-10 flex flex-none items-center justify-center bg-white px-6 pb-3 pt-2 sm:py-4">
          <Logo size="lg" align="center" href={null} />
        </div>

        <div className="welcome-hero">
          <img src="/images/welcome-hero.webp" alt="A smiling woman from Sierra Leone" />
          <div className="welcome-overlay" />

          <div className="absolute inset-x-0 bottom-0 z-20 px-6 pb-[92px] sm:px-10 sm:pb-16 lg:px-16 lg:pb-20">
            <div className="max-w-xl sm:max-w-2xl">
              <h1 className="font-serif-brand text-[30px] font-medium leading-[1.18] tracking-[-0.01em] text-white drop-shadow-[0_2px_12px_rgba(20,8,50,0.35)] sm:text-[44px] lg:text-[56px]">
                Your Health.
                <br />
                Your Rights.
                <br />
                Our Priority.
              </h1>
              <p className="mt-2.5 max-w-[280px] text-[10.5px] leading-relaxed text-white/75 sm:mt-4 sm:max-w-lg sm:text-[14px] lg:text-[16px]">
                Trusted information, confidential support and services for women and girls in Sierra Leone.
              </p>

              <Link
                href="/home"
                className="mt-5 flex h-[46px] w-full items-center justify-center rounded-[13px] bg-gradient-to-r from-[#6a2fb1] via-[#5426a4] to-[#3c1f8e] text-[14px] font-semibold text-white shadow-[0_14px_30px_-12px_rgba(20,8,50,0.8)] transition-transform active:scale-[0.99] sm:mt-7 sm:h-[52px] sm:w-auto sm:px-10 sm:text-[15px]"
              >
                Get Started
              </Link>
              <div className="mt-3 text-center text-[12px] font-semibold text-white/90 sm:mt-4 sm:text-left sm:text-[13px]">
                <Link href="/login" className="underline-offset-4 hover:underline">Login</Link>
                <span className="mx-2 text-white/50">·</span>
                <Link href="/web" className="underline-offset-4 hover:underline">Web version</Link>
              </div>
            </div>
          </div>

          <Skyline className="skyline" />
        </div>
      </div>
    </PhoneShell>
  );
}
