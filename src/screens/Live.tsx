import { Bell, BellRing, Plus, Check, Volume2, VolumeX } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DailymotionPlayer } from '../components/player/DailymotionPlayer';
import { LandscapeCard } from '../components/ui/cards';
import { AppHeader } from '../components/ui/AppHeader';
import { LiveInfo } from '../components/ui/LiveInfo';
import { LiveBadge, ProgressBar, SectionHead, Segmented } from '../components/ui/primitives';
import { LIVE_VIDEO_ID, sync } from '../data/api';
import { useMyList, useNow, useReminders } from '../lib/hooks';
import { formatMinutes, getLiveAndNext, getScheduleForDay } from '../lib/schedule';
import { toggleInList, toggleReminder } from '../lib/store';

export default function Live({ active }: { active: boolean }) {
  const nav = useNavigate();
  const now = useNow();
  const reminders = useReminders();
  const [muted, setMuted] = useState(true);
  const [day, setDay] = useState(0);
  const [filter, setFilter] = useState<'all' | 'catchup' | 'reminders'>('all');
  const list = useMyList();
  const { nowSlot, nextSlot, elapsed, remaining, nextStartsIn, pct } = useMemo(() => getLiveAndNext(now), [now]);
  const schedule = useMemo(() => getScheduleForDay(day, now), [day, now]);

  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => {
      const d = getScheduleForDay(i, now).date;
      return { i, name: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-GB', { weekday: 'short' }), date: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) };
    }),
    [now],
  );

  const shown = schedule.slots.filter((sl) => (filter === 'all' ? true : filter === 'catchup' ? (day === 0 ? sl.isPast : true) : reminders.includes(sl.slotId)));
  const nowProg = sync.getProgramme(nowSlot.showId);
  const nextProg = sync.getProgramme(nextSlot.showId);
  const catchUp = schedule.slots.filter((s) => (day === 0 ? s.isPast : true)).slice(0, 12);

  return (
    <div>
      <AppHeader sticky={false} />
      {/* Pinned player: stays on screen while the page scrolls (website Live behaviour) */}
      <div className="sticky top-0 z-20 bg-ink" style={{ paddingTop: 'var(--safe-top)' }}>
        <div className="relative aspect-video w-full bg-card">
          {active && <DailymotionPlayer videoId={LIVE_VIDEO_ID} muted={muted} className="absolute inset-0" />}
          <LiveBadge className="pointer-events-none absolute left-3 top-3" />
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute' : 'Mute'}
            className="pressable absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-black/55 backdrop-blur"
          >
            {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </button>
        </div>
      </div>

      <LiveInfo slot={nowSlot} showSchedule={false} channelRow />

      <section className="px-4 pt-5" aria-label="Now and next">
        <article className="rounded-lg bg-card p-4">
          <p className="flex items-center justify-between"><span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-white"><span className="h-[7px] w-[7px] shrink-0 rounded-full bg-live" aria-hidden="true" />Now airing<span aria-hidden="true">·</span><span className="normal-case font-medium tracking-normal text-muted">{nowSlot.timeRange}</span></span><span className="whitespace-nowrap text-[12.5px] font-medium text-muted">{nowSlot.durationLabel}</span></p>
          <div className="mt-3 flex gap-3">
            {nowProg && <img src={nowProg.image} alt="" className="h-[72px] w-[72px] shrink-0 rounded-md object-cover" style={{ objectPosition: nowProg.crop }} />}
            <div className="min-w-0">
              <h3 className="line-clamp-2 text-[18px] font-semibold leading-6">{nowSlot.title}</h3>
              <p className="truncate text-[13px] text-muted">{nowSlot.cat} · {nowSlot.presenter}</p>
            </div>
          </div>
          <ProgressBar pct={pct} className="mt-3" />
          <p className="mt-1.5 flex justify-between text-[12px] text-muted"><span>{formatMinutes(elapsed)} elapsed</span><span>{formatMinutes(remaining)} remaining</span></p>
          <div className="mt-3 flex gap-2">
            <button type="button" disabled={!nowProg} onClick={() => nowProg && nav(`/detail/${nowProg.id}`)} className="pressable h-11 whitespace-nowrap rounded-full bg-white px-4 text-[14.5px] font-semibold text-black">View Programme</button>
            {nowProg && (
              <button type="button" onClick={() => toggleInList(nowProg.id)} aria-pressed={list.includes(nowProg.id)} className="pressable inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full border border-white/25 px-4 text-[14.5px] font-medium">
                {list.includes(nowProg.id) ? <Check size={18} /> : <Plus size={18} />}{list.includes(nowProg.id) ? 'In my list' : 'Add to my list'}
              </button>
            )}
          </div>
        </article>

        <article className="mt-3 rounded-lg bg-card p-4">
          <p className="flex items-center justify-between"><span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted"><span>Up next</span><span aria-hidden="true">·</span><span className="normal-case font-medium tracking-normal">{nextSlot.timeRange}</span></span><span className="whitespace-nowrap text-[12.5px] font-medium text-muted">Starts in {formatMinutes(nextStartsIn)}</span></p>
          <div className="mt-3 flex gap-3">
            {nextProg && <img src={nextProg.image} alt="" className="h-[64px] w-[64px] shrink-0 rounded-md object-cover" style={{ objectPosition: nextProg.crop }} />}
            <div className="min-w-0">
              <h3 className="line-clamp-2 text-[17px] font-semibold leading-6">{nextSlot.title}</h3>
              <p className="truncate text-[13px] text-muted">{nextSlot.cat} · {nextSlot.presenter}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <button type="button" onClick={() => toggleReminder(nextSlot.slotId)} aria-pressed={reminders.includes(nextSlot.slotId)} className="pressable inline-flex h-10 items-center gap-2 rounded-full border border-white/25 px-4 text-[14px] font-medium">
              {reminders.includes(nextSlot.slotId) ? <BellRing size={17} /> : <Bell size={17} />}{reminders.includes(nextSlot.slotId) ? 'Reminder set' : 'Remind me'}
            </button>
            <button type="button" disabled={!nextProg} onClick={() => nextProg && nav(`/detail/${nextProg.id}`)} className="pressable h-10 px-2 text-[14px] font-medium text-soft">View Programme</button>
          </div>
        </article>
      </section>

      <section id="broadcast-schedule" aria-label="Broadcast schedule" className="scroll-mt-[calc(var(--safe-top)+240px)]">
        <SectionHead title="Broadcast schedule" />
        <p className="-mt-2 px-4 pb-3 text-[13px] text-muted">All times UK (GMT)</p>
        <div className="px-4 pb-3"><Segmented value={filter} onChange={setFilter} options={[['all', 'All'], ['catchup', 'Catch-up'], ['reminders', 'Reminders']]} /></div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-3" role="tablist" aria-label="Days">
          {days.map((d) => (
            <button key={d.i} type="button" aria-pressed={day === d.i} onClick={() => setDay(d.i)} className={`pressable shrink-0 rounded-lg border px-4 py-2 text-left ${day === d.i ? 'border-white bg-white text-ink' : 'border-white/25 text-soft'}`}>
              <span className="block text-[15px] font-semibold leading-5">{d.name}</span>
              <span className="block text-[13px] leading-4 opacity-80">{d.date}</span>
            </button>
          ))}
        </div>
        <ul className="px-4">
          {shown.map((slot) => {
            const prog = sync.getProgramme(slot.showId);
            return (
              <li key={slot.slotId} className={`flex items-center gap-3 border-t border-line py-3 ${slot.isPast ? 'opacity-55' : ''}`}>
                <div className="w-[88px] shrink-0 text-[13px] leading-5 text-soft">
                  <p className="font-medium tabular-nums">{slot.timeRange.split(' – ')[0]}</p>
                  <p className="text-muted">{slot.durationLabel}</p>
                </div>
                <button type="button" disabled={!prog} onClick={() => prog && nav(`/detail/${prog.id}`)} className="min-w-0 flex-1 text-left">
                  <p className="flex items-center gap-2 text-[15px] font-medium leading-5">
                    <span className="truncate">{slot.title}</span>
                    {slot.isLive && <LiveBadge className="h-5 px-1.5 text-[10px]" />}
                  </p>
                  <p className="truncate text-[12px] text-muted">{slot.cat} · {slot.presenter}</p>
                </button>
                {!slot.isPast && !slot.isLive && <ReminderButton slotId={slot.slotId} on={reminders.includes(slot.slotId)} />}
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-label="Catch-up">
        <SectionHead title="Catch up" />
        <div className="rail no-scrollbar">
          {catchUp.map((s) => {
            const prog = sync.getProgramme(s.showId);
            return prog ? <LandscapeCard key={s.slotId} prog={prog} subtitle={`${s.title} · ${s.durationLabel}`} width={232} /> : null;
          })}
        </div>
      </section>
      <div className="h-8" />
    </div>
  );
}

function ReminderButton({ slotId, on }: { slotId: string; on: boolean }) {
  return (
    <button
      type="button"
      onClick={() => toggleReminder(slotId)}
      aria-pressed={on}
      aria-label={on ? 'Remove reminder' : 'Remind me'}
      className="pressable flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-card-hi"
    >
      {on ? <BellRing size={20} /> : <Bell size={20} className="text-soft" />}
    </button>
  );
}
