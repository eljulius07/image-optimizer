import { Info } from 'lucide-react';
import { useAppStore } from '../../../stores/appStore';
import { QUALITY_PRESETS } from '../../../../../shared/constants';
import { cn } from '../../../utils/cn';

export function QualitySelector() {
  const quality = useAppStore((s) => s.config.quality);
  const setConfig = useAppStore((s) => s.setConfig);

  return (
    <section>
      <label className="label">
        Calidad <span className="text-slate-400">({quality})</span>
      </label>
      <input
        type="range"
        min={1}
        max={100}
        value={quality}
        onChange={(e) => setConfig({ quality: Number(e.target.value) })}
        className="w-full accent-brand-500"
      />
      <div className="grid grid-cols-4 gap-1.5 mt-2">
        {QUALITY_PRESETS.map((q) => {
          const active = quality === q.value;
          return (
            <button
              key={q.id}
              onClick={() => setConfig({ quality: q.value })}
              title={q.description}
              className={cn(
                'px-2 py-1.5 rounded-md text-xs font-medium border transition-colors',
                active
                  ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300',
              )}
            >
              {q.label}
              <span className="block text-[10px] text-slate-400">{q.value}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex items-start gap-1.5 text-xs text-slate-500 dark:text-slate-400">
        <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
        <span>
          Un valor de 80-85 es óptimo para web. La diferencia con 100 es imperceptible para el
          ojo humano, pero el ahorro es significativo.
        </span>
      </div>
    </section>
  );
}
