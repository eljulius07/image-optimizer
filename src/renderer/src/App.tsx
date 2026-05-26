import { useEffect } from 'react';
import { Sidebar } from './components/Layout/Sidebar';
import { Header } from './components/Layout/Header';
import { HomeView } from './views/HomeView';
import { BatchView } from './views/BatchView';
import { SingleView } from './views/SingleView';
import { ProfilesView } from './views/ProfilesView';
import { HistoryView } from './views/HistoryView';
import { SettingsView } from './views/SettingsView';
import { ReportView } from './views/ReportView';
import { useAppStore } from './stores/appStore';

export default function App() {
  const currentView = useAppStore((s) => s.currentView);
  const setView = useAppStore((s) => s.setView);
  const setProfiles = useAppStore((s) => s.setProfiles);
  const setHistory = useAppStore((s) => s.setHistory);
  const setTheme = useAppStore((s) => s.setTheme);
  const theme = useAppStore((s) => s.theme);

  useEffect(() => {
    (async () => {
      const [profiles, history, settings] = await Promise.all([
        window.api.listProfiles(),
        window.api.listHistory(),
        window.api.getSettings(),
      ]);
      setProfiles(profiles);
      setHistory(history);
      setTheme(settings.theme ?? 'system');
    })();
  }, [setProfiles, setHistory, setTheme]);

  useEffect(() => {
    const apply = () => {
      const isDark =
        theme === 'dark' ||
        (theme === 'system' &&
          window.matchMedia('(prefers-color-scheme: dark)').matches);
      document.documentElement.classList.toggle('dark', isDark);
    };
    apply();
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);

  useEffect(() => {
    const off = window.api.onMenu((action) => {
      if (action === 'open-folder') setView('batch');
      if (action === 'single-mode') setView('single');
    });
    return off;
  }, [setView]);

  // Global keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        setView('batch');
      } else if (mod && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        setView('single');
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [setView]);

  return (
    <div className="flex h-full w-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto scroll-area animate-fade-in">
          {currentView === 'home' && <HomeView />}
          {currentView === 'batch' && <BatchView />}
          {currentView === 'single' && <SingleView />}
          {currentView === 'profiles' && <ProfilesView />}
          {currentView === 'history' && <HistoryView />}
          {currentView === 'settings' && <SettingsView />}
          {currentView === 'report' && <ReportView />}
        </main>
      </div>
    </div>
  );
}
