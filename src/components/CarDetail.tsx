import { useEffect, useState } from 'react';
import {
  ArrowLeft, Phone, ChevronLeft, ChevronRight,
  Shield, Zap, Gauge, Cog, Car as CarIcon,
  Fuel, Palette, Hash, MapPin, Clock,
  BadgeCheck, RefreshCw, Check, GitMerge, CircleDashed, FileText, DoorOpen, Users, LayoutList
} from 'lucide-react';
import { sendLead } from '../utils/sendLead';
import type { Car } from '../types';

function fmt(n: number | string) { return Number(n).toLocaleString('ru-RU'); }

// ЕДИНЫЙ СЛОВАРЬ ПЕРЕВОДОВ ИЗ ФИДА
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

  // Расположение руля
  "left": "Левый",
  "right": "Правый",

  // ПТС
  "duplicate": "Дубликат",
  "original": "Оригинал",
  "electronic": "Электронный",

  // Состояние
  "excellent": "Отличное",
  "good": "Хорошее",
  "normal": "Нормальное"
};

const handlePhoneInput = (e: React.ChangeEvent<HTMLInputElement>, setter: (v: string) => void) => {
  const input = e.target.value.replace(/\D/g, '');
  if (!input) { setter(''); return; }
  const number = input.startsWith('7') || input.startsWith('8') ? input.slice(1) : input;
  let formatted = '+7';
  if (number.length > 0) formatted += ` (${number.substring(0, 3)}`;
  if (number.length >= 4) formatted += `) ${number.substring(3, 6)}`;
  if (number.length >= 7) formatted += `-${number.substring(6, 8)}`;
  if (number.length >= 9) formatted += `-${number.substring(8, 10)}`;
  setter(formatted);
};

interface Props { car: Car; onBack: () => void; onBook: (car: Car) => void; }

export function CarDetail({ car, onBack, onBook }: Props) {
  console.log("ДАННЫЕ МАШИНЫ ИЗ ФИДА:", car);
  const[photoIndex, setPhotoIndex] = useState(0);
  const [creditOn, setCreditOn] = useState(false);
  const [tradeinOn, setTradeinOn] = useState(false);

  // УМНЫЙ ПОИСК
 const getProp = (keys: string[], ignoreZero = false) => {
    for (const k of keys) {
      let val = (car as any)[k];
      if (val !== undefined && val !== null && val !== '') {
        if (typeof val === 'object' && !Array.isArray(val)) {
          if (val._) val = val._;
          else continue;
        }
        
        const str = Array.isArray(val) ? String(val.join('\n')) : String(val);
        if (ignoreZero && (str === '0' || str === '0.0' || str === '0.00')) continue;
        return str;
      }
    }
    return null;
  };
  
  const rawDrive = getProp(['drive', 'gear_type']);
  const rawGearbox = getProp(['transmission', 'gearbox']);
  const rawFuel = getProp(['fuelType', 'fuel_type', 'engine_type']);
  const rawBody = getProp(['bodyType', 'body_type', 'body']);
  const rawYear = getProp(['year'], true);
  let rawEngineVol = getProp(['engineVolume', 'engine_volume', 'volume'], true);
  let rawEnginePow = getProp(['enginePower', 'engine_power', 'power'], true);
  const rawColor = getProp(['color']);
  let rawMileage = getProp(['mileage', 'run']);
  const rawOwners = getProp(['ownersCount', 'owners_number', 'owners'], true);
  const rawEquipment = getProp(['equipment', 'complectation', 'complectation_name']);
  const rawDoors = getProp(['doorsCount', 'doors_count'], true);
  const rawWheel = getProp(['wheel', 'steering_wheel']);
  const rawCondition = getProp(['condition', 'state']);
  const rawPts = getProp(['pts', 'pts_type']);
  const rawVin = getProp(['vin']);
  const rawDescription = getProp(['description', 'comment', 'comments', 'remark', 'extras', 'dealer_comment', 'note']);

  if (car.modification) {
    if (!rawEngineVol) {
      const vMatch = car.modification.match(/(\d\.\d)/);
      if (vMatch) rawEngineVol = vMatch[1];
    }
    if (!rawEnginePow) {
      const pMatch = car.modification.match(/(\d+)\s*л/i);
      if (pMatch) rawEnginePow = pMatch[1];
    }
  }

  // УМНЫЙ ПЕРЕВОДЧИК
  const t = (val: string | null) => {
    if (!val) return '';
    const key = String(val).toLowerCase().trim();
    return TRANSLATIONS[key] || val;
  };

  const driveLabel = t(rawDrive);
  const gearboxLabel = t(rawGearbox);
  const fuelLabel = t(rawFuel);
  const bodyLabel = t(rawBody);
  const colorLabel = t(rawColor);
  const wheelLabel = t(rawWheel);
  const conditionLabel = t(rawCondition);
  const ptsLabel = t(rawPts);
  
  let volLabel = rawEngineVol;
  if (volLabel && !isNaN(Number(volLabel))) {
    const v = Number(volLabel);
    volLabel = v > 100 ? (v / 1000).toFixed(1) : v.toFixed(1);
  }

  let mileageLabel = rawMileage;
  if (mileageLabel === '0') {
    mileageLabel = 'Без пробега';
  } else if (mileageLabel) {
    mileageLabel = `${fmt(mileageLabel)} км`;
  }

  const engineDisplay =[
    volLabel ? `${volLabel} л` : null,
    rawEnginePow ? `${rawEnginePow} л.с.` : null
  ].filter(Boolean).join(' / ');

  const appliedDiscount = (creditOn ? (car.creditDiscount || 0) : 0) + (tradeinOn ? (car.tradeinDiscount || 0) : 0);
  const finalPrice = car.price - appliedDiscount;

  const quickSpecs =[
    rawYear && `${rawYear} год`,
    volLabel && `${volLabel} л`,
    rawEnginePow && `${rawEnginePow} л.с.`,
    gearboxLabel,
    driveLabel,
  ].filter(Boolean) as string[];

  const specs =[
    bodyLabel && { icon: CarIcon, label: 'Кузов', value: bodyLabel },
    colorLabel && { icon: Palette, label: 'Цвет', value: colorLabel },
    engineDisplay && { icon: Zap, label: 'Двигатель', value: engineDisplay },
    gearboxLabel && { icon: Cog, label: 'КПП', value: gearboxLabel },
    driveLabel && { icon: GitMerge, label: 'Привод', value: driveLabel },
    fuelLabel && { icon: Fuel, label: 'Топливо', value: fuelLabel },
    mileageLabel && { icon: Gauge, label: 'Пробег', value: mileageLabel },
    rawOwners && { icon: Users, label: 'Владельцы', value: String(rawOwners) },
    rawDoors && { icon: DoorOpen, label: 'Дверей', value: String(rawDoors) },
    wheelLabel && { icon: CircleDashed, label: 'Руль', value: wheelLabel },
    conditionLabel && { icon: Shield, label: 'Состояние', value: conditionLabel },
    ptsLabel && { icon: FileText, label: 'ПТС', value: ptsLabel },
    rawVin && { icon: Hash, label: 'VIN', value: rawVin },
  ].filter(Boolean) as { icon: React.ElementType; label: string; value: string }[];

  const carFullName = `${car.brand} ${car.model} ${rawYear || ''}`;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <button onClick={onBack} className="inline-flex items-center gap-2.5 text-sm font-bold text-gray-600 hover:text-onyx transition-colors group">
            <span className="w-8 h-8 rounded-full bg-gray-100 group-hover:bg-gray-200 flex items-center justify-center transition-colors">
              <ArrowLeft size={16} />
            </span>
            <span className="hidden sm:inline uppercase tracking-wider text-xs">Все автомобили</span>
            <span className="sm:hidden uppercase tracking-wider text-xs">Назад</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 md:py-8">
        <div className="grid lg:grid-cols-[1fr_360px] gap-6 md:gap-8">
          
          <div className="space-y-6 min-w-0">
            {/* ГАЛЕРЕЯ */}
            <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100">
              <div className="relative bg-gray-100 group" style={{ aspectRatio: '16/9' }}>
                <img
                  src={car.photos[photoIndex]}
                  alt={carFullName}
                  className="w-full h-full object-cover transition-transform duration-500"
                  onError={(e) => { (e.currentTarget as HTMLImageElement).src = 'https://stackblitz.com/storage/blobs/eyJfcmFpbHMiOnsiZGF0YSI6MTU3NDA4NDc1LCJwdXIiOiJibG9iX2lkIn19--ea8dbc659e071d6449cc688c94e3100c3c432004/баннер_искра_простая.png'; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                
                {car.photos.length > 1 && (
                  <>
                    <button onClick={() => setPhotoIndex((i) => (i - 1 + car.photos.length) % car.photos.length)} className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-onyx rounded-full p-2.5 shadow-lg opacity-0 group-hover:opacity-100 transition-all transform -translate-x-2 group-hover:translate-x-0">
                      <ChevronLeft size={20} />
                    </button>
                    <button onClick={() => setPhotoIndex((i) => (i + 1) % car.photos.length)} className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-onyx rounded-full p-2.5 shadow-lg opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
                      <ChevronRight size={20} />
                    </button>
                  </>
                )}
                <div className="absolute top-4 left-4 bg-lada text-white text-[11px] font-black px-3 py-1.5 rounded-md uppercase tracking-widest shadow-sm">
                  В наличии
                </div>
                <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-sm text-white text-xs px-3 py-1.5 rounded-full font-medium">
                  {photoIndex + 1} / {car.photos.length}
                </div>
              </div>

              {car.photos.length > 1 && (
                <div className="flex gap-2 p-4 overflow-x-auto scrollbar-hide bg-white border-t border-gray-50">
                  {car.photos.map((photo, i) => (
                    <button key={i} onClick={() => setPhotoIndex(i)} className={`flex-shrink-0 w-20 h-14 rounded-lg overflow-hidden transition-all ${i === photoIndex ? 'ring-2 ring-lada ring-offset-2 opacity-100' : 'opacity-60 hover:opacity-100'}`}>
                      <img src={photo} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ЗАГОЛОВОК */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8">
              <h1 className="text-2xl md:text-4xl font-black text-onyx tracking-tight leading-tight mb-2">
                {carFullName}
              </h1>
              {car.modification && <p className="text-gray-500 font-medium text-sm md:text-base mb-4">{car.modification}</p>}
              
              {quickSpecs.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {quickSpecs.map((s) => (
                    <span key={s} className="bg-gray-100 text-gray-600 text-[11px] font-bold px-3 py-1.5 rounded-md uppercase tracking-wider">
                      {s}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:hidden">
              <MobilePriceBlock car={car} onBook={onBook} creditOn={creditOn} setCreditOn={setCreditOn} tradeinOn={tradeinOn} setTradeinOn={setTradeinOn} appliedDiscount={appliedDiscount} finalPrice={finalPrice} carFullName={carFullName} />
            </div>

            {/* ХАРАКТЕРИСТИКИ */}
            {specs.length > 0 && (
              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8">
                <h2 className="text-onyx font-black text-lg mb-6 uppercase tracking-tight">Характеристики</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
                  {specs.map(({ icon: Icon, label, value }) => (
                    <div key={label} className="bg-gray-50 rounded-2xl p-4 border border-gray-100/50 hover:border-gray-200 transition-colors">
                      <Icon size={20} className="text-gray-400 mb-3" strokeWidth={1.5} />
                      <p className="text-[11px] text-gray-500 font-medium mb-1">{label}</p>
                      <p className="text-onyx font-bold text-sm leading-tight break-words">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* СТРУКТУРИРОВАННАЯ КОМПЛЕКТАЦИЯ */}
            {(rawEquipment || rawDescription) && <StructuredEquipment equipment={rawEquipment} description={rawDescription} />}

            {/* ПРЕИМУЩЕСТВА */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8">
              <h2 className="text-onyx font-black text-lg mb-6 uppercase tracking-tight">Преимущества дилера</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { icon: Shield, text: 'Официальная гарантия LADA' },
                  { icon: BadgeCheck, text: 'Юридическая чистота документов' },
                  { icon: Zap, text: 'Выдача автомобиля за 1 день' },
                  { icon: CarIcon, text: 'Кредит от 0,01% в день выдачи' },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-4 bg-gray-50 rounded-2xl p-4">
                    <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center flex-shrink-0">
                      <Icon size={18} className="text-lada" />
                    </div>
                    <p className="text-sm font-bold text-onyx leading-snug">{text}</p>
                  </div>
                ))}
              </div>
            </div>

            <DetailCredit price={car.price} carName={carFullName} />
            <DetailTradeIn carName={carFullName} />
          </div>

          <div className="hidden lg:block">
            <div className="sticky top-24 space-y-4">
              <DesktopPriceBlock car={car} onBook={onBook} creditOn={creditOn} setCreditOn={setCreditOn} tradeinOn={tradeinOn} setTradeinOn={setTradeinOn} appliedDiscount={appliedDiscount} finalPrice={finalPrice} carFullName={carFullName} />
              <DealerBlock />
            </div>
          </div>
        </div>

        <div className="lg:hidden mt-6">
          <DealerBlock />
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Вспомогательные компоненты
// -------------------------------------------------------------

function StructuredEquipment({ equipment, description }: { equipment: string | null; description: string | null }) {
  if (!equipment && !description) return null;

  let items: string[] =[];
  if (equipment) {
    items = equipment.split(/[\n,;]+/).map(i => i.trim()).filter(Boolean);
    if (items.length === 1 && equipment.length > 30) {
       items = equipment.split(/\s+(?=[А-Я][а-я])/).map(i => i.trim()).filter(Boolean);
    }
  }

  const categories: Record<string, string[]> = {
    'Безопасность':[],
    'Комфорт': [],
    'Мультимедиа':[],
    'Обзор и фары': [],
    'Салон': [],
    'Экстерьер': [],
    'Прочее':[]
  };

  items.forEach(item => {
    const lower = item.toLowerCase();
    if (/(подушк|безопасност|abs|esp|антиблокир|антипробуксов|устойчивост|тормоз|эра-глонасс|иммобилайзер|сигнализац|креплени|isofix|слепых зон)/.test(lower)) {
      categories['Безопасность'].push(item);
    } else if (/(климат|кондиционер|круиз|усилитель|парктроник|камера|запуск|доступ|электро|подогрев|обогрев|компьютер|старт|замок|сенсор)/.test(lower)) {
      categories['Комфорт'].push(item);
    } else if (/(мультимеди|аудио|динамик|bluetooth|usb|carplay|android|навигац|радио|экран|колонк)/.test(lower)) {
      categories['Мультимедиа'].push(item);
    } else if (/(свет|дожд|фар|туман|омывател|оптика)/.test(lower)) {
      categories['Обзор и фары'].push(item);
    } else if (/(салон|кожа|ткань|велюр|сидень|кресл|подлокотник|руль|педал|коврик|чехл|шторк)/.test(lower)) {
      categories['Салон'].push(item);
    } else if (/(диск|шин|рейлинг|тонировк|защита|краск|цвет|молдинг|бампер|зеркал|люк|крыш)/.test(lower)) {
      categories['Экстерьер'].push(item);
    } else {
      if (lower.includes('система')) categories['Безопасность'].push(item);
      else categories['Прочее'].push(item);
    }
  });

  const activeCategories = Object.entries(categories).filter(([_, catItems]) => catItems.length > 0);

  const cleanDesc = description ? String(description).replace(/<br\s*\/?>/gi, '\n').replace(/<\/?[^>]+(>|$)/g, "") : "";
  const descLines = cleanDesc.split('\n').map(l => l.trim()).filter(Boolean);

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8">
      <h2 className="text-onyx font-black text-lg mb-6 uppercase tracking-tight">Комплектация</h2>
      
      {activeCategories.length > 0 ? (
        <div className="space-y-6">
          {activeCategories.map(([category, catItems]) => (
            <div key={category}>
              <h3 className="text-[13px] font-bold text-gray-400 mb-3 uppercase tracking-widest">{category}</h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2.5">
                {catItems.map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-lada mt-2 flex-shrink-0" />
                    <span className="text-sm text-gray-700 font-medium leading-snug">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3 text-sm text-gray-600 leading-relaxed">
          {descLines.map((line, i) => {
            if (line.match(/^[-•*+]/)) {
              return (
                <div key={i} className="flex items-start gap-3 pl-1 md:pl-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-lada mt-2 flex-shrink-0" />
                  <span>{line.replace(/^[-•*+]\s*/, '')}</span>
                </div>
              );
            }
            return <p key={i}>{line}</p>;
          })}
        </div>
      )}
    </div>
  );
}

interface PriceBlockProps {
  car: Car; onBook: (c: Car) => void; creditOn: boolean; setCreditOn: (v: boolean) => void;
  tradeinOn: boolean; setTradeinOn: (v: boolean) => void; appliedDiscount: number; finalPrice: number; carFullName: string;
}

function DiscountToggles({ car, creditOn, setCreditOn, tradeinOn, setTradeinOn }: Omit<PriceBlockProps, 'onBook' | 'carFullName' | 'appliedDiscount' | 'finalPrice'>) {
  const hasAny = (car.creditDiscount || 0) > 0 || (car.tradeinDiscount || 0) > 0;
  if (!hasAny) return null;

  return (
    <div className="space-y-2.5 mb-6">
      <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">Применить выгоду</p>
      {(car.creditDiscount || 0) > 0 && (
        <button onClick={() => setCreditOn(!creditOn)} className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl border-2 transition-all ${creditOn ? 'border-green-500 bg-green-50' : 'border-gray-100 bg-gray-50 hover:border-gray-200'}`}>
          <div className="flex items-center gap-3">
            <span className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-colors ${creditOn ? 'bg-green-500 border-green-500' : 'border-gray-300'}`}>
              {creditOn && <Check size={12} className="text-white" strokeWidth={3} />}
            </span>
            <span className={`text-sm font-bold ${creditOn ? 'text-green-900' : 'text-gray-700'}`}>Кредит</span>
          </div>
          <span className={`text-sm font-black ${creditOn ? 'text-green-600' : 'text-gray-400'}`}>−{fmt(car.creditDiscount!)} ₽</span>
        </button>
      )}
      {(car.tradeinDiscount || 0) > 0 && (
        <button onClick={() => setTradeinOn(!tradeinOn)} className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl border-2 transition-all ${tradeinOn ? 'border-green-500 bg-green-50' : 'border-gray-100 bg-gray-50 hover:border-gray-200'}`}>
          <div className="flex items-center gap-3">
            <span className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-colors ${tradeinOn ? 'bg-green-500 border-green-500' : 'border-gray-300'}`}>
              {tradeinOn && <Check size={12} className="text-white" strokeWidth={3} />}
            </span>
            <span className={`text-sm font-bold ${tradeinOn ? 'text-green-900' : 'text-gray-700'}`}>Трейд-ин</span>
          </div>
          <span className={`text-sm font-black ${tradeinOn ? 'text-green-600' : 'text-gray-400'}`}>−{fmt(car.tradeinDiscount!)} ₽</span>
        </button>
      )}
    </div>
  );
}

function MobilePriceBlock({ car, onBook, creditOn, setCreditOn, tradeinOn, setTradeinOn, appliedDiscount, finalPrice, carFullName }: PriceBlockProps) {
  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="bg-lada px-6 py-5">
        <p className="text-orange-100 text-[11px] font-bold uppercase tracking-widest mb-1">Финальная стоимость</p>
        <p className="text-white text-3xl font-black">{fmt(finalPrice)}&nbsp;₽</p>
        {appliedDiscount > 0 && <p className="text-orange-200 text-sm mt-1">Без скидок: {fmt(car.price)} ₽</p>}
      </div>
      <div className="p-6">
        <DiscountToggles car={car} creditOn={creditOn} setCreditOn={setCreditOn} tradeinOn={tradeinOn} setTradeinOn={setTradeinOn} />
        <BookingForm car={car} onBook={onBook} carFullName={carFullName} />
      </div>
    </div>
  );
}

function DesktopPriceBlock({ car, onBook, creditOn, setCreditOn, tradeinOn, setTradeinOn, appliedDiscount, finalPrice, carFullName }: PriceBlockProps) {
  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="bg-lada px-8 pt-6 pb-5">
        <p className="text-orange-100 text-[11px] font-bold uppercase tracking-widest mb-1">Финальная стоимость</p>
        <p className="text-white text-4xl font-black tracking-tight">{fmt(finalPrice)}&nbsp;₽</p>
        {appliedDiscount > 0 && <p className="text-orange-200 text-sm mt-2">Без скидок: <span className="line-through">{fmt(car.price)} ₽</span></p>}
      </div>
      <div className="p-8">
        <DiscountToggles car={car} creditOn={creditOn} setCreditOn={setCreditOn} tradeinOn={tradeinOn} setTradeinOn={setTradeinOn} />
        <BookingForm car={car} onBook={onBook} carFullName={carFullName} />
      </div>
    </div>
  );
}

function DealerBlock() {
  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8">
      <p className="text-onyx font-black text-base uppercase tracking-tight mb-4">Автоцентр Прагматика</p>
      <div className="space-y-4 text-sm font-medium">
        <div className="flex items-start gap-3 text-gray-600">
          <MapPin size={18} className="text-lada flex-shrink-0" />
          <span>СПб, ул. Меркурьева, 6 стр.1<br />ст. М. Парнас</span>
        </div>
        <a href="tel:+7 (812) 449-68-48" className="flex items-center gap-3 text-lada font-bold text-lg hover:underline">
          <Phone size={18} /> +7 (812) 449-68-48
        </a>
        <div className="flex items-center gap-3 text-gray-600">
          <Clock size={18} className="text-lada flex-shrink-0" />
          <span>Ежедневно 09:00 — 21:00</span>
        </div>
      </div>
    </div>
  );
}

function BookingForm({ car, onBook, carFullName }: { car: Car; onBook: (car: Car) => void; carFullName: string }) {
  const[name, setName] = useState('');
  const[phone, setPhone] = useState('');
  const[consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (phone.length < 18) return;
    setLoading(true);
    await sendLead({ name, phone, carTitle: carFullName, form: 'Бронирование (из карточки)' });
    setLoading(false);
    setDone(true);
    setTimeout(() => onBook(car), 500);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <input type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Ваше имя" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 text-sm text-onyx focus:ring-2 focus:ring-lada focus:bg-white transition-all" />
      <input type="tel" value={phone} onChange={(e) => handlePhoneInput(e, setPhone)} required placeholder="+7 (___) ___-__-__" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 text-sm text-onyx focus:ring-2 focus:ring-lada focus:bg-white transition-all" />
      <label className="flex items-start gap-2.5 cursor-pointer pt-1">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="accent-lada w-4 h-4 mt-0.5" />
<span className="text-xs text-gray-500 leading-relaxed">
  Я даю согласие на <a href="/docs/privacy-policy.pdf" target="_blank" rel="noopener noreferrer" className="text-lada hover:underline">обработку персональных данных</a>
</span>      </label>
      <button type="submit" disabled={!consent || loading || done} className="w-full bg-onyx text-white mt-2 py-4 rounded-xl font-bold text-sm hover:bg-black active:scale-95 transition-all disabled:opacity-50 uppercase tracking-widest shadow-md">
        {loading ? 'Отправка...' : done ? 'Заявка принята!' : 'Узнать подробности'}
      </button>
    </form>
  );
}

function DetailCredit({ price, carName }: { price: number; carName: string }) {
  const[down, setDown] = useState(0);
  const[term, setTerm] = useState(60);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const[done, setDone] = useState(false);

  const loan = price - down;
  const mr = 0.169 / 12;
  const monthly = loan > 0 && term > 0 ? (loan * mr * Math.pow(1 + mr, term)) / (Math.pow(1 + mr, term) - 1) : 0;
  const downPct = price > 0 ? Math.round((down / price) * 100) : 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (phone.length < 18) return;
    setLoading(true);
    const msg = `💰 Стоимость: ${fmt(price)} ₽ | Взнос: ${fmt(down)} ₽ | Срок: ${term} мес | Платеж: ~${fmt(Math.round(monthly))} ₽`;
    await sendLead({ name, phone, carTitle: carName, form: 'Кредит (из карточки)', message: msg });
    setLoading(false);
    setDone(true);
  }

  return (
    <div className="bg-onyx rounded-3xl shadow-sm p-6 md:p-8">
      <h2 className="text-white font-black text-lg mb-2 uppercase tracking-tight">Рассчитать кредит</h2>
      <p className="text-gray-400 text-sm mb-6">Тариф «LADA Выгодный» от 0,01%</p>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <CreditSlider label={`Первый взнос${downPct > 0 ? ` (${downPct}%)` : ''}`} value={down} min={0} max={price} step={10000} onChange={setDown} display={`${fmt(down)} ₽`} />
          <CreditSlider label="Срок кредита" value={term} min={12} max={84} step={12} onChange={setTerm} display={`${term} мес.`} />
          <div className="bg-white/10 rounded-2xl p-5 border border-white/10">
            <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-1">Ежемесячный платёж</p>
            <p className="text-white text-3xl font-black">{fmt(Math.round(monthly))} ₽</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 flex flex-col justify-end">
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Ваше имя" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-sm text-white placeholder-gray-500 focus:ring-2 focus:ring-lada" />
          <input type="tel" value={phone} onChange={(e) => handlePhoneInput(e, setPhone)} required placeholder="+7 (___) ___-__-__" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-sm text-white placeholder-gray-500 focus:ring-2 focus:ring-lada" />
          <label className="flex items-start gap-2.5 pt-1">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="accent-lada w-4 h-4 mt-0.5" />
<span className="text-xs text-gray-500 leading-relaxed">
  Я даю согласие на <a href="/docs/privacy-policy.pdf" target="_blank" rel="noopener noreferrer" className="text-lada hover:underline">обработку персональных данных</a>
</span>          </label>
          <button type="submit" disabled={!consent || loading || done} className="w-full bg-lada text-white mt-2 py-4 rounded-xl font-bold text-sm hover:bg-orange-600 disabled:opacity-50 uppercase tracking-widest">
            {loading ? 'Отправка...' : done ? 'Заявка принята!' : 'Получить одобрение'}
          </button>
        </form>
      </div>
    </div>
  );
}

function CreditSlider({ label, value, min, max, step, onChange, display }: any) {
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;
  return (
    <div>
      <div className="flex justify-between items-baseline mb-3">
        <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">{label}</label>
        <span className="text-sm font-bold text-white">{display}</span>
      </div>
      <div className="relative w-full h-2 bg-white/10 rounded-full">
        <div className="absolute h-full bg-lada rounded-full" style={{ width: `${pct}%` }} />
        <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="absolute w-full h-full opacity-0 cursor-pointer" />
      </div>
    </div>
  );
}

function DetailTradeIn({ carName }: { carName: string }) {
  const[name, setName] = useState(''); const[phone, setPhone] = useState('');
  const[brand, setBrand] = useState(''); const [model, setModel] = useState('');
  const[year, setYear] = useState(''); const [mileage, setMileage] = useState('');
  const [consent, setConsent] = useState(false); const [loading, setLoading] = useState(false); const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (phone.length < 18) return;
    setLoading(true);
    const msg = `🚗 Сдает авто: ${brand} ${model} (${year} г.), Пробег: ${fmt(Number(mileage))} км`;
    await sendLead({ name, phone, carTitle: carName, form: 'Трейд-ин (из карточки)', message: msg });
    setLoading(false);
    setDone(true);
  }

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-12 h-12 rounded-full bg-lada/10 flex items-center justify-center">
          <RefreshCw size={20} className="text-lada" />
        </div>
        <div>
          <h2 className="text-onyx font-black text-lg uppercase tracking-tight">Оценка Трейд-ин</h2>
          <p className="text-gray-500 text-xs">Зачтём ваш автомобиль в счёт покупки</p>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Имя" className="border border-gray-200 rounded-xl px-4 py-3.5 text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-lada" />
          <input type="tel" value={phone} onChange={(e) => handlePhoneInput(e, setPhone)} required placeholder="+7 (___) ___-__-__" className="border border-gray-200 rounded-xl px-4 py-3.5 text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-lada" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <input type="text" value={brand} onChange={(e) => setBrand(e.target.value)} required placeholder="Марка" className="border border-gray-200 rounded-xl px-4 py-3.5 text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-lada" />
          <input type="text" value={model} onChange={(e) => setModel(e.target.value)} required placeholder="Модель" className="border border-gray-200 rounded-xl px-4 py-3.5 text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-lada" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <input type="number" value={year} onChange={(e) => setYear(e.target.value)} required placeholder="Год" className="border border-gray-200 rounded-xl px-4 py-3.5 text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-lada" />
          <input type="number" value={mileage} onChange={(e) => setMileage(e.target.value)} required placeholder="Пробег" className="border border-gray-200 rounded-xl px-4 py-3.5 text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-lada" />
        </div>
        <label className="flex items-start gap-2.5 pt-1">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="accent-lada w-4 h-4 mt-0.5" />
<span className="text-xs text-gray-500 leading-relaxed">
  Я даю согласие на <a href="/docs/privacy-policy.pdf" target="_blank" rel="noopener noreferrer" className="text-lada hover:underline">обработку персональных данных</a>
</span>        </label>
        <button type="submit" disabled={!consent || loading || done} className="w-full bg-onyx text-white mt-2 py-4 rounded-xl font-bold text-sm hover:bg-black disabled:opacity-50 uppercase tracking-widest">
          {loading ? 'Отправка...' : done ? 'Заявка принята!' : 'Оценить мой автомобиль'}
        </button>
      </form>
    </div>
  );
}
