import { useState } from 'react';
import { ChevronDown, ChevronUp, Info, AlertTriangle } from 'lucide-react';
import { useAppStore } from '../../stores/appStore';
import {
  FORMAT_OPTIONS,
  QUALITY_PRESETS,
  WIDTH_PRESETS,
} from '../../../../shared/constants';
import { cn } from '../../utils/cn';

interface OptimizationSettingsProps {
  /** If false, hides the file-output options (used for the Single mode preview panel) */
  showOutputOptions?: boolean;
  hasAlphaWarning?: boolean;
}

export function OptimizationSettings({
  showOutputOptions = true,
  hasAlphaWarning = false,
}: OptimizationSettingsProps) {
  const config = useAppStore((s) => s.config);
  const setConfig = useAppStore((s) => s.setConfig);
  const profiles = useAppStore((s) => s.profiles);
  const applyProfile = useAppStore((s) => s.applyProfile);
  const activeProfileId = useAppStore((s) => s.activeProfileId);

  const [advancedOpen, setAdvancedOpen] = useState(false);

  const selectedWidthPreset =
    WIDTH_PRESETS.find((p) => p.value === config.maxWidth)?.id ??
    (config.maxWidth === null ? 'none' : 'custom');

  return (
    <div className="space-y-6">
      {profiles.length > 0 && (
        <div>
          <label className="label">Cargar perfil</label>
          <select
            className="input"
            value={activeProfileId ?? ''}
            onChange={(e) => {
              const p = profiles.find((x) => x.id === e.target.value);
              if (p) applyProfile(p);
            }}
          >
            <option value="">Configuración personalizada</option>
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Output Format */}
      <section>
        <label className="label">Formato de salida</label>
        <div className="space-y-2">
          {FORMAT_OPTIONS.map((fmt) => {
            const active = config.outputFormat === fmt.id;
            const willLoseAlpha =
              hasAlphaWarning && (fmt.id === 'jpeg' || (fmt.id === 'original' && false));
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

      {/* Width Presets */}
      <section>
        <label className="label">Ancho máximo</label>
        <div className="grid grid-cols-2 gap-2">
          {WIDTH_PRESETS.map((p) => {
            const active = selectedWidthPreset === p.id;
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
              selectedWidthPreset === 'custom'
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
                value={
                  selectedWidthPreset === 'custom' && config.maxWidth ? config.maxWidth : ''
                }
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

      {/* Quality */}
      <section>
        <label className="label">
          Calidad{' '}
          <span className="text-slate-400">
            ({config.quality})
          </span>
        </label>
        <input
          type="range"
          min={1}
          max={100}
          value={config.quality}
          onChange={(e) => setConfig({ quality: Number(e.target.value) })}
          className="w-full accent-brand-500"
        />
        <div className="grid grid-cols-4 gap-1.5 mt-2">
          {QUALITY_PRESETS.map((q) => {
            const active = config.quality === q.value;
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

      {/* Advanced */}
      <section>
        <button
          onClick={() => setAdvancedOpen((v) => !v)}
          className="flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300"
        >
          {advancedOpen ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
          Opciones avanzadas
        </button>

        {advancedOpen && (
          <div className="mt-3 space-y-4 animate-fade-in">
            <CheckboxRow
              label="Eliminar metadatos EXIF"
              hint="Reduce peso y protege privacidad (GPS, datos de cámara)."
              checked={config.stripMetadata}
              onChange={(v) => setConfig({ stripMetadata: v })}
            />

            {showOutputOptions && (
              <>
                <CheckboxRow
                  label="Incluir subcarpetas"
                  hint="Escanear recursivamente la carpeta seleccionada."
                  checked={config.includeSubfolders}
                  onChange={(v) => setConfig({ includeSubfolders: v })}
                />
                <CheckboxRow
                  label="Preservar estructura de carpetas"
                  hint="Replicar la misma jerarquía en la salida."
                  checked={config.preserveFolderStructure}
                  onChange={(v) => setConfig({ preserveFolderStructure: v })}
                />

                <div>
                  <label className="label">Sufijo de archivo</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="ej: _optimized (vacío = sin sufijo)"
                    value={config.fileSuffix}
                    onChange={(e) => setConfig({ fileSuffix: e.target.value })}
                  />
                </div>
              </>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

function CheckboxRow({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-start gap-3 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 h-4 w-4 rounded border-slate-300 text-brand-500 focus:ring-brand-500"
      />
      <div>
        <div className="text-sm font-medium">{label}</div>
        {hint && (
          <div className="text-xs text-slate-500 dark:text-slate-400">{hint}</div>
        )}
      </div>
    </label>
  );
}
