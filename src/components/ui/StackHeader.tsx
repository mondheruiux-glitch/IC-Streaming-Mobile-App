import { ChevronLeft } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

export function useGoBack() {
  const nav = useNavigate();
  const loc = useLocation();
  return () => (loc.key !== 'default' ? nav(-1) : nav('/', { replace: true }));
}

export function BackButton({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  const back = useGoBack();
  return (
    <button
      type="button"
      onClick={back}
      style={style}
      aria-label="Back"
      className={`pressable flex h-11 w-11 items-center justify-center rounded-full bg-black/45 backdrop-blur ${className}`}
    >
      <ChevronLeft size={24} />
    </button>
  );
}
