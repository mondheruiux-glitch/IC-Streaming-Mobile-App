import { CalendarDays, Share } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ScheduleSlot } from '../../data/types';
import { LogoArch } from '../brand/LogoArch';
import { useToast } from './Toast';

/** Title + meta + Live TV schedule / Share, as on the website's Home and Live pages. */
export function LiveInfo({ slot, showSchedule = true, channelRow = false }: { slot: ScheduleSlot; showSchedule?: boolean; channelRow?: boolean }) {
  const nav = useNavigate();
  const { node, show } = useToast();
  const [more, setMore] = useState(false);
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: 'Islam Channel Live', url: location.origin });
      else { await navigator.clipboard.writeText(location.origin); show('Link copied'); }
    } catch { /* cancelled */ }
  };
  return (
    <div className="px-4 pt-3">
      <h2 className="text-[22px] font-medium leading-7 tracking-[-0.01em]">{slot.title}</h2>
      <p className={`mt-0.5 text-[13.5px] font-medium text-soft ${more ? '' : 'truncate'}`}>
        LIVE · {slot.cat} · {slot.timeRange}{more && slot.presenter ? ` · ${slot.presenter}` : ''}{' '}
        <button type="button" onClick={() => setMore((m) => !m)} className="font-semibold text-white">{more ? 'less' : '…more'}</button>
      </p>
      {channelRow && (
        <div className="mt-3 flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-card"><LogoArch className="h-[18px] w-auto" /></span>
          <span className="min-w-0 flex-1 leading-5"><span className="block text-[15px] font-semibold">Islam Channel</span><span className="block text-[12.5px] text-muted">Live broadcast</span></span>
          <button type="button" onClick={() => nav('/donate')} className="pressable h-8 rounded-full bg-white px-3.5 text-[12.5px] font-semibold leading-none text-black">Donate</button>
        </div>
      )}
      <div className="mt-3 flex gap-2">
        {showSchedule && (
          <button type="button" onClick={() => nav('/live')} className="pressable inline-flex h-10 items-center gap-2 rounded-full border border-white/20 bg-card px-4 text-[14px] font-medium"><CalendarDays size={17} />Live TV schedule</button>
        )}
        {!showSchedule && (
          <button type="button" onClick={() => document.getElementById('broadcast-schedule')?.scrollIntoView({ behavior: 'smooth' })} className="pressable inline-flex h-10 items-center gap-2 rounded-full border border-white/20 bg-card px-4 text-[14px] font-medium"><CalendarDays size={17} />Schedule</button>
        )}
        <button type="button" onClick={share} className="pressable inline-flex h-10 items-center gap-2 rounded-full border border-white/20 bg-card px-4 text-[14px] font-medium"><Share size={17} />Share</button>
      </div>
      {node}
    </div>
  );
}
