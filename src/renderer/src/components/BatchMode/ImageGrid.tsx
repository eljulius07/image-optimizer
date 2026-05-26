import { useEffect, useState } from 'react';
import type { ImageFile } from '../../../../shared/types';
import { FormatBadge } from '../Shared/FormatBadge';
import { formatBytes, formatDimensions } from '../../utils/format';
import { ImageOff } from 'lucide-react';

interface ImageGridProps {
  images: ImageFile[];
}

export function ImageGrid({ images }: ImageGridProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
      {images.map((img) => (
        <ImageCard key={img.id} image={img} />
      ))}
    </div>
  );
}

function ImageCard({ image }: { image: ImageFile }) {
  const [thumb, setThumb] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    window.api.getThumbnail(image.path).then((t) => {
      if (!alive) return;
      if (t) setThumb(t);
      else setFailed(true);
    });
    return () => {
      alive = false;
    };
  }, [image.path]);

  return (
    <div className="card overflow-hidden">
      <div className="aspect-square bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden">
        {thumb ? (
          <img src={thumb} alt={image.name} className="h-full w-full object-cover" />
        ) : failed ? (
          <ImageOff className="h-8 w-8 text-slate-400" />
        ) : (
          <div className="h-6 w-6 rounded-full border-2 border-slate-300 border-t-brand-500 animate-spin" />
        )}
      </div>
      <div className="p-2.5 space-y-1">
        <div className="text-xs font-medium truncate" title={image.name}>
          {image.name}
        </div>
        <div className="flex items-center justify-between gap-1">
          <FormatBadge format={image.format} className="text-[10px]" />
          <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            {formatBytes(image.sizeBytes)}
          </span>
        </div>
        <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
          {formatDimensions(image.width, image.height)}
        </div>
      </div>
    </div>
  );
}
