import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useRef, useState, type ReactNode } from 'react';

interface ToastState { id: number; message: string; action?: { label: string; run: () => void } }

/** Bottom toast (NYT "Article saved. View it…" pattern). `offset` lifts it above a bottom bar. */
export function useToast(offset = 24): { node: ReactNode; show: (message: string, action?: ToastState['action']) => void } {
  const [t, setT] = useState<ToastState | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const show = useCallback((message: string, action?: ToastState['action']) => {
    clearTimeout(timer.current);
    setT({ id: Date.now(), message, action });
    timer.current = setTimeout(() => setT(null), 3200);
  }, []);
  const node = (
    <AnimatePresence>
      {t && (
        <motion.div
          key={t.id}
          role="status"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ type: 'spring', stiffness: 450, damping: 34, mass: 0.5 }}
          className="fixed inset-x-4 z-50 mx-auto flex max-w-sm items-center gap-3 rounded-xl bg-white px-4 py-3 text-[14px] font-medium text-ink shadow-[0_10px_30px_rgba(0,0,0,0.4)]"
          style={{ bottom: `calc(var(--safe-bottom) + ${offset}px)` }}
        >
          <span className="flex-1">{t.message}</span>
          {t.action && <button type="button" onClick={() => { t.action!.run(); setT(null); }} className="-my-2 min-h-11 px-1 font-semibold underline">{t.action.label}</button>}
        </motion.div>
      )}
    </AnimatePresence>
  );
  return { node, show };
}
