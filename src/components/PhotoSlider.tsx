import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
  photos: string[];
  alt: string;
}

export function PhotoSlider({ photos, alt }: Props) {
  const [index, setIndex] = useState(0);

  function prev(e: React.MouseEvent) {
    e.stopPropagation();
    setIndex((i) => (i - 1 + photos.length) % photos.length);
  }

  function next(e: React.MouseEvent) {
    e.stopPropagation();
    setIndex((i) => (i + 1) % photos.length);
  }

  return (
    <div className="relative overflow-hidden bg-surface-alt h-52 group">
      <img
        src={photos[index]}
        alt={alt}
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        loading="lazy"
        onError={(e) => {
          const img = e.currentTarget as HTMLImageElement;
          if (!img.dataset.fallbackApplied) {
            img.dataset.fallbackApplied = '1';
            img.src = '/fallback-iskra.png';
          }
        }}
      />

      {photos.length > 1 && (
        <>
          <button
            onClick={prev}
            aria-label="Предыдущее фото"
            className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-white/85 hover:bg-white text-steel border border-line rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <ChevronLeft size={16} strokeWidth={1.5} />
          </button>
          <button
            onClick={next}
            aria-label="Следующее фото"
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-white/85 hover:bg-white text-steel border border-line rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <ChevronRight size={16} strokeWidth={1.5} />
          </button>
        </>
      )}

      {photos.length > 1 && (
        <div className="absolute bottom-2 right-2 bg-white/90 text-steel border border-line text-[11px] tabular-nums px-2 py-0.5">
          {index + 1}/{photos.length}
        </div>
      )}
    </div>
  );
}
