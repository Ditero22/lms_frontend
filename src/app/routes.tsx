import { Route, Routes } from 'react-router-dom';
import { CourseOutlineRoute } from '@/features/student/learning-path/course-outline-route';
import { LessonRoute } from '@/features/student/lessons/lesson-route';

// Vite injects import.meta.env at build time (not exposed to tsc by default).
// In production builds the compile-time `DEV` flag is replaced with a literal
// `false`, so this gate evaluates to `false` and the simulated outline route
// is never mounted. It is resolved directly inline — no helper module, no
// devMode prop.
export const isDevMode = (
  import.meta as { env?: { DEV?: boolean } }
).env?.DEV === true;

// Composes the public shell route at the root URL. Student and admin routes are
// composed in their own feature folders as they are implemented. The simulated
// student course outline and lesson routes are mounted only in Vite development
// mode, gated directly on Vite's compile-time `import.meta.env.DEV` flag; they
// are never mounted in a production build.
export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<MainShell />} />
      {isDevMode ? <Route path="/dev/student/outline" element={<CourseOutlineRoute />} /> : null}
      {isDevMode ? <Route path="/dev/student/lessons/:moduleId" element={<LessonRoute />} /> : null}
    </Routes>
  );
}

function MainShell() {
  return (
    <main className="min-h-screen bg-slate-100">
      <h1>LMS</h1>
    </main>
  );
}
