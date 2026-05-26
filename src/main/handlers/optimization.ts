import { ipcMain } from 'electron';
import sharp from 'sharp';
import pLimit from 'p-limit';
import { IPC } from '../../shared/ipc-channels';
import {
  MAX_CONCURRENT_OPTIMIZATIONS,
  PROGRESS_THROTTLE_MS,
} from '../../shared/constants';
import type {
  ImageFile,
  OptimizationConfig,
  OptimizationProgress,
  OptimizationReport,
  OptimizationResult,
  OutputFormat,
  SingleOptimizationInput,
} from '../../shared/types';
import { optimizeImage, optimizeBuffer, buildOutputPath } from '../optimizer';
import { getImageInfoForPath } from '../file-scanner';
import { getStore } from '../store';
import { batchCancellation } from '../cancellation';
import { senderWindow } from './_helpers';

const MAX_HISTORY_ENTRIES = 50;

function mimeForFormat(format: OutputFormat): string {
  switch (format) {
    case 'jpeg':
      return 'image/jpeg';
    case 'png':
      return 'image/png';
    case 'avif':
      return 'image/avif';
    case 'webp':
    default:
      return 'image/webp';
  }
}

function buildSkippedResult(image: ImageFile): OptimizationResult {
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
    status: 'skipped',
    processingTimeMs: 0,
  };
}

function summarize(
  results: OptimizationResult[],
  total: number,
  config: OptimizationConfig,
  processingTimeMs: number,
): OptimizationReport {
  const successResults = results.filter((r) => r.status === 'success');
  const totalOriginalSize = successResults.reduce((acc, r) => acc + r.originalSizeBytes, 0);
  const totalOptimizedSize = successResults.reduce((acc, r) => acc + r.outputSizeBytes, 0);
  const totalSavings = totalOriginalSize - totalOptimizedSize;
  return {
    timestamp: new Date().toISOString(),
    config,
    results,
    summary: {
      totalImages: total,
      successCount: successResults.length,
      errorCount: results.filter((r) => r.status === 'error').length,
      skippedCount: results.filter((r) => r.status === 'skipped').length,
      totalOriginalSize,
      totalOptimizedSize,
      totalSavings,
      totalSavingsPercent:
        totalOriginalSize > 0 ? (totalSavings / totalOriginalSize) * 100 : 0,
      processingTimeMs,
    },
  };
}

export function registerOptimizationHandlers(): void {
  ipcMain.handle(
    IPC.OPTIMIZE_BATCH,
    async (
      event,
      payload: { images: ImageFile[]; config: OptimizationConfig },
    ): Promise<OptimizationReport> => {
      batchCancellation.reset();
      const win = senderWindow(event);
      const start = Date.now();

      const limit = pLimit(MAX_CONCURRENT_OPTIMIZATIONS);
      const total = payload.images.length;
      let processed = 0;
      let bytesProcessed = 0;
      let lastProgressEmit = 0;

      const tasks = payload.images.map((image) =>
        limit(async (): Promise<OptimizationResult> => {
          if (batchCancellation.isRequested()) {
            return buildSkippedResult(image);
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

      const results = await Promise.all(tasks);
      const report = summarize(results, total, payload.config, Date.now() - start);

      const store = getStore();
      const history = store.get('history', []);
      history.unshift(report);
      store.set('history', history.slice(0, MAX_HISTORY_ENTRIES));

      return report;
    },
  );

  ipcMain.handle(
    IPC.OPTIMIZE_SINGLE,
    async (_e, payload: SingleOptimizationInput): Promise<OptimizationResult> => {
      const image = await getImageInfoForPath(payload.inputPath);
      if (!image) {
        return {
          imageId: '',
          originalPath: payload.inputPath,
          outputPath: payload.outputPath,
          originalFormat: '',
          outputFormat: '',
          originalWidth: 0,
          originalHeight: 0,
          outputWidth: 0,
          outputHeight: 0,
          originalSizeBytes: 0,
          outputSizeBytes: 0,
          savingsBytes: 0,
          savingsPercent: 0,
          status: 'error',
          error: 'No se pudo leer la imagen de origen',
          processingTimeMs: 0,
        };
      }
      return optimizeImage({
        image,
        outputPath: payload.outputPath,
        config: payload.config,
      });
    },
  );

  ipcMain.handle(IPC.CANCEL_OPTIMIZATION, async () => {
    batchCancellation.request();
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
          meta.format,
        );
        return {
          dataUrl: `data:${mimeForFormat(result.format)};base64,${result.buffer.toString('base64')}`,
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
}
