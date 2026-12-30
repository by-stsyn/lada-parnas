import { CheckCircle, ChevronRight, ArrowDown } from 'lucide-react';
import { DEALER_PHONE_HREF } from '../utils/phone';
import { trackPhoneClick } from '../utils/sendLead';

export function Hero() {
  function scrollToCatalog() {
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <section className="relative overflow-hidden bg-onyx min-h-[580px] md:min-h-[600px] flex flex-col justify-center">
      <div
        className="absolute inset-0 bg-cover bg-[position:75%_center] sm:bg-center"
        style={{
          backgroundImage: "url('/hero-iskra.png')"
        }}
      />
      
      <div className="absolute inset-0 bg-gradient-to-r from-onyx/95 via-onyx/85 to-onyx/30 sm:via-onyx/75 sm:to-onyx/20" />
      
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-onyx/80 to-transparent" />

      <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-lada" />

      <div className="relative max-w-7xl mx-auto px-4 py-12 md:py-28 w-full">
        <div className="max-w-xl">

          <div className="flex items-center gap-2 mb-4 md:mb-5">
            <span className="bg-lada text-white text-[9px] md:text-[11px] font-bold px-2.5 md:px-3 py-1 uppercase tracking-[0.1em] md:tracking-[0.15em] rounded-sm whitespace-nowrap">
              Официальный дилер
            </span>
            <span className="text-gray-400 text-[11px] md:text-sm truncate">
              Санкт-Петербург · Парнас
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-[1.1] mb-3 md:mb-4 tracking-tight">
            Новые<br />
            автомобили<br />
            <span className="text-lada">LADA</span>
          </h1>

          <p className="text-gray-300 text-sm md:text-xl mb-2 leading-relaxed">
            В наличии на Парнасе. Выдача за&nbsp;1&nbsp;день.
          </p>
          
          <p className="text-white text-base md:text-2xl font-bold mb-6 md:mb-8 leading-snug">
            Выгода до{' '}
            <span className="text-lada">300&nbsp;000&nbsp;₽<sup className="text-[10px] md:text-sm font-normal ml-0.5">¹</sup></span>
            <br className="sm:hidden" />
            {' '}+ кредит от{' '}
            <span className="text-lada">0,01%</span>
          </p>

          {/* UTP bullets: на мобилках в столбик (flex-col), на ПК в линию (sm:flex-row) */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2.5 sm:gap-x-4 sm:gap-y-2 mb-8 md:mb-10">
            {['Более 50 авто с ПТС', 'Выдача за 1 день', 'Официальная гарантия'].map((item) => (
              <div key={item} className="flex items-center gap-2 text-gray-300 text-[13px] md:text-sm font-medium">
                <CheckCircle size={14} className="text-lada flex-shrink-0" />
                {item}
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full sm:w-auto">
            <button
              onClick={scrollToCatalog}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-lada text-white px-7 py-3.5 md:py-4 rounded-full font-bold text-sm md:text-base hover:bg-orange-600 active:scale-95 transition-all shadow-md hover:shadow-lada/30 hover:shadow-lg"
            >
              Выбрать автомобиль <ChevronRight size={17} />
            </button>
            <a
              href={DEALER_PHONE_HREF}
              onClick={trackPhoneClick}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border-2 border-white/20 text-white px-6 py-3.5 md:py-4 rounded-full font-semibold text-sm md:text-base hover:bg-white/10 hover:border-white/40 active:scale-95 transition-all"
            >
              Позвонить
            </a>
          </div>

        </div>
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-white/40 animate-bounce pointer-events-none">
        <ArrowDown size={18} />
      </div>
    </section>
  );
}
