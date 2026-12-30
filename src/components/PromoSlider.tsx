import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SnowDrift, PineCornerSwag, GiftCluster } from './NewYearDecor';

const BANNERS = [
  {
    id: 1,
    imageDesktop: '/promo_banner1.png',
    imageMobile: '/promo_banner1_mob.png',
    model: 'Iskra',
  },
  {
    id: 2,
    imageDesktop: '/promo_banner2.png',
    imageMobile: '/promo_banner2_mob.png',
    model: 'Niva Travel',
  },
  {
    id: 3,
    imageDesktop: '/promo_banner3.png',
    imageMobile: '/promo_banner3.png',
    model: 'Niva Legend',
  },
];

interface PromoSliderProps {
  onSelectModel?: (model: string) => void;
}

export function PromoSlider({ onSelectModel }: PromoSliderProps) {
  const [current, setCurrent] = useState(0);
  const [touchStartX, setTouchStartX] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev === BANNERS.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, [current]);

  const next = () => setCurrent((c) => (c === BANNERS.length - 1 ? 0 : c + 1));
  const prev = () => setCurrent((c) => (c === 0 ? BANNERS.length - 1 : c - 1));

  const handleTouchStart = (e: React.TouchEvent) => setTouchStartX(e.touches[0].clientX);
  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEndX = e.changedTouches[0].clientX;
    if (touchStartX - touchEndX > 50) next();
    if (touchEndX - touchStartX > 50) prev();
  };

  const handleBannerClick = (e: React.MouseEvent, model: string) => {
    e.preventDefault();
    onSelectModel?.(model);
    const catalogEl = document.getElementById('catalog') || document.querySelector('.catalog-section');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollBy({ top: 600, behavior: 'smooth' });
    }
  };

  return (
    <section className="bg-white py-10 md:py-14 overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="relative">
          <SnowDrift variant="card" />
          <PineCornerSwag position="top-left" baubleColor="red" className="hidden sm:block" />
          <PineCornerSwag position="top-right" baubleColor="gold" className="hidden sm:block" />
          <GiftCluster preset="trio" withCandyCane className="hidden md:inline-flex absolute -bottom-3 right-6 z-30" />
          <div
            className="relative w-full overflow-hidden border border-line bg-surface group cursor-pointer"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
          <img
            src={BANNERS[0].imageMobile}
            alt=""
            className="w-full h-auto opacity-0 pointer-events-none block md:hidden"
          />
          <img
            src={BANNERS[0].imageDesktop}
            alt=""
            className="w-full h-auto opacity-0 pointer-events-none hidden md:block"
          />

          {BANNERS.map((banner, index) => (
            <a
              key={banner.id}
              href="#catalog"
              onClick={(e) => handleBannerClick(e, banner.model)}
              className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                index === current ? 'opacity-100 z-10' : 'opacity-0 z-0'
              }`}
            >
              <picture>
                <source media="(min-width: 768px)" srcSet={banner.imageDesktop} />
                <img
                  src={banner.imageMobile}
                  alt={`LADA ${banner.model}`}
                  className="w-full h-full object-cover"
                />
              </picture>
            </a>
          ))}

          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              prev();
            }}
            aria-label="Предыдущий баннер"
            className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 md:w-10 md:h-10 flex items-center justify-center bg-white/85 hover:bg-white text-steel border border-line rounded-full opacity-90 md:opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <ChevronLeft className="w-5 h-5" strokeWidth={1.5} />
          </button>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              next();
            }}
            aria-label="Следующий баннер"
            className="absolute right-3 md:right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 md:w-10 md:h-10 flex items-center justify-center bg-white/85 hover:bg-white text-steel border border-line rounded-full opacity-90 md:opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <ChevronRight className="w-5 h-5" strokeWidth={1.5} />
          </button>

          <div className="absolute bottom-3 md:bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
            {BANNERS.map((banner, index) => (
              <button
                key={banner.id}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setCurrent(index);
                }}
                aria-label={`Показать баннер ${index + 1}: LADA ${banner.model}`}
                className={`h-[3px] transition-all duration-300 ${
                  index === current ? 'w-8 bg-lada' : 'w-4 bg-white/60 hover:bg-white'
                }`}
              />
            ))}
          </div>
          </div>
        </div>
      </div>
    </section>
  );
}
