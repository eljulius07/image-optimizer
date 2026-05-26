import { ipcMain } from 'electron';
import { IPC } from '../../shared/ipc-channels';
import type { AppSettings } from '../../shared/types';
import { getStore } from '../store';

export function registerSettingsHandlers(): void {
  ipcMain.handle(IPC.SETTINGS_GET, async (): Promise<AppSettings> => {
    return getStore().get('settings');
  });

  ipcMain.handle(IPC.SETTINGS_SET, async (_e, settings: Partial<AppSettings>) => {
    const store = getStore();
    const current = store.get('settings');
    const next = { ...current, ...settings };
    store.set('settings', next);
    return next;
  });
}
