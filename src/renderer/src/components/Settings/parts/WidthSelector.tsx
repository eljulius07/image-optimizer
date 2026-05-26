import { useAppStore } from '../../../stores/appStore';
import { WIDTH_PRESETS } from '../../../../../shared/constants';
import { cn } from '../../../utils/cn';

export function WidthSelector() {
  const maxWidth = useAppStore((s) => s.config.maxWidth);
  const setConfig = useAppStore((s) => s.setConfig);

  const selectedPresetId =
    WIDTH_PRESETS.find((p) => p.value === maxWidth)?.id ??
    (maxWidth === null ? 'none' : 'custom');

  return (
    <section>
      <label className="label">Ancho máximo</label>
      <div className="grid grid-cols-2 gap-2">
        {WIDTH_PRESETS.map((p) => {
          const active = selectedPresetId === p.id;
          return (
            <button
              key={p.id}
              onClick={() => setConfig({ maxWidth: p.value })}
              className={cn(
                'px-3 py-2 rounded-lg border text-left transition-colors',
                active
                  ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20'
                  : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600',
              )}
            >
              <div className="text-sm font-medium">
                {p.label}{' '}
                <span className="text-slate-500 dark:text-slate-400 font-normal">
                  {p.value ? `${p.value}px` : ''}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {p.description}
              </div>
            </button>
          );
        })}
        <div
          className={cn(
            'col-span-2 px-3 py-2 rounded-lg border',
            selectedPresetId === 'custom'
              ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20'
              : 'border-slate-200 dark:border-slate-700',
          )}
        >
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium shrink-0">Personalizado:</span>
            <input
              type="number"
              min={50}
              max={10000}
              placeholder="px"
              value={selectedPresetId === 'custom' && maxWidth ? maxWidth : ''}
              onChange={(e) => {
                const v = e.target.value === '' ? null : Number(e.target.value);
                setConfig({ maxWidth: v && v > 0 ? v : null });
              }}
              className="input py-1 text-sm"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
