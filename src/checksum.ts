/** Numeric value of the digit at `index`, or `NaN` when it is not a digit. */
export function digitAt(value: string, index: number): number {
  return value.charCodeAt(index) - 48;
}

/** Sum of each digit multiplied by the weight in the same position. */
export function weightedSum(value: string, weights: readonly number[]): number {
  let sum = 0;
  for (const [index, weight] of weights.entries()) {
    sum += digitAt(value, index) * weight;
  }
  return sum;
}

/** Sum of the decimal digits of a non-negative integer. */
export function digitSum(value: number): number {
  let sum = 0;
  for (let rest = value; rest > 0; rest = Math.floor(rest / 10)) {
    sum += rest % 10;
  }
  return sum;
}

/** Luhn check over a string of digits. */
export function luhn(value: string): boolean {
  let sum = 0;
  let double = false;
  for (let index = value.length - 1; index >= 0; index--) {
    const digit = digitAt(value, index);
    if (Number.isNaN(digit)) return false;
    sum += double ? digitSum(digit * 2) : digit;
    double = !double;
  }
  return sum % 10 === 0;
}

/** ISO 7064 MOD 11,10: returns the check digit to append to `value`. */
export function iso7064Mod1110(value: string): number {
  let product = 10;
  for (let index = 0; index < value.length; index++) {
    let sum = (digitAt(value, index) + product) % 10;
    if (sum === 0) sum = 10;
    product = (sum * 2) % 11;
  }
  return (11 - product) % 10;
}

/** Remainder of a long digit string divided by `divisor`, without overflowing. */
export function modLong(digits: string, divisor: number): number {
  let rest = 0;
  for (let index = 0; index < digits.length; index++) {
    rest = (rest * 10 + digitAt(digits, index)) % divisor;
  }
  return rest;
}

/** Whether `year`, `month`, `day` form a real calendar date. */
export function isRealDate(year: number, month: number, day: number): boolean {
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}
