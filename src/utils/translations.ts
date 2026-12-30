export const TRANSMISSION_MAP: Record<string, string> = {
  MT: 'Механика',
  AT: 'Автомат',
  AMT: 'Робот',
  CVT: 'Вариатор',
  manual: 'Механика',
  automatic: 'Автомат',
  robot: 'Робот',
  'механика': 'Механика',
  'автомат': 'Автомат',
  'робот': 'Робот',
  'вариатор': 'Вариатор',
};

export const DRIVE_MAP: Record<string, string> = {
  front: 'Передний',
  full_4wd: 'Полный',
  '4wd': 'Полный',
  all: 'Полный',
  awd: 'Полный',
  rear: 'Задний',
  fwd: 'Передний',
  rwd: 'Задний',
  '4x4': 'Полный',
};

export const FUEL_MAP: Record<string, string> = {
  petrol: 'Бензин',
  gasoline: 'Бензин',
  diesel: 'Дизель',
  hybrid: 'Гибрид',
  electric: 'Электро',
  gas: 'Газ / Бензин',
  'бензин': 'Бензин',
  'дизель': 'Дизель',
  'гибрид': 'Гибрид',
  'электро': 'Электро',
};

export const BODY_MAP: Record<string, string> = {
  sedan: 'Седан',
  hatchback: 'Хэтчбек',
  universal: 'Универсал',
  wagon: 'Универсал',
  estate: 'Универсал',
  suv: 'Внедорожник',
  crossover: 'Кроссовер',
  liftback: 'Лифтбэк',
  minivan: 'Минивэн',
  van: 'Фургон',
  pickup: 'Пикап',
  coupe: 'Купе',
  cabriolet: 'Кабриолет',
  'седан': 'Седан',
  'хэтчбек': 'Хэтчбек',
  'универсал': 'Универсал',
  'внедорожник': 'Внедорожник',
  'кроссовер': 'Кроссовер',
  'лифтбэк': 'Лифтбэк',
  'минивэн': 'Минивэн',
};

export function translateTransmission(v: string) {
  return TRANSMISSION_MAP[v] ?? TRANSMISSION_MAP[v.toLowerCase()] ?? v;
}

export function translateDrive(v: string) {
  return DRIVE_MAP[v] ?? DRIVE_MAP[v.toLowerCase()] ?? v;
}

export function translateFuel(v: string) {
  return FUEL_MAP[v] ?? FUEL_MAP[v.toLowerCase()] ?? v;
}

export function translateBody(v: string) {
  return BODY_MAP[v] ?? BODY_MAP[v.toLowerCase()] ?? v;
}

export const COLOR_MAP: Record<string, string> = {
  white: 'Белый',
  black: 'Чёрный',
  silver: 'Серебристый',
  grey: 'Серый',
  gray: 'Серый',
  red: 'Красный',
  blue: 'Синий',
  green: 'Зелёный',
  yellow: 'Жёлтый',
  orange: 'Оранжевый',
  brown: 'Коричневый',
  beige: 'Бежевый',
  gold: 'Золотистый',
  violet: 'Фиолетовый',
  purple: 'Фиолетовый',
  pink: 'Розовый',
  'light blue': 'Голубой',
  'dark blue': 'Тёмно-синий',
  'dark green': 'Тёмно-зелёный',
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

export function translateColor(v: string) {
  if (!v) return '';
  return COLOR_MAP[v] ?? COLOR_MAP[v.toLowerCase()] ?? v;
}
