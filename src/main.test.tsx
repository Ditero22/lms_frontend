import { act, screen, within } from '@testing-library/react';
import { expect, test } from 'vitest';

test('mounts the LMS heading inside the main landmark at /', async () => {
  window.history.pushState({}, '', '/');
  document.body.innerHTML = '<div id="root"></div>';

  await act(async () => {
    await import('./main');
  });

  const main = screen.getByRole('main');
  expect(within(main).getByRole('heading', { level: 1, name: 'LMS' })).toBeVisible();
});
