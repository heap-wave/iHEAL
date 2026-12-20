'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff, LockKeyhole, Phone, Shield, ShieldCheck, UserRound } from 'lucide-react';
import { Logo } from '@/components/Brand';
import { Toast } from '@/components/ui';
import { ADMIN_ACCOUNT, allAccounts, findAccount, hashValue, normalizeAnswer, type Account } from '@/lib/accounts';

export default function AdminLoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [answer, setAnswer] = useState('');
  const [challenge, setChallenge] = useState<Account | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (!challenge) {
        const account = findAccount(identifier, allAccounts());
        if (!account) {
          setError('No administrator matches that username or phone number.');
          return;
        }
        if (account.role !== 'admin') {
          setError('This account is not an administrator account. Please use the public login.');
          return;
        }
        const passwordHash = await hashValue(password);
        if (passwordHash !== account.passwordHash) {
          setError('Incorrect password. Please try again.');
          return;
        }
        setChallenge(account);
        setAnswer('');
        setToast(`Security check: ${account.securityQuestion}`);
        return;
      }
      const answerHash = await hashValue(normalizeAnswer(answer));
      if (answerHash !== challenge.securityAnswerHash) {
        setError('That security answer is not correct. This check is required at every admin login.');
        return;
      }
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ identifier, password, securityAnswer: answer, portal: 'admin' }),
      });
      const data = (await res.json().catch(() => null)) as { success?: boolean; message?: string; data?: { user?: { name?: string; role?: string; id?: number | string } } } | null;
      if (!res.ok || !data?.success || data?.data?.user?.role !== 'admin') {
        setError(data?.message ?? 'Unable to sign in. Please check your details.');
        return;
      }
      localStorage.setItem('iheal_name', data.data.user.name ?? challenge.fullName);
      localStorage.setItem('iheal_role', 'admin');
      localStorage.setItem('iheal_account_id', String(data.data.user.id ?? challenge.id));
      router.push('/admin');
      router.refresh();
    } catch {
      setError('We could not sign you in on this device. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function useDemoIdentifier(withPhone = false) {
    setChallenge(null);
    setAnswer('');
    setError('');
    setIdentifier(withPhone ? ADMIN_ACCOUNT.phone : ADMIN_ACCOUNT.username);
    setPassword('Admin@2026');
    setToast('Demo security answer: kabala');
  }

  return (
    <div className="min-h-screen bg-[#f7f4fe] lg:grid lg:grid-cols-[minmax(360px,42%)_1fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#2c1a68] via-[#27195b] to-[#4b2394] p-10 text-white lg:flex xl:p-14">
        <div className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full bg-white/5" />
        <div className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-[#7c52e6]/25" />
        <div className="relative flex items-center gap-3">
          <img src="/brand/logo-icon-white.png" alt="iHEAL logo" className="h-11 w-11 rounded-2xl bg-white/10 object-contain p-1" />
          <div>
            <p className="text-[18px] font-bold leading-none">iHEAL</p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-white/60">Admin Portal</p>
          </div>
        </div>

        <div className="relative">
          <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-white/60">Secure administration</p>
          <h1 className="mt-3 text-4xl font-bold leading-tight xl:text-5xl">Admin Portal</h1>
          <p className="mt-3 text-[14px] text-white/75">Sign in to manage content, providers and referrals.</p>
        </div>

        <div className="relative">
          <h2 className="text-3xl font-bold leading-tight">Empowering Women.<br />Building a Healthier Sierra Leone.</h2>
          <p className="mt-4 max-w-md text-[12px] leading-relaxed text-white/65">
            One secure workspace for the iHEAL team to keep trusted information accurate and services responsive.
          </p>
        </div>
      </section>

      <main className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-[440px] rounded-2xl bg-white p-6 shadow-[0_24px_70px_-30px_rgba(39,25,91,0.35)] sm:p-8">
          <div className="lg:hidden flex items-center gap-3">
            <img src="/brand/logo-icon.png" alt="iHEAL logo" className="h-11 w-11 object-contain" />
            <div>
              <p className="text-[18px] font-bold leading-none text-ink-900">iHEAL</p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-ink-500">Admin Portal</p>
            </div>
          </div>
          <div className="mt-6 lg:mt-0">
            <h2 className="text-[22px] font-bold tracking-tight text-ink-900">Sign in to continue</h2>
            <p className="mt-1 text-[11.5px] text-ink-500">Use your admin username or phone number.</p>
          </div>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div className="relative">
              <UserRound size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8b84a3]" />
              <input
                className="input h-[46px] !pl-11"
                placeholder="Username or Phone Number"
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(event) => {
                  setIdentifier(event.target.value);
                  setChallenge(null);
                  setError('');
                }}
                aria-label="Username or phone number"
                required
              />
            </div>
            <div className="relative">
              <LockKeyhole size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8b84a3]" />
              <input
                className="input h-[46px] !pl-11 !pr-11"
                placeholder="Password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setChallenge(null);
                  setError('');
                }}
                aria-label="Password"
                required
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8b84a3] hover:text-brand-700"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>

            {challenge && (
              <div className="rounded-xl border border-[#eeeaf8] bg-[#faf8ff] p-3">
                <p className="flex items-center gap-1.5 text-[10.5px] font-semibold text-ink-900">
                  <ShieldCheck size={14} className="text-brand-600" /> Security check
                </p>
                <p className="mt-1 text-[10px] text-ink-500">{challenge.securityQuestion}</p>
                <input
                  className="input mt-2 h-[42px]"
                  placeholder="Answer to your Security Question"
                  type="text"
                  value={answer}
                  onChange={(event) => {
                    setAnswer(event.target.value);
                    setError('');
                  }}
                  aria-label="Answer to your security question"
                  required
                />
                <p className="mt-1.5 text-[9px] text-ink-500">Required at every admin login.</p>
              </div>
            )}

            {error && (
              <div className="rounded-xl bg-[#fde7ef] px-3.5 py-2.5 text-[10.5px] leading-relaxed text-[#b52a58]" role="alert">
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn btn-primary h-[46px] w-full disabled:opacity-70">
              {loading ? 'Checking…' : challenge ? 'Verify and Login' : 'Continue'}
            </button>
          </form>

          <div className="mt-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-[#ece9f5]" />
            <span className="text-[10px] text-ink-500">or use a demo</span>
            <span className="h-px flex-1 bg-[#ece9f5]" />
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">
            <button type="button" onClick={() => useDemoIdentifier(false)} className="btn btn-soft text-[10.5px]">
              <UserRound size={14} /> Username
            </button>
            <button type="button" onClick={() => useDemoIdentifier(true)} className="btn btn-soft text-[10.5px]">
              <Phone size={14} /> Phone
            </button>
          </div>
          <p className="mt-4 text-center text-[9.5px] text-ink-500">Demo: admin · Admin@2026 · answer: kabala</p>
          <p className="mt-3 text-center text-[9.5px] text-ink-500">
            Need the public app? <Link href="/home" className="font-semibold text-brand-700 hover:underline">Continue as guest</Link>
          </p>
        </div>
      </main>

      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}
