import { cn } from '../../utils/cn';

const PALETTE: Record<string, string> = {
  jpg: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  jpeg: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  png: 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300',
  webp: 'bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-300',
  avif: 'bg-pink-100 text-pink-800 dark:bg-pink-900/40 dark:text-pink-300',
  gif: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  svg: 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300',
  tiff: 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200',
  bmp: 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200',
};

export function FormatBadge({ format, className }: { format: string; className?: string }) {
  const key = format.toLowerCase();
  const palette =
    PALETTE[key] ?? 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200';
  return (
    <span className={cn('badge uppercase tracking-wide', palette, className)}>
      {key}
    </span>
  );
}
