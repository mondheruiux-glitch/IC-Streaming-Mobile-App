import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { ADHKAR_CATEGORIES, ADHKAR_ITEMS, type AdhkarCategory } from '../../data/adhkar';
import { Chip, ProgressBar } from '../ui/primitives';

export function AdhkarList() {
  const [cat, setCat] = useState<AdhkarCategory>('morning');
  const [counts, setCounts] = useState<Record<string, number>>({});
  const items = ADHKAR_ITEMS.filter((i) => i.category === cat);
  const sub = ADHKAR_CATEGORIES.find((c) => c.id === cat)?.subtitle;

  return (
    <div>
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-1">
        {ADHKAR_CATEGORIES.map((c) => <Chip key={c.id} active={cat === c.id} onClick={() => setCat(c.id)}>{c.label}</Chip>)}
      </div>
      <p className="px-4 pb-3 pt-2 text-[13px] text-muted">{sub}</p>
      <ul className="space-y-3 px-4 pb-8">
        {items.map((it) => {
          const n = counts[it.id] ?? 0;
          const done = n >= it.targetCount;
          return (
            <li key={it.id} className="rounded-lg bg-card p-4">
              <h3 className="text-[15px] font-semibold">{it.title}</h3>
              <p dir="rtl" lang="ar" className="mt-3 font-[Amiri,serif] text-[24px] leading-[2.2]">{it.arabic}</p>
              <p className="mt-2 text-[13px] italic text-muted">{it.transliteration}</p>
              <p className="mt-2 text-[14px] leading-5 text-soft">{it.translation}</p>
              <p className="mt-2 text-[12px] text-muted">{it.source}</p>
              <div className="mt-3 flex items-center gap-3">
                <button
                  type="button"
                  disabled={done}
                  onClick={() => setCounts((c) => ({ ...c, [it.id]: n + 1 }))}
                  className="pressable h-12 flex-1 rounded-full bg-white text-[15px] font-semibold text-ink disabled:bg-card-hi disabled:text-soft"
                >
                  {done ? 'Done' : `Tap to count · ${n}/${it.targetCount}`}
                </button>
                <button type="button" aria-label="Reset counter" onClick={() => setCounts((c) => ({ ...c, [it.id]: 0 }))} className="pressable flex h-12 w-12 items-center justify-center rounded-full bg-card-hi"><RotateCcw size={18} /></button>
              </div>
              <ProgressBar pct={(n / it.targetCount) * 100} className="mt-3" />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
