export interface CatalogItem {
  id: string;
  posterTitle: string;
  title: string;
  summary: string;
  detail: string;
  footPrimary: string;
  footCategory: string;
  durationMins?: number;
  image: string;
  crop?: string;
}

export interface CatalogSection {
  id: string;
  title: string;
  description: string;
  items: CatalogItem[];
}

export interface MetaOverride {
  mediaType?: string;
  year?: string;
  episodeCount?: number;
  durationMins?: number;
  footPrimary?: string;
}

/** A normalized programme (series / show / movie) as used by every screen. */
export interface Programme {
  id: string;
  canonicalId: string;
  mediaType: string;
  year: string;
  episodeCount: number;
  cat: string;
  title: string;
  posterTitle: string;
  summary: string;
  footPrimary: string;
  footCategory: string;
  crop?: string;
  tag: string;
  genre: string;
  durationMins: number;
  releaseScore: number;
  orderIndex: number;
  meta: string;
  desc: string;
  image: string;
}

/** Row from the website's `shows` array (continue-watching / new-episodes). */
export interface RailShow {
  id: string;
  canonicalId: string;
  mediaType: string;
  year: string;
  seasonsCount: number;
  episodeCount: number;
  cat: string;
  title: string;
  release: string;
  genre: string;
  episodeTitle: string;
  duration: string;
  durationMins: number;
  progress: number;
  tag: string;
  meta: string;
  desc: string;
  image: string;
  href: string;
}

export interface HeroSlide {
  id: string;
  cat: string;
  title: string;
  titleTop: string;
  titleSub: string;
  genres: string;
  year: string;
  seasons: string;
  episodeLabel: string;
  ratingBadge: string;
  score: string;
  ctaLabel: string;
  duration: string;
  desc: string;
  image: string;
  crop: string;
}

export interface ScheduleTemplateSlot {
  startMin: number;
  endMin: number;
  title: string;
  cat: string;
  presenter: string;
  showId: string;
  desc: string;
}

export interface ScheduleSlot extends ScheduleTemplateSlot {
  slotId: string;
  timeRange: string;
  durationLabel: string;
  isLive: boolean;
  isPast: boolean;
}

export interface Episode {
  season: number;
  episode: number;
  key: string;
  title: string;
  durationMins: number;
  totalSeconds: number;
  image: string;
}

export interface Season {
  season: number;
  label: string;
  episodes: Episode[];
}

export interface ProgressEntry {
  season: number;
  episode: number;
  watchedSeconds: number;
  totalSeconds: number;
  completedEpisodes: string[];
  updatedAt?: number;
}

export interface Article {
  id: string;
  topic: string;
  tag: string;
  category: string;
  date: string;
  dateScore: number;
  readTime: string;
  author: string;
  comments: number;
  title: string;
  excerpt: string;
  body: string[];
  image: string;
}

export interface ArticleComment {
  id: string;
  author: string;
  text: string;
  createdAt: number;
  likes: number;
  replies: Array<{ id: string; author: string; text: string; createdAt: number }>;
}
