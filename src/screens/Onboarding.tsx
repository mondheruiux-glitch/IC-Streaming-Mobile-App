import { AnimatePresence, motion, useReducedMotion, type PanInfo } from 'motion/react';
import { Bell, Check, LocateFixed, Plus, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PrayerArc } from '../components/prayer/PrayerArc';
import { PrayerPhaseIcon, SkyBackdrop } from '../components/prayer/sky';
import { PosterBackdrop } from '../components/ui/PosterBackdrop';
import { PRAYER_ORDER } from '../lib/prayer-engine';
import { sync } from '../data/api';
import { onboardedStore } from '../lib/store';
import { usePrayer } from '../lib/usePrayer';

const spring = { type: 'spring', stiffness: 420, damping: 32, mass: 0.5 } as const;
const EASE = [0.22, 1, 0.36, 1] as const;

const PAGES = [
  { title: 'Islam Channel, live and on demand', body: 'Watch the channel live, or catch up on series, films and documentaries.' },
  { title: 'Prayer times wherever you are', body: 'Daily times, Qibla and adhkar, with reminders before each prayer.' },
  { title: 'Save it, get reminded, pick up where you left off', body: 'Your list and progress stay on this device, and sync when you sign in.' },
];

function Rise({ active, i, children }: { active: boolean; i: number; children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={false}
      animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: reduce ? 0 : 8 }}
      transition={{ duration: 0.28, ease: EASE, delay: active ? 0.12 + i * 0.04 : 0 }}
    >
      {children}
    </motion.div>
  );
}

function LiveVisual({ active }: { active: boolean }) {
  return (
    <div className="relative mx-auto h-full w-full overflow-hidden rounded-[26px] border border-white/12 bg-card">
      <PosterBackdrop soft />
      <motion.span
        initial={false}
        animate={active ? { scale: [0.8, 1.08, 1], opacity: 1 } : { scale: 0.8, opacity: 0 }}
        transition={{ duration: 0.45, ease: EASE, delay: 0.2 }}
        className="absolute left-4 top-4 inline-flex h-7 items-center gap-1.5 rounded-full bg-live px-3 text-[12px] font-semibold uppercase tracking-[0.06em]"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-white" /> Live
      </motion.span>
    </div>
  );
}

function PrayerVisual({ active }: { active: boolean }) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!active) { setStep(0); return; }
    if (reduce) { setStep(3); return; }
    // Walk the day from Fajr to Isha, then loop.
    let i = 0;
    setStep(0);
    const id = setInterval(() => { i = (i + 1) % (PRAYER_ORDER.length + 1); setStep(Math.min(i, PRAYER_ORDER.length - 1)); }, 1500);
    return () => clearInterval(id);
  }, [active, reduce]);
  const cur = PRAYER_ORDER[step];
  const next = PRAYER_ORDER[Math.min(step + 1, PRAYER_ORDER.length - 1)];
  const progress = Math.min(0.97, Math.max(0.03, step / (PRAYER_ORDER.length - 1)));
  return (
    <div className="flex h-full items-center"><div className="relative mx-auto flex h-[300px] max-h-full w-full flex-col justify-center overflow-hidden rounded-[26px] border border-white/12">
      <SkyBackdrop phase={cur} className="absolute inset-0" />
      <div className="relative px-3">
        <div className="mb-2 flex h-7 items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.p key={cur} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2, ease: EASE }} className="inline-flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.06em] text-white/90">
              <PrayerPhaseIcon phase={cur} className="size-5" /> {cur}
            </motion.p>
          </AnimatePresence>
        </div>
        <PrayerArc progress={progress} target={null} phase={cur} currentPrayer={cur} nextPrayer={next} passedCount={step + 1} />
      </div>
    </div></div>
  );
}

function Swap({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span key={k} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18, ease: EASE }} className="block">{children}</motion.span>
    </AnimatePresence>
  );
}

function ListVisual({ active }: { active: boolean }) {
  const reduce = useReducedMotion();
  const item = sync.sections[0]?.items[0];
  // 0 cards in · 1 progress fills + play pressed · 2 added to My List · 3 reminder set · loops
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    if (!active) { setPhase(0); return; }
    if (reduce) { setPhase(3); return; }
    let alive = true;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const run = () => {
      if (!alive) return;
      setPhase(0);
      timers.push(setTimeout(() => alive && setPhase(1), 900));
      timers.push(setTimeout(() => alive && setPhase(2), 2200));
      timers.push(setTimeout(() => alive && setPhase(3), 3400));
      timers.push(setTimeout(run, 6200));
    };
    run();
    return () => { alive = false; timers.forEach(clearTimeout); };
  }, [active, reduce]);

  const added = phase >= 2, reminded = phase >= 3;
  const card = (i: number) => ({
    initial: false as const,
    animate: active ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 24, scale: 0.96 },
    transition: { ...spring, delay: active ? 0.15 + i * 0.12 : 0 },
  });
  return (
    <div className="mx-auto flex h-full w-full max-w-[340px] flex-col justify-center gap-3">
      <motion.div {...card(0)} className="flex items-center gap-3 rounded-2xl border border-white/12 bg-card p-3">
        {item && <img src={item.image} alt="" className="aspect-[16/10] w-[104px] rounded-lg object-cover" />}
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted">Continue watching</p>
          <p className="truncate text-[15px] font-medium">{item?.title ?? 'Your series'}</p>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/15"><motion.div initial={false} animate={{ width: phase >= 1 ? '62%' : '12%' }} transition={{ duration: phase >= 1 ? 1.1 : 0.25, ease: EASE }} className="h-full rounded-full bg-brand" /></div>
        </div>
        <motion.span animate={phase === 1 ? { scale: [1, 0.86, 1.08, 1] } : { scale: 1 }} transition={{ duration: 0.5, delay: 1.1, ease: EASE }} className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink"><Play size={15} fill="currentColor" /></motion.span>
      </motion.div>
      <motion.div {...card(1)} className="flex items-center gap-3 rounded-2xl border border-white/12 bg-card px-4 py-3.5">
        <motion.span animate={{ backgroundColor: added ? '#ffcc05' : '#25202a', color: added ? '#131015' : '#ffffff', rotate: added ? 360 : 0 }} transition={{ duration: 0.35, ease: EASE }} className="flex h-9 w-9 items-center justify-center rounded-full">
          {added ? <Check size={18} strokeWidth={3} /> : <Plus size={18} />}
        </motion.span>
        <p className="flex-1 text-[15px] font-medium"><Swap k={added ? 'a' : 'n'}>{added ? 'Added to My List' : 'Add to My List'}</Swap></p>
      </motion.div>
      <motion.div {...card(2)} className="flex items-center gap-3 rounded-2xl border border-white/12 bg-card px-4 py-3.5">
        <motion.span animate={{ backgroundColor: reminded ? '#ffcc05' : '#25202a', color: reminded ? '#131015' : '#ffffff' }} transition={{ duration: 0.3 }} className="flex h-9 w-9 items-center justify-center rounded-full">
          <motion.span key={reminded ? 'ring' : 'idle'} animate={reminded ? { rotate: [0, -22, 18, -12, 8, 0] } : { rotate: 0 }} transition={{ duration: 0.7, ease: 'easeOut' }} style={{ transformOrigin: '50% 10%' }} className="flex"><Bell size={17} fill={reminded ? 'currentColor' : 'none'} /></motion.span>
        </motion.span>
        <p className="flex-1 text-[15px] font-medium"><Swap k={reminded ? 'r' : 'n'}>{reminded ? 'Reminder set for the next show' : 'Remind me of the next show'}</Swap></p>
      </motion.div>
    </div>
  );
}

export default function Onboarding() {
  const nav = useNavigate();
  const reduce = useReducedMotion();
  const [page, setPage] = useState(0);
  const [geo, setGeo] = useState<'idle' | 'ok' | 'fail'>('idle');
  const { settings, update } = usePrayer(false);
  const last = page === PAGES.length - 1;

  const finish = (to?: string) => {
    onboardedStore.write(true);
    if (to) nav(to);
  };
  const go = (n: number) => setPage(Math.max(0, Math.min(PAGES.length - 1, n)));
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -400) go(page + 1);
    else if (info.offset.x > 60 || info.velocity.x > 400) go(page - 1);
  };
  const useGps = () => {
    if (!navigator.geolocation) return setGeo('fail');
    navigator.geolocation.getCurrentPosition(
      (p) => { update({ location: { id: 'gps', label: 'My location', country: '', lat: p.coords.latitude, lng: p.coords.longitude, defaultMethod: settings.method, source: 'gps' } }); setGeo('ok'); },
      () => setGeo('fail'),
      { timeout: 8000, maximumAge: 600_000 },
    );
  };

  return (
    <motion.div
      className="fixed inset-0 z-[90] flex flex-col bg-ink"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      style={{ paddingTop: 'var(--safe-top)', paddingBottom: 'var(--safe-bottom)' }}
    >
      <header className="flex h-14 shrink-0 items-center justify-between px-5">
        <img src="/logo.png" alt="Islam Channel" className="h-[22px] w-auto" />
        {!last && <button type="button" onClick={() => finish()} className="pressable -mr-2 h-11 px-2 text-[15px] font-medium text-soft">Skip</button>}
      </header>

      <div className="relative min-h-0 flex-1 overflow-hidden">
        <motion.div
          className="flex h-full touch-pan-y"
          drag="x"
          dragDirectionLock
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.18}
          onDragEnd={onDragEnd}
          animate={{ x: `-${page * 100}%` }}
          transition={reduce ? { duration: 0 } : spring}
        >
          {PAGES.map((p, i) => (
            <section key={p.title} className="flex h-full w-full shrink-0 flex-col px-5" aria-hidden={i !== page} aria-label={`Step ${i + 1} of ${PAGES.length}`}>
              <div className="relative min-h-0 flex-1 pt-2">
                {i === 0 && <LiveVisual active={page === 0} />}
                {i === 1 && <PrayerVisual active={page === 1} />}
                {i === 2 && <ListVisual active={page === 2} />}
              </div>
              <div className="shrink-0 pb-4 pt-6 text-center">
                <Rise active={page === i} i={0}><h1 className="mx-auto max-w-[320px] text-[26px] font-semibold leading-[32px] tracking-[-0.01em]">{p.title}</h1></Rise>
                <Rise active={page === i} i={1}><p className="mx-auto mt-2.5 max-w-[300px] text-[15px] leading-[22px] text-soft">{p.body}</p></Rise>
              </div>
            </section>
          ))}
        </motion.div>
      </div>

      <footer className="shrink-0 px-5 pb-5">
        <div className="mb-4 flex justify-center gap-1.5" role="tablist" aria-label="Intro pages">
          {PAGES.map((p, i) => (
            <button key={p.title} type="button" role="tab" aria-selected={i === page} aria-label={`Page ${i + 1}`} onClick={() => go(i)} className="flex h-6 items-center">
              <motion.span animate={{ width: i === page ? 22 : 6, backgroundColor: i === page ? '#ffcc05' : 'rgba(255,255,255,0.3)' }} transition={spring} className="block h-1.5 rounded-full" />
            </button>
          ))}
        </div>
        {page === 1 && (
          <button type="button" onClick={useGps} className="pressable mb-2.5 flex h-12 w-full items-center justify-center gap-2 rounded-full border border-white/25 bg-card text-[15px] font-medium">
            <LocateFixed size={17} /> {geo === 'ok' ? 'Location saved' : geo === 'fail' ? 'Location unavailable. Using London' : 'Use my location'}
          </button>
        )}
        <button type="button" onClick={() => (last ? finish() : go(page + 1))} className="pressable h-12 w-full rounded-full bg-white text-[16px] font-semibold text-ink">
          {last ? 'Get started' : 'Next'}
        </button>
        {last ? (
          <button type="button" onClick={() => finish('/account')} className="pressable mt-1 h-11 w-full text-[15px] font-medium text-soft">Sign in</button>
        ) : <div className="h-11" />}
      </footer>
    </motion.div>
  );
}
