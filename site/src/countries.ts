import fixtures from '../../test-fixtures/vat.json' with { type: 'json' };
import type { VatCountryCode } from '../../src/index.js';

export interface CountryInfo {
  readonly code: VatCountryCode;
  readonly name: string;
  readonly flag: string;
  /** Local name of the VAT number. */
  readonly local: string;
  /** A synthetic number that passes the check, taken from the test fixtures. */
  readonly sample: string;
}

const base: readonly [VatCountryCode, string, string, string][] = [
  ['AT', 'Austria', '🇦🇹', 'UID'],
  ['BE', 'Belgium', '🇧🇪', 'BTW / TVA'],
  ['BG', 'Bulgaria', '🇧🇬', 'ДДС'],
  ['CY', 'Cyprus', '🇨🇾', 'ΦΠΑ'],
  ['CZ', 'Czechia', '🇨🇿', 'DIČ'],
  ['DE', 'Germany', '🇩🇪', 'USt-IdNr.'],
  ['DK', 'Denmark', '🇩🇰', 'CVR'],
  ['EE', 'Estonia', '🇪🇪', 'KMKR'],
  ['EL', 'Greece', '🇬🇷', 'ΑΦΜ'],
  ['ES', 'Spain', '🇪🇸', 'NIF / CIF'],
  ['FI', 'Finland', '🇫🇮', 'ALV'],
  ['FR', 'France', '🇫🇷', 'TVA'],
  ['HR', 'Croatia', '🇭🇷', 'OIB'],
  ['HU', 'Hungary', '🇭🇺', 'ANUM'],
  ['IE', 'Ireland', '🇮🇪', 'VAT'],
  ['IT', 'Italy', '🇮🇹', 'Partita IVA'],
  ['LT', 'Lithuania', '🇱🇹', 'PVM'],
  ['LU', 'Luxembourg', '🇱🇺', 'TVA'],
  ['LV', 'Latvia', '🇱🇻', 'PVN'],
  ['MT', 'Malta', '🇲🇹', 'VAT'],
  ['NL', 'Netherlands', '🇳🇱', 'BTW'],
  ['PL', 'Poland', '🇵🇱', 'NIP'],
  ['PT', 'Portugal', '🇵🇹', 'NIF'],
  ['RO', 'Romania', '🇷🇴', 'CIF'],
  ['SE', 'Sweden', '🇸🇪', 'Moms'],
  ['SI', 'Slovenia', '🇸🇮', 'DDV'],
  ['SK', 'Slovakia', '🇸🇰', 'IČ DPH'],
  ['XI', 'Northern Ireland', '🇬🇧', 'VAT'],
];

const table = fixtures as Record<string, { valid: string[] }>;

export const countries: readonly CountryInfo[] = base.map(([code, name, flag, local]) => ({
  code,
  name,
  flag,
  local,
  sample: table[code]?.valid[0] ?? '',
}));
