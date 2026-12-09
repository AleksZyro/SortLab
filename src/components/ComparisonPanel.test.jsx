import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { ComparisonPanel } from './ComparisonPanel';

it('offers a single shared dataset form and one pair of controls for both timelines', () => {
  const markup = renderToStaticMarkup(<ComparisonPanel active />);
  expect(markup.match(/id="compare-array-input"/g)).toHaveLength(1);
  expect(markup.match(/Nächster Schritt/g)).toHaveLength(1);
  expect(markup.match(/Vorheriger Schritt/g)).toHaveLength(1);
  expect(markup).toContain('disabled="">Vorheriger Schritt');
  expect(markup).toContain('disabled="">Nächster Schritt');
});
