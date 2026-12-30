import ym from 'react-yandex-metrika';
import { getUtmParams } from './utm';

interface CalltouchParamsResult {
  sessionId?: string;
  siteId?: string;
}

type CalltouchFn = (
  command: string,
  arg1?: string,
  arg2?: string
) => CalltouchParamsResult | CalltouchParamsResult[] | Promise<CalltouchParamsResult | CalltouchParamsResult[]> | undefined;

interface CalltouchWindow extends Window {
  ct?: CalltouchFn & { loaded?: boolean };
}

export interface LeadPayload {
  name: string;
  phone: string;
  form: string;
  /** Optional machine key used for Calltouch tags & Yandex Metrika goals */
  formKey?: string;
  message?: string;
  carTitle?: string;
  date?: string;
}

export interface LeadResult {
  ok: boolean;
  calltouchOk: boolean;
  emailOk: boolean;
  error?: string;
}

const CALLTOUCH_SITE_ID = import.meta.env.VITE_CALLTOUCH_SITE_ID || '20012';
const CALLTOUCH_MOD_ID = import.meta.env.VITE_CALLTOUCH_MOD_ID || '15489824';

const WEB3FORMS_KEYS = (
  import.meta.env.VITE_WEB3FORMS_KEYS ||
  '1f980305-741f-46a6-81fa-d47f8ca8b314,e55acd3f-76a5-4e51-922e-3e8892377919'
)
  .split(',')
  .map((k: string) => k.trim())
  .filter(Boolean);

const REQUEST_TIMEOUT_MS = 10_000;

async function fetchWithTimeout(input: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

async function resolveCalltouchSessionId(): Promise<string | null> {
  const win = window as CalltouchWindow;
  if (typeof win.ct !== 'function') return null;

  const extractSessionId = (res: CalltouchParamsResult | CalltouchParamsResult[] | undefined): string | null => {
    if (!res) return null;
    if (Array.isArray(res)) {
      const matched = res.find((item) => item?.siteId === CALLTOUCH_SITE_ID && item?.sessionId);
      return matched?.sessionId || res[0]?.sessionId || null;
    }
    return res.sessionId || null;
  };

  try {
    // If Calltouch script is already initialized, try async promise API with a short timeout
    if (win.ct.loaded) {
      const res = await Promise.race([
        Promise.resolve(win.ct('calltracking_params', CALLTOUCH_MOD_ID, 'withPromise')),
        new Promise<undefined>((resolve) => window.setTimeout(() => resolve(undefined), 1500)),
      ]);
      const sid = extractSessionId(res);
      if (sid) return sid;
    }

    // Fallback: synchronous lookup (works once init-min.js finishes initializing)
    const syncRes = win.ct('calltracking_params', CALLTOUCH_MOD_ID);
    if (syncRes && !(syncRes instanceof Promise)) {
      return extractSessionId(syncRes);
    }
  } catch {
    // Ignore Calltouch lookup errors so lead submission still proceeds
  }

  return null;
}

async function sendToCalltouch({
  fio,
  phone,
  subject,
  comment = '',
  tags = '',
}: {
  fio: string;
  phone: string;
  subject: string;
  comment?: string;
  tags?: string;
}): Promise<boolean> {
  try {
    const utm = getUtmParams();
    const utmString = [
      utm.utm_source ? `utm_source=${utm.utm_source}` : '',
      utm.utm_medium ? `utm_medium=${utm.utm_medium}` : '',
      utm.utm_campaign ? `utm_campaign=${utm.utm_campaign}` : '',
      utm.utm_content ? `utm_content=${utm.utm_content}` : '',
      utm.utm_term ? `utm_term=${utm.utm_term}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const fullComment = [comment.trim(), utmString ? `UTM:\n${utmString}` : ''].filter(Boolean).join('\n\n');
    const fullTags = [tags, utm.utm_source, utm.utm_medium, utm.utm_campaign].filter(Boolean).join(',');

    const sessionId = await resolveCalltouchSessionId();

    const ctData: Record<string, string> = {
      fio,
      phoneNumber: phone,
      email: '',
      subject,
      comment: fullComment,
      tags: fullTags,
      requestUrl: window.location.href,
    };
    if (sessionId) ctData.sessionId = sessionId;

    const res = await fetchWithTimeout(
      `https://api.calltouch.ru/calls-service/RestAPI/requests/${CALLTOUCH_SITE_ID}/register/`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(ctData).toString(),
      }
    );

    if (!res.ok) return false;

    // Calltouch can occasionally return HTTP 200 with an error payload
    const text = await res.text();
    if (!text) return true;
    try {
      const json = JSON.parse(text) as { errorCode?: number | string; success?: boolean; status?: string };
      if (json.errorCode && Number(json.errorCode) !== 0) return false;
      if (json.success === false) return false;
    } catch {
      // Non-JSON 2xx response is treated as accepted
    }
    return true;
  } catch {
    return false;
  }
}

async function sendToEmail(payload: LeadPayload): Promise<boolean> {
  if (WEB3FORMS_KEYS.length === 0) return false;

  const isTestDrive = payload.form.toLowerCase().includes('тест') || payload.formKey === 'testdrive';
  const emailSubject = isTestDrive
    ? `Заявка на ТЕСТ-ДРАЙВ — Лада Парнас${payload.carTitle ? ` (${payload.carTitle})` : ''}`
    : `Новая заявка — Лада Парнас${payload.carTitle ? ` (${payload.carTitle})` : ''}`;

  const utm = getUtmParams();
  const lines = [
    'НОВАЯ ЗАЯВКА С САЙТА: Лада Парнас',
    '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
    `Имя: ${payload.name || 'Не указано'}`,
    `Телефон: ${payload.phone}`,
    `Форма: ${payload.form || '—'}`,
    payload.carTitle ? `Автомобиль: ${payload.carTitle}` : '',
    payload.date ? `Желаемая дата тест-драйва: ${payload.date}` : '',
    payload.message ? `Комментарий: ${payload.message.trim()}` : '',
    `Страница: ${window.location.href}`,
    '',
    '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
    'UTM МЕТКИ',
    '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
    `source: ${utm.utm_source || '—'}`,
    `medium: ${utm.utm_medium || '—'}`,
    `campaign: ${utm.utm_campaign || '—'}`,
    `content: ${utm.utm_content || '—'}`,
    `term: ${utm.utm_term || '—'}`,
  ].filter(Boolean);

  const textMessage = lines.join('\n');

  const results = await Promise.allSettled(
    WEB3FORMS_KEYS.map(async (key: string) => {
      const res = await fetchWithTimeout('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: key,
          subject: emailSubject,
          from_name: 'Лендинг LADA Прагматика Парнас',
          message: textMessage,
        }),
      });
      if (!res.ok) return false;
      const data = (await res.json()) as { success?: boolean };
      return data.success === true;
    })
  );

  return results.some((r) => r.status === 'fulfilled' && r.value === true);
}

export function trackGoal(goalName: string): void {
  try {
    ym('reachGoal', goalName);
  } catch {
    // Ignore analytics errors
  }
}

export function trackPhoneClick(): void {
  trackGoal('phone_click');
}

export function trackPageHit(url: string): void {
  try {
    ym('hit', url);
  } catch {
    // Ignore analytics errors
  }
}

const GOAL_BY_FORM_KEY: Record<string, string> = {
  callback: 'zvonok',
  booking_catalog: 'booking',
  booking_detail: 'booking',
  credit_calc: 'credit',
  credit_detail: 'credit',
  tradein: 'tradein',
  tradein_detail: 'tradein',
  testdrive: 'testdrive',
  quiz: 'quiz',
  service: 'service',
};

export async function sendLead(payload: LeadPayload): Promise<LeadResult> {
  const ctComment = [
    payload.carTitle ? `Авто: ${payload.carTitle}` : null,
    payload.date ? `Дата тест-драйва: ${payload.date}` : null,
    payload.message ? `Сообщение: ${payload.message.trim()}` : null,
  ]
    .filter(Boolean)
    .join(' | ');

  const normalizedTag = (payload.formKey || payload.form).replace(/\s+/g, '_').toLowerCase();

  const [calltouchOk, emailOk] = await Promise.all([
    sendToCalltouch({
      fio: payload.name || 'Не указано',
      phone: payload.phone,
      subject: payload.form || 'Заявка с сайта',
      comment: ctComment,
      tags: normalizedTag,
    }),
    sendToEmail(payload),
  ]);

  const ok = calltouchOk || emailOk;

  if (ok) {
    trackGoal('forma');
    const specificGoal = payload.formKey ? GOAL_BY_FORM_KEY[payload.formKey] : undefined;
    if (specificGoal) {
      trackGoal(specificGoal);
    } else if (
      payload.form.toLowerCase().includes('callback') ||
      payload.form.toLowerCase().includes('звон')
    ) {
      trackGoal('zvonok');
    }
  }

  return {
    ok,
    calltouchOk,
    emailOk,
    error: ok ? undefined : 'Не удалось отправить заявку. Пожалуйста, позвоните нам или попробуйте ещё раз.',
  };
}
