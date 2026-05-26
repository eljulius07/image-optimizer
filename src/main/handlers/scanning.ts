import { ipcMain } from 'electron';
import { IPC } from '../../shared/ipc-channels';
import {
  scanFolder,
  generateThumbnail,
  generatePreview,
  getImageInfoForPath,
} from '../file-scanner';

export function registerScanningHandlers(): void {
  ipcMain.handle(
    IPC.SCAN_FOLDER,
    async (_e, payload: { folderPath: string; includeSubfolders: boolean }) => {
      return scanFolder(payload.folderPath, payload.includeSubfolders);
    },
  );

  ipcMain.handle(IPC.GET_THUMBNAIL, async (_e, filePath: string) => {
    return generateThumbnail(filePath);
  });

  ipcMain.handle(IPC.GET_PREVIEW, async (_e, filePath: string) => {
    return generatePreview(filePath);
  });

  ipcMain.handle(IPC.GET_IMAGE_INFO, async (_e, filePath: string) => {
    return getImageInfoForPath(filePath);
  });
}
