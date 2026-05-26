import { ipcMain } from 'electron';
import { IPC } from '../../shared/ipc-channels';
import type { OptimizationReport } from '../../shared/types';
import { getStore } from '../store';

export function registerHistoryHandlers(): void {
  ipcMain.handle(IPC.HISTORY_LIST, async (): Promise<OptimizationReport[]> => {
    return getStore().get('history', []);
  });

  ipcMain.handle(IPC.HISTORY_CLEAR, async () => {
    getStore().set('history', []);
  });
}
