import { useRef, useState, useCallback } from 'react';
import { formatBytes } from '../../utils/format';
import { cn } from '../../utils/cn';

interface BeforeAfterSliderProps {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
  beforeSize?: number;
  afterSize?: number;
  className?: string;
}

export function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  beforeLabel = 'Original',
  afterLabel = 'Optimizada',
  beforeSize,
  afterSize,
  className,
}: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const updateFromClientX = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const pct = Math.min(100, Math.max(0, (x / rect.width) * 100));
    setPosition(pct);
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    dragging.current = true;
    updateFromClientX(e.clientX);
    const onMove = (m: MouseEvent) => {
      if (dragging.current) updateFromClientX(m.clientX);
    };
    const onUp = () => {
      dragging.current = false;
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800 cursor-ew-resize select-none',
        className,
      )}
      style={{ aspectRatio: '16/10' }}
      onMouseDown={handleMouseDown}
    >
      <img
        src={beforeSrc}
        alt={beforeLabel}
        className="absolute inset-0 h-full w-full object-contain pointer-events-none"
        draggable={false}
      />
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ clipPath: `inset(0 0 0 ${position}%)` }}
      >
        <img
          src={afterSrc}
          alt={afterLabel}
          className="h-full w-full object-contain"
          draggable={false}
        />
      </div>

      <div
        className="absolute top-0 bottom-0 w-0.5 bg-white shadow-lg pointer-events-none"
        style={{ left: `${position}%` }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white shadow-lg flex items-center justify-center">
          <span className="text-slate-700 text-xs font-bold">↔</span>
        </div>
      </div>

      <div className="absolute top-3 left-3 px-2 py-1 rounded-md bg-black/60 text-white text-xs font-medium">
        {beforeLabel}
        {beforeSize !== undefined && (
          <span className="ml-2 text-slate-300">{formatBytes(beforeSize)}</span>
        )}
      </div>
      <div className="absolute top-3 right-3 px-2 py-1 rounded-md bg-black/60 text-white text-xs font-medium">
        {afterLabel}
        {afterSize !== undefined && (
          <span className="ml-2 text-emerald-300">{formatBytes(afterSize)}</span>
        )}
      </div>
    </div>
  );
}
