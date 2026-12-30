import { useState } from 'react';
import { ChevronDown, Calendar } from 'lucide-react';
import { sendLead } from '../utils/sendLead';
import { formatRuPhone, isPhoneComplete } from '../utils/phone';
import {
  SnowDrift,
  PineCornerSwag,
  HangingBaubles,
  GiftCluster,
  HollySprig,
} from './NewYearDecor';

const MODELS = ['Aura', 'Granta', 'Iskra', 'Largus', 'Niva Legend', 'Niva Travel', 'Vesta'];

const HIGHLIGHTS = [
  {
    title: '60 минут',
    desc: 'Полноценный тест-драйв по городскому и загородному маршруту',
  },
  {
    title: 'Парнас',
    desc: 'Тест-драйв прямо от нашего дилерского центра, удобная локация',
  },
  {
    title: 'Без обязательств',
    desc: 'Никакого давления. Только честное знакомство с автомобилем',
  },
];

const DAYS = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
const MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];

function formatDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function generateUpcomingDates() {
  const dates = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    dates.push(d);
  }
  return dates;
}

export function TestDrive() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [model, setModel] = useState('');
  const [date, setDate] = useState('');
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upcomingDates = generateUpcomingDates();
  const generatedDateStrs = upcomingDates.map(formatDate);
  const isCustomDateSelected = date !== '' && !generatedDateStrs.includes(date);

  let customDateObj = null;
  if (isCustomDateSelected) {
    const parts = date.split('-');
    customDateObj = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isPhoneComplete(phone)) return;
    if (!date) {
      setError('Пожалуйста, выберите желаемую дату тест-драйва.');
      return;
    }

    setLoading(true);
    setError(null);

    const result = await sendLead({
      name,
      phone,
      carTitle: model,
      date,
      form: 'Тест-драйв',
      formKey: 'testdrive',
    });

    setLoading(false);

    if (!result.ok) {
      setError(result.error || 'Не удалось отправить заявку. Попробуйте ещё раз.');
      return;
    }

    setDone(true);
  }

  return (
    <section id="testdrive" className="bg-white border-t border-line py-16 md:py-20 scroll-mt-[104px] overflow-x-clip">
      <style>{`
        .native-date-picker {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          opacity: 0;
          cursor: pointer;
          z-index: 10;
        }
        .native-date-picker::-webkit-calendar-picker-indicator {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          opacity: 0;
          cursor: pointer;
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="mb-10 md:mb-12">
          <p className="lada-eyebrow mb-2">Бесплатно и без записи</p>
          <h2 className="lada-h2 mb-3">Тест-драйв LADA в Прагматика Парнас</h2>
          <p className="text-[16px] text-body max-w-2xl leading-relaxed">
            Почувствуйте автомобиль вживую — до покупки. Реальная дорога, ваш темп, никакого давления.
          </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-8 items-start">
          <div className="lg:col-span-3 flex flex-col gap-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 border-t border-b border-line divide-y sm:divide-y-0 sm:divide-x divide-line">
              {HIGHLIGHTS.map(({ title, desc }) => (
                <div key={title} className="py-5 sm:px-5 first:sm:pl-0 last:sm:pr-0">
                  <p className="text-[16px] font-bold uppercase tracking-[0.02em] text-steel mb-1.5">
                    {title}
                  </p>
                  <p className="text-[14px] text-muted leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>

            <div className="relative h-56 md:h-72 border border-line bg-[#262626]">
              <SnowDrift variant="card" />
              <PineCornerSwag position="top-left" baubleColor="gold" />
              <HangingBaubles count={3} align="right" className="hidden sm:block" />
              <GiftCluster
                preset="trio"
                withCandyCane
                className="hidden sm:inline-flex absolute -bottom-3 right-5 z-30"
              />
              <div className="relative w-full h-full overflow-hidden">
                <img
                  src="/banner-iskra.png"
                  alt="LADA тест-драйв"
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(22, 25, 29, 0.72) 0%, rgba(22, 25, 29, 0.25) 65%, rgba(22, 25, 29, 0.08) 100%)',
                  }}
                />
                <div className="absolute inset-0 flex items-end p-6 md:p-8 pr-6 sm:pr-40">
                  <div>
                    <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-white/80 mb-1">
                      Автопарк дилера
                    </p>
                    <p className="text-[22px] md:text-[26px] font-light uppercase text-white leading-tight">
                      {MODELS.length} моделей LADA готовы к тест-драйву
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="relative bg-surface border border-line p-6 md:p-8">
              <SnowDrift variant="card" />
              <PineCornerSwag position="top-right" baubleColor="red" className="hidden sm:block" />
              <div className="mb-6 pb-4 border-b border-line-strong pt-6 sm:pt-7">
                <h3 className="lada-h3 inline-flex items-center gap-2">
                  Записаться на тест-драйв
                  <HollySprig size="sm" className="flex-shrink-0" />
                </h3>
                <p className="text-[14px] text-muted mt-1">
                  Менеджер подтвердит время в течение 15 минут
                </p>
              </div>

              {done ? (
                <div className="py-10 text-center">
                  <p className="lada-eyebrow text-lada mb-2">Готово</p>
                  <p className="text-[20px] font-bold uppercase text-steel mb-2">Заявка принята</p>
                  <p className="text-[14px] text-muted leading-relaxed">
                    Мы свяжемся с вами в ближайшее время для подтверждения.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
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

                  <div>
                    <label className="lada-label">Модель</label>
                    <div className="relative">
                      <select
                        value={model}
                        onChange={(e) => setModel(e.target.value)}
                        required
                        className="lada-input appearance-none pr-10 cursor-pointer"
                      >
                        <option value="" disabled>
                          Выберите модель
                        </option>
                        {MODELS.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        size={16}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-subtle pointer-events-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="lada-label mb-2">Желаемая дата</label>
                    <div className="grid grid-cols-4 gap-2">
                      {upcomingDates.map((d, i) => {
                        const dateStr = formatDate(d);
                        const isSelected = date === dateStr;
                        let dayLabel = DAYS[d.getDay()];
                        if (i === 0) dayLabel = 'Сегодня';
                        if (i === 1) dayLabel = 'Завтра';

                        return (
                          <button
                            type="button"
                            key={dateStr}
                            onClick={() => setDate(dateStr)}
                            className={`w-full py-2.5 border flex flex-col items-center justify-center transition-colors ${
                              isSelected
                                ? 'border-lada bg-lada-tint text-steel'
                                : 'border-line-strong bg-white text-body hover:border-body'
                            }`}
                          >
                            <span
                              className={`text-[10px] uppercase mb-0.5 ${
                                isSelected ? 'text-lada font-bold' : 'text-subtle'
                              }`}
                            >
                              {dayLabel}
                            </span>
                            <span className="text-[16px] font-bold leading-none mb-0.5 tabular-nums text-steel">
                              {d.getDate()}
                            </span>
                            <span className="text-[10px] leading-none text-muted">
                              {MONTHS[d.getMonth()]}
                            </span>
                          </button>
                        );
                      })}

                      <div
                        className={`w-full py-2.5 border flex flex-col items-center justify-center transition-colors cursor-pointer relative overflow-hidden ${
                          isCustomDateSelected
                            ? 'border-lada bg-lada-tint text-steel'
                            : 'border-line-strong bg-white text-body hover:border-body'
                        }`}
                      >
                        {isCustomDateSelected && customDateObj ? (
                          <>
                            <span className="text-[10px] font-bold uppercase mb-0.5 text-lada">
                              Выбрано
                            </span>
                            <span className="text-[16px] font-bold leading-none mb-0.5 tabular-nums text-steel">
                              {customDateObj.getDate()}
                            </span>
                            <span className="text-[10px] leading-none text-muted">
                              {MONTHS[customDateObj.getMonth()]}
                            </span>
                          </>
                        ) : (
                          <>
                            <Calendar size={16} strokeWidth={1.5} className="mb-1 text-subtle" />
                            <span className="text-[10px] uppercase text-muted">Другая</span>
                          </>
                        )}
                        <input
                          type="date"
                          className="native-date-picker"
                          min={formatDate(new Date())}
                          onChange={(e) => setDate(e.target.value)}
                          aria-label="Выбрать другую дату"
                        />
                      </div>
                    </div>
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
                    disabled={!consent || loading || !isPhoneComplete(phone) || !date}
                    className="lada-btn-primary w-full"
                  >
                    {loading ? 'Отправка...' : 'Записаться на тест-драйв'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
