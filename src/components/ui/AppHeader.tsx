import { Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '../../lib/cn';
import { usePrayer } from '../../lib/usePrayer';

/** Home/Live header, mirrors the website's phone header: small logo · prayer pill · search · Donate. */
export function AppHeader({ sticky = true }: { sticky?: boolean }) {
  const nav = useNavigate();
  const { active: prayer } = usePrayer(true);
  return (
    <header className={cn('z-20 flex items-center gap-2 bg-ink/90 px-4 backdrop-blur', sticky && 'sticky top-0')} style={{ paddingTop: 'var(--safe-top)', height: 'calc(56px + var(--safe-top))' }}>
      <h1 className="flex shrink-0 items-center"><img src="/logo.png" alt="Islam Channel" className="h-[24px] w-auto" /></h1>
      <div className="ml-auto flex items-center gap-1.5">
        {prayer && (
          <button type="button" onClick={() => nav('/prayer')} aria-label={`Next prayer ${prayer.nextPrayer} at ${prayer.nextPrayerTime}`} className="pressable h-9 rounded-full bg-card px-3 text-[13px] font-medium tabular-nums">
            {prayer.nextPrayer} {prayer.nextPrayerTime}
          </button>
        )}
        <button type="button" aria-label="Search" onClick={() => nav('/explore?focus=1')} className="pressable flex h-10 w-10 items-center justify-center rounded-full">
          <Search size={21} />
        </button>
        <button type="button" onClick={() => nav('/donate')} className="pressable h-8 rounded-full border border-white/30 px-3.5 text-[13px] font-semibold leading-none">Donate</button>
      </div>
    </header>
  );
}
