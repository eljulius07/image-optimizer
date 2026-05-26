import { create } from 'zustand';
import type {
  ImageFile,
  OptimizationConfig,
  OptimizationProfile,
  OptimizationProgress,
  OptimizationReport,
} from '../../../shared/types';
import { DEFAULT_OPTIMIZATION_CONFIG } from '../../../shared/constants';

export type ViewKey =
  | 'home'
  | 'batch'
  | 'single'
  | 'profiles'
  | 'history'
  | 'settings'
  | 'report';

export type Theme = 'light' | 'dark' | 'system';

interface BatchState {
  folderPath: string | null;
  images: ImageFile[];
  scanning: boolean;
  optimizing: boolean;
  progress: OptimizationProgress | null;
  report: OptimizationReport | null;
}

interface AppState {
  currentView: ViewKey;
  theme: Theme;
  config: OptimizationConfig;
  batch: BatchState;
  profiles: OptimizationProfile[];
  history: OptimizationReport[];
  activeProfileId: string | null;

  setView: (v: ViewKey) => void;
  setTheme: (t: Theme) => void;
  setConfig: (patch: Partial<OptimizationConfig>) => void;
  resetConfig: () => void;
  applyProfile: (profile: OptimizationProfile) => void;

  setBatch: (patch: Partial<BatchState>) => void;
  resetBatch: () => void;

  setProfiles: (p: OptimizationProfile[]) => void;
  setHistory: (h: OptimizationReport[]) => void;
}

const initialBatch: BatchState = {
  folderPath: null,
  images: [],
  scanning: false,
  optimizing: false,
  progress: null,
  report: null,
};

export const useAppStore = create<AppState>((set) => ({
  currentView: 'home',
  theme: 'system',
  config: { ...DEFAULT_OPTIMIZATION_CONFIG },
  batch: initialBatch,
  profiles: [],
  history: [],
  activeProfileId: null,

  setView: (v) => set({ currentView: v }),
  setTheme: (t) => set({ theme: t }),
  setConfig: (patch) =>
    set((s) => ({ config: { ...s.config, ...patch }, activeProfileId: null })),
  resetConfig: () => set({ config: { ...DEFAULT_OPTIMIZATION_CONFIG } }),
  applyProfile: (profile) =>
    set({ config: { ...profile.config }, activeProfileId: profile.id }),

  setBatch: (patch) => set((s) => ({ batch: { ...s.batch, ...patch } })),
  resetBatch: () => set({ batch: initialBatch }),

  setProfiles: (p) => set({ profiles: p }),
  setHistory: (h) => set({ history: h }),
}));
