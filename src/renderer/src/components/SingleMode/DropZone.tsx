import { useState, useCallback, type DragEvent } from 'react';
import { UploadCloud, Image as ImageIcon } from 'lucide-react';
import { cn } from '../../utils/cn';

const ACCEPTED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif', '.tiff', '.bmp'];

interface DropZoneProps {
  onFileSelected: (filePath: string) => void;
}

export function DropZone({ onFileSelected }: DropZoneProps) {
  const [over, setOver] = useState(false);

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setOver(false);
      const file = e.dataTransfer.files?.[0];
      if (!file) return;
      const lower = file.name.toLowerCase();
      if (!ACCEPTED_EXTENSIONS.some((ext) => lower.endsWith(ext))) {
        return;
      }
      const filePath = window.api.getPathForFile(file);
      if (filePath) onFileSelected(filePath);
    },
    [onFileSelected],
  );

  const pickFile = async () => {
    const file = await window.api.selectFile();
    if (file) onFileSelected(file);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={handleDrop}
      onClick={pickFile}
      className={cn(
        'card flex flex-col items-center justify-center p-12 border-2 border-dashed cursor-pointer transition-all',
        over
          ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 scale-[1.01]'
          : 'border-slate-300 dark:border-slate-700 hover:border-brand-400 hover:bg-slate-50 dark:hover:bg-slate-800',
      )}
    >
      <div
        className={cn(
          'flex h-16 w-16 items-center justify-center rounded-full transition-colors',
          over
            ? 'bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300'
            : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400',
        )}
      >
        {over ? (
          <ImageIcon className="h-8 w-8" />
        ) : (
          <UploadCloud className="h-8 w-8" />
        )}
      </div>

      <h3 className="mt-5 text-lg font-semibold">
        {over ? 'Suelta para optimizar' : 'Arrastra una imagen aquí'}
      </h3>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        o haz clic para seleccionarla
      </p>
      <p className="mt-4 text-xs text-slate-400 dark:text-slate-500">
        JPG · PNG · WebP · AVIF · GIF · TIFF · BMP
      </p>
    </div>
  );
}
