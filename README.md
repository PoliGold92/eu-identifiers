<p align="center">
  <img src="docs/assets/banner.svg" alt="eu-identifiers: validate any EU VAT number. Offline." width="100%" />
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@poligold/eu-identifiers"><img alt="npm version" src="https://img.shields.io/npm/v/@poligold/eu-identifiers?color=7c5cff&label=npm" /></a>
  <a href="https://www.npmjs.com/package/@poligold/eu-identifiers"><img alt="downloads" src="https://img.shields.io/npm/dm/@poligold/eu-identifiers?color=22d3b6" /></a>
  <a href="https://github.com/PoliGold92/eu-identifiers/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/PoliGold92/eu-identifiers/actions/workflows/ci.yml/badge.svg" /></a>
  <a href="https://sonarcloud.io/project/overview?id=PoliGold92_eu-identifiers"><img alt="Quality gate" src="https://sonarcloud.io/api/project_badges/measure?project=PoliGold92_eu-identifiers&metric=alert_status" /></a>
  <a href="https://securityscorecards.dev/viewer/?uri=github.com/PoliGold92/eu-identifiers"><img alt="OpenSSF Scorecard" src="https://api.securityscorecards.dev/projects/github.com/PoliGold92/eu-identifiers/badge" /></a>
  <img alt="types included" src="https://img.shields.io/badge/types-included-3178c6" />
  <img alt="zero dependencies" src="https://img.shields.io/badge/dependencies-0-success" />
  <a href="./LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-blue" /></a>
</p>

<p align="center">
  <a href="https://poligold92.github.io/eu-identifiers/"><strong>Live playground</strong></a> ·
  <a href="#install">Install</a> ·
  <a href="#use-it-in-your-framework">Examples</a> ·
  <a href="#api">API</a> ·
  <a href="#supported-countries">Countries</a>
</p>

---

**eu-identifiers** checks EU VAT numbers, Italian Partita IVA and EORI numbers **offline**: it verifies the real check digits for 27 member states and Northern Ireland, normalises and formats the number, and tells you _why_ a number is rejected. No network, no dependencies, fully typed, and it runs the same in Angular, React, Vue, Node.js and the browser.

```ts
import { validateVat } from '@poligold/eu-identifiers';

validateVat('IT 12345670017');
// { valid: true, country: 'IT', number: '12345670017', vat: 'IT12345670017', formatted: 'IT 12345670017' }

validateVat('DE136695977');
// { valid: false, reason: 'checksum', country: 'DE' }
```

## Why

- **Real check digits, not a regex.** Each country's algorithm is implemented, including the unusual ones: the Bulgarian EGN, Czech and Slovak birth numbers, French alphanumeric keys, Spanish CIF, Latvian personal codes, the Northern Ireland weighting.
- **Fast enough for every keystroke.** Nothing leaves the user's device, which keeps forms instant and helps with GDPR.
- **Framework-agnostic.** Plain TypeScript, no framework imports. Angular validators, React hooks and Vue computed values are a few lines each (see below).
- **Tells you why.** `empty`, `unknown-country`, `format` or `checksum`, so your form can show the right message.
- **Small and tree-shakeable.** ESM and CommonJS builds with type definitions, `sideEffects: false`.
- **A supply chain you can audit.** Published from CI with npm provenance and a CycloneDX SBOM; every change is scanned by CodeQL, Semgrep and Trivy.

> [!IMPORTANT]
> A valid result means the **format and check digits are correct**. It does not mean the company is registered: only VIES, the European Commission's service, can tell you that. A VIES client is on the [roadmap](#roadmap).

## Install

```sh
npm install @poligold/eu-identifiers
# or: pnpm add @poligold/eu-identifiers · yarn add @poligold/eu-identifiers · bun add @poligold/eu-identifiers
```

Requires Node.js 22 or newer, or any modern browser. No bundler? Use a CDN:

```html
<script type="module">
  import { validateVat } from 'https://esm.sh/@poligold/eu-identifiers';
  console.log(validateVat('IT12345670017').valid); // true
</script>
```

## Quick start

```ts
import {
  isValidVat,
  validateEori,
  validatePartitaIva,
  validateVat,
} from '@poligold/eu-identifiers';

isValidVat('DE 136 695 976'); // true: spaces, dots, dashes and lower case are fine

// No prefix? Tell it the country.
validateVat('136695976', { country: 'DE' }).valid; // true

// Italy, with the parts of the number
validatePartitaIva('IT 12345670017');
// { valid: true, number: '12345670017', progressive: '1234567', office: '001' }

// EORI (format check)
validateEori('IT12345670017'); // { valid: true, country: 'IT', identifier: '12345670017', eori: 'IT12345670017' }
```

## Use it in your framework

<details open>
<summary><strong>Angular</strong></summary>

```ts
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { validateVat } from '@poligold/eu-identifiers';

export function vatValidator(country?: 'IT' | 'DE' | 'FR'): ValidatorFn {
  return (control: AbstractControl<string | null>): ValidationErrors | null => {
    const value = control.value;
    if (!value) return null;

    const result = validateVat(value, country ? { country } : {});
    return result.valid ? null : { vat: { reason: result.reason } };
  };
}

// this.form = new FormGroup({ vat: new FormControl('', vatValidator()) });
```

</details>

<details>
<summary><strong>React</strong></summary>

```tsx
import { useMemo, useState } from 'react';
import { validateVat } from '@poligold/eu-identifiers';

export function VatField() {
  const [value, setValue] = useState('');
  const result = useMemo(() => validateVat(value), [value]);

  return (
    <label>
      VAT number
      <input
        value={value}
        onChange={(event) => setValue(event.target.value)}
        aria-invalid={value !== '' && !result.valid}
      />
      {value !== '' &&
        (result.valid ? <span>{result.formatted}</span> : <span>{result.reason}</span>)}
    </label>
  );
}
```

</details>

<details>
<summary><strong>Vue</strong></summary>

```vue
<script setup lang="ts">
import { computed, ref } from 'vue';
import { validateVat } from '@poligold/eu-identifiers';

const value = ref('');
const result = computed(() => validateVat(value.value));
</script>

<template>
  <input v-model="value" :aria-invalid="value !== '' && !result.valid" />
  <p v-if="value && result.valid">{{ result.formatted }}</p>
  <p v-else-if="value">{{ result.reason }}</p>
</template>
```

</details>

<details>
<summary><strong>Zod</strong></summary>

```ts
import { z } from 'zod';
import { isValidVat } from '@poligold/eu-identifiers';

export const Company = z.object({
  name: z.string().min(1),
  vat: z.string().refine((value) => isValidVat(value), 'Not a valid VAT number'),
});
```

</details>

## API

### `validateVat(input, options?): VatResult`

Validates an EU VAT number. The country comes from the two-letter prefix (`GR` is accepted as an alias of `EL`), or from `options.country` when the input has none. Separators and case are ignored.

```ts
type VatResult =
  | { valid: true; country: VatCountryCode; number: string; vat: string; formatted: string }
  | {
      valid: false;
      reason: 'empty' | 'unknown-country' | 'format' | 'checksum';
      country?: VatCountryCode;
    };
```

| Field       | Meaning                                                                      |
| ----------- | ---------------------------------------------------------------------------- |
| `number`    | National part, without prefix or separators                                  |
| `vat`       | Prefix plus number, the form VIES expects (`IT12345670017`)                  |
| `formatted` | For display (`IT 12345670017`, `DE 136 695 976`)                             |
| `reason`    | Why it failed: nothing to check, unknown country, bad shape, bad check digit |

### `isValidVat(input, options?): boolean`

Shorthand for `validateVat(input, options).valid`.

### `validatePartitaIva(input): PartitaIvaResult`

Validates an Italian Partita IVA, with or without `IT`. Returns `number`, the `progressive` company number and the issuing `office` code, or a `reason`.

### `validateEori(input): EoriResult`

Checks the format of an EORI number: two letters and up to 15 letters or digits. Italian numbers built on a Partita IVA also get their check digit verified. It does not check registration: use the Commission's EOS service for that.

### `VAT_COUNTRIES` and `isVatCountry(value)`

The list of supported country codes, and a type guard for them.

## Supported countries

| Code | Country  | Code | Country     | Code | Country          |
| ---- | -------- | ---- | ----------- | ---- | ---------------- |
| `AT` | Austria  | `HR` | Croatia     | `PL` | Poland           |
| `BE` | Belgium  | `HU` | Hungary     | `PT` | Portugal         |
| `BG` | Bulgaria | `IE` | Ireland     | `RO` | Romania          |
| `CY` | Cyprus   | `IT` | Italy       | `SE` | Sweden           |
| `CZ` | Czechia  | `LT` | Lithuania   | `SI` | Slovenia         |
| `DE` | Germany  | `LU` | Luxembourg  | `SK` | Slovakia         |
| `DK` | Denmark  | `LV` | Latvia      | `XI` | Northern Ireland |
| `EE` | Estonia  | `MT` | Malta       |      |                  |
| `EL` | Greece   | `NL` | Netherlands |      |                  |
| `ES` | Spain    | `FI` | Finland     |      |                  |
| `FR` | France   |      |             |      |                  |

Use the VIES prefixes: `EL` for Greece and `XI` for Northern Ireland.

## How we know it is right

Every country is tested against an independent reference. We generated random numbers for each country, classified them with [python-stdnum](https://arthurdejong.org/python-stdnum/), and compared the verdicts with this library: **4.2 million numbers, about 320,000 of them valid, no differences.** The tool that does this lives in [`scripts/generate-fixtures.py`](./scripts/generate-fixtures.py), and 3,177 of those numbers are committed as [fixtures](./test-fixtures/vat.json) that run in CI on every change. python-stdnum is used only to label test data: none of its code is in this library.

The rules were written from the public national specifications. Where the reference accepts numbers that look odd in the real world (for example some Slovak and Czech birth-number shapes), the library follows the reference, so a number that VIES-style tools accept is not wrongly rejected in your form.

## Security and supply chain

- Published from GitHub Actions with [npm provenance](https://docs.npmjs.com/generating-provenance-statements) and a build attestation. Verify with `npm audit signatures`.
- A CycloneDX **SBOM** is attached to every GitHub Release.
- Every pull request runs CodeQL, Semgrep and Trivy, plus a SonarQube Cloud quality gate.
- No runtime dependencies, so nothing to inherit.
- Found a vulnerability? Please follow [SECURITY.md](./SECURITY.md) and do not open a public issue.

## Roadmap

- [ ] `0.2`: VIES client with timeouts, retries and caching (opt-in, separate entry point)
- [ ] `0.2`: IBAN and BIC validation
- [ ] Codice fiscale, with omocodia handling
- [ ] Phone-friendly formatting helpers

Ideas and pull requests are welcome: see [CONTRIBUTING.md](./CONTRIBUTING.md).

## Documentation site

The playground and guides live in [`site/`](./site) and are published to GitHub Pages. Run it locally with `pnpm site:dev`.

## License

[MIT](./LICENSE) © PoliGold92
