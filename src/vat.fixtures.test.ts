import { describe, expect, it } from 'vitest';

import fixtures from '../test-fixtures/vat.json' with { type: 'json' };
import { validateVat } from './vat.js';

/**
 * Differential test: the fixtures were classified by an independent implementation
 * (python-stdnum) and are used here only as expected values.
 */
const table = fixtures as Record<string, { valid: string[]; invalid: string[] }>;

describe.each(Object.entries(table))('VAT %s', (country, { valid, invalid }) => {
  it.each(valid)('accepts %s', (number) => {
    expect(validateVat(`${country}${number}`).valid).toBe(true);
  });
  it.each(invalid)('rejects %s', (number) => {
    expect(validateVat(`${country}${number}`).valid).toBe(false);
  });
});
