import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type { Car } from '../types';
import { sendLead } from '../utils/sendLead';
import { formatRuPhone, isPhoneComplete } from '../utils/phone';
import { SnowDrift, HollySprig } from './NewYearDecor';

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
  const [consent, setConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (car) {
      setName('');
      setPhone('');
      setConsent(false);
      setSubmitted(false);
      setError(null);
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
  const carTitle = `${car.year} ${car.brand} ${car.model}`;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isPhoneComplete(phone)) return;

    setLoading(true);
    setError(null);
    const result = await sendLead({
      name,
      phone,
      carTitle,
      form: 'Бронирование (из каталога)',
      formKey: 'booking_catalog',
    });
    setLoading(false);

    if (!result.ok) {
      setError(result.error || 'Не удалось отправить заявку. Попробуйте ещё раз.');
      return;
    }

    setSubmitted(true);
    setTimeout(onClose, 2000);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-[#262626]/55" />
      <div
        className="relative bg-white border border-line-strong w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <SnowDrift variant="card" />
        <div className="bg-surface px-6 py-5 border-b border-line flex items-start justify-between gap-4">
          <div>
            <h2 className="lada-h3 inline-flex items-center gap-2">
              Забронировать
              <HollySprig size="sm" />
            </h2>
            <p className="text-[14px] text-muted mt-0.5">{carTitle}</p>
            <p className="text-[16px] font-bold text-lada mt-1 tabular-nums">{fmt(car.price)} ₽</p>
          </div>
          <button
            onClick={onClose}
            className="text-subtle hover:text-steel transition-colors p-1 -mr-1"
            aria-label="Закрыть"
          >
            <X size={20} strokeWidth={1.5} />
          </button>
        </div>

        <div className="px-6 py-6">
          {submitted ? (
            <div className="py-8 text-center">
              <p className="lada-eyebrow text-lada mb-2">Готово</p>
              <h3 className="text-[20px] font-bold uppercase text-steel mb-2">Заявка принята</h3>
              <p className="text-[14px] text-muted">Окно закроется автоматически...</p>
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

              <label className="flex items-start gap-2.5 cursor-pointer">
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
                {loading ? 'Отправка...' : 'Отправить заявку'}
              </button>

              <p className="text-center text-[12px] text-footnote">
                Менеджер свяжется с вами в течение 15 минут
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
