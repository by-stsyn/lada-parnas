import { useState } from 'react';
import { sendLead } from '../utils/sendLead';
import { Check, Gift, ArrowRight } from 'lucide-react';

const QUESTIONS =[
  {
    title: 'Для каких целей вы подбираете автомобиль?',
    options:['Повседневные поездки (работа/дом)', 'Для большой семьи', 'Для работы и бизнеса', 'Охота, рыбалка, бездорожье'],
  },
  {
    title: 'В каких условиях планируете ездить чаще всего?',
    options:['Только город', 'Город + трасса', 'Город + поездки на дачу', 'Суровое бездорожье'],
  },
  {
    title: 'Что для вас является самым важным?',
    options:['Доступная цена и экономичность', 'Просторный салон и багажник', 'Полный привод 4х4', 'Современный дизайн и комфорт'],
  },
];

export function Quiz() {
  const [step, setStep] = useState(0);
  const[answers, setAnswers] = useState<string[]>([]);
  const [phone, setPhone] = useState('');
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const isQuizFinished = step >= QUESTIONS.length;

  const handleAnswer = (answer: string) => {
    setAnswers([...answers, answer]);
    setStep(step + 1);
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value.replace(/\D/g, '');
    if (!input) { setPhone(''); return; }
    const num = input.startsWith('7') || input.startsWith('8') ? input.slice(1) : input;
    let formatted = '+7';
    if (num.length > 0) formatted += ` (${num.substring(0, 3)}`;
    if (num.length >= 4) formatted += `) ${num.substring(3, 6)}`;
    if (num.length >= 7) formatted += `-${num.substring(6, 8)}`;
    if (num.length >= 9) formatted += `-${num.substring(8, 10)}`;
    setPhone(formatted);
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (phone.length < 18) return;

    setLoading(true);
    
    const message = `
      🔥 НОВЫЙ ЛИД С КВИЗА (LADA Прагматика Парнас) 🔥
      
      Ответы клиента:
      ${QUESTIONS.map((q, i) => `${i + 1}. ${q.title}\nОтвет: ${answers[i] || 'Нет ответа'}`).join('\n\n')}
    `;

await sendLead({ 
  name: 'Без имени (Квиз)',
  phone, 
  form: 'Квиз - LADA Прагматика Парнас', 
  message 
});
    
    setLoading(false);
    setDone(true);
  }

  return (
    <section className="bg-gray-50 py-16 md:py-24">
      <div className="max-w-5xl mx-auto px-4">
        
        {/* Главный контейнер квиза */}
        <div className="relative bg-onyx rounded-3xl overflow-hidden shadow-2xl border border-gray-800">
          
          {/* Декоративный фон с логотипом LADA */}
          <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
            <svg viewBox="0 0 160 30" xmlns="http://www.w3.org/2000/svg" fill="currentColor" className="w-96 h-auto text-white transform rotate-12">
              <path d="M38.4038 0C19.4992 0 3.78482 5.33987 0.615206 12.3699C0.222725 13.2053 0.0176886 14.112 0.0136719 15.0299C0.017977 15.9358 0.225887 16.8299 0.622917 17.65C0.622917 17.6749 0.648624 17.6998 0.658906 17.7248C0.669189 17.7497 0.71289 17.837 0.741167 17.8918C4.19098 24.7922 19.746 30 38.4167 30C59.622 30 76.8094 23.284 76.8094 15C76.8094 6.71597 59.6091 0 38.4038 0ZM35.5581 3.176C36.9025 4.40252 36.0722 7.06997 33.5016 10.7545C30.643 14.8355 27.8975 17.0766 24.6354 17.8993L31.7253 2.46801H31.7535C33.5658 2.38823 34.792 2.48546 35.5581 3.176ZM51.6427 18.2184C51.604 18.1936 51.5722 18.1599 51.5502 18.1203C51.5282 18.0808 51.5167 18.0365 51.5167 17.9915C51.5165 17.9286 51.5385 17.8674 51.5793 17.8184C51.62 17.7694 51.6769 17.7354 51.7404 17.7223L54.9357 17.0791C54.975 17.0709 55.0114 17.0527 55.0412 17.0264C55.071 17.0002 55.0931 16.9667 55.1053 16.9295L55.6195 15.4113C55.6296 15.3794 55.6322 15.3456 55.627 15.3125C55.6218 15.2794 55.6089 15.2479 55.5894 15.2204C55.5699 15.1928 55.5442 15.1699 55.5142 15.1533C55.4842 15.1367 55.4508 15.1269 55.4164 15.1246L49.4448 14.7956C49.2407 14.786 49.0389 14.8401 48.8689 14.9501L46.4757 16.5356C46.2679 16.6715 46.1057 16.8633 46.0088 17.0874C45.912 17.3115 45.8848 17.5582 45.9307 17.7971C46.599 21.2872 45.2854 23.1843 38.3987 24.0095C29.0106 25.1313 21.8282 24.1466 19.692 23.7876L19.6226 23.7751C19.471 23.7493 19.3148 23.7733 19.1789 23.8433C19.0429 23.9133 18.9349 24.0253 18.872 24.1615L18.1933 25.6423C11.124 23.5408 6.21666 20.3548 5.03416 16.7052C5.03416 16.6927 5.03416 16.6827 5.03416 16.6728C5.00074 16.5705 4.97246 16.4658 4.94418 16.3611V16.3387C4.83134 15.8983 4.77437 15.4463 4.77452 14.9925C4.77452 8.93718 14.9697 3.82666 28.9155 2.22121H28.9644C28.9644 2.22121 21.8231 17.7796 20.6072 20.4196C20.5882 20.4616 20.5801 20.5075 20.5837 20.5533C20.5874 20.599 20.6025 20.6432 20.628 20.6819C20.6534 20.7206 20.6882 20.7526 20.7294 20.7751C20.7706 20.7977 20.8169 20.81 20.8642 20.811H21.2601C25.4503 20.9531 30.5145 21.1027 36.8434 19.5446C43.5682 17.8868 48.6453 13.1278 50.5887 9.66511C52.5604 6.15007 51.4319 3.45022 51.2134 2.52534C63.6219 4.42995 71.5601 9.22885 71.7349 14.8105C71.6901 15.9496 71.3808 17.0642 70.83 18.0713C68.501 21.9553 61.8816 25.1762 53.072 26.9063C56.5398 23.102 53.8252 19.6418 51.6427 18.2259V18.2184Z" />
            </svg>
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 p-6 md:p-10">
            
            {/* Левая часть: Логика квиза */}
            <div className="flex flex-col justify-center">
              
              {!isQuizFinished ? (
                <>
                  <div className="flex items-center gap-3 mb-6">
                    <span className="bg-lada text-white text-[11px] font-black px-3 py-1.5 uppercase tracking-widest rounded-md shadow-sm">
                      Шаг {step + 1} из {QUESTIONS.length}
                    </span>
                    <span className="text-gray-400 text-sm font-medium">Персональный подбор LADA</span>
                  </div>
                  
                  <h2 className="text-2xl md:text-3xl lg:text-4xl font-black text-white leading-tight mb-8">
                    {QUESTIONS[step].title}
                  </h2>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
                    {QUESTIONS[step].options.map(opt => (
                      <button 
                        key={opt} 
                        onClick={() => handleAnswer(opt)} 
                        className="flex items-center justify-between text-left p-4 rounded-xl bg-white/5 border border-white/10 hover:border-lada hover:bg-white/10 transition-all text-white font-medium hover:-translate-y-1 shadow-sm group"
                      >
                        {opt}
                        <ArrowRight size={18} className="text-gray-500 group-hover:text-lada transition-colors opacity-0 group-hover:opacity-100 transform -translate-x-2 group-hover:translate-x-0" />
                      </button>
                    ))}
                  </div>
                </>
              ) : done ? (
                <div className="flex flex-col items-start justify-center h-full min-h-[280px]">
                    <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mb-6">
                      <Check size={32} className="text-green-400" />
                    </div>
                    <h3 className="text-3xl font-black text-white mb-3">Заявка успешно отправлена!</h3>
                    <p className="text-gray-400 text-lg">Специалист LADA Прагматика Парнас уже готовит для вас подборку. Мы свяжемся с вами в течение 15 минут.</p>
                </div>
              ) : (
                <div className="h-full flex flex-col justify-center">
                  <div className="inline-flex items-center gap-2 text-green-400 font-bold text-sm uppercase tracking-widest mb-4">
                    <Check size={18} /> Подборка сформирована
                  </div>
                  <h2 className="text-3xl md:text-4xl font-black text-white leading-tight mb-4">Куда отправить результат?</h2>
                  <p className="text-gray-400 text-base mb-8 max-w-md">
                    Оставьте номер телефона, и мы отправим вам 3 лучших варианта, подходящих под ваши ответы, с максимальной скидкой автоцентра.
                  </p>
                  
                  <form onSubmit={handleSubmit} className="max-w-md space-y-4">
                    <input 
                      type="tel" 
                      value={phone} 
                      onChange={handlePhoneChange} 
                      required 
                      placeholder="+7 (___) ___-__-__" 
                      className="w-full bg-white/10 border border-white/20 rounded-xl px-5 py-4 text-white text-lg focus:outline-none focus:ring-2 focus:ring-lada transition-all"
                    />
                    <label className="flex items-start gap-3 cursor-pointer text-left pt-2">
                      <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} className="accent-lada w-4 h-4 mt-0.5 flex-shrink-0" />
                      <span className="text-xs text-gray-500 leading-relaxed">
                        Я даю согласие на <a href="/docs/privacy-policy.pdf" target="_blank" rel="noopener noreferrer" className="text-lada hover:underline">обработку персональных данных</a>
                      </span>
                    </label>
                    <button 
                      type="submit" 
                      disabled={!consent || loading || phone.length < 18} 
                      className="w-full bg-lada py-4 rounded-xl font-bold text-white uppercase tracking-wider disabled:opacity-50 hover:bg-orange-600 active:scale-95 transition-all shadow-lg hover:shadow-orange-500/20"
                    >
                      {loading ? 'Отправка...' : 'Получить подборку'}
                    </button>
                  </form>
                </div>
              )}
            </div>

            {/* Правая часть: Мотивационный блок-подарок */}
            <div className="hidden lg:flex flex-col items-center justify-center bg-black/20 rounded-2xl p-8 border border-white/5 relative overflow-hidden">
              <div className="w-20 h-20 rounded-full bg-lada/20 flex items-center justify-center mb-6 relative z-10">
                <Gift size={36} className="text-lada" />
              </div>
              <h4 className="text-xl font-black text-white text-center mb-3 relative z-10">
                Бонус за прохождение
              </h4>
              <p className="text-gray-400 text-center text-sm leading-relaxed relative z-10">
                Пройдите опрос до конца и получите персональный промокод на дополнительную выгоду или комплект зимней резины при покупке LADA!
              </p>
              
              {/* Прогресс-бар справа */}
              {!isQuizFinished && (
                <div className="w-full mt-10 relative z-10">
                  <div className="flex justify-between text-xs text-gray-500 font-bold mb-2">
                    <span>Готово: {Math.round((step / QUESTIONS.length) * 100)}%</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-1.5">
                    <div className="bg-lada h-1.5 rounded-full transition-all duration-500 ease-out" style={{ width: `${((step) / QUESTIONS.length) * 100}%` }} />
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}
