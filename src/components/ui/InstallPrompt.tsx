import { Share, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BottomSheet } from './BottomSheet';

interface BIPEvent extends Event { prompt: () => Promise<void> }
const DISMISS_KEY = 'ic_install_dismissed';

export function InstallPrompt() {
  const [evt, setEvt] = useState<BIPEvent | null>(null);
  const [iosSheet, setIosSheet] = useState(false);
  const [hidden, setHidden] = useState(() => localStorage.getItem(DISMISS_KEY) === '1');

  const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone;
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);

  useEffect(() => {
    const h = (e: Event) => { e.preventDefault(); setEvt(e as BIPEvent); };
    window.addEventListener('beforeinstallprompt', h);
    return () => window.removeEventListener('beforeinstallprompt', h);
  }, []);

  if (standalone || hidden || (!evt && !isIos)) return null;

  const dismiss = () => { localStorage.setItem(DISMISS_KEY, '1'); setHidden(true); };
  const install = async () => (evt ? (await evt.prompt(), dismiss()) : setIosSheet(true));

  return (
    <>
      <div className="mx-4 mb-3 flex items-center gap-3 rounded-lg bg-card px-4 py-3">
        <p className="flex-1 text-[14px] text-soft">Install the app for a full-screen experience.</p>
        <button type="button" onClick={install} className="h-9 rounded-full bg-white px-4 text-[14px] font-semibold text-ink">Install</button>
        <button type="button" onClick={dismiss} aria-label="Dismiss" className="flex h-11 w-8 items-center justify-center text-muted"><X size={18} /></button>
      </div>
      <BottomSheet open={iosSheet} onClose={() => setIosSheet(false)} title="Add to Home Screen">
        <ol className="space-y-3 pb-2 text-[15px] text-soft">
          <li className="flex items-center gap-2">1. Tap <Share size={18} /> in Safari's toolbar.</li>
          <li>2. Choose “Add to Home Screen”.</li>
          <li>3. Tap Add. Islam Channel opens full screen.</li>
        </ol>
      </BottomSheet>
    </>
  );
}
