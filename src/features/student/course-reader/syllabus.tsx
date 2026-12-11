import { EditionEditor } from './edition-editor';
import { BookOpen, CheckCircle2, ChevronRight, ClipboardCheck, Flag, Layers3, LockKeyhole, NotebookPen } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { usePrivate } from '@/auth/session';
import type { Model } from '@/api/client';
import { button, ErrorMessage } from '@/components/live-ui';
import { Skeletons } from '../ai/study-components';

import { ReadingStatus } from './reading-status';
import { moduleLinks } from './module-links';

type Outline=Model<'CourseOutline'>;
export function CourseRoadmap() {
  const {courseId}=useParams();
  const query=usePrivate<Outline>('/ai-learning/courses/'+courseId);
  if (!query.data || query.error) return query.error?<ErrorMessage error={query.error}/>:<Skeletons label="Loading course syllabus…" cards={3}/>;
  const course=query.data;
  const complete=course.modules.filter(m=>m.complete).length;
  const next=course.modules.find(m=>!m.locked&&!m.complete)??course.modules[0];
  return <div className="space-y-5">
    <header className="overflow-hidden rounded-xl border border-line bg-surface"><div className="bg-[#153f36] px-4 py-4 text-white sm:px-6 sm:py-5">
      <p className="mb-1 flex items-center gap-2 text-sm text-emerald-100"><BookOpen size={17}/>Self-paced course</p>
      <h1 className="max-w-3xl text-balance font-serif text-3xl leading-tight sm:text-4xl">{course.title}</h1></div>
      <div className="grid items-center gap-3 px-4 py-3 sm:px-6 sm:grid-cols-[1fr_auto]"><div><p className="text-sm font-semibold">{complete} of {course.modules.length} modules complete</p><progress className="mt-2 block h-2 w-full max-w-sm accent-teal-700" aria-label="Course progress" max={course.modules.length} value={complete}/></div>
        {next && <Link to={'modules/'+next.number} className={button}>{complete===course.modules.length?'Review course':next.resume_page || next.assessments_passed || complete?'Continue course':'Start course'}<ChevronRight size={16}/></Link>}</div></header>
    <section><h2 className="mb-2 font-serif text-2xl">Course introduction</h2><p className="max-w-prose whitespace-pre-line leading-relaxed text-stone-700">{course.description}</p></section>
    {course.design&&<EditionEditor courseId={courseId!}/>}
    {course.design&&<section className="space-y-3 rounded-xl border border-line bg-surface p-4"><h2 className="font-serif text-2xl">Learning outcomes</h2>
      <p>{course.design.overview}</p><p className="text-sm font-semibold">{course.design.difficulty} · {course.estimated_minutes} min reading · {course.design.audience}</p>
      <ul className="list-disc pl-6">{course.design.objectives.map(o=><li key={o}>{o}</li>)}</ul>
      <p><strong>Skills</strong> · {course.design.skills.join(', ')}</p>{course.design.prerequisites.length>0&&<p><strong>Prerequisites</strong> · {course.design.prerequisites.join(', ')}</p>}
      {course.design.project&&<p><strong>Practical project</strong> · {course.design.project}</p>}</section>}
    <section><h2 className="mb-3 font-serif text-2xl">Course syllabus</h2>
      <ol className="divide-y divide-stone-200 overflow-hidden rounded-xl border border-line bg-surface">{course.modules.map(m=>{
        const path='modules/'+m.number;
        return <li key={m.number}><details className="group" open={m.number===next?.number}>
          <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-3 hover:bg-stone-100 sm:px-6">
            <span className="grid size-9 shrink-0 place-items-center rounded-md bg-stone-100 text-teal-800">{m.complete?<CheckCircle2 size={20}/>:m.locked?<LockKeyhole size={18}/>:<Layers3 size={20}/>}</span>
            <span className="min-w-0 flex-1"><span className="block text-xs font-semibold text-stone-600">Module {m.number} · {m.complete?'Completed':m.locked?'Locked':'Available'}</span><strong className="block leading-snug">{m.title}</strong></span>
            <ChevronRight size={17} className="shrink-0 group-open:rotate-90"/></summary>
          <div className="border-t border-line px-4 py-3 sm:pl-19 sm:pr-6">
            {m.locked && <p className="mb-2 text-sm text-stone-600">Pass module {m.number-1} to open these topics.</p>}
            <ol>{moduleLinks(m).map(topic=>{
              const Icon=topic.kind==='assessment'?ClipboardCheck:topic.kind==='practice'?NotebookPen:topic.kind==='introduction'?Flag:BookOpen;
              const label=<><span className="w-9 shrink-0 font-mono text-xs text-stone-600">{topic.number}</span><Icon size={15} aria-hidden="true" className="shrink-0"/><span className="flex-1">{topic.title}</span>{!m.locked && topic.kind!=='assessment' && <ReadingStatus read={Boolean(topic.completed)}/>}</>;
              return <li key={topic.query}>{m.locked?<span className="flex items-center gap-2 py-2 text-sm text-stone-600">{label}</span>:<Link to={path+topic.query} className="flex min-h-10 items-center gap-2 rounded px-1 text-sm text-teal-800 hover:underline">{label}</Link>}</li>;
            })}</ol></div></details></li>;})}</ol></section>
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-surface p-5"><div><h2 className="font-serif text-2xl">Course final</h2>
      <p className="text-sm text-stone-600">Cumulative examination · Certificate of completion</p></div>{complete===course.modules.length?<Link className={button} to="final">Open course final</Link>:<p className="flex items-center gap-2 text-sm text-stone-600"><LockKeyhole size={16}/>Complete all modules to unlock</p>}</section>
  </div>;
}
