import {
  digitAt,
  digitSum,
  isRealDate,
  iso7064Mod1110,
  luhn,
  modLong,
  weightedSum,
} from './checksum.js';
import type { VatCountryCode } from './types.js';

/** Format and check-digit rules for the national part of a VAT number. */
export interface CountryRule {
  /** Accepted shapes of the national part (without prefix). */
  readonly pattern: RegExp;
  /** Verifies the check digits. Only called when `pattern` matches. */
  readonly check: (value: string) => boolean;
  /** Spaces of the human readable form, as group lengths. */
  readonly groups?: readonly number[];
}

const ES_LETTERS = 'TRWAGMYFPDXBNJZSQVHLCKE';
const IE_LETTERS = 'WABCDEFGHIJKLMNOPQRSTUV';
const FR_SYMBOLS = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ';

/** Real-date test for a Bulgarian EGN: month +20 means 1800s, +40 means 2000s. */
function birthDate(yearTwoDigits: number, monthField: number, day: number): boolean {
  let century = 1900;
  let month = monthField;
  if (month > 40) {
    century = 2000;
    month -= 40;
  } else if (month > 20) {
    century = 1800;
    month -= 20;
  }
  return isRealDate(century + yearTwoDigits, month, day);
}

function mod11Check(sum: number): number {
  const rest = sum % 11;
  return rest === 0 ? 0 : 11 - rest;
}

const bulgaria = (v: string): boolean => {
  if (v.length === 9) {
    const first = weightedSum(v, [1, 2, 3, 4, 5, 6, 7, 8]) % 11;
    const sum = first === 10 ? weightedSum(v, [3, 4, 5, 6, 7, 8, 9, 10]) % 11 : first;
    return (sum === 10 ? 0 : sum) === digitAt(v, 8);
  }
  const last = digitAt(v, 9);
  const egn = weightedSum(v, [2, 4, 8, 5, 10, 9, 7, 3, 6]) % 11;
  const month = Number(v.slice(2, 4));
  if (
    (egn === 10 ? 0 : egn) === last &&
    birthDate(Number(v.slice(0, 2)), month, Number(v.slice(4, 6)))
  ) {
    return true;
  }
  if (weightedSum(v, [21, 19, 17, 13, 11, 9, 7, 3, 1]) % 10 === last) return true;
  const other = 11 - (weightedSum(v, [4, 3, 2, 7, 6, 5, 4, 3, 2]) % 11);
  return other !== 10 && (other === 11 ? 0 : other) === last;
};

const cyprus = (v: string): boolean => {
  if (v.startsWith('12')) return false;
  const odd = [1, 0, 5, 7, 9, 13, 15, 17, 19, 21];
  let sum = 0;
  for (let index = 0; index < 8; index++) {
    const digit = digitAt(v, index);
    sum += index % 2 === 0 ? (odd[digit] ?? 0) : digit;
  }
  return String.fromCharCode(65 + (sum % 26)) === v.charAt(8);
};

/** Month fields of a Czech birth number: 1-12, plus 20, 50 or 70 for the extended and female forms. */
const CZ_MONTH_OFFSETS = [90, 70, 50, 40, 20, 0] as const;

function czBirthDate(year: number, monthField: number, day: number): boolean {
  if (monthField === 50) return false;
  for (const offset of CZ_MONTH_OFFSETS) {
    const month = monthField - offset;
    if (month >= 1 && month <= 12) return isRealDate(year, month, day);
  }
  return false;
}

const czechRepublic = (v: string): boolean => {
  if (v.length === 8) {
    if (v.startsWith('9')) return false;
    const rest = weightedSum(v, [8, 7, 6, 5, 4, 3, 2]) % 11;
    const check = rest === 0 ? 1 : rest === 1 ? 0 : 11 - rest;
    return check === digitAt(v, 7);
  }
  if (v.length === 9 && v.startsWith('6')) {
    const rest = weightedSum(v.slice(1), [8, 7, 6, 5, 4, 3, 2]) % 11;
    return (rest + 8) % 10 === digitAt(v, 8);
  }
  const year = Number(v.slice(0, 2));
  const monthField = Number(v.slice(2, 4));
  const day = Number(v.slice(4, 6));
  if (v.length === 9) {
    if (year < 54) return czBirthDate(1900 + year, monthField, day);
    return year >= 80 && czBirthDate(1800 + year, monthField, day);
  }
  if (!czBirthDate(year < 54 ? 2000 + year : 1900 + year, monthField, day)) return false;
  return modLong(v, 11) === 0 || (modLong(v.slice(0, 9), 11) === 10 && v.endsWith('0'));
};

const germany = (v: string): boolean => iso7064Mod1110(v.slice(0, 8)) === digitAt(v, 8);

const spain = (v: string): boolean => {
  const first = v.charAt(0);
  const last = v.charAt(8);
  if (/^\d/.test(v)) {
    return ES_LETTERS.charAt(Number(v.slice(0, 8)) % 23) === last;
  }
  if ('KLM'.includes(first)) {
    return ES_LETTERS.charAt(Number(v.slice(1, 8)) % 23) === last;
  }
  if ('XYZ'.includes(first)) {
    const number = String('XYZ'.indexOf(first)) + v.slice(1, 8);
    return ES_LETTERS.charAt(Number(number) % 23) === last;
  }
  let sum = 0;
  for (let index = 1; index <= 7; index++) {
    const digit = digitAt(v, index);
    sum += index % 2 === 0 ? digit : digitSum(digit * 2);
  }
  const control = (10 - (sum % 10)) % 10;
  const letter = 'JABCDEFGHI'.charAt(control);
  return last === letter || last === String(control);
};

const france = (v: string): boolean => {
  const key = v.slice(0, 2);
  const siren = Number(v.slice(2));
  if (!v.startsWith('000', 2) && !luhn(v.slice(2))) return false;
  if (/^\d\d$/.test(key)) {
    return (12 + 3 * (siren % 97)) % 97 === Number(key);
  }
  const first = FR_SYMBOLS.indexOf(key.charAt(0));
  const second = FR_SYMBOLS.indexOf(key.charAt(1));
  const total = /^\d/.test(key.charAt(0)) ? first * 24 + second - 10 : first * 34 + second - 100;
  return total % 11 === (siren + 1 + Math.floor(total / 11)) % 11;
};

const ireland = (v: string): boolean => {
  let digits = v.slice(0, 7);
  let letters = v.slice(7);
  if (/^\d[A-Z+*]/.test(v)) {
    digits = `0${v.slice(2, 7)}${v.charAt(0)}`;
    letters = v.slice(7);
  }
  let sum = weightedSum(digits, [8, 7, 6, 5, 4, 3, 2]);
  if (letters.length === 2) {
    const second = letters.charAt(1);
    sum += IE_LETTERS.indexOf(second) * 9;
  }
  return IE_LETTERS.charAt(sum % 23) === letters.charAt(0);
};

const italy = (v: string): boolean => {
  if (v.startsWith('0000000')) return false;
  const office = Number(v.slice(7, 10));
  if (!(
    (office >= 1 && office <= 100) ||
    office === 120 ||
    office === 121 ||
    office === 888 ||
    office === 999
  )) {
    return false;
  }
  return luhn(v);
};

const lithuania = (v: string): boolean => {
  const first = [1, 2, 3, 4, 5, 6, 7, 8];
  const second = [3, 4, 5, 6, 7, 8, 9, 1];
  if (v.length === 9) {
    if (v.charAt(7) !== '1') return false;
    let rest = weightedSum(v, first) % 11;
    if (rest === 10) rest = weightedSum(v, second) % 11;
    return (rest === 10 ? 0 : rest) === digitAt(v, 8);
  }
  if (v.charAt(10) !== '1') return false;
  let rest = weightedSum(v, [1, 2, 3, 4, 5, 6, 7, 8, 9, 1, 2]) % 11;
  if (rest === 10) rest = weightedSum(v, [3, 4, 5, 6, 7, 8, 9, 1, 2, 3, 4]) % 11;
  return (rest === 10 ? 0 : rest) === digitAt(v, 11);
};

const latvia = (v: string): boolean => {
  if (Number(v.charAt(0)) > 3) {
    return weightedSum(v, [9, 1, 4, 8, 3, 10, 2, 5, 7, 6, 1]) % 11 === 3;
  }
  // Personal codes issued since 2017 start with 32 and carry no birth date.
  if (!v.startsWith('32')) {
    const century = 1800 + Number(v.charAt(6)) * 100;
    if (
      !isRealDate(century + Number(v.slice(4, 6)), Number(v.slice(2, 4)), Number(v.slice(0, 2)))
    ) {
      return false;
    }
  }
  const sum = weightedSum(v, [1, 6, 3, 7, 9, 10, 5, 8, 4, 2]);
  return ((1101 - sum) % 11) % 10 === digitAt(v, 10);
};

const netherlands = (v: string): boolean => {
  const sum = weightedSum(v, [9, 8, 7, 6, 5, 4, 3, 2]);
  if (sum % 11 === digitAt(v, 8) && sum % 11 !== 10) return true;
  const numeric = `2321${v.slice(0, 9)}11${v.slice(10)}`;
  return modLong(numeric, 97) === 1;
};

const romania = (v: string): boolean => {
  const padded = v.padStart(10, '0');
  const check = (weightedSum(padded, [7, 5, 3, 2, 1, 7, 5, 3, 2]) * 10) % 11;
  return (check === 10 ? 0 : check) === digitAt(padded, 9);
};

const slovakia = (v: string): boolean => {
  if (!v.startsWith('0') && '234789'.includes(v.charAt(2)) && modLong(v, 11) === 0) return true;
  const divisible = modLong(v, 11) === 0 || (modLong(v.slice(0, 9), 11) === 10 && v.endsWith('0'));
  const year = Number(v.slice(0, 2));
  return (
    divisible &&
    czBirthDate(year < 54 ? 2000 + year : 1900 + year, Number(v.slice(2, 4)), Number(v.slice(4, 6)))
  );
};

const unitedKingdomNorthernIreland = (v: string): boolean => {
  if (v.startsWith('GD')) return Number(v.slice(2)) < 500;
  if (v.startsWith('HA')) return Number(v.slice(2)) >= 500;
  const sum = weightedSum(v, [8, 7, 6, 5, 4, 3, 2]);
  const check = Number(v.slice(7, 9));
  const rest = (sum + check) % 97;
  return rest === 0 || (!v.startsWith('0') && (rest === 42 || rest === 55));
};

/** Rules per supported country. */
export const VAT_RULES: Readonly<Record<VatCountryCode, CountryRule>> = {
  AT: {
    pattern: /^U\d{8}$/,
    check: (v) => {
      let sum = 0;
      for (let index = 1; index <= 7; index++) {
        const digit = digitAt(v, index);
        sum += index % 2 === 1 ? digit : digitSum(digit * 2);
      }
      return (10 - ((sum + 4) % 10)) % 10 === digitAt(v, 8);
    },
  },
  BE: {
    pattern: /^[01]\d{9}$/,
    check: (v) => (Number(v.slice(0, 8)) + Number(v.slice(8))) % 97 === 0,
    groups: [4, 3, 3],
  },
  BG: { pattern: /^\d{9,10}$/, check: bulgaria },
  CY: { pattern: /^\d{8}[A-Z]$/, check: cyprus },
  CZ: { pattern: /^\d{8,10}$/, check: czechRepublic },
  DE: { pattern: /^[1-9]\d{8}$/, check: germany, groups: [3, 3, 3] },
  DK: {
    pattern: /^[1-9]\d{7}$/,
    check: (v) => weightedSum(v, [2, 7, 6, 5, 4, 3, 2, 1]) % 11 === 0,
    groups: [2, 2, 2, 2],
  },
  EE: {
    pattern: /^\d{9}$/,
    check: (v) => weightedSum(v, [3, 7, 1, 3, 7, 1, 3, 7, 1]) % 10 === 0,
  },
  EL: {
    pattern: /^\d{9}$/,
    check: (v) => (weightedSum(v, [256, 128, 64, 32, 16, 8, 4, 2]) % 11) % 10 === digitAt(v, 8),
    groups: [3, 3, 3],
  },
  ES: { pattern: /^(?:\d|[A-HJNPQRSUVW]|[KLM]|[XYZ])\d{7}[A-Z0-9]$/, check: spain },
  FI: {
    pattern: /^\d{8}$/,
    check: (v) => {
      const rest = weightedSum(v, [7, 9, 10, 5, 8, 4, 2]) % 11;
      return rest !== 1 && mod11Check(weightedSum(v, [7, 9, 10, 5, 8, 4, 2])) === digitAt(v, 7);
    },
  },
  FR: { pattern: /^(?:[A-HJ-NP-Z0-9]{2})\d{9}$/, check: france, groups: [2, 3, 3, 3] },
  HR: {
    pattern: /^\d{11}$/,
    check: (v) => iso7064Mod1110(v.slice(0, 10)) === digitAt(v, 10),
  },
  HU: {
    pattern: /^\d{8}$/,
    check: (v) => weightedSum(v, [9, 7, 3, 1, 9, 7, 3, 1]) % 10 === 0,
    groups: [4, 4],
  },
  IE: { pattern: /^(?:\d{7}[A-W][A-W]?|\d[A-Z+*]\d{5}[A-W])$/, check: ireland },
  IT: { pattern: /^\d{11}$/, check: italy, groups: [11] },
  LT: { pattern: /^(?:\d{9}|\d{12})$/, check: lithuania },
  LU: {
    pattern: /^\d{8}$/,
    check: (v) => Number(v.slice(0, 6)) % 89 === Number(v.slice(6)),
    groups: [4, 4],
  },
  LV: { pattern: /^\d{11}$/, check: latvia },
  MT: {
    pattern: /^[1-9]\d{7}$/,
    check: (v) => weightedSum(v, [3, 4, 6, 7, 8, 9, 10, 1]) % 37 === 0,
    groups: [4, 4],
  },
  NL: { pattern: /^\d{9}B(?!00)\d{2}$/, check: netherlands },
  PL: {
    pattern: /^\d{10}$/,
    check: (v) => weightedSum(v, [6, 5, 7, 2, 3, 4, 5, 6, 7]) % 11 === digitAt(v, 9),
  },
  PT: {
    pattern: /^[1-9]\d{8}$/,
    check: (v) => {
      const check = 11 - (weightedSum(v, [9, 8, 7, 6, 5, 4, 3, 2]) % 11);
      return (check >= 10 ? 0 : check) === digitAt(v, 8);
    },
    groups: [3, 3, 3],
  },
  RO: { pattern: /^[1-9]\d{1,9}$/, check: romania },
  SE: { pattern: /^\d{10}01$/, check: (v) => luhn(v.slice(0, 10)) },
  SI: {
    pattern: /^[1-9]\d{7}$/,
    check: (v) => {
      const check = 11 - (weightedSum(v, [8, 7, 6, 5, 4, 3, 2]) % 11);
      return check !== 11 && (check === 10 ? 0 : check) === digitAt(v, 7);
    },
  },
  SK: { pattern: /^\d{10}$/, check: slovakia },
  XI: {
    pattern: /^(?:\d{9}|\d{12}|GD\d{3}|HA\d{3})$/,
    check: unitedKingdomNorthernIreland,
  },
};
