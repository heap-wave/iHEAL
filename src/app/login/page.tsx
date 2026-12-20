'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, LockKeyhole, Phone, ShieldCheck, UserRound } from 'lucide-react';
import { Logo } from '@/components/Brand';
import { PhoneShell } from '@/components/PhoneShell';
import { Sheet, Toast } from '@/components/ui';
import {
  DEMO_ACCOUNT,
  DISTRICTS,
  OCCUPATIONS,
  SCHOOL_LEVELS,
  SECURITY_QUESTIONS,
  allAccounts,
  findAccount,
  hashValue,
  loadAccounts,
  normalizeAnswer,
  saveAccounts,
  type Account,
} from '@/lib/accounts';

type SignupForm = {
  fullName: string;
  username: string;
  phone: string;
  password: string;
  birthDate: string;
  age: string;
  district: string;
  city: string;
  occupation: string;
  schoolLevel: string;
  securityQuestion: string;
  securityAnswer: string;
  confirmAnswer: string;
};

const EMPTY_SIGNUP: SignupForm = {
  fullName: '',
  username: '',
  phone: '',
  password: '',
  birthDate: '',
  age: '',
  district: '',
  city: '',
  occupation: '',
  schoolLevel: '',
  securityQuestion: SECURITY_QUESTIONS[0],
  securityAnswer: '',
  confirmAnswer: '',
};

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [answer, setAnswer] = useState('');
  const [challenge, setChallenge] = useState<Account | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [signupOpen, setSignupOpen] = useState(false);
  const [birthMode, setBirthMode] = useState<'date' | 'age'>('date');
  const [signup, setSignup] = useState<SignupForm>(EMPTY_SIGNUP);
  const [signupError, setSignupError] = useState('');

  useEffect(() => {
    setIdentifier((current) => current || localStorage.getItem('iheal_identifier') || '');
  }, []);

  function completeLocalLogin(account: Account) {
    localStorage.setItem('iheal_name', account.fullName);
    localStorage.setItem('iheal_account_id', account.id);
    localStorage.setItem('iheal_role', account.role);
    if (remember) localStorage.setItem('iheal_identifier', identifier);
    else localStorage.removeItem('iheal_identifier');
    router.push(account.role === 'admin' ? '/admin' : '/home');
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const accounts = allAccounts();
      if (!challenge) {
        const account = findAccount(identifier, accounts);
        if (!account) {
          setError('No account matches that username or phone number. You can still continue without an account.');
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
        setError('That security answer is not correct. This check is required at every login.');
        return;
      }

      // Create a server-side session (HttpOnly cookie) for real auth/rate limiting.
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ identifier, password, securityAnswer: answer, portal: 'public' }),
      }).catch(() => null);

      if (res && res.ok) {
        const data = (await res.json().catch(() => null)) as { success?: boolean; data?: { user?: { id?: string|number; name?: string; role?: string } } } | null;
        if (data?.success && data.data?.user) {
          localStorage.setItem('iheal_name', data.data.user.name ?? challenge.fullName);
          localStorage.setItem('iheal_account_id', String(data.data.user.id ?? challenge.id));
          localStorage.setItem('iheal_role', data.data.user.role ?? challenge.role);
          if (remember) localStorage.setItem('iheal_identifier', identifier);
          else localStorage.removeItem('iheal_identifier');
          router.push(data.data.user.role === 'admin' ? '/admin' : '/home');
          router.refresh();
          return;
        }
      }

      // Fallback for no-DB/demo environments.
      completeLocalLogin(challenge);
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
    setIdentifier(withPhone ? DEMO_ACCOUNT.phone : DEMO_ACCOUNT.username);
    setPassword('Fatmata@2026');
    setToast('Demo security answer: mercy');
  }

  function updateSignup<K extends keyof SignupForm>(key: K, value: SignupForm[K]) {
    setSignup((current) => ({ ...current, [key]: value }));
  }

  async function onSubmitSignup(event: FormEvent) {
    event.preventDefault();
    setSignupError('');
    const accounts = allAccounts();
    if (signup.password.length < 8) {
      setSignupError('Please choose a password of at least 8 characters.');
      return;
    }
    if (findAccount(signup.username, accounts) || findAccount(signup.phone, accounts)) {
      setSignupError('That username or phone number is already in use. Try another one.');
      return;
    }
    if (normalizeAnswer(signup.securityAnswer) !== normalizeAnswer(signup.confirmAnswer)) {
      setSignupError('Your security answer and confirmation must match.');
      return;
    }
    setLoading(true);
    try {
      const account: Account = {
        id: `acct-${Date.now()}`,
        fullName: signup.fullName.trim(),
        username: signup.username.trim().toLowerCase(),
        phone: signup.phone.trim(),
        passwordHash: await hashValue(signup.password),
        birthDetail: birthMode === 'date' ? `Date of birth: ${signup.birthDate}` : `Age: ${signup.age}`,
        district: signup.district,
        city: signup.city.trim(),
        occupation: signup.occupation,
        schoolLevel: signup.occupation === 'Student' ? signup.schoolLevel : '',
        securityQuestion: signup.securityQuestion,
        securityAnswerHash: await hashValue(normalizeAnswer(signup.securityAnswer)),
        role: 'user',
      };
      saveAccounts([...loadAccounts(), account]);
      setSignup(EMPTY_SIGNUP);
      setSignupOpen(false);
      setIdentifier(account.username);
      setChallenge(null);
      setToast('Account created. Sign in with your username or phone number and your security answer.');
    } catch {
      setSignupError('We could not create the account on this device. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <PhoneShell statusTone="light">
      <div className="app-scroll bg-white">
        <div className="flex min-h-full flex-col px-6 pb-8 pt-5">
          <div className="flex justify-center">
            <Logo size="md" align="center" href={null} />
          </div>

          <div className="mt-9 text-center">
            <h1 className="text-[25px] font-bold tracking-[-0.03em] text-ink-900">Welcome Back!</h1>
            <p className="mt-1.5 text-[11.5px] text-ink-500">Login with your username or phone number</p>
          </div>

          <form onSubmit={onSubmit} className="mt-7 space-y-3.5">
            <div className="relative">
              <UserRound size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8b84a3]" />
              <input
                className="input h-[48px] !pl-11"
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
                className="input h-[48px] !pl-11 !pr-11"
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
                  className="input mt-2 h-[44px]"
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
                <p className="mt-1.5 text-[9px] text-ink-500">Required at every login.</p>
              </div>
            )}

            <div className="flex items-center justify-between pt-0.5">
              <label className="flex cursor-pointer items-center gap-2 text-[10.5px] font-medium text-ink-700">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                  className="h-3.5 w-3.5 rounded border-[#cfc8e2] accent-[#5b2bb5]"
                />
                Remember me
              </label>
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="text-[10.5px] font-semibold text-brand-700 hover:underline"
              >
                Forgot Password?
              </button>
            </div>

            {error && (
              <div className="rounded-xl bg-[#fde7ef] px-3.5 py-2.5 text-[10.5px] leading-relaxed text-[#b52a58]" role="alert">
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn btn-primary h-[46px] w-full disabled:opacity-70">
              {loading ? 'Checking…' : challenge ? 'Verify and Login' : 'Continue'}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-[#ece9f5]" />
            <span className="text-[10px] text-ink-500">or</span>
            <span className="h-px flex-1 bg-[#ece9f5]" />
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => useDemoIdentifier(false)}
              className="flex h-[46px] w-full items-center justify-center gap-2.5 rounded-[13px] border border-[#ece9f5] bg-white text-[12px] font-semibold text-ink-800 shadow-sm transition hover:bg-[#fbfaff]"
            >
              <UserRound size={17} className="text-brand-600" /> Use demo username
            </button>
            <button
              type="button"
              onClick={() => useDemoIdentifier(true)}
              className="flex h-[46px] w-full items-center justify-center gap-2.5 rounded-[13px] border border-[#ece9f5] bg-white text-[12px] font-semibold text-ink-800 shadow-sm transition hover:bg-[#fbfaff]"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#4b2394] text-white">
                <Phone size={11} fill="currentColor" />
              </span>
              Use demo phone number
            </button>
          </div>

          <p className="mt-7 text-center text-[11px] text-ink-500">
            Don&apos;t have an account?{' '}
            <button type="button" className="font-semibold text-brand-700 hover:underline" onClick={() => setSignupOpen(true)}>
              Sign Up
            </button>
          </p>
          <div className="mt-4">
            <Link href="/rainbo/staff/login" className="flex h-[46px] w-full items-center justify-center gap-2.5 rounded-[13px] border border-[#d8cff2] bg-[#f7f4fe] text-[12px] font-semibold text-[#5426a4] shadow-sm transition hover:bg-[#efe8ff]">
              <ShieldCheck size={16} /> Rainbo Staff
            </Link>
          </div>

          <div className="mt-auto pt-6 text-center">
            <button type="button" onClick={() => useDemoIdentifier(false)} className="text-[9.5px] text-ink-500 underline-offset-4 hover:underline">
              Demo: fatmata · Fatmata@2026 · answer: mercy
            </button>
            <p className="mt-2 text-[9px] leading-relaxed text-ink-500">
              No account is needed to read information. <Link href="/home" className="font-semibold text-brand-700">Continue as guest</Link>
            </p>
            <p className="mt-1 text-[9px] text-ink-500">
              On a computer? <Link href="/web" className="font-semibold text-brand-700">Open web version</Link>
            </p>
          </div>
        </div>
      </div>

      <Sheet open={forgotOpen} onClose={() => setForgotOpen(false)} title="Reset your password" eyebrow="Account help">
        <p className="text-[12px] leading-relaxed text-ink-500">
          For this demonstration, password resets are handled by the platform administrator. In a live service, you would receive a
          time-limited reset link by SMS or through your registered contact.
        </p>
        <div className="mt-4 rounded-xl bg-brand-50 px-4 py-3 text-[11px] leading-relaxed text-brand-800">
          <strong>Need help now?</strong> You can continue without signing in. All public health, safety and legal information is
          available without an account.
        </div>
        <button type="button" className="btn btn-primary mt-4 w-full" onClick={() => setForgotOpen(false)}>
          Continue
        </button>
      </Sheet>

      <Sheet open={signupOpen} onClose={() => setSignupOpen(false)} title="Accounts are optional" eyebrow="Sign up">
        <p className="text-[12px] leading-relaxed text-ink-500">
          You can use iHEAL without creating an account. An optional account lets you keep saved articles and preferences across
          devices. It is never required to access support.
        </p>
        <div className="mt-4 space-y-2.5 rounded-xl border border-[#eeeaf8] p-4 text-[11px] text-ink-700">
          <p className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-brand-500" /> No name or phone number required to browse</p>
          <p className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-brand-500" /> You choose what to share</p>
          <p className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-brand-500" /> Delete your data at any time</p>
        </div>
        <button type="button" className="btn btn-soft mt-4 w-full" onClick={() => router.push('/home')}>
          Continue without an account
        </button>

        <form onSubmit={onSubmitSignup} className="mt-5 space-y-3 border-t border-[#eeeaf8] pt-5">
          <p className="text-[11px] font-semibold text-ink-900">Create an account</p>
          <div>
            <label className="label text-[10px] text-ink-700">Full Name</label>
            <input className="input mt-1" aria-label="Full Name" value={signup.fullName} onChange={(e) => updateSignup('fullName', e.target.value)} required />
          </div>
          <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">
            <div>
              <label className="label text-[10px] text-ink-700">Username</label>
              <input className="input mt-1" aria-label="Username" value={signup.username} onChange={(e) => updateSignup('username', e.target.value)} required />
            </div>
            <div>
              <label className="label text-[10px] text-ink-700">Phone Number</label>
              <input className="input mt-1" type="tel" inputMode="tel" maxLength={12} aria-label="Phone Number" value={signup.phone} onChange={(e) => updateSignup('phone', e.target.value.replace(/[^\d+\s-]/g, '').slice(0, 12))} required />
            </div>
          </div>
          <div>
            <label className="label text-[10px] text-ink-700">Password</label>
            <input className="input mt-1" type="password" aria-label="Signup Password" value={signup.password} onChange={(e) => updateSignup('password', e.target.value)} required />
          </div>
          <div>
            <label className="label text-[10px] text-ink-700">Date of Birth or Age</label>
            <div className="mt-1 flex gap-2">
              <button type="button" className={`btn text-[9.5px] ${birthMode === 'date' ? 'btn-primary' : 'btn-soft'}`} onClick={() => setBirthMode('date')}>Date of Birth</button>
              <button type="button" className={`btn text-[9.5px] ${birthMode === 'age' ? 'btn-primary' : 'btn-soft'}`} onClick={() => setBirthMode('age')}>Age</button>
            </div>
            {birthMode === 'date' ? (
              <input className="input mt-2" type="date" aria-label="Date of Birth" value={signup.birthDate} onChange={(e) => updateSignup('birthDate', e.target.value)} required />
            ) : (
              <input className="input mt-2" type="number" min="10" max="120" placeholder="Your age" aria-label="Age" value={signup.age} onChange={(e) => updateSignup('age', e.target.value)} required />
            )}
          </div>
          <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">
            <div>
              <label className="label text-[10px] text-ink-700">District</label>
              <select className="input mt-1" aria-label="District" value={signup.district} onChange={(e) => updateSignup('district', e.target.value)} required>
                <option value="">Select district</option>
                {DISTRICTS.map((district) => <option key={district} value={district}>{district}</option>)}
              </select>
            </div>
            <div>
              <label className="label text-[10px] text-ink-700">City/Town/Village</label>
              <input className="input mt-1" aria-label="City/Town/Village" value={signup.city} onChange={(e) => updateSignup('city', e.target.value)} required />
            </div>
          </div>
          <div>
            <label className="label text-[10px] text-ink-700">Occupation</label>
            <select className="input mt-1" aria-label="Occupation" value={signup.occupation} onChange={(e) => updateSignup('occupation', e.target.value)} required>
              <option value="">Select occupation</option>
              {OCCUPATIONS.map((occupation) => <option key={occupation} value={occupation}>{occupation}</option>)}
            </select>
          </div>
          {signup.occupation === 'Student' && (
            <div>
              <label className="label text-[10px] text-ink-700">Are you in…</label>
              <select className="input mt-1" aria-label="Are you in…" value={signup.schoolLevel} onChange={(e) => updateSignup('schoolLevel', e.target.value)} required>
                <option value="">Select level</option>
                {SCHOOL_LEVELS.map((level) => <option key={level} value={level}>{level}</option>)}
              </select>
            </div>
          )}
          <div className="rounded-xl border border-[#eeeaf8] p-3">
            <p className="flex items-center gap-1.5 text-[10.5px] font-semibold text-ink-900">
              <ShieldCheck size={14} className="text-brand-600" /> Two factor security
            </p>
            <div className="mt-2 space-y-2">
              <select className="input" aria-label="Security Question" value={signup.securityQuestion} onChange={(e) => updateSignup('securityQuestion', e.target.value)} required>
                {SECURITY_QUESTIONS.map((question) => <option key={question} value={question}>{question}</option>)}
              </select>
              <input className="input" aria-label="Answer to your Security Question" placeholder="Answer to your Security Question" value={signup.securityAnswer} onChange={(e) => updateSignup('securityAnswer', e.target.value)} required />
              <input className="input" aria-label="Confirm Answer to your Security Question" placeholder="Confirm Answer to your Security Question" value={signup.confirmAnswer} onChange={(e) => updateSignup('confirmAnswer', e.target.value)} required />
              <p className="text-[9px] leading-relaxed text-ink-500">You will be asked for this answer at every login.</p>
            </div>
          </div>
          {signupError && <p className="rounded-xl bg-[#fde7ef] px-3 py-2 text-[10px] text-[#b52a58]" role="alert">{signupError}</p>}
          <button type="submit" disabled={loading} className="btn btn-primary w-full disabled:opacity-70">
            {loading ? 'Creating…' : 'Create Account'}
          </button>
        </form>
      </Sheet>

      <Toast message={toast} onDone={() => setToast(null)} />
    </PhoneShell>
  );
}
