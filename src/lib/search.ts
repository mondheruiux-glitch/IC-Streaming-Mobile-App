export function fuzzyMatch(text: string, query: string, subsequence = true): { match: boolean; score: number } {
  const t = String(text || '').toLowerCase();
  const q = String(query || '').toLowerCase().trim();
  if (!q) return { match: true, score: 0 };
  if (t === q) return { match: true, score: 200 };
  if (t.startsWith(q)) return { match: true, score: 150 };
  const sub = t.indexOf(q);
  if (sub !== -1) return { match: true, score: 100 - Math.min(sub, 40) };
  if (!subsequence || q.length < 3) return { match: false, score: -1 };
  let qi = 0;
  let score = 0;
  let prev = -2;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) {
      score += prev === ti - 1 ? 4 : 1;
      prev = ti;
      qi++;
    }
  }
  return qi === q.length ? { match: true, score } : { match: false, score: -1 };
}

interface Searchable {
  title: string;
  mediaType?: string;
  footCategory?: string;
  genre?: string;
  tag?: string;
  summary?: string;
  desc?: string;
  meta?: string;
}

export function scoreItem(item: Searchable, q: string): number {
  const title = fuzzyMatch(item.title, q);
  const cat = fuzzyMatch(`${item.mediaType ?? ''} ${item.footCategory ?? ''} ${item.genre ?? ''} ${item.tag ?? ''}`, q, false);
  const desc = fuzzyMatch(`${item.summary ?? ''} ${item.desc ?? ''} ${item.meta ?? ''}`, q, false);
  if (!title.match && !cat.match && !desc.match) return -1;
  let score = 0;
  if (title.match) score = Math.max(score, title.score + 60);
  if (cat.match) score = Math.max(score, cat.score + 20);
  if (desc.match) score = Math.max(score, desc.score);
  return score;
}
