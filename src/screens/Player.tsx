import { Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BackButton } from '../components/ui/StackHeader';
import { sync } from '../data/api';
import { getSeasons } from '../lib/seasons';
import { getProgress, updateProgress } from '../lib/store';

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/**
 * VOD playback is SIMULATED (as on the website): there are no real episode streams yet.
 * It advances a timer over the show's artwork and records watch progress.
 * Replace the artwork stage with a real <video>/Dailymotion player once streams exist.
 */
export default function Player() {
  const { id = '', season = '1', ep = '1' } = useParams();
  const nav = useNavigate();
  const prog = sync.getProgramme(id);
  const s = Number(season) || 1;
  const e = Number(ep) || 1;
  const seasons = useMemo(() => getSeasons(prog), [prog]);
  const list = useMemo(() => seasons.flatMap((x) => x.episodes), [seasons]);
  const idx = list.findIndex((x) => x.season === s && x.episode === e);
  const episode = list[idx];
  const total = episode?.totalSeconds ?? (prog?.durationMins ?? 45) * 60;

  const [playing, setPlaying] = useState(true);
  const [pos, setPos] = useState(() => {
    const p = prog ? getProgress(prog.id) : null;
    return p && p.season === s && p.episode === e && p.watchedSeconds < total * 0.95 ? p.watchedSeconds : 0;
  });
  const posRef = useRef(pos);
  posRef.current = pos;

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setPos((p) => Math.min(total, p + 1)), 1000);
    return () => clearInterval(t);
  }, [playing, total]);

  useEffect(() => {
    if (!prog) return;
    const save = () => updateProgress(prog.id, s, e, posRef.current, total);
    const t = setInterval(save, 5000);
    return () => { clearInterval(t); save(); };
  }, [prog, s, e, total]);

  if (!prog) return null;
  const go = (to: number) => list[to] && nav(`/watch/${prog.id}/${list[to].season}/${list[to].episode}`, { replace: true });

  return (
    <div className="relative flex h-full min-h-dvh flex-col bg-black" style={{ paddingTop: 'var(--safe-top)', paddingBottom: 'var(--safe-bottom)' }}>
      <div className="absolute inset-0 overflow-hidden">
        <img src={prog.image} alt="" className="h-full w-full scale-110 object-cover opacity-30 blur-2xl" />
      </div>
      <div className="relative flex items-center gap-3 px-4 py-3">
        <BackButton />
        <div className="min-w-0">
          <p className="truncate text-[17px] font-semibold">{prog.title}</p>
          {episode && <p className="text-[12px] text-muted">S{s} · E{e} · {episode.title}</p>}
        </div>
      </div>

      <div className="relative flex flex-1 items-center px-4">
        <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-card shadow-2xl">
          <img src={episode?.image ?? prog.image} alt="" className="h-full w-full object-cover" />
          <p className="absolute inset-x-0 bottom-0 bg-black/60 px-3 py-1.5 text-center text-[11px] text-soft">Preview playback — episode streams are not connected yet</p>
        </div>
      </div>

      <div className="relative px-4 pb-6">
        <input
          type="range"
          min={0}
          max={total}
          value={pos}
          onChange={(ev) => setPos(Number(ev.target.value))}
          aria-label="Seek"
          className="h-11 w-full accent-[#ffcc05]"
        />
        <div className="-mt-1 flex justify-between text-[12px] tabular-nums text-muted"><span>{fmt(pos)}</span><span>-{fmt(total - pos)}</span></div>
        <div className="mt-3 flex items-center justify-center gap-8">
          <button type="button" aria-label="Previous episode" disabled={idx <= 0} onClick={() => go(idx - 1)} className="pressable flex h-12 w-12 items-center justify-center disabled:opacity-30"><SkipBack size={26} /></button>
          <button type="button" aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying((p) => !p)} className="pressable flex h-16 w-16 items-center justify-center rounded-full bg-white text-ink">
            {playing ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" className="ml-1" />}
          </button>
          <button type="button" aria-label="Next episode" disabled={idx < 0 || idx >= list.length - 1} onClick={() => go(idx + 1)} className="pressable flex h-12 w-12 items-center justify-center disabled:opacity-30"><SkipForward size={26} /></button>
        </div>
      </div>
    </div>
  );
}
