import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { BackButton } from './StackHeader';

export function LiveBadge({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex h-6 items-center rounded-sm bg-live px-2 text-[12px] font-semibold uppercase leading-none tracking-wide', className)}>
      Live
    </span>
  );
}

export function ProgressBar({ pct, className }: { pct: number; className?: string }) {
  return (
    <div className={cn('h-[3px] w-full overflow-hidden rounded-full bg-white/20', className)}>
      <div className="h-full rounded-full bg-brand" style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} />
    </div>
  );
}

export function Chip({ active, onClick, children }: { active?: boolean; onClick?: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'pressable h-9 shrink-0 whitespace-nowrap rounded-full px-4 text-[14px] font-medium',
        active ? 'bg-white text-ink' : 'bg-card text-soft',
      )}
    >
      {children}
    </button>
  );
}

export function SectionHead({ title, action, onAction, chevron }: { title: string; action?: string; onAction?: () => void; chevron?: boolean }) {
  return (
    <div className="flex items-end justify-between px-4 pb-3 pt-6">
      <h2 className="flex items-center gap-1 text-[22px] font-semibold leading-7 tracking-tight">{title}{chevron && <ChevronRight size={20} className="text-brand" aria-hidden="true" />}</h2>
      {action && (
        <button type="button" onClick={onAction} className="min-h-11 pl-3 text-[14px] font-medium text-brand">
          {action}
        </button>
      )}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton rounded-md', className)} />;
}

export function Segmented<T extends string>({ value, onChange, options, glass }: { value: T; onChange: (v: T) => void; options: Array<[T, string]>; glass?: boolean }) {
  return (
    <div role="tablist" className={cn('flex rounded-full p-1', glass ? 'border border-white/25 bg-white/15 backdrop-blur-xl' : 'bg-card')}>
      {options.map(([v, label]) => (
        <button
          key={v}
          type="button"
          role="tab"
          aria-selected={value === v}
          onClick={() => onChange(v)}
          className={cn('h-9 flex-1 rounded-full text-[14px] font-medium transition-colors', value === v ? (glass ? 'bg-white text-slate-900 shadow-sm' : 'bg-white text-ink') : glass ? 'text-white' : 'text-soft')}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export function ScreenHeader({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 bg-ink/95 px-4 backdrop-blur" style={{ paddingTop: 'var(--safe-top)', height: 'calc(56px + var(--safe-top))' }}>
      <BackButton />
      <h1 className="min-w-0 flex-1 truncate text-[20px] font-semibold">{title}</h1>
      {right}
    </header>
  );
}
