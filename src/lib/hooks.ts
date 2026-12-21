import { useEffect, useState, useSyncExternalStore } from 'react';
import { progressStore, remindersStore, listStore, recentSearchStore, savedArticlesStore, articleLikesStore, articleCommentsStore, settingsStore, onboardedStore } from './store';

type Store<T> = { read: () => T; subscribe: (l: () => void) => () => boolean };
function useStore<T>(s: Store<T>): T {
  return useSyncExternalStore(s.subscribe, s.read, s.read);
}
export const useProgress = () => useStore(progressStore);
export const useReminders = () => useStore(remindersStore);
export const useMyList = () => useStore(listStore);
export const useRecentSearches = () => useStore(recentSearchStore);

/** Re-render every `ms` (used for live now/next progress). */
export function useNow(ms = 30_000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}
export const useSavedArticles = () => useStore(savedArticlesStore);
export const useArticleLikes = () => useStore(articleLikesStore);
export const useArticleComments = () => useStore(articleCommentsStore);
export const useAppSettings = () => useStore(settingsStore);
export const useOnboarded = () => useStore(onboardedStore);
