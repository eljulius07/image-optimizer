import {
  Home,
  Layers,
  Image as ImageIcon,
  BookMarked,
  History,
  Settings,
  Github,
} from 'lucide-react';
import { useAppStore, type ViewKey } from '../../stores/appStore';
import { cn } from '../../utils/cn';

const isMac = window.api.platform === 'darwin';
const REPO_URL = 'https://github.com/eljulius07/image-optimizer';
const GITHUB_USER_URL = 'https://github.com/eljulius07';

interface NavItem {
  key: ViewKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { key: 'home', label: 'Inicio', icon: Home },
  { key: 'batch', label: 'Modo Lote', icon: Layers },
  { key: 'single', label: 'Modo Individual', icon: ImageIcon },
  { key: 'profiles', label: 'Perfiles', icon: BookMarked },
  { key: 'history', label: 'Historial', icon: History },
  { key: 'settings', label: 'Configuración', icon: Settings },
];

export function Sidebar() {
  const currentView = useAppStore((s) => s.currentView);
  const setView = useAppStore((s) => s.setView);

  return (
    <aside className="flex w-60 flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <div
        className={cn(
          'titlebar-drag flex items-center gap-3 px-5',
          isMac ? 'h-[5.25rem] pt-7' : 'h-14',
        )}
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-white font-bold">
          I
        </div>
        <div className="leading-tight">
          <div className="text-sm font-semibold">Image Optimizer</div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wide">
            Pro
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-2 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            currentView === item.key ||
            (item.key === 'batch' && currentView === 'report');
          return (
            <button
              key={item.key}
              onClick={() => setView(item.key)}
              className={cn(
                'titlebar-no-drag flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                active
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800',
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => window.api.openExternal(GITHUB_USER_URL)}
            className="text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 truncate"
            title="Ver perfil en GitHub"
          >
            @eljulius07
          </button>
          <button
            onClick={() => window.api.openExternal(REPO_URL)}
            title="Ver repositorio en GitHub"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors shrink-0"
          >
            <Github className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
