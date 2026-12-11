import { ModuleAssessment } from '@/features/student/course-reader/module-assessment';
import { CourseLayout } from '@/features/student/course-reader/course-layout';
import {CourseRoadmap, GeneratedLesson, FinalExam, CertificatePage} from '@/features/student/course-reader';
import { Daily, Home, PreferencesPage, Projects, Project, Expertise, SkillDrill, SkillPractice } from '@/features/workspace';
import { ToastProvider } from '@/components/toasts';
import { Resources } from '@/features/workspace/resources';
import { Profile } from '@/features/workspace/profile';
import { Navigate, NavLink, Outlet, Route, Routes } from 'react-router-dom';
import { CourseOutlineRoute } from '@/features/student/learning-path/course-outline-route';
import { LessonRoute } from '@/features/student/lessons/lesson-route';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider } from '@/auth/session';
import { InfoPage } from './info';
import { CatalogRoadmap } from "@/features/student/ai/catalog-roadmap";
import { SignIn, Workspace } from './live-routes';
import { AdminHome, AdminCourse } from '@/features/admin/admin-routes';
import { Grades, Outline, LiveLesson } from '@/features/student/live/student-routes';

import { StudyTools, OpenStudySet } from "@/features/student/ai/study-tools";
import { Assignments } from '@/features/student/live/assignments';
import { Discovery, YourCourses, GeneratedRoadmap, CourseBuild } from "@/features/student/ai/studio";
// Vite injects import.meta.env at build time (not exposed to tsc by default).
// In production builds the compile-time `DEV` flag is replaced with a literal
// `false`, so this gate evaluates to `false` and the simulated outline route
// is never mounted. It is resolved directly inline — no helper module, no
// devMode prop.
export const isDevMode = (
  import.meta as { env?: { DEV?: boolean } }
).env?.DEV === true;

const queryClient = new QueryClient();

export function AppRoutes() {
  return <QueryClientProvider client={queryClient}><ToastProvider><Routes>
    {isDevMode && <Route path="/dev/student/outline" element={<CourseOutlineRoute />} />}
    {isDevMode && <Route path="/dev/student/lessons/:moduleId" element={<LessonRoute />} />}
    <Route element={<SessionProvider><LiveRoutes /></SessionProvider>} path="*" />
  </Routes></ToastProvider></QueryClientProvider>;
}

function LearnerLibrary(){
  return <div className="space-y-5"><header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
    <h1 className="font-serif text-2xl tracking-tight sm:text-3xl">My learnings</h1>
    <nav aria-label="Learning library" className="grid w-full grid-cols-[1fr_1fr_1.45fr] gap-0.5 min-[430px]:flex min-[430px]:w-auto rounded-xl border border-line bg-surface/75 p-1 shadow-sm">
      {[['/learn/courses','Courses'],['/learn/courses/progress','Progress'],['/learn/daily','Daily challenges']].map(([url,label])=>
        <NavLink key={url} to={url} end={url==='/learn/courses'} className={({isActive})=>"inline-flex min-h-9 items-center justify-center rounded-lg px-1 text-center text-xs font-semibold transition-colors min-[430px]:px-2.5 min-[430px]:text-sm "+(isActive?"bg-[#194d40] text-white shadow-sm":"text-stone-700 hover:bg-stone-100 hover:text-ink")}>{label}</NavLink>)}
    </nav></header><Outlet/></div>;
}

function LiveRoutes() {
  return <Routes>
    <Route index element={<SignIn />} />
    <Route element={<Workspace />}>
      <Route path="about" element={<InfoPage page="about" />} />
      <Route path="terms" element={<InfoPage page="terms" />} />
    </Route>
    <Route path="learn" element={<Workspace role="student" />}>
      <Route index element={<Discovery />} />
      <Route path="home" element={<Home />} />
      <Route path="resources/:docId?" element={<Resources/>}/>
      <Route path="profile" element={<Profile/>}/>
      <Route path="onboarding" element={<PreferencesPage planning />} />
      <Route path="projects" element={<Projects />} />
      <Route path="projects/:projectId" element={<Project />} />
      <Route path="expertise" element={<Navigate replace to="/learn/courses/progress"/>} />
      <Route path="settings" element={<Navigate replace to="/learn/profile" />} />
      <Route path="profile/preferences" element={<PreferencesPage />} />
      <Route element={<LearnerLibrary/>}>
        <Route path="courses" element={<YourCourses/>}/>
        <Route path="courses/progress" element={<Expertise/>}/>
        <Route path="courses/study-sets" element={<Navigate replace to="/learn/study"/>}/>
        <Route path="daily" element={<Daily/>}/>
        <Route path="daily/:day" element={<Daily/>}/>
      </Route>
      <Route path="roadmaps/:roadmapId" element={<GeneratedRoadmap />} />
      <Route path="library/:editionSlug" element={<CatalogRoadmap />} />
      <Route path="catalog/:slug" element={<CatalogRoadmap />} />
      <Route path="ai-engineering" element={<CatalogRoadmap />} />
      <Route path="classroom" element={<Navigate replace to="/learn/courses" />} />
      <Route path="build/:jobId" element={<CourseBuild />} />
      <Route path="study" element={<StudyTools />} />
      <Route path="study/skills" element={<SkillPractice />} />
      <Route path="study/skills/:drillId" element={<SkillDrill />} />
      <Route path="study/:setId" element={<OpenStudySet />} />
      <Route path="quizlet" element={<Navigate to="/learn/study?kind=flashcards" replace />} />
      <Route path="exam-generator" element={<Navigate to="/learn/study?kind=exam" replace />} />
      <Route path="grades" element={<Grades />} />
      <Route path="assignments" element={<Assignments />} />
    </Route>
    <Route path="learn" element={<Workspace role="student" reader />}>
      <Route path="courses/:courseId/final" element={<FinalExam/>}/>
      <Route path="courses/:courseId/modules/:number/assessments/:assessment" element={<ModuleAssessment/>}/>
      <Route path="courses/:courseId" element={<CourseLayout/>}>
        <Route index element={<CourseRoadmap/>}/>
        <Route path="certificate" element={<CertificatePage/>}/>
        <Route path="modules/:number" element={<GeneratedLesson/>}/>
      </Route>
      <Route path="paths/:pathId" element={<CourseLayout/>}>
        <Route index element={<Outline/>}/>
        <Route path="modules/:moduleId" element={<LiveLesson/>}/>
      </Route>
    </Route>
    <Route path="admin" element={<Workspace role="admin" />}>
      <Route index element={<AdminHome />} />
      <Route path="courses/:courseId" element={<AdminCourse />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}
