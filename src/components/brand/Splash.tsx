import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { LogoMark } from './LogoMark';

let shownThisLaunch = false; // module state: warm resumes and navigation never replay it

export function Splash() {
  const reduce = useReducedMotion();
  const [show, setShow] = useState(!shownThisLaunch);
  useEffect(() => {
    if (!show) return;
    shownThisLaunch = true;
    const t = setTimeout(() => setShow(false), reduce ? 900 : 1400);
    return () => clearTimeout(t);
  }, [show, reduce]);
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="splash"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-ink"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] } }}
          onPointerDown={() => setShow(false)}
        >
          <motion.div exit={reduce ? undefined : { scale: 0.96 }} transition={{ duration: 0.25 }}>
            <LogoMark width={196} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
