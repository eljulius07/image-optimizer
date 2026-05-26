import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useAppStore } from '../../../stores/appStore';
import { CheckboxRow } from './CheckboxRow';

interface AdvancedOptionsProps {
  showOutputOptions: boolean;
}

export function AdvancedOptions({ showOutputOptions }: AdvancedOptionsProps) {
  const config = useAppStore((s) => s.config);
  const setConfig = useAppStore((s) => s.setConfig);
  const [open, setOpen] = useState(false);

  return (
    <section>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300"
      >
        {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        Opciones avanzadas
      </button>

      {open && (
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
  );
}
