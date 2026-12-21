import { useState } from 'react';
import { InstallPrompt } from '../components/ui/InstallPrompt';
import { ScreenHeader } from '../components/ui/primitives';
import { useAppSettings } from '../lib/hooks';
import { usePrayer } from '../lib/usePrayer';
import { clearProgress, onboardedStore, recentSearchStore, settingsStore } from '../lib/store';
import { useNavigate } from 'react-router-dom';

export default function Settings() {
  const nav = useNavigate();
  const s = useAppSettings();
  const { settings, update } = usePrayer(false);
  const [done, setDone] = useState<string | null>(null);
  const flash = (m: string) => { setDone(m); setTimeout(() => setDone(null), 2000); };

  return (
    <div className="min-h-full pb-12">
      <ScreenHeader title="Settings" />
      <Group title="Prayer">
        <Row label="Location & method" value={settings.location.label} onClick={() => nav('/prayer')} />
        <label className="flex h-14 items-center justify-between border-t border-line px-4 text-[16px]">Remind me before
          <select value={settings.leadMinutes} onChange={(e) => update({ leadMinutes: Number(e.target.value) as 0 | 5 | 10 | 15 })} className="h-9 rounded-md bg-card-hi px-2 text-[15px]">
            <option value={0}>At prayer time</option><option value={5}>5 minutes</option><option value={10}>10 minutes</option><option value={15}>15 minutes</option>
          </select>
        </label>
      </Group>
      <Group title="Playback">
        <label className="flex h-14 items-center justify-between px-4 text-[16px]">Autoplay live preview
          <input type="checkbox" checked={s.autoplayLive} onChange={(e) => settingsStore.write({ ...s, autoplayLive: e.target.checked })} className="h-6 w-11 accent-[#ffcc05]" />
        </label>
      </Group>
      <Group title="Data">
        <Row label="Clear watch history" onClick={() => { clearProgress(); flash('Watch history cleared'); }} />
        <Row label="Clear search history" onClick={() => { recentSearchStore.write([]); flash('Search history cleared'); }} border />
      </Group>
      <Group title="App">
        <Row label="Show intro again" onClick={() => onboardedStore.write(false)} />
        <div className="py-3"><InstallPrompt /></div>
        <p className="border-t border-line px-4 py-4 text-[14px] text-muted">Islam Channel · Version 0.2.0</p>
      </Group>
      {done && <div role="status" className="fixed inset-x-0 bottom-8 z-50 mx-auto w-fit rounded-full bg-white px-4 py-2 text-[14px] font-medium text-ink">{done}</div>}
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="px-4 pt-6"><h2 className="pb-2 text-[13px] font-medium uppercase tracking-wide text-muted">{title}</h2><div className="overflow-hidden rounded-lg bg-card">{children}</div></section>;
}
function Row({ label, value, onClick, border }: { label: string; value?: string; onClick: () => void; border?: boolean }) {
  return <button type="button" onClick={onClick} className={`pressable flex h-14 w-full items-center justify-between px-4 text-left text-[16px] ${border ? 'border-t border-line' : ''}`}>{label}<span className="text-[14px] text-muted">{value}</span></button>;
}
