import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { sendLead } from '../utils/sendLead';
import { formatRuPhone, isPhoneComplete } from '../utils/phone';
import { SnowDrift, HollySprig } from './NewYearDecor';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function ServiceModal({ open, onClose }: Props) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [carModel, setCarModel] = useState('');
  const [vin, setVin] = useState('');
  const [mileage, setMileage] = useState('');
  const [comment, setComment] = useState('');
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setName('');
      setPhone('');
      setCarModel('');
      setVin('');
      setMileage('');
      setComment('');
      setConsent(false);
      setDone(false);
      setError(null);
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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isPhoneComplete(phone)) return;

    setLoading(true);
    setError(null);

    const message = [
      `Автомобиль: ${carModel || 'не указан'}`,
      `VIN: ${vin || 'не указан'}`,
      `Пробег: ${mileage ? `${mileage} км` : 'не указан'}`,
      '',
      'Проблема:',
      comment || 'Клиент не описал проблему.',
    ].join('\n');

    const result = await sendLead({
      name,
      phone,
      form: 'Запись на сервис',
      formKey: 'service',
      message,
    });

    setLoading(false);

    if (!result.ok) {
      setError(result.error || 'Не удалось отправить заявку. Попробуйте ещё раз.');
      return;
    }

    setDone(true);
    setTimeout(onClose, 2500);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-[#262626]/55" />
      <div
        className="relative bg-white border border-line-strong w-full max-w-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <SnowDrift variant="card" />
        <div className="bg-surface px-6 py-5 border-b border-line flex items-start justify-between gap-4">
          <div>
            <h2 className="lada-h3 inline-flex items-center gap-2">
              Запись на сервис
              <HollySprig size="sm" />
            </h2>
            <p className="text-[14px] text-muted mt-0.5">Мы подберем удобное для вас время</p>
          </div>
          <button
            onClick={onClose}
            className="text-subtle hover:text-steel transition-colors p-1 -mr-1"
            aria-label="Закрыть"
          >
            <X size={20} strokeWidth={1.5} />
          </button>
        </div>

        <div className="px-6 py-6 max-h-[80vh] overflow-y-auto">
          {done ? (
            <div className="py-10 text-center">
              <p className="lada-eyebrow text-lada mb-2">Готово</p>
              <h3 className="text-[20px] font-bold uppercase text-steel mb-2">Спасибо</h3>
              <p className="text-[14px] text-muted">Скоро свяжемся с вами для подтверждения записи.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="lada-label">Ваше имя*</label>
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
                  <label className="lada-label">Телефон*</label>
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
                  <label className="lada-label">Марка и модель авто</label>
                  <input
                    type="text"
                    value={carModel}
                    onChange={(e) => setCarModel(e.target.value)}
                    placeholder="LADA Vesta"
                    className="lada-input"
                  />
                </div>
                <div>
                  <label className="lada-label">VIN</label>
                  <input
                    type="text"
                    value={vin}
                    onChange={(e) => setVin(e.target.value)}
                    placeholder="XTA..."
                    className="lada-input"
                  />
                </div>
              </div>

              <div>
                <label className="lada-label">Пробег (км)</label>
                <input
                  type="number"
                  min={0}
                  value={mileage}
                  onChange={(e) => setMileage(e.target.value)}
                  placeholder="Например: 30000"
                  className="lada-input"
                />
              </div>

              <div>
                <label className="lada-label">Опишите проблему (по желанию)</label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Например: Посторонний стук при повороте руля, нужно сделать ТО-2..."
                  rows={3}
                  className="w-full bg-white border border-line-strong rounded-none px-4 py-3 text-[15px] text-steel placeholder:text-footnote focus:outline-none focus:border-lada resize-y"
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
                {loading ? 'Отправка...' : 'Отправить заявку'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
