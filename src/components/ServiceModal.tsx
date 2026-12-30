import { useState, useEffect } from 'react';
import { X, Check, Wrench } from 'lucide-react';
import { sendLead } from '../utils/sendLead';
import { formatRuPhone, isPhoneComplete } from '../utils/phone';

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
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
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
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors flex-shrink-0" aria-label="Закрыть">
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Ваше имя*</label>
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Иван Иванов" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-onyx focus:outline-none focus:ring-2 focus:ring-lada" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Телефон*</label>
                  <input type="tel" value={phone} onChange={(e) => setPhone(formatRuPhone(e.target.value))} required placeholder="+7 (___) ___-__-__" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-onyx focus:outline-none focus:ring-2 focus:ring-lada" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Марка и модель авто</label>
                  <input type="text" value={carModel} onChange={(e) => setCarModel(e.target.value)} placeholder="LADA Vesta" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-onyx focus:outline-none focus:ring-2 focus:ring-lada" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">VIN</label>
                  <input type="text" value={vin} onChange={(e) => setVin(e.target.value)} placeholder="XTA..." className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-onyx focus:outline-none focus:ring-2 focus:ring-lada" />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Пробег (км)</label>
                <input
                  type="number"
                  min={0}
                  value={mileage}
                  onChange={(e) => setMileage(e.target.value)}
                  placeholder="Например: 30000"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-onyx focus:outline-none focus:ring-2 focus:ring-lada"
                />
              </div>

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

              {error && (
                <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit" disabled={!consent || loading || !isPhoneComplete(phone)}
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
