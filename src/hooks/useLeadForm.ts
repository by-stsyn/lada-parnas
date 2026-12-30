import { useState } from "react";
import { LeadPayload } from "../types/car";
import { getUtmParams } from "../utils/format";

// Расширяем интерфейс, чтобы он понимал новые поля для тест-драйва
interface ExtendedPayload extends Omit<LeadPayload, "source" | "utmMedium" | "utmCampaign" | "utmTerm"> {
  date?: string; // Желаемая дата тест-драйва
  message?: string; // Комментарий
}

interface UseLeadFormResult {
  submitting: boolean;
  success: boolean;
  error: string | null;
  submitLead: (payload: ExtendedPayload) => Promise<boolean>;
  reset: () => void;
}

export function useLeadForm(): UseLeadFormResult {
  const [submitting, setSubmitting] = useState(false);
  const[success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submitLead(payload: ExtendedPayload): Promise<boolean> {
    setSubmitting(true);
    setError(null);

    try {
      const utmParams = getUtmParams();
      
      // Проверяем, тест-драйв ли это (ищем слово "тест" в названии формы)
      const isTestDrive = payload.form.toLowerCase().includes("тест");

      // Динамическая тема письма
      const emailSubject = isTestDrive 
        ? `🚗 Заявка на ТЕСТ-ДРАЙВ — Лада Парнас ${payload.carTitle ? `(${payload.carTitle})` : ""}`
        : `🔔 Новая заявка — Лада Парнас ${payload.carTitle ? `(${payload.carTitle})` : ""}`;

      // Красиво отформатированный текст письма
      const textMessage = `
🔔 НОВАЯ ЗАЯВКА С САЙТА: Лада Парнас
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

👤 Имя: ${payload.name || "Не указано"}
📞 Телефон: ${payload.phone}
📝 Форма: ${payload.form || "—"}
${payload.carTitle ? `🚘 Автомобиль: ${payload.carTitle}` : ""}
${payload.date ? `📅 Желаемая дата тест-драйва: ${payload.date}` : ""}
${payload.message ? `💬 Комментарий клиента: ${payload.message}` : ""}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 UTM МЕТКИ (Источник перехода)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📍 Источник (source): ${utmParams.source || "—"}
📍 Канал (medium): ${utmParams.utmMedium || "—"}
📍 Кампания (campaign): ${utmParams.utmCampaign || "—"}
📍 Ключевое слово (term): ${utmParams.utmTerm || "—"}
      `.trim();

      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: "1f980305-741f-46a6-81fa-d47f8ca8b314",
          subject: emailSubject,
          from_name: "Лендинг Лада",
          message: textMessage,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Ошибка отправки Web3Forms");
      }

      setSuccess(true);
      return true;
    } catch (err) {
      setError(String(err));
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  function reset() {
    setSuccess(false);
    setError(null);
  }

  return { submitting, success, error, submitLead, reset };
}
