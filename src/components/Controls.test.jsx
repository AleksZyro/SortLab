import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { DatasetInput, RangeField } from './Controls';

it('provides a stable accessible name and time units for a speed slider', () => {
  const html = renderToStaticMarkup(
    <RangeField
      id="speed-test"
      label="Schrittdauer"
      min={20}
      max={300}
      value={90}
      displayValue="90 ms"
      onChange={() => {}}
    />
  );
  expect(html).toContain('id="speed-test-label">Schrittdauer</span>');
  expect(html).toContain('aria-labelledby="speed-test-label"');
  expect(html).toContain('aria-valuetext="90 ms"');
  expect(html).not.toContain('<output');
});

it('links custom input to its validation feedback and disables submitting while playing', () => {
  const html = renderToStaticMarkup(
    <DatasetInput
      id="custom-test"
      value="bad"
      error="Ungültiger Wert"
      onChange={() => {}}
      onApply={() => {}}
      disabled
    />
  );
  expect(html).toContain('aria-invalid="true"');
  expect(html).toContain('aria-describedby="custom-test-help"');
  expect(html).toContain('aria-live="polite">Ungültiger Wert</p>');
  expect(html).toContain('type="submit" class="secondary" disabled=""');
});
