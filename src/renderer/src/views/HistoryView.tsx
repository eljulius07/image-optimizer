import { useMemo } from 'react';
import { Trash2, History as HistoryIcon, FileText } from 'lucide-react';
import { useAppStore } from '../stores/appStore';
import { formatBytes, formatPercent, formatDuration } from '../utils/format';

export function HistoryView() {
  const history = useAppStore((s) => s.history);
  const setHistory = useAppStore((s) => s.setHistory);
  const setView = useAppStore((s) => s.setView);
  const setBatch = useAppStore((s) => s.setBatch);

  const totals = useMemo(() => {
    return history.reduce(
      (acc, h) => {
        acc.images += h.summary.successCount;
        acc.savings += h.summary.totalSavings;
        return acc;
      },
      { images: 0, savings: 0 },
    );
  }, [history]);

  const clear = async () => {
    await window.api.clearHistory();
    setHistory([]);
  };

  return (
    <div className="px-8 py-6 space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Historial de optimizaciones</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Las últimas 50 sesiones quedan guardadas localmente.
          </p>
        </div>
        {history.length > 0 && (
          <button onClick={clear} className="btn-secondary text-sm">
            <Trash2 className="h-4 w-4" />
            Limpiar historial
          </button>
        )}
      </header>

      {history.length > 0 && (
        <div className="card p-4 flex items-center gap-4">
          <HistoryIcon className="h-6 w-6 text-brand-500" />
          <div className="text-sm">
            Has optimizado{' '}
            <span className="font-semibold tabular-nums">{totals.images}</span> imágenes
            con un ahorro acumulado de{' '}
            <span className="font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
              {formatBytes(totals.savings)}
            </span>
            .
          </div>
        </div>
      )}

      {history.length === 0 ? (
        <div className="card p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          Aún no has optimizado ninguna carpeta.
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((h, i) => (
            <div key={`${h.timestamp}-${i}`} className="card p-4">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="min-w-0">
                  <div className="font-semibold text-sm">
                    {new Date(h.timestamp).toLocaleString('es-ES')}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {h.summary.successCount} de {h.summary.totalImages} imágenes ·{' '}
                    {h.config.outputFormat === 'original' ? 'formato original' : h.config.outputFormat} ·{' '}
                    {h.config.maxWidth ? `${h.config.maxWidth}px máx.` : 'sin resize'} · calidad{' '}
                    {h.config.quality}
                  </div>
                </div>
                <div className="flex items-center gap-3 text-xs flex-wrap">
                  <span className="text-slate-500 dark:text-slate-400">
                    {formatBytes(h.summary.totalOriginalSize)} →{' '}
                    {formatBytes(h.summary.totalOptimizedSize)}
                  </span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    -{formatBytes(h.summary.totalSavings)} ({formatPercent(h.summary.totalSavingsPercent)})
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {formatDuration(h.summary.processingTimeMs)}
                  </span>
                  <button
                    onClick={() => {
                      setBatch({ report: h, images: [], folderPath: null });
                      setView('report');
                    }}
                    className="btn-secondary text-xs py-1"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Ver
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
