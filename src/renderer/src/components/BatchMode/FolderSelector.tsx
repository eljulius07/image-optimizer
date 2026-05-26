import { FolderOpen, FolderTree } from 'lucide-react';
import { useState } from 'react';
import { useAppStore } from '../../stores/appStore';

export function FolderSelector() {
  const setBatch = useAppStore((s) => s.setBatch);
  const config = useAppStore((s) => s.config);
  const setConfig = useAppStore((s) => s.setConfig);
  const [loading, setLoading] = useState(false);

  const pickFolder = async () => {
    setLoading(true);
    try {
      const folder = await window.api.selectFolder();
      if (!folder) return;
      setBatch({ folderPath: folder, scanning: true, images: [], report: null });
      setConfig({ outputDir: `${folder}/optimized` });
      const images = await window.api.scanFolder(folder, config.includeSubfolders);
      setBatch({ images, scanning: false });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card p-8 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-300 mb-4">
        <FolderTree className="h-7 w-7" />
      </div>
      <h3 className="text-lg font-semibold">Selecciona una carpeta con imágenes</h3>
      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-md mx-auto">
        Vamos a escanear todos los formatos soportados (JPG, PNG, WebP, AVIF, GIF, TIFF, BMP,
        SVG) y mostrarte un resumen antes de optimizar.
      </p>
      <button onClick={pickFolder} disabled={loading} className="btn-primary mt-5">
        <FolderOpen className="h-4 w-4" />
        {loading ? 'Abriendo...' : 'Elegir carpeta'}
      </button>
    </div>
  );
}
