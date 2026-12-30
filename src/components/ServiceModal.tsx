import { useState, useEffect } from 'react';
import { X, Check, Wrench } from 'lucide-react'; // Добавили иконку Wrench
import { sendLead } from '../utils/sendLead'; 

interface Props {
  open: boolean;
  onClose: () => void;
}

export function ServiceModal({ open, onClose }: Props) {
  // --- Добавили новые поля в состояние ---
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [carModel, setCarModel] = useState('');
  const [vin, setVin] = useState('');
  const [mileage, setMileage] = useState('');
  const [comment, setComment] = useState('');
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (open) {
      // Сбрасываем все поля при открытии
      setName('');
      setPhone('');
      setCarModel('');
      setVin('');
      setMileage('');
      setComment('');
      setConsent(false);
      setDone(false);
    }
  }, [open]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    if (open) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value.replace(/\D/g, '');
    if (!input) { setPhone(''); return; }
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

    setLoading(true);
    
    // --- Собираем все данные в одно сообщение для отправки ---
    const message = `
      Автомобиль: ${carModel || 'не указан'}
      VIN: ${vin || 'не указан'}
      Пробег: ${mileage ? `${mileage} км` : 'не указан'}
      
      Проблема:
      ${comment || 'Клиент не описал проблему.'}
    `;

    await sendLead({ name, phone, form: 'Запись на сервис', message });
    
    setLoading(false);
    setDone(true);
    setTimeout(onClose, 2500); // Чуть больше времени, чтобы прочитать сообщение
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden" // Увеличили max-w-lg
        onClick={(e) => e.stopPropagation()}
      >
        {/* --- НОВАЯ СТИЛЬНАЯ ШАПКА --- */}
        <div className="bg-onyx px-6 py-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-lada/20 rounded-full flex items-center justify-center flex-shrink-0">
              <Wrench size={24} className="text-lada" />
            </div>
            <div>
              <h2 className="text-white font-black text-xl tracking-tight">Запись на сервис</h2>
              <p className="text-gray-400 text-sm mt-0.5">Мы подберем удобное для вас время</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors flex-shrink-0">
            <X size={22} />
          </button>
        </div>
        <div className="h-1 bg-lada" />

        <div className="px-6 py-6 max-h-[80vh] overflow-y-auto">
          {done ? (
            <div className="py-10 text-center flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
                <Check size={32} className="text-green-600" />
              </div>
              <h3 className="text-xl font-black text-onyx mb-2">Спасибо!</h3>
              <p className="text-gray-500 text-sm">Скоро свяжемся с вами для подтверждения записи.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* --- НОВЫЕ ПОЛЯ В ДВЕ КОЛОНКИ --- */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Ваше имя*</label>
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Иван Иванов" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-onyx focus:outline-none focus:ring-2 focus:ring-lada"/>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Телефон*</label>
                  <input type="tel" value={phone} onChange={handlePhoneChange} required placeholder="+7 (___) ___-__-__" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-onyx focus:outline-none focus:ring-2 focus:ring-lada"/>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Марка и модель авто</label>
                  <input type="text" value={carModel} onChange={(e) => setCarModel(e.target.value)} placeholder="LADA Vesta" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-onyx focus:outline-none focus:ring-2 focus:ring-lada"/>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">VIN</label>
                  <input type="text" value={vin} onChange={(e) => setVin(e.target.value)} placeholder="XTA..." className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-onyx focus:outline-none focus:ring-2 focus:ring-lada"/>
                </div>
              </div>
              
              {/* --- ПОЛЕ ДЛЯ ОПИСАНИЯ ПРОБЛЕМЫ --- */}
              <div>
                <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Опишите проблему (по желанию)</label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Например: Посторонний стук при повороте руля, нужно сделать ТО-2..."
                  rows={3}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-onyx focus:outline-none focus:ring-2 focus:ring-lada resize-y"
                />
              </div>

              <label className="flex items-start gap-3 cursor-pointer pt-2">
                <input
                  type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)}
                  className="accent-lada w-4 h-4 mt-0.5 flex-shrink-0 cursor-pointer"
                />
<span className="text-xs text-gray-500 leading-relaxed">
  Я даю согласие на <a href="/docs/privacy-policy.pdf" target="_blank" rel="noopener noreferrer" className="text-lada hover:underline">обработку персональных данных</a>
</span>
              </label>
              <button
                type="submit" disabled={!consent || loading || phone.length < 18}
                className="w-full bg-lada text-white py-3.5 rounded-full font-bold text-sm hover:bg-orange-600 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed uppercase tracking-wide shadow-sm"
              >
                {loading ? 'Отправка...' : 'Отправить заявку'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
