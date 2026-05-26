import { cn } from '../../utils/cn';

interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  showPercent?: boolean;
  className?: string;
  variant?: 'default' | 'success' | 'warning';
}

export function ProgressBar({
  value,
  max = 100,
  label,
  showPercent = true,
  className,
  variant = 'default',
}: ProgressBarProps) {
  const percent = Math.min(100, Math.max(0, (value / max) * 100));

  const fillColor =
    variant === 'success'
      ? 'from-green-400 to-green-600'
      : variant === 'warning'
        ? 'from-amber-400 to-amber-600'
        : 'from-brand-400 to-brand-600';

  return (
    <div className={cn('w-full', className)}>
      {(label || showPercent) && (
        <div className="flex items-center justify-between mb-1.5 text-xs text-slate-600 dark:text-slate-400">
          {label && <span>{label}</span>}
          {showPercent && <span className="tabular-nums">{percent.toFixed(1)}%</span>}
        </div>
      )}
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
        <div
          className={cn(
            'h-full rounded-full bg-gradient-to-r transition-[width] duration-200',
            fillColor,
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
