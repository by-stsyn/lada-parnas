const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const;

export type UtmParams = Record<(typeof UTM_KEYS)[number], string>;

function safeGetStorage(key: string): string {
  try {
    return window.localStorage.getItem(key) || '';
  } catch {
    return '';
  }
}

function safeSetStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // ignore storage quota or privacy-mode errors
  }
}

/** Persist UTM parameters from the landing URL into localStorage on entry. */
export function captureUtmParams(): void {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(window.location.search);
  const hasAny = UTM_KEYS.some((key) => Boolean(params.get(key)));
  if (!hasAny) return;

  for (const key of UTM_KEYS) {
    const val = params.get(key);
    if (val) {
      safeSetStorage(key, val);
    }
  }
}

/** Read current UTM parameters (URL takes priority over stored values). */
export function getUtmParams(): UtmParams {
  if (typeof window === 'undefined') {
    return {
      utm_source: '',
      utm_medium: '',
      utm_campaign: '',
      utm_content: '',
      utm_term: '',
    };
  }

  const params = new URLSearchParams(window.location.search);
  return {
    utm_source: params.get('utm_source') || safeGetStorage('utm_source'),
    utm_medium: params.get('utm_medium') || safeGetStorage('utm_medium'),
    utm_campaign: params.get('utm_campaign') || safeGetStorage('utm_campaign'),
    utm_content: params.get('utm_content') || safeGetStorage('utm_content'),
    utm_term: params.get('utm_term') || safeGetStorage('utm_term'),
  };
}
