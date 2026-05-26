import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, FolderOpen, RotateCw, Rocket } from 'lucide-react';
import { useAppStore } from '../stores/appStore';
import { FolderSelector } from '../components/BatchMode/FolderSelector';
import { ImageGrid } from '../components/BatchMode/ImageGrid';
import { OptimizationSettings } from '../components/Settings/OptimizationSettings';
import { BatchProgress } from '../components/BatchMode/BatchProgress';
import { formatBytes } from '../utils/format';

export function BatchView() {
  const batch = useAppStore((s) => s.batch);
  const setBatch = useAppStore((s) => s.setBatch);
  const resetBatch = useAppStore((s) => s.resetBatch);
  const config = useAppStore((s) => s.config);
  const setView = useAppStore((s) => s.setView);
  const setHistory = useAppStore((s) => s.setHistory);

  const [showGrid, setShowGrid] = useState(true);

  useEffect(() => {
    const off = window.api.onProgress((p) => setBatch({ progress: p }));
    return off;
  }, [setBatch]);

  const totalBytes = useMemo(
    () => batch.images.reduce((acc, i) => acc + i.sizeBytes, 0),
    [batch.images],
  );

  const startOptimization = async () => {
    if (!batch.images.length) return;
    setBatch({ optimizing: true, progress: null });
    try {
      const report = await window.api.optimizeBatch(batch.images, config);
      setBatch({ report, optimizing: false });
      const history = await window.api.listHistory();
      setHistory(history);
      setView('report');
    } catch (err) {
      console.error(err);
      setBatch({ optimizing: false });
    }
  };

  const cancel = async () => {
    await window.api.cancelOptimization();
  };

  if (!batch.folderPath || batch.scanning || batch.images.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-8 py-10 space-y-4">
        <FolderSelector />
        {batch.scanning && (
          <div className="card p-4 text-sm text-slate-600 dark:text-slate-400 flex items-center gap-3">
            <div className="h-4 w-4 rounded-full border-2 border-slate-300 border-t-brand-500 animate-spin" />
            Escaneando carpeta...
          </div>
        )}
        {!batch.scanning && batch.folderPath && batch.images.length === 0 && (
          <div className="card p-4 text-sm text-amber-600 dark:text-amber-400">
            No se encontraron imágenes soportadas en esta carpeta.
          </div>
        )}
      </div>
    );
  }

  if (batch.optimizing) {
    return (
      <div className="mx-auto max-w-3xl px-8 py-10">
        <BatchProgress
          progress={batch.progress}
          total={batch.images.length}
          onCancel={cancel}
        />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 px-8 py-6">
      {/* Left: image grid */}
      <div className="space-y-4 min-w-0">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Carpeta seleccionada</div>
            <div className="text-sm font-medium truncate max-w-xl" title={batch.folderPath}>
              {batch.folderPath}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={resetBatch} className="btn-secondary text-sm">
              <RotateCw className="h-3.5 w-3.5" />
              Otra carpeta
            </button>
            <button
              onClick={() => setShowGrid((v) => !v)}
              className="btn-ghost text-sm"
            >
              {showGrid ? 'Ocultar grid' : 'Mostrar grid'}
            </button>
          </div>
        </div>

        <div className="card p-4 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400">
            <FolderOpen className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <div className="text-sm">
              Se encontraron{' '}
              <span className="font-semibold">{batch.images.length}</span> imágenes
              <span className="text-slate-500 dark:text-slate-400">
                {' '}
                ({formatBytes(totalBytes)} total)
              </span>
            </div>
          </div>
        </div>

        {showGrid && <ImageGrid images={batch.images} />}
      </div>

      {/* Right: settings panel */}
      <aside className="space-y-4 min-w-0">
        <div className="card p-5">
          <h3 className="text-base font-semibold mb-4">Configuración de optimización</h3>
          <OptimizationSettings showOutputOptions />
        </div>

        <button
          onClick={startOptimization}
          className="btn-primary w-full text-base py-3 shadow-sm"
        >
          <Rocket className="h-4 w-4" />
          Optimizar {batch.images.length} imágenes
          <ArrowRight className="h-4 w-4" />
        </button>
      </aside>
    </div>
  );
}
