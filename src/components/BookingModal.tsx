import { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import type { Car } from '../types';
import { sendLead } from '../utils/sendLead';

interface Props {
  car: Car | null;
  onClose: () => void;
}

function fmt(n: number) {
  return n.toLocaleString('ru-RU');
}

export function BookingModal({ car, onClose }: Props) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const[consent, setConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (car) {
      setName('');
      setPhone('');
      setConsent(false);
      setSubmitted(false);
    }
  }, [car]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    if (car) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [car, onClose]);

  if (!car) return null;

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
    await sendLead({
      name,
      phone,
      carTitle: car ? `${car.year} ${car.brand} ${car.model}` : undefined,
      form: 'booking_catalog',
    });
    setLoading(false);
    setSubmitted(true);
    setTimeout(onClose, 2000); // Закрываем через 2 секунды
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-onyx px-6 py-5 flex items-start justify-between">
          <div>
            <h2 className="text-white font-black text-xl tracking-tight">Забронировать</h2>
            <p className="text-gray-400 text-sm mt-0.5">
              {car.year} {car.brand} {car.model}
            </p>
            <p className="text-lada font-bold text-sm mt-1">{fmt(car.price)} ₽</p>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors mt-0.5">
            <X size={22} />
          </button>
        </div>

        {/* Orange accent line */}
        <div className="h-1 bg-lada" />

        {/* Body */}
        <div className="px-6 py-5">
          {submitted ? (
            <div className="py-8 text-center flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
                <Check size={32} className="text-green-600" />
              </div>
              <h3 className="text-xl font-black text-onyx mb-2">Заявка принята!</h3>
              <p className="text-gray-500 text-sm">
                Окно закроется автоматически...
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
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
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-onyx focus:outline-none focus:ring-2 focus:ring-lada"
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
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-onyx focus:outline-none focus:ring-2 focus:ring-lada"
                />
              </div>

              <label className="flex items-start gap-3 cursor-pointer">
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
                className="w-full bg-lada text-white py-3.5 rounded-full font-bold text-sm hover:bg-orange-600 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed uppercase tracking-wide shadow-sm"
              >
                {loading ? 'Отправка...' : 'Отправить заявку'}
              </button>

              <p className="text-center text-xs text-gray-400">
                Менеджер свяжется с вами в течение 15 минут
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
