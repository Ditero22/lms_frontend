import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes, isDevMode } from '@/app/routes';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>
  );
}

test('gate: the compile-time DEV flag is true in Vite development mode', () => {
  // Exercise the flag imported from routes.tsx directly. In the Vite development
  // environment the compile-time flag evaluates to true; in production builds it
  // is replaced with a literal false (never mounted).
  expect(isDevMode).toBe(true);
});

test('renders the simulated course outline at /dev/student/outline in dev mode', () => {
  renderAt('/dev/student/outline');

  const section = screen.getByRole('region', { name: 'Simulated course outline' });
  expect(within(section).getByText(/Simulated · dev fixture data/)).toBeVisible();

  const items = within(section).getAllByRole('listitem');
  expect(items).toHaveLength(3);
  expect(within(items[0]).getByRole('heading', { level: 2 }).textContent).toBe('Linear equations');
  expect(within(items[1]).getByRole('heading', { level: 2 }).textContent).toBe('Systems of equations');
  expect(within(items[2]).getByRole('heading', { level: 2 }).textContent).toBe('Graphing linear equations');

  expect(within(items[0]).getByText('Completed')).toBeVisible();
  expect(within(items[1]).getByText('Unlocked')).toBeVisible();
  expect(within(items[2]).getByText('Locked')).toBeVisible();
});

test('locked module shows fixture unlock criteria and no lesson link', () => {
  renderAt('/dev/student/outline');

  const section = screen.getByRole('region', { name: 'Simulated course outline' });
  const items = within(section).getAllByRole('listitem');
  const locked = items[2];
  expect(within(locked).getByText(/Unlock criteria: Complete module 2 and pass its quiz/)).toBeVisible();
  expect(within(locked).queryByRole('link')).toBeNull();
});

test('completed and unlocked modules show a lesson link, locked module none', () => {
  renderAt('/dev/student/outline');

  const section = screen.getByRole('region', { name: 'Simulated course outline' });
  const items = within(section).getAllByRole('listitem');

  const lesson1 = within(items[0]).getByRole('link', { name: 'Open simulated lesson' });
  expect(lesson1).toHaveAttribute('href', '/dev/student/lessons/module_algebra_1');

  const lesson2 = within(items[1]).getByRole('link', { name: 'Open simulated lesson' });
  expect(lesson2).toHaveAttribute('href', '/dev/student/lessons/module_algebra_2');

  // Locked module carries no lesson link.
  expect(within(items[2]).queryByRole('link')).toBeNull();
});

test('/ still renders the LMS shell', () => {
  renderAt('/');

  const main = screen.getByRole('main');
  expect(within(main).getByRole('heading', { level: 1, name: /AI EduDtro/ })).toBeVisible();
});
