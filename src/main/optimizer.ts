import sharp from 'sharp';
import { promises as fs } from 'fs';
import { dirname, extname, basename, join } from 'path';
import type {
  ImageFile,
  OptimizationConfig,
  OptimizationResult,
  OutputFormat,
} from '../shared/types';

export interface OptimizeOneInput {
  image: ImageFile;
  outputPath: string;
  config: OptimizationConfig;
}

/**
 * Resolve the final output format given the user config and the input image format.
 * When config.outputFormat is 'original', maps the source format to a concrete encoder target.
 */
export function resolveTargetFormat(
  sourceFormat: string,
  config: OptimizationConfig,
): OutputFormat {
  if (config.outputFormat !== 'original') return config.outputFormat;
  const fmt = sourceFormat.toLowerCase();
  if (fmt === 'jpg' || fmt === 'jpeg' || fmt === 'mozjpeg') return 'jpeg';
  if (fmt === 'png') return 'png';
  if (fmt === 'webp') return 'webp';
  if (fmt === 'avif' || fmt === 'heif') return 'avif';
  return 'jpeg';
}

export function extensionForFormat(format: OutputFormat): string {
  switch (format) {
    case 'webp':
      return '.webp';
    case 'avif':
      return '.avif';
    case 'jpeg':
      return '.jpg';
    case 'png':
      return '.png';
    case 'original':
    default:
      return '.jpg';
  }
}

export function buildOutputPath(image: ImageFile, config: OptimizationConfig): string {
  const targetFormat = resolveTargetFormat(image.format, config);
  const ext = extensionForFormat(targetFormat);
  const baseName = basename(image.name, extname(image.name));
  const fileName = `${baseName}${config.fileSuffix || ''}${ext}`;

  if (config.overwriteOriginals && !config.outputDir) {
    return join(dirname(image.path), fileName);
  }

  if (config.preserveFolderStructure && image.relativePath) {
    const subDir = dirname(image.relativePath);
    return join(config.outputDir, subDir === '.' ? '' : subDir, fileName);
  }

  return join(config.outputDir, fileName);
}

function pipelineFor(
  inputPath: string,
  config: OptimizationConfig,
  targetFormat: OutputFormat,
  hasAlpha: boolean,
) {
  let pipeline = sharp(inputPath, { failOn: 'none' });

  if (config.maxWidth && config.maxWidth > 0) {
    pipeline = pipeline.resize(config.maxWidth, null, {
      withoutEnlargement: true,
      fit: 'inside',
      kernel: sharp.kernel.lanczos3,
    });
  }

  if (config.stripMetadata) {
    pipeline = pipeline.rotate(); // honor EXIF orientation before stripping
  } else {
    pipeline = pipeline.withMetadata();
  }

  const quality = Math.min(100, Math.max(1, config.quality));

  switch (targetFormat) {
    case 'jpeg': {
      // Flatten alpha if converting to JPEG (no alpha support)
      if (hasAlpha) {
        pipeline = pipeline.flatten({ background: { r: 255, g: 255, b: 255 } });
      }
      pipeline = pipeline.jpeg({
        quality,
        mozjpeg: true,
        chromaSubsampling: '4:2:0',
        trellisQuantisation: true,
        overshootDeringing: true,
        optimiseScans: true,
      });
      break;
    }
    case 'webp': {
      pipeline = pipeline.webp({
        quality,
        effort: 6,
        smartSubsample: true,
      });
      break;
    }
    case 'avif': {
      // AVIF needs lower numeric quality for similar visual quality
      const avifQuality = Math.round(quality * 0.75);
      pipeline = pipeline.avif({
        quality: avifQuality,
        effort: 5,
        chromaSubsampling: '4:2:0',
      });
      break;
    }
    case 'png': {
      pipeline = pipeline.png({
        quality,
        compressionLevel: 9,
        adaptiveFiltering: true,
        palette: true,
        effort: 10,
      });
      break;
    }
    default:
      break;
  }

  return pipeline;
}

export async function optimizeImage(input: OptimizeOneInput): Promise<OptimizationResult> {
  const { image, outputPath, config } = input;
  const start = Date.now();

  const result: OptimizationResult = {
    imageId: image.id,
    originalPath: image.path,
    outputPath,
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
    status: 'success',
    processingTimeMs: 0,
  };

  try {
    await fs.mkdir(dirname(outputPath), { recursive: true });

    const targetFormat = resolveTargetFormat(image.format, config);
    result.outputFormat = targetFormat === 'original' ? image.format : targetFormat;

    const pipeline = pipelineFor(image.path, config, targetFormat, image.hasAlpha);
    const info = await pipeline.toFile(outputPath);

    const stat = await fs.stat(outputPath);
    result.outputWidth = info.width;
    result.outputHeight = info.height;
    result.outputSizeBytes = stat.size;
    result.savingsBytes = image.sizeBytes - stat.size;
    result.savingsPercent =
      image.sizeBytes > 0 ? (result.savingsBytes / image.sizeBytes) * 100 : 0;
  } catch (err) {
    result.status = 'error';
    result.error = err instanceof Error ? err.message : String(err);
  }

  result.processingTimeMs = Date.now() - start;
  return result;
}

export async function optimizeBuffer(
  inputPath: string,
  config: OptimizationConfig,
  hasAlpha: boolean,
  sourceFormat: string = extname(inputPath).slice(1),
): Promise<{ buffer: Buffer; format: OutputFormat; width: number; height: number }> {
  const targetFormat = resolveTargetFormat(sourceFormat, config);
  const pipeline = pipelineFor(inputPath, config, targetFormat, hasAlpha);
  const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });
  return { buffer: data, format: targetFormat, width: info.width, height: info.height };
}
