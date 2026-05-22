// === Number Formatting Helpers ===
// All numbers in the app are displayed in English/Western digits (0-9)

/**
 * Returns the input as-is (no Arabic conversion).
 * Kept for backwards-compatibility with existing imports.
 */
export function toArabicNumerals(input: string | number | null | undefined): string {
  if (input === null || input === undefined) return '';
  return String(input);
}

/**
 * Format number with English thousand separators
 * Example: 1500 → 1,500
 */
export function formatArabicNumber(num: number): string {
  return num.toLocaleString('en-US');
}

/**
 * Format currency with English digits + Egyptian Pound symbol
 * Example: 75 → 75 ج.م
 */
export function formatEGP(amount: number, withSymbol: boolean = true): string {
  const num = amount.toLocaleString('en-US');
  return withSymbol ? `${num} ج.م` : num;
}

/**
 * Returns the input as-is (English digits).
 */
export function localizeNumber(input: string | number, _lang: 'ar' | 'en' = 'ar'): string {
  return String(input);
}

/**
 * Format currency based on language (always English digits)
 */
export function localizeCurrency(amount: number, lang: 'ar' | 'en' = 'ar'): string {
  if (lang === 'ar') return `${amount} ج.م`;
  return `${amount} EGP`;
}
