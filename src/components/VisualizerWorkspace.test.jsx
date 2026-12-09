import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { VisualizerWorkspace } from './VisualizerWorkspace';

it('keeps current progress separate from the playback status announcement', () => {
  const html = renderToStaticMarkup(<VisualizerWorkspace active />);
  expect(html).toContain('<p role="status">Bereit</p>');
  expect(html).toContain('aria-label="Sortierfortschritt"');
  expect(html).toContain('<span aria-hidden="true">0%</span>');
});
