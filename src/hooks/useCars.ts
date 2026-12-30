import { useState, useEffect, useRef } from 'react';
import type { Car } from '../types';
import { getColorHex } from '../utils/translations';

const FEED_TIMEOUT_MS = 30_000;
const MAX_ATTEMPTS = 2;

const CACHE_KEY = 'lada_parnas_cars_cache_v1';
const CACHE_FRESH_MS = 10 * 60 * 1000;     // 10 минут — не дёргаем сеть лишний раз при переходах
const CACHE_STALE_MAX_MS = 24 * 60 * 60 * 1000; // 24 часа — фолбэк при сбое сети

interface CachedFeed {
  updatedAt: number;
  cars: Car[];
}

function readCarsCache(): CachedFeed | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedFeed>;
    if (
      typeof parsed?.updatedAt !== 'number' ||
      !Array.isArray(parsed.cars) ||
      parsed.cars.length === 0
    ) {
      return null;
    }
    if (Date.now() - parsed.updatedAt > CACHE_STALE_MAX_MS) {
      window.localStorage.removeItem(CACHE_KEY);
      return null;
    }
    return { updatedAt: parsed.updatedAt, cars: parsed.cars };
  } catch {
    return null;
  }
}

function writeCarsCache(cars: Car[]): void {
  if (cars.length === 0) return;
  try {
    const payload: CachedFeed = { updatedAt: Date.now(), cars };
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota or private-mode errors
  }
}

function parseVehiclesXml(xmlText: string): Car[] {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlText, 'text/xml');

  if (xmlDoc.getElementsByTagName('parsererror').length > 0) {
    throw new Error('Ошибка парсинга XML. Сервер вернул невалидный фид.');
  }

  const vehicleNodes = xmlDoc.getElementsByTagName('vehicle');
  const parsedCars: Car[] = [];
  const seenVins = new Set<string>();
  const currentYear = new Date().getFullYear();

  for (let i = 0; i < vehicleNodes.length; i++) {
    const v = vehicleNodes[i];
    const children = v.children;
    const fields = new Map<string, string>();
    const photos: string[] = [];

    for (let j = 0; j < children.length; j++) {
      const el = children[j];
      const tag = el.tagName.toLowerCase();

      if (tag === 'photos') {
        const photoEls = el.getElementsByTagName('photo');
        for (let k = 0; k < photoEls.length; k++) {
          const url = photoEls[k].textContent?.trim();
          if (url) photos.push(url);
        }
        continue;
      }

      if (fields.has(tag)) continue;

      let txt = el.textContent?.trim() ?? '';
      if (!txt) continue;
      if (tag === 'equipment') {
        txt = txt.replace(/\s+/g, ' ');
      }
      fields.set(tag, txt);
    }

    if (photos.length === 0) continue;

    const getVal = (...tags: string[]) => {
      for (const tag of tags) {
        const val = fields.get(tag.toLowerCase());
        if (val) return val;
      }
      return '';
    };

    const dealerName = getVal('dealer');
    if (!dealerName.toLowerCase().includes('парнас')) {
      continue;
    }

    const brand = getVal('brand');
    const brandLower = brand.toLowerCase();
    if (!brandLower.includes('lada') && !brandLower.includes('ваз')) {
      continue;
    }

    const vin = getVal('vin');
    if (vin) {
      if (seenVins.has(vin)) continue;
      seenVins.add(vin);
    }

    const color = getVal('bodyColor', 'color');

    parsedCars.push({
      id: vin || getVal('id') || String(parsedCars.length + 1),
      vin,
      brand,
      model: getVal('model'),
      modification: getVal('modification'),
      year: parseInt(getVal('year'), 10) || currentYear,
      price: parseInt(getVal('price'), 10) || 0,
      creditDiscount: parseInt(getVal('creditDiscount', 'credit_discount'), 10) || 0,
      tradeinDiscount: parseInt(getVal('tradeinDiscount', 'tradein_discount'), 10) || 0,
      insuranceDiscount: parseInt(getVal('insuranceDiscount', 'insurance_discount'), 10) || 0,
      photos,
      dealer: dealerName,
      bodyType: getVal('bodyType', 'body_type', 'bodyConfiguration'),
      color,
      colorHex: getVal('colorHex', 'color_hex') || getColorHex(color),
      drive: getVal('driveType', 'drive', 'gear_type'),
      transmission: getVal('gearboxType', 'gearbox', 'transmission'),
      fuelType: getVal('engineType', 'fuel_type'),
      engineVolume: parseFloat(getVal('engineVolume', 'volume')) || 0,
      enginePower: parseInt(getVal('enginePower', 'power'), 10) || 0,
      mileage: parseInt(getVal('mileage', 'run'), 10) || 0,
      complectation: getVal('complectation'),
      equipment: getVal('equipment'),
      ownersCount: parseInt(getVal('ownersCount', 'owners_number'), 10) || 0,
      condition: getVal('vehicleCondition', 'condition', 'state'),
      doorsCount: parseInt(getVal('bodyDoorCount', 'doorsCount', 'doors_count'), 10) || 0,
      wheel: getVal('steeringWheel', 'wheel'),
      pts: getVal('ptsType', 'pts'),
      description: getVal('description', 'comment', 'remark'),
    });
  }

  return parsedCars;
}

async function fetchFeedXml(signal: AbortSignal): Promise<string> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const attemptController = new AbortController();
    const onParentAbort = () => attemptController.abort();
    signal.addEventListener('abort', onParentAbort, { once: true });
    const timer = window.setTimeout(() => attemptController.abort(), FEED_TIMEOUT_MS);

    try {
      const res = await fetch('/feed.php', {
        signal: attemptController.signal,
        cache: 'default',
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      return await res.text();
    } catch (err) {
      lastError = err;
      if (signal.aborted) {
        throw err;
      }
      if (attempt < MAX_ATTEMPTS) {
        await new Promise((resolve) => window.setTimeout(resolve, 1000));
      }
    } finally {
      window.clearTimeout(timer);
      signal.removeEventListener('abort', onParentAbort);
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Не удалось загрузить фид');
}

export function useCars() {
  const initialCacheRef = useRef<CachedFeed | null | undefined>(undefined);
  if (initialCacheRef.current === undefined) {
    initialCacheRef.current = readCarsCache();
  }

  const [cars, setCars] = useState<Car[]>(() => initialCacheRef.current?.cars ?? []);
  const [loading, setLoading] = useState<boolean>(() => initialCacheRef.current === null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const cached = initialCacheRef.current ?? null;
    const hasCached = cached !== null && cached.cars.length > 0;
    const isFresh = cached !== null && Date.now() - cached.updatedAt < CACHE_FRESH_MS;

    if (isFresh) {
      return;
    }

    const controller = new AbortController();

    async function fetchCars() {
      if (!hasCached) {
        setLoading(true);
      }
      setError(null);

      try {
        const xmlText = await fetchFeedXml(controller.signal);
        if (controller.signal.aborted) return;

        const parsedCars = parseVehiclesXml(xmlText);
        if (parsedCars.length > 0) {
          setCars(parsedCars);
          writeCarsCache(parsedCars);
        } else if (!hasCached) {
          setCars([]);
        }
      } catch (err) {
        if (!controller.signal.aborted && (err as Error).name !== 'AbortError') {
          if (!hasCached) {
            setError((err as Error).message);
          }
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchCars();
    return () => controller.abort();
  }, []);

  return { cars, loading, error };
}
