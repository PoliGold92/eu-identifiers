/**
 * Everything that is specific to one library lives here and in `countries.ts` and
 * `playground.ts`. The rest of the site is generic.
 */
export const site = {
  name: 'eu-identifiers',
  packageName: '@poligold/eu-identifiers',
  version: '0.1',
  tagline: 'Validate any EU VAT number. Offline.',
  description:
    'Check digits, formatting and clear error reasons for the VAT numbers of 27 member states and Northern Ireland, plus the Italian Partita IVA and EORI. No network, no dependencies, fully typed.',
  repo: 'https://github.com/PoliGold92/eu-identifiers',
  npm: 'https://www.npmjs.com/package/@poligold/eu-identifiers',
  badges: ['MIT', 'Zero dependencies', 'ESM + CJS', 'TypeScript'],
  stats: [
    { value: 28, label: 'countries', suffix: '' },
    { value: 0, label: 'dependencies', suffix: '' },
    { value: 4.2, label: 'million numbers cross-checked', suffix: 'M', decimals: 1 },
    { value: 100, label: 'offline', suffix: '%' },
  ],
  features: [
    {
      icon: '✓',
      title: 'Real check digits',
      text: 'Not just a regex. Each country’s checksum is implemented, including the awkward ones: Bulgarian EGN, Czech birth numbers, French alphanumeric keys, Spanish CIF.',
    },
    {
      icon: '⚡',
      title: 'Offline and instant',
      text: 'Validate on every keystroke without a request. Nothing leaves the user’s device, which keeps forms fast and GDPR-friendly.',
    },
    {
      icon: '◇',
      title: 'Any framework',
      text: 'Plain TypeScript with no framework imports. Use it in Angular validators, React hooks, Vue computed values, Node.js services or a script tag.',
    },
    {
      icon: '❝',
      title: 'Tells you why',
      text: 'Results explain the failure: empty, unknown country, wrong format or wrong check digit, so your form can show the right message.',
    },
    {
      icon: '▣',
      title: 'Tiny and tree-shakeable',
      text: 'ESM and CommonJS builds, side-effect free, with full type definitions. You only ship what you import.',
    },
    {
      icon: '🛡',
      title: 'Supply chain you can audit',
      text: 'Published from CI with npm provenance and a CycloneDX SBOM, scanned by CodeQL, Semgrep and Trivy on every change.',
    },
  ],
  install: [
    { label: 'npm', code: 'npm install @poligold/eu-identifiers' },
    { label: 'pnpm', code: 'pnpm add @poligold/eu-identifiers' },
    { label: 'yarn', code: 'yarn add @poligold/eu-identifiers' },
    { label: 'bun', code: 'bun add @poligold/eu-identifiers' },
    {
      label: 'Browser',
      code: `<script type="module">\n  import { validateVat } from 'https://esm.sh/@poligold/eu-identifiers';\n\n  console.log(validateVat('IT12345670017').valid); // true\n</script>`,
    },
  ],
  examples: [
    {
      label: 'Angular',
      language: 'ts',
      file: 'vat.validator.ts',
      code: `import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { validateVat } from '@poligold/eu-identifiers';

export function vatValidator(country?: 'IT' | 'DE' | 'FR'): ValidatorFn {
  return (control: AbstractControl<string | null>): ValidationErrors | null => {
    const value = control.value;
    if (!value) return null;

    const result = validateVat(value, country ? { country } : {});
    return result.valid ? null : { vat: { reason: result.reason } };
  };
}

// this.form = new FormGroup({ vat: new FormControl('', vatValidator()) });`,
    },
    {
      label: 'React',
      language: 'tsx',
      file: 'VatField.tsx',
      code: `import { useMemo, useState } from 'react';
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
      {value !== '' && (result.valid ? <span>{result.formatted}</span> : <span>{result.reason}</span>)}
    </label>
  );
}`,
    },
    {
      label: 'Vue',
      language: 'ts',
      file: 'VatField.vue',
      code: `<script setup lang="ts">
import { computed, ref } from 'vue';
import { validateVat } from '@poligold/eu-identifiers';

const value = ref('');
const result = computed(() => validateVat(value.value));
</script>

<template>
  <input v-model="value" :aria-invalid="value !== '' && !result.valid" />
  <p v-if="value && result.valid">{{ result.formatted }}</p>
  <p v-else-if="value">{{ result.reason }}</p>
</template>`,
    },
    {
      label: 'Node.js',
      language: 'ts',
      file: 'server.ts',
      code: `import { isValidVat, validateEori, validatePartitaIva } from '@poligold/eu-identifiers';

isValidVat('DE 136 695 976'); // true
validatePartitaIva('IT 12345670017'); // { valid: true, progressive: '1234567', office: '001', ... }
validateEori('IT12345670017'); // { valid: true, country: 'IT', ... }`,
    },
    {
      label: 'Zod',
      language: 'ts',
      file: 'schema.ts',
      code: `import { z } from 'zod';
import { isValidVat } from '@poligold/eu-identifiers';

export const Company = z.object({
  name: z.string().min(1),
  vat: z.string().refine((value) => isValidVat(value), 'Not a valid VAT number'),
});`,
    },
  ],
  api: [
    {
      name: 'validateVat(input, options?)',
      returns: 'VatResult',
      text: 'Validates an EU VAT number. Reads the country from the prefix, or from options.country when there is none. Returns the parts and a formatted string, or a reason.',
    },
    {
      name: 'isValidVat(input, options?)',
      returns: 'boolean',
      text: 'Shorthand for validateVat(...).valid.',
    },
    {
      name: 'validatePartitaIva(input)',
      returns: 'PartitaIvaResult',
      text: 'Validates an Italian Partita IVA, with or without the IT prefix, and returns the progressive number and the issuing office code.',
    },
    {
      name: 'validateEori(input)',
      returns: 'EoriResult',
      text: 'Checks the format of an EORI number. Italian numbers built on a Partita IVA also get their check digit verified. It does not check registration.',
    },
    {
      name: 'VAT_COUNTRIES',
      returns: 'readonly VatCountryCode[]',
      text: 'Every country code the library supports: the 27 member states (EL for Greece) and XI for Northern Ireland.',
    },
    {
      name: 'isVatCountry(value)',
      returns: 'value is VatCountryCode',
      text: 'Type guard for country codes.',
    },
  ],
  faq: [
    {
      q: 'Does a valid result mean the company exists?',
      a: 'No. The library checks the format and the check digits, which catches typos and impossible numbers. Whether a number is assigned to a company is answered only by VIES, the European Commission’s service. A VIES client with timeouts and retries is on the roadmap.',
    },
    {
      q: 'How do you know the checksums are right?',
      a: 'Every country is tested against numbers classified by an independent implementation (python-stdnum). We compared 4.2 million random numbers, about 320,000 of them valid, and found no difference. The committed fixtures reproduce a subset in CI.',
    },
    {
      q: 'Where does Greece or Northern Ireland go?',
      a: 'Use the VIES prefixes: EL for Greece (GR is accepted as an alias) and XI for Northern Ireland.',
    },
    {
      q: 'Is it safe for user input?',
      a: 'The functions never throw and never evaluate input. Input is normalised (case, spaces, dots, dashes, slashes) and then matched against fixed, linear-time patterns.',
    },
  ],
} as const;
