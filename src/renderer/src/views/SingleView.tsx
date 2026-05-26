import { useEffect, useMemo, useState } from 'react';
import { RotateCw, Save, Eye, FileImage } from 'lucide-react';
import { DropZone } from '../components/SingleMode/DropZone';
import { OptimizationSettings } from '../components/Settings/OptimizationSettings';
import { BeforeAfterSlider } from '../components/Shared/BeforeAfterSlider';
import { FormatBadge } from '../components/Shared/FormatBadge';
import { useAppStore } from '../stores/appStore';
import { formatBytes, formatDimensions, formatPercent } from '../utils/format';
import { cn } from '../utils/cn';

interface LoadedImage {
  path: string;
  name: string;
  format: string;
  width: number;
  height: number;
  sizeBytes: number;
  hasAlpha: boolean;
  previewDataUrl: string | null;
}

interface PreviewResult {
  dataUrl: string;
  sizeBytes: number;
  width: number;
  height: number;
  format: string;
}

export function SingleView() {
  const config = useAppStore((s) => s.config);

  const [image, setImage] = useState<LoadedImage | null>(null);
  const [loading, setLoading] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [preview, setPreview] = useState<PreviewResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedPath, setSavedPath] = useState<string | null>(null);

  const loadFromPath = async (path: string) => {
    setLoading(true);
    setSavedPath(null);
    setPreview(null);
    try {
      const [previewUrl, info] = await Promise.all([
        window.api.getPreview(path),
        window.api.getImageInfo(path),
      ]);
      if (!info) {
        setImage(null);
        return;
      }
      setImage({
        path,
        name: info.name,
        format: info.format,
        width: info.width,
        height: info.height,
        sizeBytes: info.sizeBytes,
        hasAlpha: info.hasAlpha,
        previewDataUrl: previewUrl,
      });
    } finally {
      setLoading(false);
    }
  };

  // Re-generate preview whenever config changes after first preview
  useEffect(() => {
    if (!image) return;
    setPreview(null);
  }, [config, image]);

  const generatePreview = async () => {
    if (!image) return;
    setPreviewing(true);
    try {
      const result = await window.api.optimizePreview(image.path, config);
      setPreview(result);
    } finally {
      setPreviewing(false);
    }
  };

  const saveOptimized = async () => {
    if (!image) return;
    const ext =
      config.outputFormat === 'webp'
        ? '.webp'
        : config.outputFormat === 'avif'
          ? '.avif'
          : config.outputFormat === 'png'
            ? '.png'
            : config.outputFormat === 'jpeg'
              ? '.jpg'
              : `.${image.format}`;
    const base = image.name.replace(/\.[^.]+$/, '');
    const suggested = `${base}${config.fileSuffix || '_optimized'}${ext}`;
    const target = await window.api.saveFile(suggested);
    if (!target) return;
    setSaving(true);
    try {
      const result = await window.api.optimizeSingle({
        inputPath: image.path,
        outputPath: target,
        config,
      });
      if (result.status === 'success') {
        setSavedPath(result.outputPath);
        setPreview({
          dataUrl: preview?.dataUrl ?? '',
          sizeBytes: result.outputSizeBytes,
          width: result.outputWidth,
          height: result.outputHeight,
          format: result.outputFormat,
        });
      }
    } finally {
      setSaving(false);
    }
  };

  const willLoseAlpha = useMemo(() => {
    if (!image) return false;
    if (!image.hasAlpha) return false;
    return config.outputFormat === 'jpeg';
  }, [image, config.outputFormat]);

  if (!image && !loading) {
    return (
      <div className="mx-auto max-w-3xl px-8 py-10">
        <DropZone onFileSelected={loadFromPath} />
      </div>
    );
  }

  if (loading || !image) {
    return (
      <div className="mx-auto max-w-3xl px-8 py-10">
        <div className="card p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          <div className="inline-block h-6 w-6 rounded-full border-2 border-slate-300 border-t-brand-500 animate-spin mb-3" />
          <div>Cargando imagen...</div>
        </div>
      </div>
    );
  }

  const savings = preview ? image.sizeBytes - preview.sizeBytes : 0;
  const savingsPct = preview && image.sizeBytes > 0 ? (savings / image.sizeBytes) * 100 : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 px-8 py-6">
      <div className="space-y-4 min-w-0">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-3 min-w-0">
            <FileImage className="h-5 w-5 text-brand-600 shrink-0" />
            <div className="min-w-0">
              <div className="text-sm font-medium truncate" title={image.name}>
                {image.name}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {image.path}
              </div>
            </div>
          </div>
          <button
            onClick={() => {
              setImage(null);
              setPreview(null);
              setSavedPath(null);
            }}
            className="btn-secondary text-sm"
          >
            <RotateCw className="h-3.5 w-3.5" />
            Otra imagen
          </button>
        </div>

        {/* Comparison */}
        {preview && image.previewDataUrl ? (
          <BeforeAfterSlider
            beforeSrc={image.previewDataUrl}
            afterSrc={preview.dataUrl}
            beforeSize={image.sizeBytes}
            afterSize={preview.sizeBytes}
          />
        ) : (
          <div className="card p-2 overflow-hidden bg-slate-100 dark:bg-slate-800">
            {image.previewDataUrl ? (
              <img
                src={image.previewDataUrl}
                alt={image.name}
                className="w-full h-auto max-h-[60vh] object-contain rounded-lg"
              />
            ) : (
              <div className="h-64 flex items-center justify-center text-slate-400">
                Sin vista previa
              </div>
            )}
          </div>
        )}

        {/* Metadata grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <InfoCell label="Formato original" value={<FormatBadge format={image.format} />} />
          <InfoCell label="Dimensiones" value={formatDimensions(image.width, image.height)} />
          <InfoCell label="Peso original" value={formatBytes(image.sizeBytes)} />
          {preview && (
            <InfoCell
              label="Peso optimizado"
              value={
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                  {formatBytes(preview.sizeBytes)}
                </span>
              }
            />
          )}
          {preview && (
            <InfoCell
              label="Formato nuevo"
              value={<FormatBadge format={preview.format} />}
            />
          )}
          {preview && (
            <InfoCell
              label="Dimensiones nuevas"
              value={formatDimensions(preview.width, preview.height)}
            />
          )}
          {preview && (
            <InfoCell
              label="Ahorro"
              value={
                <span
                  className={cn(
                    'font-semibold',
                    savings >= 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-amber-600 dark:text-amber-400',
                  )}
                >
                  {formatBytes(savings)} ({formatPercent(savingsPct)})
                </span>
              }
            />
          )}
        </div>

        {savedPath && (
          <div className="card border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-900/20 p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-medium text-emerald-800 dark:text-emerald-200">
                Imagen guardada correctamente.
              </div>
              <div className="text-xs text-emerald-700 dark:text-emerald-300 truncate">
                {savedPath}
              </div>
            </div>
            <button
              onClick={() => window.api.showInFolder(savedPath)}
              className="btn-secondary text-sm shrink-0"
            >
              Abrir ubicación
            </button>
          </div>
        )}
      </div>

      <aside className="space-y-4 min-w-0">
        <div className="card p-5">
          <h3 className="text-base font-semibold mb-4">Configuración</h3>
          <OptimizationSettings showOutputOptions={false} hasAlphaWarning={willLoseAlpha} />
        </div>

        <div className="grid grid-cols-1 gap-2">
          <button
            onClick={generatePreview}
            disabled={previewing}
            className="btn-secondary"
          >
            <Eye className="h-4 w-4" />
            {previewing ? 'Generando...' : 'Previsualizar resultado'}
          </button>
          <button onClick={saveOptimized} disabled={saving} className="btn-primary">
            <Save className="h-4 w-4" />
            {saving ? 'Guardando...' : 'Guardar imagen optimizada'}
          </button>
        </div>
      </aside>
    </div>
  );
}

function InfoCell({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="card p-3">
      <div className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-medium tracking-wide">
        {label}
      </div>
      <div className="text-sm mt-1">{value}</div>
    </div>
  );
}
