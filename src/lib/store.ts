// Tiny localStorage-backed stores with subscribe support (for useSyncExternalStore).
import { resolveCanonicalId } from '../data/api';
import type { ArticleComment, ProgressEntry } from '../data/types';

type Listener = () => void;

function createJsonStore<T>(key: string, fallback: () => T) {
  const listeners = new Set<Listener>();
  let cache: T | undefined;
  const read = (): T => {
    if (cache !== undefined) return cache;
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) {
        cache = fallback();
        localStorage.setItem(key, JSON.stringify(cache));
      } else {
        cache = JSON.parse(raw) as T;
      }
    } catch {
      cache = fallback();
    }
    return cache as T;
  };
  const write = (next: T) => {
    cache = next;
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* storage full / private mode: keep in-memory value */
    }
    listeners.forEach((l) => l());
  };
  const subscribe = (l: Listener) => {
    listeners.add(l);
    return () => listeners.delete(l);
  };
  return { read, write, subscribe };
}

// Same keys as the website so progress carries over on the same origin.
const defaultProgress = (): Record<string, ProgressEntry> => ({
  'fd-commanders-of-the-faithful': { season: 1, episode: 4, watchedSeconds: 1800, totalSeconds: 2880, completedEpisodes: ['1-1', '1-2', '1-3'] },
  'show-omar': { season: 1, episode: 7, watchedSeconds: 1140, totalSeconds: 2760, completedEpisodes: ['1-1', '1-2', '1-3', '1-4', '1-5', '1-6'] },
  'fd-the-final-legacy': { season: 1, episode: 3, watchedSeconds: 2160, totalSeconds: 3240, completedEpisodes: ['1-1', '1-2'] },
  'show-men-prophet': { season: 1, episode: 2, watchedSeconds: 720, totalSeconds: 2520, completedEpisodes: ['1-1'] },
});

export const progressStore = createJsonStore<Record<string, ProgressEntry>>('ic_watch_progress_v1', defaultProgress);
export const remindersStore = createJsonStore<string[]>('ic_live_reminders_v1', () => []);
export const onboardedStore = createJsonStore<boolean>('ic_onboarded_v1', () => false);
export const listStore = createJsonStore<string[]>('ic_my_list_v1', () => []);
export const recentSearchStore = createJsonStore<string[]>('ic_recent_searches_v1', () => ['Quran', 'Omar']);

export function getProgress(id: string): ProgressEntry | null {
  return progressStore.read()[resolveCanonicalId(id)] ?? null;
}

export function updateProgress(id: string, season: number, episode: number, watched: number, total: number, complete = false) {
  const cid = resolveCanonicalId(id);
  const store = { ...progressStore.read() };
  const prev = store[cid];
  const done = new Set(prev?.completedEpisodes ?? []);
  const clamped = Math.max(0, Math.min(total, Math.round(watched)));
  if (complete || (total > 0 && clamped >= total * 0.94)) done.add(`${season}-${episode}`);
  store[cid] = {
    season,
    episode,
    watchedSeconds: complete ? total : clamped,
    totalSeconds: total,
    completedEpisodes: [...done],
    updatedAt: Date.now(),
  };
  progressStore.write(store);
}

export function toggleInList(id: string) {
  const cid = resolveCanonicalId(id);
  const cur = listStore.read();
  listStore.write(cur.includes(cid) ? cur.filter((x) => x !== cid) : [...cur, cid]);
}

export function toggleReminder(slotId: string) {
  const cur = remindersStore.read();
  remindersStore.write(cur.includes(slotId) ? cur.filter((x) => x !== slotId) : [...cur, slotId]);
}

export function addRecentSearch(term: string) {
  const clean = term.trim();
  if (!clean) return;
  const cur = recentSearchStore.read().filter((t) => t.toLowerCase() !== clean.toLowerCase());
  recentSearchStore.write([clean, ...cur].slice(0, 6));
}

export function removeRecentSearch(term: string) {
  recentSearchStore.write(recentSearchStore.read().filter((t) => t !== term));
}

export const savedArticlesStore = createJsonStore<string[]>('ic_saved_articles_v1', () => []);
export const articleLikesStore = createJsonStore<string[]>('ic_article_likes_v1', () => []);
export const articleCommentsStore = createJsonStore<Record<string, ArticleComment[]>>('ic_article_comments_v1', () => ({}));
export const settingsStore = createJsonStore<{ autoplayLive: boolean }>('ic_app_settings_v1', () => ({ autoplayLive: true }));

export function toggleSavedArticle(id: string) {
  const cur = savedArticlesStore.read();
  savedArticlesStore.write(cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]);
}
export function toggleArticleLike(id: string) {
  const cur = articleLikesStore.read();
  articleLikesStore.write(cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]);
}
export function addComment(articleId: string, author: string, text: string, parentId?: string) {
  const all = { ...articleCommentsStore.read() };
  const list = [...(all[articleId] ?? [])];
  const now = Date.now();
  if (parentId) {
    const i = list.findIndex((c) => c.id === parentId);
    if (i >= 0) list[i] = { ...list[i], replies: [...list[i].replies, { id: `r${now}`, author, text, createdAt: now }] };
  } else {
    list.unshift({ id: `c${now}`, author, text, createdAt: now, likes: 0, replies: [] });
  }
  all[articleId] = list;
  articleCommentsStore.write(all);
}
export function clearProgress() { progressStore.write({}); }
