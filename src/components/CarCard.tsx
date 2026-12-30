import { useState } from 'react';
import { ChevronRight, Gauge, Zap, Cog, GitMerge, Palette, Car as CarIcon } from 'lucide-react';
import { PhotoSlider } from './PhotoSlider';
import type { Car } from '../types';

const TRANSLATIONS: Record<string, string> = {
  // Тип двигателя
  "diesel": "Дизель",
  "petrol": "Бензин",
  "petrol_and_gas": "Бензин / Газ",
  "electric": "Электро",
  "hybrid": "Гибрид",

  // Трансмиссия
  "manual": "Механика",
  "automatic": "Автомат",
  "robotized": "Робот",
  "variator": "Вариатор",
  "robot": "Робот",
  "cvt": "Вариатор",

  // Тип кузова
  "minivan": "Минивэн",
  "van": "Фургон",
  "suv": "Кроссовер",
  "sedan": "Седан",
  "hatchback": "Хэтчбек",
  "universal": "Универсал",
  "wagon": "Универсал",
  "liftback": "Лифтбек",
  "compactvan": "Компактвэн",
  "cargo_van": "Грузовой фургон",
  "cabriolet": "Кабриолет",
  "coupe": "Купе",
  "long": "Представительский седан",
  "pickup": "Пикап",
  "roadster": "Родстер",
  "fullmetal_van": "Цельнометаллический фургон",
  "tent_truck": "Тентованный кузов",
  "isothermal": "Изотермический",
  "refrigerator": "Рефрижератор",
  "ambulance": "Скорая помощь",
  "minibus": "Минивэн",
  "flatbed_truck": "Открытая платформа",
  "chassis": "Шасси",
  "cistern": "Цистерна",
  "tipper": "Самосвал",
  "evacuator": "Эвакуатор",
  "fastback": "Фастбэк",
  "microvan": "Микровэн",
  "phaeton": "Фаэтон",
  "speedster": "Спидстер",
  "targa": "Тарга",
  "refueller": "Заправщик",
  "flatbed_with_crane": "Платформа с краном",
  "camper": "Автодом",
  "trade_van": "Панельный фургон",

  // Привод
  "front": "Передний",
  "rear": "Задний",
  "full_4wd": "Полный",
  "full": "Полный",
  "optional_4wd": "Подключаемый полный",

  // Цвет
  "grey": "Серый",
  "silver": "Серебристый",
  "green": "Зеленый",
  "white": "Белый",
  "azure": "Синий",
  "blue": "Голубой",
  "beige": "Бежевый",
  "black": "Черный",
  "brown": "Коричневый",
  "purple": "Пурпурный",
  "orange": "Оранжевый",
  "red": "Красный",
  "gold": "Золотой",
  "violet": "Фиолетовый",
  "yellow": "Желтый",
  "pink": "Розовый",
};

function fmt(n: number | undefined | null) {
  // ЗАЩИТА: Если цена не число, возвращаем прочерк, чтобы не было ошибки
  if (typeof n !== 'number' || isNaN(n)) return '---';
  return n.toLocaleString('ru-RU');
}

interface Props {
  car: Car;
  onBook: (car: Car) => void;
  onDetail: (car: Car) => void;
}

export function CarCard({ car, onBook, onDetail }: Props) {
  // --- БЛОК БЕЗОПАСНОСТИ ДАННЫХ ---
  const price = Number(car.price) || 0;
  const creditDiscount = Number(car.creditDiscount) || 0;
  const tradeinDiscount = Number(car.tradeinDiscount) || 0;
  const engineVolume = Number(car.engineVolume) || 0;
  const enginePower = Number(car.enginePower) || 0;
  const year = Number(car.year) || 0;
  
  // Гарантируем, что photos - это всегда массив
  const photos = Array.isArray(car.photos) && car.photos.length > 0 ? car.photos : ['/placeholder.jpg'];

  const t = (val: string | null | undefined) => {
    if (!val) return '';
    const key = String(val).toLowerCase().trim();
    return TRANSLATIONS[key] || String(val);
  };

  const gearboxLabel = t(car.transmission);
  const driveLabel = t(car.drive);
  const colorLabel = t(car.color);
  
  const bodyTypeRaw = (car as any).bodyType || (car as any).body_type || (car as any).body;
  const bodyLabel = t(bodyTypeRaw);
  // --- КОНЕЦ БЛОКА БЕЗОПАСНОСТИ ---

  const [creditOn, setCreditOn] = useState(false);
  const[tradeinOn, setTradeinOn] = useState(false);

  const appliedDiscount = (creditOn ? creditDiscount : 0) + (tradeinOn ? tradeinDiscount : 0);
  const finalPrice = price - appliedDiscount;
  const hasAnyDiscount = creditDiscount > 0 || tradeinDiscount > 0;

  const specs =[
    bodyLabel ? { icon: CarIcon, label: 'Кузов', value: bodyLabel } : null,
    engineVolume > 0 ? { icon: Gauge, label: 'Объём', value: `${engineVolume.toFixed(1)} л` } : null,
    enginePower > 0  ? { icon: Zap, label: 'Мощность', value: `${enginePower} л.с.` } : null,
    gearboxLabel ? { icon: Cog, label: 'КПП', value: gearboxLabel } : null,
    driveLabel ? { icon: GitMerge, label: 'Привод', value: driveLabel } : null,
  ].filter(Boolean) as { icon: React.ElementType; label: string; value: string }[];

  return (
    <div className="bg-white rounded-2xl border border-gray-100 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col group">
      <div className="relative cursor-pointer overflow-hidden bg-gray-100" onClick={() => onDetail(car)}>
        <PhotoSlider photos={photos} alt={`${car.brand} ${car.model}`} />
        <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/30 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />
        <div className="absolute top-3 left-3 bg-lada text-white text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider shadow-md">
          В наличии
        </div>
        {appliedDiscount > 0 && (
          <div className="absolute top-3 right-3 bg-green-500 text-white text-[10px] font-black px-2.5 py-1 rounded-full shadow-md">
            −{fmt(appliedDiscount)} ₽
          </div>
        )}
        {year > 0 && (
          <div className="absolute bottom-3 left-3 bg-black/60 text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full backdrop-blur-sm">
            {year}
          </div>
        )}
      </div>
      <div className="p-4 flex flex-col flex-1">
        <button onClick={() => onDetail(car)} className="text-left font-black text-onyx text-base leading-tight mb-3 hover:text-lada transition-colors">
          {car.brand} {car.model}
          {car.modification && (<span className="block font-normal text-gray-400 text-xs mt-0.5">{car.modification}</span>)}
        </button>
        {specs.length > 0 && (
          <div className="grid grid-cols-2 gap-2 mb-3">
            {specs.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-2 bg-gray-50 rounded-xl px-2.5 py-2 border border-gray-100">
                <div className="w-6 h-6 rounded-lg bg-lada/10 flex items-center justify-center flex-shrink-0">
                  <Icon size={12} className="text-lada" />
                </div>
                <div className="min-w-0">
                  <p className="text-gray-400 text-[9px] uppercase tracking-wider leading-none mb-0.5 truncate">{label}</p>
                  <p className="text-onyx text-[11px] font-bold leading-none truncate">{value}</p>
                </div>
              </div>
            ))}
          </div>
        )}
        {colorLabel && (
          <div className="flex items-center gap-1.5 mb-3 px-0.5">
            <Palette size={12} className="text-gray-400 flex-shrink-0" />
            {car.colorHex ? (<span className="w-3 h-3 rounded-full border border-gray-200 flex-shrink-0" style={{ backgroundColor: car.colorHex }} />) : (<span className="w-3 h-3 rounded-full border border-gray-200 flex-shrink-0 bg-gray-300" />)}
            <span className="text-[11px] text-gray-500 font-medium">{colorLabel}</span>
          </div>
        )}
        {hasAnyDiscount && (
          <div className="flex flex-wrap gap-2 mb-3">
            {creditDiscount > 0 && (
              <button onClick={() => setCreditOn((v) => !v)} className={`flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-full border transition-all ${creditOn ? 'bg-green-50 border-green-400 text-green-700 shadow-sm' : 'bg-gray-50 border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-100'}`}>
                <span className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center flex-shrink-0 transition-colors ${creditOn ? 'bg-green-500 border-green-500' : 'border-gray-300'}`}>
                  {creditOn && (<svg viewBox="0 0 10 8" className="w-2.5 h-2" fill="none"><path d="M1 4L4 7L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>)}
                </span>
                Кредит −{fmt(creditDiscount)} ₽
              </button>
            )}
            {tradeinDiscount > 0 && (
              <button onClick={() => setTradeinOn((v) => !v)} className={`flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-full border transition-all ${tradeinOn ? 'bg-green-50 border-green-400 text-green-700 shadow-sm' : 'bg-gray-50 border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-100'}`}>
                <span className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center flex-shrink-0 transition-colors ${tradeinOn ? 'bg-green-500 border-green-500' : 'border-gray-300'}`}>
                  {tradeinOn && (<svg viewBox="0 0 10 8" className="w-2.5 h-2" fill="none"><path d="M1 4L4 7L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>)}
                </span>
                Трейд-ин −{fmt(tradeinDiscount)} ₽
              </button>
            )}
          </div>
        )}
        <div className="mt-auto pt-3 border-t border-gray-100 mb-3.5">
          {appliedDiscount > 0 ? (
            <div className="flex items-end gap-2">
              <div>
                <div className="text-xs text-gray-400 line-through leading-none mb-1">{fmt(price)}&nbsp;₽</div>
                <div className="text-2xl font-black text-green-600 leading-none">{fmt(finalPrice)}&nbsp;<span className="text-lg">₽</span><sup className="text-[10px] text-gray-400 font-normal ml-0.5">¹</sup></div>
              </div>
              <span className="mb-0.5 text-[10px] bg-green-100 text-green-700 font-bold px-2 py-0.5 rounded-full whitespace-nowrap">−{fmt(appliedDiscount)} ₽</span>
            </div>
          ) : (
            <div className="text-2xl font-black text-onyx leading-none">{fmt(price)}&nbsp;<span className="text-lg">₽</span><sup className="text-[10px] text-gray-400 font-normal ml-0.5">¹</sup></div>
          )}
        </div>
        <div className="flex gap-2">
          <button onClick={() => onBook(car)} className="flex-1 bg-lada text-white py-2.5 rounded-full font-bold text-xs hover:bg-orange-600 active:scale-95 transition-all uppercase tracking-wide shadow-sm hover:shadow-md">Забронировать</button>
          <button onClick={() => onDetail(car)} className="flex items-center gap-1 border border-gray-200 text-onyx px-3.5 py-2.5 rounded-full font-semibold text-xs hover:border-onyx hover:bg-gray-50 active:scale-95 transition-all whitespace-nowrap">Подробнее <ChevronRight size={13} /></button>
        </div>
      </div>
    </div>
  );
}
