import { sync } from '../../data/api';

/** Slowly drifting wall of programme posters. `soft` keeps posters bright (onboarding card). */
export function PosterBackdrop({ soft = false }: { soft?: boolean }) {
  const posters = sync.sections.flatMap((s) => s.items.slice(0, 3));
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 select-none overflow-hidden">
      <div className="absolute -inset-[22%] flex -rotate-6 flex-col justify-center gap-3.5">
        {[0, 1, 2, 3, 4].map((row) => {
          const tiles = posters.slice(row * 6, row * 6 + 6);
          return (
            <div key={row} className={`flex w-max gap-3.5 ${row % 2 ? 'auth-drift-right' : 'auth-drift-left'}`}>
              {[...tiles, ...tiles].map((p, i) => <img key={i} src={p.image} alt="" className={`aspect-[16/10] w-[220px] shrink-0 rounded-md border border-white/10 object-cover ${soft ? '' : 'brightness-[0.84]'}`} />)}
            </div>
          );
        })}
      </div>
      {soft ? (
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(19,16,21,0.1)_0%,rgba(19,16,21,0.2)_45%,rgba(19,16,21,0.95)_100%)]" />
      ) : (
        <>
          <div className="absolute inset-0 bg-ink/40" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(19,16,21,0.18)_0%,rgba(19,16,21,0.82)_68%,rgba(19,16,21,0.96)_100%)]" />
        </>
      )}
    </div>
  );
}
