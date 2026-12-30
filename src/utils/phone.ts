/** Format user input as Russian phone number: +7 (XXX) XXX-XX-XX */
export function formatRuPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  const body = digits.startsWith('7') || digits.startsWith('8') ? digits.slice(1) : digits;
  let formatted = '+7';
  if (body.length > 0) formatted += ` (${body.substring(0, 3)}`;
  if (body.length >= 4) formatted += `) ${body.substring(3, 6)}`;
  if (body.length >= 7) formatted += `-${body.substring(6, 8)}`;
  if (body.length >= 9) formatted += `-${body.substring(8, 10)}`;
  return formatted;
}

/** Returns true when formatted phone has full 11 Russian digits (+7 (XXX) XXX-XX-XX). */
export function isPhoneComplete(phone: string): boolean {
  return phone.replace(/\D/g, '').length === 11;
}

/** Shared phone number used across the site (RFC 3966 safe tel: href). */
export const DEALER_PHONE_DISPLAY = '+7 (812) 449-68-48';
export const DEALER_PHONE_HREF = 'tel:+78124496848';
