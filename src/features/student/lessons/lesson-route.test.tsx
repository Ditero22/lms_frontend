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

test('completed module shows the simulated lesson title, explanation, and label', () => {
  renderAt('/dev/student/lessons/module_algebra_1');

  const section = screen.getByRole('region', { name: 'Simulated lesson' });
  expect(within(section).getByText(/Simulated · dev fixture data/)).toBeVisible();

  const heading = within(section).getByRole('heading', { level: 1 });
  expect(heading.textContent).toBe('Linear equations — explanation');
  expect(within(section).getByText(/A linear equation is an expression/)).toBeVisible();
  expect(within(section).getByText(/divide both sides by the coefficient of x/)).toBeVisible();

  const back = within(section).getByRole('link', { name: 'Back to the course outline' });
  expect(back).toHaveAttribute('href', '/dev/student/outline');
});

test('completed module lists worked examples in fixture order below the explanation', () => {
  renderAt('/dev/student/lessons/module_algebra_1');

  const section = screen.getByRole('region', { name: 'Simulated lesson' });
  const examples = within(section).getAllByRole('listitem');
  expect(examples.map((li) => li.textContent)).toEqual([
    'Solve 2x + 3 = 11. Subtract 3 from both sides: 2x = 8. Divide by 2: x = 4.',
    'Solve 5y - 7 = 18. Add 7 to both sides: 5y = 25. Divide by 5: y = 5.',
  ]);
});

test('unlocked module shows the simulated lesson title, explanation, and label', () => {
  renderAt('/dev/student/lessons/module_algebra_2');

  const section = screen.getByRole('region', { name: 'Simulated lesson' });
  expect(within(section).getByText(/Simulated · dev fixture data/)).toBeVisible();

  const heading = within(section).getByRole('heading', { level: 1 });
  expect(heading.textContent).toBe('Systems of equations — explanation');
  expect(within(section).getByText(/A system of equations contains two or more equations/)).toBeVisible();
  expect(within(section).getByText(/Elimination is often the quickest method/)).toBeVisible();

  const back = within(section).getByRole('link', { name: 'Back to the course outline' });
  expect(back).toHaveAttribute('href', '/dev/student/outline');
});

test('unlocked module lists worked examples in fixture order below the explanation', () => {
  renderAt('/dev/student/lessons/module_algebra_2');

  const section = screen.getByRole('region', { name: 'Simulated lesson' });
  const examples = within(section).getAllByRole('listitem');
  expect(examples.map((li) => li.textContent)).toEqual([
    'Solve x + y = 7 and x - y = 1. Adding gives 2x = 8, so x = 4, then y = 3.',
    'Solve 2x + 3y = 12 and x - y = 0. Substituting x = y leaves 5y = 12.',
  ]);
});

test('locked module shows fixture unlock criteria and no lesson explanation', () => {
  renderAt('/dev/student/lessons/module_algebra_3');

  const section = screen.getByRole('region', { name: 'Simulated lesson' });
  expect(within(section).getByText(/Simulated · dev fixture data/)).toBeVisible();

  const heading = within(section).getByRole('heading', { level: 1 });
  expect(heading.textContent).toBe('Graphing linear equations');
  expect(within(section).getByText(/Unlock criteria: Complete module 2 and pass its quiz/)).toBeVisible();

  // No lesson explanation renders for a locked module.
  expect(within(section).queryByText(/A linear equation can be graphed/)).toBeNull();

  // No worked examples render for a locked module.
  expect(within(section).queryByRole('list')).toBeNull();
  expect(within(section).queryByRole('listitem')).toBeNull();
  expect(within(section).queryByText(/Graph y = 2x + 1/)).toBeNull();

  const back = within(section).getByRole('link', { name: 'Back to the course outline' });
  expect(back).toHaveAttribute('href', '/dev/student/outline');
});

test('unknown lesson id renders a not-available notice with a return link', () => {
  renderAt('/dev/student/lessons/module_does_not_exist');

  const section = screen.getByRole('region', { name: 'Simulated lesson' });
  expect(within(section).getByRole('heading', { level: 1 }).textContent).toBe('Lesson not available');
  const back = within(section).getByRole('link', { name: 'Back to the course outline' });
  expect(back).toHaveAttribute('href', '/dev/student/outline');
});

test('gate: the compile-time DEV flag is true in Vite development mode', () => {
  expect(isDevMode).toBe(true);
});
