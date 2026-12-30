import { useState } from 'react';
import { Check, BadgePercent, Car, ShieldCheck, Gift } from 'lucide-react';
import { sendLead } from '../utils/sendLead';

function fmt(n: number) { return n.toLocaleString('ru-RU'); }

const BENEFITS =[
  { icon: BadgePercent, label: 'Покупка в кредит', value: 'от 0 %' },
  { icon: Car,          label: 'Компенсация проезда', value: 'для иногородних' },
  { icon: ShieldCheck,  label: 'Официальная гарантия', value: '3 года' },
  { icon: Gift,         label: 'Подарки', value: 'при покупке авто' },
];

export function CreditCalculator() {
  const [carPrice, setCarPrice]     = useState(1_200_000);
  const [downPayment, setDownPayment] = useState(0);
  const [term, setTerm]             = useState(60);
  const [name, setName]             = useState('');
  const [phone, setPhone]           = useState('');
  const [consent, setConsent]       = useState(false);
  const [loading, setLoading]       = useState(false);
  const [done, setDone]             = useState(false);

  const RATE = 0.0001 / 30 * 365; // «LADA Выгодный» 0,01%/день → ~3.65% годовых; показываем 0,01%/день
  const SHOWCASE_RATE = 0.169;    // реальная ставка для расчёта
  const loanAmount   = carPrice - downPayment;
  const monthlyRate  = SHOWCASE_RATE / 12;
  const monthly      = loanAmount > 0 && term > 0
    ? (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, term)) /
      (Math.pow(1 + monthlyRate, term) - 1)
    : 0;
  const downPct = carPrice > 0 ? Math.round((downPayment / carPrice) * 100) : 0;

  // Функция для удобной маски телефона
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value.replace(/\D/g, '');
    if (!input) {
      setPhone('');
      return;
    }
    const number = input.startsWith('7') || input.startsWith('8') ? input.slice(1) : input;
    let formatted = '+7';
    if (number.length > 0) formatted += ` (${number.substring(0, 3)}`;
    if (number.length >= 4) formatted += `) ${number.substring(3, 6)}`;
    if (number.length >= 7) formatted += `-${number.substring(6, 8)}`;
    if (number.length >= 9) formatted += `-${number.substring(8, 10)}`;
    setPhone(formatted);
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (phone.length < 18) return; // Защита от отправки неполного номера

    setLoading(true);

    // 1. Собираем все данные из калькулятора в красивое сообщение
    const creditDetails = `
📝 Параметры кредита:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
💰 Стоимость авто: ${carPrice.toLocaleString('ru-RU')} ₽
💵 Первый взнос: ${downPayment.toLocaleString('ru-RU')} ₽
🗓️ Срок: ${term} мес.
💳 Ежемесячный платёж: ~ ${Math.round(monthly).toLocaleString('ru-RU')} ₽
    `.trim();

    // 2. Отправляем всё в нашу универсальную функцию sendLead
    await sendLead({
      name: name,
      phone: phone,
      form: 'Кредитный калькулятор', // <- Название формы для письма
      message: creditDetails,       // <- Передаем все детали в одном поле
    });

    setLoading(false);
    setDone(true);
  }
  return (
    <section id="credit" className="bg-onyx py-16 md:py-24 relative overflow-hidden">
      {/* Subtle grid texture */}
      <div className="absolute inset-0 opacity-[0.035]" style={{
        backgroundImage: 'repeating-linear-gradient(45deg,#fff 0,#fff 1px,transparent 0,transparent 50%)',
        backgroundSize: '20px 20px',
      }} />
      <div className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full bg-lada/8 blur-[120px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4">
        {/* Heading */}
        <div className="mb-10 md:mb-14">
          <p className="text-lada text-xs font-bold uppercase tracking-[0.25em] mb-2">Официальный дилер</p>
          <h2 className="text-3xl md:text-5xl font-black text-white uppercase tracking-tight mb-3 leading-none">
            Кредит на LADA
          </h2>
          <p className="text-gray-400 text-base md:text-lg max-w-xl">
            Одобрение за 15 минут. Без справок о доходах. Ставка от 0%.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 items-start">

          {/* LEFT — calculator + benefits */}
          <div className="space-y-6">

            {/* Key numbers */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white/6 border border-white/10 rounded-2xl p-4 text-center">
                <p className="text-3xl md:text-4xl font-black text-lada leading-none mb-1">90%</p>
                <p className="text-gray-400 text-xs leading-snug">Одобрение<br />по кредиту</p>
              </div>
              <div className="bg-white/6 border border-white/10 rounded-2xl p-4 text-center">
                <p className="text-3xl md:text-4xl font-black text-white leading-none mb-1">{downPct}%</p>
                <p className="text-gray-400 text-xs leading-snug">Первый<br />взнос</p>
              </div>
              <div className="bg-white/6 border border-white/10 rounded-2xl p-4 text-center">
                <p className="text-2xl md:text-3xl font-black text-white leading-none mb-1">{fmt(Math.round(monthly / 100) * 100)}&nbsp;<span className="text-base">₽</span></p>
                <p className="text-gray-400 text-xs leading-snug">в месяц<br />от</p>
              </div>
            </div>

            {/* Sliders */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-5 md:p-6 space-y-6">
              <SliderField
                label="Стоимость автомобиля"
                value={carPrice} min={500_000} max={4_000_000} step={10_000}
                onChange={(v) => { setCarPrice(v); setDownPayment(Math.min(downPayment, v)); }}
                display={`${fmt(carPrice)} ₽`}
              />
              <SliderField
                label={`Первоначальный взнос${downPct > 0 ? ` (${downPct}%)` : ' — от 0 ₽'}`}
                value={downPayment} min={0} max={carPrice} step={10_000}
                onChange={setDownPayment}
                display={downPayment === 0 ? '0 ₽' : `${fmt(downPayment)} ₽`}
              />
              <SliderField
                label="Срок кредита"
                value={term} min={12} max={84} step={12}
                onChange={setTerm}
                display={`${term} мес.`}
              />

              {/* Result */}
              <div className="bg-lada/20 border border-lada/30 rounded-xl p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-gray-400 text-xs mb-0.5">Ежемесячный платёж</p>
                  <p className="text-white text-3xl font-black leading-none">{fmt(Math.round(monthly))}&nbsp;<span className="text-xl">₽</span></p>
                  <p className="text-gray-500 text-[11px] mt-1">Кредит {fmt(loanAmount)} ₽ · {term} мес. · 0.1%</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-gray-400 text-[10px] uppercase tracking-wider mb-0.5">Тариф</p>
                  <p className="text-lada font-black text-sm">LADA Выгодный</p>
                  <p className="text-gray-400 text-xs">от 0,01%</p>
                </div>
              </div>
            </div>

            {/* Benefits */}
            <div>
              <p className="text-[11px] font-bold text-gray-500 uppercase tracking-[0.2em] mb-3">
                Преимущества покупки в Lada Прагматика
              </p>
              <div className="grid grid-cols-2 gap-3">
                {BENEFITS.map(({ icon: Icon, label, value }) => (
                  <div
                    key={label}
                    className="group bg-white/5 hover:bg-white/8 border border-white/10 rounded-2xl p-4 transition-all hover:border-lada/30"
                  >
                    <div className="w-8 h-8 rounded-xl bg-lada/15 flex items-center justify-center mb-2.5 group-hover:bg-lada/25 transition-colors">
                      <Icon size={15} className="text-lada" />
                    </div>
                    <p className="text-white font-black text-sm leading-none mb-0.5">{value}</p>
                    <p className="text-gray-500 text-xs leading-snug">{label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT — form */}
          <div>
            <div className="bg-white rounded-2xl overflow-hidden shadow-2xl">
              <div className="bg-lada px-6 py-5">
                <h3 className="text-white font-black text-xl tracking-tight">Получить одобрение</h3>
                <p className="text-orange-100 text-sm mt-1">Решение за 15 минут — без влияния на кредитную историю</p>
              </div>

              <div className="px-6 py-6">
                {done ? (
                  <div className="py-10 text-center">
                    <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                      <Check size={32} className="text-green-600" />
                    </div>
                    <p className="text-xl font-black text-onyx mb-2">Заявка принята!</p>
                    <p className="text-gray-500 text-sm leading-relaxed">Наш менеджер свяжется с вами в ближайшее время.</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Summary */}
                    <div className="bg-gray-50 rounded-xl p-4 space-y-1.5 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Стоимость авто</span>
                        <span className="font-bold text-onyx">{fmt(carPrice)} ₽</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Первый взнос</span>
                        <span className="font-bold text-onyx">{fmt(downPayment)} ₽</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Срок</span>
                        <span className="font-bold text-onyx">{term} мес.</span>
                      </div>
                      <div className="flex justify-between pt-1.5 border-t border-gray-200">
                        <span className="text-gray-600 font-semibold">Платёж в месяц</span>
                        <span className="font-black text-lada text-base">{fmt(Math.round(monthly))} ₽</span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Ваше имя</label>
                      <input
                        type="text" value={name} onChange={(e) => setName(e.target.value)} required
                        placeholder="Иван Иванов"
                        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-onyx placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-lada focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Телефон</label>
                      <input
                        type="tel" value={phone} onChange={handlePhoneChange} required
                        placeholder="+7 (___) ___-__-__"
                        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-onyx placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-lada focus:border-transparent"
                      />
                    </div>

                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)}
                        className="accent-lada w-4 h-4 mt-0.5 flex-shrink-0 cursor-pointer" />
<span className="text-xs text-gray-500 leading-relaxed">
  Я даю согласие на <a href="/docs/privacy-policy.pdf" target="_blank" rel="noopener noreferrer" className="text-lada hover:underline">обработку персональных данных</a>
</span>
                    </label>

                    <button
                      type="submit" disabled={!consent || loading || phone.length < 18}
                      className="w-full bg-onyx text-white py-3.5 rounded-full font-bold text-sm hover:bg-black active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed uppercase tracking-wide"
                    >
                      {loading ? 'Отправка...' : 'Получить одобрение по кредиту'}
                    </button>

                    <div className="flex items-center justify-center gap-4 pt-1">
                      {['Без первого взноса', 'Ставка от 0%', 'За 15 мин'].map((t) => (
                        <div key={t} className="flex items-center gap-1 text-[10px] text-gray-400">
                          <Check size={10} className="text-green-500 flex-shrink-0" strokeWidth={3} />
                          {t}
                        </div>
                      ))}
                    </div>
                  </form>
                )}
              </div>
            </div>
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
        <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">{label}</label>
        <span className="text-sm font-bold text-white">{display}</span>
      </div>
      <div className="relative w-full h-6 flex items-center">
        <div className="absolute inset-x-0 h-1.5 bg-white/15 rounded-full" />
        <div className="absolute h-1.5 bg-lada rounded-full" style={{ width: `${pct}%` }} />
        <input
          type="range" min={min} max={max} step={step} value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute w-full appearance-none bg-transparent cursor-pointer range-thumb"
        />
      </div>
      <div className="flex justify-between text-xs text-gray-600 mt-1">
        <span>{step >= 12 && max <= 84 ? `${min} мес.` : `${(min / 1000).toFixed(0)} тыс.`}</span>
        <span>{step >= 12 && max <= 84 ? `${max} мес.` : `${(max / 1_000_000).toFixed(1)} млн`}</span>
      </div>
    </div>
  );
}
