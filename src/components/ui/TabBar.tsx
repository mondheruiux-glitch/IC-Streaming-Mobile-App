import { Home, Radio, Compass, Menu } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '../../lib/cn';

const tabs = [
  { to: '/', label: 'Home', Icon: Home },
  { to: '/live', label: 'Live', Icon: Radio },
  { to: '/explore', label: 'Explore', Icon: Compass },
  { to: '/more', label: 'More', Icon: Menu },
];

export function TabBar() {
  const { pathname } = useLocation();
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur"
      style={{ paddingBottom: 'var(--safe-bottom)' }}
    >
      <ul className="mx-auto flex h-14 max-w-xl">
        {tabs.map(({ to, label, Icon }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              end
              onClick={() => pathname === to && window.dispatchEvent(new CustomEvent('ic:scrolltop', { detail: to }))}
              className={({ isActive }) =>
                cn('pressable flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium', isActive ? 'text-white' : 'text-muted')
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={22} strokeWidth={isActive ? 2.4 : 1.8} className={isActive ? 'text-brand' : undefined} />
                  {label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
