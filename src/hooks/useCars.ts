import { useState, useEffect } from 'react';
import type { Car } from '../types';
import { getColorHex } from '../utils/translations';

const FEED_TIMEOUT_MS = 30_000;
const MAX_ATTEMPTS = 2;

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
        cache: 'no-store',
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
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchCars() {
      setLoading(true);
      setError(null);

      try {
        const xmlText = await fetchFeedXml(controller.signal);
        if (controller.signal.aborted) return;

        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlText, 'text/xml');

        if (xmlDoc.getElementsByTagName('parsererror').length > 0) {
          throw new Error('Ошибка парсинга XML. Сервер вернул невалидный фид.');
        }

        const vehicleNodes = xmlDoc.querySelectorAll('vehicle');
        const parsedCars: Car[] = [];
        const seenVins = new Set<string>();

        vehicleNodes.forEach((v) => {
          const getVal = (...tags: string[]) => {
            for (const tag of tags) {
              const txt = v.querySelector(tag)?.textContent?.trim();
              if (txt) return txt;
            }
            return '';
          };

          const dealerName = getVal('dealer');
          if (!dealerName.toLowerCase().includes('парнас')) {
            return;
          }

          const photos: string[] = [];
          v.querySelectorAll('photos > photo').forEach((p) => {
            const url = p.textContent?.trim();
            if (url) photos.push(url);
          });

          if (photos.length === 0) return;

          const color = getVal('bodyColor', 'color');
          const vin = getVal('vin');
          const brand = getVal('brand');

          const car: Car = {
            id: vin || getVal('id') || String(parsedCars.length + 1),
            vin,
            brand,
            model: getVal('model'),
            modification: getVal('modification'),
            year: parseInt(getVal('year'), 10) || new Date().getFullYear(),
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
          };

          if (car.vin && seenVins.has(car.vin)) {
            return;
          }
          if (car.vin) {
            seenVins.add(car.vin);
          }

          if (car.brand.toLowerCase().includes('lada') || car.brand.toLowerCase().includes('ваз')) {
            parsedCars.push(car);
          }
        });

        setCars(parsedCars);
      } catch (err) {
        if (!controller.signal.aborted && (err as Error).name !== 'AbortError') {
          setError((err as Error).message);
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
