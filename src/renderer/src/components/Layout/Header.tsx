import { Moon, Sun, Monitor } from 'lucide-react';
import { useAppStore } from '../../stores/appStore';
import { cn } from '../../utils/cn';

const isMac = window.api.platform === 'darwin';

const TITLES: Record<string, string> = {
  home: 'Inicio',
  batch: 'Modo Lote — Optimización por Carpeta',
  single: 'Modo Individual — Drag & Drop',
  profiles: 'Perfiles de Optimización',
  history: 'Historial de Optimizaciones',
  settings: 'Configuración',
  report: 'Reporte de Optimización',
};

export function Header() {
  const currentView = useAppStore((s) => s.currentView);
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);

  const updateTheme = async (next: 'light' | 'dark' | 'system') => {
    setTheme(next);
    await window.api.setSettings({ theme: next });
  };

  return (
    <header
      className={cn(
        'titlebar-drag flex items-center justify-between px-6 border-b border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 backdrop-blur',
        isMac ? 'h-[5.25rem] pt-7' : 'h-14',
      )}
    >
      <h1 className="text-base font-semibold tracking-tight">
        {TITLES[currentView] ?? 'Image Optimizer Pro'}
      </h1>
      <div className="titlebar-no-drag flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 p-1">
        {(
          [
            { id: 'light' as const, icon: Sun, label: 'Claro' },
            { id: 'system' as const, icon: Monitor, label: 'Sistema' },
            { id: 'dark' as const, icon: Moon, label: 'Oscuro' },
          ]
        ).map((opt) => {
          const Icon = opt.icon;
          return (
            <button
              key={opt.id}
              onClick={() => updateTheme(opt.id)}
              title={opt.label}
              className={cn(
                'flex h-7 w-7 items-center justify-center rounded-md transition-colors',
                theme === opt.id
                  ? 'bg-brand-100 text-brand-700 dark:bg-brand-900/50 dark:text-brand-300'
                  : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800',
              )}
            >
              <Icon className="h-3.5 w-3.5" />
            </button>
          );
        })}
      </div>
    </header>
  );
}
