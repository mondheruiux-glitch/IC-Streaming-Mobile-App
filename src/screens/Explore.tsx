import { ChevronDown, ChevronLeft, Mic, Play, Search, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BottomSheet } from '../components/ui/BottomSheet';
import { AppHeader } from '../components/ui/AppHeader';
import { CategoryTile, ShowCard } from '../components/ui/cards';
import { Chip, SectionHead } from '../components/ui/primitives';
import { api, sync } from '../data/api';
import type { Programme } from '../data/types';
import { cn } from '../lib/cn';
import { useRecentSearches } from '../lib/hooks';
import { fuzzyMatch, scoreItem } from '../lib/search';
import { addRecentSearch, recentSearchStore, removeRecentSearch } from '../lib/store';

type Sort = 'popular' | 'newest' | 'az' | 'duration';
type SheetKind = 'sort' | 'format' | 'len' | null;

const SORTS: Array<[Sort, string]> = [['popular', 'Popular'], ['newest', 'Newest'], ['az', 'A–Z'], ['duration', 'Shortest']];
const FORMATS: Array<[string, string]> = [['Series', 'Series'], ['Documentary', 'Documentaries'], ['Show', 'Shows'], ['Movie', 'Films']];
const LENGTHS: Array<[string, string]> = [['short', 'Under 30 min'], ['mid', '30–45 min'], ['long', 'Over 45 min']];
const BATCH = 12;
const spring = { type: 'spring', stiffness: 450, damping: 32, mass: 0.5 } as const;

const catTitle = (id: string) => sync.sections.find((s) => s.id === id)?.title ?? '';
const rowMeta = (p: Programme) => [p.year, p.footPrimary].filter(Boolean).join(' · ');

export default function Explore() {
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const cat = params.get('cat') ?? '';
  const format = params.get('format') ?? '';
  const len = params.get('len') ?? '';
  const sort = (params.get('sort') as Sort | null) ?? 'popular';
  const all = params.get('all') === '1';
  const inResults = Boolean(cat || format || len || all);

  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [sheet, setSheet] = useState<SheetKind>(null);
  const [shown, setShown] = useState(BATCH);
  const [trending, setTrending] = useState<Programme[]>([]);
  const recent = useRecentSearches();
  const input = useRef<HTMLInputElement>(null);
  const sentinel = useRef<HTMLDivElement>(null);

  const q = query.trim();
  const SpeechCtor = (window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any }).SpeechRecognition ?? (window as unknown as { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition;
  const listen = () => {
    if (!SpeechCtor) return;
    const r = new SpeechCtor();
    r.lang = 'en-GB';
    r.onresult = (e: any) => setQuery(e.results[0][0].transcript);
    r.start();
  };
  const mode: 'search' | 'results' | 'idle' = q || focused ? 'search' : inResults ? 'results' : 'idle';

  useEffect(() => { api.getTrending().then(setTrending); }, []);
  useEffect(() => setShown(BATCH), [cat, format, len, sort, all]);

  const scrollTop = () => input.current?.closest('.overflow-y-auto')?.scrollTo({ top: 0 });
  const go = useCallback((next: Record<string, string | undefined>, replace = true) => {
    setParams((cur) => {
      const n = new URLSearchParams(cur);
      for (const [k, v] of Object.entries(next)) (v ? n.set(k, v) : n.delete(k));
      return n;
    }, { replace });
  }, [setParams]);

  // Deep link from Home's search button.
  useEffect(() => {
    if (!params.get('focus')) return;
    setFocused(true);
    input.current?.focus();
    go({ focus: undefined });
  }, [params, go]);

  const cancelSearch = useCallback(() => { setQuery(''); setFocused(false); input.current?.blur(); }, []);
  const toIdle = useCallback(() => { cancelSearch(); setParams({}, { replace: true }); }, [cancelSearch, setParams]);

  // Tapping the active Explore tab again steps back to the idle map (the shell also scrolls to top).
  useEffect(() => {
    const h = (e: Event) => { if ((e as CustomEvent).detail === '/explore' && mode !== 'idle') toIdle(); };
    window.addEventListener('ic:scrolltop', h);
    return () => window.removeEventListener('ic:scrolltop', h);
  }, [mode, toIdle]);

  const formatCounts = useMemo(() => {
    const m: Record<string, number> = {};
    for (const p of sync.programmes) m[p.mediaType] = (m[p.mediaType] ?? 0) + 1;
    return m;
  }, []);
  const popularCats = useMemo(() => [...sync.sections].sort((a, b) => b.items.length - a.items.length).slice(0, 4), []);

  const results = useMemo(() => {
    let list = sync.programmes.filter((p) => !cat || p.cat === cat);
    if (format) list = list.filter((p) => p.mediaType === format);
    if (len === 'short') list = list.filter((p) => p.durationMins < 30);
    if (len === 'mid') list = list.filter((p) => p.durationMins >= 30 && p.durationMins <= 45);
    if (len === 'long') list = list.filter((p) => p.durationMins > 45);
    const sorted = [...list];
    if (sort === 'newest') sorted.sort((a, b) => b.releaseScore - a.releaseScore);
    if (sort === 'az') sorted.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === 'duration') sorted.sort((a, b) => a.durationMins - b.durationMins);
    return sorted;
  }, [cat, format, len, sort]);

  const matches = useMemo(() => {
    if (!q) return [];
    return sync.programmes.map((p) => ({ p, s: scoreItem(p, q) })).filter((x) => x.s >= 0).sort((a, b) => b.s - a.s).map((x) => x.p);
  }, [q]);
  const matchedArticles = useMemo(() => (q ? sync.articles.filter((a) => fuzzyMatch(a.title, q).match) : []), [q]);
  const matchedCats = useMemo(() => (q ? sync.sections.filter((s) => s.title.toLowerCase().includes(q.toLowerCase())) : []), [q]);

  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => e[0].isIntersecting && setShown((n) => n + BATCH), { rootMargin: '400px' });
    io.observe(el);
    return () => io.disconnect();
  }, [mode, results.length, matches.length]);

  const openResults = (next: Record<string, string>) => go(next, false);
  const title = cat ? catTitle(cat) : format ? FORMATS.find(([v]) => v === format)?.[1] ?? format : len ? LENGTHS.find(([v]) => v === len)?.[1] ?? '' : 'All titles';
  const lenLabel = LENGTHS.find(([v]) => v === len)?.[1];
  const formatLabel = FORMATS.find(([v]) => v === format)?.[1];
  const sortLabel = SORTS.find(([v]) => v === sort)?.[1];

  const searchField = (
    <div className="flex items-center gap-2">
      <label className="relative flex-1">
        <Search size={19} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
        <input
          ref={input}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => { setFocused(true); scrollTop(); }}
          onBlur={() => setTimeout(() => setFocused(false), 120)}
          onKeyDown={(e) => e.key === 'Enter' && addRecentSearch(query)}
          type="search"
          enterKeyHint="search"
          placeholder="Shows, series, films and articles"
          aria-label="Search"
          className="h-12 w-full rounded-full bg-card pl-11 pr-12 text-[16px] placeholder:text-muted focus:outline-none [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-cancel-button]:appearance-none"
        />
        {query ? (
          <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-muted">
            <X size={18} />
          </button>
        ) : SpeechCtor ? (
          <button type="button" onClick={listen} aria-label="Voice search" className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-muted">
            <Mic size={18} />
          </button>
        ) : null}
      </label>
      {(focused || q) && (
        <button type="button" onPointerDown={(e) => e.preventDefault()} onClick={toIdle} className="pressable h-11 px-1 text-[15px] font-medium text-brand">Cancel</button>
      )}
    </div>
  );

  return (
    <div>
      {mode === 'results' ? (
        <header className="sticky top-0 z-20 bg-ink/95 px-4 pb-3 backdrop-blur" style={{ paddingTop: 'calc(var(--safe-top) + 8px)' }}>
          <div className="flex items-center gap-1">
            <button type="button" onClick={toIdle} aria-label="Back to Explore" className="pressable -ml-2 flex h-11 w-11 items-center justify-center rounded-full"><ChevronLeft size={26} /></button>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-[22px] font-semibold leading-6 tracking-tight">{title}</h1>
              <p className="text-[12.5px] text-muted">{results.length} {results.length === 1 ? 'title' : 'titles'}</p>
            </div>
            <button type="button" onClick={() => { toIdle(); setTimeout(() => input.current?.focus(), 80); }} aria-label="Search" className="pressable flex h-11 w-11 items-center justify-center rounded-full"><Search size={22} /></button>
          </div>
          <div className="no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4">
            <FilterChip label={sort !== 'popular' && sortLabel ? sortLabel : 'Sort'} active={sort !== 'popular'} onOpen={() => setSheet('sort')} onClear={() => go({ sort: undefined })} />
            <FilterChip label={formatLabel ?? 'Format'} active={!!format} onOpen={() => setSheet('format')} onClear={() => go({ format: undefined })} />
            <FilterChip label={lenLabel ?? 'Length'} active={!!len} onOpen={() => setSheet('len')} onClear={() => go({ len: undefined })} />
          </div>
        </header>
      ) : (
        <>
        {mode === 'idle' && !focused && <AppHeader sticky={false} />}
        <header className="sticky top-0 z-20 bg-ink/95 px-4 pb-3 backdrop-blur" style={{ paddingTop: 'calc(var(--safe-top) + 12px)' }}>
          <h1 className="sr-only">Explore</h1>
          {searchField}
        </header>
        </>
      )}

      <motion.div key={mode} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={spring}>
        {mode === 'idle' && (
          <>
            <section aria-label="Browse categories">
              <SectionHead title="Browse Categories" />
              <div className="grid grid-cols-2 gap-3 px-4">
                {sync.sections.map((s) => <CategoryTile key={s.id} section={s} onClick={() => openResults({ cat: s.id })} />)}
              </div>
            </section>

            <section aria-label="Formats">
              <SectionHead title="By format" />
              <div className="grid grid-cols-2 gap-2 px-4">
                {FORMATS.filter(([v]) => formatCounts[v]).map(([v, label]) => (
                  <button key={v} type="button" onClick={() => openResults({ format: v })} className="pressable flex h-14 items-center justify-between rounded-lg bg-card px-4 text-left">
                    <span className="text-[15px] font-semibold">{label}</span>
                    <span className="text-[13px] text-muted">{formatCounts[v]}</span>
                  </button>
                ))}
              </div>
            </section>

            <section aria-label="By length">
              <SectionHead title="Short on time?" />
              <div className="no-scrollbar flex gap-2 overflow-x-auto px-4">
                {LENGTHS.map(([v, label]) => <Chip key={v} onClick={() => openResults({ len: v })}>{label}</Chip>)}
              </div>
            </section>

            <div className="px-4 pt-6">
              <button type="button" onClick={() => openResults({ all: '1', sort: 'az' })} className="pressable flex h-14 w-full items-center justify-between rounded-lg bg-card px-4 text-[15px] font-semibold">
                A–Z · all {sync.programmes.length} titles <ChevronDown size={20} className="-rotate-90 text-muted" />
              </button>
            </div>
            <div className="h-8" />
          </>
        )}

        {mode === 'search' && !q && (
          <div onPointerDown={(e) => e.preventDefault()}>
            {recent.length > 0 && (
              <section aria-label="Recent searches">
                <div className="flex items-center justify-between pr-4"><SectionHead title="Recent Searches" /><button type="button" onClick={() => recentSearchStore.write([])} className="min-h-11 text-[14px] text-muted">Clear</button></div>
                <div className="no-scrollbar flex flex-wrap gap-2 px-4">
                  {recent.map((t) => (
                    <span key={t} className="flex h-10 items-center rounded-full bg-card text-[14px]">
                      <button type="button" onClick={() => setQuery(t)} className="pressable h-10 pl-4 pr-2">{t}</button>
                      <button type="button" onClick={() => removeRecentSearch(t)} aria-label={`Remove ${t}`} className="flex h-10 w-9 items-center justify-center text-muted"><X size={14} /></button>
                    </span>
                  ))}
                </div>
              </section>
            )}
            <SectionHead title="Popular Searches" />
            <ul className="px-1">
              {trending.slice(0, 6).map((p) => (
                <li key={p.id}>
                  <button type="button" onClick={() => nav(`/detail/${p.id}`)} className="pressable flex w-full items-center gap-3 px-3 py-2 text-left">
                    <img src={p.image} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-md object-cover" style={{ objectPosition: p.crop }} />
                    <span className="min-w-0 flex-1 truncate text-[16px] font-medium">{p.title}</span>
                    {p.episodeCount ? <span className="shrink-0 text-[13px] text-muted">{p.episodeCount} Ep.</span> : null}
                  </button>
                </li>
              ))}
            </ul>
            <SectionHead title="Browse by Genre" />
            <div className="grid grid-cols-2 gap-3 px-4 pb-8">
              {sync.sections.slice(0, 6).map((sec) => <CategoryTile key={sec.id} section={sec} onClick={() => { cancelSearch(); openResults({ cat: sec.id }); }} />)}
            </div>
          </div>
        )}

        {mode === 'search' && q && (
          <div onPointerDown={(e) => e.preventDefault()}>
            {matchedCats.length > 0 && (
              <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-1 pt-1">
                {matchedCats.map((s) => <Chip key={s.id} onClick={() => { cancelSearch(); openResults({ cat: s.id }); }}>{s.title}</Chip>)}
              </div>
            )}
            <p className="px-4 pb-1 pt-3 text-[13px] font-medium text-muted">{matches.length + matchedArticles.length} results for “{q}”</p>
            {matches.length === 0 && matchedArticles.length === 0 ? (
              <div className="px-4 pb-8 pt-10 text-center">
                <p className="text-[17px] font-semibold">No results for “{q}”</p>
                <p className="mt-1 text-[14px] text-muted">Check the spelling or try a category.</p>
                <div className="mt-6 grid grid-cols-2 gap-3 text-left">
                  {popularCats.map((s) => <CategoryTile key={s.id} section={s} onClick={() => { cancelSearch(); openResults({ cat: s.id }); }} />)}
                </div>
              </div>
            ) : (
              <>
                <ul>{matches.slice(0, shown).map((p) => <li key={p.id}><ResultRow prog={p} onOpen={() => { addRecentSearch(q); nav(`/detail/${p.id}`); }} /></li>)}</ul>
                {matchedArticles.length > 0 && (
                  <section aria-label="Articles">
                    <SectionHead title="Articles" />
                    <ul>
                      {matchedArticles.slice(0, 6).map((a) => (
                        <li key={a.id}>
                          <button type="button" onClick={() => { addRecentSearch(q); nav(`/article/${a.id}`); }} className="pressable flex w-full items-center gap-3 px-4 py-2.5 text-left">
                            <span className="min-w-0 flex-1"><span className="line-clamp-2 block text-[15px] font-semibold leading-5">{a.title}</span><span className="mt-0.5 block truncate text-[12.5px] text-muted">{a.tag} · {a.readTime}</span></span>
                            <img src={a.image} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-md object-cover" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </>
            )}
          </div>
        )}

        {mode === 'results' && (
          <>
            <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-4 pt-1" role="tablist" aria-label="Categories">
              <Chip active={!cat} onClick={() => go({ cat: undefined, all: cat ? '1' : undefined })}>All</Chip>
              {sync.sections.map((s) => <Chip key={s.id} active={cat === s.id} onClick={() => go({ cat: s.id, all: undefined })}>{s.title}</Chip>)}
            </div>
            {results.length === 0 ? (
              <div className="px-4 py-16 text-center text-muted">
                <p className="text-[17px] font-semibold text-white">Nothing matches</p>
                <p className="mt-1 text-[14px]">Remove a filter to see more titles.</p>
                <button type="button" onClick={() => go({ format: undefined, len: undefined, sort: undefined })} className="mt-4 h-11 rounded-full bg-white px-6 text-[15px] font-semibold text-ink">Clear filters</button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-3 gap-y-5 px-4">
                {results.slice(0, shown).map((p) => <ShowCard key={p.id} prog={p} compact subtitle={p.footPrimary} />)}
              </div>
            )}
          </>
        )}
      </motion.div>
      <div ref={sentinel} className="h-10" />

      <BottomSheet open={sheet !== null} onClose={() => setSheet(null)} title={sheet === 'sort' ? 'Sort by' : sheet === 'format' ? 'Format' : 'Length'}>
        <ul className="pb-2">
          {sheet === 'sort' && SORTS.map(([v, l]) => <Option key={v} on={sort === v} label={l} onPick={() => { go({ sort: v === 'popular' ? undefined : v }); setSheet(null); }} />)}
          {sheet === 'format' && [['', 'All formats'] as [string, string], ...FORMATS].map(([v, l]) => <Option key={v} on={format === v} label={l} onPick={() => { go({ format: v || undefined }); setSheet(null); }} />)}
          {sheet === 'len' && [['', 'Any length'] as [string, string], ...LENGTHS].map(([v, l]) => <Option key={v} on={len === v} label={l} onPick={() => { go({ len: v || undefined }); setSheet(null); }} />)}
        </ul>
      </BottomSheet>
    </div>
  );
}

function FilterChip({ label, active, onOpen, onClear }: { label: string; active: boolean; onOpen: () => void; onClear: () => void }) {
  return (
    <span className={cn('flex h-9 shrink-0 items-center rounded-full text-[14px] font-medium', active ? 'bg-white text-ink' : 'bg-card text-soft')}>
      <button type="button" onClick={onOpen} className={cn('pressable flex h-9 items-center gap-1 pl-4 whitespace-nowrap', active ? 'pr-1' : 'pr-3')}>
        {label}{!active && <ChevronDown size={14} />}
      </button>
      {active && <button type="button" onClick={onClear} aria-label={`Clear ${label}`} className="flex h-9 w-8 items-center justify-center pr-1"><X size={14} /></button>}
    </span>
  );
}

function Option({ on, label, onPick }: { on: boolean; label: string; onPick: () => void }) {
  return (
    <li>
      <button type="button" onClick={onPick} aria-pressed={on} className={cn('flex h-12 w-full items-center justify-between text-[16px]', on ? 'font-semibold' : 'text-soft')}>
        {label}{on && <span aria-hidden="true" className="h-2 w-2 rounded-full bg-brand" />}
      </button>
    </li>
  );
}

function ResultRow({ prog, onOpen }: { prog: Programme; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className="pressable flex w-full items-center gap-3 px-4 py-2.5 text-left">
      <span className="relative block aspect-video w-[136px] shrink-0 overflow-hidden rounded-md bg-card">
        <img src={prog.image} alt="" loading="lazy" className="h-full w-full object-cover" style={{ objectPosition: prog.crop }} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 block text-[15px] font-semibold leading-5">{prog.title}</span>
        <span className="mt-0.5 block truncate text-[12.5px] text-muted">{rowMeta(prog)}</span>
        <span className="block truncate text-[12px] text-muted">{catTitle(prog.cat)}</span>
      </span>
      <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/40"><Play size={15} fill="currentColor" /></span>
    </button>
  );
}
