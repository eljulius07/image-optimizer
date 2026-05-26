import { dialog, ipcMain, shell } from 'electron';
import { IPC } from '../../shared/ipc-channels';
import { senderWindow } from './_helpers';

export function registerDialogHandlers(): void {
  ipcMain.handle(IPC.SELECT_FOLDER, async (event, defaultPath?: string) => {
    const win = senderWindow(event);
    if (!win) return null;
    const result = await dialog.showOpenDialog(win, {
      title: 'Selecciona una carpeta',
      properties: ['openDirectory'],
      defaultPath,
    });
    if (result.canceled || result.filePaths.length === 0) return null;
    return result.filePaths[0];
  });

  ipcMain.handle(IPC.SELECT_FILE, async (event) => {
    const win = senderWindow(event);
    if (!win) return null;
    const result = await dialog.showOpenDialog(win, {
      title: 'Selecciona una imagen',
      properties: ['openFile'],
      filters: [
        {
          name: 'Imágenes',
          extensions: ['jpg', 'jpeg', 'png', 'webp', 'avif', 'gif', 'tiff', 'bmp', 'svg'],
        },
      ],
    });
    if (result.canceled || result.filePaths.length === 0) return null;
    return result.filePaths[0];
  });

  ipcMain.handle(IPC.SAVE_FILE, async (event, suggestedName: string) => {
    const win = senderWindow(event);
    if (!win) return null;
    const result = await dialog.showSaveDialog(win, {
      title: 'Guardar imagen optimizada',
      defaultPath: suggestedName,
    });
    if (result.canceled || !result.filePath) return null;
    return result.filePath;
  });

  ipcMain.handle(IPC.SHOW_IN_FOLDER, async (_e, path: string) => {
    shell.showItemInFolder(path);
  });

  ipcMain.handle(IPC.OPEN_EXTERNAL, async (_e, url: string) => {
    if (/^https?:\/\//i.test(url)) {
      await shell.openExternal(url);
    }
  });
}
