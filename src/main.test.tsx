import { act, screen, within, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { PasswordInput } from './components/live-ui';

test('mounts the AI EduDtro heading inside the main landmark at /', async () => {
  window.history.pushState({}, '', '/');
  document.body.innerHTML = '<div id="root"></div>';

  await act(async () => {
    await import('./main');
  });

  const main = screen.getByRole('main');
  expect(within(main).getByRole('heading', { level: 1, name: /AI EduDtro/ })).toBeVisible();
});

test('password visibility control keeps the field label accessible', async () => {
  const user = userEvent.setup();
  render(<PasswordInput label="Password" name="password" />);
  const input = screen.getByLabelText('Password');
  expect(input).toHaveAttribute('type', 'password');
  await user.click(screen.getByRole('button', { name: 'Show password' }));
  expect(input).toHaveAttribute('type', 'text');
  expect(screen.getByRole('button', { name: 'Hide password' })).toBeVisible();
});
