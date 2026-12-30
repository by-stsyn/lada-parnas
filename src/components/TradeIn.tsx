import { useState } from 'react';
import { sendLead } from '../utils/sendLead';
import { formatRuPhone, isPhoneComplete } from '../utils/phone';
import {
  SnowDrift,
  PineCornerSwag,
  HangingBaubles,
  GiftCluster,
  ChristmasTreeMini,
  HollySprig,
} from './NewYearDecor';

const PERKS = [
  {
    num: '01',
    title: 'Выгодная оценка',
    desc: 'Оцениваем по рыночной стоимости — без занижения цены.',
  },
  {
    num: '02',
    title: 'Быстрое оформление',
    desc: 'Весь процесс обмена займёт не более 2 часов.',
  },
  {
    num: '03',
    title: 'Никаких скрытых платежей',
    desc: 'Прозрачная сделка — вы знаете каждую цифру заранее.',
  },
];

export function TradeIn() {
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

    const carDetails = [
      'Данные по автомобилю для оценки:',
      '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
      `Марка: ${brand}`,
      `Модель: ${model}`,
      `Год выпуска: ${year}`,
      `Пробег: ${mileage} км`,
    ].join('\n');

    const result = await sendLead({
      name,
      phone,
      form: 'Оценка по Трейд-ин',
      formKey: 'tradein',
      message: carDetails,
    });

    setLoading(false);

    if (!result.ok) {
      setError(result.error || 'Не удалось отправить заявку. Попробуйте ещё раз.');
      return;
    }

    setDone(true);
  }

  return (
    <section id="tradein" className="bg-surface border-t border-line py-16 md:py-20 scroll-mt-[104px] overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="mb-10 flex items-end justify-between gap-6">
          <div>
            <p className="lada-eyebrow mb-2">Выгодный обмен</p>
            <h2 className="lada-h2 mb-3">Трейд-ин: обменяйте свой автомобиль</h2>
            <p className="text-[16px] text-body max-w-xl">
              Сдайте ваш старый автомобиль и получите скидку на новую LADA прямо сегодня
            </p>
          </div>
          <GiftCluster preset="trio" withCandyCane className="hidden md:inline-flex mb-1 flex-shrink-0" />
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-2 border border-line bg-white">
          <SnowDrift variant="card" />
          {/* Left perks panel */}
          <div className="relative bg-surface-contrast p-8 md:p-10 flex flex-col justify-between border-b md:border-b-0 md:border-r border-line overflow-hidden">
            <PineCornerSwag position="top-left" baubleColor="red" className="hidden sm:block" />
            <div className="relative z-10">
              <h3 className="lada-h3 mb-2 pt-7 sm:pt-8">Почему трейд-ин в LADA Прагматика?</h3>
              <p className="text-[15px] text-body mb-8 leading-relaxed">
                Мы принимаем автомобили любых марок, в любом состоянии. Оценка — бесплатно и без обязательств.
              </p>

              <div className="border-t border-line-strong divide-y divide-line-strong">
                {PERKS.map(({ num, title, desc }) => (
                  <div key={title} className="flex gap-5 items-baseline py-5">
                    <span className="text-[13px] font-bold text-lada tabular-nums flex-shrink-0">
                      {num}
                    </span>
                    <div>
                      <p className="text-[15px] font-bold text-steel uppercase tracking-[0.02em] mb-1">
                        {title}
                      </p>
                      <p className="text-[14px] text-body leading-relaxed">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-line-strong flex items-end justify-between gap-4">
              <p className="text-[12px] text-muted leading-relaxed">
                Принимаем авто с пробегом и без ПТС, кредитные и в лизинге. Уточняйте у менеджера.
              </p>
              <ChristmasTreeMini size="sm" withGifts className="hidden sm:inline-flex flex-shrink-0" />
            </div>
          </div>

          {/* Right form panel */}
          <div className="relative bg-white p-8 md:p-10 overflow-hidden">
            <HangingBaubles count={3} align="right" className="hidden sm:block" />
            <div className="relative z-10 pr-0 sm:pr-20 pt-2">
              <h3 className="lada-h3 mb-1.5 inline-flex items-center gap-2 flex-wrap">
                Узнайте стоимость вашего авто
                <HollySprig size="sm" />
              </h3>
              <p className="text-[14px] text-muted mb-6">
                Заполните форму — менеджер оценит автомобиль и перезвонит в течение 15 минут
              </p>
            </div>

            {done ? (
              <div className="py-12 text-center bg-surface border border-line px-6">
                <p className="lada-eyebrow text-lada mb-2">Готово</p>
                <h3 className="text-[20px] font-bold uppercase text-steel mb-2">Заявка принята</h3>
                <p className="text-[14px] text-muted">
                  Менеджер-оценщик свяжется с вами в течение 15 минут.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="lada-label">Имя</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      placeholder="Иван"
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
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="lada-label">Марка</label>
                    <input
                      type="text"
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      required
                      placeholder="Toyota"
                      className="lada-input"
                    />
                  </div>
                  <div>
                    <label className="lada-label">Модель</label>
                    <input
                      type="text"
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      required
                      placeholder="Camry"
                      className="lada-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="lada-label">Год выпуска</label>
                    <input
                      type="number"
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      required
                      min={1990}
                      max={new Date().getFullYear()}
                      placeholder="2020"
                      className="lada-input"
                    />
                  </div>
                  <div>
                    <label className="lada-label">Пробег (км)</label>
                    <input
                      type="number"
                      value={mileage}
                      onChange={(e) => setMileage(e.target.value)}
                      required
                      min={0}
                      placeholder="85 000"
                      className="lada-input"
                    />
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
                  disabled={!consent || loading || !isPhoneComplete(phone)}
                  className="lada-btn-primary w-full mt-1"
                >
                  {loading ? 'Отправка...' : 'Оценить автомобиль'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
