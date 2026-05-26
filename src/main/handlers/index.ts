import { registerDialogHandlers } from './dialogs';
import { registerScanningHandlers } from './scanning';
import { registerOptimizationHandlers } from './optimization';
import { registerProfileHandlers } from './profiles';
import { registerHistoryHandlers } from './history';
import { registerSettingsHandlers } from './settings';
import { registerExportHandlers } from './export';

/**
 * Register every IPC handler used by the renderer.
 * Each domain lives in its own module under `handlers/`.
 */
export function registerIpcHandlers(): void {
  registerDialogHandlers();
  registerScanningHandlers();
  registerOptimizationHandlers();
  registerProfileHandlers();
  registerHistoryHandlers();
  registerSettingsHandlers();
  registerExportHandlers();
}
