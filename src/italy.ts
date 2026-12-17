import { VAT_RULES } from './vat-countries.js';

/** Result of {@link validatePartitaIva}. */
export type PartitaIvaResult =
  | {
      readonly valid: true;
      /** The 11 digits, without `IT` and separators. */
      readonly number: string;
      /** Progressive company number (first 7 digits). */
      readonly progressive: string;
      /** Code of the tax office that issued the number (digits 8 to 10). */
      readonly office: string;
    }
  | { readonly valid: false; readonly reason: 'empty' | 'format' | 'checksum' };

/**
 * Validates an Italian Partita IVA (the 11-digit VAT number), offline.
 *
 * Accepts an optional `IT` prefix and common separators.
 *
 * @example
 * ```ts
 * validatePartitaIva('IT 12345678903');
 * // { valid: true, number: '12345678903', progressive: '1234567', office: '890' }
 * ```
 */
export function validatePartitaIva(input: string): PartitaIvaResult {
  const cleaned = input.replace(/[\s.\-/]/g, '').toUpperCase();
  if (cleaned === '') return { valid: false, reason: 'empty' };
  const number = cleaned.startsWith('IT') ? cleaned.slice(2) : cleaned;
  const rule = VAT_RULES.IT;
  if (!rule.pattern.test(number)) return { valid: false, reason: 'format' };
  if (!rule.check(number)) return { valid: false, reason: 'checksum' };
  return {
    valid: true,
    number,
    progressive: number.slice(0, 7),
    office: number.slice(7, 10),
  };
}
