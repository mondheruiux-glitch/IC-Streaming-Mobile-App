import { AnimatePresence, motion } from 'motion/react';
import { Bell, BellOff, CalendarDays, Clock, LocateFixed, MapPin, Navigation } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AdhkarList } from '../components/prayer/AdhkarList';
import { QiblaCompass } from '../components/prayer/QiblaCompass';
import { BottomSheet } from '../components/ui/BottomSheet';
import { BackButton } from '../components/ui/StackHeader';
import { PrayerArc } from '../components/prayer/PrayerArc';
import { GLASS_MODULE_BG, PHASE_SUBTITLES, PrayerPhaseIcon, SkyBackdrop } from '../components/prayer/sky';
import { Segmented } from '../components/ui/primitives';
import { CALCULATION_METHODS, GLOBAL_CITIES, PRAYER_ORDER, type PrayerLocation, type PrayerName } from '../lib/prayer-engine';
import { usePrayer } from '../lib/usePrayer';

type Tab = 'times' | 'qibla' | 'adhkar';

export default function Prayer() {
  const { settings, update, day, active, loading, now } = usePrayer();
  const [preview, setPreview] = useState<PrayerName | null>(null);
  const [tab, setTab] = useState<Tab>('times');
  const [sheet, setSheet] = useState(false);
  const [q, setQ] = useState('');
  const [geoError, setGeoError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const cities = useMemo(() => GLOBAL_CITIES.filter((c) => `${c.label} ${c.country}`.toLowerCase().includes(q.trim().toLowerCase())), [q]);

  const pickCity = (c: PrayerLocation) => { update({ location: c, method: c.defaultMethod }); setSheet(false); setQ(''); };
  const useGps = () => {
    setGeoError(null);
    if (!navigator.geolocation) return setGeoError('Location is not available on this device.');
    navigator.geolocation.getCurrentPosition(
      (p) => { update({ location: { id: 'gps', label: 'My location', country: '', lat: p.coords.latitude, lng: p.coords.longitude, defaultMethod: settings.method, source: 'gps' } }); setSheet(false); },
      () => setGeoError('Could not get your location. Choose a city instead.'),
      { timeout: 8000, maximumAge: 600_000 },
    );
  };

  const toggleReminder = async (name: PrayerName) => {
    const turningOn = !settings.reminders[name];
    if (turningOn && 'Notification' in window && Notification.permission === 'default') {
      const res = await Notification.requestPermission();
      if (res !== 'granted') return setNotice('Notifications are blocked. Enable them in your browser settings to get reminders.');
    }
    if (turningOn && 'Notification' in window && Notification.permission === 'denied') return setNotice('Notifications are blocked. Enable them in your browser settings to get reminders.');
    setNotice(turningOn ? 'Reminders show while the app is open.' : null);
    update({ reminders: { ...settings.reminders, [name]: turningOn } });
  };

  const livePhase: PrayerName = active?.currentPrayer ?? 'Isha';
  const phase = preview ?? livePhase;
  const night = phase === 'Fajr' || phase === 'Maghrib' || phase === 'Isha';
  const glass = { backgroundColor: GLASS_MODULE_BG[phase] };
  const cardCls = 'rounded-[22px] border border-white/15 backdrop-blur-xl transition-colors duration-700';

  return (
    <div className="relative min-h-full text-white">
      <div className="pointer-events-none sticky top-0 z-0 h-0"><div className="relative h-[100dvh] w-full"><AnimatePresence initial={false}><motion.div key={phase} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease: 'easeInOut' }}><SkyBackdrop phase={phase} /></motion.div></AnimatePresence></div></div>

      <header className="sticky top-0 z-20 flex items-center px-4" style={{ paddingTop: 'var(--safe-top)', height: 'calc(56px + var(--safe-top))' }}>
        <BackButton />
      </header>

      <div className="relative z-10 px-4 pb-10">
        <div className="flex flex-col items-center pt-1 text-center">
          <button type="button" onClick={() => setSheet(true)} className="pressable inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[12px] font-semibold uppercase tracking-[0.16em] text-white/90">
            {settings.location.source === 'gps' ? <Navigation size={13} /> : <MapPin size={13} />}{settings.location.source === 'gps' ? 'My location' : 'Prayer location'}
          </button>
          <button type="button" onClick={() => setSheet(true)} className="pressable -mt-1 rounded-xl px-3 text-[28px] font-medium tracking-tight" style={{ textShadow: '0 2px 18px rgba(0,0,0,0.2)' }}>{settings.location.label}</button>
          {active && day ? (
            <>
              <h1 className="mt-1 text-[56px] font-extralight leading-none tracking-[-0.03em]" style={{ textShadow: '0 4px 28px rgba(0,0,0,0.25)' }}>{phase}</h1>
              <p className="mt-2.5 text-[16px] font-medium tabular-nums text-white/95">
                {preview ? <>{PHASE_SUBTITLES[preview]} · <span className="font-semibold">{day.timings[preview]}</span></> : <>{active.nextPrayer} at <span className="font-semibold">{active.nextPrayerTime}</span> · in <span className="font-semibold">{active.remainingText}</span></>}
              </p>
              <p className="mt-1 text-[12.5px] tabular-nums text-white/80">{day.gregorianLabel} · {day.hijriLabel}</p>
              {preview && <button type="button" onClick={() => setPreview(null)} className="pressable mt-3 inline-flex h-9 items-center gap-1.5 rounded-full border border-white/25 bg-black/25 px-3.5 text-[12px] font-medium backdrop-blur-md"><Clock size={14} /> Previewing {preview} · Back to live</button>}
            </>
          ) : (
            <div className="mt-3 flex flex-col items-center gap-3"><div className="h-14 w-44 animate-pulse rounded-2xl bg-white/15" /><div className="h-4 w-56 animate-pulse rounded-full bg-white/15" />{!loading && <p className="text-[14px] text-white/80">Prayer times unavailable.</p>}</div>
          )}
        </div>

        {day && (
          <section aria-label="Today's prayers" className={`mt-5 px-2 py-3 ${cardCls}`} style={glass}>
            <div className="grid grid-cols-6 gap-0.5">
              {PRAYER_ORDER.map((name) => {
                const isNow = !preview && active?.currentPrayer === name;
                const sel = phase === name;
                return (
                  <button key={name} type="button" aria-pressed={sel} aria-label={`Preview ${name} sky`} onClick={() => setPreview((p) => (p === name || (!p && name === livePhase) ? null : name))} className={`flex min-w-0 flex-col items-center gap-1.5 rounded-2xl px-0.5 py-2 transition-colors ${sel ? 'bg-white/20 ring-1 ring-white/35' : ''}`}>
                    <span className="max-w-full truncate text-[11px] font-semibold">{isNow ? 'Now' : name}</span>
                    <PrayerPhaseIcon phase={name} className="size-5" />
                    <span className="text-[11.5px] font-medium tabular-nums">{day.timings[name]}</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        <div className="mt-4"><Segmented glass value={tab} onChange={setTab} options={[['times', 'Times'], ['qibla', 'Qibla'], ['adhkar', 'Adhkar']]} /></div>

        <div className="mt-4">
          {tab === 'times' && day && active && (
            <section aria-label="Daily schedule" className={`p-4 ${cardCls}`} style={glass}>
              <div className="flex items-center justify-between border-b border-white/15 pb-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/80">
                <span className="inline-flex items-center gap-2"><CalendarDays size={14} /> Daily schedule</span>
                <span className="inline-flex items-center gap-1.5 normal-case tracking-normal tabular-nums"><Clock size={13} />{now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              <div className="mt-2"><PrayerArc progress={active.arcProgress} target={preview ? PRAYER_ORDER.indexOf(preview) / (PRAYER_ORDER.length - 1) : null} phase={phase} currentPrayer={active.currentPrayer} nextPrayer={active.nextPrayer} passedCount={active.passedCount} /></div>
              <ul className="divide-y divide-white/12">
                {PRAYER_ORDER.map((name, i) => {
                  const isNow = active.currentPrayer === name;
                  const passed = !isNow && i < active.passedCount - 1;
                  const on = settings.reminders[name];
                  const end = i < PRAYER_ORDER.length - 1 ? day.timings[PRAYER_ORDER[i + 1]] : day.timings.Fajr;
                  return (
                    <li key={name} className={`flex min-h-[54px] items-center gap-2 rounded-xl px-1 ${isNow ? 'bg-white/12' : ''}`}>
                      <button type="button" onClick={() => setPreview((p) => (p === name ? null : name))} className="flex min-w-0 flex-1 items-center gap-3 py-2 text-left">
                        <PrayerPhaseIcon phase={name} className="size-6 shrink-0" />
                        <span className="min-w-0 flex-1">
                          <span className={`block text-[16px] ${isNow ? 'font-semibold' : 'font-medium'} ${passed ? 'text-white/70' : ''}`}>{name}{isNow && <span className="ml-2 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide">Now</span>}{!isNow && active.nextPrayer === name && <span className="ml-2 text-[11px] font-normal text-white/70">Next</span>}</span>
                          <span className="block text-[12px] tabular-nums text-white/65">until {end}</span>
                          {isNow && <span className="mt-1.5 block h-[5px] overflow-hidden rounded-full bg-white/15"><span className="block h-full rounded-full" style={{ width: `${Math.max(4, Math.min(100, active.windowProgress * 100))}%`, background: night ? 'linear-gradient(90deg,#6366f1,#93c5fd,#f8fafc)' : 'linear-gradient(90deg,#7dd3fc,#fde047,#fb923c)' }} /></span>}
                        </span>
                        <span className={`text-[18px] tabular-nums ${passed ? 'text-white/70' : 'font-medium'}`}>{day.timings[name]}</span>
                      </button>
                      <button type="button" onClick={() => toggleReminder(name)} aria-pressed={on} aria-label={`${on ? 'Turn off' : 'Turn on'} ${name} reminder`} className="pressable flex h-11 w-11 shrink-0 items-center justify-center rounded-full">
                        {on ? <Bell size={20} /> : <BellOff size={20} className="text-white/55" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
              {notice && <p role="status" className="pt-3 text-[13px] text-white/75">{notice}</p>}
              <p className="pt-3 text-[12px] text-white/60">{day.methodName}{day.source === 'fallback' ? ' · offline estimate' : ''}</p>
            </section>
          )}
          {tab === 'qibla' && <div className="-mx-4"><QiblaCompass location={settings.location} /></div>}
          {tab === 'adhkar' && <div className="-mx-4"><AdhkarList /></div>}
        </div>
      </div>

      <BottomSheet open={sheet} onClose={() => setSheet(false)} title="Location & method">
        <button type="button" onClick={useGps} className="pressable mb-2 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-white text-[15px] font-semibold text-ink"><LocateFixed size={18} /> Use my location</button>
        {geoError && <p role="alert" className="pb-2 text-[13px] text-live">{geoError}</p>}
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search city" aria-label="Search city" className="my-2 h-11 w-full rounded-full bg-card px-4 text-[16px] placeholder:text-muted focus:outline-none" />
        <ul className="max-h-[28dvh] overflow-y-auto">
          {cities.map((c) => (
            <li key={c.id}><button type="button" onClick={() => pickCity(c)} className={`flex h-11 w-full items-center justify-between text-[15px] ${c.id === settings.location.id ? 'font-semibold' : 'text-soft'}`}>{c.label}<span className="text-[13px] text-muted">{c.country}</span></button></li>
          ))}
        </ul>
        <label className="mt-3 block text-[13px] font-medium uppercase tracking-wide text-muted">Calculation method
          <select value={settings.method} onChange={(e) => update({ method: Number(e.target.value) })} className="mt-1 h-11 w-full rounded-md bg-card px-3 text-[15px] normal-case tracking-normal text-white">
            {CALCULATION_METHODS.map((m) => <option key={m.id} value={m.id}>{m.shortName}</option>)}
          </select>
        </label>
        <label className="mt-3 block text-[13px] font-medium uppercase tracking-wide text-muted">Asr calculation
          <select value={settings.school} onChange={(e) => update({ school: Number(e.target.value) })} className="mt-1 h-11 w-full rounded-md bg-card px-3 text-[15px] normal-case tracking-normal text-white">
            <option value={0}>Standard (Shafi, Maliki, Hanbali)</option>
            <option value={1}>Hanafi</option>
          </select>
        </label>
      </BottomSheet>
    </div>
  );
}
