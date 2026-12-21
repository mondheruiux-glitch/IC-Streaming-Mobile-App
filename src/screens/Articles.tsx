import { ArrowDownUp, Bookmark, MessageSquare, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BottomSheet } from '../components/ui/BottomSheet';
import { useToast } from '../components/ui/Toast';
import { BackButton } from '../components/ui/StackHeader';
import { Chip, SectionHead } from '../components/ui/primitives';
import { sync } from '../data/api';
import type { Article } from '../data/types';
import { useSavedArticles } from '../lib/hooks';
import { toggleSavedArticle } from '../lib/store';

const TOPIC_LABELS: Record<string, string> = { news: 'News', faith: 'Faith', 'business-finance': 'Business & Finance', 'community-culture': 'Community & Culture' };

export default function Articles() {
  const nav = useNavigate();
  const saved = useSavedArticles();
  const { node: toast, show } = useToast();
  const [topic, setTopic] = useState('all');
  const [searching, setSearching] = useState(false);
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<'newest' | 'popular' | 'az'>('newest');
  const [sortOpen, setSortOpen] = useState(false);
  const topics = useMemo(() => [...new Map(sync.articles.map((a) => [a.topic, a.tag])).entries()], []);

  const query = q.trim().toLowerCase();
  const list = sync.articles
    .filter((a) => (topic === 'all' || a.topic === topic) && (!query || `${a.title} ${a.excerpt} ${a.tag} ${a.author}`.toLowerCase().includes(query)))
    .sort((a, b) => (sort === 'newest' ? b.dateScore - a.dateScore : sort === 'popular' ? b.comments - a.comments : a.title.localeCompare(b.title)));
  const browsing = !query;
  // Website order: the newest story is "A1: Today's Must-Read", the next three sit above it as a short list.
  const broadsheet = browsing && topic === 'all' && sort === 'newest' && list.length >= 9;
  const lead = browsing && list.length >= 2 ? list[0] : undefined;
  const firstRows = broadsheet ? list.slice(1, 4) : lead ? [] : list;
  const rows = broadsheet ? list.slice(4) : lead ? list.slice(1) : [];
  const leadTitle = broadsheet ? "A1: Today's Must-Read" : topic === 'all' ? 'Featured Story' : `${TOPIC_LABELS[topic] ?? 'Featured'} Lead`;
  const open = (a: Article) => nav(`/article/${a.id}`);

  const toggleSave = (a: Article) => {
    const was = saved.includes(a.id);
    toggleSavedArticle(a.id);
    show(was ? 'Removed from My List' : 'Article saved', was ? undefined : { label: 'View', run: () => nav('/my-list') });
  };

  return (
    <div className="min-h-full pb-12">
      <header className="sticky top-0 z-20 bg-ink/95 backdrop-blur" style={{ paddingTop: 'var(--safe-top)' }}>
        <div className="flex h-14 items-center gap-3 px-4">
          <BackButton />
          {searching ? (
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search articles" aria-label="Search articles" className="h-11 min-w-0 flex-1 rounded-full bg-card px-4 text-[16px] placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand/70" />
          ) : (
            <h1 className="min-w-0 flex-1 truncate text-[20px] font-semibold">Articles</h1>
          )}
          <button type="button" aria-label={searching ? 'Close search' : 'Search articles'} onClick={() => { setSearching((s) => !s); setQ(''); }} className="pressable flex h-11 w-11 items-center justify-center rounded-full">
            {searching ? <X size={22} /> : <Search size={22} />}
          </button>
        </div>
        <div className="flex items-center gap-2 pb-3 pl-4 pr-3">
          <div className="no-scrollbar flex min-w-0 flex-1 gap-2 overflow-x-auto" role="tablist" aria-label="Topics">
            <Chip active={topic === 'all'} onClick={() => setTopic('all')}>All Stories</Chip>
            {topics.map(([t, label]) => <Chip key={t} active={topic === t} onClick={() => setTopic(t)}>{TOPIC_LABELS[t] ?? label}</Chip>)}
          </div>
          <button type="button" onClick={() => setSortOpen(true)} aria-label="Sort articles" className="pressable flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-card"><ArrowDownUp size={18} /></button>
        </div>
        <div className="mx-4 border-t border-line" />
      </header>

      {firstRows.length > 0 && <ArticleRows items={firstRows} saved={saved} onOpen={open} onSave={toggleSave} />}

      {lead && (
        <section aria-label={leadTitle}>
          <SectionHead title={leadTitle} />
          <button type="button" onClick={() => open(lead)} className="pressable mx-4 block w-[calc(100%-32px)] overflow-hidden rounded-lg bg-card text-left">
            <img src={lead.image} alt="" className="aspect-[4/3] w-full object-cover" />
            <span className="block p-4">
              <span className="block text-[12px] font-semibold uppercase tracking-wide text-muted">{lead.date} · {lead.tag}</span>
              <span className="mt-1 block font-display text-[26px] font-bold leading-[1.1]">{lead.title}</span>
              <span className="mt-2 line-clamp-2 block text-[14px] leading-5 text-soft">{lead.excerpt}</span>
              <span className="mt-2 block text-[12.5px] text-muted">{lead.author} · {lead.readTime}</span>
            </span>
          </button>
        </section>
      )}

      {rows.length > 0 && (
        <section aria-label="More stories">
          <SectionHead title="More stories" />
          <ArticleRows items={rows} saved={saved} onOpen={open} onSave={toggleSave} />
        </section>
      )}

      {list.length === 0 && <p className="px-4 py-16 text-center text-muted">{query ? `No articles match “${q.trim()}”.` : 'No articles in this topic.'}</p>}
      {toast}
      <BottomSheet open={sortOpen} onClose={() => setSortOpen(false)} title="Sort by">
        <ul className="pb-2">
          {([['newest', 'Newest'], ['popular', 'Most discussed'], ['az', 'A–Z']] as const).map(([v, l]) => (
            <li key={v}><button type="button" onClick={() => { setSort(v); setSortOpen(false); }} aria-pressed={sort === v} className={`flex h-12 w-full items-center justify-between text-[16px] ${sort === v ? 'font-semibold' : 'text-soft'}`}>{l}{sort === v && <span aria-hidden="true" className="h-2 w-2 rounded-full bg-brand" />}</button></li>
          ))}
        </ul>
      </BottomSheet>
    </div>
  );
}

function ArticleRows({ items, saved, onOpen, onSave }: { items: Article[]; saved: string[]; onOpen: (a: Article) => void; onSave: (a: Article) => void }) {
  return (
    <ul className="px-4">
      {items.map((a) => {
        const isSaved = saved.includes(a.id);
        return (
          <li key={a.id} className="border-t border-line first:border-t-0">
            <div className="flex items-center gap-3 py-4">
              <div className="min-w-0 flex-1">
                <button type="button" onClick={() => onOpen(a)} className="pressable block w-full text-left">
                  <span className="line-clamp-2 block text-[16.5px] font-semibold leading-[22px]">{a.title}</span>
                </button>
                <p className="mt-1 flex items-center gap-2 text-[12.5px] text-muted">
                  <span className="truncate">{a.author}</span>
                  <span className="flex shrink-0 items-center gap-1"><MessageSquare size={12} fill="currentColor" />{a.comments}</span>
                  <button type="button" onClick={() => onSave(a)} aria-pressed={isSaved} aria-label={isSaved ? `Remove ${a.title} from My List` : `Save ${a.title}`} className="pressable -my-3 flex h-11 w-9 shrink-0 items-center justify-center">
                    <Bookmark size={16} className={isSaved ? 'text-brand' : 'text-muted'} fill={isSaved ? 'currentColor' : 'none'} />
                  </button>
                </p>
              </div>
              <button type="button" onClick={() => onOpen(a)} tabIndex={-1} aria-hidden="true" className="shrink-0"><img src={a.image} alt="" loading="lazy" className="h-[60px] w-[88px] rounded-md border border-line bg-card object-cover" /></button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
