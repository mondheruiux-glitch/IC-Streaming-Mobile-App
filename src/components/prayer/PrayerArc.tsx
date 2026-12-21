import { useEffect, useId } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { PRAYER_ORDER, type PrayerName } from "../../lib/prayer-engine";

/**
 * Daily prayer arc. Round web geometry (CelestialArc) + the app's motion:
 * the solid orb is the real "now"; tapping a future prayer sends a lighter ghost
 * orb along the curve and lights the trajectory between now and that prayer.
 */
interface Palette { start: string; mid: string; end: string; orb: string; areaTop: string; ring: string }
const PALETTES: Record<PrayerName, Palette> = {
  Fajr: { start: "#818cf8", mid: "#f9a8d4", end: "#fde68a", orb: "#fde68a", areaTop: "#a5b4fc", ring: "#f9a8d4" },
  Sunrise: { start: "#7dd3fc", mid: "#fef08a", end: "#ffffff", orb: "#fef08a", areaTop: "#fde68a", ring: "#fde047" },
  Dhuhr: { start: "#bae6fd", mid: "#fde047", end: "#ffffff", orb: "#fde68a", areaTop: "#fde047", ring: "#fde68a" },
  Asr: { start: "#fde68a", mid: "#fbbf24", end: "#fb923c", orb: "#fbbf24", areaTop: "#fb923c", ring: "#fdba74" },
  Maghrib: { start: "#fb923c", mid: "#f472b6", end: "#c4b5fd", orb: "#fdba74", areaTop: "#f472b6", ring: "#f472b6" },
  Isha: { start: "#6366f1", mid: "#a5b4fc", end: "#f8fafc", orb: "#e0e7ff", areaTop: "#818cf8", ring: "#a5b4fc" },
};

// Padded viewBox so halos/orbs are never clipped.
const VB_W = 660, VB_H = 116;
const P0 = { x: 20, y: 96 }, P1 = { x: 330, y: -6 }, P2 = { x: 640, y: 96 };
const EASE = [0.22, 1, 0.36, 1] as const;

const pt = (t: number) => {
  const u = 1 - t;
  return { x: u * u * P0.x + 2 * u * t * P1.x + t * t * P2.x, y: u * u * P0.y + 2 * u * t * P1.y + t * t * P2.y };
};
const seg = (a: number, b: number, steps = 40) => {
  const lo = Math.min(a, b), hi = Math.max(a, b);
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const p = pt(lo + ((hi - lo) * i) / steps);
    d += `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  }
  return d;
};
const FULL = `M${P0.x} ${P0.y} Q${P1.x} ${P1.y} ${P2.x} ${P2.y}`;

export interface PrayerArcProps {
  progress: number;
  target: number | null;
  phase: PrayerName;
  currentPrayer?: PrayerName;
  nextPrayer?: PrayerName;
  passedCount?: number;
  isToday?: boolean;
  className?: string;
}

export function PrayerArc({ progress, target, phase, currentPrayer, nextPrayer, passedCount = 0, isToday = true, className }: PrayerArcProps) {
  const uid = useId().replace(/:/g, "");
  const palette = PALETTES[phase];
  const now = isToday ? Math.min(1, Math.max(0.02, progress)) : 0;
  const live = useMotionValue(0);
  const ghost = useMotionValue(now);

  useEffect(() => {
    const c = animate(live, now, { duration: 1.1, ease: EASE });
    return () => c.stop();
  }, [now, live]);
  useEffect(() => {
    const c = animate(ghost, target ?? now, { duration: 0.85, ease: EASE });
    return () => c.stop();
  }, [target, now, ghost]);

  const elapsedD = useTransform(live, (v) => seg(0, Math.max(0.015, v)));
  const areaD = useTransform(live, (v) => `${seg(0, Math.max(0.015, v))}L${pt(Math.max(0.015, v)).x.toFixed(1)} ${P0.y}L${P0.x} ${P0.y}Z`);
  const liveX = useTransform(live, (v) => pt(v).x);
  const liveY = useTransform(live, (v) => pt(v).y);
  const ghostX = useTransform(ghost, (v) => pt(v).x);
  const ghostY = useTransform(ghost, (v) => pt(v).y);
  const trajD = useTransform([live, ghost], ([a, b]: number[]) => seg(a, b, 30));
  const ghostOp = useTransform([live, ghost], ([a, b]: number[]) => Math.min(1, Math.abs(b - a) * 14));

  return (
    <div className={className ?? "relative w-full select-none py-1"} aria-hidden="true">
      <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="block h-auto w-full overflow-visible" fill="none">
        <defs>
          <linearGradient id={`${uid}-h`} x1="0%" x2="100%">
            <stop offset="0%" stopColor="#fff" stopOpacity="0" />
            <stop offset="50%" stopColor="#fff" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${uid}-a`} x1="0%" x2="100%">
            <stop offset="0%" stopColor={palette.start} />
            <stop offset="50%" stopColor={palette.mid} />
            <stop offset="100%" stopColor={palette.end} />
          </linearGradient>
          <linearGradient id={`${uid}-f`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={palette.areaTop} stopOpacity="0.26" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <filter id={`${uid}-g`} x="-120%" y="-120%" width="340%" height="340%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        <line x1={P0.x} y1={P0.y} x2={P2.x} y2={P0.y} stroke={`url(#${uid}-h)`} strokeWidth="1.2" strokeLinecap="round" />
        {isToday && <motion.path d={areaD} fill={`url(#${uid}-f)`} />}
        <path d={FULL} stroke="rgba(255,255,255,0.3)" strokeWidth="2" strokeDasharray="1.5 8.5" strokeLinecap="round" />
        {isToday && <motion.path d={elapsedD} stroke={`url(#${uid}-a)`} strokeWidth="2.8" strokeLinecap="round" />}

        {/* Trajectory from now to the previewed prayer */}
        <motion.path d={trajD} stroke={palette.mid} strokeWidth="3.2" strokeLinecap="round" style={{ opacity: ghostOp }} strokeOpacity="0.75" />

        {PRAYER_ORDER.map((name, i) => {
          const p = pt(i / (PRAYER_ORDER.length - 1));
          const passed = isToday && i < passedCount;
          const cur = isToday && name === currentPrayer;
          const nxt = isToday && name === nextPrayer;
          return (
            <g key={name}>
              {cur && <circle cx={p.x} cy={p.y} r="7.4" stroke={palette.mid} strokeOpacity="0.6" strokeWidth="1.25" />}
              {nxt && <circle cx={p.x} cy={p.y} r="6" stroke={palette.ring} strokeWidth="1.1" />}
              <circle cx={p.x} cy={p.y} r={cur ? 4 : nxt ? 3.4 : passed ? 3 : 2.7} fill={passed || cur ? "#fff" : nxt ? palette.ring : "rgba(255,255,255,0.4)"} />
            </g>
          );
        })}

        {/* Ghost orb (preview) */}
        <motion.g style={{ opacity: ghostOp }}>
          <motion.circle cx={ghostX} cy={ghostY} r="13" fill="#fff" fillOpacity="0.18" />
          <motion.circle cx={ghostX} cy={ghostY} r="6" fill="#fff" fillOpacity="0.9" />
        </motion.g>

        {/* Live "now" orb */}
        {isToday && (
          <g filter={`url(#${uid}-g)`}>
            <motion.circle cx={liveX} cy={liveY} r="12" fill={palette.mid} fillOpacity="0.28" />
            <motion.circle cx={liveX} cy={liveY} r="9" fill="rgba(255,255,255,0.26)" />
            <motion.circle cx={liveX} cy={liveY} r="5.4" fill={palette.orb} stroke="#fff" strokeWidth="1.2" />
          </g>
        )}
      </svg>
    </div>
  );
}

export default PrayerArc;
