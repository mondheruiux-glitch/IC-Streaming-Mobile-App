import { useEffect, useRef, useState } from 'react';

interface DMPlayer {
  play: () => void;
  pause: () => void;
  setMute?: (m: boolean) => void;
  setVolume?: (v: number) => void;
  destroy?: () => void;
  on: (evt: string, cb: () => void) => void;
}
interface DMGlobal {
  createPlayer: (elementId: string, cfg: unknown) => Promise<DMPlayer>;
  events?: Record<string, string>;
}
declare global { interface Window { dailymotion?: DMGlobal } }

let instanceCounter = 0;

/** Wraps the Dailymotion player lib (loaded from index.html). Plays inline, muted by default. */
export function DailymotionPlayer({
  videoId, muted = true, autoplay = true, onReady, className,
}: { videoId: string; muted?: boolean; autoplay?: boolean; onReady?: (p: DMPlayer) => void; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const playerRef = useRef<DMPlayer | null>(null);
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const [failed, setFailed] = useState(false);
  const applyAudio = (p: DMPlayer | null) => {
    if (!p) return;
    // The site toggles audio with setVolume; also flip setMute where the lib supports it.
    p.setVolume?.(mutedRef.current ? 0 : 1);
    p.setMute?.(mutedRef.current);
  };

  useEffect(() => {
    const hostEl = host.current;
    if (!hostEl) return;
    // A fresh container per effect run: StrictMode (and remounts) must never reuse an
    // element that already has a player attached.
    // The lib only accepts an element *id*, so each run also gets a unique id.
    const el = document.createElement('div');
    el.id = `dm-player-${++instanceCounter}`;
    el.style.cssText = 'width:100%;height:100%';
    hostEl.appendChild(el);

    let cancelled = false;
    let tries = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    setFailed(false);

    const boot = () => {
      if (cancelled) return;
      if (!window.dailymotion?.createPlayer) {
        if (++tries > 40) return setFailed(true);
        timer = setTimeout(boot, 250);
        return;
      }
      window.dailymotion
        .createPlayer(el.id, { video: videoId, params: { mute: mutedRef.current, scaleMode: 'fill' } })
        .then((p) => {
          if (cancelled) return p.destroy?.();
          playerRef.current = p;
          const ev = window.dailymotion?.events ?? {};
          const start = () => { applyAudio(p); if (autoplay) p.play(); onReady?.(p); };
          if (ev.PLAYER_APIREADY) p.on(ev.PLAYER_APIREADY, start); else start();
        })
        .catch((err) => {
          console.warn('[DailymotionPlayer] createPlayer failed', err);
          if (!cancelled) setFailed(true);
        });
    };
    boot();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      playerRef.current?.destroy?.();
      playerRef.current = null;
      el.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoId]);

  useEffect(() => { applyAudio(playerRef.current); }, [muted]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={className}>
      <div ref={host} className="h-full w-full" />
      {failed && (
        <div className="absolute inset-0 flex items-center justify-center bg-card px-6 text-center text-[14px] text-muted">
          Live stream unavailable. Check your connection and try again.
        </div>
      )}
    </div>
  );
}
