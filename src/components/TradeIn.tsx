import { useState } from 'react';
import { BadgeCheck, Zap, ShieldCheck, Check } from 'lucide-react';
import { sendLead } from '../utils/sendLead';

const PERKS =[
  {
    icon: BadgeCheck,
    title: 'Выгодная оценка',
    desc: 'Оцениваем по рыночной стоимости — без занижения цены.',
  },
  {
    icon: Zap,
    title: 'Быстрое оформление',
    desc: 'Весь процесс обмена займёт не более 2 часов.',
  },
  {
    icon: ShieldCheck,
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
    if (phone.length < 18) return; // Блокировка отправки неполного номера

    setLoading(true);

    // 1. Собираем все данные об автомобиле в единый красивый блок
    const carDetails = `
🚗 Данные по автомобилю для оценки:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Марка: ${brand}
Модель: ${model}
Год выпуска: ${year}
Пробег: ${mileage} км
    `.trim();

    // 2. Отправляем все данные в нашу универсальную функцию
    await sendLead({
      name: name,
      phone: phone,
      form: 'Оценка по Трейд-ин', // Название формы для письма
      message: carDetails,        // Все детали авто в одном поле
    });

    setLoading(false);
    setDone(true);
  }

  return (
    <section id="tradein" className="bg-gray-50 py-16 md:py-20">
      <div className="max-w-7xl mx-auto px-4">
        {/* Heading */}
        <div className="mb-10">
          <p className="text-lada text-xs font-bold uppercase tracking-[0.2em] mb-2">Выгодный обмен</p>
          <h2 className="text-2xl md:text-4xl font-black text-onyx uppercase tracking-tight mb-2">
            Трейд-ин: обменяйте<br className="hidden md:block" /> свой автомобиль
          </h2>
          <p className="text-gray-500 text-base max-w-lg">
            Сдайте ваш старый автомобиль и получите скидку на новую LADA прямо сегодня
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left — dark perks card */}
          <div className="bg-onyx rounded-2xl p-8 md:p-10 flex flex-col justify-between">
            <div>
              <h3 className="text-white font-black text-xl md:text-2xl mb-2">
                Почему трейд-ин<br />в Прагматика LADA?
              </h3>
              <p className="text-gray-400 text-sm mb-8 leading-relaxed">
                Мы принимаем автомобили любых марок, в любом состоянии. Оценка — бесплатно и без обязательств.
              </p>

              <div className="space-y-6">
                {PERKS.map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="flex gap-4 items-start">
                    <div className="w-10 h-10 rounded-full bg-lada flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Icon size={18} className="text-white" />
                    </div>
                    <div>
                      <p className="text-white font-bold text-sm mb-0.5">{title}</p>
                      <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-10 pt-8 border-t border-white/10">
              <p className="text-gray-500 text-xs">
                Принимаем авто с пробегом и без ПТС, кредитные и в лизинге. Уточняйте у менеджера.
              </p>
            </div>
          </div>

          {/* Right — form card */}
          <div className="bg-white rounded-2xl shadow-sm p-8 md:p-10">
            <h3 className="text-onyx font-black text-xl mb-1">
              Узнайте стоимость вашего авто
            </h3>
            <p className="text-gray-500 text-sm mb-6">
              Заполните форму — менеджер оценит автомобиль и перезвонит в течение 15 минут
            </p>

            {done ? (
              <div className="py-12 text-center flex flex-col items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
                  <Check size={32} className="text-green-600" />
                </div>
                <h3 className="text-xl font-black text-onyx mb-2">Заявка принята!</h3>
                <p className="text-gray-500 text-sm">
                  Менеджер-оценщик свяжется с вами в течение 15 минут.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wide mb-1">Имя</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      placeholder="Иван"
                      className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-onyx focus:outline-none focus:ring-2 focus:ring-lada"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wide mb-1">Телефон</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={handlePhoneChange}
                      required
                      placeholder="+7 (___) ___-__-__"
                      className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-onyx focus:outline-none focus:ring-2 focus:ring-lada"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wide mb-1">Марка</label>
                    <input
                      type="text"
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      required
                      placeholder="Toyota"
                      className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-onyx focus:outline-none focus:ring-2 focus:ring-lada"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wide mb-1">Модель</label>
                    <input
                      type="text"
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      required
                      placeholder="Camry"
                      className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-onyx focus:outline-none focus:ring-2 focus:ring-lada"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wide mb-1">Год выпуска</label>
                    <input
                      type="number"
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      required
                      min={1990}
                      max={new Date().getFullYear()}
                      placeholder="2020"
                      className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-onyx focus:outline-none focus:ring-2 focus:ring-lada"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wide mb-1">Пробег (км)</label>
                    <input
                      type="number"
                      value={mileage}
                      onChange={(e) => setMileage(e.target.value)}
                      required
                      min={0}
                      placeholder="85 000"
                      className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-onyx focus:outline-none focus:ring-2 focus:ring-lada"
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
<span className="text-xs text-gray-500 leading-relaxed">
  Я даю согласие на <a href="/docs/privacy-policy.pdf" target="_blank" rel="noopener noreferrer" className="text-lada hover:underline">обработку персональных данных</a>
</span>
                </label>

                <button
                  type="submit"
                  disabled={!consent || loading || phone.length < 18}
                  className="w-full bg-onyx text-white py-3.5 rounded-full font-bold text-sm hover:bg-black active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed uppercase tracking-wide mt-1 shadow-sm"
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
