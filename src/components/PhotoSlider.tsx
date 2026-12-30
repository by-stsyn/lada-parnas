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
    <div className="relative overflow-hidden bg-gray-100 h-52 group">
      <img
        src={photos[index]}
        alt={alt}
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        loading="lazy"
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).src =
            'https://stackblitz.com/storage/blobs/eyJfcmFpbHMiOnsiZGF0YSI6MTU3Mzc1MjQxLCJwdXIiOiJibG9iX2lkIn19--f2f2b6ef71f010870d9dbb95df757913f2fa67b6/heroph.png';
        }}
      />

      {photos.length > 1 && (
        <>
          <button
            onClick={prev}
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={next}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <ChevronRight size={16} />
          </button>
        </>
      )}

      {/* Counter bottom-right */}
      {photos.length > 1 && (
        <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-0.5 rounded-full">
          {index + 1}/{photos.length}
        </div>
      )}
    </div>
  );
}
