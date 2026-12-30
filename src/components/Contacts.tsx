import { useEffect, useRef, useState } from 'react';
import { MapPin, Phone, Mail, Clock, Navigation } from 'lucide-react';
import { DEALER_PHONE_DISPLAY, DEALER_PHONE_HREF } from '../utils/phone';
import { trackPhoneClick } from '../utils/sendLead';

const DEALER_COORDS: [number, number] = [60.071757, 30.340078];
const YANDEX_MAPS_LINK = 'https://yandex.ru/maps/?text=Санкт-Петербург+ул+Меркурьева+6';
const YANDEX_TAXI_LINK = `https://taxi.yandex.ru/order?gfrom=,&gto=${DEALER_COORDS[0]},${DEALER_COORDS[1]}&lang=ru`;
const YANDEX_MAPS_API_KEY = (import.meta.env.VITE_YANDEX_MAPS_API_KEY || '').trim();

interface YMapsMapInstance {
  geoObjects: {
    add: (obj: unknown) => void;
  };
  behaviors: {
    disable: (name: string) => void;
  };
  destroy: () => void;
}

interface YMapsApi {
  ready: (cb: () => void) => void;
  Map: new (
    container: HTMLElement,
    state: { center: [number, number]; zoom: number; controls: string[] },
    options?: Record<string, unknown>
  ) => YMapsMapInstance;
  Placemark: new (
    coords: [number, number],
    properties: Record<string, string>,
    options?: Record<string, unknown>
  ) => unknown;
}

declare global {
  interface Window {
    ymaps?: YMapsApi;
  }
}

let ymapsLoaderPromise: Promise<YMapsApi> | null = null;

function loadYMapsApi(): Promise<YMapsApi> {
  if (window.ymaps) {
    return new Promise((resolve) => {
      window.ymaps!.ready(() => resolve(window.ymaps!));
    });
  }

  if (ymapsLoaderPromise) {
    return ymapsLoaderPromise;
  }

  ymapsLoaderPromise = new Promise<YMapsApi>((resolve, reject) => {
    const existing = document.getElementById('yandex-maps-js-api') as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener('load', () => {
        if (window.ymaps) {
          window.ymaps.ready(() => resolve(window.ymaps!));
        } else {
          reject(new Error('ymaps unavailable'));
        }
      });
      existing.addEventListener('error', () => reject(new Error('Failed to load Yandex Maps API')));
      return;
    }

    const script = document.createElement('script');
    script.id = 'yandex-maps-js-api';
    const keyParam = YANDEX_MAPS_API_KEY ? `apikey=${encodeURIComponent(YANDEX_MAPS_API_KEY)}&` : '';
    script.src = `https://api-maps.yandex.ru/2.1/?${keyParam}lang=ru_RU`;
    script.async = true;
    script.onload = () => {
      if (window.ymaps) {
        window.ymaps.ready(() => resolve(window.ymaps!));
      } else {
        ymapsLoaderPromise = null;
        reject(new Error('ymaps unavailable'));
      }
    };
    script.onerror = () => {
      ymapsLoaderPromise = null;
      reject(new Error('Failed to load Yandex Maps API'));
    };
    document.head.appendChild(script);
  });

  return ymapsLoaderPromise;
}

export function Contacts() {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [mapError, setMapError] = useState(false);

  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    let cancelled = false;
    let mapInstance: YMapsMapInstance | null = null;

    loadYMapsApi()
      .then((ymaps) => {
        if (cancelled || !mapContainerRef.current) return;

        mapInstance = new ymaps.Map(
          mapContainerRef.current,
          {
            center: DEALER_COORDS,
            zoom: 16,
            controls: ['zoomControl', 'geolocationControl', 'fullscreenControl'],
          },
          {
            suppressMapOpenBlock: false,
          }
        );

        mapInstance.behaviors.disable('scrollZoom');

        const placemark = new ymaps.Placemark(
          DEALER_COORDS,
          {
            hintContent: 'LADA Прагматика Парнас',
            balloonContentHeader:
              '<strong style="font-size:14px;color:#111827;">LADA Прагматика Парнас</strong>',
            balloonContentBody: [
              '<div style="font-size:13px;line-height:1.5;color:#374151;margin-top:4px;">',
              'СПб, ул. Меркурьева, 6 стр.1<br/>',
              'Ежедневно с 09:00 до 21:00<br/>',
              `<a href="${DEALER_PHONE_HREF}" style="color:#FF7900;font-weight:700;text-decoration:none;">${DEALER_PHONE_DISPLAY}</a>`,
              '</div>',
              '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">',
              `<a href="${YANDEX_MAPS_LINK}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:6px 10px;background:#FF7900;color:#fff;border-radius:8px;font-size:12px;font-weight:700;text-decoration:none;">Маршрут</a>`,
              `<a href="${YANDEX_TAXI_LINK}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:6px 10px;background:#FFCC00;color:#111827;border-radius:8px;font-size:12px;font-weight:700;text-decoration:none;">Вызвать такси</a>`,
              '</div>',
            ].join(''),
          },
          {
            preset: 'islands#orangeAutoIcon',
          }
        );

        mapInstance.geoObjects.add(placemark);
      })
      .catch(() => {
        if (!cancelled) setMapError(true);
      });

    return () => {
      cancelled = true;
      if (mapInstance) {
        mapInstance.destroy();
      }
    };
  }, []);

  return (
    <section id="contacts" className="bg-white py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4">

        {/* Заголовок */}
        <div className="mb-10 md:mb-12">
          <p className="text-lada text-[11px] font-bold uppercase tracking-[0.2em] mb-3">Свяжитесь с нами</p>
          <h2 className="text-3xl md:text-5xl font-black text-onyx uppercase tracking-tight leading-none">
            Контакты и адрес
          </h2>
        </div>

        {/* Главная карточка контактов */}
        <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden flex flex-col lg:grid lg:grid-cols-2 min-h-[500px]">

          {/* Левая часть - Информация */}
          <div className="p-8 md:p-12 flex flex-col justify-between relative">
            <div>
              <div className="mb-10">
                <h3 className="text-2xl md:text-3xl font-black text-onyx uppercase tracking-tight mb-2">LADA Прагматика Парнас</h3>
                <p className="text-gray-500 font-medium">Официальный дилер LADA в Санкт-Петербурге</p>
              </div>

              <div className="space-y-6">

                {/* Телефон - Акцентный блок */}
                <div className="flex items-start gap-5">
                  <div className="w-12 h-12 rounded-2xl bg-lada/10 flex items-center justify-center flex-shrink-0 mt-1">
                    <Phone size={24} className="text-lada" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Отдел продаж</span>
                    <a href={DEALER_PHONE_HREF} onClick={trackPhoneClick} className="text-2xl md:text-3xl font-black text-onyx hover:text-lada transition-colors tracking-tight leading-none">
                      {DEALER_PHONE_DISPLAY}
                    </a>
                    <div className="flex items-center gap-2 mt-3 text-sm text-gray-600 font-medium">
                      <Clock size={16} className="text-lada" />
                      <span>Ежедневно с 09:00 до 21:00</span>
                    </div>
                  </div>
                </div>

                <div className="h-px w-full bg-gray-100 my-4" />

                {/* Адрес */}
                <div className="flex items-start gap-5">
                  <div className="w-10 h-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <MapPin size={20} className="text-gray-400" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Ждем вас в гости</span>
                    <a href={YANDEX_MAPS_LINK} target="_blank" rel="noreferrer" className="text-base font-bold text-onyx hover:text-lada transition-colors leading-tight">
                      СПб, ул. Меркурьева, 6 стр.1
                    </a>
                    <span className="text-sm text-gray-500 font-medium mt-1">ст. м. Парнас</span>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-start gap-5">
                  <div className="w-10 h-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Mail size={20} className="text-gray-400" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Для писем</span>
                    <a href="mailto:call@lada-parnas.ru" className="text-base font-bold text-onyx hover:text-lada transition-colors">
                      call@lada-parnas.ru
                    </a>
                  </div>
                </div>

              </div>
            </div>

            {/* Кнопки действий */}
            <div className="mt-10 pt-4 flex flex-col sm:flex-row gap-3">
              <a
                href={DEALER_PHONE_HREF}
                onClick={trackPhoneClick}
                className="flex-1 flex items-center justify-center gap-2 bg-lada text-white px-6 py-4 rounded-xl font-bold text-sm uppercase tracking-widest hover:bg-orange-600 active:scale-95 transition-all shadow-md shadow-lada/20"
              >
                <Phone size={18} />
                Позвонить
              </a>
              <a
                href={YANDEX_MAPS_LINK}
                target="_blank"
                rel="noreferrer"
                className="flex-1 flex items-center justify-center gap-2 bg-gray-50 border border-gray-200 text-onyx px-6 py-4 rounded-xl font-bold text-sm uppercase tracking-widest hover:bg-white hover:border-gray-300 active:scale-95 transition-all"
              >
                <Navigation size={18} className="text-gray-400" />
                Маршрут
              </a>
            </div>
          </div>

          {/* Правая часть - Карта (Yandex Maps JS API 2.1 без рекламных баннеров виджета) */}
          <div className="relative min-h-[350px] lg:min-h-full bg-gray-100 border-t lg:border-t-0 lg:border-l border-gray-100">
            <div
              ref={mapContainerRef}
              className="absolute inset-0 w-full h-full"
              aria-label="Прагматика LADA Парнас на карте"
            />
            {mapError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gray-50">
                <MapPin size={32} className="text-lada mb-3" />
                <p className="text-sm font-bold text-onyx mb-1">Не удалось загрузить карту</p>
                <p className="text-xs text-gray-500 mb-4">СПб, ул. Меркурьева, 6 стр.1</p>
                <a
                  href={YANDEX_MAPS_LINK}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 bg-lada text-white px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-orange-600 transition-colors"
                >
                  <Navigation size={14} />
                  Открыть в Яндекс Картах
                </a>
              </div>
            )}
          </div>

        </div>
      </div>
    </section>
  );
}
