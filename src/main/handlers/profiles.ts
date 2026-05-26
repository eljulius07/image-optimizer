import { ipcMain } from 'electron';
import { IPC } from '../../shared/ipc-channels';
import type { OptimizationProfile } from '../../shared/types';
import { getStore } from '../store';

export function registerProfileHandlers(): void {
  ipcMain.handle(IPC.PROFILES_LIST, async (): Promise<OptimizationProfile[]> => {
    return getStore().get('profiles', []);
  });

  ipcMain.handle(IPC.PROFILES_SAVE, async (_e, profile: OptimizationProfile) => {
    const store = getStore();
    const profiles = store.get('profiles', []);
    const idx = profiles.findIndex((p) => p.id === profile.id);
    if (idx >= 0) {
      profiles[idx] = profile;
    } else {
      profiles.push(profile);
    }
    store.set('profiles', profiles);
    return profiles;
  });

  ipcMain.handle(IPC.PROFILES_DELETE, async (_e, id: string) => {
    const store = getStore();
    const profiles = store.get('profiles', []);
    const next = profiles.filter((p) => p.id !== id);
    store.set('profiles', next);
    return next;
  });
}
