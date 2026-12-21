import { sync } from '../data/api';
import type { Programme, Season } from '../data/types';

export function getSeasons(prog: Programme | null): Season[] {
  if (!prog) return [];
  const total = prog.episodeCount > 0 ? prog.episodeCount : 6;
  if (prog.mediaType === 'Movie' || total <= 1) return [];

  const baseMins = prog.durationMins || 42;
  const maxEps = Math.min(total, 40);
  const numSeasons = total >= 25 ? 2 : 1;
  const splitAt = numSeasons === 2 ? Math.ceil(maxEps / 2) : maxEps;

  const section = sync.sections.find((s) => s.id === prog.cat);
  const pool = section ? section.items.map((x) => x.image) : [prog.image];
  const thumbs = [prog.image, ...pool.filter((src) => src && src !== prog.image)];

  const seasons: Season[] = [];
  for (let s = 1; s <= numSeasons; s++) {
    const count = s === 1 ? splitAt : maxEps - splitAt;
    const episodes = [];
    for (let e = 1; e <= count; e++) {
      const variance = ((e * 7 + s * 3) % 7) - 3;
      const mins = Math.max(18, baseMins + variance);
      episodes.push({
        season: s,
        episode: e,
        key: `${s}-${e}`,
        title: `Episode ${e}`,
        durationMins: mins,
        totalSeconds: mins * 60,
        image: thumbs[(e - 1) % thumbs.length] || prog.image,
      });
    }
    seasons.push({ season: s, label: `Season ${s}`, episodes });
  }
  return seasons;
}
