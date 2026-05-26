export type SupportedInputFormat =
  | 'jpg'
  | 'jpeg'
  | 'png'
  | 'gif'
  | 'webp'
  | 'avif'
  | 'tiff'
  | 'bmp'
  | 'svg';

export type OutputFormat = 'original' | 'webp' | 'avif' | 'jpeg' | 'png';

export interface ImageFile {
  id: string;
  path: string;
  name: string;
  relativePath: string;
  format: string;
  width: number;
  height: number;
  sizeBytes: number;
  hasAlpha: boolean;
  thumbnail?: string;
}

export interface OptimizationConfig {
  outputFormat: OutputFormat;
  maxWidth: number | null;
  quality: number;
  stripMetadata: boolean;
  preserveTransparency: boolean;
  outputDir: string;
  fileSuffix: string;
  overwriteOriginals: boolean;
  includeSubfolders: boolean;
  preserveFolderStructure: boolean;
}

export interface OptimizationResult {
  imageId: string;
  originalPath: string;
  outputPath: string;
  originalFormat: string;
  outputFormat: string;
  originalWidth: number;
  originalHeight: number;
  outputWidth: number;
  outputHeight: number;
  originalSizeBytes: number;
  outputSizeBytes: number;
  savingsBytes: number;
  savingsPercent: number;
  status: 'success' | 'error' | 'skipped';
  error?: string;
  processingTimeMs: number;
}

export interface OptimizationProgress {
  current: number;
  total: number;
  currentFileName: string;
  percentComplete: number;
  bytesProcessed: number;
  estimatedRemainingMs: number;
  imagesPerSecond: number;
}

export interface OptimizationReport {
  timestamp: string;
  config: OptimizationConfig;
  results: OptimizationResult[];
  summary: {
    totalImages: number;
    successCount: number;
    errorCount: number;
    skippedCount: number;
    totalOriginalSize: number;
    totalOptimizedSize: number;
    totalSavings: number;
    totalSavingsPercent: number;
    processingTimeMs: number;
  };
}

export interface OptimizationProfile {
  id: string;
  name: string;
  description: string;
  config: OptimizationConfig;
  createdAt: string;
}

export interface SingleOptimizationInput {
  inputPath: string;
  outputPath: string;
  config: OptimizationConfig;
}

export interface ScanFolderRequest {
  folderPath: string;
  includeSubfolders: boolean;
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  lastFolderPath?: string;
  defaultProfileId?: string;
}
