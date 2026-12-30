import { useState } from 'react';
import { sendLead } from '../utils/sendLead';
import { formatRuPhone, isPhoneComplete } from '../utils/phone';
import {
  GiftCluster,
  SnowDrift,
  PineCornerSwag,
  HollySprig,
} from './NewYearDecor';

function fmt(n: number) {
  return n.toLocaleString('ru-RU');
}

const BENEFITS = [
  { label: 'Покупка в кредит', value: 'от 0 %' },
  { label: 'Компенсация проезда', value: 'для иногородних' },
  { label: 'Официальная гарантия', value: '3 года' },
  { label: 'Подарки', value: 'при покупке авто' },
];

export function CreditCalculator() {
  const [carPrice, setCarPrice] = useState(1_200_000);
  const [downPayment, setDownPayment] = useState(0);
  const [term, setTerm] = useState(60);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const SHOWCASE_RATE = 0.169;
  const loanAmount = carPrice - downPayment;
  const monthlyRate = SHOWCASE_RATE / 12;
  const monthly =
    loanAmount > 0 && term > 0
      ? (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, term)) /
        (Math.pow(1 + monthlyRate, term) - 1)
      : 0;
  const downPct = carPrice > 0 ? Math.round((downPayment / carPrice) * 100) : 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isPhoneComplete(phone)) return;

    setLoading(true);
    setError(null);

    const creditDetails = [
      'Параметры кредита:',
      '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
      `Стоимость авто: ${carPrice.toLocaleString('ru-RU')} ₽`,
      `Первый взнос: ${downPayment.toLocaleString('ru-RU')} ₽`,
      `Срок: ${term} мес.`,
      `Ежемесячный платёж (ориентир): ~ ${Math.round(monthly).toLocaleString('ru-RU')} ₽`,
    ].join('\n');

    const result = await sendLead({
      name,
      phone,
      form: 'Кредитный калькулятор',
      formKey: 'credit_calc',
      message: creditDetails,
    });

    setLoading(false);

    if (!result.ok) {
      setError(result.error || 'Не удалось отправить заявку. Попробуйте ещё раз.');
      return;
    }

    setDone(true);
  }

  return (
    <section id="credit" className="bg-white border-t border-line py-16 md:py-20 scroll-mt-[104px] overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="mb-10 md:mb-12 flex items-end justify-between gap-6">
          <div>
            <p className="lada-eyebrow mb-2">Официальный дилер</p>
            <h2 className="lada-h2 mb-3">Кредит на LADA</h2>
            <p className="text-[16px] text-body max-w-xl">
              Одобрение за 15 минут. Без справок о доходах. Ставка от 0%.
            </p>
          </div>
          <GiftCluster preset="grand" withCandyCane className="hidden md:inline-flex mb-1 flex-shrink-0" />
        </div>

        <div className="grid lg:grid-cols-2 gap-8 items-start">
          {/* LEFT — calculator + benefits */}
          <div className="space-y-6">
            {/* Key numbers row */}
            <div className="relative grid grid-cols-3 border border-line bg-surface divide-x divide-line">
              <SnowDrift variant="thin" />
              <div className="p-4 md:p-5">
                <p className="text-[24px] md:text-[30px] font-light text-lada tabular-nums leading-none mb-1.5">
                  90%
                </p>
                <p className="text-[12px] text-muted leading-snug">Одобрение по кредиту</p>
              </div>
              <div className="p-4 md:p-5">
                <p className="text-[24px] md:text-[30px] font-light text-steel tabular-nums leading-none mb-1.5">
                  {downPct}%
                </p>
                <p className="text-[12px] text-muted leading-snug">Первый взнос</p>
              </div>
              <div className="p-4 md:p-5">
                <p className="text-[20px] md:text-[26px] font-light text-steel tabular-nums leading-none mb-1.5">
                  {fmt(Math.round(monthly / 100) * 100)}&nbsp;₽
                </p>
                <p className="text-[12px] text-muted leading-snug">в месяц от</p>
              </div>
            </div>

            {/* Sliders */}
            <div className="relative bg-surface border border-line p-6 md:p-8 space-y-6">
              <SnowDrift variant="card" />
              <SliderField
                label="Стоимость автомобиля"
                value={carPrice}
                min={500_000}
                max={4_000_000}
                step={10_000}
                onChange={(v) => {
                  setCarPrice(v);
                  setDownPayment(Math.min(downPayment, v));
                }}
                display={`${fmt(carPrice)} ₽`}
              />
              <SliderField
                label={`Первоначальный взнос${downPct > 0 ? ` (${downPct}%)` : ' — от 0 ₽'}`}
                value={downPayment}
                min={0}
                max={carPrice}
                step={10_000}
                onChange={setDownPayment}
                display={downPayment === 0 ? '0 ₽' : `${fmt(downPayment)} ₽`}
              />
              <SliderField
                label="Срок кредита"
                value={term}
                min={12}
                max={84}
                step={12}
                onChange={setTerm}
                display={`${term} мес.`}
              />

              <div className="pt-5 border-t border-line-strong flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[12px] uppercase tracking-[0.04em] text-subtle mb-1">
                    Ежемесячный платёж
                  </p>
                  <p className="text-[26px] md:text-[32px] font-bold text-lada tabular-nums leading-none">
                    {fmt(Math.round(monthly))}&nbsp;₽
                  </p>
                  <p className="text-[12px] text-footnote mt-2 tabular-nums">
                    Кредит {fmt(loanAmount)} ₽ · {term} мес. · расчёт по ставке 16,9%
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-[11px] uppercase tracking-[0.06em] text-subtle mb-0.5">
                    Тариф
                  </p>
                  <p className="text-[14px] font-bold text-steel uppercase">LADA Выгодный</p>
                  <p className="text-[13px] text-muted tabular-nums">от 0,01%</p>
                </div>
              </div>
            </div>

            {/* Benefits table */}
            <div>
              <p className="lada-label mb-3">Преимущества покупки в LADA Прагматика</p>
              <div className="border-t border-line divide-y divide-line">
                {BENEFITS.map(({ label, value }) => (
                  <div
                    key={label}
                    className="flex items-baseline justify-between gap-4 py-3"
                  >
                    <span className="text-[14px] text-muted inline-flex items-center gap-1.5">
                      {label}
                      {label === 'Подарки' && <HollySprig size="sm" />}
                    </span>
                    <span className="text-[14px] font-bold text-steel text-right whitespace-nowrap">
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT — approval form */}
          <div className="relative bg-white border border-line-strong p-6 md:p-8">
            <SnowDrift variant="card" />
            <PineCornerSwag position="top-right" baubleColor="gold" className="hidden sm:block" />
            <div className="mb-6 pb-4 border-b border-line pr-0 sm:pr-16 pt-2">
              <h3 className="lada-h3 inline-flex items-center gap-2">
                Получить одобрение
                <HollySprig size="sm" />
              </h3>
              <p className="text-[14px] text-muted mt-1">
                Решение за 15 минут — без влияния на кредитную историю
              </p>
            </div>

            {done ? (
              <div className="py-10 text-center bg-surface border border-line px-6">
                <p className="lada-eyebrow text-lada mb-2">Готово</p>
                <p className="text-[20px] font-bold uppercase text-steel mb-2">Заявка принята</p>
                <p className="text-[14px] text-muted leading-relaxed">
                  Наш менеджер свяжется с вами в ближайшее время.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="bg-surface border border-line p-4 space-y-2 text-[14px]">
                  <div className="flex justify-between">
                    <span className="text-muted">Стоимость авто</span>
                    <span className="font-bold text-steel tabular-nums">{fmt(carPrice)} ₽</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Первый взнос</span>
                    <span className="font-bold text-steel tabular-nums">{fmt(downPayment)} ₽</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Срок</span>
                    <span className="font-bold text-steel tabular-nums">{term} мес.</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-line-strong">
                    <span className="text-steel font-bold">Платёж в месяц</span>
                    <span className="font-bold text-lada tabular-nums">
                      {fmt(Math.round(monthly))} ₽
                    </span>
                  </div>
                </div>

                <div>
                  <label className="lada-label">Ваше имя</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="Иван Иванов"
                    className="lada-input"
                  />
                </div>

                <div>
                  <label className="lada-label">Телефон</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(formatRuPhone(e.target.value))}
                    required
                    placeholder="+7 (___) ___-__-__"
                    className="lada-input"
                  />
                </div>

                <label className="flex items-start gap-2.5 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="accent-lada w-4 h-4 mt-0.5 flex-shrink-0 cursor-pointer"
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
                  <p className="text-[12px] text-lada bg-lada-tint border border-lada px-3 py-2">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={!consent || loading || !isPhoneComplete(phone)}
                  className="lada-btn-primary w-full"
                >
                  {loading ? 'Отправка...' : 'Получить одобрение по кредиту'}
                </button>

                <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 pt-2 text-[12px] text-subtle">
                  <span>Без первого взноса</span>
                  <span className="text-line-strong" aria-hidden="true">|</span>
                  <span>Ставка от 0%</span>
                  <span className="text-line-strong" aria-hidden="true">|</span>
                  <span>За 15 мин</span>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  display: string;
}

function SliderField({ label, value, min, max, step, onChange, display }: SliderProps) {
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
      <div className="flex justify-between text-[12px] text-footnote mt-1 tabular-nums">
        <span>{step >= 12 && max <= 84 ? `${min} мес.` : `${(min / 1000).toFixed(0)} тыс.`}</span>
        <span>{step >= 12 && max <= 84 ? `${max} мес.` : `${(max / 1_000_000).toFixed(1)} млн`}</span>
      </div>
    </div>
  );
}
