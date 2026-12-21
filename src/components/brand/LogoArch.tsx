/** The yellow mihrab arch from the Islam Channel logo, as a standalone icon. */
export function LogoArch({ className = 'h-5 w-auto' }: { className?: string }) {
  return (
    <svg viewBox="0 0 359 473" className={className} aria-hidden="true">
      <path
        d="M20.5 452.5 V185 C20.5 100 80 40 180 18 C280 40 338.5 100 338.5 185 V452.5 Z"
        fill="none"
        stroke="#ffcc05"
        strokeWidth="41"
        strokeLinejoin="miter"
      />
    </svg>
  );
}
