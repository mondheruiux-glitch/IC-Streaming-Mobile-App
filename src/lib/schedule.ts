import { sync } from '../data/api';
import type { ScheduleSlot } from '../data/types';

export function formatClock(totalMins: number): string {
  const wrapped = ((totalMins % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function getScheduleForDay(dayOffset: number, now = new Date()) {
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset);
  const tpl = sync.dayTemplates[dayOffset % sync.dayTemplates.length];
  const dateIso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const slots: ScheduleSlot[] = tpl.map((slot, idx) => {
    const isToday = dayOffset === 0;
    return {
      ...slot,
      slotId: `${dateIso}-${idx}-${slot.showId}`,
      timeRange: `${formatClock(slot.startMin)} – ${formatClock(slot.endMin)}`,
      durationLabel: `${slot.endMin - slot.startMin} min`,
      isLive: isToday && nowMins >= slot.startMin && nowMins < slot.endMin,
      isPast: isToday && nowMins >= slot.endMin,
    };
  });
  return { dayOffset, date, dateIso, slots };
}

export function getLiveAndNext(now = new Date()) {
  const today = getScheduleForDay(0, now);
  const nowMins = now.getHours() * 60 + now.getMinutes();
  let liveIdx = today.slots.findIndex((s) => s.isLive);
  if (liveIdx === -1) liveIdx = 0;
  const nowSlot = today.slots[liveIdx];
  let nextSlot = today.slots[liveIdx + 1];
  let nextStartsIn = nextSlot ? Math.max(1, nextSlot.startMin - nowMins) : 1;
  if (!nextSlot) {
    nextSlot = getScheduleForDay(1, now).slots[0];
    nextStartsIn = Math.max(1, 1440 - nowMins);
  }
  const span = Math.max(1, nowSlot.endMin - nowSlot.startMin);
  const elapsed = Math.max(0, Math.min(span, nowMins - nowSlot.startMin));
  const remaining = Math.max(0, span - elapsed);
  const pct = Math.max(4, Math.min(98, Math.round((elapsed / span) * 100)));
  return { nowSlot, nextSlot, elapsed, remaining, nextStartsIn, pct };
}

export function formatMinutes(mins: number): string {
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}
