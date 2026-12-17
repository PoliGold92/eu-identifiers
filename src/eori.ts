import { VAT_RULES } from './vat-countries.js';

/** Result of {@link validateEori}. */
export type EoriResult =
  | {
      readonly valid: true;
      /** Two-letter country prefix. */
      readonly country: string;
      /** Identifier after the prefix. */
      readonly identifier: string;
      /** Prefix and identifier without separators, e.g. `IT12345678903`. */
      readonly eori: string;
    }
  | { readonly valid: false; readonly reason: 'empty' | 'format' | 'checksum' };

const EORI_PATTERN = /^([A-Z]{2})([A-Z0-9]{1,15})$/;

/**
 * Checks the format of an EORI number (Economic Operators Registration and
 * Identification): a two-letter country code followed by up to 15 letters or digits.
 *
 * Italian EORI numbers made of 11 digits are built on the Partita IVA, so their check
 * digit is verified too.
 *
 * This is a **format check only**. It cannot tell you whether the number is registered:
 * ask the European Commission's EOS service for that.
 *
 * @example
 * ```ts
 * validateEori('IT12345678903').valid; // true
 * validateEori('DE 1234567').valid; // true
 * validateEori('1234').reason; // 'format'
 * ```
 */
export function validateEori(input: string): EoriResult {
  const cleaned = input.replace(/[\s.\-/]/g, '').toUpperCase();
  if (cleaned === '') return { valid: false, reason: 'empty' };
  const match = EORI_PATTERN.exec(cleaned);
  const country = match?.[1];
  const identifier = match?.[2];
  if (country === undefined || identifier === undefined) return { valid: false, reason: 'format' };

  if (country === 'IT' && /^\d{11}$/.test(identifier) && !VAT_RULES.IT.check(identifier)) {
    return { valid: false, reason: 'checksum' };
  }
  return { valid: true, country, identifier, eori: cleaned };
}
