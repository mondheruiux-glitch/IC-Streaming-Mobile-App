import { Bookmark, Heart, MessageCircle, Send, Share2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BottomSheet } from '../components/ui/BottomSheet';
import { BackButton } from '../components/ui/StackHeader';
import { useToast } from '../components/ui/Toast';
import { SectionHead } from '../components/ui/primitives';
import { sync } from '../data/api';
import { useAuth } from '../lib/auth';
import { useArticleComments, useArticleLikes, useSavedArticles } from '../lib/hooks';
import { addComment, toggleArticleLike, toggleSavedArticle } from '../lib/store';

const ago = (t: number) => {
  const m = Math.max(1, Math.round((Date.now() - t) / 60000));
  return m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`;
};

export default function ArticleDetail() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const article = sync.articleById.get(id);
  const likes = useArticleLikes();
  const saved = useSavedArticles();
  const comments = (useArticleComments()[id] ?? []);
  const [sheet, setSheet] = useState(false);
  const [text, setText] = useState('');
  const [guest, setGuest] = useState('');
  const [replyTo, setReplyTo] = useState<string | undefined>();
  const { node: toast, show } = useToast(76);
  const root = useRef<HTMLElement>(null);
  const [read, setRead] = useState(0);
  const related = useMemo(() => sync.articles.filter((a) => a.id !== id && article && a.topic === article.topic).slice(0, 3), [id, article]);

  useEffect(() => {
    let el: HTMLElement | null = root.current?.parentElement ?? null;
    while (el && !/(auto|scroll)/.test(getComputedStyle(el).overflowY)) el = el.parentElement;
    if (!el) return;
    const scroller = el;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setRead(Math.min(1, scroller.scrollTop / Math.max(1, scroller.scrollHeight - scroller.clientHeight))));
    };
    scroller.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => { scroller.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, [id]);

  if (!article) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 px-8 text-center">
        <p className="text-[17px] font-semibold">Article not found</p>
        <button type="button" onClick={() => nav('/articles', { replace: true })} className="h-11 rounded-full bg-white px-6 font-semibold text-ink">All articles</button>
      </div>
    );
  }

  const liked = likes.includes(id);
  const isSaved = saved.includes(id);
  const total = comments.reduce((n, c) => n + 1 + c.replies.length, 0);
  const author = user?.displayName?.trim() || user?.email?.split('@')[0] || guest.trim();

  const share = async () => {
    const url = location.href;
    try {
      if (navigator.share) await navigator.share({ title: article.title, url });
      else { await navigator.clipboard.writeText(url); show('Link copied'); }
    } catch { /* user cancelled */ }
  };
  const submit = () => {
    if (!text.trim() || !author) return;
    addComment(id, author, text.trim(), replyTo);
    setText(''); setReplyTo(undefined);
  };

  return (
    <article ref={root} className="min-h-full pb-28">
      <div aria-hidden="true" className="fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-brand" style={{ transform: `scaleX(${read})` }} />
      <div className="relative aspect-[4/3] w-full">
        <img src={article.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-black/30" />
        <BackButton className="absolute left-4" style={{ top: 'calc(var(--safe-top) + 12px)' }} />
      </div>
      <div className="px-4">
        <p className="-mt-6 relative text-[12px] font-semibold uppercase tracking-wide text-muted">{article.tag} · {article.date} · {article.readTime}</p>
        <h1 className="mt-2 font-display text-[32px] font-bold leading-[1.08]">{article.title}</h1>
        <p className="mt-3 text-[14px] text-soft">By {article.author}</p>

        <div className="mt-5 space-y-5 text-[17px] leading-[28px] text-soft">
          {article.body.map((p, i) => <p key={i}>{p}</p>)}
        </div>

      </div>

      {related.length > 0 && (
        <section>
          <SectionHead title="Related" />
          <ul className="px-4">
            {related.map((a) => (
              <li key={a.id} className="border-t border-line">
                <button type="button" onClick={() => nav(`/article/${a.id}`, { replace: true })} className="pressable w-full py-3 text-left">
                  <span className="block text-[12px] text-muted">{a.tag} · {a.date}</span>
                  <span className="line-clamp-2 block text-[16px] font-semibold leading-[22px]">{a.title}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {toast}

      <nav aria-label="Article actions" className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-2 border-t border-line bg-surface/95 px-4 backdrop-blur" style={{ paddingBottom: 'var(--safe-bottom)', height: 'calc(60px + var(--safe-bottom))' }}>
        <button type="button" onClick={() => setSheet(true)} className="pressable flex h-11 flex-1 items-center gap-2 rounded-full bg-card px-4 text-left text-[14px] text-muted">
          <MessageCircle size={18} className="text-soft" />
          <span className="flex-1 truncate">{total ? `${total} ${total === 1 ? 'response' : 'responses'}` : 'Add a response'}</span>
        </button>
        <BarBtn on={liked} label={liked ? 'Unlike' : 'Like'} Icon={Heart} onClick={() => toggleArticleLike(id)} />
        <BarBtn on={isSaved} label={isSaved ? 'Remove from My List' : 'Save'} Icon={Bookmark} onClick={() => { toggleSavedArticle(id); show(isSaved ? 'Removed from My List' : 'Article saved', isSaved ? undefined : { label: 'View', run: () => nav('/my-list') }); }} />
        <BarBtn label="Share" Icon={Share2} onClick={share} />
      </nav>

      <BottomSheet open={sheet} onClose={() => setSheet(false)} title={`Discussion · ${total}`}>
        {comments.length === 0 && <p className="pb-4 text-[14px] text-muted">No comments yet. Start the conversation.</p>}
        <ul className="space-y-4 pb-4">
          {comments.map((c) => (
            <li key={c.id}>
              <p className="text-[14px]"><span className="font-semibold">{c.author}</span> <span className="text-muted">· {ago(c.createdAt)}</span></p>
              <p className="mt-0.5 text-[15px] leading-[22px] text-soft">{c.text}</p>
              <button type="button" onClick={() => setReplyTo(c.id)} className="min-h-11 text-[13px] text-muted">Reply</button>
              {c.replies.map((r) => (
                <div key={r.id} className="ml-4 mt-1 border-l border-line pl-3">
                  <p className="text-[13px]"><span className="font-semibold">{r.author}</span> <span className="text-muted">· {ago(r.createdAt)}</span></p>
                  <p className="text-[14px] leading-5 text-soft">{r.text}</p>
                </div>
              ))}
            </li>
          ))}
        </ul>
        <div className="sticky bottom-0 -mx-4 border-t border-line bg-surface px-4 pt-3">
          {replyTo && <p className="pb-2 text-[13px] text-muted">Replying… <button type="button" onClick={() => setReplyTo(undefined)} className="underline">cancel</button></p>}
          {!user && <input value={guest} onChange={(e) => setGuest(e.target.value)} placeholder="Your name" aria-label="Your name" maxLength={40} className="mb-2 h-11 w-full rounded-full bg-card px-4 text-[16px] placeholder:text-muted focus:outline-none" />}
          <div className="flex items-end gap-2">
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={800} placeholder="Add a respectful comment" aria-label="Comment" className="min-h-11 flex-1 resize-none rounded-lg bg-card px-4 py-2.5 text-[16px] placeholder:text-muted focus:outline-none" />
            <button type="button" onClick={submit} disabled={!text.trim() || !author} aria-label="Post comment" className="pressable flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink disabled:opacity-40"><Send size={18} /></button>
          </div>
        </div>
      </BottomSheet>
    </article>
  );
}

function BarBtn({ label, onClick, Icon, on }: { label: string; onClick: () => void; Icon: typeof Heart; on?: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} aria-label={label} className="pressable flex h-11 w-11 shrink-0 items-center justify-center rounded-full">
      <Icon size={22} className={on ? 'text-brand' : 'text-soft'} fill={on ? 'currentColor' : 'none'} />
    </button>
  );
}
