import { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import { sendLead } from '../utils/sendLead';
import { formatRuPhone, isPhoneComplete } from '../utils/phone';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function CallbackModal({ open, onClose }: Props) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setName('');
      setPhone('');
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
    const result = await sendLead({
      name,
      phone,
      form: 'Заказ обратного звонка',
      formKey: 'callback',
    });
    setLoading(false);

    if (!result.ok) {
      setError(result.error || 'Не удалось отправить заявку. Попробуйте ещё раз.');
      return;
    }

    setDone(true);
    setTimeout(onClose, 2000);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-onyx px-6 py-5 flex items-start justify-between">
          <div>
            <h2 className="text-white font-black text-xl tracking-tight">Оставить заявку</h2>
            <p className="text-gray-400 text-sm mt-0.5">Менеджер перезвонит в течение 15 минут</p>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors mt-0.5" aria-label="Закрыть">
            <X size={22} />
          </button>
        </div>
        <div className="h-1 bg-lada" />

        <div className="px-6 py-5">
          {done ? (
            <div className="py-8 text-center flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
                <Check size={32} className="text-green-600" />
              </div>
              <h3 className="text-xl font-black text-onyx mb-2">Заявка принята!</h3>
              <p className="text-gray-500 text-sm">
                Мы свяжемся с вами в ближайшее время.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Ваше имя</label>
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
                <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Телефон</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(formatRuPhone(e.target.value))}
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

              {error && (
                <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={!consent || loading || !isPhoneComplete(phone)}
                className="w-full bg-lada text-white py-3.5 rounded-full font-bold text-sm hover:bg-orange-600 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed uppercase tracking-wide shadow-sm"
              >
                {loading ? 'Отправка...' : 'Отправить заявку'}
              </button>
              <p className="text-center text-xs text-gray-400">Менеджер свяжется с вами в течение 15 минут</p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
