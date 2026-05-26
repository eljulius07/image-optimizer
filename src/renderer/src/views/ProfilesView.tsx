import { useState } from 'react';
import { Plus, Trash2, BookMarked, Save } from 'lucide-react';
import { useAppStore } from '../stores/appStore';
import { OptimizationSettings } from '../components/Settings/OptimizationSettings';
import {
  DEFAULT_OPTIMIZATION_CONFIG,
  BUILTIN_PROFILES,
} from '../../../shared/constants';
import type { OptimizationProfile } from '../../../shared/types';
import { formatBytes } from '../utils/format';

export function ProfilesView() {
  const profiles = useAppStore((s) => s.profiles);
  const setProfiles = useAppStore((s) => s.setProfiles);
  const config = useAppStore((s) => s.config);
  const setConfig = useAppStore((s) => s.setConfig);

  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const builtInIds = new Set(BUILTIN_PROFILES.map((p) => p.id));

  const saveNew = async () => {
    if (!name.trim()) return;
    const profile: OptimizationProfile = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      description: description.trim() || 'Perfil personalizado',
      config: { ...config },
      createdAt: new Date().toISOString(),
    };
    const next = await window.api.saveProfile(profile);
    setProfiles(next);
    setName('');
    setDescription('');
    setCreating(false);
  };

  const remove = async (id: string) => {
    const next = await window.api.deleteProfile(id);
    setProfiles(next);
  };

  return (
    <div className="px-8 py-6 space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Perfiles de Optimización</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Guarda combinaciones de configuración para reutilizarlas rápidamente.
          </p>
        </div>
        <button
          onClick={() => setCreating((v) => !v)}
          className="btn-primary text-sm"
        >
          <Plus className="h-4 w-4" />
          {creating ? 'Cancelar' : 'Nuevo perfil'}
        </button>
      </header>

      {creating && (
        <div className="card p-5 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 animate-slide-up">
          <div>
            <h3 className="font-semibold mb-3">Configura tu perfil</h3>
            <OptimizationSettings />
          </div>
          <div className="space-y-3">
            <div>
              <label className="label">Nombre del perfil</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ej. Hero banners"
                className="input"
              />
            </div>
            <div>
              <label className="label">Descripción (opcional)</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="ej. WebP 1920px, calidad 88"
                rows={3}
                className="input"
              />
            </div>
            <button
              onClick={saveNew}
              disabled={!name.trim()}
              className="btn-primary w-full"
            >
              <Save className="h-4 w-4" />
              Guardar perfil
            </button>
            <button
              onClick={() => setConfig({ ...DEFAULT_OPTIMIZATION_CONFIG })}
              className="btn-ghost w-full text-xs"
            >
              Restablecer configuración
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {profiles.map((p) => {
          const isBuiltIn = builtInIds.has(p.id);
          return (
            <div key={p.id} className="card p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <BookMarked className="h-4 w-4 text-brand-500 shrink-0" />
                  <div className="font-semibold truncate">{p.name}</div>
                </div>
                {isBuiltIn ? (
                  <span className="badge bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-[10px]">
                    Preset
                  </span>
                ) : (
                  <button
                    onClick={() => remove(p.id)}
                    className="text-slate-400 hover:text-red-500 transition-colors"
                    title="Eliminar"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 mb-3">
                {p.description}
              </div>
              <div className="grid grid-cols-2 gap-1 text-[11px]">
                <Specs label="Formato" value={p.config.outputFormat} />
                <Specs
                  label="Ancho máx."
                  value={p.config.maxWidth ? `${p.config.maxWidth}px` : 'sin resize'}
                />
                <Specs label="Calidad" value={String(p.config.quality)} />
                <Specs
                  label="EXIF"
                  value={p.config.stripMetadata ? 'eliminar' : 'preservar'}
                />
              </div>
              <button
                onClick={() => {
                  useAppStore.getState().applyProfile(p);
                  useAppStore.getState().setView('batch');
                }}
                className="btn-secondary w-full text-sm mt-3"
              >
                Usar perfil
              </button>
            </div>
          );
        })}
      </div>

      <div className="text-xs text-slate-400">
        Los perfiles se almacenan localmente con electron-store (~{formatBytes(profiles.length * 256)}{' '}
        aprox).
      </div>
    </div>
  );
}

function Specs({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-1 rounded-md bg-slate-50 dark:bg-slate-800 px-2 py-1">
      <span className="text-slate-500 dark:text-slate-400">{label}</span>
      <span className="font-medium uppercase">{value}</span>
    </div>
  );
}
