import { PHASE_SUBTITLES, PrayerPhaseIcon, SkyBackdrop } from './sky';
import type { PrayerName } from '../../lib/prayer-engine';

/** Compact themed prayer card (More tab). Sky follows the current prayer. */
export function PrayerCard({ phase, next, time, remaining, place, onClick }: { phase: PrayerName; next: PrayerName; time: string; remaining: string; place: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={`Next prayer ${next} at ${time}, in ${remaining}. Open prayer times`} className="pressable relative mx-4 mt-3 block w-[calc(100%-32px)] overflow-hidden rounded-[22px] text-left text-white shadow-[0_10px_30px_rgba(0,0,0,0.35)]">
      <SkyBackdrop phase={phase} />
      <span className="relative block p-4 pb-5">
        <span className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.14em] text-white/85">
          <span>{place}</span>
          <span className="flex items-center gap-1.5 normal-case tracking-normal"><PrayerPhaseIcon phase={phase} className="size-4" />{PHASE_SUBTITLES[phase]}</span>
        </span>
        <span className="mt-4 flex items-end justify-between">
          <span>
            <span className="block text-[13px] font-medium text-white/85">Next prayer</span>
            <span className="block text-[34px] font-extralight leading-9 tracking-tight" style={{ textShadow: '0 4px 24px rgba(0,0,0,0.25)' }}>{next}</span>
          </span>
          <span className="text-right">
            <span className="block text-[34px] font-light leading-9 tabular-nums" style={{ textShadow: '0 4px 24px rgba(0,0,0,0.25)' }}>{time}</span>
            <span className="block text-[13px] text-white/85">in {remaining}</span>
          </span>
        </span>
      </span>
    </button>
  );
}
