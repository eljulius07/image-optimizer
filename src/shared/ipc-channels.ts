export const IPC = {
  // Dialog
  SELECT_FOLDER: 'dialog:select-folder',
  SELECT_FILE: 'dialog:select-file',
  SAVE_FILE: 'dialog:save-file',
  SHOW_IN_FOLDER: 'shell:show-in-folder',
  OPEN_EXTERNAL: 'shell:open-external',

  // Scanning
  SCAN_FOLDER: 'scan:folder',

  // Optimization
  OPTIMIZE_BATCH: 'optimize:batch',
  OPTIMIZE_SINGLE: 'optimize:single',
  OPTIMIZE_PREVIEW: 'optimize:preview',
  CANCEL_OPTIMIZATION: 'optimize:cancel',
  ON_PROGRESS: 'optimize:progress',
  ON_RESULT: 'optimize:result',

  // Profiles
  PROFILES_LIST: 'profiles:list',
  PROFILES_SAVE: 'profiles:save',
  PROFILES_DELETE: 'profiles:delete',

  // History
  HISTORY_ADD: 'history:add',
  HISTORY_LIST: 'history:list',
  HISTORY_CLEAR: 'history:clear',

  // Settings
  SETTINGS_GET: 'settings:get',
  SETTINGS_SET: 'settings:set',

  // Thumbnails / previews
  GET_THUMBNAIL: 'image:thumbnail',
  GET_PREVIEW: 'image:preview',
  GET_IMAGE_INFO: 'image:info',

  // Export
  EXPORT_REPORT_CSV: 'report:export-csv',
} as const;

export type IpcChannel = (typeof IPC)[keyof typeof IPC];
