import { useEffect, useRef, useState } from 'react';
import { calculateDistanceToMakkahKm, calculateQiblaBearing, getCardinalLabel, normalizeDegrees, type PrayerLocation } from '../../lib/prayer-engine';

interface OrientEvt extends DeviceOrientationEvent { webkitCompassHeading?: number }
type PermApi = { requestPermission?: () => Promise<'granted' | 'denied'> };

/** Smallest signed angle from a to b, in degrees. */
const delta = (a: number, b: number) => ((b - a + 540) % 360) - 180;

export function QiblaCompass({ location }: { location: PrayerLocation }) {
  const bearing = calculateQiblaBearing(location.lat, location.lng);
  const km = Math.round(calculateDistanceToMakkahKm(location.lat, location.lng));
  const [heading, setHeading] = useState(0);
  const [live, setLive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const smooth = useRef(0);

  useEffect(() => {
    if (!live) return;
    const onOrient = (raw: Event) => {
      const e = raw as OrientEvt;
      let h: number | null = null;
      if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading; // iOS
      else if (e.absolute && typeof e.alpha === 'number') h = 360 - e.alpha; // Android absolute
      if (h === null) return;
      smooth.current = normalizeDegrees(smooth.current + delta(smooth.current, h) * 0.25); // low-pass
      setHeading(Math.round(smooth.current));
    };
    window.addEventListener('deviceorientationabsolute', onOrient, true);
    window.addEventListener('deviceorientation', onOrient, true);
    return () => {
      window.removeEventListener('deviceorientationabsolute', onOrient, true);
      window.removeEventListener('deviceorientation', onOrient, true);
    };
  }, [live]);

  const enable = async () => {
    setError(null);
    if (!('DeviceOrientationEvent' in window)) return setError('This device has no compass sensor. Use the slider instead.');
    const api = window.DeviceOrientationEvent as unknown as PermApi;
    try {
      if (typeof api.requestPermission === 'function') {
        if ((await api.requestPermission()) !== 'granted') return setError('Compass access was denied. Use the slider instead.');
      }
      setLive(true);
    } catch {
      setError('Could not start the compass. Use the slider instead.');
    }
  };

  const off = Math.abs(delta(heading, bearing));
  const facing = off <= 3;

  return (
    <div className="px-4">
      <p className="text-center text-[12px] font-semibold uppercase tracking-wide text-muted">Direction to Makkah</p>
      <p className="mt-1 text-center text-[34px] font-semibold leading-10">{Math.round(bearing)}° {getCardinalLabel(bearing)}</p>
      <p className="text-center text-[14px] text-muted">{location.label} · {km.toLocaleString('en-GB')} km away</p>

      <div className="relative mx-auto mt-6 aspect-square w-[280px] max-w-full" role="img" aria-label={`Compass. Qibla is ${Math.round(bearing)} degrees. You are facing ${heading} degrees.`}>
        <div className="absolute inset-0 rounded-full border border-line bg-card transition-transform duration-150 ease-out" style={{ transform: `rotate(${-heading}deg)` }}>
          {['N', 'E', 'S', 'W'].map((c, i) => (
            <span key={c} className="absolute left-1/2 top-1/2 text-[15px] font-semibold text-soft" style={{ transform: `translate(-50%,-50%) rotate(${i * 90}deg) translateY(-112px) rotate(${-i * 90}deg)` }}>{c}</span>
          ))}
          <span className="absolute left-1/2 top-1/2 h-0 w-0" style={{ transform: `rotate(${bearing}deg)` }}>
            <span className={`absolute -left-3 -top-[132px] flex h-6 w-6 items-center justify-center rounded-md text-[13px] ${facing ? 'bg-white text-ink' : 'bg-card-hi'}`}>🕋</span>
            <span className="absolute -left-px -top-[104px] h-[104px] w-0.5 bg-white/50" />
          </span>
        </div>
        <span className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-2 text-[12px] text-white">▼</span>
      </div>

      <p className={`mt-4 text-center text-[15px] font-medium ${facing ? 'text-white' : 'text-muted'}`}>
        {facing ? 'You are facing the Qibla' : live ? `Turn ${delta(heading, bearing) > 0 ? 'right' : 'left'} ${Math.round(off)}°` : 'Rotate the dial or enable the live compass'}
      </p>

      {!live ? (
        <>
          <input type="range" min={0} max={359} value={heading} onChange={(e) => setHeading(Number(e.target.value))} aria-label="Rotate compass dial" className="mt-3 h-11 w-full accent-[#ffcc05]" />
          <button type="button" onClick={() => setHeading(Math.round(bearing))} className="pressable mt-1 h-11 w-full rounded-full bg-card text-[15px] font-medium">Snap to Qibla</button>
          <button type="button" onClick={enable} className="pressable mt-2 h-12 w-full rounded-full bg-white text-[15px] font-semibold text-ink">Enable live compass</button>
        </>
      ) : (
        <button type="button" onClick={() => setLive(false)} className="pressable mt-4 h-12 w-full rounded-full bg-card text-[15px] font-medium">Stop live compass</button>
      )}
      {error && <p role="alert" className="mt-3 text-center text-[13px] text-live">{error}</p>}
      <p className="mt-4 pb-6 text-center text-[12px] text-muted">Keep your device flat and away from metal for the best accuracy.</p>
    </div>
  );
}
