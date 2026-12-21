import { Check, Download } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ProgressBar, ScreenHeader, Segmented } from '../components/ui/primitives';
import { BackButton } from '../components/ui/StackHeader';
import { loadFirebase, useAuth } from '../lib/auth';
import type { DonationCurrency, DonationFrequency, DonationPledgeRecord } from '../lib/firebase';

type Step = 'cadence' | 'amount' | 'focus' | 'review' | 'done';
const STEPS: Array<Exclude<Step, 'done'>> = ['cadence', 'amount', 'focus', 'review'];
const DRAFT_KEY = 'ic_donate_draft_v2'; // same key as the website

const PILLARS = [
  { id: 'most-needed', label: 'All Broadcasts', detail: 'Where most needed' },
  { id: 'quran-seerah', label: 'Quran & Seerah', detail: 'Recitations & tafsir' },
  { id: 'news-analysis', label: 'News & Analysis', detail: 'Independent reporting' },
  { id: 'documentaries', label: 'Documentaries', detail: 'Heritage & culture' },
  { id: 'kids-family', label: 'Kids & Family', detail: 'Values for young viewers' },
  { id: 'live-haramain', label: 'Live Makkah', detail: '24/7 Haramain feeds' },
];
const CUR: Record<DonationCurrency, { symbol: string; monthly: number[]; once: number[] }> = {
  GBP: { symbol: '£', monthly: [5, 10, 20, 50], once: [25, 50, 100, 250] },
  USD: { symbol: '$', monthly: [7, 15, 25, 65], once: [30, 65, 125, 300] },
  EUR: { symbol: '€', monthly: [6, 12, 25, 60], once: [30, 60, 115, 275] },
};
const money = (n: number, c: DonationCurrency) => `${CUR[c].symbol}${n.toFixed(2)}`;

interface Draft { step: Exclude<Step, 'done'>; frequency: DonationFrequency; currency: DonationCurrency; amount: string; custom: boolean; focus: string; giftAid: boolean; note: string }
function loadDraft(): Draft {
  const base: Draft = { step: 'cadence', frequency: 'monthly', currency: 'GBP', amount: '10', custom: false, focus: 'most-needed', giftAid: true, note: '' };
  try {
    const p = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || 'null');
    if (!p) return base;
    const currency: DonationCurrency = p.currency === 'USD' || p.currency === 'EUR' ? p.currency : 'GBP';
    return {
      step: STEPS.includes(p.step) ? p.step : 'cadence',
      frequency: p.frequency === 'one-time' ? 'one-time' : 'monthly',
      currency,
      amount: typeof (p.amountInput ?? p.amount) === 'string' && (p.amountInput ?? p.amount).trim() ? p.amountInput ?? p.amount : base.amount,
      custom: !!(p.isCustomAmount ?? p.custom),
      focus: PILLARS.some((x) => x.id === (p.focusId ?? p.focus)) ? p.focusId ?? p.focus : base.focus,
      giftAid: typeof p.giftAid === 'boolean' ? p.giftAid : currency === 'GBP',
      note: typeof (p.dedicationNote ?? p.note) === 'string' ? (p.dedicationNote ?? p.note).slice(0, 180) : '',
    };
  } catch { return base; }
}

export default function Donate() {
  const nav = useNavigate();
  const { user } = useAuth();
  const [d, setD] = useState(loadDraft);
  const [step, setStep] = useState<Step>(d.step);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{ pledge: DonationPledgeRecord; saved: boolean } | null>(null);

  useEffect(() => { if (step === 'done') return; try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ step, frequency: d.frequency, currency: d.currency, amountInput: d.amount, isCustomAmount: d.custom, focusId: d.focus, giftAid: d.giftAid, dedicationNote: d.note })); } catch { /* ignore */ } }, [d, step]);

  const cfg = CUR[d.currency];
  const presets = d.frequency === 'monthly' ? cfg.monthly : cfg.once;
  const amount = Math.round(Number(d.amount) * 100) / 100;
  const valid = Number.isFinite(amount) && amount >= 1 && amount <= 100000;
  const giftAid = d.currency === 'GBP' && d.giftAid;
  const bonus = giftAid && valid ? Math.round(amount * 0.25 * 100) / 100 : 0;
  const focus = PILLARS.find((p) => p.id === d.focus) ?? PILLARS[0];
  const note = useMemo(() => [focus.label, d.note.trim()].filter(Boolean).join(' — ').slice(0, 280), [focus, d.note]);
  const set = (patch: Partial<Draft>) => { setError(null); setD((x) => ({ ...x, ...patch })); };

  const changeCurrency = (c: DonationCurrency) => {
    const old = d.frequency === 'monthly' ? cfg.monthly : cfg.once;
    const next = d.frequency === 'monthly' ? CUR[c].monthly : CUR[c].once;
    const idx = old.indexOf(Number(d.amount));
    set({ currency: c, giftAid: c === 'GBP' ? d.giftAid : false, ...(d.custom ? {} : { amount: String(next[idx !== -1 ? idx : 1]) }) });
  };
  const changeFrequency = (f: DonationFrequency) => {
    if (!d.custom) set({ frequency: f, amount: String((f === 'monthly' ? cfg.monthly : cfg.once)[1]) }); else set({ frequency: f });
  };

  const next = () => {
    if ((step === 'cadence' || step === 'amount') && !valid) return setError(`Please enter an amount between ${cfg.symbol}1 and ${cfg.symbol}100,000.`);
    setError(null);
    setStep(step === 'cadence' || step === 'amount' ? 'focus' : STEPS[Math.min(STEPS.indexOf(step as Exclude<Step, 'done'>) + 1, 3)]);
  };

  const confirm = async () => {
    if (!valid) { setStep('amount'); return setError(`Please enter an amount between ${cfg.symbol}1 and ${cfg.symbol}100,000.`); }
    setBusy(true); setError(null);
    try {
      if (user?.emailVerified) {
        const fb = await loadFirebase();
        const saved = await fb.saveDonationPledge(user, { frequency: d.frequency, currency: d.currency, amount, giftAid, note });
        setReceipt({ pledge: saved, saved: true });
      } else {
        const suffix = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, 'X');
        setReceipt({ saved: false, pledge: { id: `plg_${Date.now()}`, uid: user?.uid || 'guest', frequency: d.frequency, currency: d.currency, amount, giftAid, giftAidBonus: bonus, referenceCode: `IC-${new Date().getFullYear()}-${suffix}`, note, status: 'pledged', createdAtMs: Date.now() } });
      }
      sessionStorage.removeItem(DRAFT_KEY);
      setStep('done');
    } catch (e) {
      setError(e instanceof Error && !e.message.startsWith('{') ? e.message : 'We could not save your pledge. Please try again.');
    } finally { setBusy(false); }
  };

  const downloadReceipt = (p: DonationPledgeRecord) => {
    const lines = ['ISLAM CHANNEL — SUPPORTER PLEDGE RECEIPT', '========================================', `Reference:    ${p.referenceCode}`, `Date:         ${new Date(p.createdAtMs).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`, `Cadence:      ${p.frequency === 'monthly' ? 'Monthly' : 'One-time'}`, `Amount:       ${money(p.amount, p.currency)}`, `Gift Aid:     ${p.giftAid ? `Yes (+${money(p.giftAidBonus, p.currency)})` : 'No'}`, ...(p.note ? [`Focus / Note: ${p.note}`] : []), '', 'This is a pledge receipt. No payment has been taken.'];
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = `${p.referenceCode}.txt`; a.click(); URL.revokeObjectURL(url);
  };

  const idx = step === 'done' ? 4 : step === 'amount' ? 0 : STEPS.indexOf(step);
  const monthlyLine = d.frequency === 'monthly' ? `${money(valid ? amount : 0, d.currency)} a month · ${money(valid ? amount * 12 : 0, d.currency)} a year keeping broadcasts free` : `${money(valid ? amount : 0, d.currency)} one-time gift keeping broadcasts free`;
  const titles: Record<Step, string> = { cadence: 'How often?', amount: 'How much?', focus: 'Where should it go?', review: 'Confirm your pledge', done: 'Thank you' };

  if (step === 'cadence' || step === 'amount') {
    return (
      <div className="relative flex min-h-full flex-col overflow-hidden bg-[radial-gradient(ellipse_80%_50%_at_70%_30%,rgba(120,80,30,0.45),transparent_70%),linear-gradient(180deg,#131015,#0b0a0d)]">
        <BackButton className="absolute left-4 z-10" style={{ top: 'calc(var(--safe-top) + 12px)' }} />
        <div className="flex flex-1 flex-col items-center px-5 pb-10 text-center" style={{ paddingTop: 'calc(var(--safe-top) + 96px)' }}>
          <h1 className="font-display text-[44px] font-bold leading-[1.02]">Keep our voice<br /><em className="text-brand">alive in every home</em></h1>
          <p className="mt-4 max-w-[300px] text-[16px] leading-6 text-soft">Every gift keeps Quran, Seerah, and truth free worldwide.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {presets.map((p) => {
              const on = !d.custom && Number(d.amount) === p;
              return <button key={p} type="button" aria-pressed={on} onClick={() => set({ custom: false, amount: String(p) })} className={`pressable h-12 min-w-[84px] rounded-xl border px-5 text-[18px] font-semibold ${on ? 'border-white bg-white text-ink' : 'border-white/30 bg-white/5'}`}>{cfg.symbol}{p}</button>;
            })}
            <label className={`flex h-12 min-w-[170px] items-center justify-center gap-1 rounded-xl border px-4 ${d.custom ? 'border-white bg-white/10' : 'border-white/30 bg-white/5'}`}>
              {d.custom ? (
                <>
                  <span className="text-[18px] text-soft">{cfg.symbol}</span>
                  <input autoFocus value={d.amount} onChange={(e) => set({ custom: true, amount: e.target.value.replace(/[^0-9.]/g, '') })} inputMode="decimal" placeholder="Other amount" aria-label="Other amount" className="w-24 bg-transparent text-[18px] font-semibold placeholder:text-muted focus:outline-none" />
                </>
              ) : (
                <button type="button" onClick={() => set({ custom: true, amount: '' })} className="h-full w-full text-[17px] font-semibold">Other amount</button>
              )}
            </label>
          </div>
          <p className="mt-5 flex items-center justify-center gap-2 text-[14px] text-soft">
            <button type="button" onClick={() => changeFrequency(d.frequency === 'monthly' ? 'one-time' : 'monthly')} className="underline">{d.frequency === 'monthly' ? 'Switch to single gift' : 'Switch to monthly'}</button>
            <span aria-hidden="true" className="text-muted">·</span>
            {(['GBP', 'USD', 'EUR'] as DonationCurrency[]).map((c, i) => (
              <span key={c} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden="true" className="text-muted">/</span>}
                <button type="button" aria-pressed={d.currency === c} onClick={() => changeCurrency(c)} className={d.currency === c ? 'font-semibold text-brand' : ''}>{c}</button>
              </span>
            ))}
          </p>
          <p className="mt-6 max-w-[300px] text-[18px] leading-7 text-white"><span className="font-semibold text-brand">{monthlyLine.split(' ')[0]}</span>{monthlyLine.slice(monthlyLine.indexOf(' '))}</p>
          <p className="mt-3 max-w-[300px] text-[14px] leading-5 text-muted">100% viewer-funded television, streaming, and news open to every home at zero cost.</p>
          {error && <p role="alert" className="mt-4 text-[14px] text-live">{error}</p>}
          <button type="button" onClick={next} className="pressable mt-8 h-14 w-full max-w-[280px] rounded-full bg-white text-[17px] font-semibold text-ink">Next</button>
          <button type="button" onClick={() => nav(-1)} className="pressable mt-3 h-11 px-4 text-[15px] text-soft">‹ Back</button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col">
      <ScreenHeader title="Donate" />
      <div className="flex-1 px-4 pb-32 pt-1">
        <ProgressBar pct={((idx + (step === 'done' ? 0 : 1)) / 4) * 100} />
        <h2 className="mt-4 text-[28px] font-semibold leading-8 tracking-tight">{titles[step]}</h2>

        {step === 'focus' && (
          <ul className="mt-5 space-y-2">
            {PILLARS.map((p) => (
              <li key={p.id}>
                <button type="button" aria-pressed={d.focus === p.id} onClick={() => set({ focus: p.id })} className={`pressable flex h-16 w-full items-center gap-3 rounded-lg px-4 text-left ${d.focus === p.id ? 'bg-white text-ink' : 'bg-card'}`}>
                  <span className="flex-1"><span className="block text-[16px] font-semibold">{p.label}</span><span className={`block text-[13px] ${d.focus === p.id ? 'text-ink/70' : 'text-muted'}`}>{p.detail}</span></span>
                  {d.focus === p.id && <Check size={20} />}
                </button>
              </li>
            ))}
          </ul>
        )}

        {step === 'review' && (
          <div className="mt-5 space-y-3">
            <dl className="divide-y divide-line overflow-hidden rounded-lg bg-card text-[15px]">
              <Row k="Cadence" v={d.frequency === 'monthly' ? 'Monthly' : 'One-time'} />
              <Row k="Amount" v={valid ? money(amount, d.currency) : '—'} />
              <Row k="Focus" v={focus.label} />
              {bonus > 0 && <Row k="Gift Aid (+25%)" v={`+${money(bonus, d.currency)}`} />}
              {valid && <Row k="Total impact" v={money(amount + bonus, d.currency)} strong />}
            </dl>
            {d.currency === 'GBP' && (
              <label className="flex items-start gap-3 rounded-lg bg-card p-4 text-[14px] leading-5 text-soft"><input type="checkbox" checked={d.giftAid} onChange={(e) => set({ giftAid: e.target.checked })} className="mt-0.5 h-5 w-5 accent-[#ffcc05]" />I am a UK taxpayer and want Islam Channel to reclaim Gift Aid on this pledge.</label>
            )}
            <textarea value={d.note} onChange={(e) => set({ note: e.target.value.slice(0, 180) })} rows={2} placeholder="Dedication or note (optional)" aria-label="Dedication or note" className="w-full resize-none rounded-lg bg-card px-4 py-3 text-[16px] placeholder:text-muted focus:outline-none" />
            <p className="text-[13px] leading-5 text-muted">This records your pledge only. <strong className="font-semibold text-soft">No payment is taken.</strong>{' '}{user?.emailVerified ? 'It will be saved to your account.' : 'Sign in with a verified email to save it to your account; otherwise you get a receipt on this device only.'}</p>
          </div>
        )}

        {step === 'done' && receipt && (
          <div className="mt-5 space-y-4">
            <div className="rounded-lg bg-card p-5 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-ink"><Check size={26} /></span>
              <p className="mt-3 text-[15px] text-soft">Your pledge of</p>
              <p className="text-[34px] font-semibold leading-10">{money(receipt.pledge.amount, receipt.pledge.currency)}{receipt.pledge.frequency === 'monthly' ? '/mo' : ''}</p>
              <p className="mt-1 text-[13px] text-muted">Reference {receipt.pledge.referenceCode}</p>
              <p className="mt-3 text-[13px] text-muted">{receipt.saved ? 'Saved to your account.' : 'Receipt kept on this device only. No payment was taken.'}</p>
            </div>
            <button type="button" onClick={() => downloadReceipt(receipt.pledge)} className="pressable flex h-12 w-full items-center justify-center gap-2 rounded-full bg-card text-[15px] font-medium"><Download size={18} /> Download receipt</button>
            {!receipt.saved && !user && <button type="button" onClick={() => nav('/account')} className="pressable h-12 w-full rounded-full bg-card text-[15px] font-medium">Sign in to save pledges</button>}
          </div>
        )}

        {error && <p role="alert" className="mt-4 text-[14px] text-live">{error}</p>}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 flex gap-3 border-t border-line bg-surface/95 px-4 pt-3 backdrop-blur" style={{ paddingBottom: 'calc(var(--safe-bottom) + 12px)' }}>
        {step === 'done' ? (
          <button type="button" onClick={() => nav('/', { replace: true })} className="pressable h-12 flex-1 rounded-full bg-white text-[16px] font-semibold text-ink">Done</button>
        ) : (
          <>
            {idx > 0 && <button type="button" onClick={() => { setError(null); setStep(STEPS[idx - 1]); }} className="pressable h-12 w-24 rounded-full bg-card text-[15px] font-medium">Back</button>}
            <button type="button" disabled={busy} onClick={step === 'review' ? () => void confirm() : next} className={`pressable h-12 flex-1 rounded-full text-[16px] font-semibold text-ink disabled:opacity-60 ${step === 'review' ? 'bg-brand' : 'bg-white'}`}>
              {step === 'review' ? (busy ? 'Saving…' : 'Confirm pledge') : 'Continue'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function Row({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return <div className={`flex items-center justify-between px-4 py-3 ${strong ? 'font-semibold' : ''}`}><dt className="text-soft">{k}</dt><dd>{v}</dd></div>;
}
