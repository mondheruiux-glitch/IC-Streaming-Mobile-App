import { motion, useReducedMotion } from 'motion/react';

const EASE = [0.22, 1, 0.36, 1] as const;
// logo.png is 1676x473; the mihrab arch fills the left 359px.
const ARCH_W = 359 / 1676;

/** Animated Islam Channel logo: the arch draws itself, then the wordmark reveals. */
export function LogoMark({ width = 220 }: { width?: number }) {
  const reduce = useReducedMotion();
  return (
    <div className="relative" style={{ width, aspectRatio: '1676 / 473' }} role="img" aria-label="Islam Channel">
      <motion.img
        src="/logo.png"
        alt=""
        draggable={false}
        className="absolute inset-0 h-full w-full select-none"
        initial={reduce ? { opacity: 0 } : { clipPath: 'inset(0 100% 0 21.4%)', x: -10 }}
        animate={reduce ? { opacity: 1 } : { clipPath: 'inset(0 0% 0 21.4%)', x: 0 }}
        transition={reduce ? { duration: 0.3 } : { delay: 0.35, duration: 0.45, ease: EASE }}
        style={reduce ? { clipPath: 'inset(0 0 0 21.4%)' } : undefined}
      />
      <svg viewBox="0 0 359 473" className="absolute left-0 top-0 h-full overflow-visible" style={{ width: `${ARCH_W * 100}%` }} aria-hidden="true">
        <motion.path
          d="M20.5 452.5 V185 C20.5 100 80 40 180 18 C280 40 338.5 100 338.5 185 V452.5 Z"
          fill="none"
          stroke="#ffcc05"
          strokeWidth="41"
          strokeLinejoin="miter"
          initial={reduce ? { opacity: 0 } : { pathLength: 0 }}
          animate={reduce ? { opacity: 1 } : { pathLength: 1 }}
          transition={reduce ? { duration: 0.3 } : { duration: 0.55, ease: EASE }}
        />
      </svg>
    </div>
  );
}
