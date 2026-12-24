import { ChevronRight, Play, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, sync } from '../data/api';
import type { Programme } from '../data/types';
import { DailymotionPlayer } from '../components/player/DailymotionPlayer';
import { AppHeader } from '../components/ui/AppHeader';
import { LiveInfo } from '../components/ui/LiveInfo';
import { ListButton, ShowCard, Top10Rail } from '../components/ui/cards';
import { InstallPrompt } from '../components/ui/InstallPrompt';
import { LiveBadge, SectionHead } from '../components/ui/primitives';
import { LIVE_VIDEO_ID } from '../data/api';
import { useAppSettings, useNow, useProgress } from '../lib/hooks';
import { getLiveAndNext } from '../lib/schedule';

const HOME_CATS = ['quran-reflections', 'history-seerah', 'documentaries', 'kids-family'];

export default function Home({ active }: { active: boolean }) {
  const nav = useNavigate();
  const now = useNow();
  const progress = useProgress();
  const { autoplayLive } = useAppSettings();
  const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData === true;
  const [muted, setMuted] = useState(true);
  const { nowSlot } = useMemo(() => getLiveAndNext(now), [now]);
  const [top10, setTop10] = useState<Programme[]>([]);
  useEffect(() => { api.getTrending().then(setTop10); }, []);

  const continueItems = useMemo(
    () =>
      Object.entries(progress)
        .map(([id, p]) => ({ prog: sync.getProgramme(id), p, id }))
        .filter((x) => x.prog && x.p.watchedSeconds < x.p.totalSeconds * 0.95)
        .sort((a, b) => (b.p.updatedAt ?? 0) - (a.p.updatedAt ?? 0)),
    [progress],
  );

  return (
    <div>
      <AppHeader />

      <section aria-label="Live now">
        <div className="relative aspect-video w-full bg-card">
          {active && <DailymotionPlayer videoId={LIVE_VIDEO_ID} muted={muted} autoplay={autoplayLive && !saveData} className="absolute inset-0" />}
          <LiveBadge className="pointer-events-none absolute left-3 top-3" />
          <button type="button" onClick={() => setMuted((m) => !m)} aria-label={muted ? 'Unmute' : 'Mute'} className="pressable absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-black/55 backdrop-blur">
            {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </button>
        </div>
        <LiveInfo slot={nowSlot} />
      </section>

      <div className="pt-4"><InstallPrompt /></div>

      {continueItems.length > 0 && (
        <section aria-label="Continue watching">
          <SectionHead title="Continue Watching" chevron />
          <div className="rail no-scrollbar">
            {continueItems.map(({ prog, p }) => (
              <ShowCard
                key={prog!.id}
                prog={prog!}
                play
                subtitle={`S${p.season}, E${p.episode} · ${Math.max(1, Math.round((p.totalSeconds - p.watchedSeconds) / 60))} min left`}
                progressPct={(p.watchedSeconds / p.totalSeconds) * 100}
                onOpen={() => nav(`/watch/${prog!.id}/${p.season}/${p.episode}`)}
              />
            ))}
          </div>
        </section>
      )}

      {top10.length > 0 && (
        <section aria-label="Top 10">
          <SectionHead title="Top 10 on Islam Channel" />
          <Top10Rail items={top10} />
        </section>
      )}

      <section aria-label="Featured">
        <SectionHead title="Featured" />
        <div className="rail no-scrollbar">
          {sync.hero.map((s) => (
            <article key={s.id} className="relative w-[82vw] max-w-[340px] overflow-hidden rounded-lg bg-card">
              <button type="button" onClick={() => nav(`/detail/${s.id}`)} className="block w-full text-left" aria-label={s.title}>
                <div className="relative aspect-[4/5]">
                  <img src={s.image} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: s.crop }} />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <h3 className="font-display text-[30px] font-bold leading-[1.05]">{s.titleTop}<br />{s.titleSub}</h3>
                    <p className="mt-2 text-[13px] text-soft">{s.genres} · {s.year} · {s.ratingBadge} · ★ {s.score}</p>
                    <p className="mt-1 line-clamp-2 text-[13px] text-muted">{s.desc}</p>
                  </div>
                </div>
              </button>
              <div className="flex items-center gap-2 px-4 pb-4 pt-3">
                <button type="button" onClick={() => nav(`/watch/${s.id}/1/1`)} className="pressable flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-white text-[15px] font-semibold text-ink">
                  <Play size={18} fill="currentColor" /> {s.ctaLabel}
                </button>
                <ListButton id={s.id} />
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-label="New episodes">
        <SectionHead title="New Episodes" />
        <div className="rail no-scrollbar">
          {sync.railShows.map((r) => {
            const prog = sync.getProgramme(r.id);
            return prog ? <ShowCard key={r.id} prog={prog} subtitle={`${r.episodeTitle} · ${r.duration}`} /> : null;
          })}
        </div>
      </section>

      {HOME_CATS.map((id) => {
        const section = sync.sections.find((s) => s.id === id);
        if (!section) return null;
        return (
          <section key={id} aria-label={section.title}>
            <SectionHead title={section.title} action="See all" onAction={() => nav(`/explore?cat=${id}`)} />
            <div className="rail no-scrollbar">
              {section.items.map((it) => {
                const prog = sync.getProgramme(it.id);
                return prog ? <ShowCard key={it.id} prog={prog} subtitle={prog.footPrimary} /> : null;
              })}
            </div>
          </section>
        );
      })}
      <section aria-label="Articles">
        <SectionHead title="Articles" action="See all" onAction={() => nav('/articles')} />
        <div className="rail no-scrollbar">
          {sync.articles.slice(0, 3).map((a) => (
            <button key={a.id} type="button" onClick={() => nav(`/article/${a.id}`)} className="pressable w-[260px] text-left">
              <img src={a.image} alt="" loading="lazy" className="aspect-video w-full rounded-md bg-card object-cover" />
              <p className="mt-2 text-[12px] text-muted">{a.tag} · {a.readTime}</p>
              <p className="line-clamp-2 text-[15px] font-semibold leading-5">{a.title}</p>
            </button>
          ))}
        </div>
      </section>
      <div className="px-4 pt-6">
        <button type="button" onClick={() => nav('/explore')} className="pressable flex h-14 w-full items-center justify-between rounded-lg bg-card px-4 text-[15px] font-semibold">
          Browse all categories <ChevronRight size={20} className="text-muted" />
        </button>
      </div>
      <div className="h-8" />
    </div>
  );
}
