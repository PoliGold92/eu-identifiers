import {
  validateEori,
  validatePartitaIva,
  validateVat,
  VAT_COUNTRIES,
  type VatCountryCode,
} from '../../src/index.js';
import { countries } from './countries.js';
import { createTabs, escapeHtml, highlight, query } from './dom.js';

type Mode = 'vat' | 'iva' | 'eori';

const SAMPLES: Record<Mode, readonly { label: string; value: string; tone: 'good' | 'bad' }[]> = {
  vat: [
    { label: 'Valid, Germany', value: 'DE 136 695 976', tone: 'good' },
    { label: 'Valid, Greece', value: 'EL094259216', tone: 'good' },
    { label: 'Valid, Belgium', value: 'BE 0417.497.106', tone: 'good' },
    { label: 'Wrong check digit', value: 'DE136695977', tone: 'bad' },
    { label: 'Wrong format', value: 'IT1234', tone: 'bad' },
    { label: 'Unknown country', value: 'US123456789', tone: 'bad' },
  ],
  iva: [
    { label: 'Valid', value: 'IT 12345670017', tone: 'good' },
    { label: 'Valid, no prefix', value: '00743110157', tone: 'good' },
    { label: 'Wrong check digit', value: '12345670010', tone: 'bad' },
    { label: 'Too short', value: '1234567', tone: 'bad' },
  ],
  eori: [
    { label: 'Valid, Italy', value: 'IT12345670017', tone: 'good' },
    { label: 'Valid, Germany', value: 'DE 1234567', tone: 'good' },
    { label: 'Italian, bad check digit', value: 'IT12345670010', tone: 'bad' },
    { label: 'No country code', value: '1234567', tone: 'bad' },
  ],
};

const REASONS: Record<string, string> = {
  empty: 'Nothing to validate yet.',
  'unknown-country':
    'The country prefix is missing or not supported. Pick a country below, or add a prefix like IT or DE.',
  format: 'Wrong length or characters for this country.',
  checksum: 'The format is right but the check digit does not match: probably a typo.',
};

interface Row {
  readonly label: string;
  readonly value: string;
}

export function createPlayground(): HTMLElement {
  const root = document.createElement('div');
  root.className = 'playground';

  const panels = (['vat', 'iva', 'eori'] as const).map((mode) => buildPanel(mode));
  const tabs = createTabs(
    [
      { label: 'VAT number', panel: panels[0] ?? document.createElement('div') },
      { label: 'Partita IVA', panel: panels[1] ?? document.createElement('div') },
      { label: 'EORI', panel: panels[2] ?? document.createElement('div') },
    ],
    'What to validate',
  );
  root.append(tabs.element);

  // Lets the country grid load a sample into the VAT tab.
  root.addEventListener('playground:load', (event) => {
    const detail = (event as CustomEvent<string>).detail;
    tabs.select(0);
    const input = query<HTMLInputElement>('input', panels[0] ?? root);
    input.value = detail;
    input.dispatchEvent(new Event('input'));
    input.focus({ preventScroll: true });
  });
  return root;
}

function buildPanel(mode: Mode): HTMLElement {
  const panel = document.createElement('div');
  panel.className = 'pg-panel';
  const inputId = `pg-input-${mode}`;
  const selectId = `pg-country-${mode}`;
  const hint =
    mode === 'vat'
      ? 'Type or paste a VAT number. Spaces, dots and dashes are fine.'
      : mode === 'iva'
        ? 'Italian Partita IVA, with or without the IT prefix.'
        : 'An EORI number: two letters followed by up to 15 characters.';
  const placeholder =
    mode === 'vat' ? 'IT 12345670017' : mode === 'iva' ? '12345670017' : 'IT12345670017';

  panel.innerHTML = `
    <div class="pg-controls">
      <div class="field">
        <label for="${inputId}">${mode === 'vat' ? 'VAT number' : mode === 'iva' ? 'Partita IVA' : 'EORI number'}</label>
        <input id="${inputId}" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${placeholder}" aria-describedby="${inputId}-hint" />
        <p class="hint" id="${inputId}-hint">${hint}</p>
      </div>
      ${
        mode === 'vat'
          ? `<div class="field field-select">
        <label for="${selectId}">Country when there is no prefix</label>
        <select id="${selectId}">
          <option value="">Auto (read the prefix)</option>
          ${VAT_COUNTRIES.map((code) => `<option value="${code}">${code}, ${escapeHtml(countries.find((country) => country.code === code)?.name ?? code)}</option>`).join('')}
        </select>
      </div>`
          : ''
      }
    </div>
    <div class="samples" role="group" aria-label="Try an example">
      <span class="samples-label">Try:</span>
      ${SAMPLES[mode].map((sample, index) => `<button type="button" class="chip chip-${sample.tone}" data-sample="${String(index)}">${escapeHtml(sample.label)}</button>`).join('')}
    </div>
    <div class="result" aria-live="polite" aria-atomic="true"></div>`;

  const input = query<HTMLInputElement>('input', panel);
  const select = panel.querySelector<HTMLSelectElement>('select');
  const result = query<HTMLElement>('.result', panel);

  const update = (): void => {
    renderResult(result, mode, input.value, select?.value ?? '');
  };
  input.addEventListener('input', update);
  select?.addEventListener('change', update);
  for (const button of panel.querySelectorAll<HTMLButtonElement>('[data-sample]')) {
    button.addEventListener('click', () => {
      const sample = SAMPLES[mode][Number(button.dataset['sample'])];
      if (!sample) return;
      input.value = sample.value;
      update();
      input.focus();
    });
  }
  update();
  return panel;
}

function renderResult(target: HTMLElement, mode: Mode, value: string, country: string): void {
  if (value.trim() === '') {
    target.innerHTML = `<div class="status status-idle"><span class="dot"></span><div><strong>Waiting for input</strong><p>Results appear as you type.</p></div></div>`;
    return;
  }

  let valid: boolean;
  let reason = '';
  let rows: Row[] = [];
  let json: unknown;

  if (mode === 'vat') {
    const options = country === '' ? {} : { country: country as VatCountryCode };
    const result = validateVat(value, options);
    json = result;
    valid = result.valid;
    if (result.valid) {
      rows = [
        {
          label: 'Country',
          value: `${result.country}, ${countries.find((c) => c.code === result.country)?.name ?? ''}`,
        },
        { label: 'National number', value: result.number },
        { label: 'For VIES', value: result.vat },
        { label: 'Formatted', value: result.formatted },
      ];
    } else {
      reason = result.reason;
      if (result.country) rows = [{ label: 'Country', value: result.country }];
    }
  } else if (mode === 'iva') {
    const result = validatePartitaIva(value);
    json = result;
    valid = result.valid;
    if (result.valid) {
      rows = [
        { label: 'Number', value: result.number },
        { label: 'Progressive', value: result.progressive },
        { label: 'Office code', value: result.office },
      ];
    } else reason = result.reason;
  } else {
    const result = validateEori(value);
    json = result;
    valid = result.valid;
    if (result.valid) {
      rows = [
        { label: 'Country', value: result.country },
        { label: 'Identifier', value: result.identifier },
        { label: 'EORI', value: result.eori },
      ];
    } else reason = result.reason;
  }

  const title = valid ? 'Valid' : `Invalid: ${reason}`;
  const body = valid
    ? 'The format and the check digits are correct. This does not prove the company is registered.'
    : (REASONS[reason] ?? '');
  target.innerHTML = `
    <div class="status ${valid ? 'status-ok' : 'status-bad'}">
      <span class="dot" aria-hidden="true"></span>
      <div><strong>${valid ? '✓ ' : '✕ '}${escapeHtml(title)}</strong><p>${escapeHtml(body)}</p></div>
    </div>
    ${
      rows.length > 0
        ? `<dl class="parts">${rows.map((row) => `<div><dt>${escapeHtml(row.label)}</dt><dd>${escapeHtml(row.value)}</dd></div>`).join('')}</dl>`
        : ''
    }
    <pre class="json" tabindex="0"><code>${highlight(JSON.stringify(json, null, 2))}</code></pre>`;
}
