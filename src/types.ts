/** ISO 3166-1 alpha-2 codes of the countries whose VAT numbers are supported, with `EL` for Greece and `XI` for Northern Ireland, as used by VIES. */
export type VatCountryCode =
  | 'AT'
  | 'BE'
  | 'BG'
  | 'CY'
  | 'CZ'
  | 'DE'
  | 'DK'
  | 'EE'
  | 'EL'
  | 'ES'
  | 'FI'
  | 'FR'
  | 'HR'
  | 'HU'
  | 'IE'
  | 'IT'
  | 'LT'
  | 'LU'
  | 'LV'
  | 'MT'
  | 'NL'
  | 'PL'
  | 'PT'
  | 'RO'
  | 'SE'
  | 'SI'
  | 'SK'
  | 'XI';

/**
 * Why a number was rejected.
 *
 * - `empty`: nothing to validate.
 * - `unknown-country`: the country prefix is missing or not supported.
 * - `format`: wrong length or characters for the country.
 * - `checksum`: the format is right but the check digit(s) do not match.
 */
export type FailureReason = 'empty' | 'unknown-country' | 'format' | 'checksum';

/** Result of a successful validation. */
export interface ValidVat {
  readonly valid: true;
  /** Country prefix, e.g. `IT`. */
  readonly country: VatCountryCode;
  /** The national part, without the prefix and without separators. */
  readonly number: string;
  /** Prefix and national part, e.g. `IT12345678903`: the form VIES expects. */
  readonly vat: string;
  /** Human readable form, e.g. `IT 12345678903`. */
  readonly formatted: string;
}

/** Result of a failed validation. */
export interface InvalidVat {
  readonly valid: false;
  readonly reason: FailureReason;
  /** The country, when it could be determined. */
  readonly country?: VatCountryCode;
}

/** Outcome of {@link validateVat}. */
export type VatResult = ValidVat | InvalidVat;

/** Options for {@link validateVat}. */
export interface VatOptions {
  /** Country to use when the input has no prefix. */
  readonly country?: VatCountryCode;
}
