import { Link } from 'react-router-dom';
import { createFixtureStore } from '@/fixtures/data';
import type { Module } from '@/api/types';

const PATH_ID = 'path_ada_algebra';

const STATE_LABEL: Record<Module['state'], string> = {
  completed: 'Completed',
  unlocked: 'Unlocked',
  locked: 'Locked',
};

const STATE_CLASS: Record<Module['state'], string> = {
  completed: 'bg-emerald-100 text-emerald-800',
  unlocked: 'bg-blue-100 text-blue-800',
  locked: 'bg-slate-200 text-slate-600',
};

interface Outline {
  pathId: string;
  courseTitle: string;
  modules: Module[];
}

function loadOutline(pathId: string): Outline {
  const store = createFixtureStore();
  const path = store.paths.find((p) => p.id === pathId);
  if (!path) throw new Error(`Fixture path ${pathId} not found`);
  const course = store.courses.find((c) => c.id === path.course_id);
  const modules = [...store.modules.values()]
    .filter((module) => module.path_id === path.id)
    .sort((a, b) => a.order - b.order);
  return {
    pathId: path.id,
    courseTitle: course?.title ?? 'Algebra 101',
    modules,
  };
}

// Simulated course outline. Dev-only fixture mode: the fixture data is
// development-only and never connects to a live backend. This route is
// mounted only in Vite development mode. Completed and unlocked modules
// link to their simulated lesson; locked modules show unlock criteria and
// carry no lesson link.
export function CourseOutlineRoute() {
  const { courseTitle, modules } = loadOutline(PATH_ID);

  return (
    <main className="min-h-screen bg-slate-100">
      <section aria-label="Simulated course outline" className="mx-auto max-w-3xl px-4 py-10">
        <p className="text-sm font-semibold uppercase tracking-wider text-amber-700">
          Simulated · dev fixture data
        </p>
        <h1 className="mt-1 text-2xl font-bold text-slate-800">
          {courseTitle} course outline
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Simulated — dev-only fixture data, not connected to a live backend.
        </p>
        <ol className="mt-6 space-y-3">
          {modules.map((module) => (
            <li
              key={module.id}
              className="rounded-lg border border-slate-200 bg-white p-4"
            >
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-lg font-semibold text-slate-800">
                  {module.title}
                </h2>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${STATE_CLASS[module.state]}`}
                >
                  {STATE_LABEL[module.state]}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Difficulty: {module.difficulty}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Completion: {module.completion_rules.join('; ')}
              </p>
              {module.state === 'locked' ? (
                <p className="mt-2 text-xs text-slate-600">
                  Unlock criteria: {module.unlock_conditions}
                </p>
              ) : (
                <Link
                  to={`/dev/student/lessons/${module.id}`}
                  className="mt-2 inline-block text-sm font-semibold text-blue-700"
                >
                  Open simulated lesson
                </Link>
              )}
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
