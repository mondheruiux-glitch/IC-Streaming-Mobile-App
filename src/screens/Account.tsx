import { Eye, EyeOff } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { PosterBackdrop } from '../components/ui/PosterBackdrop';
import { BackButton } from '../components/ui/StackHeader';

const NOT_AVAILABLE = 'Accounts are not available yet. Your My List and reminders stay on this device.';

export default function Account() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const em = email.trim(); const nm = name.trim();
    if (mode === 'signup' && !nm) return setError('Please enter your full name.');
    if (!em.includes('@')) return setError('Please enter a valid email address.');
    if (password.length < 6) return setError('Your password must contain at least 6 characters.');
    setError(null); setInfo(NOT_AVAILABLE);
  };

  const google = () => { setError(null); setInfo(NOT_AVAILABLE); };

  const reset = () => {
    if (!email.trim().includes('@')) return setError('Enter your email above, then tap “Need help?”.');
    setError(null); setInfo(NOT_AVAILABLE);
  };

  const inputCls = 'h-12 w-full rounded-xl border border-white/28 bg-white/10 px-4 text-[15px] text-white placeholder:text-white/65 shadow-[inset_0_1px_2px_rgba(0,0,0,0.22)] focus:border-white/60 focus:outline-none';

  return (
    <div className="relative flex min-h-full flex-col overflow-hidden">
      <PosterBackdrop />
      <header className="relative z-10 flex items-center gap-3 px-4" style={{ paddingTop: 'var(--safe-top)', height: 'calc(64px + var(--safe-top))' }}>
        <BackButton />
        <img src="/logo.png" alt="Islam Channel" className="h-[24px] w-auto" />
      </header>
      <div className="relative z-10 flex flex-1 items-center px-4 pb-12 pt-2">
        <div className="auth-glass w-full rounded-[26px] px-6 py-8">
          <h2 className="text-[30px] font-semibold leading-tight tracking-[-0.03em]">{mode === 'signin' ? 'Sign In' : 'Create Account'}</h2>
          <form onSubmit={submit} noValidate className="mt-6 flex flex-col gap-3.5">
            {mode === 'signup' && <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Full name" aria-label="Full name" className={inputCls} />}
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" inputMode="email" autoComplete="email" autoCapitalize="none" placeholder="Email address" aria-label="Email address" className={inputCls} />
            <div className="relative">
              <input value={password} onChange={(e) => setPassword(e.target.value)} type={show ? 'text' : 'password'} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} placeholder={mode === 'signup' ? 'Create password (min. 6 characters)' : 'Password'} aria-label="Password" className={`${inputCls} pr-11 placeholder:text-[14px]`} />
              <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-white/75">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>
            {error && <div role="alert" className="rounded-xl border border-[#dfb11b]/40 bg-[#dfb11b]/10 px-3.5 py-2.5 text-[13px] leading-snug text-[#f5d76e]">{error}</div>}
            {info && <div role="status" className="rounded-xl border border-white/20 bg-white/[0.08] px-3.5 py-2.5 text-[13px] leading-snug text-white/90">{info}</div>}
            <button type="submit" className="pressable mt-1 h-12 w-full rounded-full bg-white px-5 text-[15px] font-semibold text-black">{mode === 'signin' ? 'Sign In' : 'Create Account'}</button>
            <div className="flex items-center justify-between gap-2 text-[13px] text-white/75">
              <label className="inline-flex cursor-pointer items-center gap-2 select-none"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 rounded border border-white/35 bg-white/12 accent-[#dfb11b]" /><span>Remember me</span></label>
              {mode === 'signin' && <button type="button" onClick={reset} className="text-white/80 underline-offset-2 hover:underline">Need help?</button>}
            </div>
          </form>
          <div className="my-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.14em] text-white/65"><span className="h-px flex-1 bg-white/18" />or<span className="h-px flex-1 bg-white/18" /></div>
          <button type="button" onClick={google} className="pressable flex h-12 w-full items-center justify-center gap-2.5 rounded-full border border-white/26 bg-[linear-gradient(160deg,rgba(255,255,255,0.16)_0%,rgba(255,255,255,0.06)_100%)] px-5 text-[14px] font-medium text-white/95">
            <svg className="size-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.8-5.5 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12Z" />
              <path fill="#34A853" d="M3.6 7.4l3.2 2.3C7.7 7.6 9.7 6 12 6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 8.3 2.5 5.1 4.6 3.6 7.4Z" />
              <path fill="#FBBC05" d="M12 21.5c2.6 0 4.8-.9 6.4-2.4l-3-2.5c-.8.6-1.9 1-3.4 1-3.9 0-5.2-2.6-5.5-3.9l-3.2 2.5C4.8 19.3 8.1 21.5 12 21.5Z" />
              <path fill="#4285F4" d="M21.1 12.2c0-.6-.1-1.1-.2-1.6H12v3.9h5.5c-.3 1.4-1.1 2.4-2.1 3.1l3 2.5c1.8-1.6 2.7-4.1 2.7-7.9Z" />
            </svg>
            <span>Continue with Google</span>
          </button>
          <p className="mt-6 text-[14px] text-white/75">
            {mode === 'signin' ? 'New to Islam Channel? ' : 'Already have an account? '}
            <button type="button" onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(null); setInfo(null); }} className="font-semibold text-[#dfb11b] hover:underline">{mode === 'signin' ? 'Sign up now.' : 'Sign in now.'}</button>
          </p>
        </div>
      </div>
    </div>
  );
}
