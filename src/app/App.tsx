import { AnimatePresence, motion } from 'motion/react';
import { lazy, Suspense, useEffect, useRef, type ReactNode } from 'react';
import { Route, Routes, useLocation, type Location } from 'react-router-dom';
import { Splash } from '../components/brand/Splash';
import { useOnboarded } from '../lib/hooks';
import { onboardedStore } from '../lib/store';
import Onboarding from '../screens/Onboarding';
import { TabBar } from '../components/ui/TabBar';
import Articles from '../screens/Articles';
import ArticleDetail from '../screens/ArticleDetail';
import Explore from '../screens/Explore';
import Home from '../screens/Home';
import Live from '../screens/Live';
import More from '../screens/More';
import MyList from '../screens/MyList';
import Player from '../screens/Player';
import ShowDetail from '../screens/ShowDetail';
import { cn } from '../lib/cn';

const Prayer = lazy(() => import('../screens/Prayer'));
const Donate = lazy(() => import('../screens/Donate'));
const Account = lazy(() => import('../screens/Account'));
const Settings = lazy(() => import('../screens/Settings'));

const TABS = ['/', '/live', '/explore', '/more'];
const spring = { type: 'spring', stiffness: 420, damping: 32, mass: 0.5 } as const;

function TabScreen({ path, active, children }: { path: string; active: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: Event) => (e as CustomEvent).detail === path && ref.current?.scrollTo({ top: 0, behavior: 'smooth' });
    window.addEventListener('ic:scrolltop', h);
    return () => window.removeEventListener('ic:scrolltop', h);
  }, [path]);
  // Kept mounted (visibility, not unmount) so each tab keeps its scroll position.
  return (
    <div
      ref={ref}
      className={cn('absolute inset-0 overflow-y-auto overflow-x-hidden', active ? 'visible' : 'invisible pointer-events-none')}
      style={{ paddingBottom: 'calc(var(--tab-h) + var(--safe-bottom))' }}
      aria-hidden={!active}
      inert={!active}
    >
      {children}
    </div>
  );
}

export default function App() {
  const loc = useLocation();
  const onboarded = useOnboarded();
  useEffect(() => { if (/[?&]intro=1/.test(window.location.hash)) onboardedStore.write(false); }, []);
  const isTab = TABS.includes(loc.pathname);
  const lastTab = useRef('/');
  const lastStack = useRef<Location>(loc);
  if (isTab) lastTab.current = loc.pathname;
  else lastStack.current = loc;
  const active = lastTab.current;

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-ink">
      <TabScreen path="/" active={active === '/'}><Home active={active === '/' && isTab} /></TabScreen>
      <TabScreen path="/live" active={active === '/live'}><Live active={active === '/live' && isTab} /></TabScreen>
      <TabScreen path="/explore" active={active === '/explore'}><Explore /></TabScreen>
      <TabScreen path="/more" active={active === '/more'}><More /></TabScreen>
      {isTab && <TabBar />}
      <AnimatePresence>{!onboarded && <Onboarding key="onboarding" />}</AnimatePresence>
      <Splash />
      <AnimatePresence>
        {!isTab && (
          <motion.div
            key="stack"
            className="absolute inset-0 z-40 overflow-y-auto bg-ink"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={spring}
          >
            <Suspense fallback={<div className="flex h-full items-center justify-center text-muted">Loading…</div>}>
              <Routes location={lastStack.current}>
                <Route path="/detail/:id" element={<ShowDetail />} />
                <Route path="/watch/:id/:season/:ep" element={<Player />} />
                <Route path="/prayer" element={<Prayer />} />
                <Route path="/articles" element={<Articles />} />
                <Route path="/article/:id" element={<ArticleDetail />} />
                <Route path="/my-list" element={<MyList />} />
                <Route path="/donate" element={<Donate />} />
                <Route path="/account" element={<Account />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="*" element={<ShowDetail />} />
              </Routes>
            </Suspense>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
