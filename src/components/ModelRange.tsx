import { useState, useEffect, useRef, useCallback } from 'react';
import { 
  ChevronRight, ChevronLeft, Flame, Zap, Shield, Users, Gauge, Fuel,
  Percent, Gift, RefreshCw, Banknote, FileCheck
} from 'lucide-react';

interface Promo {
  text: string;
  icon: React.ElementType;
}

interface Spec {
  icon: React.ElementType;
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
  promos: Promo[];
}

const MODELS: Model[] = [
  { name: 'Aura', filterKey: 'Aura', tagline: 'Бизнес-седан нового поколения', price: 'от 1 399 900 ₽', monthlyFrom: 'от 15 000 ₽/мес*', desc: 'Флагманский седан LADA с просторным салоном, богатым оснащением и представительским характером.', img: '/aura.png', specs: [ { icon: Gauge, label: 'Двигатель', value: '1.8 л / 122 л.с.' }, { icon: Zap, label: 'Разгон 0–100', value: '11.5 с' }, { icon: Fuel, label: 'Расход', value: '7.5 л/100 км' } ], promos: [ { text: 'Выгода до 550 000 ₽', icon: Banknote }, { text: 'Скидка за кредит до 350 000 ₽', icon: FileCheck }, { text: 'Выгода до 100 000 ₽ в трейд-ин', icon: RefreshCw }, { text: 'Скидка по гос. программе 20%', icon: Percent } ] },
  { name: 'Granta', filterKey: 'Granta', badge: 'ХИТ ПРОДАЖ', tagline: 'Надёжность и доступность', price: 'от 625 000 ₽', monthlyFrom: 'от 4 500 ₽/мес*', desc: 'Самый популярный седан России. Экономичный двигатель, просторный салон, богатая комплектация в каждой версии.', img: '/granta.png', specs: [ { icon: Gauge, label: 'Двигатель', value: '1.6 л / 90–106 л.с.' }, { icon: Zap, label: 'Разгон 0–100', value: '11.5–13 с' }, { icon: Fuel, label: 'Расход', value: '6.4 л/100 км' } ], promos: [ { text: 'Выгода 70 000 ₽ в трейд-ин', icon: RefreshCw }, { text: 'До 20% выгода по гос.программе', icon: Percent }, { text: 'КАСКО в подарок', icon: Gift }, { text: 'Продажа за 1 день', icon: Zap } ] },
  { name: 'Vesta', filterKey: 'Vesta', tagline: 'Стиль и комфорт', price: 'от 1 130 000 ₽', monthlyFrom: 'от 9 000 ₽/мес*', desc: 'Современный дизайн, продвинутая мультимедийная система и высокий уровень оснащения по доступной цене.', img: '/vesta.png', specs: [ { icon: Gauge, label: 'Двигатель', value: '1.6–1.8 л / 106–122 л.с.' }, { icon: Zap, label: 'Разгон 0–100', value: '10.2–11.8 с' }, { icon: Fuel, label: 'Расход', value: '7.1 л/100 км' } ], promos: [ { text: 'Выгода 100 000 ₽ в трейд-ин', icon: RefreshCw }, { text: 'До 20% выгода по гос.программе', icon: Percent }, { text: 'Тариф "LADA Выгодный" от 0,01%', icon: FileCheck } ] },
  { name: 'Iskra', filterKey: 'Iskra', tagline: 'Городской хэтчбек', price: 'от 1 030 000 ₽', monthlyFrom: 'от 8 000 ₽/мес*', desc: 'Компактный и манёвренный городской автомобиль с современным дизайном и экономичным мотором.', img: '/iskra.png', specs: [ { icon: Gauge, label: 'Двигатель', value: '1.6 л / 113 л.с.' }, { icon: Zap, label: 'Разгон 0–100', value: '10.5 с' }, { icon: Fuel, label: 'Расход', value: '6.9 л/100 км' } ], promos: [ { text: 'До 20% выгода по гос.программе', icon: Percent }, { text: 'Выгода до 80 000 ₽ в трейд-ин', icon: RefreshCw }, { text: 'Первый взнос от 0 ₽', icon: Banknote }, { text: 'Продажа за 1 день', icon: Zap } ] },
  { name: 'Largus', filterKey: 'Largus', tagline: 'Пространство и практичность', price: 'от 1 137 000 ₽', monthlyFrom: 'от 8 000 ₽/мес*', desc: 'Семиместный универсал для большой семьи и активного образа жизни. Максимальный объём багажного отделения.', img: '/largus.png', specs: [ { icon: Gauge, label: 'Двигатель', value: '1.6 л / 106 л.с.' }, { icon: Users, label: 'Мест', value: '5 или 7' }, { icon: Fuel, label: 'Расход', value: '7.9 л/100 км' } ], promos: [ { text: 'До 20% выгода по гос.программе', icon: Percent }, { text: 'Выгода до 100 000 ₽ в трейд-ин', icon: RefreshCw }, { text: 'Выгода в лизинг до 570 000 ₽', icon: FileCheck } ] },
  { name: 'Niva Legend', filterKey: 'Niva Legend', tagline: 'Легенда бездорожья', price: 'от 739 200 ₽', monthlyFrom: 'от 7 500 ₽/мес*', desc: 'Культовый внедорожник с постоянным полным приводом и понижающей передачей. Покоряет любое бездорожье уже 45 лет.', img: '/niva-legend.png', specs: [ { icon: Gauge, label: 'Двигатель', value: '1.7 л / 83 л.с.' }, { icon: Shield, label: 'Привод', value: 'Постоянный 4WD' }, { icon: Fuel, label: 'Расход', value: '10.1 л/100 км' } ], promos: [ { text: 'Доп. оборудование в ПОДАРОК', icon: Gift }, { text: 'До 20% выгода по гос.программе', icon: Percent }, { text: 'Продажа за 1 день', icon: Zap } ] },
  { name: 'Niva Travel', filterKey: 'Niva Travel', tagline: 'Современный внедорожник', price: 'от 950 000 ₽', monthlyFrom: 'от 8 500 ₽/мес*', desc: 'Современный дизайн и улучшенная эргономика при сохранении легендарных внедорожных качеств NIVA.', img: '/niva-travel.png', specs: [ { icon: Gauge, label: 'Двигатель', value: '1.7 л / 80 л.с.' }, { icon: Shield, label: 'Привод', value: 'Постоянный 4WD' }, { icon: Fuel, label: 'Расход', value: '10.9 л/100 км' } ], promos: [ { text: 'До 20% выгода по гос.программе', icon: Percent }, { text: 'Выгода до 90 000 ₽ в трейд-ин', icon: RefreshCw }, { text: 'Продажа за 1 день', icon: Zap } ] },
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

  const goTo = useCallback((idx: number, dir: 'left' | 'right' = 'right') => {
    if (isTransitioning || idx === active) return;
    setIsTransitioning(true);
    setAnimDir(dir);
    setTimeout(() => {
      setActive(idx);
      setTimeout(() => {
        setIsTransitioning(false);
        setAnimDir(null);
      }, 700);
    }, 150);
  }, [isTransitioning, active]);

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
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [active, next]);

  function onTouchStart(e: React.TouchEvent) {
    if (isTransitioning) return;
    touchStartX.current = e.touches[0].clientX;
  }
  function onTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 40) {
      if (dx < 0) {
        next();
      } else {
        prev();
      }
    }
    touchStartX.current = null;
  }

  function selectModel(idx: number) {
    if (idx === active) return;
    const dir = idx > active ? 'right' : 'left';
    goTo(idx, dir);
  }

  function goToCatalog() {
    onSelectModel(model.filterKey);
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  }

  const isExiting = !!animDir;

  return (
    <section id="models" className="bg-gray-50 py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-10 text-center md:text-left">
          <p className="text-lada text-[11px] font-bold uppercase tracking-[0.2em] mb-3">Официальный дилер</p>
          <h2 className="text-3xl md:text-5xl font-black text-onyx uppercase tracking-tight mb-4 leading-none">Модельный ряд LADA</h2>
          <p className="text-gray-500 text-sm md:text-base max-w-2xl mx-auto md:mx-0">Найдите свой идеальный автомобиль — от городского хэтчбека до настоящего внедорожника</p>
        </div>
        <div className="flex gap-2.5 mb-8 overflow-x-auto pb-2 -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap scrollbar-hide">
          {MODELS.map((m, i) => (
            <button key={m.name} onClick={() => selectModel(i)} className={`flex-shrink-0 px-5 py-2.5 rounded-full text-sm font-bold transition-all duration-300 ${active === i ? 'bg-onyx text-white shadow-md scale-105' : 'bg-white text-gray-500 border border-gray-200 hover:border-gray-300 hover:text-onyx'}`}>
              {m.name}
            </button>
          ))}
        </div>
        <div className="relative bg-graphite rounded-3xl overflow-hidden shadow-2xl flex flex-col lg:grid lg:grid-cols-[45%_1fr] lg:h-[620px] select-none border border-white/10" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          
          <div className="relative h-64 lg:h-full lg:order-2 bg-[#2A323A] overflow-hidden group flex-shrink-0">
            <img
              key={model.name}
              src={encodeURI(model.img)}
              alt={`LADA ${model.name}`}
              decoding="async"
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-in-out gpu-layer ${isExiting ? 'scale-110 opacity-0' : 'scale-100 opacity-100'}`}
            />
            
            <div className="absolute inset-0 bg-gradient-to-t from-graphite/90 via-graphite/40 to-transparent lg:bg-gradient-to-r lg:from-graphite/100 lg:via-graphite/0" />
            
            <div className={`absolute bottom-0 left-0 p-6 md:p-10 text-white transition-all duration-500 ease-out gpu-layer ${isExiting ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0 delay-200'}`}>
              {model.badge && (<div className="inline-flex items-center gap-1.5 bg-lada text-white text-[10px] font-black px-3 py-1.5 rounded uppercase tracking-widest mb-4 shadow-sm"><Flame size={12} strokeWidth={3} /> {model.badge}</div>)}
              <h3 className="text-4xl lg:text-5xl font-black uppercase tracking-tight mb-2 leading-none">LADA<br />{model.name}</h3>
              <p className="text-gray-400 text-xs font-bold uppercase tracking-[0.15em]">{model.tagline}</p>
            </div>
            
            <div className="absolute inset-y-0 left-2 lg:left-4 flex items-center z-20"><button onClick={prev} className="w-10 h-10 lg:w-12 lg:h-12 flex items-center justify-center rounded-full bg-black/20 hover:bg-black/50 backdrop-blur-md text-white border border-white/20 transition-all transform hover:-translate-x-1"><ChevronLeft size={24} className="mr-0.5" /></button></div>
            <div className="absolute inset-y-0 right-2 lg:right-4 flex items-center z-20"><button onClick={next} className="w-10 h-10 lg:w-12 lg:h-12 flex items-center justify-center rounded-full bg-black/20 hover:bg-black/50 backdrop-blur-md text-white border border-white/20 transition-all transform hover:translate-x-1"><ChevronRight size={24} className="ml-0.5" /></button></div>
            
            <div className="absolute bottom-0 inset-x-0 h-1 bg-white/10 z-20"><div key={active} className="h-full bg-lada animate-progress" /></div>
          </div>

          <div className="flex flex-col justify-between p-6 md:p-10 lg:order-1 relative z-10 h-full">
            <div className={`transition-all duration-500 ease-out gpu-layer ${isExiting ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}>
              <div className={`flex flex-wrap gap-3 mb-8`}>
                {model.specs.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center gap-3 bg-white/5 hover:bg-white/10 rounded-xl px-4 py-2.5 border border-white/10 transition-colors backdrop-blur-sm">
                    <div className="w-8 h-8 rounded-lg bg-lada/20 flex items-center justify-center flex-shrink-0"><Icon size={16} className="text-lada" /></div>
                    <div>
                      <p className="text-white/50 text-[9px] font-bold uppercase tracking-widest mb-0.5">{label}</p>
                      <p className="text-white text-sm font-bold leading-none">{value}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-4">Ключевые преимущества</p>
                <div className="flex flex-col gap-4">
                  {model.promos.map(({ text, icon: Icon }) => (
                    <div key={text} className="flex items-center gap-4">
                      <div className="w-10 h-10 flex items-center justify-center flex-shrink-0 bg-lada/10 rounded-xl border border-white/10">
                         <Icon className="text-lada" size={20} strokeWidth={2} />
                      </div>
                      <span className="text-white/80 text-sm font-medium leading-tight">{text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className={`mt-8 lg:mt-auto pt-6 border-t border-white/10 transition-all duration-500 ease-out gpu-layer ${isExiting ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0 delay-300'}`}>
              <div className="mb-5">
                <p className="text-white/50 text-[10px] font-bold uppercase tracking-widest mb-1">Цена</p>
                <div className="flex items-baseline gap-2"><p className="text-white text-3xl lg:text-4xl font-black tracking-tight">{model.price}</p><sup className="text-xs text-white/40">¹</sup></div>
                <p className="text-lada text-sm font-bold mt-1">{model.monthlyFrom}<sup className="text-[9px] text-white/40 ml-0.5">¹</sup></p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <button onClick={goToCatalog} className="flex items-center justify-center gap-2 bg-lada text-white px-6 py-3.5 rounded-xl font-bold text-sm hover:bg-orange-600 active:scale-95 transition-all shadow-lg shadow-lada/20 group">
                  <span>В наличии</span><ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </button>
                <button onClick={goToCatalog} className="flex items-center justify-center px-6 py-3.5 rounded-xl font-bold text-sm text-white bg-white/5 border border-white/20 hover:bg-white hover:text-graphite active:scale-95 transition-all">
                  Подробнее
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex justify-center gap-2 mt-6">
          {MODELS.map((_, i) => (<button key={i} onClick={() => selectModel(i)} className={`h-1.5 rounded-full transition-all duration-500 ${active === i ? 'bg-lada w-8' : 'bg-gray-300 w-2 hover:bg-gray-400'}`} />))}
        </div>
      </div>
    </section>
  );
}
