import { BrowserWindow, dialog, ipcMain, shell } from 'electron';
import { promises as fs } from 'fs';
import { basename, extname, dirname, join } from 'path';
import { randomUUID } from 'crypto';
import pLimit from 'p-limit';
import sharp from 'sharp';
import { IPC } from '../shared/ipc-channels';
import {
  MAX_CONCURRENT_OPTIMIZATIONS,
  PROGRESS_THROTTLE_MS,
} from '../shared/constants';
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
import { scanFolder, generateThumbnail, generatePreview } from './file-scanner';
import { optimizeImage, optimizeBuffer, buildOutputPath } from './optimizer';
import { getStore } from './store';

let cancelRequested = false;

function senderWindow(event: Electron.IpcMainInvokeEvent): BrowserWindow | null {
  return BrowserWindow.fromWebContents(event.sender);
}

export function registerIpcHandlers(): void {
  // ---------- Dialogs ----------
  ipcMain.handle(IPC.SELECT_FOLDER, async (event, defaultPath?: string) => {
    const win = senderWindow(event);
    const result = await dialog.showOpenDialog(win!, {
      title: 'Selecciona una carpeta',
      properties: ['openDirectory'],
      defaultPath,
    });
    if (result.canceled || result.filePaths.length === 0) return null;
    return result.filePaths[0];
  });

  ipcMain.handle(IPC.SELECT_FILE, async (event) => {
    const win = senderWindow(event);
    const result = await dialog.showOpenDialog(win!, {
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
    const result = await dialog.showSaveDialog(win!, {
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

  // ---------- Scanning ----------
  ipcMain.handle(
    IPC.SCAN_FOLDER,
    async (_e, payload: { folderPath: string; includeSubfolders: boolean }) => {
      const images = await scanFolder(payload.folderPath, payload.includeSubfolders);
      return images;
    },
  );

  ipcMain.handle(IPC.GET_THUMBNAIL, async (_e, filePath: string) => {
    return generateThumbnail(filePath);
  });

  ipcMain.handle(IPC.GET_PREVIEW, async (_e, filePath: string) => {
    return generatePreview(filePath);
  });

  ipcMain.handle(IPC.GET_IMAGE_INFO, async (_e, filePath: string): Promise<ImageFile | null> => {
    try {
      const stat = await fs.stat(filePath);
      const meta = await sharp(filePath).metadata();
      return {
        id: randomUUID(),
        path: filePath,
        name: basename(filePath),
        relativePath: basename(filePath),
        format: meta.format ?? extname(filePath).slice(1),
        width: meta.width ?? 0,
        height: meta.height ?? 0,
        sizeBytes: stat.size,
        hasAlpha: meta.hasAlpha ?? false,
      };
    } catch {
      return null;
    }
  });

  // ---------- Optimization ----------
  ipcMain.handle(
    IPC.OPTIMIZE_BATCH,
    async (
      event,
      payload: { images: ImageFile[]; config: OptimizationConfig },
    ): Promise<OptimizationReport> => {
      cancelRequested = false;
      const win = senderWindow(event);
      const start = Date.now();

      const limit = pLimit(MAX_CONCURRENT_OPTIMIZATIONS);
      const results: OptimizationResult[] = [];
      let processed = 0;
      let bytesProcessed = 0;
      let lastProgressEmit = 0;

      const total = payload.images.length;

      const tasks = payload.images.map((image) =>
        limit(async () => {
          if (cancelRequested) {
            return {
              imageId: image.id,
              originalPath: image.path,
              outputPath: '',
              originalFormat: image.format,
              outputFormat: '',
              originalWidth: image.width,
              originalHeight: image.height,
              outputWidth: image.width,
              outputHeight: image.height,
              originalSizeBytes: image.sizeBytes,
              outputSizeBytes: 0,
              savingsBytes: 0,
              savingsPercent: 0,
              status: 'skipped' as const,
              processingTimeMs: 0,
            };
          }

          const outputPath = buildOutputPath(image, payload.config);
          const r = await optimizeImage({ image, outputPath, config: payload.config });

          processed += 1;
          bytesProcessed += image.sizeBytes;
          const elapsed = Date.now() - start;
          const imagesPerSecond = processed > 0 ? processed / (elapsed / 1000) : 0;
          const estimatedRemainingMs =
            imagesPerSecond > 0 ? ((total - processed) / imagesPerSecond) * 1000 : 0;

          const now = Date.now();
          if (now - lastProgressEmit > PROGRESS_THROTTLE_MS || processed === total) {
            lastProgressEmit = now;
            const progress: OptimizationProgress = {
              current: processed,
              total,
              currentFileName: image.name,
              percentComplete: (processed / total) * 100,
              bytesProcessed,
              estimatedRemainingMs,
              imagesPerSecond,
            };
            win?.webContents.send(IPC.ON_PROGRESS, progress);
          }

          win?.webContents.send(IPC.ON_RESULT, r);
          return r;
        }),
      );

      const settled = await Promise.all(tasks);
      results.push(...settled);

      const successCount = results.filter((r) => r.status === 'success').length;
      const errorCount = results.filter((r) => r.status === 'error').length;
      const skippedCount = results.filter((r) => r.status === 'skipped').length;
      const totalOriginalSize = results
        .filter((r) => r.status === 'success')
        .reduce((acc, r) => acc + r.originalSizeBytes, 0);
      const totalOptimizedSize = results
        .filter((r) => r.status === 'success')
        .reduce((acc, r) => acc + r.outputSizeBytes, 0);
      const totalSavings = totalOriginalSize - totalOptimizedSize;
      const totalSavingsPercent =
        totalOriginalSize > 0 ? (totalSavings / totalOriginalSize) * 100 : 0;

      const report: OptimizationReport = {
        timestamp: new Date().toISOString(),
        config: payload.config,
        results,
        summary: {
          totalImages: total,
          successCount,
          errorCount,
          skippedCount,
          totalOriginalSize,
          totalOptimizedSize,
          totalSavings,
          totalSavingsPercent,
          processingTimeMs: Date.now() - start,
        },
      };

      // Save to history (keep last 50)
      const store = getStore();
      const history = store.get('history', []);
      history.unshift(report);
      store.set('history', history.slice(0, 50));

      return report;
    },
  );

  ipcMain.handle(
    IPC.OPTIMIZE_SINGLE,
    async (_e, payload: SingleOptimizationInput): Promise<OptimizationResult> => {
      // Build a synthetic ImageFile from the input path so we can reuse the pipeline
      const stat = await fs.stat(payload.inputPath);
      const meta = await sharp(payload.inputPath).metadata();
      const image: ImageFile = {
        id: randomUUID(),
        path: payload.inputPath,
        name: basename(payload.inputPath),
        relativePath: basename(payload.inputPath),
        format: meta.format ?? extname(payload.inputPath).slice(1),
        width: meta.width ?? 0,
        height: meta.height ?? 0,
        sizeBytes: stat.size,
        hasAlpha: meta.hasAlpha ?? false,
      };
      return optimizeImage({
        image,
        outputPath: payload.outputPath,
        config: payload.config,
      });
    },
  );

  ipcMain.handle(IPC.CANCEL_OPTIMIZATION, async () => {
    cancelRequested = true;
  });

  ipcMain.handle(
    IPC.OPTIMIZE_PREVIEW,
    async (
      _e,
      payload: { inputPath: string; config: OptimizationConfig },
    ): Promise<{
      dataUrl: string;
      sizeBytes: number;
      width: number;
      height: number;
      format: string;
    } | null> => {
      try {
        const meta = await sharp(payload.inputPath).metadata();
        const result = await optimizeBuffer(
          payload.inputPath,
          payload.config,
          meta.hasAlpha ?? false,
        );
        const mime =
          result.format === 'jpeg'
            ? 'image/jpeg'
            : result.format === 'png'
              ? 'image/png'
              : result.format === 'avif'
                ? 'image/avif'
                : 'image/webp';
        return {
          dataUrl: `data:${mime};base64,${result.buffer.toString('base64')}`,
          sizeBytes: result.buffer.length,
          width: result.width,
          height: result.height,
          format: result.format,
        };
      } catch {
        return null;
      }
    },
  );

  // ---------- Profiles ----------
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

  // ---------- History ----------
  ipcMain.handle(IPC.HISTORY_LIST, async (): Promise<OptimizationReport[]> => {
    return getStore().get('history', []);
  });

  ipcMain.handle(IPC.HISTORY_CLEAR, async () => {
    getStore().set('history', []);
  });

  // ---------- Settings ----------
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

  // ---------- Export ----------
  ipcMain.handle(
    IPC.EXPORT_REPORT_CSV,
    async (event, payload: { report: OptimizationReport; defaultName: string }) => {
      const win = senderWindow(event);
      const save = await dialog.showSaveDialog(win!, {
        title: 'Exportar reporte',
        defaultPath: payload.defaultName,
        filters: [{ name: 'CSV', extensions: ['csv'] }],
      });
      if (save.canceled || !save.filePath) return null;

      const header = [
        'Archivo',
        'Formato Original',
        'Formato Nuevo',
        'Ancho Original',
        'Alto Original',
        'Ancho Nuevo',
        'Alto Nuevo',
        'Peso Original (bytes)',
        'Peso Nuevo (bytes)',
        'Ahorro (bytes)',
        'Ahorro (%)',
        'Estado',
        'Error',
      ];
      const rows = payload.report.results.map((r) =>
        [
          basename(r.originalPath),
          r.originalFormat,
          r.outputFormat,
          r.originalWidth,
          r.originalHeight,
          r.outputWidth,
          r.outputHeight,
          r.originalSizeBytes,
          r.outputSizeBytes,
          r.savingsBytes,
          r.savingsPercent.toFixed(2),
          r.status,
          r.error ?? '',
        ]
          .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
          .join(','),
      );
      const csv = [header.join(','), ...rows].join('\n');
      await fs.writeFile(save.filePath, csv, 'utf-8');
      return save.filePath;
    },
  );
}
