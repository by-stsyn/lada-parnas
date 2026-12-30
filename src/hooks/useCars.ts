import { useState, useEffect } from 'react';
import type { Car } from '../types';

export function useCars() {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchCars() {
      try {
        // 👇 ИЗМЕНЕНО: Теперь стучимся к нашему PHP-прокси на Reg.ru
        const res = await fetch('/feed.php', {
          signal: controller.signal,
          cache: 'no-store' // Отключаем кэш браузера, чтобы машины всегда были свежими
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const xmlText = await res.text();
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlText, "text/xml");
        
        // Проверяем, не отдал ли сервер HTML-ошибку вместо XML
        if (xmlDoc.getElementsByTagName('parsererror').length > 0) {
           throw new Error('Ошибка парсинга XML. Сервер вернул невалидный фид.');
        }

        const vehicleNodes = xmlDoc.querySelectorAll("vehicle");
        const parsedCars: Car[] = [];
        const seenVins = new Set<string>(); // Для защиты от дубликатов

        vehicleNodes.forEach((v) => {
          const getVal = (tag: string) => v.querySelector(tag)?.textContent || "";

          // --- ФИЛЬТР ПО ДИЛЕРСКОМУ ЦЕНТРУ ---
          // Сделали проверку чуть гибче, чтобы ловить и "Прагматика Лада Парнас", и "Прагматика Парнас"
          const dealerName = getVal("dealer").trim().toLowerCase();
          if (!dealerName.includes("парнас")) {
            return; 
          }

          const photos: string[] = [];
          v.querySelectorAll("photos > photo").forEach(p => {
            if (p.textContent) photos.push(p.textContent);
          });
          
          if (photos.length === 0) return; 

          const car: Car = {
            id: getVal("vin") || Math.random().toString(),
            vin: getVal("vin"),
            brand: getVal("brand"),
            model: getVal("model"),
            modification: getVal("modification"),
            year: parseInt(getVal("year"), 10) || new Date().getFullYear(),
            price: parseInt(getVal("price"), 10) || 0,
            creditDiscount: parseInt(getVal("creditDiscount"), 10) || 0,
            tradeinDiscount: parseInt(getVal("tradeinDiscount"), 10) || 0,
            photos: photos,
            bodyType: getVal("bodyType") || getVal("body_type"),
            color: getVal("bodyColor") || getVal("color"),
            drive: getVal("drive") || getVal("gear_type"),
            transmission: getVal("gearbox") || getVal("transmission"),
            fuelType: getVal("engineType") || getVal("fuel_type"),
            engineVolume: parseFloat(getVal("engineVolume")) || parseFloat(getVal("volume")) || 0,
            enginePower: parseInt(getVal("enginePower"), 10) || parseInt(getVal("power"), 10) || 0,
            mileage: parseInt(getVal("mileage"), 10) || parseInt(getVal("run"), 10) || 0,
            equipment: getVal("equipment") || getVal("complectation"),
            ownersCount: parseInt(getVal("ownersCount"), 10) || parseInt(getVal("owners_number"), 10) || 0,
            condition: getVal("condition") || getVal("state"),
            doorsCount: parseInt(getVal("doorsCount"), 10) || parseInt(getVal("doors_count"), 10) || 0,
            wheel: getVal("steeringWheel") || getVal("wheel"),
            pts: getVal("ptsType") || getVal("pts"),
            description: getVal("description") || getVal("comment") || getVal("remark"),
          };

          // --- ЗАЩИТА ОТ ДУБЛИКАТОВ ---
          if (car.vin && seenVins.has(car.vin)) {
            return; 
          }
          if (car.vin) {
            seenVins.add(car.vin);
          }

          // --- ФИЛЬТР ПО БРЕНДУ ---
          if (car.brand.toLowerCase().includes('lada') || car.brand.toLowerCase().includes('ваз')) {
            parsedCars.push(car);
          }
        });

        setCars(parsedCars);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          console.error("Ошибка при загрузке фида:", err);
          setError((err as Error).message);
        }
      } finally {
        setLoading(false);
      }
    }

    fetchCars();
    return () => controller.abort();
  }, []);

  return { cars, loading, error };
}
