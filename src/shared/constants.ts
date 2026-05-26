import type { OptimizationConfig, OptimizationProfile } from './types';

export const SUPPORTED_EXTENSIONS = [
  '.jpg',
  '.jpeg',
  '.png',
  '.gif',
  '.webp',
  '.avif',
  '.tiff',
  '.tif',
  '.bmp',
  '.svg',
] as const;

export interface WidthPreset {
  id: string;
  label: string;
  value: number | null;
  description: string;
}

export const WIDTH_PRESETS: WidthPreset[] = [
  { id: 'thumbnail', label: 'Thumbnail', value: 300, description: 'Miniaturas, avatares' },
  { id: 'mobile', label: 'Mobile', value: 640, description: 'Imágenes para móvil' },
  { id: 'tablet', label: 'Tablet', value: 1024, description: 'Tablets, columnas de contenido' },
  { id: 'desktop', label: 'Desktop', value: 1920, description: 'Pantallas full HD, heros, banners' },
  { id: 'retina', label: 'Retina/2K', value: 2560, description: 'Pantallas de alta densidad' },
  { id: '4k', label: '4K', value: 3840, description: 'Pantallas 4K, fotografía' },
  { id: 'none', label: 'Sin resize', value: null, description: 'Mantener dimensiones originales' },
];

export interface QualityPreset {
  id: string;
  label: string;
  value: number;
  description: string;
}

export const QUALITY_PRESETS: QualityPreset[] = [
  {
    id: 'maximum',
    label: 'Máxima calidad',
    value: 95,
    description: 'Casi imperceptible la diferencia. Poco ahorro.',
  },
  {
    id: 'high',
    label: 'Alta calidad',
    value: 85,
    description: 'Recomendado. Excelente balance calidad/peso.',
  },
  {
    id: 'medium',
    label: 'Media',
    value: 75,
    description: 'Buena calidad con ahorro significativo.',
  },
  {
    id: 'aggressive',
    label: 'Agresiva',
    value: 60,
    description: 'Ahorro máximo, puede haber pérdida visible.',
  },
];

export interface FormatInfo {
  id: 'original' | 'webp' | 'avif' | 'jpeg' | 'png';
  label: string;
  badge: string;
  description: string;
}

export const FORMAT_OPTIONS: FormatInfo[] = [
  {
    id: 'original',
    label: 'Mantener formato original',
    badge: 'Recomendado para flujos heterogéneos',
    description: 'Optimiza cada imagen en su formato actual.',
  },
  {
    id: 'webp',
    label: 'Convertir a WebP',
    badge: '~30% más liviano que JPEG',
    description: 'Soportado por todos los navegadores modernos.',
  },
  {
    id: 'avif',
    label: 'Convertir a AVIF',
    badge: '~50% más liviano que JPEG',
    description: 'Soporte en crecimiento, máxima compresión.',
  },
  {
    id: 'jpeg',
    label: 'Convertir a JPEG',
    badge: 'Compatibilidad universal',
    description: 'Sin soporte para transparencia.',
  },
  {
    id: 'png',
    label: 'Convertir a PNG',
    badge: 'Soporta transparencia',
    description: 'Archivos más pesados, ideal para gráficos.',
  },
];

export const DEFAULT_OPTIMIZATION_CONFIG: OptimizationConfig = {
  outputFormat: 'original',
  maxWidth: 1920,
  quality: 85,
  stripMetadata: true,
  preserveTransparency: true,
  outputDir: '',
  fileSuffix: '',
  overwriteOriginals: false,
  includeSubfolders: true,
  preserveFolderStructure: true,
};

export const BUILTIN_PROFILES: OptimizationProfile[] = [
  {
    id: 'preset-blog',
    name: 'Blog Posts',
    description: 'WebP, 1024px, calidad 85 — ideal para artículos web.',
    config: {
      ...DEFAULT_OPTIMIZATION_CONFIG,
      outputFormat: 'webp',
      maxWidth: 1024,
      quality: 85,
    },
    createdAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'preset-ecommerce',
    name: 'E-commerce',
    description: 'WebP, 1920px, calidad 90 — fotos de producto en alta calidad.',
    config: {
      ...DEFAULT_OPTIMIZATION_CONFIG,
      outputFormat: 'webp',
      maxWidth: 1920,
      quality: 90,
    },
    createdAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'preset-social',
    name: 'Redes Sociales',
    description: 'JPEG, 1200px, calidad 85 — listos para compartir.',
    config: {
      ...DEFAULT_OPTIMIZATION_CONFIG,
      outputFormat: 'jpeg',
      maxWidth: 1200,
      quality: 85,
    },
    createdAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'preset-email',
    name: 'Email Marketing',
    description: 'JPEG, 640px, calidad 75 — peso reducido para correo.',
    config: {
      ...DEFAULT_OPTIMIZATION_CONFIG,
      outputFormat: 'jpeg',
      maxWidth: 640,
      quality: 75,
    },
    createdAt: '2024-01-01T00:00:00.000Z',
  },
];

export const MAX_CONCURRENT_OPTIMIZATIONS = 4;
export const PROGRESS_THROTTLE_MS = 80;
