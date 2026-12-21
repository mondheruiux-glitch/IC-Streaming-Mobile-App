// Firebase is loaded lazily so Home/Live/Explore never pay for it.
import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';

export type FirebaseLib = typeof import('./firebase');
let libPromise: Promise<FirebaseLib> | null = null;
export const loadFirebase = () => (libPromise ??= import('./firebase'));

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let unsub = () => {};
    let alive = true;
    loadFirebase().then(async (fb) => {
      const { onAuthStateChanged } = await import('firebase/auth');
      if (!alive) return;
      unsub = onAuthStateChanged(fb.auth, (u) => { setUser(u); setReady(true); });
    }).catch(() => alive && setReady(true));
    return () => { alive = false; unsub(); };
  }, []);
  return { user, ready };
}
