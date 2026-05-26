import { X } from 'lucide-react';
import type { OptimizationProgress } from '../../../../shared/types';
import { ProgressBar } from '../Shared/ProgressBar';
import { formatDuration } from '../../utils/format';

interface BatchProgressProps {
  progress: OptimizationProgress | null;
  total: number;
  onCancel: () => void;
}

export function BatchProgress({ progress, total, onCancel }: BatchProgressProps) {
  const current = progress?.current ?? 0;
  const percent = progress?.percentComplete ?? 0;
  const fileName = progress?.currentFileName ?? '';
  const eta = progress?.estimatedRemainingMs ?? 0;
  const ips = progress?.imagesPerSecond ?? 0;

  return (
    <div className="card p-6 animate-fade-in">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h3 className="text-base font-semibold">Optimizando imágenes...</h3>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Procesando {current} de {total} imágenes
            {fileName && ` · ${fileName}`}
          </div>
        </div>
        <button onClick={onCancel} className="btn-secondary text-sm">
          <X className="h-4 w-4" />
          Cancelar
        </button>
      </div>

      <ProgressBar value={percent} showPercent label={undefined} />

      <div className="mt-4 grid grid-cols-3 gap-3 text-center text-xs">
        <Stat label="Velocidad" value={`${ips.toFixed(1)} img/s`} />
        <Stat label="Tiempo restante" value={formatDuration(eta)} />
        <Stat label="Progreso" value={`${percent.toFixed(1)}%`} />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-slate-50 dark:bg-slate-800 px-2 py-2">
      <div className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-medium">
        {label}
      </div>
      <div className="text-sm font-semibold tabular-nums mt-0.5">{value}</div>
    </div>
  );
}
