import { describe, expect, it } from 'vitest';

import { isValidVat, isVatCountry, validateVat, VAT_COUNTRIES } from './index.js';

describe('validateVat', () => {
  it('accepts a prefixed number and returns its parts', () => {
    expect(validateVat('IT12345670017')).toEqual({
      valid: true,
      country: 'IT',
      number: '12345670017',
      vat: 'IT12345670017',
      formatted: 'IT 12345670017',
    });
  });

  it('ignores case, spaces, dots, dashes and slashes', () => {
    expect(validateVat('de 136.695-976').valid).toBe(true);
    expect(validateVat(' DE136/695 976 ')).toMatchObject({ vat: 'DE136695976' });
  });

  it('formats the national part in groups where the country has a convention', () => {
    expect(validateVat('DE136695976')).toMatchObject({ formatted: 'DE 136 695 976' });
    expect(validateVat('BE0417497106')).toMatchObject({ formatted: 'BE 0417 497 106' });
    expect(validateVat('ATU13585627')).toMatchObject({ formatted: 'AT U13585627' });
  });

  it('reads the country from options when the input has no prefix', () => {
    expect(validateVat('136695976', { country: 'DE' }).valid).toBe(true);
    expect(validateVat('136695976')).toEqual({ valid: false, reason: 'unknown-country' });
  });

  it('prefers the prefix of the input over options.country', () => {
    expect(validateVat('DE136695976', { country: 'IT' })).toMatchObject({ country: 'DE' });
  });

  it('accepts GR as an alias of EL', () => {
    expect(validateVat('GR094259216')).toMatchObject({ valid: true, country: 'EL' });
  });

  it('explains why a number is rejected', () => {
    expect(validateVat('')).toEqual({ valid: false, reason: 'empty' });
    expect(validateVat('   ')).toEqual({ valid: false, reason: 'empty' });
    expect(validateVat('US123456789')).toEqual({ valid: false, reason: 'unknown-country' });
    expect(validateVat('IT1234')).toEqual({ valid: false, reason: 'format', country: 'IT' });
    expect(validateVat('IT12345670010')).toEqual({
      valid: false,
      reason: 'checksum',
      country: 'IT',
    });
  });

  it('never throws on odd input', () => {
    for (const input of ['\u0000', 'IT', 'ITIT', '🙂', 'IT-', '12', 'EL']) {
      expect(() => validateVat(input)).not.toThrow();
      expect(validateVat(input).valid).toBe(false);
    }
  });
});

describe('isValidVat', () => {
  it('returns a boolean', () => {
    expect(isValidVat('IT12345670017')).toBe(true);
    expect(isValidVat('IT12345670010')).toBe(false);
    expect(isValidVat('12345670017', { country: 'IT' })).toBe(true);
  });
});

describe('country list', () => {
  it('has the 27 member states and Northern Ireland', () => {
    expect(VAT_COUNTRIES).toHaveLength(28);
    expect(VAT_COUNTRIES).toContain('EL');
    expect(VAT_COUNTRIES).toContain('XI');
    expect(VAT_COUNTRIES).not.toContain('GR');
  });

  it('narrows a string to a country code', () => {
    expect(isVatCountry('IT')).toBe(true);
    expect(isVatCountry('GR')).toBe(false);
    expect(isVatCountry('toString')).toBe(false);
  });
});
