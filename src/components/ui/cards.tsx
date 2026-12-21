import { Plus, Check, Play } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { CatalogSection, Programme } from '../../data/types';
import { toggleInList } from '../../lib/store';
import { useMyList } from '../../lib/hooks';
import { ProgressBar } from './primitives';

export function PosterCard({ prog, width = 132 }: { prog: Programme; width?: number | string }) {
  const nav = useNavigate();
  return (
    <button
      type="button"
      onClick={() => nav(`/detail/${prog.id}`)}
      className="pressable text-left"
      style={{ width }}
      aria-label={prog.title}
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-md bg-card">
        <img src={prog.image} alt="" loading="lazy" className="h-full w-full object-cover" style={{ objectPosition: prog.crop }} />
      </div>
      <p className="mt-2 line-clamp-2 text-[14px] font-medium leading-5">{prog.posterTitle}</p>
      <p className="line-clamp-1 text-[12px] text-muted">{prog.footPrimary}</p>
    </button>
  );
}

export function LandscapeCard({
  prog, subtitle, progressPct, width = 240, onClick,
}: { prog: Programme; subtitle?: string; progressPct?: number; width?: number | string; onClick?: () => void }) {
  const nav = useNavigate();
  return (
    <button
      type="button"
      onClick={onClick ?? (() => nav(`/detail/${prog.id}`))}
      className="pressable text-left"
      style={{ width }}
      aria-label={prog.title}
    >
      <div className="relative aspect-video overflow-hidden rounded-md bg-card">
        <img src={prog.image} alt="" loading="lazy" className="h-full w-full object-cover" style={{ objectPosition: prog.crop }} />
        {progressPct !== undefined && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-2 pb-2 pt-6">
            <ProgressBar pct={progressPct} />
          </div>
        )}
      </div>
      <p className="mt-2 line-clamp-1 text-[14px] font-medium">{prog.title}</p>
      {subtitle && <p className="line-clamp-1 text-[12px] text-muted">{subtitle}</p>}
    </button>
  );
}

export function ListButton({ id, label = false }: { id: string; label?: boolean }) {
  const list = useMyList();
  const on = list.includes(id);
  return (
    <button
      type="button"
      onClick={() => toggleInList(id)}
      aria-pressed={on}
      aria-label={on ? 'Remove from My List' : 'Add to My List'}
      className="pressable inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white/15 px-4 text-[15px] font-medium backdrop-blur"
    >
      {on ? <Check size={20} /> : <Plus size={20} />}
      {label && <span>{on ? 'In My List' : 'My List'}</span>}
    </button>
  );
}

/** Landscape card used by Continue Watching / Top 10 / New Episodes: round "+" (My List), optional ▶ and rank badge. */
export function ShowCard({ prog, title, subtitle, progressPct, rank, play, width = 280, onOpen }: { prog: Programme; title?: string; subtitle?: string; progressPct?: number; rank?: number; play?: boolean; width?: number | string; onOpen?: () => void }) {
  const nav = useNavigate();
  const list = useMyList();
  const on = list.includes(prog.id);
  const open = onOpen ?? (() => nav(`/detail/${prog.id}`));
  return (
    <div role="link" tabIndex={0} aria-label={`${rank ? `${rank}. ` : ''}${prog.title}`} onClick={open} onKeyDown={(e) => e.key === 'Enter' && open()} className="pressable cursor-pointer text-left" style={{ width }}>
      <div className="relative aspect-video overflow-hidden rounded-lg bg-card">
        <img src={prog.image} alt="" loading="lazy" className="h-full w-full object-cover" style={{ objectPosition: prog.crop }} />
        {rank !== undefined && <span aria-hidden="true" className="absolute left-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-white/70 bg-black/55 text-[14px] font-semibold backdrop-blur">{rank}</span>}
        <button type="button" aria-label={on ? 'Remove from My List' : 'Add to My List'} aria-pressed={on} onClick={(e) => { e.stopPropagation(); toggleInList(prog.id); }} className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 backdrop-blur">
          {on ? <Check size={17} /> : <Plus size={17} />}
        </button>
        {play && <span aria-hidden="true" className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink"><Play size={18} fill="currentColor" /></span>}
        {progressPct !== undefined && <div className="absolute inset-x-0 bottom-0"><ProgressBar pct={progressPct} className="h-1 rounded-none" /></div>}
      </div>
      <p className="mt-2 line-clamp-1 text-[16px] font-semibold">{title ?? prog.title}</p>
      {subtitle && <p className="line-clamp-1 text-[13px] text-muted">{subtitle}</p>}
    </div>
  );
}

export function Top10Rail({ items }: { items: Programme[] }) {
  return (
    <div className="rail no-scrollbar">
      {items.slice(0, 10).map((p, i) => <ShowCard key={p.id} prog={p} rank={i + 1} subtitle={p.footPrimary} />)}
    </div>
  );
}

export function CategoryTile({ section, onClick, subtitle }: { section: CatalogSection; onClick: () => void; subtitle?: string }) {
  const cover = section.items[0];
  return (
    <button type="button" onClick={onClick} className="pressable relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-card text-left">
      {cover && <img src={cover.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: cover.crop }} />}
      <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/10" />
      <svg aria-hidden="true" className="absolute right-2 top-2 text-brand" width="14" height="16" viewBox="0 0 14 16" fill="none"><path d="M1.5 15V6.5a5.5 5.5 0 0 1 11 0V15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
      <span className="absolute inset-x-0 bottom-0 block p-3">
        <span className="block text-[17px] font-semibold leading-[22px]">{section.title}</span>
        <span className="block text-[13px] text-soft">{subtitle ?? `${section.items.length} titles`}</span>
      </span>
    </button>
  );
}
