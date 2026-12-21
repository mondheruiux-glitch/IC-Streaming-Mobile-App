import { useEffect, useMemo, useState } from 'react';
import {
  GLOBAL_CITIES,
  PRAYER_ORDER,
  computeActivePrayerState,
  fetchPrayerDay,
  type PrayerDayData,
  type PrayerLocation,
  type PrayerName,
} from './prayer-engine';

// Same storage key and shape as the website so settings carry over.
const KEY = 'ic_prayer_settings_v1';
export interface PrayerSettings {
  location: PrayerLocation;
  method: number;
  school: number;
  reminders: Record<PrayerName, boolean>;
  leadMinutes: 0 | 5 | 10 | 15;
}

const noReminders = () => Object.fromEntries(PRAYER_ORDER.map((p) => [p, false])) as Record<PrayerName, boolean>;

export function loadPrayerSettings(): PrayerSettings {
  const london = GLOBAL_CITIES[0];
  const base: PrayerSettings = { location: london, method: london.defaultMethod, school: 0, reminders: noReminders(), leadMinutes: 0 };
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (p?.location && typeof p.location.lat === 'number' && typeof p.location.lng === 'number') {
      return {
        location: p.location,
        method: typeof p.method === 'number' ? p.method : london.defaultMethod,
        school: p.school === 1 ? 1 : 0,
        reminders: { ...noReminders(), ...(p.reminders ?? {}) },
        leadMinutes: [5, 10, 15].includes(p.leadMinutes) ? p.leadMinutes : 0,
      };
    }
  } catch { /* ignore corrupt storage */ }
  return base;
}

export function savePrayerSettings(s: PrayerSettings) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ }
  window.dispatchEvent(new Event('ic:prayer-settings'));
}

export function usePrayer(enabled = true) {
  const [settings, setSettings] = useState(loadPrayerSettings);
  const [day, setDay] = useState<PrayerDayData | null>(null);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const sync = () => setSettings(loadPrayerSettings());
    window.addEventListener('ic:prayer-settings', sync);
    return () => window.removeEventListener('ic:prayer-settings', sync);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    setLoading(true);
    fetchPrayerDay(new Date(), settings.location, settings.method, settings.school)
      .then((d) => alive && setDay(d))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [enabled, settings.location, settings.method, settings.school]);

  useEffect(() => {
    if (!enabled) return;
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, [enabled]);

  const active = useMemo(() => (day ? computeActivePrayerState(day.timings, now) : null), [day, now]);
  const update = (patch: Partial<PrayerSettings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    savePrayerSettings(next);
  };
  return { settings, update, day, active, loading, now };
}
