import { Keyboard, Cpu, Info, Sun, Moon, Monitor } from 'lucide-react';
import { useAppStore } from '../stores/appStore';
import { cn } from '../utils/cn';
import { MAX_CONCURRENT_OPTIMIZATIONS } from '../../../shared/constants';

export function SettingsView() {
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);

  const updateTheme = async (next: 'light' | 'dark' | 'system') => {
    setTheme(next);
    await window.api.setSettings({ theme: next });
  };

  return (
    <div className="max-w-3xl mx-auto px-8 py-6 space-y-6">
      <header>
        <h2 className="text-xl font-bold">Configuración</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Preferencias generales de la aplicación.
        </p>
      </header>

      <div className="card p-5 space-y-4">
        <h3 className="text-sm font-semibold">Apariencia</h3>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: 'light' as const, label: 'Claro', icon: Sun },
              { id: 'system' as const, label: 'Sistema', icon: Monitor },
              { id: 'dark' as const, label: 'Oscuro', icon: Moon },
            ]
          ).map((opt) => {
            const Icon = opt.icon;
            const active = theme === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => updateTheme(opt.id)}
                className={cn(
                  'flex flex-col items-center gap-2 py-4 rounded-lg border transition-colors',
                  active
                    ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300',
                )}
              >
                <Icon className="h-5 w-5" />
                <div className="text-sm font-medium">{opt.label}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="card p-5">
        <h3 className="text-sm font-semibold flex items-center gap-2 mb-3">
          <Cpu className="h-4 w-4" />
          Rendimiento
        </h3>
        <div className="text-sm text-slate-600 dark:text-slate-400 space-y-2">
          <div>
            Concurrencia máxima:{' '}
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {MAX_CONCURRENT_OPTIMIZATIONS}
            </span>{' '}
            optimizaciones simultáneas.
          </div>
          <div>
            Las imágenes se procesan de forma nativa con{' '}
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
              }}
              className="text-brand-600 hover:underline"
            >
              Sharp
            </a>{' '}
            (libvips), aprovechando todos los núcleos disponibles del CPU.
          </div>
        </div>
      </div>

      <div className="card p-5">
        <h3 className="text-sm font-semibold flex items-center gap-2 mb-3">
          <Keyboard className="h-4 w-4" />
          Atajos de teclado
        </h3>
        <ul className="space-y-1.5 text-sm">
          <Shortcut keys={['Cmd/Ctrl', 'O']} label="Abrir carpeta para modo lote" />
          <Shortcut keys={['Cmd/Ctrl', 'D']} label="Ir al modo individual" />
          <Shortcut keys={['Esc']} label="Cancelar diálogo abierto" />
        </ul>
      </div>

      <div className="card p-5">
        <h3 className="text-sm font-semibold flex items-center gap-2 mb-3">
          <Info className="h-4 w-4" />
          Acerca de
        </h3>
        <div className="text-sm text-slate-600 dark:text-slate-400 space-y-1">
          <div>
            <span className="font-medium">Image Optimizer Pro</span> v1.0.0
          </div>
          <div>
            Aplicación 100% local. Tus imágenes nunca se envían a internet.
          </div>
          <div className="text-xs text-slate-400 mt-2">
            Construido con Electron · React · TypeScript · Tailwind · Sharp
          </div>
        </div>
      </div>
    </div>
  );
}

function Shortcut({ keys, label }: { keys: string[]; label: string }) {
  return (
    <li className="flex items-center justify-between text-sm">
      <span className="text-slate-600 dark:text-slate-400">{label}</span>
      <span className="flex items-center gap-1">
        {keys.map((k, i) => (
          <span key={i} className="inline-flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-[11px] font-mono">
              {k}
            </kbd>
            {i < keys.length - 1 && <span className="text-slate-400">+</span>}
          </span>
        ))}
      </span>
    </li>
  );
}
