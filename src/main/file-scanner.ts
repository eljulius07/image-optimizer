import { promises as fs } from 'fs';
import { extname, join, basename, relative } from 'path';
import { randomUUID } from 'crypto';
import sharp from 'sharp';
import { SUPPORTED_EXTENSIONS } from '../shared/constants';
import type { ImageFile } from '../shared/types';

const EXTENSION_SET = new Set<string>(SUPPORTED_EXTENSIONS.map((e) => e.toLowerCase()));

export interface ScanProgressCallback {
  (count: number): void;
}

export async function scanFolder(
  folderPath: string,
  includeSubfolders: boolean,
  onProgress?: ScanProgressCallback,
): Promise<ImageFile[]> {
  const found: string[] = [];
  await walk(folderPath, includeSubfolders, found);

  const results: ImageFile[] = [];
  for (let i = 0; i < found.length; i++) {
    const filePath = found[i];
    try {
      const meta = await readImageMetadata(filePath, folderPath);
      if (meta) results.push(meta);
    } catch {
      // Skip files we can't read
    }
    if (onProgress && i % 5 === 0) onProgress(results.length);
  }
  onProgress?.(results.length);
  return results;
}

async function walk(dir: string, recursive: boolean, out: string[]): Promise<void> {
  let entries: import('fs').Dirent[];
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (recursive && entry.name !== 'optimized') {
        await walk(full, true, out);
      }
    } else if (entry.isFile()) {
      const ext = extname(entry.name).toLowerCase();
      if (EXTENSION_SET.has(ext)) {
        out.push(full);
      }
    }
  }
}

async function readImageMetadata(filePath: string, rootPath: string): Promise<ImageFile | null> {
  const stat = await fs.stat(filePath);
  const ext = extname(filePath).toLowerCase().replace('.', '');

  let width = 0;
  let height = 0;
  let hasAlpha = false;
  let format = ext;

  if (ext !== 'svg') {
    try {
      const meta = await sharp(filePath).metadata();
      width = meta.width ?? 0;
      height = meta.height ?? 0;
      hasAlpha = meta.hasAlpha ?? false;
      format = meta.format ?? ext;
    } catch {
      return null;
    }
  }

  const relativePath = relative(rootPath, filePath);

  return {
    id: randomUUID(),
    path: filePath,
    name: basename(filePath),
    relativePath,
    format,
    width,
    height,
    sizeBytes: stat.size,
    hasAlpha,
  };
}

/**
 * Read full metadata for a single image at an arbitrary path.
 * Returns null if the file can't be read or isn't a recognizable image.
 * Used by the single-image flows where there's no parent folder context.
 */
export async function getImageInfoForPath(filePath: string): Promise<ImageFile | null> {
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
}

export async function generateThumbnail(
  filePath: string,
  size = 160,
): Promise<string | null> {
  try {
    const buffer = await sharp(filePath)
      .resize(size, size, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 70 })
      .toBuffer();
    return `data:image/webp;base64,${buffer.toString('base64')}`;
  } catch {
    return null;
  }
}

export async function generatePreview(
  filePath: string,
  maxSize = 1600,
): Promise<string | null> {
  try {
    const buffer = await sharp(filePath)
      .resize(maxSize, maxSize, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
    return `data:image/webp;base64,${buffer.toString('base64')}`;
  } catch {
    return null;
  }
}
