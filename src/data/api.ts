// Data layer. Screens only talk to this module, so the static JSON below can be
// swapped for Firebase / a CMS later without touching any UI code.
import catalogSectionsJson from './catalogSections.json';
import metaOverridesJson from './catalogMetaOverrides.json';
import heroJson from './cinemaHeroSlides.json';
import dayTemplatesJson from './dayTemplates.json';
import showsJson from './shows.json';
import trendingJson from './trendingOrder.json';
import popularJson from './popularOrder.json';
import canonicalJson from './canonicalIdMap.json';
import articlesJson from './articles.json';
import type {
  Article,
  CatalogSection,
  HeroSlide,
  MetaOverride,
  Programme,
  RailShow,
  ScheduleTemplateSlot,
} from './types';

const sections = catalogSectionsJson as CatalogSection[];
const overrides = metaOverridesJson as Record<string, MetaOverride>;
const canonicalMap = canonicalJson as Record<string, string>;
const railShows = showsJson as unknown as RailShow[];

export const LIVE_VIDEO_ID = 'x9xmila';

export function resolveCanonicalId(raw: string): string {
  return canonicalMap[raw] ?? raw;
}

function parseDurationMinutes(footPrimary: string): number {
  const min = footPrimary.match(/(\d+)\s*min/i);
  if (min) return Number(min[1]);
  const ep = footPrimary.match(/(\d+)\s*ep/i);
  if (ep) return Number(ep[1]) * 42;
  return 45;
}

let seq = 0;
const programmes: Programme[] = sections.flatMap((section) =>
  section.items.map((item) => {
    const orderIndex = seq++;
    const ov = overrides[item.id] ?? {};
    const mediaType = ov.mediaType ?? 'Show';
    const footPrimary = ov.footPrimary ?? item.footPrimary;
    const durationMins = ov.durationMins ?? item.durationMins ?? parseDurationMinutes(item.footPrimary);
    const episodeCount = ov.episodeCount ?? (parseInt(footPrimary, 10) || 1);
    const year = ov.year ?? '2025';
    return {
      id: item.id,
      canonicalId: item.id,
      mediaType,
      year,
      episodeCount,
      cat: section.id,
      title: item.title,
      posterTitle: item.posterTitle,
      summary: item.summary,
      footPrimary,
      footCategory: item.footCategory,
      crop: item.crop,
      tag: section.title,
      genre: item.footCategory,
      durationMins,
      releaseScore: Number(year) * 10000 - orderIndex,
      orderIndex,
      meta: `${mediaType} · ${section.title} · ${footPrimary}`,
      desc: item.summary,
      image: item.image,
    } satisfies Programme;
  }),
);
const programmeById = new Map(programmes.map((p) => [p.id, p]));

// Rail shows (continue-watching ids like "show-omar") that are not catalog items:
// register them so detail/progress lookups resolve, without adding them to the Explore list.
for (const r of railShows) {
  const cid = resolveCanonicalId(r.canonicalId || r.id);
  if (programmeById.has(cid) || programmeById.has(r.id)) continue;
  programmeById.set(r.id, {
    id: r.id,
    canonicalId: cid,
    mediaType: r.mediaType,
    year: r.year,
    episodeCount: r.episodeCount,
    cat: r.cat,
    title: r.title,
    posterTitle: r.title,
    summary: r.desc,
    footPrimary: r.release,
    footCategory: r.genre,
    tag: r.tag,
    genre: r.genre,
    durationMins: r.durationMins,
    releaseScore: Number(r.year) * 10000,
    orderIndex: 999,
    meta: r.meta,
    desc: r.desc,
    image: r.image,
  });
}

// Some article images point at the website's src/assets path; we ship them under /assets.
const articles = (articlesJson as unknown as Article[])
  .map((a) => ({ ...a, image: a.image.replace('/src/assets/images/', '/assets/islamchannel/articles/') }))
  .sort((a, b) => b.dateScore - a.dateScore);
const articleById = new Map(articles.map((a) => [a.id, a]));

const delay = <T,>(v: T): Promise<T> => Promise.resolve(v);

export const api = {
  getSections: () => delay(sections),
  getProgrammes: () => delay(programmes),
  getProgramme: (rawId: string) => delay(programmeById.get(resolveCanonicalId(rawId)) ?? null),
  getHero: () => delay(heroJson as unknown as HeroSlide[]),
  getRailShows: () => delay(railShows),
  getTrending: () => delay(trendingJson.map((id) => programmeById.get(resolveCanonicalId(id))).filter(Boolean) as Programme[]),
  getPopular: () => delay(popularJson.map((id) => programmeById.get(resolveCanonicalId(id))).filter(Boolean) as Programme[]),
  getArticles: () => delay(articles),
  getArticle: (id: string) => delay(articleById.get(id) ?? null),
  getDayTemplates: () => delay(dayTemplatesJson as ScheduleTemplateSlot[][]),
};

// Synchronous accessors for derived data inside hooks/components (data is static for now).
export const sync = {
  sections,
  programmes,
  programmeById,
  articles,
  articleById,
  railShows,
  hero: heroJson as unknown as HeroSlide[],
  dayTemplates: dayTemplatesJson as ScheduleTemplateSlot[][],
  getProgramme: (rawId: string) => programmeById.get(resolveCanonicalId(rawId)) ?? null,
};
