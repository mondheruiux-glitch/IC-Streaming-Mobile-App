import { Check, ChevronDown, Play, Plus, Share2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BottomSheet } from '../components/ui/BottomSheet';
import { ShowCard } from '../components/ui/cards';
import { BackButton } from '../components/ui/StackHeader';
import { useToast } from '../components/ui/Toast';
import { ProgressBar } from '../components/ui/primitives';
import { sync } from '../data/api';
import { useMyList, useProgress } from '../lib/hooks';
import { toggleInList } from '../lib/store';
import { getSeasons } from '../lib/seasons';

type Tab = 'episodes' | 'more' | 'details';

export default function ShowDetail() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const progress = useProgress();
  const list = useMyList();
  const { node: toast, show } = useToast();
  const prog = sync.getProgramme(id);
  const seasons = useMemo(() => getSeasons(prog), [prog]);
  const saved = prog ? progress[prog.canonicalId] ?? progress[prog.id] : undefined;
  const [seasonNum, setSeasonNum] = useState(saved?.season ?? 1);
  const [sheet, setSheet] = useState(false);
  const [tab, setTab] = useState<Tab>(seasons.length ? 'episodes' : 'more');
  const [more, setMore] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const mark = useRef<HTMLDivElement>(null);

  // Collapsed top bar appears once the hero has scrolled away (Apple TV pattern).
  useEffect(() => {
    const el = mark.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setCollapsed(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, [prog?.id]);

  if (!prog) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 px-8 text-center">
        <p className="text-[17px] font-semibold">Programme not found</p>
        <button type="button" onClick={() => nav('/', { replace: true })} className="h-11 rounded-full bg-white px-6 font-semibold text-ink">Go home</button>
      </div>
    );
  }

  const season = seasons.find((s) => s.season === seasonNum) ?? seasons[0];
  const resumable = saved && saved.watchedSeconds < saved.totalSeconds * 0.95;
  const playS = resumable ? saved.season : 1;
  const playE = resumable ? saved.episode : 1;
  const related = sync.programmes.filter((p) => p.cat === prog.cat && p.id !== prog.id).slice(0, 12);
  const inList = list.includes(prog.id);
  const category = sync.sections.find((s) => s.id === prog.cat)?.title ?? '';
  const tabs: Array<[Tab, string]> = [...(seasons.length ? ([['episodes', 'Episodes']] as Array<[Tab, string]>) : []), ['more', 'More like this'], ['details', 'Details']];
  const details: Array<[string, string]> = [
    ['Format', prog.mediaType], ['Category', category], ['Genre', prog.genre], ['Year', prog.year],
    ['Episodes', prog.episodeCount ? String(prog.episodeCount) : ''], ['Typical length', prog.durationMins ? `${prog.durationMins} min` : ''], ['Topic', prog.tag],
  ].filter((r): r is [string, string] => Boolean(r[1]));

  const share = async () => {
    const url = location.href;
    try {
      if (navigator.share) await navigator.share({ title: prog.title, url });
      else { await navigator.clipboard.writeText(url); show('Link copied'); }
    } catch { /* cancelled */ }
  };

  return (
    <article className="min-h-full pb-12">
      <div
        aria-hidden={!collapsed}
        className={`fixed inset-x-0 top-0 z-30 flex items-center gap-3 bg-ink/95 px-4 backdrop-blur transition-opacity duration-200 ${collapsed ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        style={{ paddingTop: 'var(--safe-top)', height: 'calc(56px + var(--safe-top))' }}
      >
        <BackButton />
        <p className="min-w-0 flex-1 truncate text-[17px] font-semibold">{prog.title}</p>
      </div>

      <div className="relative aspect-[4/5] max-h-[68dvh] w-full">
        <img src={prog.image} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: prog.crop }} />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/25 to-black/35" />
        <BackButton className="absolute left-4" style={{ top: 'calc(var(--safe-top) + 12px)' }} />
      </div>
      <div ref={mark} aria-hidden="true" className="h-px" />

      <div className="-mt-28 relative px-4">
        <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-brand">{category}</p>
        <h1 className="mt-1 font-display text-[40px] font-bold leading-[1] ">{prog.title}</h1>
        <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13.5px] text-soft">
          <span>{prog.year}</span>
          {prog.footPrimary && <><span aria-hidden="true" className="text-muted">·</span><span>{prog.footPrimary}</span></>}
          {prog.durationMins > 0 && <><span aria-hidden="true" className="text-muted">·</span><span>{prog.durationMins} min</span></>}
          <span className="rounded border border-white/40 px-1.5 text-[11px] font-medium leading-4">{prog.mediaType}</span>
        </p>

        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => nav(`/watch/${prog.id}/${playS}/${playE}`)}
            className="pressable flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-white text-[16px] font-semibold text-ink"
          >
            <Play size={20} fill="currentColor" /> {resumable ? `Resume S${playS} E${playE}` : seasons.length ? 'Play S1 E1' : 'Play'}
          </button>
          <IconAction label={inList ? 'Remove from My List' : 'Add to My List'} on={inList} onClick={() => { toggleInList(prog.id); show(inList ? 'Removed from My List' : 'Added to My List', inList ? undefined : { label: 'View', run: () => nav('/my-list') }); }} Icon={inList ? Check : Plus} />
          <IconAction label="Share" onClick={share} Icon={Share2} />
        </div>
        {resumable && <ProgressBar pct={(saved.watchedSeconds / saved.totalSeconds) * 100} className="mt-3" />}

        <p className={`mt-2 text-[15px] leading-6 text-soft ${more ? '' : 'line-clamp-3'}`}>{prog.desc}</p>
        {prog.desc.length > 150 && <button type="button" onClick={() => setMore((m) => !m)} className="min-h-11 text-[14px] font-semibold">{more ? 'Less' : 'More'}</button>}
      </div>

      <div role="tablist" aria-label="Show sections" className="sticky z-20 mt-2 flex gap-6 border-b border-line bg-ink/95 px-4 backdrop-blur" style={{ top: 'calc(56px + var(--safe-top))' }}>
        {tabs.map(([t, label]) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`relative h-12 text-[15px] font-semibold transition-colors ${tab === t ? 'text-white' : 'text-muted'}`}>
            {label}
            {tab === t && <span className="absolute inset-x-0 -bottom-px h-[3px] rounded-full bg-brand" />}
          </button>
        ))}
      </div>

      {tab === 'episodes' && season && (
        <section aria-label="Episodes">
          <div className="flex items-center justify-between px-4 pb-1 pt-4">
            {seasons.length > 1 ? (
              <button type="button" onClick={() => setSheet(true)} className="flex h-11 items-center gap-1.5 rounded-full bg-card px-4 text-[14px] font-medium">
                {season.label} <ChevronDown size={16} />
              </button>
            ) : <span className="text-[14px] font-medium text-soft">{season.label}</span>}
            <span className="text-[13px] text-muted">{season.episodes.length} episodes</span>
          </div>
          <ul>
            {season.episodes.map((ep) => {
              const done = saved?.completedEpisodes.includes(ep.key);
              const current = saved && saved.season === ep.season && saved.episode === ep.episode && !done;
              return (
                <li key={ep.key}>
                  <button type="button" onClick={() => nav(`/watch/${prog.id}/${ep.season}/${ep.episode}`)} className="pressable flex w-full items-center gap-3 px-4 py-3 text-left">
                    <div className="relative aspect-video w-[140px] shrink-0 overflow-hidden rounded-md bg-card">
                      <img src={ep.image} alt="" loading="lazy" className="h-full w-full object-cover" />
                      <span className="absolute inset-0 flex items-center justify-center bg-black/25"><span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/70 bg-black/40"><Play size={15} fill="currentColor" /></span></span>
                      {current && saved && <div className="absolute inset-x-1.5 bottom-1.5"><ProgressBar pct={(saved.watchedSeconds / saved.totalSeconds) * 100} /></div>}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-[15px] font-medium leading-5">{ep.episode}. {ep.title}</p>
                      <p className="mt-0.5 text-[12.5px] text-muted">{ep.durationMins} min{done ? ' · Watched' : current ? ' · In progress' : ''}</p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {tab === 'more' && (
        <section aria-label="More like this" className="px-4 pt-4">
          {related.length ? (
            <div className="grid grid-cols-2 gap-x-3 gap-y-5">{related.map((p) => <ShowCard key={p.id} prog={p} compact subtitle={p.footPrimary} />)}</div>
          ) : <p className="py-10 text-center text-muted">Nothing similar yet.</p>}
        </section>
      )}

      {tab === 'details' && (
        <section aria-label="Details" className="px-4 pt-2">
          <dl className="divide-y divide-line">
            {details.map(([k, v]) => (
              <div key={k} className="flex items-start justify-between gap-6 py-3.5">
                <dt className="text-[14px] text-muted">{k}</dt>
                <dd className="text-right text-[15px] font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {toast}

      <BottomSheet open={sheet} onClose={() => setSheet(false)} title="Season">
        <ul className="pb-2">
          {seasons.map((s) => (
            <li key={s.season}>
              <button
                type="button"
                onClick={() => { setSeasonNum(s.season); setSheet(false); }}
                className={`flex h-12 w-full items-center justify-between text-[16px] ${s.season === season?.season ? 'font-semibold' : 'text-soft'}`}
              >
                {s.label}<span className="text-[13px] text-muted">{s.episodes.length} episodes</span>
              </button>
            </li>
          ))}
        </ul>
      </BottomSheet>
    </article>
  );
}

function IconAction({ label, onClick, Icon, on }: { label: string; onClick: () => void; Icon: typeof Plus; on?: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} aria-pressed={on} title={label} className="pressable flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-card">
      <Icon size={22} className={on ? 'text-brand' : ''} />
    </button>
  );
}
