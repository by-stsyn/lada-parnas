export const ENGINE_TYPE_MAP: Record<string, string> = {
  diesel: 'Дизель',
  petrol: 'Бензин',
  gasoline: 'Бензин',
  petrol_and_gas: 'Бензин / Газ',
  gas: 'Газ / Бензин',
  electric: 'Электро',
  hybrid: 'Гибрид',
  'бензин': 'Бензин',
  'дизель': 'Дизель',
  'гибрид': 'Гибрид',
  'электро': 'Электро',
};

export const TRANSMISSION_MAP: Record<string, string> = {
  MT: 'Механика',
  AT: 'Автомат',
  AMT: 'Робот',
  CVT: 'Вариатор',
  manual: 'Механика',
  automatic: 'Автомат',
  robot: 'Робот',
  robotized: 'Робот',
  variator: 'Вариатор',
  cvt: 'Вариатор',
  'механика': 'Механика',
  'автомат': 'Автомат',
  'робот': 'Робот',
  'вариатор': 'Вариатор',
};

export const DRIVE_MAP: Record<string, string> = {
  front: 'Передний',
  rear: 'Задний',
  full: 'Полный',
  full_4wd: 'Полный',
  optional_4wd: 'Подключаемый полный',
  '4wd': 'Полный',
  all: 'Полный',
  awd: 'Полный',
  fwd: 'Передний',
  rwd: 'Задний',
  '4x4': 'Полный',
};

export const BODY_MAP: Record<string, string> = {
  minivan: 'Минивэн',
  van: 'Фургон',
  suv: 'Кроссовер',
  crossover: 'Кроссовер',
  sedan: 'Седан',
  hatchback: 'Хэтчбек',
  universal: 'Универсал',
  wagon: 'Универсал',
  estate: 'Универсал',
  liftback: 'Лифтбек',
  compactvan: 'Компактвэн',
  cargo_van: 'Грузовой фургон',
  cabriolet: 'Кабриолет',
  coupe: 'Купе',
  long: 'Представительский седан',
  pickup: 'Пикап',
  roadster: 'Родстер',
  fullmetal_van: 'Цельнометаллический фургон',
  tent_truck: 'Тентованный кузов',
  isothermal: 'Изотермический',
  refrigerator: 'Рефрижератор',
  ambulance: 'Скорая помощь',
  minibus: 'Минивэн',
  flatbed_truck: 'Открытая платформа',
  chassis: 'Шасси',
  cistern: 'Цистерна',
  tipper: 'Самосвал',
  evacuator: 'Эвакуатор',
  fastback: 'Фастбэк',
  microvan: 'Микровэн',
  phaeton: 'Фаэтон',
  speedster: 'Спидстер',
  targa: 'Тарга',
  refueller: 'Заправщик',
  flatbed_with_crane: 'Платформа с краном',
  camper: 'Автодом',
  trade_van: 'Панельный фургон',
  'седан': 'Седан',
  'хэтчбек': 'Хэтчбек',
  'универсал': 'Универсал',
  'внедорожник': 'Внедорожник',
  'кроссовер': 'Кроссовер',
  'лифтбек': 'Лифтбек',
  'лифтбэк': 'Лифтбек',
  'минивэн': 'Минивэн',
};

export const COLOR_MAP: Record<string, string> = {
  white: 'Белый',
  black: 'Чёрный',
  silver: 'Серебристый',
  grey: 'Серый',
  gray: 'Серый',
  red: 'Красный',
  azure: 'Синий',
  blue: 'Синий',
  'light blue': 'Голубой',
  'dark blue': 'Тёмно-синий',
  green: 'Зелёный',
  'dark green': 'Тёмно-зелёный',
  yellow: 'Жёлтый',
  orange: 'Оранжевый',
  brown: 'Коричневый',
  beige: 'Бежевый',
  gold: 'Золотистый',
  violet: 'Фиолетовый',
  purple: 'Фиолетовый',
  pink: 'Розовый',
  'белый': 'Белый',
  'чёрный': 'Чёрный',
  'серый': 'Серый',
  'серебристый': 'Серебристый',
  'красный': 'Красный',
  'синий': 'Синий',
  'зелёный': 'Зелёный',
  'оранжевый': 'Оранжевый',
  'коричневый': 'Коричневый',
  'бежевый': 'Бежевый',
  'голубой': 'Голубой',
  'жёлтый': 'Жёлтый',
};

export const COLOR_HEX_MAP: Record<string, string> = {
  white: '#F5F5F5',
  black: '#1A1A1A',
  silver: '#C0C4CC',
  grey: '#7B8089',
  gray: '#7B8089',
  red: '#C62828',
  azure: '#1565C0',
  blue: '#1E88E5',
  'light blue': '#4FC3F7',
  'dark blue': '#0D47A1',
  green: '#2E7D32',
  'dark green': '#1B5E20',
  yellow: '#FBC02D',
  orange: '#FF7900',
  brown: '#6D4C41',
  beige: '#D7CCC8',
  gold: '#D4AF37',
  violet: '#6A1B9A',
  purple: '#7B1FA2',
  pink: '#EC407A',
};

export const WHEEL_MAP: Record<string, string> = {
  left: 'Левый',
  right: 'Правый',
};

export const PTS_MAP: Record<string, string> = {
  duplicate: 'Дубликат',
  original: 'Оригинал',
  electronic: 'Электронный',
};

export const CONDITION_MAP: Record<string, string> = {
  excellent: 'Отличное',
  good: 'Хорошее',
  normal: 'Нормальное',
};

function lookup(map: Record<string, string>, val?: string | null): string {
  if (!val) return '';
  const trimmed = String(val).trim();
  return map[trimmed] ?? map[trimmed.toLowerCase()] ?? trimmed;
}

export const translateFuel = (v?: string | null) => lookup(ENGINE_TYPE_MAP, v);
export const translateTransmission = (v?: string | null) => lookup(TRANSMISSION_MAP, v);
export const translateDrive = (v?: string | null) => lookup(DRIVE_MAP, v);
export const translateBody = (v?: string | null) => lookup(BODY_MAP, v);
export const translateColor = (v?: string | null) => lookup(COLOR_MAP, v);
export const translateWheel = (v?: string | null) => lookup(WHEEL_MAP, v);
export const translatePts = (v?: string | null) => lookup(PTS_MAP, v);
export const translateCondition = (v?: string | null) => lookup(CONDITION_MAP, v);

export function getColorHex(color?: string | null): string | undefined {
  if (!color) return undefined;
  return COLOR_HEX_MAP[String(color).trim().toLowerCase()];
}

export function formatEngineVolume(rawVolume: number | string | undefined | null): string {
  const v = Number(rawVolume);
  if (!v || isNaN(v)) return '';
  const liters = v > 100 ? v / 1000 : v;
  return `${liters.toFixed(1)} л`;
}
