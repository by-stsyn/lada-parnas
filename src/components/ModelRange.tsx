import { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { GiftCluster, SnowDrift, PineCornerSwag, HollySprig } from './NewYearDecor';

interface Spec {
  label: string;
  value: string;
}

interface Model {
  name: string;
  filterKey: string;
  badge?: string;
  tagline: string;
  price: string;
  monthlyFrom: string;
  desc: string;
  img: string;
  specs: Spec[];
  promos: string[];
}

const MODELS: Model[] = [
  {
    name: 'Aura',
    filterKey: 'Aura',
    tagline: 'Бизнес-седан нового поколения',
    price: 'от 1 399 900 ₽',
    monthlyFrom: 'от 15 000 ₽/мес*',
    desc: 'Флагманский седан LADA с просторным салоном, богатым оснащением и представительским характером.',
    img: '/aura.png',
    specs: [
      { label: 'Двигатель', value: '1.8 л / 122 л.с.' },
      { label: 'Разгон 0–100', value: '11.5 с' },
      { label: 'Расход', value: '7.5 л/100 км' },
    ],
    promos: [
      'Выгода до 550 000 ₽',
      'Скидка за кредит до 350 000 ₽',
      'Выгода до 100 000 ₽ в трейд-ин',
      'Скидка по гос. программе 20%',
    ],
  },
  {
    name: 'Granta',
    filterKey: 'Granta',
    badge: 'Хит продаж',
    tagline: 'Надёжность и доступность',
    price: 'от 625 000 ₽',
    monthlyFrom: 'от 4 500 ₽/мес*',
    desc: 'Самый популярный седан России. Экономичный двигатель, просторный салон, богатая комплектация в каждой версии.',
    img: '/granta.png',
    specs: [
      { label: 'Двигатель', value: '1.6 л / 90–106 л.с.' },
      { label: 'Разгон 0–100', value: '11.5–13 с' },
      { label: 'Расход', value: '6.4 л/100 км' },
    ],
    promos: [
      'Выгода 70 000 ₽ в трейд-ин',
      'До 20% выгода по гос. программе',
      'КАСКО в подарок',
      'Продажа за 1 день',
    ],
  },
  {
    name: 'Vesta',
    filterKey: 'Vesta',
    tagline: 'Стиль и комфорт',
    price: 'от 1 130 000 ₽',
    monthlyFrom: 'от 9 000 ₽/мес*',
    desc: 'Современный дизайн, продвинутая мультимедийная система и высокий уровень оснащения по доступной цене.',
    img: '/vesta.png',
    specs: [
      { label: 'Двигатель', value: '1.6–1.8 л / 106–122 л.с.' },
      { label: 'Разгон 0–100', value: '10.2–11.8 с' },
      { label: 'Расход', value: '7.1 л/100 км' },
    ],
    promos: [
      'Выгода 100 000 ₽ в трейд-ин',
      'До 20% выгода по гос. программе',
      'Тариф «LADA Выгодный» от 0,01%',
    ],
  },
  {
    name: 'Iskra',
    filterKey: 'Iskra',
    tagline: 'Городской хэтчбек',
    price: 'от 1 030 000 ₽',
    monthlyFrom: 'от 8 000 ₽/мес*',
    desc: 'Компактный и манёвренный городской автомобиль с современным дизайном и экономичным мотором.',
    img: '/iskra.png',
    specs: [
      { label: 'Двигатель', value: '1.6 л / 113 л.с.' },
      { label: 'Разгон 0–100', value: '10.5 с' },
      { label: 'Расход', value: '6.9 л/100 км' },
    ],
    promos: [
      'До 20% выгода по гос. программе',
      'Выгода до 80 000 ₽ в трейд-ин',
      'Первый взнос от 0 ₽',
      'Продажа за 1 день',
    ],
  },
  {
    name: 'Largus',
    filterKey: 'Largus',
    tagline: 'Пространство и практичность',
    price: 'от 1 137 000 ₽',
    monthlyFrom: 'от 8 000 ₽/мес*',
    desc: 'Семиместный универсал для большой семьи и активного образа жизни. Максимальный объём багажного отделения.',
    img: '/largus.png',
    specs: [
      { label: 'Двигатель', value: '1.6 л / 106 л.с.' },
      { label: 'Мест', value: '5 или 7' },
      { label: 'Расход', value: '7.9 л/100 км' },
    ],
    promos: [
      'До 20% выгода по гос. программе',
      'Выгода до 100 000 ₽ в трейд-ин',
      'Выгода в лизинг до 570 000 ₽',
    ],
  },
  {
    name: 'Niva Legend',
    filterKey: 'Niva Legend',
    tagline: 'Легенда бездорожья',
    price: 'от 739 200 ₽',
    monthlyFrom: 'от 7 500 ₽/мес*',
    desc: 'Культовый внедорожник с постоянным полным приводом и понижающей передачей. Покоряет любое бездорожье уже 45 лет.',
    img: '/niva-legend.png',
    specs: [
      { label: 'Двигатель', value: '1.7 л / 83 л.с.' },
      { label: 'Привод', value: 'Постоянный 4WD' },
      { label: 'Расход', value: '10.1 л/100 км' },
    ],
    promos: [
      'Доп. оборудование в подарок',
      'До 20% выгода по гос. программе',
      'Продажа за 1 день',
    ],
  },
  {
    name: 'Niva Travel',
    filterKey: 'Niva Travel',
    tagline: 'Современный внедорожник',
    price: 'от 950 000 ₽',
    monthlyFrom: 'от 8 500 ₽/мес*',
    desc: 'Современный дизайн и улучшенная эргономика при сохранении легендарных внедорожных качеств NIVA.',
    img: '/niva-travel.png',
    specs: [
      { label: 'Двигатель', value: '1.7 л / 80 л.с.' },
      { label: 'Привод', value: 'Постоянный 4WD' },
      { label: 'Расход', value: '10.9 л/100 км' },
    ],
    promos: [
      'До 20% выгода по гос. программе',
      'Выгода до 90 000 ₽ в трейд-ин',
      'Продажа за 1 день',
    ],
  },
];

interface Props {
  onSelectModel: (model: string) => void;
}

const SLIDE_INTERVAL = 12000;

export function ModelRange({ onSelectModel }: Props) {
  const [active, setActive] = useState(0);
  const [animDir, setAnimDir] = useState<'left' | 'right' | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStartX = useRef<number | null>(null);

  const model = MODELS[active];

  const goTo = useCallback(
    (idx: number, dir: 'left' | 'right' = 'right') => {
      if (isTransitioning || idx === active) return;
      setIsTransitioning(true);
      setAnimDir(dir);
      setTimeout(() => {
        setActive(idx);
        setTimeout(() => {
          setIsTransitioning(false);
          setAnimDir(null);
        }, 450);
      }, 150);
    },
    [isTransitioning, active]
  );

  const next = useCallback(() => goTo((active + 1) % MODELS.length, 'right'), [active, goTo]);
  const prev = useCallback(() => goTo((active - 1 + MODELS.length) % MODELS.length, 'left'), [active, goTo]);

  useEffect(() => {
    MODELS.forEach((m) => {
      const preload = new Image();
      preload.src = encodeURI(m.img);
    });
  }, []);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(next, SLIDE_INTERVAL);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [active, next]);

  function onTouchStart(e: React.TouchEvent) {
    if (isTransitioning) return;
    touchStartX.current = e.touches[0].clientX;
  }

  function onTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 40) {
      if (dx < 0) next();
      else prev();
    }
    touchStartX.current = null;
  }

  function selectModel(idx: number) {
    if (idx === active) return;
    goTo(idx, idx > active ? 'right' : 'left');
  }

  function goToCatalog() {
    onSelectModel(model.filterKey);
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  }

  const isExiting = !!animDir;

  return (
    <section id="models" className="bg-surface border-t border-line py-16 md:py-20 scroll-mt-[104px] overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="mb-8 md:mb-10 flex items-end justify-between gap-6">
          <div>
            <p className="lada-eyebrow mb-2">Официальный дилер</p>
            <h2 className="lada-h2 mb-3">Модельный ряд LADA</h2>
            <p className="text-[16px] text-body max-w-2xl">
              Найдите свой идеальный автомобиль — от городского хэтчбека до настоящего внедорожника
            </p>
          </div>
          <GiftCluster preset="grand" withCandyCane className="hidden md:inline-flex mb-1 flex-shrink-0" />
        </div>

        {/* Flat underline model tabs */}
        <div className="flex gap-6 md:gap-8 border-b border-line-strong mb-8 overflow-x-auto scrollbar-hide">
          {MODELS.map((m, i) => (
            <button
              key={m.name}
              onClick={() => selectModel(i)}
              className={`flex-shrink-0 pb-3 -mb-px text-[13px] md:text-[14px] uppercase tracking-[0.04em] whitespace-nowrap transition-colors border-b-2 ${
                active === i
                  ? 'border-lada text-steel font-bold'
                  : 'border-transparent text-muted font-normal hover:text-steel'
              }`}
            >
              {m.name}
            </button>
          ))}
        </div>

        {/* Main flat showcase */}
        <div className="relative">
          <SnowDrift variant="card" />
          <PineCornerSwag position="top-right" baubleColor="striped" className="hidden sm:block" />
          <div
            className="bg-white border border-line grid grid-cols-1 lg:grid-cols-[44%_56%] overflow-hidden select-none"
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
          {/* Photo panel */}
          <div className="relative h-64 sm:h-80 lg:h-[520px] lg:order-2 bg-surface-alt overflow-hidden group">
            <img
              key={model.name}
              src={encodeURI(model.img)}
              alt={`LADA ${model.name}`}
              decoding="async"
              className={`w-full h-full object-cover transition-opacity duration-500 ease-in-out ${
                isExiting ? 'opacity-0' : 'opacity-100'
              }`}
            />

            <button
              onClick={prev}
              aria-label="Предыдущая модель"
              className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 md:w-10 md:h-10 flex items-center justify-center rounded-full bg-white/85 hover:bg-white text-steel border border-line transition-colors"
            >
              <ChevronLeft size={20} strokeWidth={1.5} />
            </button>
            <button
              onClick={next}
              aria-label="Следующая модель"
              className="absolute right-3 md:right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 md:w-10 md:h-10 flex items-center justify-center rounded-full bg-white/85 hover:bg-white text-steel border border-line transition-colors"
            >
              <ChevronRight size={20} strokeWidth={1.5} />
            </button>

            <div className="absolute bottom-0 inset-x-0 h-[2px] bg-line z-20">
              <div key={active} className="h-full bg-lada animate-progress" />
            </div>
          </div>

          {/* Info panel */}
          <div
            className={`p-6 md:p-10 lg:order-1 flex flex-col justify-between transition-opacity duration-300 ${
              isExiting ? 'opacity-0' : 'opacity-100'
            }`}
          >
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="text-[12px] font-bold uppercase tracking-[0.06em] text-muted">
                  {model.tagline}
                </span>
                {model.badge && (
                  <>
                    <span className="text-line-strong" aria-hidden="true">·</span>
                    <span className="text-[12px] font-bold uppercase tracking-[0.06em] text-lada">
                      {model.badge}
                    </span>
                  </>
                )}
              </div>

              <h3 className="text-[26px] md:text-[32px] font-light uppercase tracking-[0.02em] leading-[1.2] text-steel mb-3">
                LADA {model.name}
              </h3>

              <p className="text-[15px] text-body leading-[1.45] mb-6">{model.desc}</p>

              {/* Engineering hairline specs table */}
              <div className="border-t border-b border-line divide-y divide-line mb-6">
                {model.specs.map(({ label, value }) => (
                  <div key={label} className="flex items-baseline justify-between py-2.5 gap-4">
                    <span className="text-[12px] uppercase tracking-[0.04em] text-subtle">
                      {label}
                    </span>
                    <span className="text-[16px] font-normal text-steel tabular-nums text-right">
                      {value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Quiet promos list */}
              <div className="mb-6">
                <p className="text-[12px] font-bold uppercase tracking-[0.06em] text-subtle mb-2.5 inline-flex items-center gap-1.5">
                  Действующие предложения
                  <HollySprig size="sm" />
                </p>
                <ul className="space-y-1.5">
                  {model.promos.map((text) => (
                    <li key={text} className="flex items-baseline gap-2.5 text-[14px] text-body">
                      <span className="w-1.5 h-[1.5px] bg-lada flex-shrink-0 translate-y-[-3px]" aria-hidden="true" />
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-5 border-t border-line">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
                <div>
                  <p className="text-[12px] uppercase tracking-[0.04em] text-subtle mb-0.5">Цена</p>
                  <p className="text-[22px] md:text-[26px] font-bold text-steel tabular-nums leading-none">
                    {model.price}
                    <sup className="text-[11px] font-normal text-footnote ml-0.5">¹</sup>
                  </p>
                </div>
                <p className="text-[15px] font-bold text-lada tabular-nums">
                  {model.monthlyFrom}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button onClick={goToCatalog} className="lada-btn-primary">
                  В наличии
                </button>
                <button onClick={goToCatalog} className="lada-btn-secondary">
                  Подробнее
                </button>
              </div>
            </div>
          </div>
          </div>
        </div>

        {/* Minimal line pagination */}
        <div className="flex justify-center gap-2 mt-6">
          {MODELS.map((m, i) => (
            <button
              key={m.name}
              onClick={() => selectModel(i)}
              aria-label={`Показать LADA ${m.name}`}
              className={`h-[2px] transition-all duration-300 ${
                active === i ? 'bg-lada w-8' : 'bg-line-strong w-3 hover:bg-subtle'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
