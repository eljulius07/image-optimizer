import { contextBridge, ipcRenderer, webUtils } from 'electron';
import { IPC } from '../shared/ipc-channels';
import type {
  AppSettings,
  ImageFile,
  OptimizationConfig,
  OptimizationProfile,
  OptimizationProgress,
  OptimizationReport,
  OptimizationResult,
  SingleOptimizationInput,
} from '../shared/types';

const api = {
  selectFolder: (defaultPath?: string): Promise<string | null> =>
    ipcRenderer.invoke(IPC.SELECT_FOLDER, defaultPath),
  selectFile: (): Promise<string | null> => ipcRenderer.invoke(IPC.SELECT_FILE),
  saveFile: (suggestedName: string): Promise<string | null> =>
    ipcRenderer.invoke(IPC.SAVE_FILE, suggestedName),
  showInFolder: (path: string): Promise<void> =>
    ipcRenderer.invoke(IPC.SHOW_IN_FOLDER, path),
  openExternal: (url: string): Promise<void> =>
    ipcRenderer.invoke(IPC.OPEN_EXTERNAL, url),

  scanFolder: (
    folderPath: string,
    includeSubfolders: boolean,
  ): Promise<ImageFile[]> =>
    ipcRenderer.invoke(IPC.SCAN_FOLDER, { folderPath, includeSubfolders }),

  getThumbnail: (path: string): Promise<string | null> =>
    ipcRenderer.invoke(IPC.GET_THUMBNAIL, path),

  getPreview: (path: string): Promise<string | null> =>
    ipcRenderer.invoke(IPC.GET_PREVIEW, path),

  getImageInfo: (path: string): Promise<ImageFile | null> =>
    ipcRenderer.invoke(IPC.GET_IMAGE_INFO, path),

  optimizeBatch: (
    images: ImageFile[],
    config: OptimizationConfig,
  ): Promise<OptimizationReport> =>
    ipcRenderer.invoke(IPC.OPTIMIZE_BATCH, { images, config }),

  optimizeSingle: (payload: SingleOptimizationInput): Promise<OptimizationResult> =>
    ipcRenderer.invoke(IPC.OPTIMIZE_SINGLE, payload),

  optimizePreview: (
    inputPath: string,
    config: OptimizationConfig,
  ): Promise<{
    dataUrl: string;
    sizeBytes: number;
    width: number;
    height: number;
    format: string;
  } | null> => ipcRenderer.invoke(IPC.OPTIMIZE_PREVIEW, { inputPath, config }),

  cancelOptimization: (): Promise<void> => ipcRenderer.invoke(IPC.CANCEL_OPTIMIZATION),

  onProgress: (cb: (progress: OptimizationProgress) => void): (() => void) => {
    const handler = (_e: unknown, payload: OptimizationProgress) => cb(payload);
    ipcRenderer.on(IPC.ON_PROGRESS, handler);
    return () => {
      ipcRenderer.removeListener(IPC.ON_PROGRESS, handler);
    };
  },

  onResult: (cb: (result: OptimizationResult) => void): (() => void) => {
    const handler = (_e: unknown, payload: OptimizationResult) => cb(payload);
    ipcRenderer.on(IPC.ON_RESULT, handler);
    return () => {
      ipcRenderer.removeListener(IPC.ON_RESULT, handler);
    };
  },

  onMenu: (cb: (action: string) => void): (() => void) => {
    const openHandler = () => cb('open-folder');
    const singleHandler = () => cb('single-mode');
    ipcRenderer.on('menu:open-folder', openHandler);
    ipcRenderer.on('menu:single-mode', singleHandler);
    return () => {
      ipcRenderer.removeListener('menu:open-folder', openHandler);
      ipcRenderer.removeListener('menu:single-mode', singleHandler);
    };
  },

  // Profiles
  listProfiles: (): Promise<OptimizationProfile[]> =>
    ipcRenderer.invoke(IPC.PROFILES_LIST),
  saveProfile: (profile: OptimizationProfile): Promise<OptimizationProfile[]> =>
    ipcRenderer.invoke(IPC.PROFILES_SAVE, profile),
  deleteProfile: (id: string): Promise<OptimizationProfile[]> =>
    ipcRenderer.invoke(IPC.PROFILES_DELETE, id),

  // History
  listHistory: (): Promise<OptimizationReport[]> =>
    ipcRenderer.invoke(IPC.HISTORY_LIST),
  clearHistory: (): Promise<void> => ipcRenderer.invoke(IPC.HISTORY_CLEAR),

  // Settings
  getSettings: (): Promise<AppSettings> => ipcRenderer.invoke(IPC.SETTINGS_GET),
  setSettings: (settings: Partial<AppSettings>): Promise<AppSettings> =>
    ipcRenderer.invoke(IPC.SETTINGS_SET, settings),

  // Export
  exportReportCsv: (report: OptimizationReport, defaultName: string): Promise<string | null> =>
    ipcRenderer.invoke(IPC.EXPORT_REPORT_CSV, { report, defaultName }),

  // Obtain a path from a dropped File (Electron 31+ requires webUtils)
  getPathForFile: (file: File): string => {
    try {
      return webUtils.getPathForFile(file);
    } catch {
      return '';
    }
  },

  platform: process.platform,
};

contextBridge.exposeInMainWorld('api', api);

export type IpcApi = typeof api;
