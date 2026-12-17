import { VAT_RULES } from './vat-countries.js';
import type { InvalidVat, VatCountryCode, VatOptions, VatResult } from './types.js';

const COUNTRY_ALIASES: Readonly<Record<string, VatCountryCode>> = { GR: 'EL' };

/** Every country code that {@link validateVat} accepts. */
export const VAT_COUNTRIES: readonly VatCountryCode[] = Object.keys(VAT_RULES) as VatCountryCode[];

/** Type guard for {@link VatCountryCode}. */
export function isVatCountry(value: string): value is VatCountryCode {
  return Object.hasOwn(VAT_RULES, value);
}

/** Uppercases and removes spaces, dots, dashes and slashes. */
function clean(input: string): string {
  return input.replace(/[\s.\-/]/g, '').toUpperCase();
}

function toCountry(code: string): VatCountryCode | undefined {
  const aliased = COUNTRY_ALIASES[code] ?? code;
  return isVatCountry(aliased) ? aliased : undefined;
}

function fail(reason: InvalidVat['reason'], country?: VatCountryCode): InvalidVat {
  return country === undefined ? { valid: false, reason } : { valid: false, reason, country };
}

/** Splits `value` into `groups`, joined by spaces. */
function group(value: string, groups: readonly number[] | undefined): string {
  if (groups === undefined) return value;
  const parts: string[] = [];
  let position = 0;
  for (const length of groups) {
    parts.push(value.slice(position, position + length));
    position += length;
  }
  return parts.join(' ');
}

/**
 * Validates the format and the check digits of an EU VAT number, offline.
 *
 * Accepts separators and lower case. The country is read from the two-letter
 * prefix (`GR` is accepted as an alias of `EL`), or taken from `options.country`
 * when the input has no prefix. It does **not** ask VIES whether the company is
 * registered: a number can be well-formed and still unassigned.
 *
 * @example
 * ```ts
 * validateVat('IT 12345678903');
 * // { valid: true, country: 'IT', number: '12345678903', vat: 'IT12345678903', formatted: 'IT 12345678903' }
 * validateVat('12345678903', { country: 'IT' }).valid; // true
 * validateVat('IT12345678900'); // { valid: false, reason: 'checksum', country: 'IT' }
 * ```
 */
export function validateVat(input: string, options: VatOptions = {}): VatResult {
  const cleaned = clean(input);
  if (cleaned === '') return fail('empty');

  let country: VatCountryCode | undefined;
  let national: string;
  const prefixed = toCountry(cleaned.slice(0, 2));
  if (prefixed !== undefined) {
    country = prefixed;
    national = cleaned.slice(2);
  } else if (options.country !== undefined) {
    country = options.country;
    national = cleaned;
  } else {
    return fail('unknown-country');
  }

  const rule = VAT_RULES[country];
  if (!rule.pattern.test(national)) return fail('format', country);
  if (!rule.check(national)) return fail('checksum', country);

  return {
    valid: true,
    country,
    number: national,
    vat: `${country}${national}`,
    formatted: `${country} ${group(national, rule.groups)}`,
  };
}

/**
 * Shorthand for `validateVat(input, options).valid`.
 *
 * @example
 * ```ts
 * isValidVat('DE 136 695 976'); // true
 * ```
 */
export function isValidVat(input: string, options: VatOptions = {}): boolean {
  return validateVat(input, options).valid;
}
