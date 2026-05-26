import { dialog, ipcMain } from 'electron';
import { promises as fs } from 'fs';
import { basename } from 'path';
import { IPC } from '../../shared/ipc-channels';
import type { OptimizationReport, OptimizationResult } from '../../shared/types';
import { senderWindow } from './_helpers';

const CSV_HEADER = [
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

function escapeCell(value: unknown): string {
  return `"${String(value).replace(/"/g, '""')}"`;
}

function resultToRow(r: OptimizationResult): string {
  return [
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
    .map(escapeCell)
    .join(',');
}

export function registerExportHandlers(): void {
  ipcMain.handle(
    IPC.EXPORT_REPORT_CSV,
    async (event, payload: { report: OptimizationReport; defaultName: string }) => {
      const win = senderWindow(event);
      if (!win) return null;
      const save = await dialog.showSaveDialog(win, {
        title: 'Exportar reporte',
        defaultPath: payload.defaultName,
        filters: [{ name: 'CSV', extensions: ['csv'] }],
      });
      if (save.canceled || !save.filePath) return null;

      const csv = [CSV_HEADER.join(','), ...payload.report.results.map(resultToRow)].join('\n');
      await fs.writeFile(save.filePath, csv, 'utf-8');
      return save.filePath;
    },
  );
}
