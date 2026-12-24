import { Settings as Cog } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ShowCard } from '../components/ui/cards';
import { ScreenHeader, SectionHead } from '../components/ui/primitives';
import { sync } from '../data/api';
import { useMyList, useProgress, useSavedArticles } from '../lib/hooks';
import { clearProgress } from '../lib/store';

/** Same structure as the website's My List: saved count, Continue Watching, Saved Programmes, Saved Articles. */
export default function MyList() {
  const nav = useNavigate();
  const list = useMyList();
  const saved = useSavedArticles();
  const progress = useProgress();
  const shows = list.map((id) => sync.getProgramme(id)).filter((p) => !!p);
  const arts = saved.map((id) => sync.articleById.get(id)).filter((a) => !!a);
  const inProgress = Object.entries(progress)
    .map(([id, p]) => ({ prog: sync.getProgramme(id), p }))
    .filter((x) => x.prog && x.p.watchedSeconds < x.p.totalSeconds * 0.95)
    .sort((a, b) => (b.p.updatedAt ?? 0) - (a.p.updatedAt ?? 0));
  const total = shows.length + arts.length;

  return (
    <div className="min-h-full pb-10">
      <ScreenHeader title="" />
      <div className="px-4 pt-1">
        <h1 className="flex items-baseline gap-3 text-[30px] font-semibold leading-tight tracking-[-0.03em]">My List <span className="text-[14px] font-medium tracking-normal text-muted">{total} saved</span></h1>
        <p className="mt-2 text-[14px] leading-5 text-muted">Programmes, series, and articles you saved to watch or read later.</p>
        <button type="button" onClick={() => nav('/settings')} className="pressable mt-4 inline-flex h-10 items-center gap-2 rounded-full border border-white/20 bg-card px-4 text-[14px] font-medium"><Cog size={17} />Settings</button>
      </div>

      {inProgress.length > 0 && (
        <section aria-label="Continue watching">
          <div className="flex items-end justify-between pr-4"><SectionHead title="Continue Watching" /><span className="pb-3 text-[13px] text-muted">{inProgress.length} in progress</span></div>
          <div className="rail no-scrollbar">
            {inProgress.map(({ prog, p }) => (
              <ShowCard key={prog!.id} prog={prog!} play subtitle={`S${p.season}, E${p.episode} · ${Math.max(1, Math.round((p.totalSeconds - p.watchedSeconds) / 60))} min left`} progressPct={(p.watchedSeconds / p.totalSeconds) * 100} onOpen={() => nav(`/watch/${prog!.id}/${p.season}/${p.episode}`)} />
            ))}
          </div>
          <div className="px-4 pt-3"><button type="button" onClick={() => confirm('Clear your watch history?') && clearProgress()} className="text-[13px] font-medium text-muted underline">Clear watch history</button></div>
        </section>
      )}

      <section aria-label="Saved programmes">
        <SectionHead title="Saved Programmes" />
        {shows.length ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-5 px-4">{shows.map((p) => <ShowCard key={p!.id} prog={p!} compact subtitle={p!.footPrimary} />)}</div>
        ) : total === 0 ? (
          <div className="mx-4 rounded-lg border border-line bg-card px-6 py-10 text-center">
            <p className="text-[17px] font-semibold">Your list is empty</p>
            <p className="mt-1 text-[14px] leading-5 text-muted">Select + Add to my list on any programme or save an article to build your personal watchlist.</p>
            <button type="button" onClick={() => nav('/explore')} className="pressable mt-4 h-11 rounded-full border border-white/25 bg-card-hi px-6 text-[15px] font-medium">Browse Explore</button>
          </div>
        ) : <p className="px-4 text-[14px] text-muted">Tap + on any show to save it here.</p>}
      </section>

      {arts.length > 0 && (
        <section aria-label="Saved articles">
          <SectionHead title="Saved Articles" />
          <ul className="px-4">
            {arts.map((a) => (
              <li key={a!.id} className="border-t border-line">
                <button type="button" onClick={() => nav(`/article/${a!.id}`)} className="pressable flex w-full items-center gap-3 py-3 text-left">
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12px] text-muted">{a!.tag} · {a!.date}</span>
                    <span className="line-clamp-2 block text-[16px] font-semibold leading-[22px]">{a!.title}</span>
                  </span>
                  <img src={a!.image} alt="" loading="lazy" className="h-16 w-16 shrink-0 rounded-md object-cover" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
