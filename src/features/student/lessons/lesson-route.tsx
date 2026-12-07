import { Link, useParams } from 'react-router-dom';
import { createFixtureStore } from '@/fixtures/data';
import type { Lesson, Module } from '@/api/types';

// Simulated lesson, dev-only fixture mode. The route is mounted only in Vite
// development mode (see AppRoutes); the fixture data is development-only and
// never connects to a live backend. Completed and unlocked modules render the
// fixture lesson title, explanation, worked examples in order, and a simulated
// label with a link back to the outline. A locked module renders its unlock criteria and a link back to
// the outline — no lesson explanation.

interface LessonScope {
  module: Module | null;
  lesson: Lesson | null;
}

function loadLesson(moduleId: string): LessonScope {
  const store = createFixtureStore();
  const module = store.modules.get(moduleId) ?? null;
  if (!module) return { module: null, lesson: null };
  const lesson = store.lessons.get(module.id) ?? null;
  return { module, lesson };
}

export function LessonRoute() {
  const { moduleId } = useParams<{ moduleId: string }>();

  if (!moduleId) {
    return <LessonNotFound />;
  }

  const { module, lesson } = loadLesson(moduleId);

  if (!module) {
    return <LessonNotFound />;
  }

  if (module.state === 'locked') {
    return (
      <main className="min-h-screen bg-slate-100">
        <section aria-label="Simulated lesson" className="mx-auto max-w-3xl px-4 py-10">
          <p className="text-sm font-semibold uppercase tracking-wider text-amber-700">
            Simulated · dev fixture data
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-800">{module.title}</h1>
          <p className="mt-4 text-sm text-slate-600">
            Unlock criteria: {module.unlock_conditions}
          </p>
          <Link
            to="/dev/student/outline"
            className="mt-4 inline-block text-sm font-semibold text-blue-700"
          >
            Back to the course outline
          </Link>
        </section>
      </main>
    );
  }

  if (!lesson) {
    return <LessonNotFound />;
  }

  const paragraphs = lesson.explanation.split('\n');

  return (
    <main className="min-h-screen bg-slate-100">
      <section aria-label="Simulated lesson" className="mx-auto max-w-3xl px-4 py-10">
        <p className="text-sm font-semibold uppercase tracking-wider text-amber-700">
          Simulated · dev fixture data
        </p>
        <h1 className="mt-1 text-2xl font-bold text-slate-800">{lesson.title}</h1>
        {paragraphs.map((paragraph, index) => (
          <p key={index} className="mt-4 whitespace-pre-wrap text-base text-slate-700">
            {paragraph}
          </p>
        ))}
        <h2 className="mt-6 text-sm font-semibold uppercase tracking-wider text-slate-700">
          Worked examples
        </h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-base text-slate-700">
          {lesson.worked_examples.map((example, index) => (
            <li key={index} className="whitespace-pre-wrap">{example}</li>
          ))}
        </ol>
        <Link
          to="/dev/student/outline"
          className="mt-6 inline-block text-sm font-semibold text-blue-700"
        >
          Back to the course outline
        </Link>
      </section>
    </main>
  );
}

function LessonNotFound() {
  return (
    <main className="min-h-screen bg-slate-100">
      <section aria-label="Simulated lesson" className="mx-auto max-w-3xl px-4 py-10">
        <p className="text-sm font-semibold uppercase tracking-wider text-amber-700">
          Simulated · dev fixture data
        </p>
        <h1 className="mt-1 text-2xl font-bold text-slate-800">Lesson not available</h1>
        <p className="mt-4 text-sm text-slate-600">
          This lesson is not available in the simulated fixture data.
        </p>
        <Link
          to="/dev/student/outline"
          className="mt-4 inline-block text-sm font-semibold text-blue-700"
        >
          Back to the course outline
        </Link>
      </section>
    </main>
  );
}
