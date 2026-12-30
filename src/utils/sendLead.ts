import ym from 'react-yandex-metrika'; // <-- Импорт метрики

declare global {
  interface Window {
    ct?: (...args: any[]) => any;
  }
}

export interface LeadPayload {
  name: string;
  phone: string;
  form: string;
  message?: string;
  carTitle?: string;
  date?: string;
}

// 1. ОТПРАВКА В CALLTOUCH
const sendToCalltouch = ({ fio, phone, subject, comment = '', tags = '' }: { fio: string; phone: string; subject: string; comment?: string; tags?: string; }) => {
  try {
    const ct_site_id = '20012';       
    const ct_counter_id = '15489824'; 

    const params = new URLSearchParams(window.location.search);
    const utm_source = params.get('utm_source') || localStorage.getItem('utm_source') || '';
    const utm_medium = params.get('utm_medium') || localStorage.getItem('utm_medium') || '';
    const utm_campaign = params.get('utm_campaign') || localStorage.getItem('utm_campaign') || '';
    const utm_content = params.get('utm_content') || localStorage.getItem('utm_content') || '';
    const utm_term = params.get('utm_term') || localStorage.getItem('utm_term') || '';

    const utmString = `utm_source=${utm_source}\nutm_medium=${utm_medium}\nutm_campaign=${utm_campaign}\nutm_content=${utm_content}\nutm_term=${utm_term}`.trim();
    const fullComment = `${comment}\n\nUTM:\n${utmString}`;
    const fullTags =[tags, utm_source, utm_medium, utm_campaign].filter(Boolean).join(',');

    let sessionId: string | null = null;
    try {
      if (window.ct) {
        const result = window.ct('calltracking_params', ct_counter_id);
        sessionId = result?.sessionId || null;
      }
    } catch (e) { console.warn('Calltouch sessionId error:', e); }

    const ct_data: any = {
      fio, phoneNumber: phone, email: '', subject, comment: fullComment, tags: fullTags, requestUrl: window.location.href,
    };
    if (sessionId) ct_data.sessionId = sessionId;

    fetch(`https://api.calltouch.ru/calls-service/RestAPI/requests/${ct_site_id}/register/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(ct_data).toString(),
    }).then(res => {
      if (res.ok) console.log('✅ Заявка УСПЕШНО передана в Calltouch API');
    }).catch(err => console.error('❌ Ошибка fetch Calltouch:', err));

  } catch (err) { console.error('Calltouch general error:', err); }
};

// 2. ОТПРАВКА НА ПОЧТУ
async function sendToEmail(payload: LeadPayload): Promise<boolean> {
  try {
    const isTestDrive = payload.form.toLowerCase().includes("тест");
    const emailSubject = isTestDrive 
      ? `🚗 Заявка на ТЕСТ-ДРАЙВ — Лада Парнас ${payload.carTitle ? `(${payload.carTitle})` : ""}`
      : `🔔 Новая заявка — Лада Парнас ${payload.carTitle ? `(${payload.carTitle})` : ""}`;
    
    const params = new URLSearchParams(window.location.search);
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
📍 Источник (source): ${params.get('utm_source') || localStorage.getItem('utm_source') || '—'}
📍 Канал (medium): ${params.get('utm_medium') || localStorage.getItem('utm_medium') || '—'}
📍 Кампания (campaign): ${params.get('utm_campaign') || localStorage.getItem('utm_campaign') || '—'}
📍 Ключевое слово (term): ${params.get('utm_term') || localStorage.getItem('utm_term') || '—'}
    `.trim();

    const ACCESS_KEYS =[
      "1f980305-741f-46a6-81fa-d47f8ca8b314", // 1 почта
      "e55acd3f-76a5-4e51-922e-3e8892377919"  // 2 почта
    ];

    const emailPromises = ACCESS_KEYS.map(key => 
      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ access_key: key, subject: emailSubject, from_name: "Лендинг Лада", message: textMessage }),
      })
    );

    await Promise.all(emailPromises);
    console.log("✅ Заявка отправлена на почту");
    return true;
  } catch (error) {
    console.error('❌ Ошибка отправки Web3Forms:', error);
    return false;
  }
}

// 3. ГЛАВНАЯ ФУНКЦИЯ (С МЕТРИКОЙ)
export async function sendLead(payload: LeadPayload): Promise<boolean> {
  const ctComment =[
    payload.carTitle ? `Авто: ${payload.carTitle}` : null,
    payload.date ? `Дата тест-драйва: ${payload.date}` : null,
    payload.message ? `Сообщение: ${payload.message}` : null,
  ].filter(Boolean).join(' | ');

  // Отправляем лид
  sendToCalltouch({
    fio: payload.name || 'Не указано',
    phone: payload.phone,
    subject: payload.form || 'Заявка с сайта',
    comment: ctComment,
    tags: payload.form.replace(/\s+/g, '_').toLowerCase(),
  });

  await sendToEmail(payload);

  // 🎯 ОТПРАВЛЯЕМ ЦЕЛЬ В МЕТРИКУ 🎯
  try {
    ym('reachGoal', 'forma'); // Цель на любую форму
    console.log("🎯 Метрика: 'forma' отправлена");

    // Если это заказ звонка, шлем еще одну цель
    const isCallbackForm = payload.form.toLowerCase().includes('callback') || payload.form.toLowerCase().includes('звон');
    if (isCallbackForm) {
      ym('reachGoal', 'zvonok');
      console.log("🎯 Метрика: 'zvonok' отправлена");
    }
  } catch (e) {
    console.warn("⚠️ Ошибка Метрики:", e);
  }

  return true;
}
