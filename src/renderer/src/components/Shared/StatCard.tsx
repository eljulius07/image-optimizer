import { cn } from '../../utils/cn';

interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  variant?: 'default' | 'success' | 'warning' | 'danger';
  icon?: React.ReactNode;
}

export function StatCard({ label, value, hint, variant = 'default', icon }: StatCardProps) {
  const tint =
    variant === 'success'
      ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-900/20'
      : variant === 'warning'
        ? 'border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-900/20'
        : variant === 'danger'
          ? 'border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-900/20'
          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800';

  const valueColor =
    variant === 'success'
      ? 'text-emerald-700 dark:text-emerald-300'
      : variant === 'warning'
        ? 'text-amber-700 dark:text-amber-300'
        : variant === 'danger'
          ? 'text-red-700 dark:text-red-300'
          : 'text-slate-900 dark:text-slate-100';

  return (
    <div className={cn('rounded-xl border p-4', tint)}>
      <div className="flex items-start justify-between gap-3">
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
          {label}
        </div>
        {icon && <div className="text-slate-400">{icon}</div>}
      </div>
      <div className={cn('mt-2 text-2xl font-bold tabular-nums', valueColor)}>{value}</div>
      {hint && (
        <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</div>
      )}
    </div>
  );
}
