import { DEALER_PHONE_HREF } from '../utils/phone';
import { trackPhoneClick } from '../utils/sendLead';
import { HeroOrnaments, SnowDrift } from './NewYearDecor';

// Previous summer/autumn photo preserved at '/hero-iskra.png' for easy rollback
const HERO_IMAGE_URL = '/assets/aistudio/Gemini_Generated_Image_59bc99934e19eb1b_9d605554.jpeg';

export function Hero() {
  function scrollToCatalog() {
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <section className="relative overflow-hidden bg-[#182230] min-h-[560px] md:min-h-[620px] flex items-center">
      <div
        className="absolute inset-0 bg-cover bg-[position:66%_center] sm:bg-[position:62%_center]"
        style={{ backgroundImage: `url('${HERO_IMAGE_URL}')` }}
        aria-hidden="true"
      />

      {/* Strong left-to-right dark slate scrim for crisp white text contrast over snow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(14, 22, 34, 0.88) 0%, rgba(14, 22, 34, 0.76) 36%, rgba(14, 22, 34, 0.34) 64%, rgba(14, 22, 34, 0.06) 100%)',
        }}
        aria-hidden="true"
      />
      {/* Extra mobile vertical contrast veil over bright snow */}
      <div
        className="absolute inset-0 sm:hidden"
        style={{
          background:
            'linear-gradient(180deg, rgba(14, 22, 34, 0.62) 0%, rgba(14, 22, 34, 0.56) 60%, rgba(14, 22, 34, 0.72) 100%)',
        }}
        aria-hidden="true"
      />

      <HeroOrnaments />

      <div className="relative max-w-7xl mx-auto px-4 md:px-6 pt-20 pb-14 md:py-24 w-full">
        <div className="max-w-xl" style={{ textShadow: '0 2px 14px rgba(0, 0, 0, 0.42)' }}>
          <div className="flex items-center gap-3 mb-5">
            <span className="w-[2px] h-3.5 bg-lada flex-shrink-0" aria-hidden="true" />
            <span className="text-[12px] font-normal uppercase tracking-[0.08em] text-white/95">
              Официальный дилер · Санкт-Петербург, Парнас
            </span>
          </div>

          <h1
            className="text-[34px] sm:text-[42px] md:text-[48px] font-light uppercase text-white leading-[1.2] tracking-[0.03em] mb-4"
            style={{ textWrap: 'balance' }}
          >
            Новые автомобили LADA
          </h1>

          <p className="text-[16px] md:text-[18px] font-normal text-white/95 leading-[1.4] mb-2">
            В наличии на Парнасе. Выдача за&nbsp;1&nbsp;день.
          </p>

          <p className="text-[16px] md:text-[20px] font-normal text-white leading-[1.4] mb-7">
            Выгода до{' '}
            <strong className="font-bold tabular-nums">
              300&nbsp;000&nbsp;₽<sup className="text-[11px] font-normal ml-0.5">¹</sup>
            </strong>
            {' '}· кредит от{' '}
            <strong className="font-bold text-[#ff9457] tabular-nums">0,01%</strong>
          </p>

          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-y-1.5 sm:gap-x-4 text-[13px] md:text-[14px] text-white/95 mb-9">
            <span>Более 50 авто с ПТС</span>
            <span className="text-white/45 hidden sm:inline" aria-hidden="true">|</span>
            <span>Выдача за 1 день</span>
            <span className="text-white/45 hidden sm:inline" aria-hidden="true">|</span>
            <span>Официальная гарантия</span>
          </div>

          <div
            className="flex flex-col sm:flex-row gap-3.5 sm:gap-4 w-full sm:w-auto"
            style={{ textShadow: 'none' }}
          >
            <button
              onClick={scrollToCatalog}
              className="lada-btn-primary w-full sm:w-auto ring-1 ring-white/25"
            >
              Выбрать автомобиль
            </button>
            <a
              href={DEALER_PHONE_HREF}
              onClick={trackPhoneClick}
              className="lada-btn-outline-light !bg-[#0f1824]/65 backdrop-blur-[3px] w-full sm:w-auto hover:!bg-white hover:!text-steel"
            >
              Позвонить
            </a>
          </div>
        </div>
      </div>
      <SnowDrift variant="hero-bottom" />
    </section>
  );
}
