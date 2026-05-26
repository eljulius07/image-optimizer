import { BrowserWindow } from 'electron';

/**
 * Resolve the BrowserWindow that sent an IPC invoke event.
 * Used to scope native dialogs (showOpenDialog, showSaveDialog) to the right window.
 */
export function senderWindow(event: Electron.IpcMainInvokeEvent): BrowserWindow | null {
  return BrowserWindow.fromWebContents(event.sender);
}
