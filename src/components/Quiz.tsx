import { useState } from 'react';
import { sendLead } from '../utils/sendLead';
import { formatRuPhone, isPhoneComplete } from '../utils/phone';
import { ArrowRight } from 'lucide-react';
import { SnowDrift, ChristmasTreeMini, HangingBaubles, HollySprig } from './NewYearDecor';

const QUESTIONS = [
  {
    title: 'Для каких целей вы подбираете автомобиль?',
    options: [
      'Повседневные поездки (работа/дом)',
      'Для большой семьи',
      'Для работы и бизнеса',
      'Охота, рыбалка, бездорожье',
    ],
  },
  {
    title: 'В каких условиях планируете ездить чаще всего?',
    options: ['Только город', 'Город + трасса', 'Город + поездки на дачу', 'Суровое бездорожье'],
  },
  {
    title: 'Что для вас является самым важным?',
    options: [
      'Доступная цена и экономичность',
      'Просторный салон и багажник',
      'Полный привод 4х4',
      'Современный дизайн и комфорт',
    ],
  },
];

export function Quiz() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [phone, setPhone] = useState('');
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isQuizFinished = step >= QUESTIONS.length;

  const handleAnswer = (answer: string) => {
    const next = [...answers];
    next[step] = answer;
    setAnswers(next);
    setStep(step + 1);
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isPhoneComplete(phone)) return;

    setLoading(true);
    setError(null);

    const message = [
      'Ответы клиента (Квиз):',
      ...QUESTIONS.map((q, i) => `${i + 1}. ${q.title}\nОтвет: ${answers[i] || 'Нет ответа'}`),
    ].join('\n\n');

    const result = await sendLead({
      name: 'Без имени (Квиз)',
      phone,
      form: 'Квиз - LADA Прагматика Парнас',
      formKey: 'quiz',
      message,
    });

    setLoading(false);

    if (!result.ok) {
      setError(result.error || 'Не удалось отправить заявку. Попробуйте ещё раз.');
      return;
    }

    setDone(true);
  }

  return (
    <section className="bg-white border-t border-line py-16 md:py-20 overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="relative border border-line-strong bg-white grid grid-cols-1 lg:grid-cols-[1fr_340px]">
          <SnowDrift variant="card" />
          <div className="p-6 md:p-10 flex flex-col justify-center">
            {!isQuizFinished ? (
              <>
                <div className="flex items-center justify-between gap-4 mb-5">
                  <div className="flex items-center gap-3 text-[12px] font-bold uppercase tracking-[0.06em]">
                    <span className="text-lada tabular-nums">
                      Шаг {step + 1} из {QUESTIONS.length}
                    </span>
                    <span className="text-line-strong" aria-hidden="true">|</span>
                    <span className="text-muted">Персональный подбор LADA</span>
                  </div>
                  {step > 0 && (
                    <button
                      type="button"
                      onClick={() => setStep(step - 1)}
                      className="text-[12px] font-bold uppercase tracking-[0.06em] text-muted hover:text-steel transition-colors"
                    >
                      Назад
                    </button>
                  )}
                </div>

                <h2 className="lada-h2 mb-7">{QUESTIONS[step].title}</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                  {QUESTIONS[step].options.map((opt) => {
                    const isSelected = answers[step] === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleAnswer(opt)}
                        className={`flex items-center justify-between gap-3 text-left px-5 py-4 border transition-colors duration-150 group ${
                          isSelected
                            ? 'border-lada bg-lada-tint text-steel font-bold'
                            : 'border-line-strong bg-white text-body hover:border-lada hover:bg-lada-tint'
                        }`}
                      >
                        <span className="text-[15px] leading-snug">{opt}</span>
                        <ArrowRight
                          size={16}
                          strokeWidth={1.5}
                          className="text-subtle group-hover:text-lada transition-colors flex-shrink-0"
                        />
                      </button>
                    );
                  })}
                </div>
              </>
            ) : done ? (
              <div className="py-8">
                <p className="lada-eyebrow text-lada mb-3">Готово</p>
                <h2 className="lada-h2 mb-3">Заявка успешно отправлена</h2>
                <p className="text-[16px] text-body max-w-xl leading-relaxed">
                  Специалист LADA Прагматика Парнас уже готовит для вас подборку. Мы свяжемся с вами в течение 15 минут.
                </p>
              </div>
            ) : (
              <div>
                <p className="lada-eyebrow text-lada mb-3">Подборка сформирована</p>
                <h2 className="lada-h2 mb-3">Куда отправить результат?</h2>
                <p className="text-[15px] text-body mb-7 max-w-lg leading-relaxed">
                  Оставьте номер телефона, и мы отправим вам 3 лучших варианта, подходящих под ваши ответы, с максимальной скидкой автоцентра.
                </p>

                <form onSubmit={handleSubmit} className="max-w-md space-y-4">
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
                    className="lada-btn-primary w-full sm:w-auto px-8"
                  >
                    {loading ? 'Отправка...' : 'Получить подборку'}
                  </button>
                </form>
              </div>
            )}
          </div>

          <div className="relative bg-surface border-t lg:border-t-0 lg:border-l border-line p-6 md:p-8 flex flex-col justify-between overflow-hidden">
            <HangingBaubles count={3} align="right" className="hidden sm:block" />
            <div className="relative z-10 pr-0 sm:pr-20 pt-2 sm:pt-4">
              <p className="text-[12px] font-bold uppercase tracking-[0.06em] text-lada mb-3 inline-flex items-center gap-1.5">
                Бонус за прохождение
                <HollySprig size="sm" />
              </p>
              <p className="text-[15px] text-body leading-relaxed">
                Пройдите опрос до конца и получите персональный промокод на дополнительную выгоду или комплект зимней резины при покупке LADA!
              </p>
            </div>

            <div className="mt-6 flex justify-center">
              <ChristmasTreeMini size="md" withGifts />
            </div>

            {!isQuizFinished && (
              <div className="mt-8 pt-6 border-t border-line">
                <div className="flex justify-between text-[12px] uppercase tracking-[0.04em] text-subtle mb-2">
                  <span>Прогресс</span>
                  <span className="tabular-nums text-steel font-bold">
                    {Math.round((step / QUESTIONS.length) * 100)}%
                  </span>
                </div>
                <div className="w-full bg-line-strong h-[2px]">
                  <div
                    className="bg-lada h-[2px] transition-all duration-300"
                    style={{ width: `${(step / QUESTIONS.length) * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
