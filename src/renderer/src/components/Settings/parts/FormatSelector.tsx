import { AlertTriangle } from 'lucide-react';
import { useAppStore } from '../../../stores/appStore';
import { FORMAT_OPTIONS } from '../../../../../shared/constants';
import { cn } from '../../../utils/cn';

interface FormatSelectorProps {
  hasAlphaWarning?: boolean;
}

export function FormatSelector({ hasAlphaWarning = false }: FormatSelectorProps) {
  const outputFormat = useAppStore((s) => s.config.outputFormat);
  const setConfig = useAppStore((s) => s.setConfig);

  return (
    <section>
      <label className="label">Formato de salida</label>
      <div className="space-y-2">
        {FORMAT_OPTIONS.map((fmt) => {
          const active = outputFormat === fmt.id;
          const willLoseAlpha = hasAlphaWarning && fmt.id === 'jpeg';
          return (
            <button
              key={fmt.id}
              onClick={() => setConfig({ outputFormat: fmt.id })}
              className={cn(
                'w-full text-left px-3 py-2.5 rounded-lg border transition-colors',
                active
                  ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20'
                  : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600',
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-medium">{fmt.label}</div>
                <span className="text-[10px] uppercase font-semibold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-900/40 px-2 py-0.5 rounded-full">
                  {fmt.badge}
                </span>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {fmt.description}
              </div>
              {willLoseAlpha && active && (
                <div className="mt-2 flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Esta imagen tiene transparencia que se perderá al convertir a JPEG.
                </div>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
