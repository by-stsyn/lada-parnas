import { useEffect, useRef, useState } from 'react';
import { MapPin, Navigation } from 'lucide-react';
import { DEALER_PHONE_DISPLAY, DEALER_PHONE_HREF } from '../utils/phone';
import { trackPhoneClick } from '../utils/sendLead';
import {
  GiftCluster,
  SnowDrift,
  PineCornerSwag,
  HollySprig,
} from './NewYearDecor';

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
              '<strong style="font-size:14px;color:#4c5865;text-transform:uppercase;">LADA Прагматика Парнас</strong>',
            balloonContentBody: [
              '<div style="font-size:13px;line-height:1.5;color:#54616c;margin-top:4px;">',
              'СПб, ул. Меркурьева, 6 стр.1<br/>',
              'Ежедневно с 09:00 до 21:00<br/>',
              `<a href="${DEALER_PHONE_HREF}" style="color:#e37639;font-weight:700;text-decoration:none;">${DEALER_PHONE_DISPLAY}</a>`,
              '</div>',
              '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">',
              `<a href="${YANDEX_MAPS_LINK}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:6px 14px;background:#e37639;color:#fff;border-radius:17px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.6px;text-decoration:none;">Маршрут</a>`,
              `<a href="${YANDEX_TAXI_LINK}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:6px 14px;border:1px solid #54616c;color:#4c5865;border-radius:17px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.6px;text-decoration:none;">Такси</a>`,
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
    <section id="contacts" className="bg-surface border-t border-line py-16 md:py-20 scroll-mt-[104px] overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="mb-10 flex items-end justify-between gap-6">
          <div>
            <p className="lada-eyebrow mb-2">Свяжитесь с нами</p>
            <h2 className="lada-h2">Контакты и адрес</h2>
          </div>
          <GiftCluster preset="trio" withCandyCane className="hidden sm:inline-flex mb-0.5 flex-shrink-0" />
        </div>

        <div className="relative bg-white border border-line grid grid-cols-1 lg:grid-cols-2 min-h-[460px]">
          <SnowDrift variant="card" />
          <PineCornerSwag position="top-left" baubleColor="red" className="hidden sm:block" />
          {/* Left info */}
          <div className="p-8 md:p-10 flex flex-col justify-between">
            <div>
              <div className="mb-8 pb-6 border-b border-line pt-7 sm:pt-8">
                <h3 className="lada-h3 mb-1 inline-flex items-center gap-2 flex-wrap">
                  LADA Прагматика Парнас
                  <HollySprig size="sm" />
                </h3>
                <p className="text-[14px] text-muted">Официальный дилер LADA в Санкт-Петербурге</p>
              </div>

              <div className="divide-y divide-line">
                <div className="pb-5">
                  <p className="lada-label mb-1">Отдел продаж</p>
                  <a
                    href={DEALER_PHONE_HREF}
                    onClick={trackPhoneClick}
                    className="text-[22px] md:text-[26px] font-bold text-steel hover:text-lada transition-colors tabular-nums leading-tight block"
                  >
                    {DEALER_PHONE_DISPLAY}
                  </a>
                  <p className="text-[14px] text-muted mt-1">Ежедневно с 09:00 до 21:00</p>
                </div>

                <div className="py-5">
                  <p className="lada-label mb-1">Адрес</p>
                  <a
                    href={YANDEX_MAPS_LINK}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[16px] text-steel hover:text-lada transition-colors leading-snug block"
                  >
                    СПб, ул. Меркурьева, 6 стр.1
                  </a>
                  <p className="text-[14px] text-muted mt-0.5">ст. м. Парнас</p>
                </div>

                <div className="pt-5">
                  <p className="lada-label mb-1">Электронная почта</p>
                  <a
                    href="mailto:call@lada-parnas.ru"
                    className="text-[16px] text-steel hover:text-lada transition-colors"
                  >
                    call@lada-parnas.ru
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-line flex flex-col sm:flex-row gap-3">
              <a
                href={DEALER_PHONE_HREF}
                onClick={trackPhoneClick}
                className="lada-btn-primary flex-1"
              >
                Позвонить
              </a>
              <a
                href={YANDEX_MAPS_LINK}
                target="_blank"
                rel="noreferrer"
                className="lada-btn-secondary flex-1"
              >
                Маршрут
              </a>
            </div>
          </div>

          {/* Right map (Yandex Maps JS API 2.1 without widget ad banners) */}
          <div className="relative min-h-[340px] lg:min-h-full bg-surface-alt border-t lg:border-t-0 lg:border-l border-line">
            <div
              ref={mapContainerRef}
              className="absolute inset-0 w-full h-full"
              aria-label="LADA Прагматика Парнас на карте"
            />
            {mapError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-surface">
                <MapPin size={28} strokeWidth={1.5} className="text-lada mb-3" />
                <p className="text-[15px] font-bold text-steel mb-1">Не удалось загрузить карту</p>
                <p className="text-[13px] text-muted mb-5">СПб, ул. Меркурьева, 6 стр.1</p>
                <a
                  href={YANDEX_MAPS_LINK}
                  target="_blank"
                  rel="noreferrer"
                  className="lada-btn-primary gap-2"
                >
                  <Navigation size={14} strokeWidth={1.5} />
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
