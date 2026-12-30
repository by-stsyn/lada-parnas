import { useState } from 'react';
import { ArrowRight, Clock, MapPin, Star, ChevronDown, Check, Calendar } from 'lucide-react';
import { sendLead } from '../utils/sendLead';

const MODELS =['Aura', 'Granta', 'Iskra', 'Largus', 'Niva Legend', 'Niva Travel', 'Vesta'];

const HIGHLIGHTS =[
  {
    icon: Clock,
    title: '60 минут',
    desc: 'Полноценный тест-драйв по городскому и загородному маршруту',
  },
  {
    icon: MapPin,
    title: 'Парнас',
    desc: 'Тест-драйв прямо от нашего дилерского центра, удобная локация',
  },
  {
    icon: Star,
    title: 'Без обязательств',
    desc: 'Никакого давления. Только честное знакомство с автомобилем',
  },
];

const DAYS =['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
const MONTHS =['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];

function formatDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function generateUpcomingDates() {
  const dates =[];
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    dates.push(d);
  }
  return dates;
}

export function TestDrive() {
  const[name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const[model, setModel] = useState('');
  const [date, setDate] = useState('');
  const[consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const[done, setDone] = useState(false);

  const upcomingDates = generateUpcomingDates();
  const generatedDateStrs = upcomingDates.map(formatDate);
  
  const isCustomDateSelected = date !== '' && !generatedDateStrs.includes(date);
  
  let customDateObj = null;
  if (isCustomDateSelected) {
    const parts = date.split('-');
    customDateObj = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  }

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
    if (phone.length < 18) return; 
    if (!date) {
      alert('Пожалуйста, выберите желаемую дату тест-драйва');
      return;
    }
    
    setLoading(true);

    // ПРАВИЛЬНАЯ ОТПРАВКА:
    // Мы передаем модель в поле carTitle, а дату в поле date,
    // как и ожидает наш шаблон письма.
    await sendLead({
      name: name,
      phone: phone,
      carTitle: model, // <- Исправлено
      date: date,      // <- Исправлено
      form: 'Тест-драйв', // <- Сделал название формы красивее
    });

    setLoading(false);
    setDone(true);
  }
  return (
    <section id="testdrive" className="relative bg-onyx overflow-hidden py-16 md:py-24">
      {/* Добавляем CSS-магию для 100% открытия календаря везде */}
      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        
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

      <div className="absolute inset-0 opacity-[0.04]" style={{
        backgroundImage: 'repeating-linear-gradient(45deg, #fff 0, #fff 1px, transparent 0, transparent 50%)',
        backgroundSize: '20px 20px',
      }} />
      <div className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full bg-lada/10 blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-[300px] h-[300px] rounded-full bg-lada/5 blur-[80px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4">
        <div className="mb-12 md:mb-16">
          <p className="text-lada text-xs font-bold uppercase tracking-[0.25em] mb-3">Бесплатно и без записи</p>
          <h2 className="text-3xl md:text-5xl font-black text-white uppercase tracking-tight leading-none mb-4">
            Тест-драйв<br />
            <span className="text-lada">LADA</span> в Прагматика Парнас
          </h2>
          <p className="text-gray-400 text-base md:text-lg max-w-xl leading-relaxed">
            Почувствуйте автомобиль вживую — до покупки. Реальная дорога, ваш темп, никакого давления.
          </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-8 items-start">
          <div className="lg:col-span-3 flex flex-col gap-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {HIGHLIGHTS.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="group bg-white/5 hover:bg-white/8 border border-white/10 rounded-2xl p-5 transition-all duration-300 hover:border-lada/30">
                  <div className="w-10 h-10 rounded-xl bg-lada/15 flex items-center justify-center mb-4 group-hover:bg-lada/25 transition-colors">
                    <Icon size={18} className="text-lada" />
                  </div>
                  <p className="text-white font-bold text-base mb-1.5">{title}</p>
                  <p className="text-gray-500 text-xs leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>

            <div className="relative rounded-2xl overflow-hidden h-52 md:h-64 bg-gray-900">
              <img
                src="https://stackblitz.com/storage/blobs/eyJfcmFpbHMiOnsiZGF0YSI6MTU3NDA4Njc3LCJwdXIiOiJibG9iX2lkIn19--9cf45b6603b3c6f657490c36ff4ac18fdc54914f/баннер_искра_1.png"
                alt="LADA тест-драйв"
                className="w-full h-full object-cover opacity-60"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-onyx/80 via-transparent to-transparent" />
              <div className="absolute inset-0 flex items-end p-6 md:p-8">
                <div>
                  <p className="text-lada text-xs font-bold uppercase tracking-widest mb-1">Автопарк дилера</p>
                  <p className="text-white font-black text-xl md:text-2xl leading-tight">
                    8 моделей LADA<br />
                    <span className="font-normal text-gray-300 text-base">готовы к тест-драйву</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl overflow-hidden shadow-2xl">
              <div className="bg-lada px-6 py-5">
                <h3 className="text-white font-black text-xl tracking-tight">Записаться на тест-драйв</h3>
                <p className="text-orange-100 text-sm mt-1">Менеджер подтвердит время в течение 15 минут</p>
              </div>

              <div className="px-6 py-6">
                {done ? (
                  <div className="py-10 text-center">
                    <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                      <Check size={32} className="text-green-600" />
                    </div>
                    <p className="text-xl font-black text-onyx mb-2">Заявка принята!</p>
                    <p className="text-gray-500 text-sm leading-relaxed">
                      Мы свяжемся с вами в ближайшее время для подтверждения.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 gap-4">
                      <div>
                        <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                          Ваше имя
                        </label>
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                          placeholder="Иван Иванов"
                          className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-onyx placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-lada focus:border-transparent transition-shadow"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                          Телефон
                        </label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={handlePhoneChange}
                          required
                          placeholder="+7 (___) ___-__-__"
                          className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-onyx placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-lada focus:border-transparent transition-shadow"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                          Модель
                        </label>
                        <div className="relative">
                          <select
                            value={model}
                            onChange={(e) => setModel(e.target.value)}
                            required
                            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-onyx focus:outline-none focus:ring-2 focus:ring-lada focus:border-transparent bg-white appearance-none pr-10 transition-shadow cursor-pointer"
                          >
                            <option value="" disabled>Выберите модель</option>
                            {MODELS.map((m) => (
                              <option key={m} value={m}>{m}</option>
                            ))}
                          </select>
                          <ChevronDown size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                        </div>
                      </div>

                      {/* Сетка дат */}
                      <div>
                        <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                          Желаемая дата
                        </label>
                        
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
                                className={`w-full py-2.5 rounded-xl border flex flex-col items-center justify-center transition-all ${
                                  isSelected 
                                    ? 'border-lada bg-lada text-white shadow-md' 
                                    : 'border-gray-200 bg-white text-onyx hover:border-lada/50 hover:bg-gray-50'
                                }`}
                              >
                                <span className={`text-[9px] font-bold uppercase mb-0.5 ${isSelected ? 'text-orange-200' : 'text-gray-400'}`}>
                                  {dayLabel}
                                </span>
                                <span className="text-lg font-black leading-none mb-1">
                                  {d.getDate()}
                                </span>
                                <span className={`text-[9px] leading-none ${isSelected ? 'text-orange-200' : 'text-gray-500'}`}>
                                  {MONTHS[d.getMonth()]}
                                </span>
                              </button>
                            );
                          })}

                          {/* Железобетонная кнопка "ДРУГАЯ ДАТА" */}
                          <div
                            className={`w-full py-2.5 rounded-xl border flex flex-col items-center justify-center transition-all cursor-pointer relative overflow-hidden ${
                              isCustomDateSelected
                                ? 'border-lada bg-lada text-white shadow-md'
                                : 'border-gray-200 bg-gray-50 text-onyx hover:border-lada/50'
                            }`}
                          >
                            {isCustomDateSelected && customDateObj ? (
                              <>
                                <span className="text-[9px] font-bold uppercase mb-0.5 text-orange-200">
                                  Выбрано
                                </span>
                                <span className="text-lg font-black leading-none mb-1">
                                  {customDateObj.getDate()}
                                </span>
                                <span className="text-[9px] leading-none text-orange-200">
                                  {MONTHS[customDateObj.getMonth()]}
                                </span>
                              </>
                            ) : (
                              <>
                                <Calendar size={18} className="mb-1 text-gray-400" />
                                <span className="text-[9px] font-bold text-gray-500 uppercase mt-0.5">Другая</span>
                              </>
                            )}
                            
                            {/* Настоящий прозрачный календарь, растянутый на 100% */}
                            <input
                              type="date"
                              className="native-date-picker"
                              min={formatDate(new Date())}
                              onChange={(e) => setDate(e.target.value)}
                            />
                          </div>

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
<span className="text-xs text-gray-500 leading-relaxed">
  Я даю согласие на <a href="/docs/privacy-policy.pdf" target="_blank" rel="noopener noreferrer" className="text-lada hover:underline">обработку персональных данных</a>
</span>
                    </label>

                    <button
                      type="submit"
                      disabled={!consent || loading || phone.length < 18 || !date}
                      className="w-full bg-onyx text-white py-3.5 rounded-full font-bold text-sm hover:bg-black active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed uppercase tracking-wide shadow-sm flex items-center justify-center gap-2 group/btn"
                    >
                      {loading ? 'Отправка...' : (
                        <>
                          Записаться на тест-драйв
                          <ArrowRight size={15} className="group-hover/btn:translate-x-0.5 transition-transform" />
                        </>
                      )}
                    </button>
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
