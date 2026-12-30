import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const BANNERS =[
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
  }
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
  },[current]);

  const handleUserInteraction = (action: () => void) => {
    action();
  };

  const next = () => setCurrent(current === BANNERS.length - 1 ? 0 : current + 1);
  const prev = () => setCurrent(current === 0 ? BANNERS.length - 1 : current - 1);

  const handleTouchStart = (e: React.TouchEvent) => setTouchStartX(e.touches[0].clientX);
  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEndX = e.changedTouches[0].clientX;
    if (touchStartX - touchEndX > 50) handleUserInteraction(next);
    if (touchEndX - touchStartX > 50) handleUserInteraction(prev);
  };

  const handleBannerClick = (e: React.MouseEvent, model: string) => {
    e.preventDefault();
    if (onSelectModel) {
      onSelectModel(model);
    }
    const catalogEl = document.getElementById('catalog') || document.querySelector('.catalog-section');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollBy({ top: 600, behavior: 'smooth' });
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 md:pt-12">
      <div 
        className="relative w-full rounded-2xl md:rounded-3xl overflow-hidden shadow-sm group bg-gray-100 cursor-pointer"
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
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === current ? 'opacity-100 z-10' : 'opacity-0 z-0'
            }`}
          >
            <div className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-black/40 to-transparent z-10 pointer-events-none" />
            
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
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleUserInteraction(prev); }}
          aria-label="Предыдущий баннер"
          className="absolute left-1.5 md:left-5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 md:w-12 md:h-12 flex items-center justify-center bg-white/20 hover:bg-white/90 text-white hover:text-onyx rounded-full opacity-100 md:opacity-0 group-hover:opacity-100 transition-all backdrop-blur-sm shadow-sm"
        >
          <ChevronLeft className="w-5 h-5 md:w-7 md:h-7" />
        </button>
        <button
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleUserInteraction(next); }}
          aria-label="Следующий баннер"
          className="absolute right-1.5 md:right-5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 md:w-12 md:h-12 flex items-center justify-center bg-white/20 hover:bg-white/90 text-white hover:text-onyx rounded-full opacity-100 md:opacity-0 group-hover:opacity-100 transition-all backdrop-blur-sm shadow-sm"
        >
          <ChevronRight className="w-5 h-5 md:w-7 md:h-7" />
        </button>

        <div className="absolute bottom-2 md:bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-1.5 md:gap-2">
          {BANNERS.map((banner, index) => (
            <button
              key={banner.id}
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleUserInteraction(() => setCurrent(index)); }}
              aria-label={`Показать баннер ${index + 1}: LADA ${banner.model}`}
              className={`transition-all duration-300 rounded-full shadow-sm ${
                index === current ? 'w-6 h-1.5 md:w-8 md:h-2 bg-lada' : 'w-1.5 h-1.5 md:w-2 md:h-2 bg-white/50 hover:bg-white'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
