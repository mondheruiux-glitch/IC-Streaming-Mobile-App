import { Eye, EyeOff } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ScreenHeader } from '../components/ui/primitives';
import { PosterBackdrop } from '../components/ui/PosterBackdrop';
import { BackButton } from '../components/ui/StackHeader';
import { loadFirebase, useAuth } from '../lib/auth';
import type { DonationPledgeRecord } from '../lib/firebase';

function authError(error: unknown): string {
  const code = typeof error === 'object' && error !== null && 'code' in error ? String((error as { code?: string }).code) : '';
  switch (code) {
    case 'auth/operation-not-allowed': return 'This sign-in method is not enabled yet. Try another option.';
    case 'auth/email-already-in-use': return 'An account with this email already exists. Try signing in instead.';
    case 'auth/invalid-email': return 'Please enter a valid email address.';
    case 'auth/weak-password': return 'Password must be at least 6 characters.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential': return 'Incorrect email or password. Please check your details and try again.';
    case 'auth/too-many-requests': return 'Too many attempts. Please wait a moment before trying again.';
    case 'auth/popup-closed-by-user': return 'Google sign-in was closed before finishing.';
    case 'auth/popup-blocked': return 'Your browser blocked the sign-in window. Allow popups and try again.';
    case 'auth/unauthorized-domain': return 'This app address is not authorised for sign-in yet. The site owner needs to add it in Firebase.';
    default: return error instanceof Error ? error.message.replace(/^Firebase:\s*/i, '') : 'Something went wrong. Please try again.';
  }
}

const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent);

export default function Account() {
  const nav = useNavigate();
  const { user, ready } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [pledges, setPledges] = useState<DonationPledgeRecord[] | null>(null);

  // Finish a Google redirect sign-in (used on iOS / installed app where popups fail).
  useEffect(() => {
    (async () => {
      try {
        const [fb, { getRedirectResult }] = await Promise.all([loadFirebase(), import('firebase/auth')]);
        const res = await getRedirectResult(fb.auth);
        if (res?.user) await fb.syncUserProfile(res.user, { rememberMe: true, provider: 'google' });
      } catch (e) { setError(authError(e)); }
    })();
  }, []);

  useEffect(() => {
    if (!user?.emailVerified) return setPledges(null);
    let alive = true;
    loadFirebase().then((fb) => fb.fetchUserPledges(user)).then((p) => alive && setPledges(p)).catch(() => alive && setPledges([]));
    return () => { alive = false; };
  }, [user]);

  const run = async (fn: () => Promise<void>) => {
    setError(null); setInfo(null); setBusy(true);
    try { await fn(); } catch (e) { setError(authError(e)); } finally { setBusy(false); }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const em = email.trim(); const nm = name.trim();
    if (mode === 'signup' && !nm) return setError('Please enter your full name.');
    if (!em.includes('@')) return setError('Please enter a valid email address.');
    if (password.length < 6) return setError('Your password must contain at least 6 characters.');
    void run(async () => {
      const [fb, a] = await Promise.all([loadFirebase(), import('firebase/auth')]);
      await a.setPersistence(fb.auth, remember ? a.browserLocalPersistence : a.browserSessionPersistence);
      if (mode === 'signup') {
        const cred = await a.createUserWithEmailAndPassword(fb.auth, em, password);
        await a.updateProfile(cred.user, { displayName: nm.slice(0, 80) });
        try { await a.sendEmailVerification(cred.user); } catch { /* rate-limited: non-blocking */ }
        setInfo(`Account created. Check ${em} for your verification link.`);
      } else {
        const cred = await a.signInWithEmailAndPassword(fb.auth, em, password);
        if (cred.user.emailVerified) await fb.syncUserProfile(cred.user, { rememberMe: remember, provider: 'password' });
      }
    });
  };

  const google = () => run(async () => {
    const [fb, a] = await Promise.all([loadFirebase(), import('firebase/auth')]);
    await a.setPersistence(fb.auth, remember ? a.browserLocalPersistence : a.browserSessionPersistence);
    if (isStandalone() || isIos()) { await a.signInWithRedirect(fb.auth, fb.googleProvider); return; }
    const cred = await a.signInWithPopup(fb.auth, fb.googleProvider);
    await fb.syncUserProfile(cred.user, { rememberMe: remember, provider: 'google' });
  });

  const reset = () => {
    if (!email.trim().includes('@')) return setError('Enter your email above, then tap “Forgot password”.');
    void run(async () => {
      const [fb, a] = await Promise.all([loadFirebase(), import('firebase/auth')]);
      await a.sendPasswordResetEmail(fb.auth, email.trim());
      setInfo(`Password reset email sent to ${email.trim()}.`);
    });
  };

  const inputCls = 'h-12 w-full rounded-xl border border-white/28 bg-white/10 px-4 text-[15px] text-white placeholder:text-white/65 shadow-[inset_0_1px_2px_rgba(0,0,0,0.22)] focus:border-white/60 focus:outline-none';

  const signedOut = ready && !user;

  return (
    <div className={signedOut ? 'relative flex min-h-full flex-col overflow-hidden' : 'min-h-full pb-12'}>
      {signedOut ? (
        <>
          <PosterBackdrop />
          <header className="relative z-10 flex items-center gap-3 px-4" style={{ paddingTop: 'var(--safe-top)', height: 'calc(64px + var(--safe-top))' }}>
            <BackButton />
            <img src="/logo.png" alt="Islam Channel" className="h-[24px] w-auto" />
          </header>
        </>
      ) : <ScreenHeader title={user ? 'Account' : ''} />}
      <div className={signedOut ? 'relative z-10 flex flex-1 items-center px-4 pb-12 pt-2' : 'px-4 pt-2'}>
        {!ready && <p className="py-16 text-center text-muted">Loading…</p>}

        {ready && user && (
          <>
            <div className="flex items-center gap-3 rounded-lg bg-card p-4">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-card-hi text-[22px] font-semibold">{(user.displayName || user.email || 'A')[0].toUpperCase()}</span>
              <div className="min-w-0"><p className="truncate text-[17px] font-semibold">{user.displayName || 'Member'}</p><p className="truncate text-[14px] text-muted">{user.email}</p></div>
            </div>
            {!user.emailVerified && (
              <div role="status" className="mt-3 rounded-lg bg-card p-4 text-[14px] text-soft">
                Verify your email to save donation pledges to your account.
                <button type="button" disabled={busy} onClick={() => run(async () => { const a = await import('firebase/auth'); await a.sendEmailVerification(user); setInfo(`Verification link sent to ${user.email}.`); })} className="mt-2 block h-11 text-[14px] font-semibold text-white underline">Resend link</button>
              </div>
            )}
            {user.emailVerified && (
              <section className="mt-6">
                <h2 className="pb-2 text-[13px] font-medium uppercase tracking-wide text-muted">My pledges</h2>
                {pledges === null ? <p className="text-[14px] text-muted">Loading…</p> : pledges.length === 0 ? <p className="text-[14px] text-muted">No pledges yet.</p> : (
                  <ul className="overflow-hidden rounded-lg bg-card">
                    {pledges.map((p, i) => (
                      <li key={p.id} className={`flex items-center justify-between px-4 py-3 ${i ? 'border-t border-line' : ''}`}>
                        <span><span className="block text-[15px] font-medium">{p.currency} {p.amount.toFixed(2)} · {p.frequency === 'monthly' ? 'Monthly' : 'One-time'}</span><span className="block text-[12px] text-muted">{p.referenceCode}</span></span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}
            <button type="button" onClick={() => nav('/donate')} className="pressable mt-6 h-12 w-full rounded-full bg-white text-[15px] font-semibold text-ink">Donate</button>
            <button type="button" disabled={busy} onClick={() => run(async () => { const [fb, a] = await Promise.all([loadFirebase(), import('firebase/auth')]); await a.signOut(fb.auth); })} className="pressable mt-3 h-12 w-full rounded-full bg-card text-[15px] font-medium">Sign out</button>
          </>
        )}

        {ready && !user && (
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
              <button type="submit" disabled={busy} className="pressable mt-1 h-12 w-full rounded-full bg-white px-5 text-[15px] font-semibold text-black disabled:opacity-60">{busy ? 'Please wait…' : mode === 'signin' ? 'Sign In' : 'Create Account'}</button>
              <div className="flex items-center justify-between gap-2 text-[13px] text-white/75">
                <label className="inline-flex cursor-pointer items-center gap-2 select-none"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 rounded border border-white/35 bg-white/12 accent-[#dfb11b]" /><span>Remember me</span></label>
                {mode === 'signin' && <button type="button" onClick={reset} className="text-white/80 underline-offset-2 hover:underline">Need help?</button>}
              </div>
            </form>
            <div className="my-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.14em] text-white/65"><span className="h-px flex-1 bg-white/18" />or<span className="h-px flex-1 bg-white/18" /></div>
            <button type="button" disabled={busy} onClick={() => void google()} className="pressable flex h-12 w-full items-center justify-center gap-2.5 rounded-full border border-white/26 bg-[linear-gradient(160deg,rgba(255,255,255,0.16)_0%,rgba(255,255,255,0.06)_100%)] px-5 text-[14px] font-medium text-white/95 disabled:opacity-60">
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
            <p className="mt-3 text-[12px] leading-relaxed text-white/68">Syncs your My List watchlist and preferences across devices.</p>
          </div>
        )}
        {ready && user && (error || info) && <p role={error ? 'alert' : 'status'} className={`mt-4 text-[14px] ${error ? 'text-live' : 'text-soft'}`}>{error ?? info}</p>}
      </div>
    </div>
  );
}
