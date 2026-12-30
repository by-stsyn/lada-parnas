import { DEALER_PHONE_HREF } from '../utils/phone';
import { trackPhoneClick } from '../utils/sendLead';

export function Hero() {
  function scrollToCatalog() {
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <section className="relative overflow-hidden bg-[#262626] min-h-[560px] md:min-h-[620px] flex items-center">
      <div
        className="absolute inset-0 bg-cover bg-[position:75%_center] sm:bg-center"
        style={{ backgroundImage: "url('/hero-iskra.png')" }}
        aria-hidden="true"
      />

      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(22, 25, 29, 0.78) 0%, rgba(22, 25, 29, 0.56) 45%, rgba(22, 25, 29, 0.16) 100%)',
        }}
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-[#16191d]/40 sm:hidden" aria-hidden="true" />

      <div className="relative max-w-7xl mx-auto px-4 md:px-6 py-16 md:py-24 w-full">
        <div className="max-w-xl">
          <div className="flex items-center gap-3 mb-5">
            <span className="w-[2px] h-3.5 bg-lada flex-shrink-0" aria-hidden="true" />
            <span className="text-[12px] font-normal uppercase tracking-[0.08em] text-white/80">
              Официальный дилер · Санкт-Петербург, Парнас
            </span>
          </div>

          <h1
            className="text-[34px] sm:text-[42px] md:text-[48px] font-light uppercase text-white leading-[1.2] tracking-[0.03em] mb-4"
            style={{ textWrap: 'balance' }}
          >
            Новые автомобили LADA
          </h1>

          <p className="text-[16px] md:text-[18px] font-normal text-white/90 leading-[1.4] mb-2">
            В наличии на Парнасе. Выдача за&nbsp;1&nbsp;день.
          </p>

          <p className="text-[16px] md:text-[20px] font-normal text-white leading-[1.4] mb-7">
            Выгода до{' '}
            <strong className="font-bold tabular-nums">
              300&nbsp;000&nbsp;₽<sup className="text-[11px] font-normal ml-0.5">¹</sup>
            </strong>
            {' '}· кредит от{' '}
            <strong className="font-bold text-lada tabular-nums">0,01%</strong>
          </p>

          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-y-1.5 sm:gap-x-4 text-[13px] md:text-[14px] text-white/85 mb-9">
            <span>Более 50 авто с ПТС</span>
            <span className="text-white/35 hidden sm:inline" aria-hidden="true">|</span>
            <span>Выдача за 1 день</span>
            <span className="text-white/35 hidden sm:inline" aria-hidden="true">|</span>
            <span>Официальная гарантия</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full sm:w-auto">
            <button onClick={scrollToCatalog} className="lada-btn-primary w-full sm:w-auto">
              Выбрать автомобиль
            </button>
            <a
              href={DEALER_PHONE_HREF}
              onClick={trackPhoneClick}
              className="lada-btn-outline-light w-full sm:w-auto"
            >
              Позвонить
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
