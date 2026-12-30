import { useState } from 'react';
import { PhotoSlider } from './PhotoSlider';
import { SnowDrift, HollySprig } from './NewYearDecor';
import {
  translateTransmission,
  translateDrive,
  translateBody,
  translateColor,
  formatEngineVolume,
} from '../utils/translations';
import type { Car } from '../types';

function fmt(n: number | undefined | null) {
  if (typeof n !== 'number' || isNaN(n)) return '---';
  return n.toLocaleString('ru-RU');
}

interface Props {
  car: Car;
  onBook: (car: Car) => void;
  onDetail: (car: Car) => void;
}

export function CarCard({ car, onBook, onDetail }: Props) {
  const price = Number(car.price) || 0;
  const creditDiscount = Number(car.creditDiscount) || 0;
  const tradeinDiscount = Number(car.tradeinDiscount) || 0;
  const enginePower = Number(car.enginePower) || 0;
  const year = Number(car.year) || 0;

  const photos =
    Array.isArray(car.photos) && car.photos.length > 0 ? car.photos : ['/fallback-iskra.png'];

  const gearboxLabel = translateTransmission(car.transmission);
  const driveLabel = translateDrive(car.drive);
  const colorLabel = translateColor(car.color);
  const bodyLabel = translateBody(car.bodyType);
  const engineVolumeLabel = formatEngineVolume(car.engineVolume);

  const [creditOn, setCreditOn] = useState(false);
  const [tradeinOn, setTradeinOn] = useState(false);

  const appliedDiscount = (creditOn ? creditDiscount : 0) + (tradeinOn ? tradeinDiscount : 0);
  const finalPrice = price - appliedDiscount;
  const hasAnyDiscount = creditDiscount > 0 || tradeinDiscount > 0;

  const specs = [
    bodyLabel ? { label: 'Кузов', value: bodyLabel } : null,
    engineVolumeLabel ? { label: 'Объём', value: engineVolumeLabel } : null,
    enginePower > 0 ? { label: 'Мощность', value: `${enginePower} л.с.` } : null,
    gearboxLabel ? { label: 'КПП', value: gearboxLabel } : null,
    driveLabel ? { label: 'Привод', value: driveLabel } : null,
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <article className="relative bg-white border border-line hover:border-line-strong transition-colors duration-150 flex flex-col">
      <SnowDrift variant="thin" />
      <div className="relative cursor-pointer bg-surface-alt overflow-hidden" onClick={() => onDetail(car)}>
        <PhotoSlider photos={photos} alt={`${car.brand} ${car.model}`} />
        <div className="absolute top-3 left-3 bg-white/95 text-steel text-[11px] font-bold uppercase tracking-[0.06em] px-2.5 py-1 border border-line">
          В наличии{year > 0 ? ` · ${year}` : ''}
        </div>
        <div
          className="absolute top-2.5 right-2.5 pointer-events-none select-none flex items-center gap-1"
          aria-hidden="true"
        >
          <HollySprig size="sm" />
        </div>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <button
          onClick={() => onDetail(car)}
          className="text-left mb-3 group"
        >
          <h3 className="text-[18px] font-bold uppercase tracking-[0.02em] leading-[1.3] text-steel group-hover:text-lada transition-colors">
            {car.brand} {car.model}
          </h3>
          {car.modification && (
            <span className="block text-[13px] font-normal text-muted mt-0.5 leading-snug">
              {car.modification}
            </span>
          )}
        </button>

        {/* Hairline specs table */}
        {specs.length > 0 && (
          <div className="border-t border-line divide-y divide-line mb-3">
            {specs.map(({ label, value }) => (
              <div key={label} className="flex items-baseline justify-between py-1.5 gap-3">
                <span className="text-[11px] uppercase tracking-[0.04em] text-subtle">{label}</span>
                <span className="text-[13px] text-steel tabular-nums text-right truncate">{value}</span>
              </div>
            ))}
          </div>
        )}

        {colorLabel && (
          <div className="flex items-center gap-2 py-1.5 border-t border-line mb-3">
            <span
              className="w-3 h-3 rounded-full border border-line-strong flex-shrink-0"
              style={{ backgroundColor: car.colorHex || '#d9dcdc' }}
              aria-hidden="true"
            />
            <span className="text-[12px] text-muted">{colorLabel}</span>
          </div>
        )}

        {/* Discount toggles */}
        {hasAnyDiscount && (
          <div className="flex flex-wrap gap-2 mb-4">
            {creditDiscount > 0 && (
              <button
                type="button"
                onClick={() => setCreditOn((v) => !v)}
                className={`inline-flex items-center gap-2 text-[12px] px-3 py-1.5 border transition-colors ${
                  creditOn
                    ? 'border-lada bg-lada-tint text-steel font-bold'
                    : 'border-line-strong bg-white text-muted hover:border-body'
                }`}
              >
                <span
                  className={`w-3 h-3 border flex items-center justify-center flex-shrink-0 ${
                    creditOn ? 'border-lada bg-lada' : 'border-line-strong'
                  }`}
                >
                  {creditOn && (
                    <svg viewBox="0 0 10 8" className="w-2 h-2" fill="none">
                      <path d="M1 4L4 7L9 1" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </span>
                <span className="tabular-nums">Кредит −{fmt(creditDiscount)} ₽</span>
              </button>
            )}
            {tradeinDiscount > 0 && (
              <button
                type="button"
                onClick={() => setTradeinOn((v) => !v)}
                className={`inline-flex items-center gap-2 text-[12px] px-3 py-1.5 border transition-colors ${
                  tradeinOn
                    ? 'border-lada bg-lada-tint text-steel font-bold'
                    : 'border-line-strong bg-white text-muted hover:border-body'
                }`}
              >
                <span
                  className={`w-3 h-3 border flex items-center justify-center flex-shrink-0 ${
                    tradeinOn ? 'border-lada bg-lada' : 'border-line-strong'
                  }`}
                >
                  {tradeinOn && (
                    <svg viewBox="0 0 10 8" className="w-2 h-2" fill="none">
                      <path d="M1 4L4 7L9 1" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </span>
                <span className="tabular-nums">Трейд-ин −{fmt(tradeinDiscount)} ₽</span>
              </button>
            )}
          </div>
        )}

        {/* Price baseline */}
        <div className="mt-auto pt-3 border-t border-line mb-4">
          {appliedDiscount > 0 ? (
            <div>
              <div className="flex items-center gap-2 text-[12px] mb-0.5">
                <span className="text-footnote line-through tabular-nums">{fmt(price)}&nbsp;₽</span>
                <span className="text-lada font-bold tabular-nums">−{fmt(appliedDiscount)} ₽</span>
              </div>
              <div className="text-[20px] font-bold text-lada tabular-nums leading-none">
                {fmt(finalPrice)}&nbsp;₽<sup className="text-[11px] font-normal text-footnote ml-0.5">¹</sup>
              </div>
            </div>
          ) : (
            <div className="text-[20px] font-bold text-steel tabular-nums leading-none">
              {fmt(price)}&nbsp;₽<sup className="text-[11px] font-normal text-footnote ml-0.5">¹</sup>
            </div>
          )}
        </div>

        <div className="flex gap-2.5">
          <button onClick={() => onBook(car)} className="lada-btn-primary flex-1 px-4">
            Забронировать
          </button>
          <button onClick={() => onDetail(car)} className="lada-btn-secondary px-4">
            Подробнее
          </button>
        </div>
      </div>
    </article>
  );
}
