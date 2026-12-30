import { useEffect, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { sendLead, trackPhoneClick } from '../utils/sendLead';
import {
  DEALER_PHONE_DISPLAY,
  DEALER_PHONE_HREF,
  formatRuPhone,
  isPhoneComplete,
} from '../utils/phone';
import {
  translateBody,
  translateColor,
  translateCondition,
  translateDrive,
  translateFuel,
  translatePts,
  translateTransmission,
  translateWheel,
  formatEngineVolume,
} from '../utils/translations';
import type { Car } from '../types';

function fmt(n: number | string) {
  return Number(n).toLocaleString('ru-RU');
}

interface Props {
  car: Car;
  onBack: () => void;
}

export function CarDetail({ car, onBack }: Props) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [creditOn, setCreditOn] = useState(false);
  const [tradeinOn, setTradeinOn] = useState(false);

  useEffect(() => {
    setPhotoIndex(0);
    setCreditOn(false);
    setTradeinOn(false);
  }, [car.id]);

  const rawYear = car.year > 0 ? String(car.year) : null;
  let volLabel = formatEngineVolume(car.engineVolume);
  let rawEnginePow = car.enginePower > 0 ? String(car.enginePower) : null;

  if (car.modification) {
    if (!volLabel) {
      const vMatch = car.modification.match(/(\d\.\d)/);
      if (vMatch) volLabel = `${vMatch[1]} л`;
    }
    if (!rawEnginePow) {
      const pMatch = car.modification.match(/(\d+)\s*л/i);
      if (pMatch) rawEnginePow = pMatch[1];
    }
  }

  const driveLabel = translateDrive(car.drive);
  const gearboxLabel = translateTransmission(car.transmission);
  const fuelLabel = translateFuel(car.fuelType);
  const bodyLabel = translateBody(car.bodyType);
  const colorLabel = translateColor(car.color);
  const wheelLabel = translateWheel(car.wheel);
  const conditionLabel = translateCondition(car.condition);
  const ptsLabel = translatePts(car.pts);

  const mileageLabel = car.mileage === 0 ? 'Без пробега' : `${fmt(car.mileage)} км`;

  const engineDisplay = [volLabel || null, rawEnginePow ? `${rawEnginePow} л.с.` : null]
    .filter(Boolean)
    .join(' / ');

  const appliedDiscount =
    (creditOn ? car.creditDiscount || 0 : 0) + (tradeinOn ? car.tradeinDiscount || 0 : 0);
  const finalPrice = car.price - appliedDiscount;

  const quickSpecs = [
    rawYear && `${rawYear} год`,
    volLabel || null,
    rawEnginePow && `${rawEnginePow} л.с.`,
    gearboxLabel || null,
    driveLabel || null,
  ].filter(Boolean) as string[];

  const specs = [
    bodyLabel && { label: 'Кузов', value: bodyLabel },
    colorLabel && { label: 'Цвет', value: colorLabel },
    engineDisplay && { label: 'Двигатель', value: engineDisplay },
    gearboxLabel && { label: 'КПП', value: gearboxLabel },
    driveLabel && { label: 'Привод', value: driveLabel },
    fuelLabel && { label: 'Топливо', value: fuelLabel },
    mileageLabel && { label: 'Пробег', value: mileageLabel },
    car.ownersCount && car.ownersCount > 0 ? { label: 'Владельцы', value: String(car.ownersCount) } : null,
    car.doorsCount && car.doorsCount > 0 ? { label: 'Дверей', value: String(car.doorsCount) } : null,
    wheelLabel && { label: 'Руль', value: wheelLabel },
    conditionLabel && { label: 'Состояние', value: conditionLabel },
    ptsLabel && { label: 'ПТС', value: ptsLabel },
    car.vin && { label: 'VIN', value: car.vin },
  ].filter(Boolean) as { label: string; value: string }[];

  const rawEquipment = car.equipment || car.complectation || null;
  const rawDescription = car.description || null;
  const carFullName = `${car.brand} ${car.model} ${rawYear || ''}`.trim();
  const photos = car.photos.length > 0 ? car.photos : ['/fallback-iskra.png'];

  return (
    <div className="min-h-screen bg-surface pb-16">
      <div className="bg-white border-b border-line sticky top-[58px] md:top-[60px] z-30">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-12 flex items-center justify-between">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.06em] text-steel hover:text-lada transition-colors"
          >
            <ArrowLeft size={15} strokeWidth={1.5} />
            <span className="hidden sm:inline">Все автомобили</span>
            <span className="sm:hidden">Назад</span>
          </button>
          <span className="text-[12px] text-subtle hidden sm:inline">
            В наличии · LADA Прагматика Парнас
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        <div className="grid lg:grid-cols-[1fr_360px] gap-6 md:gap-8">
          <div className="space-y-6 min-w-0">
            {/* Gallery */}
            <div className="bg-white border border-line overflow-hidden">
              <div className="relative bg-surface-alt group" style={{ aspectRatio: '16/9' }}>
                <img
                  src={photos[photoIndex] || photos[0]}
                  alt={carFullName}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const img = e.currentTarget as HTMLImageElement;
                    if (!img.dataset.fallbackApplied) {
                      img.dataset.fallbackApplied = '1';
                      img.src = '/fallback-iskra.png';
                    }
                  }}
                />

                {photos.length > 1 && (
                  <>
                    <button
                      onClick={() => setPhotoIndex((i) => (i - 1 + photos.length) % photos.length)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-white/90 hover:bg-white text-steel border border-line rounded-full opacity-90 md:opacity-0 group-hover:opacity-100 transition-opacity"
                      aria-label="Предыдущее фото"
                    >
                      <ChevronLeft size={20} strokeWidth={1.5} />
                    </button>
                    <button
                      onClick={() => setPhotoIndex((i) => (i + 1) % photos.length)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-white/90 hover:bg-white text-steel border border-line rounded-full opacity-90 md:opacity-0 group-hover:opacity-100 transition-opacity"
                      aria-label="Следующее фото"
                    >
                      <ChevronRight size={20} strokeWidth={1.5} />
                    </button>
                  </>
                )}

                <div className="absolute top-4 left-4 bg-white/95 text-steel text-[11px] font-bold px-3 py-1 border border-line uppercase tracking-[0.06em]">
                  В наличии
                </div>
                <div className="absolute bottom-4 right-4 bg-white/90 text-steel border border-line text-[12px] px-2.5 py-1 tabular-nums">
                  {photoIndex + 1} / {photos.length}
                </div>
              </div>

              {photos.length > 1 && (
                <div className="flex gap-2 p-4 overflow-x-auto scrollbar-hide bg-white border-t border-line">
                  {photos.map((photo, i) => (
                    <button
                      key={i}
                      onClick={() => setPhotoIndex(i)}
                      className={`flex-shrink-0 w-20 h-14 overflow-hidden border-2 transition-opacity ${
                        i === photoIndex ? 'border-lada opacity-100' : 'border-transparent opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={photo} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Title */}
            <div className="bg-white border border-line p-6 md:p-8">
              <p className="lada-eyebrow mb-2">Официальный дилер LADA Прагматика</p>
              <h1 className="text-[28px] md:text-[36px] font-light uppercase tracking-[0.02em] leading-[1.2] text-steel mb-2">
                {carFullName}
              </h1>
              {car.modification && (
                <p className="text-[15px] text-muted mb-4">{car.modification}</p>
              )}

              {quickSpecs.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-body pt-3 border-t border-line">
                  {quickSpecs.map((s, idx) => (
                    <span key={s} className="inline-flex items-center gap-3">
                      {idx > 0 && <span className="text-line-strong" aria-hidden="true">|</span>}
                      <span>{s}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:hidden">
              <PriceBlock
                car={car}
                creditOn={creditOn}
                setCreditOn={setCreditOn}
                tradeinOn={tradeinOn}
                setTradeinOn={setTradeinOn}
                appliedDiscount={appliedDiscount}
                finalPrice={finalPrice}
                carFullName={carFullName}
                compact
              />
            </div>

            {/* Specs table */}
            {specs.length > 0 && (
              <div className="bg-white border border-line p-6 md:p-8">
                <h2 className="lada-h3 mb-5">Характеристики</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 border-t border-line">
                  {specs.map(({ label, value }) => (
                    <div key={label} className="flex items-baseline justify-between gap-4 py-3 border-b border-line">
                      <span className="text-[12px] uppercase tracking-[0.04em] text-subtle flex-shrink-0">
                        {label}
                      </span>
                      <span className="text-[14px] text-steel text-right break-all tabular-nums">
                        {value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(rawEquipment || rawDescription) && (
              <StructuredEquipment equipment={rawEquipment} description={rawDescription} />
            )}

            {/* Dealer advantages */}
            <div className="bg-white border border-line p-6 md:p-8">
              <h2 className="lada-h3 mb-5">Преимущества дилера</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 border-t border-line">
                {[
                  'Официальная гарантия LADA',
                  'Юридическая чистота документов',
                  'Выдача автомобиля за 1 день',
                  'Кредит от 0,01% в день выдачи',
                ].map((text) => (
                  <div key={text} className="flex items-baseline gap-3 py-3.5 border-b border-line">
                    <span className="w-2 h-[1.5px] bg-lada flex-shrink-0 translate-y-[-3px]" aria-hidden="true" />
                    <p className="text-[15px] text-steel">{text}</p>
                  </div>
                ))}
              </div>
            </div>

            <DetailCredit price={car.price} carName={carFullName} />
            <DetailTradeIn carName={carFullName} />
          </div>

          <div className="hidden lg:block">
            <div className="sticky top-[124px] space-y-5">
              <PriceBlock
                car={car}
                creditOn={creditOn}
                setCreditOn={setCreditOn}
                tradeinOn={tradeinOn}
                setTradeinOn={setTradeinOn}
                appliedDiscount={appliedDiscount}
                finalPrice={finalPrice}
                carFullName={carFullName}
              />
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

function StructuredEquipment({
  equipment,
  description,
}: {
  equipment: string | null;
  description: string | null;
}) {
  if (!equipment && !description) return null;

  let items: string[] = [];
  if (equipment) {
    items = equipment.split(/[\n,;]+/).map((i) => i.trim()).filter(Boolean);
    if (items.length === 1 && equipment.length > 30) {
      items = equipment.split(/\s+(?=[А-Я][а-я])/).map((i) => i.trim()).filter(Boolean);
    }
  }

  const categories: Record<string, string[]> = {
    Безопасность: [],
    Комфорт: [],
    Мультимедиа: [],
    'Обзор и фары': [],
    Салон: [],
    Экстерьер: [],
    Прочее: [],
  };

  items.forEach((item) => {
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

  const activeCategories = Object.entries(categories).filter(([, catItems]) => catItems.length > 0);
  const cleanDesc = description
    ? String(description).replace(/<br\s*\/?>/gi, '\n').replace(/<\/?[^>]+(>|$)/g, '')
    : '';
  const descLines = cleanDesc.split('\n').map((l) => l.trim()).filter(Boolean);

  return (
    <div className="bg-white border border-line p-6 md:p-8">
      <h2 className="lada-h3 mb-5">Комплектация</h2>

      {activeCategories.length > 0 && (
        <div className="space-y-6">
          {activeCategories.map(([category, catItems]) => (
            <div key={category} className="border-t border-line pt-4 first:pt-4">
              <h3 className="text-[12px] font-bold text-subtle mb-3 uppercase tracking-[0.06em]">
                {category}
              </h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
                {catItems.map((item, i) => (
                  <li key={i} className="flex items-baseline gap-2.5">
                    <span className="w-1.5 h-[1.5px] bg-lada flex-shrink-0 translate-y-[-3px]" aria-hidden="true" />
                    <span className="text-[14px] text-body leading-snug">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {descLines.length > 0 && (
        <div
          className={`space-y-2.5 text-[14px] text-body leading-relaxed ${
            activeCategories.length > 0 ? 'mt-6 pt-6 border-t border-line' : ''
          }`}
        >
          {descLines.map((line, i) => {
            if (line.match(/^[-•*+]/)) {
              return (
                <div key={i} className="flex items-baseline gap-2.5">
                  <span className="w-1.5 h-[1.5px] bg-lada flex-shrink-0 translate-y-[-3px]" aria-hidden="true" />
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
  car: Car;
  creditOn: boolean;
  setCreditOn: (v: boolean) => void;
  tradeinOn: boolean;
  setTradeinOn: (v: boolean) => void;
  appliedDiscount: number;
  finalPrice: number;
  carFullName: string;
  compact?: boolean;
}

function DiscountToggles({
  car,
  creditOn,
  setCreditOn,
  tradeinOn,
  setTradeinOn,
}: Pick<PriceBlockProps, 'car' | 'creditOn' | 'setCreditOn' | 'tradeinOn' | 'setTradeinOn'>) {
  const hasAny = (car.creditDiscount || 0) > 0 || (car.tradeinDiscount || 0) > 0;
  if (!hasAny) return null;

  return (
    <div className="space-y-2 mb-5">
      <p className="lada-label mb-2">Применить выгоду</p>
      {(car.creditDiscount || 0) > 0 && (
        <button
          type="button"
          onClick={() => setCreditOn(!creditOn)}
          className={`w-full flex items-center justify-between px-3.5 py-3 border transition-colors ${
            creditOn ? 'border-lada bg-lada-tint' : 'border-line-strong bg-white hover:border-body'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span
              className={`w-4 h-4 border flex items-center justify-center flex-shrink-0 ${
                creditOn ? 'bg-lada border-lada' : 'border-line-strong'
              }`}
            >
              {creditOn && <Check size={11} className="text-white" strokeWidth={2.5} />}
            </span>
            <span className="text-[14px] text-steel">Кредит</span>
          </div>
          <span className={`text-[14px] font-bold tabular-nums ${creditOn ? 'text-lada' : 'text-muted'}`}>
            −{fmt(car.creditDiscount)} ₽
          </span>
        </button>
      )}
      {(car.tradeinDiscount || 0) > 0 && (
        <button
          type="button"
          onClick={() => setTradeinOn(!tradeinOn)}
          className={`w-full flex items-center justify-between px-3.5 py-3 border transition-colors ${
            tradeinOn ? 'border-lada bg-lada-tint' : 'border-line-strong bg-white hover:border-body'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span
              className={`w-4 h-4 border flex items-center justify-center flex-shrink-0 ${
                tradeinOn ? 'bg-lada border-lada' : 'border-line-strong'
              }`}
            >
              {tradeinOn && <Check size={11} className="text-white" strokeWidth={2.5} />}
            </span>
            <span className="text-[14px] text-steel">Трейд-ин</span>
          </div>
          <span className={`text-[14px] font-bold tabular-nums ${tradeinOn ? 'text-lada' : 'text-muted'}`}>
            −{fmt(car.tradeinDiscount)} ₽
          </span>
        </button>
      )}
    </div>
  );
}

function PriceBlock({
  car,
  creditOn,
  setCreditOn,
  tradeinOn,
  setTradeinOn,
  appliedDiscount,
  finalPrice,
  carFullName,
  compact = false,
}: PriceBlockProps) {
  return (
    <div className="bg-white border border-line">
      <div className={`border-b border-line ${compact ? 'px-5 py-4' : 'px-6 py-5'}`}>
        <p className="text-[12px] font-bold text-subtle uppercase tracking-[0.06em] mb-1">
          Финальная стоимость
        </p>
        <p className="text-[26px] md:text-[30px] font-bold text-lada tabular-nums leading-tight">
          {fmt(finalPrice)}&nbsp;₽
        </p>
        {appliedDiscount > 0 && (
          <p className="text-[13px] text-muted mt-1 tabular-nums">
            Без скидок: <span className="line-through text-footnote">{fmt(car.price)} ₽</span>
          </p>
        )}
      </div>
      <div className={compact ? 'p-5' : 'p-6'}>
        <DiscountToggles
          car={car}
          creditOn={creditOn}
          setCreditOn={setCreditOn}
          tradeinOn={tradeinOn}
          setTradeinOn={setTradeinOn}
        />
        <BookingForm carFullName={carFullName} />
      </div>
    </div>
  );
}

function DealerBlock() {
  return (
    <div className="bg-white border border-line p-6">
      <p className="text-[14px] font-bold text-steel uppercase tracking-[0.04em] mb-4">
        LADA Прагматика Парнас
      </p>
      <div className="space-y-2.5 text-[14px] text-body">
        <p>СПб, ул. Меркурьева, 6 стр.1, ст. м. Парнас</p>
        <p>
          <a
            href={DEALER_PHONE_HREF}
            onClick={trackPhoneClick}
            className="text-steel font-bold text-[16px] hover:text-lada transition-colors tabular-nums"
          >
            {DEALER_PHONE_DISPLAY}
          </a>
        </p>
        <p className="text-muted">Ежедневно 09:00 — 21:00</p>
      </div>
    </div>
  );
}

function BookingForm({ carFullName }: { carFullName: string }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isPhoneComplete(phone)) return;
    setLoading(true);
    setError(null);
    const result = await sendLead({
      name,
      phone,
      carTitle: carFullName,
      form: 'Бронирование (из карточки)',
      formKey: 'booking_detail',
    });
    setLoading(false);
    if (!result.ok) {
      setError(result.error || 'Не удалось отправить заявку. Попробуйте ещё раз.');
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="py-6 text-center bg-surface border border-line px-4">
        <p className="text-steel font-bold text-[16px] mb-1">Заявка принята</p>
        <p className="text-muted text-[13px]">Менеджер свяжется с вами в течение 15 минут.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        placeholder="Ваше имя"
        className="lada-input"
      />
      <input
        type="tel"
        value={phone}
        onChange={(e) => setPhone(formatRuPhone(e.target.value))}
        required
        placeholder="+7 (___) ___-__-__"
        className="lada-input"
      />
      <label className="flex items-start gap-2.5 cursor-pointer pt-1">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="accent-lada w-4 h-4 mt-0.5 flex-shrink-0"
        />
        <span className="text-[12px] text-subtle leading-relaxed">
          Я даю согласие на{' '}
          <a
            href="/docs/privacy-policy.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="text-steel underline underline-offset-2 hover:text-lada"
          >
            обработку персональных данных
          </a>
        </span>
      </label>
      {error && (
        <p className="text-[12px] text-lada bg-lada-tint border border-lada px-3 py-2">{error}</p>
      )}
      <button
        type="submit"
        disabled={!consent || loading || !isPhoneComplete(phone)}
        className="lada-btn-primary w-full mt-2"
      >
        {loading ? 'Отправка...' : 'Узнать подробности'}
      </button>
    </form>
  );
}

function DetailCredit({ price, carName }: { price: number; carName: string }) {
  const [down, setDown] = useState(0);
  const [term, setTerm] = useState(60);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loan = price - down;
  const mr = 0.169 / 12;
  const monthly =
    loan > 0 && term > 0 ? (loan * mr * Math.pow(1 + mr, term)) / (Math.pow(1 + mr, term) - 1) : 0;
  const downPct = price > 0 ? Math.round((down / price) * 100) : 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isPhoneComplete(phone)) return;
    setLoading(true);
    setError(null);
    const msg = `Стоимость: ${fmt(price)} ₽ | Взнос: ${fmt(down)} ₽ | Срок: ${term} мес | Платеж (ориентир): ~${fmt(Math.round(monthly))} ₽`;
    const result = await sendLead({
      name,
      phone,
      carTitle: carName,
      form: 'Кредит (из карточки)',
      formKey: 'credit_detail',
      message: msg,
    });
    setLoading(false);
    if (!result.ok) {
      setError(result.error || 'Не удалось отправить заявку. Попробуйте ещё раз.');
      return;
    }
    setDone(true);
  }

  return (
    <div className="bg-white border border-line p-6 md:p-8">
      <h2 className="lada-h3 mb-1.5">Рассчитать кредит</h2>
      <p className="text-[14px] text-muted mb-6">
        Тариф «LADA Выгодный» от 0,01% (ориентировочный расчёт по ставке 16,9%)
      </p>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <CreditSlider
            label={`Первый взнос${downPct > 0 ? ` (${downPct}%)` : ''}`}
            value={down}
            min={0}
            max={price}
            step={10000}
            onChange={setDown}
            display={`${fmt(down)} ₽`}
          />
          <CreditSlider
            label="Срок кредита"
            value={term}
            min={12}
            max={84}
            step={12}
            onChange={setTerm}
            display={`${term} мес.`}
          />
          <div className="bg-surface border border-line p-5">
            <p className="text-[12px] font-bold uppercase tracking-[0.06em] text-subtle mb-1">
              Ежемесячный платёж
            </p>
            <p className="text-[24px] font-bold text-lada tabular-nums">{fmt(Math.round(monthly))} ₽</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 flex flex-col justify-end">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="Ваше имя"
            className="lada-input"
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(formatRuPhone(e.target.value))}
            required
            placeholder="+7 (___) ___-__-__"
            className="lada-input"
          />
          <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="accent-lada w-4 h-4 mt-0.5 flex-shrink-0"
            />
            <span className="text-[12px] text-subtle leading-relaxed">
              Я даю согласие на{' '}
              <a
                href="/docs/privacy-policy.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="text-steel underline underline-offset-2 hover:text-lada"
              >
                обработку персональных данных
              </a>
            </span>
          </label>
          {error && (
            <p className="text-[12px] text-lada bg-lada-tint border border-lada px-3 py-2">{error}</p>
          )}
          <button
            type="submit"
            disabled={!consent || loading || done || !isPhoneComplete(phone)}
            className="lada-btn-primary w-full mt-2"
          >
            {loading ? 'Отправка...' : done ? 'Заявка принята' : 'Получить одобрение'}
          </button>
        </form>
      </div>
    </div>
  );
}

interface CreditSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  display: string;
}

function CreditSlider({ label, value, min, max, step, onChange, display }: CreditSliderProps) {
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;
  return (
    <div>
      <div className="flex justify-between items-baseline mb-2">
        <label className="lada-label mb-0">{label}</label>
        <span className="text-[15px] font-bold text-steel tabular-nums">{display}</span>
      </div>
      <div className="relative w-full h-6 flex items-center">
        <div className="absolute inset-x-0 h-[2px] bg-line-strong" />
        <div className="absolute h-[2px] bg-lada" style={{ width: `${pct}%` }} />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute w-full range-thumb"
        />
      </div>
    </div>
  );
}

function DetailTradeIn({ carName }: { carName: string }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [mileage, setMileage] = useState('');
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isPhoneComplete(phone)) return;
    setLoading(true);
    setError(null);
    const msg = `Сдает авто: ${brand} ${model} (${year} г.), Пробег: ${fmt(Number(mileage))} км`;
    const result = await sendLead({
      name,
      phone,
      carTitle: carName,
      form: 'Трейд-ин (из карточки)',
      formKey: 'tradein_detail',
      message: msg,
    });
    setLoading(false);
    if (!result.ok) {
      setError(result.error || 'Не удалось отправить заявку. Попробуйте ещё раз.');
      return;
    }
    setDone(true);
  }

  return (
    <div className="bg-white border border-line p-6 md:p-8">
      <div className="mb-5">
        <h2 className="lada-h3 mb-1">Оценка Трейд-ин</h2>
        <p className="text-[14px] text-muted">Зачтём ваш автомобиль в счёт покупки</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="Имя"
            className="lada-input"
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(formatRuPhone(e.target.value))}
            required
            placeholder="+7 (___) ___-__-__"
            className="lada-input"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            required
            placeholder="Марка"
            className="lada-input"
          />
          <input
            type="text"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            required
            placeholder="Модель"
            className="lada-input"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="number"
            min={1990}
            max={new Date().getFullYear()}
            value={year}
            onChange={(e) => setYear(e.target.value)}
            required
            placeholder="Год"
            className="lada-input"
          />
          <input
            type="number"
            min={0}
            value={mileage}
            onChange={(e) => setMileage(e.target.value)}
            required
            placeholder="Пробег (км)"
            className="lada-input"
          />
        </div>
        <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="accent-lada w-4 h-4 mt-0.5 flex-shrink-0"
          />
          <span className="text-[12px] text-subtle leading-relaxed">
            Я даю согласие на{' '}
            <a
              href="/docs/privacy-policy.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="text-steel underline underline-offset-2 hover:text-lada"
            >
              обработку персональных данных
            </a>
          </span>
        </label>
        {error && (
          <p className="text-[12px] text-lada bg-lada-tint border border-lada px-3 py-2">{error}</p>
        )}
        <button
          type="submit"
          disabled={!consent || loading || done || !isPhoneComplete(phone)}
          className="lada-btn-secondary w-full mt-2"
        >
          {loading ? 'Отправка...' : done ? 'Заявка принята' : 'Оценить мой автомобиль'}
        </button>
      </form>
    </div>
  );
}
