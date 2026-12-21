import { BookOpen, ChevronRight, Clock, Heart, ListVideo, Settings as Cog, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { sync } from '../data/api';
import { useAuth } from '../lib/auth';
import { useMyList, useSavedArticles } from '../lib/hooks';
import { usePrayer } from '../lib/usePrayer';
import { PrayerCard } from '../components/prayer/PrayerHero';
import { SectionHead } from '../components/ui/primitives';

export default function More() {
  const nav = useNavigate();
  const { user } = useAuth();
  const list = useMyList();
  const savedArticles = useSavedArticles();
  const { active, day, settings } = usePrayer();

  const name = user ? user.displayName?.trim() || user.email?.split('@')[0] || 'Account' : null;
  const rows = [
    { to: '/prayer', label: 'Prayer & Adhkar', Icon: Clock },
    { to: '/articles', label: 'Articles', Icon: BookOpen },
    { to: '/my-list', label: 'My List', Icon: ListVideo, meta: list.length + savedArticles.length ? String(list.length + savedArticles.length) : undefined },
    { to: '/donate', label: 'Donate', Icon: Heart },
    { to: '/settings', label: 'Settings', Icon: Cog },
  ];

  return (
    <div>
      <header className="px-4 pb-2" style={{ paddingTop: 'calc(var(--safe-top) + 12px)' }}>
        <h1 className="text-[28px] font-semibold leading-8 tracking-tight">More</h1>
      </header>

      <button type="button" onClick={() => nav('/account')} className="pressable mx-4 mt-2 flex w-[calc(100%-32px)] items-center gap-3 rounded-[22px] bg-card p-4 text-left">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-card-hi to-card text-[18px] font-semibold">
          {name ? name[0].toUpperCase() : <UserRound size={22} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[17px] font-semibold">{name ?? 'Sign in'}</span>
          <span className="block truncate text-[13px] text-muted">{user ? user.email : 'Save your list and sync your pledges'}</span>
        </span>
        <ChevronRight size={20} className="text-muted" />
      </button>

      {active && day ? (
        <PrayerCard phase={active.currentPrayer} next={active.nextPrayer} time={active.nextPrayerTime} remaining={active.remainingText} place={settings.location.label} onClick={() => nav('/prayer')} />
      ) : (
        <div className="mx-4 mt-3 h-[116px] animate-pulse rounded-[22px] bg-card" aria-label="Loading prayer times" />
      )}

      <ul className="mx-4 mt-3 overflow-hidden rounded-[22px] bg-card">
        {rows.map(({ to, label, Icon, meta }, i) => (
          <li key={to} className={i ? 'border-t border-line' : ''}>
            <button type="button" onClick={() => nav(to)} className="pressable flex h-[60px] w-full items-center gap-3 px-3.5 text-left">
              <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-card-hi"><Icon size={19} /></span>
              <span className="flex-1 text-[16px]">{label}</span>
              {meta && <span className="text-[14px] text-muted">{meta}</span>}
              <ChevronRight size={18} className="text-muted" />
            </button>
          </li>
        ))}
      </ul>

      <SectionHead title="Browse categories" />
      <div className="grid grid-cols-2 gap-3 px-4 pb-8">
        {sync.sections.map((s) => (
          <button key={s.id} type="button" onClick={() => nav(`/explore?cat=${s.id}`)} className="pressable relative aspect-[16/10] overflow-hidden rounded-lg bg-card text-left">
            <img src={s.items[0]?.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
            <span className="absolute inset-x-0 bottom-0 p-3 text-[14px] font-semibold leading-[18px]">{s.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
