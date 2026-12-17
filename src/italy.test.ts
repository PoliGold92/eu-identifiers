import { describe, expect, it } from 'vitest';

import { validateEori, validatePartitaIva } from './index.js';

describe('validatePartitaIva', () => {
  it('accepts a valid number with or without prefix and separators', () => {
    const expected = {
      valid: true,
      number: '12345670017',
      progressive: '1234567',
      office: '001',
    };
    expect(validatePartitaIva('12345670017')).toEqual(expected);
    expect(validatePartitaIva('IT 12345670017')).toEqual(expected);
    expect(validatePartitaIva('it-123.456.700-17')).toEqual(expected);
  });

  it('rejects bad input with a reason', () => {
    expect(validatePartitaIva('')).toEqual({ valid: false, reason: 'empty' });
    expect(validatePartitaIva('1234')).toEqual({ valid: false, reason: 'format' });
    expect(validatePartitaIva('12345670010')).toEqual({ valid: false, reason: 'checksum' });
    expect(validatePartitaIva('00000000000')).toEqual({ valid: false, reason: 'checksum' });
  });
});

describe('validateEori', () => {
  it('accepts well-formed numbers', () => {
    expect(validateEori('de 1234567')).toEqual({
      valid: true,
      country: 'DE',
      identifier: '1234567',
      eori: 'DE1234567',
    });
    expect(validateEori('NL123456789ABCDE').valid).toBe(true);
  });

  it('verifies the check digit of Italian EORI numbers built on a Partita IVA', () => {
    expect(validateEori('IT12345670017').valid).toBe(true);
    expect(validateEori('IT12345670010')).toEqual({ valid: false, reason: 'checksum' });
    expect(validateEori('IT1234').valid).toBe(true);
  });

  it('rejects malformed numbers', () => {
    expect(validateEori('')).toEqual({ valid: false, reason: 'empty' });
    expect(validateEori('1234567')).toEqual({ valid: false, reason: 'format' });
    expect(validateEori('DE')).toEqual({ valid: false, reason: 'format' });
    expect(validateEori('DE1234567890123456')).toEqual({ valid: false, reason: 'format' });
  });
});
