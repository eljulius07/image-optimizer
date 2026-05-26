import Store from 'electron-store';
import type {
  AppSettings,
  OptimizationProfile,
  OptimizationReport,
} from '../shared/types';
import { BUILTIN_PROFILES } from '../shared/constants';

interface StoreSchema {
  settings: AppSettings;
  profiles: OptimizationProfile[];
  history: OptimizationReport[];
  windowBounds?: { width: number; height: number; x?: number; y?: number };
}

let store: Store<StoreSchema> | null = null;

export function getStore(): Store<StoreSchema> {
  if (store) return store;
  store = new Store<StoreSchema>({
    name: 'image-optimizer-pro',
    defaults: {
      settings: {
        theme: 'system',
      },
      profiles: BUILTIN_PROFILES,
      history: [],
    },
  });

  // Make sure built-in profiles exist (in case of older config files)
  const existingProfiles = store.get('profiles', []);
  const existingIds = new Set(existingProfiles.map((p) => p.id));
  const missing = BUILTIN_PROFILES.filter((p) => !existingIds.has(p.id));
  if (missing.length > 0) {
    store.set('profiles', [...existingProfiles, ...missing]);
  }

  return store;
}
